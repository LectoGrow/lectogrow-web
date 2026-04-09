// TODO: 실제 Clerk 연동 시 @clerk/nextjs로 교체
// import { auth } from "@clerk/nextjs/server";

const STUB_USER_ID = "stub-user-001";

/**
 * 현재 인증된 사용자 ID를 반환한다.
 * TODO: Clerk 연동 시 auth()로 교체
 */
export async function getCurrentUserId(): Promise<string> {
  // TODO: 실제 Clerk 연동 시 교체
  // const { userId } = await auth();
  // if (!userId) throw new Error("Unauthorized");
  // return userId;
  return STUB_USER_ID;
}

/**
 * 인증 여부를 확인한다.
 * TODO: Clerk 미들웨어 연동 시 제거 가능
 */
export async function requireAuth(): Promise<string> {
  const userId = await getCurrentUserId();
  if (!userId) {
    throw new Error("Unauthorized");
  }
  return userId;
}

