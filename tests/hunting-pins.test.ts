import { expect, test } from "bun:test";
import { COLLECTIBLE_ITEMS } from "../src/collectibles";
import { EXPANSION_ITEMS } from "../src/expansion";
import { catalogStartIndex, ITEM_LOCATIONS, placeProgressId, placesComplete } from "../src/locations";
import { BLACK_PANTHER_FIRST_STOP } from "../src/hunting-pins";

const id = "animal-hunting-caca-14";
const pins = ITEM_LOCATIONS[id]!;

test("panther opens at the recommended search area regardless of the last map region", () => {
  for (const area of [undefined, "grassrivers", "vice-city", "port-gellhorn"] as const) {
    const index = catalogStartIndex(pins, area);
    expect(index).toBe(2);
    expect(pins[index]).toMatchObject({
      area: "port-gellhorn",
      name: BLACK_PANTHER_FIRST_STOP.name,
      approx: true,
      sourceUrl: BLACK_PANTHER_FIRST_STOP.source,
    });
  }
});

test("items without a recommendation preserve regional selection", () => {
  const alternatives = pins.map((loc) => ({ ...loc, recommended: false }));
  expect(catalogStartIndex(alternatives, "port-gellhorn")).toBe(2);
  expect(catalogStartIndex(alternatives, "grassrivers")).toBe(0);
  expect(catalogStartIndex(alternatives, "vice-city")).toBe(0);
});

test("recommendation preserves all saved progress keys and alternative completion", () => {
  expect(pins.map((_, i) => placeProgressId(id, i))).toEqual([
    `${id}--loc-1`, `${id}--loc-2`, `${id}--loc-3`,
  ]);
  expect(placesComplete(id, [false, false, false])).toBe(false);
  for (const checks of [[true, false, false], [false, true, false], [false, false, true]]) {
    expect(placesComplete(id, checks)).toBe(true);
  }
});

test("animal and deck share the landmark, source wording and spawn caveat", () => {
  for (const wording of [
    pins[2]!.task,
    EXPANSION_ITEMS.find((item) => item.id === id)?.where,
    COLLECTIBLE_ITEMS.find((item) => item.id === "deck-bret-5")?.where,
  ]) {
    expect(wording).toContain(BLACK_PANTHER_FIRST_STOP.route);
    expect(wording).toContain(BLACK_PANTHER_FIRST_STOP.timing);
  }
});
