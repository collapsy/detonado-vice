import { expect, test } from "bun:test";
import { ITEMS } from "../src/data";
import { ITEM_LOCATIONS, placeProgressId, placesComplete } from "../src/locations";
import { FIRST_PHOTO_INDEX, MISSING_PHOTOS_ID, PHOTO_GUIDE } from "../src/missing-photos";

const locations = ITEM_LOCATIONS[MISSING_PHOTOS_ID]!;

test("the three photo clues retain their original IDs and each requires a report", () => {
  expect(locations).toHaveLength(7);
  const photos = locations.slice(FIRST_PHOTO_INDEX, FIRST_PHOTO_INDEX + 3);
  expect(photos.map((_, i) => placeProgressId(MISSING_PHOTOS_ID, i + FIRST_PHOTO_INDEX))).toEqual(
    ["pg-creepy--loc-4", "pg-creepy--loc-5", "pg-creepy--loc-6"],
  );
  for (const photo of photos) {
    expect(photo.approx).toBe(true);
    expect(photo.sourceUrl).toBe(PHOTO_GUIDE);
    expect(photo.task).toContain("Reportar corpo");
  }
  expect(photos.map((p) => p.name).join(" ")).toMatch(/PRTYGRL.*torre.*submerso/);
});

test("either poster qualifies; each clue keeps its own completion", () => {
  expect(placesComplete(MISSING_PHOTOS_ID,[true,false,true,true,false,true,true])).toBe(false);
  expect(placesComplete(MISSING_PHOTOS_ID,[true,false,true,true,true,true,true])).toBe(true);
  expect(placesComplete(MISSING_PHOTOS_ID,[false,true,true,true,true,true,true])).toBe(true);
});

test("the public mission title is searchable in Portuguese and the card avoids the ending", () => {
  const item = ITEMS.find((i) => i.id === MISSING_PHOTOS_ID)!;
  expect(item.title).toContain("Investigue as Fotos");
  expect(item.how).toContain("não volte ao motel");
  const copy = [item.how, item.reward, ...locations.map((p) => p.task)].join(" ");
  expect(copy).not.toMatch(/Square Specs|mina abandonada|sequestr|identidade do assassino/i);
});
