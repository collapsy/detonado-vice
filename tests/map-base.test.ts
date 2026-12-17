import { expect, test } from "bun:test";
import { needsFullMapBase, mapPreviewUrl } from "../src/map-base";

test("wide views and deep zoom with native coverage use smaller map bases", () => {
  expect(needsFullMapBase(400, 3, false)).toBe(false);
  expect(needsFullMapBase(1000, 2, false)).toBe(true);
  expect(needsFullMapBase(4000, 3, true)).toBe(false);
});

test("all eight shipped map bases have a smaller overview alongside the original", async () => {
  const paths = Array.from(new Bun.Glob("assets/*-map.webp").scanSync());
  expect(paths).toHaveLength(8);
  for (const path of paths) {
    const preview = Bun.file(mapPreviewUrl(path));
    expect(await preview.exists()).toBe(true);
    expect(preview.size).toBeLessThan(Bun.file(path).size * 0.5);
  }
});
