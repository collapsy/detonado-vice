import { expect, test } from "bun:test";
import { MOBILE_DESTINATIONS, activeMapPreset, mobileDestinationFor } from "../src/mobile-navigation";

test("three mobile destinations cover secondary sections without taking them away", () => {
  expect(MOBILE_DESTINATIONS).toEqual(["mapa", "geral", "cem"]);
  expect(mobileDestinationFor("mapa")).toBe("mapa");
  for (const tab of ["capitulos", "colecionaveis", "animais", "carros", "operacoes"])
    expect(mobileDestinationFor(tab)).toBe("geral");
  for (const tab of ["cem", "trofeus", "personagem"]) expect(mobileDestinationFor(tab)).toBe("cem");
});

test("quick filters indicate only the matching layer or preset, not custom mixes", () => {
  expect(activeMapPreset("segredos", new Set(["animais"]), 3)).toBe("segredos");
  expect(activeMapPreset("tudo", new Set(["animais", "carros", "armas"]), 3)).toBe("tudo");
  expect(activeMapPreset("tudo", new Set(["animais"]), 3)).toBe("animais");
  expect(activeMapPreset("tudo", new Set(["carros"]), 3)).toBe("carros");
  expect(activeMapPreset("tudo", new Set(["colecionaveis"]), 3)).toBe("colecionaveis");
  expect(activeMapPreset("tudo", new Set(["animais", "carros"]), 3)).toBeNull();
  expect(activeMapPreset("tudo", new Set(["armas"]), 3)).toBeNull();
});
