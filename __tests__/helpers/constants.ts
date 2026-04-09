/** 테스트에서 사용하는 기본 URL — localhost 직접 하드코딩 방지 */
export const TEST_BASE_URL =
  process.env.TEST_BASE_URL ?? "http://localhost:3000";

/** 테스트용 API 경로 생성 헬퍼 */
export function apiUrl(path: string): string {
  return `${TEST_BASE_URL}${path}`;
}

