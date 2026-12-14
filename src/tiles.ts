// Fatias em resolução nativa dos tiles GTADB z6 (2 px/m), geradas dos
// mesmos recortes das imagens-base de 3600px, re-codificadas em webp
// q85 direto dos JPGs originais dos tiles (a q62 anterior comia a borda
// dos telhados no zoom fundo). Cada fatia cobre 2048px nativos
// (1024 m); o GameMap só carrega as que intersectam a vista quando o
// zoom passa da resolução da imagem-base — é o que permite aproximar
// até ver casas individuais sem borrão.
import type { MapArea } from "./data";

import t_key_lento_0_0 from "./assets/tiles/key-lento-0-0.webp";
import t_key_lento_0_1 from "./assets/tiles/key-lento-0-1.webp";
import t_key_lento_0_2 from "./assets/tiles/key-lento-0-2.webp";
import t_key_lento_0_3 from "./assets/tiles/key-lento-0-3.webp";
import t_key_lento_0_4 from "./assets/tiles/key-lento-0-4.webp";
import t_key_lento_0_5 from "./assets/tiles/key-lento-0-5.webp";
import t_key_lento_0_6 from "./assets/tiles/key-lento-0-6.webp";
import t_key_lento_0_7 from "./assets/tiles/key-lento-0-7.webp";
import t_key_lento_1_0 from "./assets/tiles/key-lento-1-0.webp";
import t_key_lento_1_1 from "./assets/tiles/key-lento-1-1.webp";
import t_key_lento_1_2 from "./assets/tiles/key-lento-1-2.webp";
import t_key_lento_1_3 from "./assets/tiles/key-lento-1-3.webp";
import t_key_lento_1_4 from "./assets/tiles/key-lento-1-4.webp";
import t_key_lento_1_5 from "./assets/tiles/key-lento-1-5.webp";
import t_key_lento_1_6 from "./assets/tiles/key-lento-1-6.webp";
import t_key_lento_1_7 from "./assets/tiles/key-lento-1-7.webp";
import t_key_lento_2_0 from "./assets/tiles/key-lento-2-0.webp";
import t_key_lento_2_1 from "./assets/tiles/key-lento-2-1.webp";
import t_key_lento_2_2 from "./assets/tiles/key-lento-2-2.webp";
import t_key_lento_2_3 from "./assets/tiles/key-lento-2-3.webp";
import t_key_lento_2_4 from "./assets/tiles/key-lento-2-4.webp";
import t_key_lento_2_5 from "./assets/tiles/key-lento-2-5.webp";
import t_key_lento_2_6 from "./assets/tiles/key-lento-2-6.webp";
import t_key_lento_2_7 from "./assets/tiles/key-lento-2-7.webp";
import t_key_lento_3_0 from "./assets/tiles/key-lento-3-0.webp";
import t_key_lento_3_1 from "./assets/tiles/key-lento-3-1.webp";
import t_key_lento_3_2 from "./assets/tiles/key-lento-3-2.webp";
import t_key_lento_3_3 from "./assets/tiles/key-lento-3-3.webp";
import t_key_lento_3_4 from "./assets/tiles/key-lento-3-4.webp";
import t_key_lento_3_5 from "./assets/tiles/key-lento-3-5.webp";
import t_key_lento_3_6 from "./assets/tiles/key-lento-3-6.webp";
import t_key_lento_3_7 from "./assets/tiles/key-lento-3-7.webp";
import t_key_lento_4_0 from "./assets/tiles/key-lento-4-0.webp";
import t_key_lento_4_1 from "./assets/tiles/key-lento-4-1.webp";
import t_key_lento_4_2 from "./assets/tiles/key-lento-4-2.webp";
import t_key_lento_4_3 from "./assets/tiles/key-lento-4-3.webp";
import t_key_lento_4_4 from "./assets/tiles/key-lento-4-4.webp";
import t_key_lento_4_5 from "./assets/tiles/key-lento-4-5.webp";
import t_key_lento_4_6 from "./assets/tiles/key-lento-4-6.webp";
import t_key_lento_4_7 from "./assets/tiles/key-lento-4-7.webp";
import t_port_gellhorn_0_0 from "./assets/tiles/port-gellhorn-0-0.webp";
import t_port_gellhorn_0_1 from "./assets/tiles/port-gellhorn-0-1.webp";
import t_port_gellhorn_0_2 from "./assets/tiles/port-gellhorn-0-2.webp";
import t_port_gellhorn_0_3 from "./assets/tiles/port-gellhorn-0-3.webp";
import t_port_gellhorn_0_4 from "./assets/tiles/port-gellhorn-0-4.webp";
import t_port_gellhorn_0_5 from "./assets/tiles/port-gellhorn-0-5.webp";
import t_port_gellhorn_1_0 from "./assets/tiles/port-gellhorn-1-0.webp";
import t_port_gellhorn_1_1 from "./assets/tiles/port-gellhorn-1-1.webp";
import t_port_gellhorn_1_2 from "./assets/tiles/port-gellhorn-1-2.webp";
import t_port_gellhorn_1_3 from "./assets/tiles/port-gellhorn-1-3.webp";
import t_port_gellhorn_1_4 from "./assets/tiles/port-gellhorn-1-4.webp";
import t_port_gellhorn_1_5 from "./assets/tiles/port-gellhorn-1-5.webp";
import t_port_gellhorn_2_0 from "./assets/tiles/port-gellhorn-2-0.webp";
import t_port_gellhorn_2_1 from "./assets/tiles/port-gellhorn-2-1.webp";
import t_port_gellhorn_2_2 from "./assets/tiles/port-gellhorn-2-2.webp";
import t_port_gellhorn_2_3 from "./assets/tiles/port-gellhorn-2-3.webp";
import t_port_gellhorn_2_4 from "./assets/tiles/port-gellhorn-2-4.webp";
import t_port_gellhorn_2_5 from "./assets/tiles/port-gellhorn-2-5.webp";
import t_port_gellhorn_3_0 from "./assets/tiles/port-gellhorn-3-0.webp";
import t_port_gellhorn_3_1 from "./assets/tiles/port-gellhorn-3-1.webp";
import t_port_gellhorn_3_2 from "./assets/tiles/port-gellhorn-3-2.webp";
import t_port_gellhorn_3_3 from "./assets/tiles/port-gellhorn-3-3.webp";
import t_port_gellhorn_3_4 from "./assets/tiles/port-gellhorn-3-4.webp";
import t_port_gellhorn_3_5 from "./assets/tiles/port-gellhorn-3-5.webp";
import t_port_gellhorn_4_0 from "./assets/tiles/port-gellhorn-4-0.webp";
import t_port_gellhorn_4_1 from "./assets/tiles/port-gellhorn-4-1.webp";
import t_port_gellhorn_4_2 from "./assets/tiles/port-gellhorn-4-2.webp";
import t_port_gellhorn_4_3 from "./assets/tiles/port-gellhorn-4-3.webp";
import t_port_gellhorn_4_4 from "./assets/tiles/port-gellhorn-4-4.webp";
import t_port_gellhorn_4_5 from "./assets/tiles/port-gellhorn-4-5.webp";
import t_port_gellhorn_5_0 from "./assets/tiles/port-gellhorn-5-0.webp";
import t_port_gellhorn_5_1 from "./assets/tiles/port-gellhorn-5-1.webp";
import t_port_gellhorn_5_2 from "./assets/tiles/port-gellhorn-5-2.webp";
import t_port_gellhorn_5_3 from "./assets/tiles/port-gellhorn-5-3.webp";
import t_port_gellhorn_5_4 from "./assets/tiles/port-gellhorn-5-4.webp";
import t_port_gellhorn_5_5 from "./assets/tiles/port-gellhorn-5-5.webp";
import t_port_gellhorn_6_0 from "./assets/tiles/port-gellhorn-6-0.webp";
import t_port_gellhorn_6_1 from "./assets/tiles/port-gellhorn-6-1.webp";
import t_port_gellhorn_6_2 from "./assets/tiles/port-gellhorn-6-2.webp";
import t_port_gellhorn_6_3 from "./assets/tiles/port-gellhorn-6-3.webp";
import t_port_gellhorn_6_4 from "./assets/tiles/port-gellhorn-6-4.webp";
import t_port_gellhorn_6_5 from "./assets/tiles/port-gellhorn-6-5.webp";
import t_vice_city_0_0 from "./assets/tiles/vice-city-0-0.webp";
import t_vice_city_0_1 from "./assets/tiles/vice-city-0-1.webp";
import t_vice_city_0_2 from "./assets/tiles/vice-city-0-2.webp";
import t_vice_city_0_3 from "./assets/tiles/vice-city-0-3.webp";
import t_vice_city_0_4 from "./assets/tiles/vice-city-0-4.webp";
import t_vice_city_0_5 from "./assets/tiles/vice-city-0-5.webp";
import t_vice_city_1_0 from "./assets/tiles/vice-city-1-0.webp";
import t_vice_city_1_1 from "./assets/tiles/vice-city-1-1.webp";
import t_vice_city_1_2 from "./assets/tiles/vice-city-1-2.webp";
import t_vice_city_1_3 from "./assets/tiles/vice-city-1-3.webp";
import t_vice_city_1_4 from "./assets/tiles/vice-city-1-4.webp";
import t_vice_city_1_5 from "./assets/tiles/vice-city-1-5.webp";
import t_vice_city_2_0 from "./assets/tiles/vice-city-2-0.webp";
import t_vice_city_2_1 from "./assets/tiles/vice-city-2-1.webp";
import t_vice_city_2_2 from "./assets/tiles/vice-city-2-2.webp";
import t_vice_city_2_3 from "./assets/tiles/vice-city-2-3.webp";
import t_vice_city_2_4 from "./assets/tiles/vice-city-2-4.webp";
import t_vice_city_2_5 from "./assets/tiles/vice-city-2-5.webp";
import t_vice_city_3_0 from "./assets/tiles/vice-city-3-0.webp";
import t_vice_city_3_1 from "./assets/tiles/vice-city-3-1.webp";
import t_vice_city_3_2 from "./assets/tiles/vice-city-3-2.webp";
import t_vice_city_3_3 from "./assets/tiles/vice-city-3-3.webp";
import t_vice_city_3_4 from "./assets/tiles/vice-city-3-4.webp";
import t_vice_city_3_5 from "./assets/tiles/vice-city-3-5.webp";
import t_vice_city_4_0 from "./assets/tiles/vice-city-4-0.webp";
import t_vice_city_4_1 from "./assets/tiles/vice-city-4-1.webp";
import t_vice_city_4_2 from "./assets/tiles/vice-city-4-2.webp";
import t_vice_city_4_3 from "./assets/tiles/vice-city-4-3.webp";
import t_vice_city_4_4 from "./assets/tiles/vice-city-4-4.webp";
import t_vice_city_4_5 from "./assets/tiles/vice-city-4-5.webp";
import t_vice_city_5_0 from "./assets/tiles/vice-city-5-0.webp";
import t_vice_city_5_1 from "./assets/tiles/vice-city-5-1.webp";
import t_vice_city_5_2 from "./assets/tiles/vice-city-5-2.webp";
import t_vice_city_5_3 from "./assets/tiles/vice-city-5-3.webp";
import t_vice_city_5_4 from "./assets/tiles/vice-city-5-4.webp";
import t_vice_city_5_5 from "./assets/tiles/vice-city-5-5.webp";
import t_grassrivers_0_0 from "./assets/tiles/grassrivers-0-0.webp";
import t_grassrivers_0_1 from "./assets/tiles/grassrivers-0-1.webp";
import t_grassrivers_0_2 from "./assets/tiles/grassrivers-0-2.webp";
import t_grassrivers_0_3 from "./assets/tiles/grassrivers-0-3.webp";
import t_grassrivers_0_4 from "./assets/tiles/grassrivers-0-4.webp";
import t_grassrivers_1_0 from "./assets/tiles/grassrivers-1-0.webp";
import t_grassrivers_1_1 from "./assets/tiles/grassrivers-1-1.webp";
import t_grassrivers_1_2 from "./assets/tiles/grassrivers-1-2.webp";
import t_grassrivers_1_3 from "./assets/tiles/grassrivers-1-3.webp";
import t_grassrivers_1_4 from "./assets/tiles/grassrivers-1-4.webp";
import t_grassrivers_2_0 from "./assets/tiles/grassrivers-2-0.webp";
import t_grassrivers_2_1 from "./assets/tiles/grassrivers-2-1.webp";
import t_grassrivers_2_2 from "./assets/tiles/grassrivers-2-2.webp";
import t_grassrivers_2_3 from "./assets/tiles/grassrivers-2-3.webp";
import t_grassrivers_2_4 from "./assets/tiles/grassrivers-2-4.webp";
import t_grassrivers_3_0 from "./assets/tiles/grassrivers-3-0.webp";
import t_grassrivers_3_1 from "./assets/tiles/grassrivers-3-1.webp";
import t_grassrivers_3_2 from "./assets/tiles/grassrivers-3-2.webp";
import t_grassrivers_3_3 from "./assets/tiles/grassrivers-3-3.webp";
import t_grassrivers_3_4 from "./assets/tiles/grassrivers-3-4.webp";
import t_grassrivers_4_0 from "./assets/tiles/grassrivers-4-0.webp";
import t_grassrivers_4_1 from "./assets/tiles/grassrivers-4-1.webp";
import t_grassrivers_4_2 from "./assets/tiles/grassrivers-4-2.webp";
import t_grassrivers_4_3 from "./assets/tiles/grassrivers-4-3.webp";
import t_grassrivers_4_4 from "./assets/tiles/grassrivers-4-4.webp";
import t_grassrivers_5_0 from "./assets/tiles/grassrivers-5-0.webp";
import t_grassrivers_5_1 from "./assets/tiles/grassrivers-5-1.webp";
import t_grassrivers_5_2 from "./assets/tiles/grassrivers-5-2.webp";
import t_grassrivers_5_3 from "./assets/tiles/grassrivers-5-3.webp";
import t_grassrivers_5_4 from "./assets/tiles/grassrivers-5-4.webp";
import t_grassrivers_6_0 from "./assets/tiles/grassrivers-6-0.webp";
import t_grassrivers_6_1 from "./assets/tiles/grassrivers-6-1.webp";
import t_grassrivers_6_2 from "./assets/tiles/grassrivers-6-2.webp";
import t_grassrivers_6_3 from "./assets/tiles/grassrivers-6-3.webp";
import t_grassrivers_6_4 from "./assets/tiles/grassrivers-6-4.webp";
import t_ambrosia_0_0 from "./assets/tiles/ambrosia-0-0.webp";
import t_ambrosia_0_1 from "./assets/tiles/ambrosia-0-1.webp";
import t_ambrosia_0_2 from "./assets/tiles/ambrosia-0-2.webp";
import t_ambrosia_1_0 from "./assets/tiles/ambrosia-1-0.webp";
import t_ambrosia_1_1 from "./assets/tiles/ambrosia-1-1.webp";
import t_ambrosia_1_2 from "./assets/tiles/ambrosia-1-2.webp";
import t_ambrosia_2_0 from "./assets/tiles/ambrosia-2-0.webp";
import t_ambrosia_2_1 from "./assets/tiles/ambrosia-2-1.webp";
import t_ambrosia_2_2 from "./assets/tiles/ambrosia-2-2.webp";
import t_kalaga_0_0 from "./assets/tiles/kalaga-0-0.webp";
import t_kalaga_0_1 from "./assets/tiles/kalaga-0-1.webp";
import t_kalaga_0_2 from "./assets/tiles/kalaga-0-2.webp";
import t_kalaga_0_3 from "./assets/tiles/kalaga-0-3.webp";
import t_kalaga_0_4 from "./assets/tiles/kalaga-0-4.webp";
import t_kalaga_0_5 from "./assets/tiles/kalaga-0-5.webp";
import t_kalaga_1_0 from "./assets/tiles/kalaga-1-0.webp";
import t_kalaga_1_1 from "./assets/tiles/kalaga-1-1.webp";
import t_kalaga_1_2 from "./assets/tiles/kalaga-1-2.webp";
import t_kalaga_1_3 from "./assets/tiles/kalaga-1-3.webp";
import t_kalaga_1_4 from "./assets/tiles/kalaga-1-4.webp";
import t_kalaga_1_5 from "./assets/tiles/kalaga-1-5.webp";
import t_kalaga_2_0 from "./assets/tiles/kalaga-2-0.webp";
import t_kalaga_2_1 from "./assets/tiles/kalaga-2-1.webp";
import t_kalaga_2_2 from "./assets/tiles/kalaga-2-2.webp";
import t_kalaga_2_3 from "./assets/tiles/kalaga-2-3.webp";
import t_kalaga_2_4 from "./assets/tiles/kalaga-2-4.webp";
import t_kalaga_2_5 from "./assets/tiles/kalaga-2-5.webp";

