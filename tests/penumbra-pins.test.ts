import { expect, test } from "bun:test";
import { ITEMS } from "../src/data";

test("the Penumbra 83 and the green Eclipse are distinct, with stable progress IDs", () => {
  const race = ITEMS.find((item) => item.id === "pg-eclipse")!;
  const green = ITEMS.find((item) => item.id === "vc-eclipse")!;

  expect(race.area).toBe("port-gellhorn");
  expect(race.title).toContain("nº 83");
  expect(race.where).toContain("Gellhorn International Raceway");
  expect(race.how).toContain("Zenshin");
  expect(race.approx).toBe(true);
  expect(green.area).toBe("vice-city");
  expect(green.where).toContain("Vespucci Island");
  expect(green.how).toContain("HAD YOU");
  expect(ITEMS.filter((item) => item.title.includes("Paul Walker"))).toEqual([green]);
});
