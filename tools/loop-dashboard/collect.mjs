// 수집기: ~/.claude/projects 의 트랜스크립트 JSONL → 세션(루프)별 비용 집계 JSON
// 단독 실행: node collect.mjs        (콘솔 표 출력)
//            node collect.mjs --json (JSON 출력)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJECTS_DIR = path.join(
  process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude"),
  "projects",
);

// 서브에이전트 완료 알림도 enqueue 로 남는다. 이건 루프 발효가 아니므로 제외한다.
const NOTIFICATION_PREFIXES = ["<agent-message", "<task-notification"];

// 사용자가 직접 입력한 /loop 명령인지 (도구 결과 속 문자열은 제외)
function isLoopPrompt(content) {
  const text = typeof content === "string" ? content
    : Array.isArray(content) && content[0]?.type === "text" ? content[0].text : "";
  return text.trimStart().startsWith("<command-message>loop</command-message>");
}

function loadPrices() {
  return JSON.parse(fs.readFileSync(path.join(HERE, "prices.json"), "utf8"));
}

// 1M 토큰당 단가. 캐시 단가 생략 시 입력 단가 × 공식 배율.
function rateFor(prices, model) {
  const p = prices.models[model];
  if (!p || p.input == null || p.output == null) return null;
  return {
    input: p.input,
    output: p.output,
    cacheWrite5m: p.cacheWrite5m ?? p.input * 1.25,
    cacheWrite1h: p.cacheWrite1h ?? p.input * 2.0,
    cacheRead: p.cacheRead ?? p.input * 0.1,
  };
}

// 파일 단위 파싱 결과 캐시 (경로 → {mtime,size,result}). 서버에서 새로고침이 빨라진다.
const fileCache = new Map();

function parseFile(file, isSub) {
  const st = fs.statSync(file);
  const hit = fileCache.get(file);
  if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) return hit.result;

  const result = { messages: new Map(), title: null, firings: [], loopCommand: false };
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    if (!line) continue;
    // 빠른 사전 필터: 필요한 줄만 JSON.parse
    const isAsst = line.includes('"type":"assistant"');
    const isQueue = line.includes('"queue-operation"');
    const isTitle = line.includes('"ai-title"');
    const isLoopCmd = line.includes("<command-name>/loop</command-name>");
    if (!isAsst && !isQueue && !isTitle && !isLoopCmd) continue;
    let o;
    try { o = JSON.parse(line); } catch { continue; } // 덜 쓰인 줄 무시
    if (isLoopCmd && o.type === "user" && isLoopPrompt(o.message?.content)) result.loopCommand = true;
    if (o.type === "ai-title" && o.aiTitle) result.title = o.aiTitle;
    if (o.type === "queue-operation" && o.operation === "enqueue") {
      const c = typeof o.content === "string" ? o.content.trimStart() : "";
      if (!NOTIFICATION_PREFIXES.some((p) => c.startsWith(p))) result.firings.push(o.timestamp);
    }
    if (o.type === "assistant" && o.message?.usage && o.message.id) {
      const u = o.message.usage;
      const cc = u.cache_creation || {};
      let w5 = cc.ephemeral_5m_input_tokens || 0;
      let w1 = cc.ephemeral_1h_input_tokens || 0;
      // 세부 내역이 비어 있으면 전체를 5분 쓰기로 본다 (계획서 §5.2)
      if (w5 + w1 === 0 && u.cache_creation_input_tokens) w5 = u.cache_creation_input_tokens;
      // 같은 message.id 는 마지막 줄만 남긴다 (스트리밍 중복)
      result.messages.set(o.message.id, {
        ts: o.timestamp,
        model: o.message.model,
        sub: isSub,
        t: {
          input: u.input_tokens || 0,
          output: u.output_tokens || 0,
          cacheWrite5m: w5,
          cacheWrite1h: w1,
          cacheRead: u.cache_read_input_tokens || 0,
        },
      });
    }
  }
  fileCache.set(file, { mtimeMs: st.mtimeMs, size: st.size, result });
  return result;
}

const zeroTokens = () => ({ input: 0, output: 0, cacheWrite5m: 0, cacheWrite1h: 0, cacheRead: 0 });
function addTokens(a, b) { for (const k in a) a[k] += b[k]; }
const tokenSum = (t) => t.input + t.output + t.cacheWrite5m + t.cacheWrite1h + t.cacheRead;

function messageCost(rate, t) {
  if (!rate) return null;
  return (
    t.input * rate.input +
    t.output * rate.output +
    t.cacheWrite5m * rate.cacheWrite5m +
    t.cacheWrite1h * rate.cacheWrite1h +
    t.cacheRead * rate.cacheRead
  ) / 1e6;
}