export interface NativeTiles {
  /** Largura/altura do recorte em px nativos (2 px por metro). */
  w: number;
  h: number;
  tile: number;
  cols: number;
  rows: number;
  /** URLs em ordem de linha (row-major). */
  urls: string[];
}

export const MAP_TILES: Record<MapArea, NativeTiles> = {
  "key-lento": { w: 15800, h: 9800, tile: 2048, cols: 8, rows: 5, urls: [t_key_lento_0_0, t_key_lento_0_1, t_key_lento_0_2, t_key_lento_0_3, t_key_lento_0_4, t_key_lento_0_5, t_key_lento_0_6, t_key_lento_0_7, t_key_lento_1_0, t_key_lento_1_1, t_key_lento_1_2, t_key_lento_1_3, t_key_lento_1_4, t_key_lento_1_5, t_key_lento_1_6, t_key_lento_1_7, t_key_lento_2_0, t_key_lento_2_1, t_key_lento_2_2, t_key_lento_2_3, t_key_lento_2_4, t_key_lento_2_5, t_key_lento_2_6, t_key_lento_2_7, t_key_lento_3_0, t_key_lento_3_1, t_key_lento_3_2, t_key_lento_3_3, t_key_lento_3_4, t_key_lento_3_5, t_key_lento_3_6, t_key_lento_3_7, t_key_lento_4_0, t_key_lento_4_1, t_key_lento_4_2, t_key_lento_4_3, t_key_lento_4_4, t_key_lento_4_5, t_key_lento_4_6, t_key_lento_4_7] },
  "port-gellhorn": { w: 10600, h: 12600, tile: 2048, cols: 6, rows: 7, urls: [t_port_gellhorn_0_0, t_port_gellhorn_0_1, t_port_gellhorn_0_2, t_port_gellhorn_0_3, t_port_gellhorn_0_4, t_port_gellhorn_0_5, t_port_gellhorn_1_0, t_port_gellhorn_1_1, t_port_gellhorn_1_2, t_port_gellhorn_1_3, t_port_gellhorn_1_4, t_port_gellhorn_1_5, t_port_gellhorn_2_0, t_port_gellhorn_2_1, t_port_gellhorn_2_2, t_port_gellhorn_2_3, t_port_gellhorn_2_4, t_port_gellhorn_2_5, t_port_gellhorn_3_0, t_port_gellhorn_3_1, t_port_gellhorn_3_2, t_port_gellhorn_3_3, t_port_gellhorn_3_4, t_port_gellhorn_3_5, t_port_gellhorn_4_0, t_port_gellhorn_4_1, t_port_gellhorn_4_2, t_port_gellhorn_4_3, t_port_gellhorn_4_4, t_port_gellhorn_4_5, t_port_gellhorn_5_0, t_port_gellhorn_5_1, t_port_gellhorn_5_2, t_port_gellhorn_5_3, t_port_gellhorn_5_4, t_port_gellhorn_5_5, t_port_gellhorn_6_0, t_port_gellhorn_6_1, t_port_gellhorn_6_2, t_port_gellhorn_6_3, t_port_gellhorn_6_4, t_port_gellhorn_6_5] },
  "vice-city": { w: 10740, h: 10520, tile: 2048, cols: 6, rows: 6, urls: [t_vice_city_0_0, t_vice_city_0_1, t_vice_city_0_2, t_vice_city_0_3, t_vice_city_0_4, t_vice_city_0_5, t_vice_city_1_0, t_vice_city_1_1, t_vice_city_1_2, t_vice_city_1_3, t_vice_city_1_4, t_vice_city_1_5, t_vice_city_2_0, t_vice_city_2_1, t_vice_city_2_2, t_vice_city_2_3, t_vice_city_2_4, t_vice_city_2_5, t_vice_city_3_0, t_vice_city_3_1, t_vice_city_3_2, t_vice_city_3_3, t_vice_city_3_4, t_vice_city_3_5, t_vice_city_4_0, t_vice_city_4_1, t_vice_city_4_2, t_vice_city_4_3, t_vice_city_4_4, t_vice_city_4_5, t_vice_city_5_0, t_vice_city_5_1, t_vice_city_5_2, t_vice_city_5_3, t_vice_city_5_4, t_vice_city_5_5] },
  "grassrivers": { w: 9800, h: 13200, tile: 2048, cols: 5, rows: 7, urls: [t_grassrivers_0_0, t_grassrivers_0_1, t_grassrivers_0_2, t_grassrivers_0_3, t_grassrivers_0_4, t_grassrivers_1_0, t_grassrivers_1_1, t_grassrivers_1_2, t_grassrivers_1_3, t_grassrivers_1_4, t_grassrivers_2_0, t_grassrivers_2_1, t_grassrivers_2_2, t_grassrivers_2_3, t_grassrivers_2_4, t_grassrivers_3_0, t_grassrivers_3_1, t_grassrivers_3_2, t_grassrivers_3_3, t_grassrivers_3_4, t_grassrivers_4_0, t_grassrivers_4_1, t_grassrivers_4_2, t_grassrivers_4_3, t_grassrivers_4_4, t_grassrivers_5_0, t_grassrivers_5_1, t_grassrivers_5_2, t_grassrivers_5_3, t_grassrivers_5_4, t_grassrivers_6_0, t_grassrivers_6_1, t_grassrivers_6_2, t_grassrivers_6_3, t_grassrivers_6_4] },
  "ambrosia": { w: 4940, h: 4520, tile: 2048, cols: 3, rows: 3, urls: [t_ambrosia_0_0, t_ambrosia_0_1, t_ambrosia_0_2, t_ambrosia_1_0, t_ambrosia_1_1, t_ambrosia_1_2, t_ambrosia_2_0, t_ambrosia_2_1, t_ambrosia_2_2] },
  "kalaga": { w: 10496, h: 4608, tile: 2048, cols: 6, rows: 3, urls: [t_kalaga_0_0, t_kalaga_0_1, t_kalaga_0_2, t_kalaga_0_3, t_kalaga_0_4, t_kalaga_0_5, t_kalaga_1_0, t_kalaga_1_1, t_kalaga_1_2, t_kalaga_1_3, t_kalaga_1_4, t_kalaga_1_5, t_kalaga_2_0, t_kalaga_2_1, t_kalaga_2_2, t_kalaga_2_3, t_kalaga_2_4, t_kalaga_2_5] },
};
