import { expect, test } from "bun:test";
import { COLLECTIBLE_ITEMS } from "../src/collectibles";
import { EXPANSION_ITEMS } from "../src/expansion";
import { catalogStartIndex, ITEM_LOCATIONS, placeProgressId, placesComplete } from "../src/locations";
import { BLACK_PANTHER_ID as id } from "../src/pin-navigation";

const pins = ITEM_LOCATIONS[id]!;

test("panther opens in the current North Kelly search area regardless of the last region", () => {
  for (const area of [undefined, "grassrivers", "vice-city", "port-gellhorn"] as const) {
    const index = catalogStartIndex(pins, area);
    expect(index).toBe(0);
    expect(pins[index]).toMatchObject({ area: "port-gellhorn", x: 59.2, y: 42.6, approx: true, recommended: true });
  }
});

test("items without a recommendation preserve regional selection", () => {
  const alternatives = pins.map((loc) => ({ ...loc, recommended: false }));
  expect(catalogStartIndex(alternatives, "port-gellhorn")).toBe(0);
  expect(catalogStartIndex(alternatives, "grassrivers")).toBe(1);
  expect(catalogStartIndex(alternatives, "vice-city")).toBe(0);
});

test("reordered pins keep their saved progress keys and alternative completion", () => {
  expect(pins.map((_, i) => placeProgressId(id, i))).toEqual([
    `${id}--loc-3`, `${id}--loc-1`, `${id}--loc-2`,
  ]);
  expect(placesComplete(id, [false, false, false])).toBe(false);
  for (const checks of [[true, false, false], [false, true, false], [false, false, true]]) {
    expect(placesComplete(id, checks)).toBe(true);
  }
});

test("North Kelly remains the recommended region in the animal and deck cards", () => {
  for (const wording of [pins[0]!.task, EXPANSION_ITEMS.find((item) => item.id === id)?.where,
    COLLECTIBLE_ITEMS.find((item) => item.id === "deck-bret-5")?.where]) {
    expect(wording).toContain("North Kelly");
  }
});
