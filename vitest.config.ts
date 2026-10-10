import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    // 테스트는 개발 DB(dev.db)를 건드리지 않도록 test.db를 따로 쓴다.
    env: { DATABASE_URL: "file:./test.db" },
    globalSetup: "./vitest.global-setup.ts",
    // 같은 test.db를 공유하므로 테스트 파일을 순서대로 실행한다.
    fileParallelism: false,
  },
});
