import { expect, test } from "bun:test";
import { ITEMS } from "../src/data";
import { EXPANSION_ITEMS } from "../src/expansion";
import { ITEM_LOCATIONS, placeProgressId } from "../src/locations";
import { UFO_FIRST } from "../src/ufo-first";

test("UFO initial encounter uses the published road location in every layer", () => {
  const secret = ITEMS.find(i => i.id === "pg-ovni")!;
  const bonus = EXPANSION_ITEMS.find(i => i.id === "bonus-ufo-alien-rescue-alien-dreams")!;
  for (const p of [secret, bonus, ITEM_LOCATIONS[secret.id]![0]!, ITEM_LOCATIONS[bonus.id]![0]!]) {
    expect(p.x).toBeCloseTo((-5631 + 8650) / 5300 * 100, 2);
    expect(p.y).toBeCloseTo((6850 - 3603) / 6300 * 100, 2);
    expect(p.approx).toBe(true);
  }
  expect(ITEM_LOCATIONS[secret.id]![0]!.sourceUrl).toBe(UFO_FIRST.source);
  expect(secret.how).toContain("aleatório");
  expect(secret.how).not.toMatch(/laboratório|pesadelo|South Point/);
  expect(placeProgressId(secret.id, 0)).toBe("pg-ovni--loc-1");
  expect(ITEM_LOCATIONS[secret.id]).toHaveLength(2);
});
