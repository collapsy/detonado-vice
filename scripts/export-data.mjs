// Exporta os dados do detonado (src/*.ts) para data/*.json.
//
// Os JSON são a cópia legível/reutilizável dos dados (itens, pins,
// fichas, capítulos, 100%, nomes de lugares) — úteis para conferir
// correções de pin e para quem quiser consumir os dados fora do site.
// A fonte que o site compila continua sendo src/*.ts: ao corrigir um
// pin, edite o .ts e rode `bun run export-data` para atualizar o JSON.
//
// Uso: bun run export-data
import { mkdir, writeFile } from "node:fs/promises";
import { AREAS, ITEMS, MAP_AREAS, STATUS_LABEL } from "../src/data.ts";
import { CHAPTERS, COLLECTIBLES, COMPLETION, ENDINGS, MONEY } from "../src/guide.ts";
import { CATALOG_ITEMS } from "../src/catalog.ts";
import { EXPANSION_ITEMS } from "../src/expansion.ts";
import { CAR_ITEMS } from "../src/cars.ts";
import { COLLECTIBLE_ITEMS } from "../src/collectibles.ts";
import { PLACE_LABELS } from "../src/places.ts";
import { ITEM_LOCATIONS } from "../src/locations.ts";

await mkdir(new URL("../data/", import.meta.url), { recursive: true });

const files = {
  "segredos.json": { areas: AREAS, mapAreas: MAP_AREAS, statusLabel: STATUS_LABEL, items: ITEMS },
  "capitulos.json": { chapters: CHAPTERS, endings: ENDINGS },
  "cem-por-cento.json": { completion: COMPLETION, collectibles: COLLECTIBLES, money: MONEY },
  "catalogo.json": { items: [...CATALOG_ITEMS, ...EXPANSION_ITEMS, ...CAR_ITEMS] },
  "colecionaveis.json": { items: COLLECTIBLE_ITEMS },
  "lugares.json": { placeLabels: PLACE_LABELS },
  "locais-por-item.json": { itemLocations: ITEM_LOCATIONS },
};

for (const [name, data] of Object.entries(files)) {
  const path = new URL(`../data/${name}`, import.meta.url);
  await writeFile(path, JSON.stringify(data, null, 1) + "\n");
  const count = data.items?.length ?? data.chapters?.length ?? "";
  console.log(`data/${name}${count ? ` (${count} itens)` : ""}`);
}
