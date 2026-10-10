import { execSync } from "node:child_process";

// 테스트 시작 전에 test.db에 최신 스키마를 적용한다.
export default function setup() {
  execSync("pnpm exec prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
    stdio: "inherit",
  });
}
