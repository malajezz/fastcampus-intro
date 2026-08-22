import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  test: {
    // it/expect를 import 없이 사용한다 (강의 문서 예제 형식).
    globals: true,
    // 컴포넌트 테스트를 위해 브라우저 DOM을 흉내낸다.
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    // 스캐폴드 단계라 테스트 파일이 아직 없다. 기능 구현 후 제거할 것.
    passWithNoTests: true,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
