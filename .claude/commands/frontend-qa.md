---
description: 프론트엔드 변경분을 tokens.css 디자인 시스템·PRD 기준으로 fresh context 검증자(frontend-qa)에게 검증받는다
argument-hint: "[검증 대상 경로·컴포넌트 (생략 시 git 변경분 전체)]"
context: fork
agent: frontend-qa
background: false
---

방금 끝난 작업 하나의 변경분(`git diff HEAD` + 새 파일)만 검증하라. 저장소 전체나 변경 전부터 있던 문제는 검증하지 않는다.

검증 대상 경로: $ARGUMENTS
(비어 있으면 변경분 전체. 경로가 있으면 그 경로의 변경분으로 좁힌다.)

판정 기준은 저장소의 문서(`CLAUDE.md`, `docs/prd/`, `docs/design-tokens.md`)와 `src/app/tokens.css` 뿐이다. 시스템 프롬프트의 검증 방법·체크리스트·보고서 형식을 그대로 따르고, 파일을 수정하지 말고 보고서만 낸다.
