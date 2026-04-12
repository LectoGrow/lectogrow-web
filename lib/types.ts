/** 강의 상태 */
export type LectureStatus = "uploaded" | "processing" | "completed" | "failed";

/** 슬라이드 커버리지 수준 */
export type CoverageLevel = "sufficient" | "insufficient" | "not_mentioned";

/** 전달력 분석 타입 */
export type DeliveryAnalysisType =
  | "speed"
  | "repetition"
  | "key_missing"
  | "strength";

/** 자료 보강 제안 타입 */
export type SuggestionType = "content" | "example" | "structure";

/** 강의 엔티티 */
export interface Lecture {
  id: string;
  userId: string;
  title: string;
  audioFileUrl: string | null;
  slideFileUrl: string | null;
  status: LectureStatus;
  createdAt: string;
  updatedAt: string;
}

/** 전사 결과 */
export interface Transcription {
  id: string;
  lectureId: string;
  content: string;
  timestamps: TranscriptTimestamp[];
  createdAt: string;
}

export interface TranscriptTimestamp {
  start: number; // seconds
  end: number;
  text: string;
}

/** 슬라이드 분석 결과 */
export interface SlideAnalysis {
  id: string;
  lectureId: string;
  slideNumber: number;
  imageUrl: string;
  recognizedContent: string;
  createdAt: string;
}

/** 커버리지 분석 결과 */
export interface CoverageResult {
  id: string;
  lectureId: string;
  slideNumber: number;
  coverageLevel: CoverageLevel;
  detail: Record<string, string | number | boolean>;
  createdAt: string;
}

/** 전달력 분석 결과 */
export interface DeliveryResult {
  id: string;
  lectureId: string;
  analysisType: DeliveryAnalysisType;
  timestampStart: number;
  timestampEnd: number;
  detail: Record<string, string | number | boolean>;
  createdAt: string;
}

/** 보강 제안 */
export interface ImprovementSuggestion {
  id: string;
  lectureId: string;
  slideNumber: number;
  suggestionType: SuggestionType;
  content: string;
  createdAt: string;
}

/** 리포트 (집계) */
export interface LectureReport {
  lectureId: string;
  coverageResults: CoverageResult[];
  deliveryResults: DeliveryResult[];
  suggestions: ImprovementSuggestion[];
}

/** API 응답 래퍼 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// ─── DB Row 타입 (snake_case — Supabase 쿼리 결과 직접 매핑) ───

/** DB lectures 테이블 행 */
export interface LectureRow {
  id: string;
  user_id: string;
  title: string;
  audio_file_url: string | null;  // Storage key (e.g. "userId/lectureId/audio.mp4")
  slide_file_url: string | null;  // Storage key (e.g. "userId/lectureId/original.pdf")
  status: string;
  created_at: string;
  updated_at: string;
}

/** DB coverage_results 테이블 행 */
export interface CoverageResultRow {
  id: string;
  lecture_id: string;
  slide_number: number;
  coverage_level: string;
  detail: Record<string, string | number | boolean>;
  created_at: string;
}

/** DB delivery_results 테이블 행 */
export interface DeliveryResultRow {
  id: string;
  lecture_id: string;
  analysis_type: string;
  timestamp_start: number;
  timestamp_end: number;
  detail: Record<string, string | number | boolean>;
  created_at: string;
}

/** DB improvement_suggestions 테이블 행 */
export interface ImprovementSuggestionRow {
  id: string;
  lecture_id: string;
  slide_number: number;
  suggestion_type: string;
  content: string;
  created_at: string;
}

// ─── DB Row → 도메인 타입 변환 함수 ───

export function toLecture(row: LectureRow): Lecture {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    audioFileUrl: row.audio_file_url,
    slideFileUrl: row.slide_file_url,
    status: row.status as LectureStatus,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toCoverageResult(row: CoverageResultRow): CoverageResult {
  return {
    id: row.id,
    lectureId: row.lecture_id,
    slideNumber: row.slide_number,
    coverageLevel: row.coverage_level as CoverageLevel,
    detail: row.detail,
    createdAt: row.created_at,
  };
}

export function toDeliveryResult(row: DeliveryResultRow): DeliveryResult {
  return {
    id: row.id,
    lectureId: row.lecture_id,
    analysisType: row.analysis_type as DeliveryAnalysisType,
    timestampStart: row.timestamp_start,
    timestampEnd: row.timestamp_end,
    detail: row.detail,
    createdAt: row.created_at,
  };
}

export function toImprovementSuggestion(
  row: ImprovementSuggestionRow
): ImprovementSuggestion {
  return {
    id: row.id,
    lectureId: row.lecture_id,
    slideNumber: row.slide_number,
    suggestionType: row.suggestion_type as SuggestionType,
    content: row.content,
    createdAt: row.created_at,
  };
}
