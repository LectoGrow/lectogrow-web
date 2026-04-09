import { describe, it, expect } from "vitest";
import { supabaseClient } from "@/lib/supabase";

describe("Supabase Stub 클라이언트", () => {
  it("클라이언트 객체가 존재한다", () => {
    expect(supabaseClient).toBeDefined();
  });

  it("storage.upload가 stub 응답을 반환한다", async () => {
    const result = await supabaseClient.storage.upload(
      "test/file.mp3",
      new Blob()
    );
    expect(result).toHaveProperty("path");
    expect(result.error).toBeNull();
  });

  it("from().select()가 빈 배열을 반환한다", async () => {
    const result = await supabaseClient.from("lectures").select();
    expect(result.data).toEqual([]);
    expect(result.error).toBeNull();
  });

  it("from().insert()가 stub 응답을 반환한다", async () => {
    const result = await supabaseClient
      .from("lectures")
      .insert({ title: "test" });
    expect(result.data).toBeDefined();
    expect(result.error).toBeNull();
  });
});

