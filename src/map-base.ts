export const MAP_PREVIEW_WIDTH = 1440;

export function mapPreviewUrl(url: string) {
  return url.replace(/-map\.webp$/, "-map-preview.webp");
}

// Wide views need only the overview. At deep zoom the native visible
// tiles supply detail; the preview is just the fallback while they load.
export function needsFullMapBase(planeWidth: number, dpr: number, nativeTiles: boolean) {
  return !nativeTiles && planeWidth * dpr > MAP_PREVIEW_WIDTH * 1.05;
}