function buildSession(sessionId, mainFile, subFiles, prices) {
  const main = parseFile(mainFile, false);
  const subs = subFiles.map((f) => parseFile(f, true));
  // 메인 + 서브에이전트를 합친 뒤 전역 중복 제거
  const all = new Map();
  for (const part of [main, ...subs]) for (const [id, m] of part.messages) all.set(id, m);

  const tokens = zeroTokens();
  const byModel = new Map();
  const unpriced = new Set();
  let cost = 0, subCost = 0;
  const perMessage = [];
  for (const m of all.values()) {
    if (tokenSum(m.t) === 0) continue; // <synthetic> 등 빈 응답
    const c = messageCost(rateFor(prices, m.model), m.t);
    if (c == null) unpriced.add(m.model);
    else { cost += c; if (m.sub) subCost += c; }
    addTokens(tokens, m.t);
    const bm = byModel.get(m.model) || { model: m.model, costUsd: c == null ? null : 0, messages: 0, tokens: zeroTokens() };
    if (bm.costUsd != null && c != null) bm.costUsd += c;
    bm.messages++;
    addTokens(bm.tokens, m.t);
    byModel.set(m.model, bm);
    perMessage.push({
      ts: m.ts,
      model: m.model,
      sub: m.sub,
      ctxTokens: m.t.input + m.t.cacheWrite5m + m.t.cacheWrite1h + m.t.cacheRead,
      costUsd: c,
    });
  }
  if (perMessage.length === 0) return null;
  perMessage.sort((a, b) => (a.ts < b.ts ? -1 : 1));

  const firings = main.firings.length;
  const inputSide = tokens.input + tokens.cacheWrite5m + tokens.cacheWrite1h + tokens.cacheRead;
  return {
    sessionId,
    title: main.title || sessionId.slice(0, 8),
    // 헤드리스(claude -p) 실행은 첫 프롬프트가 enqueue 1회로 남으므로, 2회 이상 또는 /loop 명령이 있어야 루프
    isLoop: firings >= 2 || main.loopCommand,
    firstSeen: perMessage[0].ts,
    lastSeen: perMessage[perMessage.length - 1].ts,
    firings,
    firingTimes: main.firings,
    messages: perMessage.length,
    tokens,
    costUsd: cost,
    unpricedModels: [...unpriced],
    costPerFiringUsd: firings > 0 ? cost / firings : null,
    cacheReadRatio: inputSide > 0 ? tokens.cacheRead / inputSide : null,
    subagentCostUsd: subCost,
    subagentFiles: subFiles.length,
    byModel: [...byModel.values()].sort((a, b) => (b.costUsd ?? -1) - (a.costUsd ?? -1)),
    perMessage,
  };
}

export function collect() {
  const prices = loadPrices();
  const projects = [];
  if (!fs.existsSync(PROJECTS_DIR)) return { generatedAt: new Date().toISOString(), projectsDir: PROJECTS_DIR, projects };
  for (const slug of fs.readdirSync(PROJECTS_DIR)) {
    const dir = path.join(PROJECTS_DIR, slug);
    if (!fs.statSync(dir).isDirectory()) continue;
    const sessions = [];
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith(".jsonl")) continue;
      const sessionId = f.slice(0, -6);
      const subDir = path.join(dir, sessionId, "subagents");
      const subFiles = fs.existsSync(subDir)
        ? fs.readdirSync(subDir).filter((x) => x.endsWith(".jsonl")).map((x) => path.join(subDir, x))
        : [];
      const s = buildSession(sessionId, path.join(dir, f), subFiles, prices);
      if (s) sessions.push(s);
    }
    if (sessions.length) {
      sessions.sort((a, b) => b.costUsd - a.costUsd);
      projects.push({ slug, sessions });
    }
  }
  return { generatedAt: new Date().toISOString(), projectsDir: PROJECTS_DIR, krwPerUsd: prices.krwPerUsd, projects };
}

// 단독 실행 시 콘솔 요약
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const data = collect();
  if (process.argv.includes("--json")) {
    process.stdout.write(JSON.stringify(data, null, 2));
  } else {
    const rows = data.projects
      .flatMap((p) => p.sessions.map((s) => ({ ...s, slug: p.slug })))
      .filter((s) => process.argv.includes("--all") || s.isLoop)
      .sort((a, b) => b.costUsd - a.costUsd);
    console.table(rows.map((s) => ({
      제목: s.title.slice(0, 40),
      프로젝트: s.slug.slice(-28),
      발효: s.firings,
      응답: s.messages,
      "비용($)": s.costUsd.toFixed(4) + (s.unpricedModels.length ? " *" : ""),
      "반복당($)": s.costPerFiringUsd?.toFixed(4) ?? "-",
      캐시읽기: s.cacheReadRatio == null ? "-" : (s.cacheReadRatio * 100).toFixed(1) + "%",
    })));
    console.log(`루프 세션 ${rows.length}개 · 합계 $${rows.reduce((a, s) => a + s.costUsd, 0).toFixed(4)} (추정치, * = 단가 미설정 모델 포함)`);
  }
}
