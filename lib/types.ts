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

