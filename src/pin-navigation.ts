export const BLACK_PANTHER_ID = "animal-hunting-caca-14";

export function pinSearchIntent(query: string): "photos" | "panther" | null {
  const q = query.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  if (/^(?:investig(?:ue|a).*fotos?|(?:as )?fotos? (?:sinistras?|assustadoras?)|creepy photos?|missing persons?|gellhorn.?s missing tourists?)$/.test(q)) return "photos";
  if (/^(?:pantera(?: (?:negra|preta|de|do|da|leonida|lindona|leonída))+|pantera|(?:leonida )?black panther)$/.test(q)) return "panther";
  return null;
}

// Starts after the current clue and wraps, but never returns the current
// clue or crosses into the posters, warehouse or a different mission.
export function nextPhotoClue(current: number, pending: boolean[]): number | null {
  for (let offset = 1; offset < pending.length; offset++) {
    const index = (current + offset) % pending.length;
    if (pending[index]) return index;
  }
  return null;
}
