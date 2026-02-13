import { describe, it, expect } from "vitest";

describe("API Keys Validation", () => {
  it("should have GEMINI_API_KEY environment variable set", () => {
    const geminiKey = process.env.GEMINI_API_KEY;
    expect(geminiKey).toBeDefined();
    expect(geminiKey).toBeTruthy();
    expect(geminiKey).toMatch(/^[a-zA-Z0-9_-]+$/);
  });

  it("should have ELEVENLABS_API_KEY environment variable set", () => {
    const elevenLabsKey = process.env.ELEVENLABS_API_KEY;
    expect(elevenLabsKey).toBeDefined();
    expect(elevenLabsKey).toBeTruthy();
    expect(elevenLabsKey).toMatch(/^[a-zA-Z0-9_-]+$/);
  });

  it("GEMINI_API_KEY should not be empty", () => {
    const geminiKey = process.env.GEMINI_API_KEY;
    expect(geminiKey?.length).toBeGreaterThan(0);
  });

  it("ELEVENLABS_API_KEY should not be empty", () => {
    const elevenLabsKey = process.env.ELEVENLABS_API_KEY;
    expect(elevenLabsKey?.length).toBeGreaterThan(0);
  });
});
