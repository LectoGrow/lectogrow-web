import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    globals: true,
    include: ["__tests__/**/*.test.{ts,tsx}"],
    env: {
      // lib/sqs.ts는 모듈 최상위에서 환경변수를 검증한다.
      // 테스트 실행 시 .env / .env.local의 값이 없으면 아래 fallback을 사용한다.
      // 실제 AWS에 연결하지 않도록 테스트에서 @aws-sdk/client-sqs를 vi.mock으로 대체한다.
      SQS_QUEUE_URL: process.env.SQS_QUEUE_URL ?? "https://sqs.test.invalid/test-queue",
      AWS_REGION: process.env.AWS_REGION ?? "us-east-1",
    },
  },
});
