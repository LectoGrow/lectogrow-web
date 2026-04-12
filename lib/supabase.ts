import { createClient } from "@supabase/supabase-js";

if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL environment variable");
}
if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY environment variable");
}

/**
 * 서버 사이드 전용 Supabase 클라이언트 (Service Role Key — RLS bypass)
 *
 * 현재 인증이 Clerk stub 상태이므로 Service Role Key를 사용하여
 * RLS 없이 모든 테이블에 접근한다.
 * Clerk 연동 완료 후 Anon Key 기반 클라이언트와 분리 예정.
 *
 * ⚠️ export 이름을 `supabaseClient`로 유지하는 이유:
 *   기존 테스트가 `vi.mock("@/lib/supabase", () => ({ supabaseClient: ... }))`
 *   패턴으로 모킹하고 있어, 이름을 변경하면 모든 테스트를 수정해야 한다.
 */
export const supabaseClient = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

/**
 * supabaseAdmin — supabaseClient의 별칭 (의미적 구분용)
 * API Route나 서버 컴포넌트에서 "관리자 권한 접근"을 명시하고 싶을 때 사용한다.
 * 실제 인스턴스는 supabaseClient와 동일하다.
 */
export const supabaseAdmin = supabaseClient;
