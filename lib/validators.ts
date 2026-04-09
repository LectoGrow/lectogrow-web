import { z } from "zod";

/** 강의 생성 요청 */
export const lectureCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "제목은 필수입니다")
    .max(200, "제목은 200자 이내여야 합니다"),
});

/** 강의 상태 */
export const lectureStatusSchema = z.enum([
  "uploaded",
  "processing",
  "completed",
  "failed",
]);

/** 커버리지 수준 */
export const coverageLevelSchema = z.enum([
  "sufficient",
  "insufficient",
  "not_mentioned",
]);

/** 전달력 분석 타입 */
export const deliveryAnalysisTypeSchema = z.enum([
  "speed",
  "repetition",
  "key_missing",
  "strength",
]);

/** 보강 제안 타입 */
export const suggestionTypeSchema = z.enum(["content", "example", "structure"]);

/** 파일 업로드 메타데이터 */
export const fileUploadMetaSchema = z.object({
  audioFileName: z.string().min(1),
  audioFileType: z
    .string()
    .refine(
      (t) => ["audio/mpeg", "video/mp4", "audio/mp4"].includes(t),
      "지원하지 않는 오디오 형식입니다 (mp3, mp4만 허용)"
    ),
  slideFileName: z.string().min(1),
  slideFileType: z
    .string()
    .refine(
      (t) =>
        [
          "application/pdf",
          "application/vnd.ms-powerpoint",
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        ].includes(t),
      "지원하지 않는 자료 형식입니다 (PDF, PPT만 허용)"
    ),
});

