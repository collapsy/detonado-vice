import { expect, test } from "bun:test";
import { ITEMS } from "../src/data";
import { EXPANSION_ITEMS } from "../src/expansion";
import { ITEM_LOCATIONS, placeProgressId } from "../src/locations";
import { UFO_FIRST, UFO_NEXT_SPOILER, ufoSecretVisible, migrateUfoProgress } from "../src/ufo-first";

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
  expect(ITEM_LOCATIONS[secret.id]).toHaveLength(1);
  expect(ITEM_LOCATIONS[bonus.id]).toHaveLength(2);
  expect(bonus.spoiler).toBe(UFO_NEXT_SPOILER);
});

test("the continuation is not available through either map or search until opted in", () => {
  expect(ufoSecretVisible("pg-ovni", new Set())).toBe(true);
  expect(ufoSecretVisible("gr-alien", new Set())).toBe(false);
  expect(ufoSecretVisible("gr-alien", new Set([UFO_NEXT_SPOILER]))).toBe(true);
  expect(ufoSecretVisible("gr-alien", new Set(["cap-4"]))).toBe(false);
});

test("changing the first encounter to a single pin keeps checks and respects bonus edits", () => {
  const old = {"pg-ovni": "pendente", "pg-ovni--loc-1": "feito", "pg-ovni--loc-2": "pendente", "bonus-ufo-alien-rescue-alien-dreams--loc-2": "feito", "other": "perdi"} as const;
  const next = migrateUfoProgress(old);
  expect(next["pg-ovni"]).toBe("feito");
  expect(next["pg-ovni--loc-1"]).toBe("feito");
  expect(next["pg-ovni--loc-2"]).toBe("pendente");
  expect(next["bonus-ufo-alien-rescue-alien-dreams--loc-1"]).toBe("feito");
  expect(next["bonus-ufo-alien-rescue-alien-dreams--loc-2"]).toBe("feito");
  expect(next.other).toBe("perdi");
  expect(migrateUfoProgress({ "other": "feito" })).toEqual({ "other": "feito" });
});
