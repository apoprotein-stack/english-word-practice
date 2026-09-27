import { describe, expect, it } from "vitest";

import { LESSONS, getDailyLesson } from "../lib/lesson-data";

describe("daily lesson rotation", () => {
  it("contains a complete seven-day lesson cycle", () => {
    expect(LESSONS).toHaveLength(7);
    expect(new Set(LESSONS.map((lesson) => lesson.id)).size).toBe(7);
    expect(LESSONS.map((lesson) => lesson.day)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("selects the correct lesson by local calendar date", () => {
    expect(getDailyLesson(new Date(2026, 8, 25)).id).toBe("running-late-for-work");
    expect(getDailyLesson(new Date(2026, 8, 26)).id).toBe("coffee-shop-order");
    expect(getDailyLesson(new Date(2026, 8, 27)).id).toBe("weekend-hike");
  });

  it("wraps to day one after the seven-day cycle", () => {
    expect(getDailyLesson(new Date(2026, 9, 2)).id).toBe("running-late-for-work");
  });
});
