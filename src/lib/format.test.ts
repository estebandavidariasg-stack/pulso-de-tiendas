import { describe, expect, it } from "vitest";
import { formatDate, plural } from "./format";

describe("formatDate", () => {
  it("una fecha sin hora conserva su día", () => {
    expect(formatDate("2026-12-18")).toMatch(/^18 /);
  });

  it("una fecha con hora usa el día de Colombia", () => {
    expect(formatDate("2026-12-18T03:00:00.000Z")).toMatch(/^17 /);
  });
});

describe("plural", () => {
  it("distingue uno de varios", () => {
    expect(plural(1, "elemento", "elementos")).toBe("1 elemento");
    expect(plural(0, "elemento", "elementos")).toBe("0 elementos");
  });
});
