export const MOBILE_DESTINATIONS = ["mapa", "geral", "cem"] as const;

export function mobileDestinationFor(tab: string): (typeof MOBILE_DESTINATIONS)[number] {
  if (tab === "mapa") return "mapa";
  if (["cem", "trofeus", "personagem"].includes(tab)) return "cem";
  return "geral";
}

export const MOBILE_MAP_PRESETS = [
  { key: "segredos", label: "Segredos" },
  { key: "tudo", label: "Tudo" },
  { key: "colecionaveis", label: "Colecionáveis" },
  { key: "animais", label: "Animais" },
  { key: "carros", label: "Carros" },
] as const;

export function activeMapPreset(mode: string, groups: ReadonlySet<string>, groupCount: number): string | null {
  if (mode === "segredos") return "segredos";
  if (groups.size === groupCount) return "tudo";
  if (groups.size !== 1) return null;
  return MOBILE_MAP_PRESETS.find((preset) => preset.key !== "segredos" &&
    preset.key !== "tudo" && groups.has(preset.key))?.key ?? null;
}
