/**
 * 오디오 파일의 Storage key를 생성한다.
 * 원본 파일의 확장자를 유지한다.
 * 형태: {userId}/{lectureId}/audio.{ext}  (예: audio.mp3, audio.mp4, audio.m4a)
 */
export function buildAudioKey(userId: string, lectureId: string, originalFileName: string): string {
  const ext = extractExtension(originalFileName);
  return `${userId}/${lectureId}/audio.${ext}`;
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

/**
 * 파일 확장자로부터 MIME 타입을 반환한다.
 * Supabase Storage 업로드 시 contentType을 명시하지 않으면
 * 브라우저/서버가 MIME 타입을 잘못 추론하여 업로드 오류가 발생할 수 있다.
 */
const MIME_MAP: Record<string, string> = {
  // 오디오
  mp3: "audio/mpeg",
  mp4: "audio/mp4",
  m4a: "audio/mp4",
  wav: "audio/wav",
  ogg: "audio/ogg",
  webm: "audio/webm",
  aac: "audio/aac",
  flac: "audio/flac",
  // 슬라이드/문서
  pdf: "application/pdf",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ppt: "application/vnd.ms-powerpoint",
};

export function getMimeType(fileName: string): string {
  const ext = extractExtension(fileName);
  return MIME_MAP[ext] ?? "application/octet-stream";
}
