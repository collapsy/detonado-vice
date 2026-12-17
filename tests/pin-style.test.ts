import { expect, test } from "bun:test";
import { pinVisual } from "../src/pin-style";
import { CHAPTER_THREE_CHECKS } from "../src/chapter-three-audit";
import { ITEM_LOCATIONS } from "../src/locations";
import { ITEMS } from "../src/data";

test("map shows plain dots from afar, icons near, and enlarges only the selected pin", () => {
  expect(pinVisual(5000, false).kind).toBe("dot");
  expect(pinVisual(1300, false).kind).toBe("icon");
  expect(pinVisual(5000, true)).toMatchObject({ kind: "selected", hit: 44 });
  expect(pinVisual(0, false).kind).toBe("dot");
});

test("the chapter 3 audit covers ten real places or start markers and retains photo indexes", () => {
  expect(CHAPTER_THREE_CHECKS).toHaveLength(10);
  expect(new Set(CHAPTER_THREE_CHECKS.map((row) => row.name)).size).toBe(10);
  for (const row of CHAPTER_THREE_CHECKS) {
    expect(ITEMS.some((item) => item.id === row.itemId)).toBe(true);
    expect(row.source.startsWith("https://")).toBe(true);
    if (row.placeIndex != null) expect(ITEM_LOCATIONS[row.itemId]?.[row.placeIndex]?.approx).toBe(true);
  }
});
