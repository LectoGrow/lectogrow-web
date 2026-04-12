/**
 * 오디오 파일의 Storage key를 생성한다.
 * 형태: {userId}/{lectureId}/audio.mp4
 */
export function buildAudioKey(userId: string, lectureId: string): string {
  return `${userId}/${lectureId}/audio.mp4`;
}

/**
 * 슬라이드 파일의 Storage key를 생성한다.
 * 확장자를 원본 파일에서 추출하여 original.{ext} 형태로 생성.
 * 형태: {userId}/{lectureId}/original.pdf
 */
export function buildSlideKey(
  userId: string,
  lectureId: string,
  originalFileName: string,
): string {
  const ext = extractExtension(originalFileName);
  return `${userId}/${lectureId}/original.${ext}`;
}

/**
 * 파일명에서 확장자를 추출한다.
 * 확장자가 없으면 "bin"을 반환한다.
 */
export function extractExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf(".");
  if (dotIndex <= 0) return "bin";
  return fileName.slice(dotIndex + 1).toLowerCase();
}

