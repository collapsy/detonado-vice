import { expect, test } from "bun:test";
import { nextPhotoClue, pinSearchIntent } from "../src/pin-navigation";

test("common spellings show direct map shortcuts without hijacking unrelated searches", () => {
  for (const q of ["Investigue as Fotos", "investiga as fotos", "Creepy Photos", "fotos sinistras"]) expect(pinSearchIntent(q)).toBe("photos");
  for (const q of ["pantera", "pantera preta de lindona", "pantera-negra-de-Leonida", "Leonida Black Panther"]) expect(pinSearchIntent(q)).toBe("panther");
  for (const q of ["carro da pantera", "fotos da praia", "murais", ""]) expect(pinSearchIntent(q)).toBeNull();
});

test("next clue skips reported photos, wraps, and cannot advance to another mission", () => {
  expect(nextPhotoClue(0, [true, false, true])).toBe(2);
  expect(nextPhotoClue(2, [true, false, false])).toBe(0);
  expect(nextPhotoClue(2, [false, false, true])).toBeNull();
  expect(nextPhotoClue(0, [false, false, false])).toBeNull();
});
