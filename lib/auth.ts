import { auth } from "@clerk/nextjs/server";

/**
 * 현재 인증된 사용자 ID를 반환한다.
 * Clerk auth()에서 userId를 추출한다.
 */
export async function getCurrentUserId(): Promise<string> {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }
  return userId;
}

/**
 * 인증 여부를 확인하고 userId를 반환한다.
 * getCurrentUserId와 동일하지만 의미적으로 "인증 필수"를 나타낸다.
 */
export async function requireAuth(): Promise<string> {
  return getCurrentUserId();
}
