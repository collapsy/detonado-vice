export function pinVisual(widthM: number, selected: boolean) {
  if (selected) return { kind: "selected", size: 32, hit: 44 } as const;
  if (widthM > 0 && widthM <= 1800) return { kind: "icon", size: 24, hit: 34 } as const;
  return { kind: "dot", size: 10, hit: 32 } as const;
}
