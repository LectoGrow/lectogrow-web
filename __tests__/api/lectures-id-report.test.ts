// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { GET } from "@/app/api/lectures/[id]/report/route";
import { apiUrl } from "@/__tests__/helpers/constants";

vi.mock("@/lib/auth", () => ({
  requireAuth: vi.fn().mockResolvedValue("stub-user-001"),
}));

// mock 데이터 변경 사유: API Route가 toCoverageResult/toDeliveryResult/toImprovementSuggestion
// 변환 함수를 사용하여 snake_case DB Row → camelCase 도메인 타입으로 변환하므로,
// mock 데이터도 DB Row 형태(snake_case)로 변경.
const mockCoverage = [
  {
    id: "cov-1",
    lecture_id: "lecture-001",
    slide_number: 1,
    coverage_level: "sufficient",
    detail: { summary: "충분히 설명됨" },
    created_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "cov-2",
    lecture_id: "lecture-001",
    slide_number: 2,
    coverage_level: "insufficient",
    detail: { summary: "부족하게 설명됨" },
    created_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "cov-3",
    lecture_id: "lecture-001",
    slide_number: 3,
    coverage_level: "not_mentioned",
    detail: { summary: "언급 안 됨" },
    created_at: "2025-01-01T00:00:00Z",
  },
];

const mockDelivery = [
  {
    id: "del-1",
    lecture_id: "lecture-001",
    analysis_type: "speed",
    timestamp_start: 120,
    timestamp_end: 180,
    detail: { wpm: 210, assessment: "너무 빠름" },
    created_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "del-2",
    lecture_id: "lecture-001",
    analysis_type: "strength",
    timestamp_start: 300,
    timestamp_end: 360,
    detail: { assessment: "명확하고 밀도 있는 설명" },
    created_at: "2025-01-01T00:00:00Z",
  },
];

const mockSuggestions = [
  {
    id: "sug-1",
    lecture_id: "lecture-001",
    slide_number: 2,
    suggestion_type: "content",
    content: "이 페이지에서 다형성 개념 설명을 보완하세요",
    created_at: "2025-01-01T00:00:00Z",
  },
];

// 테이블별 다른 데이터를 반환하는 mock
vi.mock("@/lib/supabase", () => ({
  supabaseClient: {
    from: vi.fn().mockImplementation((table: string) => ({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({
          data:
            table === "coverage_results"
              ? mockCoverage
              : table === "delivery_results"
                ? mockDelivery
                : table === "improvement_suggestions"
                  ? mockSuggestions
                  : [],
          error: null,
        }),
      }),
    })),
  },
}));

describe("GET /api/lectures/[id]/report", () => {
  it("리포트 데이터를 통합하여 반환한다", async () => {
    const request = new Request(
      apiUrl("/api/lectures/lecture-001/report")
    );
    const context = { params: Promise.resolve({ id: "lecture-001" }) };

    const response = await GET(request, context);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.lectureId).toBe("lecture-001");
    expect(body.data.coverageResults).toHaveLength(3);
    expect(body.data.deliveryResults).toHaveLength(2);
    expect(body.data.suggestions).toHaveLength(1);
  });

  it("커버리지 결과에 세 가지 수준이 모두 포함된다", async () => {
    const request = new Request(
      apiUrl("/api/lectures/lecture-001/report")
    );
    const context = { params: Promise.resolve({ id: "lecture-001" }) };

    const response = await GET(request, context);
    const body = await response.json();

    const levels = body.data.coverageResults.map(
      (r: { coverageLevel: string }) => r.coverageLevel
    );
    expect(levels).toContain("sufficient");
    expect(levels).toContain("insufficient");
    expect(levels).toContain("not_mentioned");
  });
});

