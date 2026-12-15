// Extensões de cobertura além dos 6 recortes: nordeste de Kalaga
// (Little Hardin Island/farol St. Lucia e Sharktooth Island) e norte
// de Vice City (Belville). Tiles GTADB day z6 (2 px/m) e satélite
// "satellite,1" z7 (4 px/m, guardadas a 2,5 px/m), mesma projeção dos
// recortes (px=(gx+16384)*escala) — o GameMap desenha as extensões
// posicionadas pelas coordenadas do jogo, como os recortes vizinhos.
// Gerado dos tiles baixados de maps.gtadb.org com Referer
// map.gtadb.org em 2026-12-15 (2.537 tiles, 0 inválidos).
import type { NativeTiles } from "./tiles";

import ext_ne_base from "./assets/ext-ne-map.webp";
import t_ne_0_0 from "./assets/tiles/ext-ne-0-0.webp";
import t_ne_0_1 from "./assets/tiles/ext-ne-0-1.webp";
import t_ne_0_2 from "./assets/tiles/ext-ne-0-2.webp";
import t_ne_1_0 from "./assets/tiles/ext-ne-1-0.webp";
import t_ne_1_1 from "./assets/tiles/ext-ne-1-1.webp";
import t_ne_1_2 from "./assets/tiles/ext-ne-1-2.webp";
import t_ne_2_0 from "./assets/tiles/ext-ne-2-0.webp";
import t_ne_2_1 from "./assets/tiles/ext-ne-2-1.webp";
import t_ne_2_2 from "./assets/tiles/ext-ne-2-2.webp";
import s_ne_0_0 from "./assets/sat/ext-ne-0-0.webp";
import s_ne_0_1 from "./assets/sat/ext-ne-0-1.webp";
import s_ne_0_2 from "./assets/sat/ext-ne-0-2.webp";
import s_ne_0_3 from "./assets/sat/ext-ne-0-3.webp";
import s_ne_0_4 from "./assets/sat/ext-ne-0-4.webp";
import s_ne_1_0 from "./assets/sat/ext-ne-1-0.webp";
import s_ne_1_1 from "./assets/sat/ext-ne-1-1.webp";
import s_ne_1_2 from "./assets/sat/ext-ne-1-2.webp";
import s_ne_1_3 from "./assets/sat/ext-ne-1-3.webp";
import s_ne_1_4 from "./assets/sat/ext-ne-1-4.webp";
import s_ne_2_0 from "./assets/sat/ext-ne-2-0.webp";
import s_ne_2_1 from "./assets/sat/ext-ne-2-1.webp";
import s_ne_2_2 from "./assets/sat/ext-ne-2-2.webp";
import s_ne_2_3 from "./assets/sat/ext-ne-2-3.webp";
import s_ne_2_4 from "./assets/sat/ext-ne-2-4.webp";
import s_ne_3_0 from "./assets/sat/ext-ne-3-0.webp";
import s_ne_3_1 from "./assets/sat/ext-ne-3-1.webp";
import s_ne_3_2 from "./assets/sat/ext-ne-3-2.webp";
import s_ne_3_3 from "./assets/sat/ext-ne-3-3.webp";
import s_ne_3_4 from "./assets/sat/ext-ne-3-4.webp";
import s_ne_4_0 from "./assets/sat/ext-ne-4-0.webp";
import s_ne_4_1 from "./assets/sat/ext-ne-4-1.webp";
import s_ne_4_2 from "./assets/sat/ext-ne-4-2.webp";
import s_ne_4_3 from "./assets/sat/ext-ne-4-3.webp";
import s_ne_4_4 from "./assets/sat/ext-ne-4-4.webp";
import s_ne_5_0 from "./assets/sat/ext-ne-5-0.webp";
import s_ne_5_1 from "./assets/sat/ext-ne-5-1.webp";
import s_ne_5_2 from "./assets/sat/ext-ne-5-2.webp";
import s_ne_5_3 from "./assets/sat/ext-ne-5-3.webp";
import s_ne_5_4 from "./assets/sat/ext-ne-5-4.webp";
import ext_belville_base from "./assets/ext-belville-map.webp";
import t_belville_0_0 from "./assets/tiles/ext-belville-0-0.webp";
import t_belville_0_1 from "./assets/tiles/ext-belville-0-1.webp";
import s_belville_0_0 from "./assets/sat/ext-belville-0-0.webp";
import s_belville_0_1 from "./assets/sat/ext-belville-0-1.webp";
import s_belville_0_2 from "./assets/sat/ext-belville-0-2.webp";
import s_belville_0_3 from "./assets/sat/ext-belville-0-3.webp";
import s_belville_1_0 from "./assets/sat/ext-belville-1-0.webp";
import s_belville_1_1 from "./assets/sat/ext-belville-1-1.webp";
import s_belville_1_2 from "./assets/sat/ext-belville-1-2.webp";
import s_belville_1_3 from "./assets/sat/ext-belville-1-3.webp";

export interface ExtCrop {
  gx: number;
  gyTop: number;
  wM: number;
  hM: number;
  base: string;
  day: NativeTiles;
  sat: NativeTiles;
}

export const EXT_CROPS: ExtCrop[] = [
  {
    gx: -1024, gyTop: 7680, wM: 2424, hM: 2680, base: ext_ne_base,
    day: { w: 4848, h: 5360, tile: 2048, cols: 3, rows: 3, urls: [t_ne_0_0, t_ne_0_1, t_ne_0_2, t_ne_1_0, t_ne_1_1, t_ne_1_2, t_ne_2_0, t_ne_2_1, t_ne_2_2] },
    sat: { w: 4848, h: 5360, tile: 1024, cols: 5, rows: 6, urls: [s_ne_0_0, s_ne_0_1, s_ne_0_2, s_ne_0_3, s_ne_0_4, s_ne_1_0, s_ne_1_1, s_ne_1_2, s_ne_1_3, s_ne_1_4, s_ne_2_0, s_ne_2_1, s_ne_2_2, s_ne_2_3, s_ne_2_4, s_ne_3_0, s_ne_3_1, s_ne_3_2, s_ne_3_3, s_ne_3_4, s_ne_4_0, s_ne_4_1, s_ne_4_2, s_ne_4_3, s_ne_4_4, s_ne_5_0, s_ne_5_1, s_ne_5_2, s_ne_5_3, s_ne_5_4] },
  },
  {
    gx: -2200, gyTop: 3600, wM: 1600, hM: 920, base: ext_belville_base,
    day: { w: 3200, h: 1840, tile: 2048, cols: 2, rows: 1, urls: [t_belville_0_0, t_belville_0_1] },
    sat: { w: 3200, h: 1840, tile: 1024, cols: 4, rows: 2, urls: [s_belville_0_0, s_belville_0_1, s_belville_0_2, s_belville_0_3, s_belville_1_0, s_belville_1_1, s_belville_1_2, s_belville_1_3] },
  },
];
