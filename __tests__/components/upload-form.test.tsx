import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { UploadForm } from "@/app/dashboard/new/_components/upload-form";

describe("UploadForm", () => {
  it("제목 입력 필드가 렌더링된다", () => {
    render(<UploadForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText("강의 제목")).toBeDefined();
  });

  it("오디오 파일 입력이 렌더링된다", () => {
    render(<UploadForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText("강의 녹음 파일")).toBeDefined();
  });

  it("슬라이드 파일 입력이 렌더링된다", () => {
    render(<UploadForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText("강의자료 파일")).toBeDefined();
  });

  it("제출 버튼이 렌더링된다", () => {
    render(<UploadForm onSubmit={vi.fn()} />);
    expect(screen.getByRole("button", { name: "업로드" })).toBeDefined();
  });
});

