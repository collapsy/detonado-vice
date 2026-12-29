// Catálogo da expansão (operações, bancos/vaults, armas, Standouts,
// garagens) — gerado das tabelas de ~/workspace/gta6-detonado/
// pesquisa-cobertura.md (partes 1–2). Pins aproximados pela referência de
// lugar; divergências ⚠️ preservadas nas fichas. Checklist usa os mesmos
// ids persistentes da tabela progress.
import type { MapArea } from "./data";

export type CatalogLayer =
  | "operacoes"
  | "bancos"
  | "vaults"
  | "armas-padrao"
  | "armas-unicas"
  | "lojas-armas"
  | "standouts"
  | "garagens"
  // Expansão leva 2 (client/src/expansion.ts)
  | "corridas"
  | "race-challenges"
  | "tiro"
  | "sinuca"
  | "campos"
  | "fliperamas"
  | "academias"
  | "pesca"
  | "challenges"
  | "animais"
  | "snapmatic"
  | "trofeus"
  | "cheats"
  | "bonus"
  | "strangers"
  | "styles"
  // Carros raros (client/src/cars.ts)
  | "randy"
  | "especiais"
  | "album";

export interface CatalogSubItem {
  id: string;
  label: string;
}

export interface CatalogItem {
  id: string;
  layer: CatalogLayer;
  title: string;
  group: string;
  area?: MapArea;
  x?: number;
  y?: number;
  where: string;
  detail: string;
  meta: string;
  subitems?: CatalogSubItem[];
  countsForGoal?: boolean;
  // "marco" = local específico da fonte; "zona" = habitat genérico
  // (pin de área, selo na ficha, foco mais afastado).
  pinKind?: "marco" | "zona";
  // Precisão do pin: exact = coordenada dos arquivos do jogo;
  // verified = ponto da fonte conferido no marco no satélite;
  // approx = sem marco identificável (selo tracejado, ficha é o guia).
  exact?: boolean;
  verified?: boolean;
  approx?: boolean;
  spoiler?: "cap-4" | "cap-5" | "ufo-next";
  // Atalho opcional na ficha para outra aba do detonado (ex.: troféu →
  // aba que ajuda a pegar). linkTab é a chave da aba no App.
  linkTab?: string;
  linkLabel?: string;
  // Atalho na ficha para outro item do catálogo (arma única -> operação
  // ou loja; arma padrão -> loja que a vende) ou para outra camada da
  // mesma seção (arma padrão -> camada de lojas, estoque varia).
  linkItemId?: string;
  linkLayer?: CatalogLayer;
}

export const CATALOG_ITEMS: CatalogItem[] = [
 {
  "id": "op-fishing-shacks",
  "layer": "operacoes",
  "title": "Fishing Shacks",
  "group": "Kingfishers",
  "area": "grassrivers",
  "x": 39.69,
  "y": 71.7,
  "where": "Wetman Bay, Grassrivers",
  "detail": "O que fazer: Invada o local e pegue o item-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 4.000–US$ 16.000 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Kingfishers · segurança alta",
  "subitems": [
   {
    "id": "op-fishing-shacks-arma",
    "label": "Arma única: Kingfishers W-22 (rifle tático)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-sunrise-rv-park",
  "layer": "operacoes",
  "title": "Sunrise RV Park",
  "group": "Kingfishers",
  "area": "grassrivers",
  "x": 60.63,
  "y": 72.64,
  "where": "Pelican Valley, Grassrivers",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 23.800–US$ 42.200 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Kingfishers · segurança alta",
  "subitems": [
   {
    "id": "op-sunrise-rv-park-arma",
    "label": "Arma única: Kingfishers Akulus (revólver)"
   },
   {
    "id": "op-sunrise-rv-park-cofre",
    "label": "Cofre (código 6769 (doca))"
   },
   {
    "id": "op-sunrise-rv-park-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-manatee-motel",
  "layer": "operacoes",
  "title": "Manatee Motel",
  "group": "Kingfishers",
  "area": "grassrivers",
  "x": 70.06,
  "y": 66.88,
  "where": "Grassrivers oriental",
  "detail": "O que fazer: Invada o local e pegue todos os 2 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 2.800–US$ 6.200 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Kingfishers · segurança alta",
  "subitems": [
   {
    "id": "op-manatee-motel-arma",
    "label": "Arma única: Kingfishers Laird 350 (sniper)"
   },
   {
    "id": "op-manatee-motel-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-kingpin-bowling",
  "layer": "operacoes",
  "title": "Kingpin Bowling",
  "group": "Kolt & Associates",
  "area": "port-gellhorn",
  "x": 42.68,
  "y": 57.68,
  "where": "Sul de Port Gellhorn",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 15.100–US$ 25.600 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Kolt & Associates · segurança alta",
  "subitems": [
   {
    "id": "op-kingpin-bowling-arma",
    "label": "Arma única: Gutterball Moreland 850 (shotgun)"
   },
   {
    "id": "op-kingpin-bowling-cofre",
    "label": "Cofre (código 0300)"
   },
   {
    "id": "op-kingpin-bowling-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-june-warehouse",
  "layer": "operacoes",
  "title": "June Warehouse",
  "group": "Kolt & Associates",
  "area": "port-gellhorn",
  "x": 40.55,
  "y": 52.25,
  "where": "Port Gellhorn",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 5.800–US$ 10.200 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Kolt & Associates · segurança alta",
  "subitems": [
   {
    "id": "op-june-warehouse-arma",
    "label": "Arma única: Kolt & Associates Vatra (SMG)"
   },
   {
    "id": "op-june-warehouse-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-june-warehouse-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-la-cascara-motel",
  "layer": "operacoes",
  "title": "La Cascara Motel",
  "group": "Kolt & Associates",
  "area": "port-gellhorn",
  "x": 33.7,
  "y": 45.9,
  "where": "Oeste de Port Gellhorn",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 21.600–US$ 47.200 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Kolt & Associates · segurança alta",
  "subitems": [
   {
    "id": "op-la-cascara-motel-arma",
    "label": "Arma única: Scrapper VF5C (SMG)"
   },
   {
    "id": "op-la-cascara-motel-cofre",
    "label": "Cofre (código 6969)"
   },
   {
    "id": "op-la-cascara-motel-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-brooks-boatworks",
  "layer": "operacoes",
  "title": "Brooks Boatworks",
  "group": "Kolt & Associates",
  "area": "port-gellhorn",
  "x": 39.51,
  "y": 39.94,
  "where": "Norte de Port Gellhorn",
  "detail": "O que fazer: Invada o local e pegue todos os 4 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 30.100–US$ 42.600 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Kolt & Associates · segurança alta",
  "subitems": [
   {
    "id": "op-brooks-boatworks-arma",
    "label": "Arma única: Clunker 556 (rifle de assalto)"
   },
   {
    "id": "op-brooks-boatworks-cofre",
    "label": "Cofre (código 6823)"
   },
   {
    "id": "op-brooks-boatworks-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-brooks-boatworks-item-4",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-stash-house",
  "layer": "operacoes",
  "title": "Stash House",
  "group": "Kolt & Associates",
  "area": "port-gellhorn",
  "x": 43.23,
  "y": 40.14,
  "where": "Norte de Port Gellhorn",
  "detail": "O que fazer: Invada o local e pegue todos os 2 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: média.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Kolt & Associates · segurança média",
  "subitems": [
   {
    "id": "op-stash-house-arma",
    "label": "Arma única: Kolt & Associates 556"
   },
   {
    "id": "op-stash-house-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-m7-compound-nova-auto-junkyard",
  "layer": "operacoes",
  "title": "M7 Compound (Nova Auto Junkyard)",
  "group": "M7",
  "area": "grassrivers",
  "x": 80.98,
  "y": 56.18,
  "where": "Hamlet",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue M7 · segurança alta",
  "subitems": [
   {
    "id": "op-m7-compound-nova-auto-junkyard-arma",
    "label": "Arma única: Marabunta Grande KZ-59"
   },
   {
    "id": "op-m7-compound-nova-auto-junkyard-cofre",
    "label": "Cofre (código 7777)"
   },
   {
    "id": "op-m7-compound-nova-auto-junkyard-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-weed-grow",
  "layer": "operacoes",
  "title": "Weed Grow",
  "group": "M7",
  "area": "kalaga",
  "x": 34.3,
  "y": 42,
  "where": "Lummox County oriental / Lago Tallaloko",
  "detail": "O que fazer: Invada o local e pegue todos os 4 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue M7 · segurança alta",
  "subitems": [
   {
    "id": "op-weed-grow-arma",
    "label": "Arma única: Marabunta Grande Type 9 (SMG)"
   },
   {
    "id": "op-weed-grow-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-weed-grow-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-weed-grow-item-4",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-palmer-fishing-warehouse",
  "layer": "operacoes",
  "title": "Palmer Fishing Warehouse",
  "group": "La Polilla Negra",
  "area": "grassrivers",
  "x": 22.33,
  "y": 52.0,
  "where": "Bobcat Key",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 14.400–US$ 22.600 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue La Polilla Negra · segurança alta",
  "subitems": [
   {
    "id": "op-palmer-fishing-warehouse-arma",
    "label": "Arma única: La Polilla Negra KZ-59"
   },
   {
    "id": "op-palmer-fishing-warehouse-cofre",
    "label": "Cofre (código 1886)"
   },
   {
    "id": "op-palmer-fishing-warehouse-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-watson-bay-safehouse",
  "layer": "operacoes",
  "title": "Watson Bay Safehouse",
  "group": "La Polilla Negra",
  "area": "grassrivers",
  "x": 38.24,
  "y": 48.97,
  "where": "Watson Bay",
  "detail": "O que fazer: Invada o local e pegue todos os 4 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue La Polilla Negra · segurança alta",
  "subitems": [
   {
    "id": "op-watson-bay-safehouse-arma",
    "label": "Arma única: La Polilla Negra VF-G1"
   },
   {
    "id": "op-watson-bay-safehouse-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-watson-bay-safehouse-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-watson-bay-safehouse-item-4",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-farm-fix-meth-lab",
  "layer": "operacoes",
  "title": "Farm Fix Meth Lab",
  "group": "Final Chapter",
  "area": "ambrosia",
  "x": 123.44,
  "y": 55.4,
  "where": "Norte de Belville (oficina Farm Fix — não é a McKittrick Farm, que fica em Frogswater)",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 22.500–US$ 37.600 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Final Chapter · segurança alta",
  "subitems": [
   {
    "id": "op-farm-fix-meth-lab-arma",
    "label": "Arma única: Throttler Verro (shotgun)"
   },
   {
    "id": "op-farm-fix-meth-lab-cofre",
    "label": "Cofre (código 2121)"
   },
   {
    "id": "op-farm-fix-meth-lab-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-biker-hideout-thirsty-wolf",
  "layer": "operacoes",
  "title": "Biker Hideout (Thirsty Wolf)",
  "group": "Final Chapter",
  "area": "ambrosia",
  "x": 90.32,
  "y": 47.08,
  "where": "Leste de Ambrosia ⚠️ posição exata diverge",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Final Chapter · segurança alta",
  "subitems": [
   {
    "id": "op-biker-hideout-thirsty-wolf-arma",
    "label": "Arma única: Ride Free H&L .38 (revólver)"
   },
   {
    "id": "op-biker-hideout-thirsty-wolf-cofre",
    "label": "Cofre (código 1982 ⚠️ (fonte reportada))"
   },
   {
    "id": "op-biker-hideout-thirsty-wolf-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-hog-stars-garage",
  "layer": "operacoes",
  "title": "Hog Stars Garage",
  "group": "Final Chapter",
  "area": "ambrosia",
  "x": 59.64,
  "y": 40.35,
  "where": "Ambrosia",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Final Chapter · segurança alta",
  "subitems": [
   {
    "id": "op-hog-stars-garage-arma",
    "label": "Arma única: Final Chapter Shortstraw (shotgun)"
   },
   {
    "id": "op-hog-stars-garage-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-hog-stars-garage-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-irons-building-supply",
  "layer": "operacoes",
  "title": "Irons Building Supply",
  "group": "Final Chapter",
  "area": "ambrosia",
  "x": 49.68,
  "y": 44.87,
  "where": "Oeste de Ambrosia",
  "detail": "O que fazer: Invada o local e pegue todos os 2 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 9.400–US$ 24.600 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Final Chapter · segurança alta",
  "subitems": [
   {
    "id": "op-irons-building-supply-arma",
    "label": "Arma única: Final Chapter KVGA-12 (shotgun)"
   },
   {
    "id": "op-irons-building-supply-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-sound4sond-sound4sound-studio",
  "layer": "operacoes",
  "title": "Sound4Sond/Sound4Sound Studio",
  "group": "San4San",
  "area": "vice-city",
  "x": 49.39,
  "y": 14.39,
  "where": "Stockyard, borda de La Perle",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 8.000–US$ 18.900 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue San4San · segurança alta",
  "subitems": [
   {
    "id": "op-sound4sond-sound4sound-studio-arma",
    "label": "Arma única: San4San K17 (pistola)"
   },
   {
    "id": "op-sound4sond-sound4sound-studio-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-sound4sond-sound4sound-studio-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-la-perle-trap-house",
  "layer": "operacoes",
  "title": "La Perle Trap House",
  "group": "San4San",
  "area": "vice-city",
  "x": 42.1,
  "y": 18.46,
  "where": "Noroeste de La Perle",
  "detail": "O que fazer: Invada o local e pegue todos os 2 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue San4San · segurança alta",
  "subitems": [
   {
    "id": "op-la-perle-trap-house-arma",
    "label": "Arma única: Chromium W-10 (SMG)"
   },
   {
    "id": "op-la-perle-trap-house-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-illegal-sneaker-trade-drip-drops",
  "layer": "operacoes",
  "title": "Illegal Sneaker Trade (Drip Drops)",
  "group": "San4San",
  "area": "vice-city",
  "x": 38.16,
  "y": 22.64,
  "where": "Centro de La Perle",
  "detail": "O que fazer: Invada o local e pegue o item-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: baixa.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue San4San · segurança baixa",
  "subitems": [
   {
    "id": "op-illegal-sneaker-trade-drip-drops-cofre",
    "label": "Cofre (código 4124 (2º cofre))"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-janjak-s-garage",
  "layer": "operacoes",
  "title": "JanJak's Garage",
  "group": "San4San",
  "area": "vice-city",
  "x": 33.15,
  "y": 28.02,
  "where": "Sul de La Perle",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 14.300–US$ 22.000 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue San4San · segurança alta",
  "subitems": [
   {
    "id": "op-janjak-s-garage-arma",
    "label": "Arma única: San4San KZ-59"
   },
   {
    "id": "op-janjak-s-garage-cofre",
    "label": "Cofre (código 4444 ⚠️ (fonte única))"
   },
   {
    "id": "op-janjak-s-garage-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-parlor-apartments",
  "layer": "operacoes",
  "title": "Parlor Apartments",
  "group": "San4San",
  "area": "vice-city",
  "x": 31.84,
  "y": 37.6,
  "where": "Sul de Rockridge",
  "detail": "O que fazer: Invada o local e pegue todos os 2 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue San4San · segurança alta",
  "subitems": [
   {
    "id": "op-parlor-apartments-arma",
    "label": "Arma única: San4San Gorse 425 (shotgun)"
   },
   {
    "id": "op-parlor-apartments-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-southside-trap-house",
  "layer": "operacoes",
  "title": "Southside Trap House",
  "group": "PTT Youngin$",
  "area": "vice-city",
  "x": 24.77,
  "y": 91.96,
  "where": "Southside",
  "detail": "O que fazer: Invada o local e pegue o item-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: média.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue PTT Youngin$ · segurança média",
  "subitems": [
   {
    "id": "op-southside-trap-house-item-1",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-kamar-devon-community-center",
  "layer": "operacoes",
  "title": "Kamar Devon Community Center",
  "group": "PTT Youngin$",
  "area": "vice-city",
  "x": 25.29,
  "y": 88.14,
  "where": "Norte de Southside",
  "detail": "O que fazer: Invada o local e pegue todos os 2 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue PTT Youngin$ · segurança alta",
  "subitems": [
   {
    "id": "op-kamar-devon-community-center-arma",
    "label": "Arma única: PTT Youngin$ K17"
   },
   {
    "id": "op-kamar-devon-community-center-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-saber-shipping-yard",
  "layer": "operacoes",
  "title": "Saber Shipping Yard",
  "group": "Guardia Brothers",
  "area": "vice-city",
  "x": 30.32,
  "y": 47.47,
  "where": "Little Cuba",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Guardia Brothers · segurança alta",
  "subitems": [
   {
    "id": "op-saber-shipping-yard-arma",
    "label": "Arma única: The Guardian ES18 (pistola) ⚠️ um guia chama de ES9"
   },
   {
    "id": "op-saber-shipping-yard-cofre",
    "label": "Cofre (código 8046)"
   },
   {
    "id": "op-saber-shipping-yard-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-casa-guardia",
  "layer": "operacoes",
  "title": "Casa Guardia",
  "group": "Guardia Brothers",
  "area": "vice-city",
  "x": 35.68,
  "y": 43.56,
  "where": "Nordeste de Little Cuba",
  "detail": "O que fazer: Invada o local e pegue todos os 4 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 19.400–US$ 27.000 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Guardia Brothers · segurança alta",
  "subitems": [
   {
    "id": "op-casa-guardia-arma",
    "label": "Arma única: Guardia Brothers FRA"
   },
   {
    "id": "op-casa-guardia-cofre",
    "label": "Cofre (código 1965)"
   },
   {
    "id": "op-casa-guardia-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-casa-guardia-item-4",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-saber-shipping-facility",
  "layer": "operacoes",
  "title": "Saber Shipping Facility",
  "group": "Guardia Brothers",
  "area": "vice-city",
  "x": 28.1,
  "y": 39.94,
  "where": "Balsero",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Guardia Brothers · segurança alta",
  "subitems": [
   {
    "id": "op-saber-shipping-facility-arma",
    "label": "Arma única: Guardia Brothers VF5 (SMG)"
   },
   {
    "id": "op-saber-shipping-facility-cofre",
    "label": "Cofre (código 1122 ⚠️ disputado (vs. 1965))"
   },
   {
    "id": "op-saber-shipping-facility-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-exotic-animals-front",
  "layer": "operacoes",
  "title": "Exotic Animals Front",
  "group": "Other Criminals",
  "area": "key-lento",
  "x": 70.76,
  "y": 61.86,
  "where": "Key Lento (atrás da Three Sheets Liquor)",
  "detail": "O que fazer: Invada o local e pegue o item-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 5.000–US$ 7.000 mais os itens-chave.\nSegurança: média.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Other Criminals · segurança média",
  "subitems": [
   {
    "id": "op-exotic-animals-front-item-1",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-mill-station-radar-base",
  "layer": "operacoes",
  "title": "Mill Station Radar Base",
  "group": "Other Criminals",
  "area": "grassrivers",
  "x": 30.63,
  "y": 43.15,
  "where": "Norte de Watson Bay, Grassrivers",
  "detail": "O que fazer: Invada o local e pegue todos os 2 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Other Criminals · segurança alta",
  "subitems": [
   {
    "id": "op-mill-station-radar-base-arma",
    "label": "Arma única: Hostile Super400 (shotgun)"
   },
   {
    "id": "op-mill-station-radar-base-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-industrial-weed-grow",
  "layer": "operacoes",
  "title": "Industrial Weed Grow",
  "group": "Other Criminals",
  "area": "grassrivers",
  "x": 22.71,
  "y": 22.36,
  "where": "Norte de Mariana County",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Other Criminals · segurança alta",
  "subitems": [
   {
    "id": "op-industrial-weed-grow-arma",
    "label": "Arma única: Chronic Vatra (SMG)"
   },
   {
    "id": "op-industrial-weed-grow-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-industrial-weed-grow-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-slator-towing-inc",
  "layer": "operacoes",
  "title": "Slator Towing Inc",
  "group": "Other Criminals",
  "area": "vice-city",
  "x": 30.09,
  "y": 76.5,
  "where": "Salton, Vice City",
  "detail": "O que fazer: Invada o local e pegue todos os 2 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 5.500–US$ 7.500 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Other Criminals · segurança alta",
  "subitems": [
   {
    "id": "op-slator-towing-inc-item-1",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-slator-towing-inc-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-leonida-carrier-warehouse",
  "layer": "operacoes",
  "title": "Leonida Carrier Warehouse",
  "group": "Other Criminals",
  "area": "vice-city",
  "x": 14,
  "y": 36.5,
  "where": "Balsero, Vice City",
  "detail": "O que fazer: Invada o local e pegue todos os 4 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 12.000–US$ 13.000 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Other Criminals · segurança alta",
  "subitems": [
   {
    "id": "op-leonida-carrier-warehouse-arma",
    "label": "Arma única: GRX 556"
   },
   {
    "id": "op-leonida-carrier-warehouse-cofre",
    "label": "Cofre (código 9256)"
   },
   {
    "id": "op-leonida-carrier-warehouse-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-leonida-carrier-warehouse-item-4",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-cigar-import-front",
  "layer": "operacoes",
  "title": "Cigar Import Front",
  "group": "Other Criminals",
  "area": "vice-city",
  "x": 38.2,
  "y": 36.3,
  "where": "La Perle ⚠️ (leonidagaming diz Little Cuba)",
  "detail": "O que fazer: Invada o local e pegue o item-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 9.500–US$ 10.500 mais os itens-chave.\nSegurança: baixa.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Other Criminals · segurança baixa",
  "subitems": [
   {
    "id": "op-cigar-import-front-item-1",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-chatfield-storage-logistics",
  "layer": "operacoes",
  "title": "Chatfield Storage & Logistics",
  "group": "Other Criminals",
  "area": "vice-city",
  "x": 60.9,
  "y": 42.8,
  "where": "Waxman Island",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 5.500–US$ 6.500 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Other Criminals · segurança alta",
  "subitems": [
   {
    "id": "op-chatfield-storage-logistics-arma",
    "label": "Arma única: Quarter Mile ES9 (pistola)"
   },
   {
    "id": "op-chatfield-storage-logistics-cofre",
    "label": "Cofre (código 5800 ⚠️ (fonte única))"
   },
   {
    "id": "op-chatfield-storage-logistics-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-ocean-beach-lab",
  "layer": "operacoes",
  "title": "Ocean Beach Lab",
  "group": "Other Criminals",
  "area": "vice-city",
  "x": 92.2,
  "y": 41.4,
  "where": "Ocean Beach",
  "detail": "O que fazer: Invada o local e pegue todos os 2 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: média.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Other Criminals · segurança média",
  "subitems": [
   {
    "id": "op-ocean-beach-lab-arma",
    "label": "Arma única: Zodiac Nipper .38 (pistola)"
   },
   {
    "id": "op-ocean-beach-lab-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-vespucci-mansion",
  "layer": "operacoes",
  "title": "Vespucci Mansion",
  "group": "Other Criminals",
  "area": "vice-city",
  "x": 65.0,
  "y": 24.3,
  "where": "Vespucci Island, Rialto Islands",
  "detail": "O que fazer: Invada o local e pegue todos os 4 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Other Criminals · segurança alta",
  "subitems": [
   {
    "id": "op-vespucci-mansion-arma",
    "label": "Arma única: Kingpin Heathen (rifle)"
   },
   {
    "id": "op-vespucci-mansion-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-vespucci-mansion-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-vespucci-mansion-item-4",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-gas-station-meth-front",
  "layer": "operacoes",
  "title": "Gas Station Meth Front",
  "group": "Other Criminals",
  "area": "port-gellhorn",
  "x": 99.4,
  "y": 64.03,
  "where": "Emerald Springs, Kelly County",
  "detail": "O que fazer: Invada o local e pegue o item-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 8.100–US$ 14.400 mais os itens-chave.\nSegurança: baixa.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Other Criminals · segurança baixa",
  "subitems": [
   {
    "id": "op-gas-station-meth-front-item-1",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-walker-farm",
  "layer": "operacoes",
  "title": "Walker Farm",
  "group": "Other Criminals",
  "area": "port-gellhorn",
  "x": 74.21,
  "y": 42.83,
  "where": "Frogswater, Kelly County",
  "detail": "O que fazer: Invada o local e pegue o item-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Other Criminals · segurança alta",
  "subitems": [
   {
    "id": "op-walker-farm-item-1",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-backroom-weed-front",
  "layer": "operacoes",
  "title": "Backroom Weed Front",
  "group": "Other Criminals",
  "area": "port-gellhorn",
  "x": 39.6,
  "y": 43.9,
  "where": "Sul de Port Gellhorn",
  "detail": "O que fazer: Invada o local e pegue o item-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 7.000–US$ 13.500 mais os itens-chave.\nSegurança: baixa.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Other Criminals · segurança baixa",
  "subitems": [
   {
    "id": "op-backroom-weed-front-item-1",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-carter-mining-boathouse",
  "layer": "operacoes",
  "title": "Carter Mining Boathouse",
  "group": "Other Criminals",
  "area": "kalaga",
  "x": 45.39,
  "y": -39.54,
  "where": "Bonanza, Lummox County",
  "detail": "O que fazer: Invada o local e pegue o item-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Saque de US$ 18.000–US$ 37.000 mais os itens-chave.\nSegurança: alta.\n100%: Conta — precisa limpar as 39 operações, sem folga.",
  "meta": "Gangue Other Criminals · segurança alta",
  "subitems": [
   {
    "id": "op-carter-mining-boathouse-item-1",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": true
 },
 {
  "id": "op-illegal-goods-store",
  "layer": "operacoes",
  "title": "Illegal Goods Store",
  "group": "PTT Youngin$",
  "area": "vice-city",
  "x": 24.92,
  "y": 85.44,
  "where": "Southside",
  "detail": "O que fazer: Invada o local e pegue todos os 3 itens-chave (veja a lista abaixo). Só matar os guardas não completa, e não precisa ser numa visita só — procure uma entrada discreta (cerca, telhado, fundos ou água) para chamar menos polícia.\nRecompensa: Valor do saque ainda não publicado nos guias ⚠️, mais os itens-chave.\nSegurança: alta.\n100%: Não conta — é extra da Ultimate Edition.",
  "meta": "Ultimate Edition · fora do 100%",
  "subitems": [
   {
    "id": "op-illegal-goods-store-arma",
    "label": "Arma única: Eris Fresh DSG (SMG)"
   },
   {
    "id": "op-illegal-goods-store-item-2",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   },
   {
    "id": "op-illegal-goods-store-item-3",
    "label": "Outro item-chave (tipo ainda não publicado nos guias)"
   }
  ],
  "countsForGoal": false
 },
 {
  "id": "banco-1-fleeca-key-lento",
  "layer": "bancos",
  "title": "Fleeca — Key Lento",
  "group": "Bancos pequenos",
  "area": "key-lento",
  "x": 67.78,
  "y": 65.18,
  "where": "Key Lento",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 5.000–US$ 20.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: média.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança média · US$ 5.000–US$ 20.000"
 },
 {
  "id": "banco-2-shorefront-watson-bay",
  "layer": "bancos",
  "title": "Shorefront — Watson Bay",
  "group": "Bancos pequenos",
  "area": "grassrivers",
  "x": 28.41,
  "y": 54.26,
  "where": "Watson Bay",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 5.000–US$ 20.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: média.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança média · US$ 5.000–US$ 20.000"
 },
 {
  "id": "banco-3-gibson-brothers-bank-mariana-county-bairro-na",
  "layer": "bancos",
  "title": "Gibson Brothers Bank — Mariana County",
  "group": "Bancos pequenos",
  "area": "grassrivers",
  "x": 104.3,
  "y": -42.9,
  "where": "Mariana County — bairro ainda não publicado; um mapa de guias aponta Belville, em Leonard County ⚠️",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 10.000–US$ 30.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: alta.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança alta · US$ 10.000–US$ 30.000"
 },
 {
  "id": "banco-4-lombank-peacock-bay",
  "layer": "bancos",
  "title": "Lombank — Peacock Bay",
  "group": "Bancos pequenos",
  "area": "vice-city",
  "x": 32.23,
  "y": 85.21,
  "where": "Peacock Bay",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 5.000–US$ 20.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: média.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança média · US$ 5.000–US$ 20.000"
 },
 {
  "id": "banco-5-fleeca-peacock-bay",
  "layer": "bancos",
  "title": "Fleeca — Peacock Bay",
  "group": "Bancos pequenos",
  "area": "vice-city",
  "x": 33.07,
  "y": 83.14,
  "where": "Peacock Bay",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 5.000–US$ 20.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: alta.\nFarm de cartas: a caixa amarela na sala de depósito (ao lado da sala de segurança; entra pelos fundos) respawna todo dia — testado pela GameRant. Conteúdo aleatório (carta, dinheiro ou joia); carta duplicada não avança o conjunto e pode ser vendida. Dormir para respawnar custa massa muscular e um patch pode fechar o farm.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança alta · US$ 5.000–US$ 20.000 · farm de cartas (caixa amarela)"
 },
 {
  "id": "banco-6-shorefront-downtown",
  "layer": "bancos",
  "title": "Shorefront — Downtown",
  "group": "Bancos pequenos",
  "area": "vice-city",
  "x": 42.44,
  "y": 55.32,
  "where": "Downtown",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 5.000–US$ 15.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: média.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança média · US$ 5.000–US$ 15.000"
 },
 {
  "id": "banco-7-shorefront-rockridge",
  "layer": "bancos",
  "title": "Shorefront — Rockridge",
  "group": "Bancos pequenos",
  "area": "vice-city",
  "x": 31.47,
  "y": 35.57,
  "where": "Rockridge",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 5.000–US$ 20.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: média.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança média · US$ 5.000–US$ 20.000"
 },
 {
  "id": "banco-8-lombank-bayside-crosstown",
  "layer": "bancos",
  "title": "Lombank — Bayside (Crosstown)",
  "group": "Bancos pequenos",
  "area": "vice-city",
  "x": 50.11,
  "y": 20.29,
  "where": "Bayside (Crosstown)",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 15.000–US$ 45.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: média.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança média · US$ 15.000–US$ 45.000"
 },
 {
  "id": "banco-9-fleeca-washington-beach",
  "layer": "bancos",
  "title": "Fleeca — Washington Beach",
  "group": "Bancos pequenos",
  "area": "vice-city",
  "x": 84.92,
  "y": 16.22,
  "where": "Washington Beach",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 10.000–US$ 30.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: alta.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança alta · US$ 10.000–US$ 30.000"
 },
 {
  "id": "banco-10-lombank-ocean-beach",
  "layer": "bancos",
  "title": "Lombank — Ocean Beach",
  "group": "Bancos pequenos",
  "area": "vice-city",
  "x": 87.54,
  "y": 50.34,
  "where": "Ocean Beach",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 15.000–US$ 45.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: alta.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança alta · US$ 15.000–US$ 45.000"
 },
 {
  "id": "banco-11-fleeca-ocean-beach",
  "layer": "bancos",
  "title": "Fleeca — Ocean Beach",
  "group": "Bancos pequenos",
  "area": "vice-city",
  "x": 90.28,
  "y": 41.14,
  "where": "Ocean Beach",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 5.000–US$ 15.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: média.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança média · US$ 5.000–US$ 15.000"
 },
 {
  "id": "banco-12-shorefront-ocean-beach",
  "layer": "bancos",
  "title": "Shorefront — Ocean Beach",
  "group": "Bancos pequenos",
  "area": "vice-city",
  "x": 87.0,
  "y": 46.44,
  "where": "Ocean Beach",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 5.000–US$ 15.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: baixa.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança baixa · US$ 5.000–US$ 15.000"
 },
 {
  "id": "banco-13-druthers-state-bank-leonard-county-belville",
  "layer": "bancos",
  "title": "Druthers State Bank — Leonard County (Belville)",
  "group": "Bancos pequenos",
  "area": "ambrosia",
  "x": 119.3,
  "y": 89.5,
  "where": "Leonard County (Belville)",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 15.000–US$ 45.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: alta.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança alta · US$ 15.000–US$ 45.000"
 },
 {
  "id": "banco-14-shorefront-ambrosia",
  "layer": "bancos",
  "title": "Shorefront — Ambrosia",
  "group": "Bancos pequenos",
  "area": "ambrosia",
  "x": 60.16,
  "y": 26.68,
  "where": "Ambrosia",
  "detail": "O que fazer: Entre de máscara, renda o saguão e esvazie a gaveta de dinheiro e o cofre — os dois são obrigatórios. Depois venda as notas marcadas para a Yasmani, que paga bem.\nQuando abre: Capítulo 3, depois de Credit Check (a missão que entrega o Dye Pack Jammer).\nRecompensa: US$ 5.000–US$ 15.000 em notas marcadas (faixa reportada pelos guias, sem número oficial ⚠️).\nSegurança: média.\n100%: Conta para os assaltos a banco que o 100% pede.",
  "meta": "Segurança média · US$ 5.000–US$ 15.000"
 },
 {
  "id": "vault-1-lombank-downtown",
  "layer": "vaults",
  "title": "Lombank — Downtown",
  "group": "Vaults (cap. 4)",
  "area": "vice-city",
  "x": 45.75,
  "y": 56.63,
  "where": "Downtown · 300 m a sudoeste de Shoreline Park",
  "detail": "O que fazer: Espere a entrega do carro-forte (siga o furgão de segurança ou espere em frente ao banco), entre atrás do guarda, pegue o dinheiro e limpe a gaveta e o cofre. A fuga rende 4 estrelas na hora.\nQuando abre: Fim do capítulo 4. A Yasmani vende a dica do horário da entrega por US$ 10.000.\nRecompensa: US$ 135.000–US$ 205.000.\nSegurança: alta.\n100%: Conta — precisa assaltar os 8 cofres grandes, sem folga.",
  "meta": "Segurança alta · US$ 135.000–US$ 205.000",
  "spoiler": "cap-4"
 },
 {
  "id": "vault-2-lombank-big-bank-2-ocean-beach",
  "layer": "vaults",
  "title": "Lombank (\"Big Bank 2\") — Ocean Beach",
  "group": "Vaults (cap. 4)",
  "area": "vice-city",
  "x": 97,
  "y": 41.4,
  "where": "Ocean Beach · 400 m a sudeste da delegacia de Vice Beach, ao lado do Fleeca Ocean Beach",
  "detail": "O que fazer: Espere a entrega do carro-forte (siga o furgão de segurança ou espere em frente ao banco), entre atrás do guarda, pegue o dinheiro e limpe a gaveta e o cofre. A fuga rende 4 estrelas na hora.\nQuando abre: Fim do capítulo 4. A Yasmani vende a dica do horário da entrega por US$ 10.000.\nRecompensa: US$ 135.000–US$ 205.000.\nSegurança: alta.\n100%: Conta — precisa assaltar os 8 cofres grandes, sem folga.",
  "meta": "Segurança alta · US$ 135.000–US$ 205.000",
  "spoiler": "cap-4"
 },
 {
  "id": "vault-3-fleeca-downtown",
  "layer": "vaults",
  "title": "Fleeca — Downtown",
  "group": "Vaults (cap. 4)",
  "area": "vice-city",
  "x": 43.3,
  "y": 54.16,
  "where": "Downtown · 400 m a oeste de Shoreline Park",
  "detail": "O que fazer: Espere a entrega do carro-forte (siga o furgão de segurança ou espere em frente ao banco), entre atrás do guarda, pegue o dinheiro e limpe a gaveta e o cofre. A fuga rende 4 estrelas na hora.\nQuando abre: Fim do capítulo 4. A Yasmani vende a dica do horário da entrega por US$ 10.000.\nRecompensa: US$ 100.000–US$ 150.000.\nSegurança: alta.\n100%: Conta — precisa assaltar os 8 cofres grandes, sem folga.",
  "meta": "Segurança alta · US$ 100.000–US$ 150.000",
  "spoiler": "cap-4"
 },
 {
  "id": "vault-4-fleeca-vcia-aeroporto",
  "layer": "vaults",
  "title": "Fleeca — VCIA (aeroporto)",
  "group": "Vaults (cap. 4)",
  "area": "vice-city",
  "x": 36,
  "y": 36.3,
  "where": "VCIA (aeroporto) · 600 m a leste do aeroporto",
  "detail": "O que fazer: Espere a entrega do carro-forte (siga o furgão de segurança ou espere em frente ao banco), entre atrás do guarda, pegue o dinheiro e limpe a gaveta e o cofre. A fuga rende 4 estrelas na hora.\nQuando abre: Fim do capítulo 4. A Yasmani vende a dica do horário da entrega por US$ 10.000.\nRecompensa: US$ 100.000–US$ 150.000.\nSegurança: alta.\n100%: Conta — precisa assaltar os 8 cofres grandes, sem folga.",
  "meta": "Segurança alta · US$ 100.000–US$ 150.000",
  "spoiler": "cap-4"
 },
 {
  "id": "vault-5-shorefront-ocean-beach",
  "layer": "vaults",
  "title": "Shorefront — Ocean Beach",
  "group": "Vaults (cap. 4)",
  "area": "vice-city",
  "x": 92.2,
  "y": 42.4,
  "where": "Ocean Beach · 500 m ao sul do \"Y Vice City\"",
  "detail": "O que fazer: Espere a entrega do carro-forte (siga o furgão de segurança ou espere em frente ao banco), entre atrás do guarda, pegue o dinheiro e limpe a gaveta e o cofre. A fuga rende 4 estrelas na hora.\nQuando abre: Fim do capítulo 4. A Yasmani vende a dica do horário da entrega por US$ 10.000.\nRecompensa: US$ 95.000–US$ 140.000.\nSegurança: alta.\n100%: Conta — precisa assaltar os 8 cofres grandes, sem folga.",
  "meta": "Segurança alta · US$ 95.000–US$ 140.000",
  "spoiler": "cap-4"
 },
 {
  "id": "vault-6-fleeca-ocean-beach",
  "layer": "vaults",
  "title": "Fleeca — Ocean Beach",
  "group": "Vaults (cap. 4)",
  "area": "vice-city",
  "x": 93.4,
  "y": 42.4,
  "where": "Ocean Beach · Ao lado do Lombank Big Bank 2",
  "detail": "O que fazer: Espere a entrega do carro-forte (siga o furgão de segurança ou espere em frente ao banco), entre atrás do guarda, pegue o dinheiro e limpe a gaveta e o cofre. A fuga rende 4 estrelas na hora.\nQuando abre: Fim do capítulo 4. A Yasmani vende a dica do horário da entrega por US$ 10.000.\nRecompensa: US$ 75.000–US$ 135.000.\nSegurança: alta.\n100%: Conta — precisa assaltar os 8 cofres grandes, sem folga.",
  "meta": "Segurança alta · US$ 75.000–US$ 135.000",
  "spoiler": "cap-4"
 },
 {
  "id": "vault-7-lombank-big-bank-1-ocean-beach",
  "layer": "vaults",
  "title": "Lombank (\"Big Bank 1\") — Ocean Beach",
  "group": "Vaults (cap. 4)",
  "area": "vice-city",
  "x": 94.6,
  "y": 42.4,
  "where": "Ocean Beach · 100 m a sudoeste da delegacia de Vice Beach — o vault mais fácil; é o alvo da missão de treino",
  "detail": "O que fazer: Espere a entrega do carro-forte (siga o furgão de segurança ou espere em frente ao banco), entre atrás do guarda, pegue o dinheiro e limpe a gaveta e o cofre. A fuga rende 4 estrelas na hora.\nQuando abre: Fim do capítulo 4. A Yasmani vende a dica do horário da entrega por US$ 10.000.\nRecompensa: US$ 75.000–US$ 135.000.\nSegurança: média.\n100%: Conta — precisa assaltar os 8 cofres grandes, sem folga.",
  "meta": "Segurança média · US$ 75.000–US$ 135.000",
  "spoiler": "cap-4"
 },
 {
  "id": "vault-8-fleeca-tequesta",
  "layer": "vaults",
  "title": "Fleeca — Tequesta",
  "group": "Vaults (cap. 4)",
  "area": "vice-city",
  "x": 39.2,
  "y": 71.6,
  "where": "Tequesta · 400 m a sudoeste de Fenestra Plaza",
  "detail": "O que fazer: Espere a entrega do carro-forte (siga o furgão de segurança ou espere em frente ao banco), entre atrás do guarda, pegue o dinheiro e limpe a gaveta e o cofre. A fuga rende 4 estrelas na hora.\nQuando abre: Fim do capítulo 4. A Yasmani vende a dica do horário da entrega por US$ 10.000.\nRecompensa: US$ 65.000–US$ 110.000.\nSegurança: alta.\n100%: Conta — precisa assaltar os 8 cofres grandes, sem folga.",
  "meta": "Segurança alta · US$ 65.000–US$ 110.000",
  "spoiler": "cap-4"
 },
 {
  "id": "arma-scorpio-nipper-38",
  "layer": "armas-padrao",
  "title": "Scorpio Nipper .38",
  "group": "Pistolas",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (pistolas). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 550.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Pistolas · US$ 550",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-girardi-es9",
  "layer": "armas-padrao",
  "title": "Girardi ES9",
  "group": "Pistolas",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (pistolas). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 700.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Pistolas · US$ 700",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-klose-k17",
  "layer": "armas-padrao",
  "title": "Klose K17",
  "group": "Pistolas",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (pistolas). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 975.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Pistolas · US$ 975",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-duke-1922",
  "layer": "armas-padrao",
  "title": "Duke 1922",
  "group": "Pistolas",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (pistolas). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.050.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Pistolas · US$ 1.050",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-girardi-es18",
  "layer": "armas-padrao",
  "title": "Girardi ES18",
  "group": "Pistolas",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (pistolas). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.550, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Pistolas · US$ 1.550, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-klose-k17-mcd",
  "layer": "armas-padrao",
  "title": "Klose K17 MCD",
  "group": "Pistolas",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (pistolas). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.700, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Pistolas · US$ 1.700, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-schlamm-drx",
  "layer": "armas-padrao",
  "title": "Schlamm DRX",
  "group": "Pistolas",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (pistolas). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 2.100.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Pistolas · US$ 2.100",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-fairview-kalinga-50",
  "layer": "armas-padrao",
  "title": "Fairview Kalinga .50",
  "group": "Pistolas",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (pistolas). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 3.100, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Pistolas · US$ 3.100, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-wortham-wcr1",
  "layer": "armas-padrao",
  "title": "Wortham WCR1",
  "group": "Revólveres",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (revólveres). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 600, após desbloquear estoque extra.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Revólveres · US$ 600, após desbloquear estoque extra",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-hawk-little-38",
  "layer": "armas-padrao",
  "title": "Hawk & Little .38",
  "group": "Revólveres",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (revólveres). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.075.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Revólveres · US$ 1.075",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-duke-mustang-357",
  "layer": "armas-padrao",
  "title": "Duke Mustang .357",
  "group": "Revólveres",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (revólveres). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.800.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Revólveres · US$ 1.800",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-scorpio-akulus",
  "layer": "armas-padrao",
  "title": "Scorpio Akulus",
  "group": "Revólveres",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (revólveres). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 3.000, Expanded/Hunting.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Revólveres · US$ 3.000, Expanded/Hunting",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-hawk-little-morgan-ultimate-edition-apenas-conta-entre-as-66",
  "layer": "armas-padrao",
  "title": "Hawk & Little Morgan (Ultimate Edition apenas)",
  "group": "Revólveres",
  "where": "Ultimate Edition",
  "detail": "O que fazer: Pegue ou compre esta arma (revólveres). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: incluída na Ultimate Edition.\nAtenção: Só existe na Ultimate Edition — quem não tem a edição não fica prejudicado, porque o 100% pede 50 de 66.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Revólveres · incluída na Ultimate Edition"
 },
 {
  "id": "arma-wortham-w-10",
  "layer": "armas-padrao",
  "title": "Wortham W-10",
  "group": "SMGs",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (smgs). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 825.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "SMGs · US$ 825",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-zhang-wu-type-9",
  "layer": "armas-padrao",
  "title": "Zhang Wu Type 9",
  "group": "SMGs",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (smgs). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.100.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "SMGs · US$ 1.100",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-bzi-vatra",
  "layer": "armas-padrao",
  "title": "BZI Vatra",
  "group": "SMGs",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (smgs). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.200.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "SMGs · US$ 1.200",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-deever-tech-dsg",
  "layer": "armas-padrao",
  "title": "Deever Tech DSG",
  "group": "SMGs",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (smgs). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.350.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "SMGs · US$ 1.350",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-schlamm-dw-9",
  "layer": "armas-padrao",
  "title": "Schlamm DW-9",
  "group": "SMGs",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (smgs). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.750.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "SMGs · US$ 1.750",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-vom-feuer-vf5",
  "layer": "armas-padrao",
  "title": "Vom Feuer VF5",
  "group": "SMGs",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (smgs). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 2.325.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "SMGs · US$ 2.325",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-vom-feuer-vf5c",
  "layer": "armas-padrao",
  "title": "Vom Feuer VF5C",
  "group": "SMGs",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (smgs). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 2.600, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "SMGs · US$ 2.600, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-adb-pd-90",
  "layer": "armas-padrao",
  "title": "ADB PD-90",
  "group": "SMGs",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (smgs). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 3.350, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "SMGs · US$ 3.350, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-fortune-son-moreland-850",
  "layer": "armas-padrao",
  "title": "Fortune & Son Moreland 850",
  "group": "Shotguns",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (shotguns). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 700; desconto na missão Gear Up, capítulo 1.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Shotguns",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-fortune-son-gorse-425",
  "layer": "armas-padrao",
  "title": "Fortune & Son Gorse 425",
  "group": "Shotguns",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (shotguns). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 850.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Shotguns · US$ 850",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-shrewsbury-drifter",
  "layer": "armas-padrao",
  "title": "Shrewsbury Drifter",
  "group": "Shotguns",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (shotguns). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.150.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Shotguns · US$ 1.150",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-shrewsbury-hobo",
  "layer": "armas-padrao",
  "title": "Shrewsbury Hobo",
  "group": "Shotguns",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (shotguns). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.325.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Shotguns · US$ 1.325",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-mason-keen-longshot",
  "layer": "armas-padrao",
  "title": "Mason & Keen Longshot",
  "group": "Shotguns",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (shotguns). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.425.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Shotguns · US$ 1.425",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-mason-keen-shortstraw",
  "layer": "armas-padrao",
  "title": "Mason & Keen Shortstraw",
  "group": "Shotguns",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (shotguns). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.625, estoque extra.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Shotguns · US$ 1.625, estoque extra",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-girardi-az1200",
  "layer": "armas-padrao",
  "title": "Girardi AZ1200",
  "group": "Shotguns",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (shotguns). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 2.300, estoque extra.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Shotguns · US$ 2.300, estoque extra",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-girardi-verro",
  "layer": "armas-padrao",
  "title": "Girardi Verro",
  "group": "Shotguns",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (shotguns). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 2.700, estoque extra.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Shotguns · US$ 2.700, estoque extra",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-girardi-super400",
  "layer": "armas-padrao",
  "title": "Girardi Super400",
  "group": "Shotguns",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (shotguns). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 2.825.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Shotguns · US$ 2.825",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-kozlov-kvga-12",
  "layer": "armas-padrao",
  "title": "Kozlov KVGA-12",
  "group": "Shotguns",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (shotguns). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 3.650, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Shotguns · US$ 3.650, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-goodwin-comshot-12",
  "layer": "armas-padrao",
  "title": "Goodwin Comshot 12",
  "group": "Shotguns",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (shotguns). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 3.825, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Shotguns · US$ 3.825, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-kozlov-kz-59",
  "layer": "armas-padrao",
  "title": "Kozlov KZ-59",
  "group": "Rifles de assalto",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (rifles de assalto). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.250, estoque extra.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Rifles de assalto · US$ 1.250, estoque extra",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-duke-556",
  "layer": "armas-padrao",
  "title": "Duke 556",
  "group": "Rifles de assalto",
  "where": "Loja Ammu-Nation (também na Chuck's Tackle & Shot) ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (rifles de assalto). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.450; também na Chuck's Tackle & Shot.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Rifles de assalto",
  "linkItemId": "loja-chucks",
  "linkLabel": "Ver no mapa: Chuck's Tackle & Shot (vende a Duke 556)"
 },
 {
  "id": "arma-kozlov-hind",
  "layer": "armas-padrao",
  "title": "Kozlov Hind",
  "group": "Rifles de assalto",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (rifles de assalto). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.700.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Rifles de assalto · US$ 1.700",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-hillinger-heathen",
  "layer": "armas-padrao",
  "title": "Hillinger Heathen",
  "group": "Rifles de assalto",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (rifles de assalto). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 2.450, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Rifles de assalto · US$ 2.450, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-adb-fra",
  "layer": "armas-padrao",
  "title": "ADB FRA",
  "group": "Rifles de assalto",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (rifles de assalto). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 2.900, estoque extra.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Rifles de assalto · US$ 2.900, estoque extra",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-vom-feuer-vf-g1",
  "layer": "armas-padrao",
  "title": "Vom Feuer VF-G1",
  "group": "Rifles de assalto",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (rifles de assalto). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 3.700, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Rifles de assalto · US$ 3.700, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-hawk-little-mediator",
  "layer": "armas-padrao",
  "title": "Hawk & Little Mediator",
  "group": "Táticos/caça pequena",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (táticos/caça pequena). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 900; desconto em Gear Up.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Táticos/caça pequena · US$ 900; desconto em Gear Up",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-wortham-w-14",
  "layer": "armas-padrao",
  "title": "Wortham W-14",
  "group": "Táticos/caça pequena",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (táticos/caça pequena). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.400.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Táticos/caça pequena · US$ 1.400",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-hillinger-m306",
  "layer": "armas-padrao",
  "title": "Hillinger M306",
  "group": "Táticos/caça pequena",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (táticos/caça pequena). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 2.375, Expanded/Hunting + estoque extra.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Táticos/caça pequena",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-hillinger-m306-tmr",
  "layer": "armas-padrao",
  "title": "Hillinger M306 TMR",
  "group": "Táticos/caça pequena",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (táticos/caça pequena). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 2.550; desbloqueia com medalhas de ouro no estande de tiro.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Táticos/caça pequena",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-wortham-w-22",
  "layer": "armas-padrao",
  "title": "Wortham W-22",
  "group": "Táticos/caça pequena",
  "where": "Missões de caça do Bret Vogel ou lojas de caça",
  "detail": "O que fazer: Pegue ou compre esta arma (táticos/caça pequena). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: sem preço: quests de caça do Bret Vogel.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Táticos/caça pequena · sem preço: quests de caça do Bret Vogel",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-fortune-son-laird-350",
  "layer": "armas-padrao",
  "title": "Fortune & Son Laird 350",
  "group": "Snipers",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (snipers). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 950.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Snipers · US$ 950",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-shrewsbury-sm-69",
  "layer": "armas-padrao",
  "title": "Shrewsbury SM-69",
  "group": "Snipers",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (snipers). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 1.850, Expanded/Hunting + estoque extra.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Snipers",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-shrewsbury-sms-01",
  "layer": "armas-padrao",
  "title": "Shrewsbury SMS-01",
  "group": "Snipers",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (snipers). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 2.150; desbloqueia ao completar a 9ª quest de caça do Bret.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Snipers",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-fairview-ff-sr",
  "layer": "armas-padrao",
  "title": "Fairview FF-SR",
  "group": "Snipers",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (snipers). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 2.950, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Snipers · US$ 2.950, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-fairview-ff-50",
  "layer": "armas-padrao",
  "title": "Fairview FF-50",
  "group": "Snipers",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (snipers). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 3.975, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Snipers · US$ 3.975, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-adb-m350",
  "layer": "armas-padrao",
  "title": "ADB M350",
  "group": "Metralhadoras",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (metralhadoras). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 10.000, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Metralhadoras · US$ 10.000, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-goodwin-lmg-6",
  "layer": "armas-padrao",
  "title": "Goodwin LMG 6",
  "group": "Metralhadoras",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (metralhadoras). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 15.250, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Metralhadoras · US$ 15.250, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-hillinger-boomer",
  "layer": "armas-padrao",
  "title": "Hillinger Boomer",
  "group": "Lançadores",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (lançadores). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 12.000, Expanded.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Lançadores · US$ 12.000, Expanded",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-deever-tech-glr40",
  "layer": "armas-padrao",
  "title": "Deever Tech GLR40",
  "group": "Lançadores",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (lançadores). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 15.500, Expanded — ou grátis na garagem do Sunrise Motel, Tequesta.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Lançadores",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-hauners-h-at",
  "layer": "armas-padrao",
  "title": "Hauners H-AT",
  "group": "Lançadores",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (lançadores). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 16.000, Expanded — ou grátis no arsenal subterrâneo perto do Griffin Shooting Range, Balsero.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Lançadores",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-baseball-bat",
  "layer": "armas-padrao",
  "title": "Baseball Bat",
  "group": "Melee",
  "where": "Deck de madeira em Key Lento (grátis)",
  "detail": "O que fazer: Pegue ou compre esta arma (melee). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: grátis — deck de madeira em Key Lento.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Melee · grátis — deck de madeira em Key Lento",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-brass-knuckles",
  "layer": "armas-padrao",
  "title": "Brass Knuckles",
  "group": "Melee",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (melee). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 95.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Melee · US$ 95",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-hammer",
  "layer": "armas-padrao",
  "title": "Hammer",
  "group": "Melee",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (melee). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: grátis — pickups no mundo.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Melee · grátis — pickups no mundo",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-golf-club",
  "layer": "armas-padrao",
  "title": "Golf Club",
  "group": "Melee",
  "where": "Sob a varanda com área de treino em Key Lento (grátis)",
  "detail": "O que fazer: Pegue ou compre esta arma (melee). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: grátis — sob varanda com área de treino em Key Lento.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Melee",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-knife",
  "layer": "armas-padrao",
  "title": "Knife",
  "group": "Melee",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (melee). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: preço varia — loja ou pickup.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Melee · preço varia — loja ou pickup",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-heavy-duty-blade-sem-local-de-compra-pickup-documentado",
  "layer": "armas-padrao",
  "title": "Heavy-Duty Blade",
  "group": "Melee",
  "where": "Sem local de compra ou pickup publicado nos guias ⚠️",
  "detail": "O que fazer: Pegue ou compre esta arma (melee). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: Melee.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Melee · sem local publicado ⚠️"
 },
 {
  "id": "arma-wrench",
  "layer": "armas-padrao",
  "title": "Wrench",
  "group": "Melee",
  "where": "Pickup em Key Lento (grátis)",
  "detail": "O que fazer: Pegue ou compre esta arma (melee). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: grátis — pickup em Key Lento.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Melee · grátis — pickup em Key Lento",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-pool-cue-sem-local-documentado",
  "layer": "armas-padrao",
  "title": "Pool Cue",
  "group": "Melee",
  "where": "Sem local de compra ou pickup publicado nos guias ⚠️",
  "detail": "O que fazer: Pegue ou compre esta arma (melee). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: Melee.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Melee · sem local publicado ⚠️"
 },
 {
  "id": "arma-switchblade",
  "layer": "armas-padrao",
  "title": "Switchblade",
  "group": "Melee",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (melee). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 290.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Melee · US$ 290",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-flash-grenade",
  "layer": "armas-padrao",
  "title": "Flash Grenade",
  "group": "Explosivos",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (explosivos). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: preço não documentado.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Explosivos · preço não documentado",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-frag-grenade",
  "layer": "armas-padrao",
  "title": "Frag Grenade",
  "group": "Explosivos",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (explosivos). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 140.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Explosivos · US$ 140",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-molotov",
  "layer": "armas-padrao",
  "title": "Molotov",
  "group": "Explosivos",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (explosivos). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: preço não documentado.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Explosivos · preço não documentado",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "arma-sticky-bomb",
  "layer": "armas-padrao",
  "title": "Sticky Bomb",
  "group": "Explosivos",
  "where": "Loja Ammu-Nation ou pickup no mundo",
  "detail": "O que fazer: Pegue ou compre esta arma (explosivos). Só segurar já registra — pegar de um inimigo caído também conta.\nPreço: US$ 185.\n100%: Conta para as 50 armas padrão (de 66) que o 100% pede.",
  "meta": "Explosivos · US$ 185",
  "linkLayer": "lojas-armas",
  "linkLabel": "Ver lojas de armas no mapa (estoque varia)"
 },
 {
  "id": "unica-kingfishers-w-22-rifle-tatico",
  "layer": "armas-unicas",
  "title": "Kingfishers W-22 (rifle tático)",
  "group": "Itens-chave de operações (30)",
  "area": "grassrivers",
  "x": 51,
  "y": 57.3,
  "where": "Operação ilegal: Fishing Shacks",
  "detail": "O que fazer: Pegue esta arma dentro da operação Fishing Shacks — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-fishing-shacks",
  "linkLabel": "Abrir ficha da operação: Fishing Shacks"
 },
 {
  "id": "unica-kingfishers-akulus-revolver",
  "layer": "armas-unicas",
  "title": "Kingfishers Akulus (revólver)",
  "group": "Itens-chave de operações (30)",
  "area": "grassrivers",
  "x": 48.0,
  "y": 59.4,
  "where": "Operação ilegal: Sunrise RV Park",
  "detail": "O que fazer: Pegue esta arma dentro da operação Sunrise RV Park — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-sunrise-rv-park",
  "linkLabel": "Abrir ficha da operação: Sunrise RV Park"
 },
 {
  "id": "unica-kingfishers-laird-350-sniper",
  "layer": "armas-unicas",
  "title": "Kingfishers Laird 350 (sniper)",
  "group": "Itens-chave de operações (30)",
  "area": "grassrivers",
  "x": 61.2,
  "y": 60.6,
  "where": "Operação ilegal: Manatee Motel",
  "detail": "O que fazer: Pegue esta arma dentro da operação Manatee Motel — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-manatee-motel",
  "linkLabel": "Abrir ficha da operação: Manatee Motel"
 },
 {
  "id": "unica-gutterball-moreland-850-shotgun",
  "layer": "armas-unicas",
  "title": "Gutterball Moreland 850 (shotgun)",
  "group": "Itens-chave de operações (30)",
  "area": "port-gellhorn",
  "x": 39.6,
  "y": 42.8,
  "where": "Operação ilegal: Kingpin Bowling",
  "detail": "O que fazer: Pegue esta arma dentro da operação Kingpin Bowling — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-kingpin-bowling",
  "linkLabel": "Abrir ficha da operação: Kingpin Bowling"
 },
 {
  "id": "unica-kolt-associates-vatra-smg",
  "layer": "armas-unicas",
  "title": "Kolt & Associates Vatra (SMG)",
  "group": "Itens-chave de operações (30)",
  "area": "port-gellhorn",
  "x": 41,
  "y": 42.8,
  "where": "Operação ilegal: June Warehouse",
  "detail": "O que fazer: Pegue esta arma dentro da operação June Warehouse — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-june-warehouse",
  "linkLabel": "Abrir ficha da operação: June Warehouse"
 },
 {
  "id": "unica-scrapper-vf5c-smg",
  "layer": "armas-unicas",
  "title": "Scrapper VF5C (SMG)",
  "group": "Itens-chave de operações (30)",
  "area": "port-gellhorn",
  "x": 42.5,
  "y": 42.8,
  "where": "Operação ilegal: La Cascara Motel",
  "detail": "O que fazer: Pegue esta arma dentro da operação La Cascara Motel — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-la-cascara-motel",
  "linkLabel": "Abrir ficha da operação: La Cascara Motel"
 },
 {
  "id": "unica-clunker-556-rifle-de-assalto",
  "layer": "armas-unicas",
  "title": "Clunker 556 (rifle de assalto)",
  "group": "Itens-chave de operações (30)",
  "area": "port-gellhorn",
  "x": 44,
  "y": 42.8,
  "where": "Operação ilegal: Brooks Boatworks",
  "detail": "O que fazer: Pegue esta arma dentro da operação Brooks Boatworks — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-brooks-boatworks",
  "linkLabel": "Abrir ficha da operação: Brooks Boatworks"
 },
 {
  "id": "unica-kolt-associates-556",
  "layer": "armas-unicas",
  "title": "Kolt & Associates 556",
  "group": "Itens-chave de operações (30)",
  "area": "port-gellhorn",
  "x": 45.5,
  "y": 42.8,
  "where": "Operação ilegal: Stash House",
  "detail": "O que fazer: Pegue esta arma dentro da operação Stash House — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-stash-house",
  "linkLabel": "Abrir ficha da operação: Stash House"
 },
 {
  "id": "unica-marabunta-grande-kz-59",
  "layer": "armas-unicas",
  "title": "Marabunta Grande KZ-59",
  "group": "Itens-chave de operações (30)",
  "area": "grassrivers",
  "x": 70.4,
  "y": 51.4,
  "where": "Operação ilegal: M7 Compound",
  "detail": "O que fazer: Pegue esta arma dentro da operação M7 Compound — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-m7-compound-nova-auto-junkyard",
  "linkLabel": "Abrir ficha da operação: M7 Compound (Nova Auto Junkyard)"
 },
 {
  "id": "unica-marabunta-grande-type-9-smg",
  "layer": "armas-unicas",
  "title": "Marabunta Grande Type 9 (SMG)",
  "group": "Itens-chave de operações (30)",
  "where": "Operação ilegal: M7 Weed Grow",
  "detail": "O que fazer: Pegue esta arma dentro da operação M7 Weed Grow — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "area": "kalaga",
  "x": 34.3,
  "y": 42,
  "linkItemId": "op-weed-grow",
  "linkLabel": "Abrir ficha da operação: Weed Grow"
 },
 {
  "id": "unica-la-polilla-negra-kz-59",
  "layer": "armas-unicas",
  "title": "La Polilla Negra KZ-59",
  "group": "Itens-chave de operações (30)",
  "area": "grassrivers",
  "x": -3.1,
  "y": 32.1,
  "where": "Operação ilegal: Palmer Fishing Warehouse",
  "detail": "O que fazer: Pegue esta arma dentro da operação Palmer Fishing Warehouse — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-palmer-fishing-warehouse",
  "linkLabel": "Abrir ficha da operação: Palmer Fishing Warehouse"
 },
 {
  "id": "unica-la-polilla-negra-vf-g1",
  "layer": "armas-unicas",
  "title": "La Polilla Negra VF-G1",
  "group": "Itens-chave de operações (30)",
  "area": "grassrivers",
  "x": 28.7,
  "y": 50.1,
  "where": "Operação ilegal: Watson Bay Safehouse",
  "detail": "O que fazer: Pegue esta arma dentro da operação Watson Bay Safehouse — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-watson-bay-safehouse",
  "linkLabel": "Abrir ficha da operação: Watson Bay Safehouse"
 },
 {
  "id": "unica-throttler-verro-shotgun",
  "layer": "armas-unicas",
  "title": "Throttler Verro (shotgun)",
  "group": "Itens-chave de operações (30)",
  "area": "ambrosia",
  "x": 118.3,
  "y": 89.5,
  "where": "Operação ilegal: Farm Fix Meth Lab",
  "detail": "O que fazer: Pegue esta arma dentro da operação Farm Fix Meth Lab — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-farm-fix-meth-lab",
  "linkLabel": "Abrir ficha da operação: Farm Fix Meth Lab"
 },
 {
  "id": "unica-ride-free-h-l-38-revolver",
  "layer": "armas-unicas",
  "title": "Ride Free H&L .38 (revólver)",
  "group": "Itens-chave de operações (30)",
  "area": "ambrosia",
  "x": 49.8,
  "y": 38.1,
  "where": "Operação ilegal: Biker Hideout",
  "detail": "O que fazer: Pegue esta arma dentro da operação Biker Hideout — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-biker-hideout-thirsty-wolf",
  "linkLabel": "Abrir ficha da operação: Biker Hideout (Thirsty Wolf)"
 },
 {
  "id": "unica-final-chapter-shortstraw-shotgun",
  "layer": "armas-unicas",
  "title": "Final Chapter Shortstraw (shotgun)",
  "group": "Itens-chave de operações (30)",
  "area": "ambrosia",
  "x": 50.9,
  "y": 38.1,
  "where": "Operação ilegal: Hog Stars Garage",
  "detail": "O que fazer: Pegue esta arma dentro da operação Hog Stars Garage — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-hog-stars-garage",
  "linkLabel": "Abrir ficha da operação: Hog Stars Garage"
 },
 {
  "id": "unica-final-chapter-kvga-12-shotgun",
  "layer": "armas-unicas",
  "title": "Final Chapter KVGA-12 (shotgun)",
  "group": "Itens-chave de operações (30)",
  "area": "ambrosia",
  "x": 51.9,
  "y": 38.1,
  "where": "Operação ilegal: Irons Building Supply",
  "detail": "O que fazer: Pegue esta arma dentro da operação Irons Building Supply — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-irons-building-supply",
  "linkLabel": "Abrir ficha da operação: Irons Building Supply"
 },
 {
  "id": "unica-san4san-k17-pistola",
  "layer": "armas-unicas",
  "title": "San4San K17 (pistola)",
  "group": "Itens-chave de operações (30)",
  "area": "vice-city",
  "x": 47.4,
  "y": 13.3,
  "where": "Operação ilegal: Sound4Sound Studio",
  "detail": "O que fazer: Pegue esta arma dentro da operação Sound4Sound Studio — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-sound4sond-sound4sound-studio",
  "linkLabel": "Abrir ficha da operação: Sound4Sond/Sound4Sound Studio"
 },
 {
  "id": "unica-chromium-w-10-smg",
  "layer": "armas-unicas",
  "title": "Chromium W-10 (SMG)",
  "group": "Itens-chave de operações (30)",
  "area": "vice-city",
  "x": 36.9,
  "y": 17.2,
  "where": "Operação ilegal: La Perle Trap House",
  "detail": "O que fazer: Pegue esta arma dentro da operação La Perle Trap House — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-la-perle-trap-house",
  "linkLabel": "Abrir ficha da operação: La Perle Trap House"
 },
 {
  "id": "unica-san4san-kz-59",
  "layer": "armas-unicas",
  "title": "San4San KZ-59",
  "group": "Itens-chave de operações (30)",
  "area": "vice-city",
  "x": 39.1,
  "y": 22.4,
  "where": "Operação ilegal: JanJak's Garage",
  "detail": "O que fazer: Pegue esta arma dentro da operação JanJak's Garage — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-janjak-s-garage",
  "linkLabel": "Abrir ficha da operação: JanJak's Garage"
 },
 {
  "id": "unica-san4san-gorse-425-shotgun",
  "layer": "armas-unicas",
  "title": "San4San Gorse 425 (shotgun)",
  "group": "Itens-chave de operações (30)",
  "area": "vice-city",
  "x": 29.3,
  "y": 32.2,
  "where": "Operação ilegal: Parlor Apartments",
  "detail": "O que fazer: Pegue esta arma dentro da operação Parlor Apartments — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-parlor-apartments",
  "linkLabel": "Abrir ficha da operação: Parlor Apartments"
 },
 {
  "id": "unica-ptt-youngin-k17",
  "layer": "armas-unicas",
  "title": "PTT Youngin$ K17",
  "group": "Itens-chave de operações (30)",
  "area": "vice-city",
  "x": 24.2,
  "y": 87.1,
  "where": "Operação ilegal: Kamar Devon Community Center",
  "detail": "O que fazer: Pegue esta arma dentro da operação Kamar Devon Community Center — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-kamar-devon-community-center",
  "linkLabel": "Abrir ficha da operação: Kamar Devon Community Center"
 },
 {
  "id": "unica-the-guardian-es18-pistola-um-guia-chama-de-es9",
  "layer": "armas-unicas",
  "title": "The Guardian ES18 (pistola) ⚠️ um guia chama de ES9",
  "group": "Itens-chave de operações (30)",
  "area": "vice-city",
  "x": 32,
  "y": 42.5,
  "where": "Operação ilegal: Saber Shipping Yard",
  "detail": "O que fazer: Pegue esta arma dentro da operação Saber Shipping Yard — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-saber-shipping-yard",
  "linkLabel": "Abrir ficha da operação: Saber Shipping Yard"
 },
 {
  "id": "unica-guardia-brothers-fra",
  "layer": "armas-unicas",
  "title": "Guardia Brothers FRA",
  "group": "Itens-chave de operações (30)",
  "area": "vice-city",
  "x": 33.2,
  "y": 42.5,
  "where": "Operação ilegal: Casa Guardia",
  "detail": "O que fazer: Pegue esta arma dentro da operação Casa Guardia — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-casa-guardia",
  "linkLabel": "Abrir ficha da operação: Casa Guardia"
 },
 {
  "id": "unica-guardia-brothers-vf5-smg",
  "layer": "armas-unicas",
  "title": "Guardia Brothers VF5 (SMG)",
  "group": "Itens-chave de operações (30)",
  "area": "vice-city",
  "x": 12.7,
  "y": 36.5,
  "where": "Operação ilegal: Saber Shipping Facility",
  "detail": "O que fazer: Pegue esta arma dentro da operação Saber Shipping Facility — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-saber-shipping-facility",
  "linkLabel": "Abrir ficha da operação: Saber Shipping Facility"
 },
 {
  "id": "unica-hostile-super400-shotgun",
  "layer": "armas-unicas",
  "title": "Hostile Super400 (shotgun)",
  "group": "Itens-chave de operações (30)",
  "area": "grassrivers",
  "x": 28.9,
  "y": 50.6,
  "where": "Operação ilegal: Mill Station Radar Base",
  "detail": "O que fazer: Pegue esta arma dentro da operação Mill Station Radar Base — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-mill-station-radar-base",
  "linkLabel": "Abrir ficha da operação: Mill Station Radar Base"
 },
 {
  "id": "unica-chronic-vatra-smg",
  "layer": "armas-unicas",
  "title": "Chronic Vatra (SMG)",
  "group": "Itens-chave de operações (30)",
  "area": "grassrivers",
  "x": 49.4,
  "y": 60.6,
  "where": "Operação ilegal: Industrial Weed Grow",
  "detail": "O que fazer: Pegue esta arma dentro da operação Industrial Weed Grow — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-industrial-weed-grow",
  "linkLabel": "Abrir ficha da operação: Industrial Weed Grow"
 },
 {
  "id": "unica-grx-556",
  "layer": "armas-unicas",
  "title": "GRX 556",
  "group": "Itens-chave de operações (30)",
  "area": "vice-city",
  "x": 14,
  "y": 36.5,
  "where": "Operação ilegal: Leonida Carrier Warehouse",
  "detail": "O que fazer: Pegue esta arma dentro da operação Leonida Carrier Warehouse — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-leonida-carrier-warehouse",
  "linkLabel": "Abrir ficha da operação: Leonida Carrier Warehouse"
 },
 {
  "id": "unica-quarter-mile-es9-pistola",
  "layer": "armas-unicas",
  "title": "Quarter Mile ES9 (pistola)",
  "group": "Itens-chave de operações (30)",
  "area": "vice-city",
  "x": 60.9,
  "y": 42.8,
  "where": "Operação ilegal: Chatfield Storage & Logistics",
  "detail": "O que fazer: Pegue esta arma dentro da operação Chatfield Storage & Logistics — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-chatfield-storage-logistics",
  "linkLabel": "Abrir ficha da operação: Chatfield Storage & Logistics"
 },
 {
  "id": "unica-zodiac-nipper-38-pistola",
  "layer": "armas-unicas",
  "title": "Zodiac Nipper .38 (pistola)",
  "group": "Itens-chave de operações (30)",
  "area": "vice-city",
  "x": 92.2,
  "y": 41.4,
  "where": "Operação ilegal: Ocean Beach Lab",
  "detail": "O que fazer: Pegue esta arma dentro da operação Ocean Beach Lab — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-ocean-beach-lab",
  "linkLabel": "Abrir ficha da operação: Ocean Beach Lab"
 },
 {
  "id": "unica-kingpin-heathen-rifle",
  "layer": "armas-unicas",
  "title": "Kingpin Heathen (rifle)",
  "group": "Itens-chave de operações (30)",
  "area": "vice-city",
  "x": 65.0,
  "y": 24.3,
  "where": "Operação ilegal: Vespucci Mansion",
  "detail": "O que fazer: Pegue esta arma dentro da operação Vespucci Mansion — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-vespucci-mansion",
  "linkLabel": "Abrir ficha da operação: Vespucci Mansion"
 },
 {
  "id": "unica-eris-fresh-dsg-smg",
  "layer": "armas-unicas",
  "title": "Eris Fresh DSG (SMG)",
  "group": "Itens-chave de operações (30)",
  "area": "vice-city",
  "x": 19.9,
  "y": 91.8,
  "where": "Operação ilegal: Illegal Goods Store",
  "detail": "O que fazer: Pegue esta arma dentro da operação Illegal Goods Store — ela é um dos itens-chave de lá.\nRecompensa: Arma única permanente (nome amarelo). Não dá para modificar, e ela volta para você depois de morte ou prisão.\n100%: Não conta para as 50 armas padrão, mas a operação conta para o 100% e exige pegar esta arma.",
  "meta": "Item-chave de operação",
  "linkItemId": "op-illegal-goods-store",
  "linkLabel": "Abrir ficha da operação: Illegal Goods Store"
 },
 {
  "id": "unica-assassin-nipper-38",
  "layer": "armas-unicas",
  "title": "Assassin Nipper .38",
  "group": "Escondidas no mundo",
  "area": "key-lento",
  "x": 30.0,
  "y": 85.7,
  "where": "Escotilha de barco naufragado (\"spy boat\") na ponta sudeste de Permit Keys, a leste de Mile Zero Air Station (capítulo 1, de barco)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Pistolas · escondida, grátis"
 },
 {
  "id": "unica-turnt-nipper-38",
  "layer": "armas-unicas",
  "title": "Turnt Nipper .38",
  "group": "Escondidas no mundo",
  "area": "grassrivers",
  "x": 40.6,
  "y": 51.9,
  "where": "Assento de paratrike caído numa árvore, ponta norte de Bobcat Bight ⚠️ (gtadojo diz \"glider\", leonidaplayers \"paratrike\")",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Pistolas · escondida, grátis"
 },
 {
  "id": "unica-stoner-k17-mcd",
  "layer": "armas-unicas",
  "title": "Stoner K17 MCD",
  "group": "Escondidas no mundo",
  "area": "ambrosia",
  "x": 54,
  "y": 38.1,
  "where": "Criado-mudo do quarto 115, Big Day Motel, ao norte de Ambrosia",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Pistolas · escondida, grátis"
 },
 {
  "id": "unica-the-patriarch-drx",
  "layer": "armas-unicas",
  "title": "The Patriarch DRX",
  "group": "Escondidas no mundo",
  "area": "kalaga",
  "x": 37.6,
  "y": 48.3,
  "where": "Submersa ao lado de carro afundado, sudoeste do Kalaga Reservoir",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Pistolas · escondida, grátis"
 },
 {
  "id": "unica-deadringer-1992",
  "layer": "armas-unicas",
  "title": "Deadringer 1992",
  "group": "Escondidas no mundo",
  "area": "kalaga",
  "x": 34.3,
  "y": 62.7,
  "where": "Trailer na margem sul do Moreau River, East Lummox County",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Pistolas · escondida, grátis"
 },
 {
  "id": "unica-money-bag-1992",
  "layer": "armas-unicas",
  "title": "Money Bag 1992",
  "group": "Escondidas no mundo",
  "area": "kalaga",
  "x": 35.3,
  "y": 62.7,
  "where": "Trailer na margem sul do Moreau River, East Lummox County",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Pistolas · escondida, grátis"
 },
 {
  "id": "unica-martha-s-1992",
  "layer": "armas-unicas",
  "title": "Martha's 1992",
  "group": "Escondidas no mundo",
  "area": "kalaga",
  "x": 36.3,
  "y": 62.7,
  "where": "Lareira da Outlaw's Cabin, Moreau (entrada pelo porão)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Pistolas · escondida, grátis"
 },
 {
  "id": "unica-black-eagle-import-kalinga-50",
  "layer": "armas-unicas",
  "title": "Black Eagle Import Kalinga .50",
  "group": "Escondidas no mundo",
  "area": "vice-city",
  "x": 15.1,
  "y": 36.5,
  "where": "Cofre do escritório do armazém Black Eagle, Balsero (código no computador ⚠️ gtadojo cita 031462)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Pistolas · escondida, grátis"
 },
 {
  "id": "unica-convict-kalinga-50",
  "layer": "armas-unicas",
  "title": "Convict Kalinga .50",
  "group": "Escondidas no mundo",
  "where": "Túnel sob o celeiro dos Escaped Prisoners",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Pistolas · escondida, grátis"
 },
 {
  "id": "unica-low-point-nipper-38",
  "layer": "armas-unicas",
  "title": "Low Point Nipper .38",
  "group": "Escondidas no mundo",
  "area": "vice-city",
  "x": 34.4,
  "y": 42.5,
  "where": "Perto da loja Payday Loans em Little Cuba",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Pistolas · escondida, grátis"
 },
 {
  "id": "unica-brainwasher-1922",
  "layer": "armas-unicas",
  "title": "Brainwasher 1922",
  "group": "Escondidas no mundo",
  "area": "grassrivers",
  "x": 34.5,
  "y": 36.0,
  "where": "Recompensa do Project Rumba, bunker IAA Black Site perto de Big Pine (atirar no Presidente Russo)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Pistolas · escondida, grátis"
 },
 {
  "id": "unica-russo-s-1922",
  "layer": "armas-unicas",
  "title": "Russo's 1922",
  "group": "Escondidas no mundo",
  "area": "kalaga",
  "x": 122.0,
  "y": 103.6,
  "where": "Bunker do Presidente Russo, Sharktooth Island (nordeste de Millport)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Pistolas · escondida, grátis"
 },
 {
  "id": "unica-gil-s-kalinga-50",
  "layer": "armas-unicas",
  "title": "Gil's Kalinga .50",
  "group": "Escondidas no mundo",
  "where": "Cofre de treino na missão Safe Word (capítulo 3)",
  "detail": "O que fazer: Só durante a missão Safe Word (capítulo 3): pegue no cofre de treino enquanto a missão está ativa.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Pistolas · escondida, grátis"
 },
 {
  "id": "unica-cargo-h-l-38",
  "layer": "armas-unicas",
  "title": "Cargo H&L .38",
  "group": "Escondidas no mundo",
  "area": "vice-city",
  "x": 72.2,
  "y": 57.9,
  "where": "Contêiner amarelo \"Scoop\", pátio de carga do Port Vice City",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Revólveres · escondida, grátis"
 },
 {
  "id": "unica-lyle-s-h-l-38",
  "layer": "armas-unicas",
  "title": "Lyle's H&L .38",
  "group": "Escondidas no mundo",
  "area": "kalaga",
  "x": 38.6,
  "y": 21.2,
  "where": "Porta-malas em celeiro/garagem abandonada em Bonanza",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Revólveres · escondida, grátis"
 },
 {
  "id": "unica-couch-potato-mustang-357",
  "layer": "armas-unicas",
  "title": "Couch Potato Mustang .357",
  "group": "Escondidas no mundo",
  "area": "port-gellhorn",
  "x": 41,
  "y": 43.9,
  "where": "Sofá pendurado em árvore fora de trailer na Tanglewood Ln, Port Gellhorn (atirar nas cordas e sentar)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Revólveres · escondida, grátis"
 },
 {
  "id": "unica-swamp-bait-akulus",
  "layer": "armas-unicas",
  "title": "Swamp Bait Akulus",
  "group": "Escondidas no mundo",
  "area": "grassrivers",
  "x": 71.7,
  "y": 51.4,
  "where": "Cabana na margem do pântano a sudoeste de Hamlet",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Revólveres · escondida, grátis"
 },
 {
  "id": "unica-little-friend-w-10",
  "layer": "armas-unicas",
  "title": "Little Friend W-10",
  "group": "Escondidas no mundo",
  "area": "vice-city",
  "x": 97,
  "y": 42.4,
  "where": "Cena de crime, 2º andar do Sunlite Motel, Ocean Beach (easter egg Scarface)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "SMGs · escondida, grátis"
 },
 {
  "id": "unica-conspiracist-type-9",
  "layer": "armas-unicas",
  "title": "Conspiracist Type 9",
  "group": "Escondidas no mundo",
  "area": "vice-city",
  "x": 16.4,
  "y": 36.5,
  "where": "Arsenal subterrâneo sob trailer em Balsero (sudoeste do Griffin Shooting Range)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "SMGs · escondida, grátis"
 },
 {
  "id": "unica-double-cross-vatra",
  "layer": "armas-unicas",
  "title": "Double Cross Vatra",
  "group": "Escondidas no mundo",
  "area": "grassrivers",
  "x": -11.2,
  "y": 34.8,
  "where": "Fundo do mar a oeste de Bobcat Key (corpos flutuando marcam)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "SMGs · escondida, grátis"
 },
 {
  "id": "unica-crabshack-vf5",
  "layer": "armas-unicas",
  "title": "Crabshack VF5",
  "group": "Escondidas no mundo",
  "area": "grassrivers",
  "x": 49.8,
  "y": 59.4,
  "where": "Casa de barcos do posto de pesquisa de Pelican Valley (código da porta 0212)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "SMGs · escondida, grátis"
 },
 {
  "id": "unica-smuggler-gorse-425",
  "layer": "armas-unicas",
  "title": "Smuggler Gorse 425",
  "group": "Escondidas no mundo",
  "area": "key-lento",
  "x": 24.43,
  "y": 60.33,
  "where": "Barco de contrabando na ilha mais ao norte de Permit Keys (capítulo 1)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Shotguns · escondida, grátis"
 },
 {
  "id": "unica-dirty-drifter",
  "layer": "armas-unicas",
  "title": "Dirty Drifter",
  "group": "Escondidas no mundo",
  "area": "kalaga",
  "x": 39.6,
  "y": 21.2,
  "where": "Porta-malas de carro azul preso em deslizamento na estrada costeira de Bonanza",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Shotguns · escondida, grátis"
 },
 {
  "id": "unica-unpacked-comshot-12",
  "layer": "armas-unicas",
  "title": "Unpacked Comshot 12",
  "group": "Escondidas no mundo",
  "area": "key-lento",
  "x": 67.6,
  "y": 63.1,
  "where": "Atrás da porta do banheiro suíte, casa na costa noroeste de Key Lento",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Shotguns · escondida, grátis"
 },
 {
  "id": "unica-hellspawn-comshot-12",
  "layer": "armas-unicas",
  "title": "Hellspawn Comshot 12",
  "group": "Escondidas no mundo",
  "area": "port-gellhorn",
  "x": 42.5,
  "y": 43.9,
  "where": "Recompensa do desafio Circles of Hell (trono de madeira, acampamento no norte de Kelly County; ⚠️ gtascoop detalha: luta secreta com Satanás a partir da casa Circles of Hell, norte de Port Gellhorn, 0h–4h)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Shotguns · escondida, grátis"
 },
 {
  "id": "unica-cpd-moreland-850",
  "layer": "armas-unicas",
  "title": "CPD Moreland 850",
  "group": "Escondidas no mundo",
  "area": "grassrivers",
  "x": -8.7,
  "y": -2,
  "where": "Porta-malas de viatura no encontro By Invitation Only, Capri",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Shotguns · escondida, grátis"
 },
 {
  "id": "unica-marabunta-grande-hobo",
  "layer": "armas-unicas",
  "title": "Marabunta Grande Hobo",
  "group": "Escondidas no mundo",
  "area": "grassrivers",
  "x": 73,
  "y": 51.4,
  "where": "Armazém na área de Hamlet ⚠️ (detalhe fraco)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Shotguns · escondida, grátis"
 },
 {
  "id": "unica-cold-war-556",
  "layer": "armas-unicas",
  "title": "Cold War 556",
  "group": "Escondidas no mundo",
  "area": "grassrivers",
  "x": 35.4,
  "y": 36.4,
  "where": "Encostada numa caixa em bunker de Big Pine, norte de Mariana County (puzzle \"Big War\") — considerada a melhor rifle grátis (precisão/alcance)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Rifles de assalto · escondida, grátis"
 },
 {
  "id": "unica-drug-mule-kz-59",
  "layer": "armas-unicas",
  "title": "Drug Mule KZ-59",
  "group": "Escondidas no mundo",
  "area": "key-lento",
  "x": 17,
  "y": 78.1,
  "where": "Submersa sob lancha afundada ao norte de Riquezas Keys",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Rifles de assalto · escondida, grátis"
 },
 {
  "id": "unica-cockroach-xtreme-556",
  "layer": "armas-unicas",
  "title": "Cockroach Xtreme 556",
  "group": "Escondidas no mundo",
  "area": "vice-city",
  "x": 38.6,
  "y": 72.2,
  "where": "⚠️ gtadojo: \"caixas de munição em estoque de loja\"; leonidaplayers: garagem do Sunrise Motel, Tequesta (atrás de papel higiênico) ⚠️",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Rifles de assalto · escondida, grátis"
 },
 {
  "id": "unica-pete-s-kz-59",
  "layer": "armas-unicas",
  "title": "Pete's KZ-59",
  "group": "Escondidas no mundo",
  "where": "Sala dos fundos do hangar do Pilot Pete, Sundown Private Airfield (durante quest dele)",
  "detail": "O que fazer: Durante a quest do Pilot Pete, no hangar dele no Sundown Private Airfield — sem coordenada publicada, por isso sem pin. Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Rifles de assalto · escondida, grátis"
 },
 {
  "id": "unica-nightmare-kz-59",
  "layer": "armas-unicas",
  "title": "Nightmare KZ-59",
  "group": "Escondidas no mundo",
  "where": "Comprar no Rodgers Ranch após ouro em todos os desafios do estande dele (US$ 2.630 ⚠️ preço de fonte única)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Rifles de assalto · escondida, grátis",
  "area": "port-gellhorn",
  "x": 57.2,
  "y": 30.0,
  "pinKind": "zona",
  "linkItemId": "loja-rodgers",
  "linkLabel": "Ver a loja no mapa: Rodgers Ranch & Shooting Range"
 },
 {
  "id": "unica-redneck-w-22",
  "layer": "armas-unicas",
  "title": "Redneck W-22",
  "group": "Escondidas no mundo",
  "area": "kalaga",
  "x": 46.65,
  "y": 9.38,
  "where": "Vagão de trem amarelo abandonado, Moreau",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Táticos/snipers · escondida, grátis"
 },
 {
  "id": "unica-black-eagle-import-m306-tmr",
  "layer": "armas-unicas",
  "title": "Black Eagle Import M306 TMR",
  "group": "Escondidas no mundo",
  "area": "vice-city",
  "x": 17.5,
  "y": 36.5,
  "where": "Caixa gradeada no armazém Black Eagle, Balsero (⚠️ leonidaplayers: passagem atrás de caixas onde só Lucia passa)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Táticos/snipers · escondida, grátis"
 },
 {
  "id": "unica-twin-s-laird-350",
  "layer": "armas-unicas",
  "title": "Twin's Laird 350",
  "group": "Escondidas no mundo",
  "area": "kalaga",
  "x": 38.6,
  "y": 48.3,
  "where": "Sob plataforma de caça a leste do Kalaga Reservoir",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Táticos/snipers · escondida, grátis"
 },
 {
  "id": "unica-cruel-huntsman-s-sm-69",
  "layer": "armas-unicas",
  "title": "Cruel Huntsman's SM-69",
  "group": "Escondidas no mundo",
  "area": "grassrivers",
  "x": 50.8,
  "y": 60.0,
  "where": "Cabana de caçador no pântano de Pelican Valley",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Táticos/snipers · escondida, grátis"
 },
 {
  "id": "unica-fib-sm-69",
  "layer": "armas-unicas",
  "title": "FIB SM-69",
  "group": "Escondidas no mundo",
  "area": "vice-city",
  "x": 85.5,
  "y": 25,
  "where": "Topo de arranha-céu em Vice Beach (entre dois hospitais)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Táticos/snipers · escondida, grátis"
 },
 {
  "id": "unica-iaa-sms-01",
  "layer": "armas-unicas",
  "title": "IAA SMS-01",
  "group": "Escondidas no mundo",
  "area": "vice-city",
  "x": 93.4,
  "y": 10.7,
  "where": "Telhado dos Aichi Condominiums, Washington Beach — as três vêm do evento dos snipers/UFO em Washington Beach (à noite, do estacionamento: FIB, IAA e Internal Affairs trocam tiros e um UFO leva o último; os rifles ficam nos telhados)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Táticos/snipers · escondida, grátis"
 },
 {
  "id": "unica-island-poacher-ff-50",
  "layer": "armas-unicas",
  "title": "Island Poacher FF-50",
  "group": "Escondidas no mundo",
  "where": "Tomada de caçador armado numa ilha ⚠️ (detalhe fraco)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Táticos/snipers · escondida, grátis"
 },
 {
  "id": "unica-gun-nut-sms-01",
  "layer": "armas-unicas",
  "title": "Gun Nut SMS-01",
  "group": "Escondidas no mundo",
  "where": "Maleta preta no balcão da cozinha de uma das quatro casas Gun Nut (costa SE de Key Lento, Gambit Bay, Watson Bay ou Ambrosia oeste)",
  "detail": "O que fazer: O rifle pode estar em qualquer uma das quatro casas (sub-pins no mapa) e só aparece com o dono armado em casa — confere com o Focus na porta antes de arrombar (porta vermelha = dono fora e maleta vazia). Sobe a escada externa (em Ambrosia, porta lateral), arromba e pega na maleta do balcão. Desde o capítulo 1. Marcar a casa onde pegou fecha o item.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Táticos/snipers · escondida, grátis",
  "area": "key-lento",
  "x": 66.9,
  "y": 72.37
 },
 {
  "id": "unica-hunter-s-laird-350",
  "layer": "armas-unicas",
  "title": "Hunter's Laird 350",
  "group": "Escondidas no mundo",
  "area": "grassrivers",
  "x": 74.3,
  "y": 51.4,
  "where": "Evento aleatório perto de Hamlet (levar caçador ferido ao hospital)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Táticos/snipers · escondida, grátis"
 },
 {
  "id": "unica-mercenary-lmg-6",
  "layer": "armas-unicas",
  "title": "Mercenary LMG 6",
  "group": "Escondidas no mundo",
  "area": "vice-city",
  "x": 72,
  "y": 57.9,
  "where": "Contêiner amarelo \"Scoop\", Port Vice City (100 tiros; chegue pela água para evitar segurança)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Metralhadora · escondida, grátis"
 },
 {
  "id": "unica-shark-knife",
  "layer": "armas-unicas",
  "title": "Shark Knife",
  "group": "Escondidas no mundo",
  "where": "Ravina submersa junto a gaiola de tubarão (⚠️ gtadojo: Hyde Island; leonidaplayers: norte das Saint Attaway Islands)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Melee únicas · escondida, grátis"
 },
 {
  "id": "unica-cursed-knife",
  "layer": "armas-unicas",
  "title": "Cursed Knife",
  "group": "Escondidas no mundo",
  "where": "Segredo do Ghost Ship, Little Hardin Island — naufrágio a leste do farol St. Lucia",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Melee únicas · escondida, grátis",
  "area": "kalaga",
  "x": 136.7,
  "y": 58.5,
  "pinKind": "zona"
 },
 {
  "id": "unica-explorer-s-knife",
  "layer": "armas-unicas",
  "title": "Explorer's Knife",
  "group": "Escondidas no mundo",
  "area": "port-gellhorn",
  "x": 63.9,
  "y": 54.8,
  "where": "Cavernas submersas do Emerald River via Selkie Hole, Emerald Springs",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Melee únicas · escondida, grátis"
 },
 {
  "id": "unica-soldier-s-combat-knife",
  "layer": "armas-unicas",
  "title": "Soldier's Combat Knife",
  "group": "Escondidas no mundo",
  "area": "grassrivers",
  "x": 42.8,
  "y": 51.9,
  "where": "Escotilha de tanque meio afundado entre Bobcat Bight e Bobcat Key (maré baixa)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Melee únicas · escondida, grátis"
 },
 {
  "id": "unica-tallaloko-knife",
  "layer": "armas-unicas",
  "title": "Tallaloko Knife",
  "group": "Escondidas no mundo",
  "area": "kalaga",
  "x": 35.3,
  "y": 42,
  "where": "Andar superior trancado da cabana \"Evergreen\", Lago Tallaloko (código 7304)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Melee únicas · escondida, grátis"
 },
 {
  "id": "unica-internal-affairs-ff-sr",
  "layer": "armas-unicas",
  "title": "Internal Affairs FF-SR",
  "group": "Escondidas no mundo",
  "area": "vice-city",
  "x": 94.6,
  "y": 10.7,
  "where": "Heliponto do prédio mais alto da Northside Ave, Washington Beach (evento dos snipers/UFO, à noite)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Táticos/snipers · escondida, grátis"
 },
 {
  "id": "unica-buntosaurus-bat",
  "layer": "armas-unicas",
  "title": "Buntosaurus Bat",
  "group": "Escondidas no mundo",
  "area": "ambrosia",
  "x": 69.6,
  "y": 48.4,
  "where": "Gaiola de rebatida do Dino Golf, Frogswater (⚠️ grafia diverge: Buntosaurus/Brontasaurus)",
  "detail": "O que fazer: Pegue esta arma única escondida neste local. É grátis.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Melee únicas · escondida, grátis"
 },
 {
  "id": "unica-donnie-s-h-l-38",
  "layer": "armas-unicas",
  "title": "Donnie's H&L .38",
  "group": "Recompensas e perdíveis",
  "where": "Porta-malas do carro do Donnie na missão Don Gone (capítulo 1)",
  "detail": "O que fazer: Só durante a missão Don Gone (capítulo 1). Pegue esta arma única do jeito indicado no campo Onde.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\nPrazo: Perdível: pegue no porta-malas antes de destruir o carro do Donnie, senão perde para sempre.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional e não afeta troféus.",
  "meta": "Perdível de coleção"
 },
 {
  "id": "unica-francisco-s-lmg-6",
  "layer": "armas-unicas",
  "title": "Francisco's LMG 6",
  "group": "Recompensas e perdíveis",
  "area": "vice-city",
  "x": 37.2,
  "y": 36.3,
  "where": "Última luta do Jason em VCIA Takedown (capítulo 4)",
  "detail": "O que fazer: Só durante a missão VCIA Takedown (capítulo 4), na última luta do Jason. Pegue esta arma única do jeito indicado no campo Onde.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\nPrazo: Perdível: pegue durante a missão, antes de sair da cena.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional e não afeta troféus.",
  "meta": "Perdível de coleção",
  "spoiler": "cap-4"
 },
 {
  "id": "unica-killtelligence-sm-69",
  "layer": "armas-unicas",
  "title": "Killtelligence SM-69",
  "group": "Recompensas e perdíveis",
  "where": "Bret Vogel entrega no início das quests de caça (Veteran Hunted)",
  "detail": "O que fazer: O Bret entrega no início das quests de caça (Veteran Hunted) — não é pickup no mundo. Pegue esta arma única do jeito indicado no campo Onde.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional e não afeta troféus.",
  "meta": "Recompensa"
 },
 {
  "id": "unica-mister-mangrove-laird-350",
  "layer": "armas-unicas",
  "title": "Mister Mangrove Laird 350",
  "group": "Recompensas e perdíveis",
  "where": "Kirk entrega na missão do Mr. Mangrove (Skunk Ape)",
  "detail": "O que fazer: O Kirk entrega na missão do Mr. Mangrove (Skunk Ape) — não é pickup no mundo. Pegue esta arma única do jeito indicado no campo Onde.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional e não afeta troféus.",
  "meta": "Recompensa"
 },
 {
  "id": "unica-roxy-s-w-10",
  "layer": "armas-unicas",
  "title": "Roxy's W-10",
  "group": "Recompensas e perdíveis",
  "where": "Recompensa da missão Photo/Shoot (capítulo 4)",
  "detail": "O que fazer: Recompensa da missão Photo/Shoot (capítulo 4) — só nela. Pegue esta arma única do jeito indicado no campo Onde.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional e não afeta troféus.",
  "meta": "Recompensa",
  "spoiler": "cap-4"
 },
 {
  "id": "unica-dumpster-k17-mcd",
  "layer": "armas-unicas",
  "title": "Dumpster K17 MCD",
  "group": "Recompensas e perdíveis",
  "where": "3º encontro com o Dumpster Lawyer",
  "detail": "O que fazer: Pegue esta arma única do jeito indicado no campo Onde.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional e não afeta troféus.",
  "meta": "Recompensa"
 },
 {
  "id": "unica-furry-dw-9",
  "layer": "armas-unicas",
  "title": "Furry DW-9",
  "group": "Recompensas e perdíveis",
  "where": "Encontro No Paws Clause (escolher a arma em vez do dinheiro)",
  "detail": "O que fazer: Pegue esta arma única do jeito indicado no campo Onde.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional e não afeta troféus.",
  "meta": "Recompensa"
 },
 {
  "id": "unica-bae-luxe-s-bat",
  "layer": "armas-unicas",
  "title": "Bae-Luxe's Bat",
  "group": "Recompensas e perdíveis",
  "where": "Recompensa da missão Cooties (capítulo 3)",
  "detail": "O que fazer: Recompensa da missão Cooties (capítulo 3) — só nela. Pegue esta arma única do jeito indicado no campo Onde.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional e não afeta troféus.",
  "meta": "Recompensa"
 },
 {
  "id": "unica-harpoon-gun",
  "layer": "armas-unicas",
  "title": "Harpoon Gun",
  "group": "Recompensas e perdíveis",
  "area": "key-lento",
  "x": 67.6,
  "y": 62.2,
  "where": "Empréstimo em Island Dreams; definitiva com Drunk Jimmy em Key Lento (2h–4h)",
  "detail": "O que fazer: Pegue esta arma única do jeito indicado no campo Onde.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional e não afeta troféus.",
  "meta": "Recompensa"
 },
 {
  "id": "unica-duval-signature-es9",
  "layer": "armas-unicas",
  "title": "Duval Signature ES9",
  "group": "Recompensas e perdíveis",
  "where": "Ultimate Edition",
  "detail": "O que fazer: Pegue esta arma única do jeito indicado no campo Onde.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional e não afeta troféus.",
  "meta": "Recompensa"
 },
 {
  "id": "unica-caminos-signature-k17",
  "layer": "armas-unicas",
  "title": "Caminos Signature K17",
  "group": "Recompensas e perdíveis",
  "where": "Ultimate Edition ⚠️ (outro guia lista entre as ~29 não localizadas)",
  "detail": "O que fazer: Pegue esta arma única do jeito indicado no campo Onde.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional e não afeta troféus.",
  "meta": "Recompensa"
 },
 {
  "id": "unica-mahi-nipper-38",
  "layer": "armas-unicas",
  "title": "Mahi Nipper .38",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Chuck's Tackle & Shot",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 1.160.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 1.160",
  "area": "key-lento",
  "x": 69.5,
  "y": 59.5,
  "pinKind": "zona",
  "linkItemId": "loja-chucks",
  "linkLabel": "Ver a loja no mapa: Chuck's Tackle & Shot"
 },
 {
  "id": "unica-sand-storm-es9",
  "layer": "armas-unicas",
  "title": "Sand Storm ES9",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Big Shots",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 1.470.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 1.470",
  "area": "grassrivers",
  "x": 72.0,
  "y": 52.8,
  "pinKind": "zona",
  "linkItemId": "loja-big-shots",
  "linkLabel": "Ver a loja no mapa: Big Shots"
 },
 {
  "id": "unica-nite-raptor-k17",
  "layer": "armas-unicas",
  "title": "Nite Raptor K17",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Black Eagle",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 2.050.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 2.050",
  "area": "vice-city",
  "x": 16.3,
  "y": 36.5,
  "pinKind": "zona",
  "linkItemId": "loja-black-eagle",
  "linkLabel": "Ver a loja no mapa: Black Eagle"
 },
 {
  "id": "unica-the-silver-1922",
  "layer": "armas-unicas",
  "title": "The Silver 1922",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Big Shots; outro guia grafa \"The Silver 1992\"",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 2.210.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\nAtenção: ⚠️ Guias divergem na grafia do nome (\"The Silver 1922\" ou \"The Silver 1992\") — é a mesma arma.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 2.210",
  "area": "grassrivers",
  "x": 72.0,
  "y": 52.8,
  "pinKind": "zona",
  "linkItemId": "loja-big-shots",
  "linkLabel": "Ver a loja no mapa: Big Shots"
 },
 {
  "id": "unica-iron-oak-wcr-1",
  "layer": "armas-unicas",
  "title": "Iron & Oak WCR-1",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Iron & Oak",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 1.260.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 1.260"
 },
 {
  "id": "unica-jack-sheepe-h-l-38",
  "layer": "armas-unicas",
  "title": "Jack Sheepe H&L .38",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Biff's",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 2.260.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 2.260",
  "area": "ambrosia",
  "x": 51.0,
  "y": 37.6,
  "pinKind": "zona",
  "linkItemId": "loja-biffs",
  "linkLabel": "Ver a loja no mapa: Biff's Gun Supply"
 },
 {
  "id": "unica-honky-tonk-mustang-357",
  "layer": "armas-unicas",
  "title": "Honky Tonk Mustang .357",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Phil's Ammu-Nation",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 3.780.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 3.780",
  "area": "key-lento",
  "x": 84.0,
  "y": -10.0,
  "pinKind": "zona",
  "linkItemId": "loja-phils",
  "linkLabel": "Ver a loja no mapa: Phil's Ammu-Nation"
 },
 {
  "id": "unica-moneymaker-w-10",
  "layer": "armas-unicas",
  "title": "Moneymaker W-10",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Tequesta Guns & Ammo",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 1.730 ⚠️ outro guia: US$ 1.557.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 1.730 ⚠️ outro guia: US$ 1.557",
  "area": "vice-city",
  "x": 36.5,
  "y": 71.5,
  "pinKind": "zona",
  "linkItemId": "loja-tequesta",
  "linkLabel": "Ver a loja no mapa: Tequesta Guns & Ammo"
 },
 {
  "id": "unica-neon-sunset-type-9",
  "layer": "armas-unicas",
  "title": "Neon Sunset Type 9",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Vice City Firearms",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 2.310.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 2.310",
  "area": "vice-city",
  "x": 34.6,
  "y": 38.5,
  "pinKind": "zona",
  "linkItemId": "loja-vice-city-firearms",
  "linkLabel": "Ver a loja no mapa: Vice City Firearms"
 },
 {
  "id": "unica-spangled-vatra",
  "layer": "armas-unicas",
  "title": "Spangled Vatra",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Jackson Firearms",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 2.520.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 2.520"
 },
 {
  "id": "unica-dazzler-dw-9",
  "layer": "armas-unicas",
  "title": "Dazzler DW-9",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Iron & Oak",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 3.680.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 3.680"
 },
 {
  "id": "unica-watcher-pro-moreland-850",
  "layer": "armas-unicas",
  "title": "Watcher Pro Moreland 850",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Tactical Outlet",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 1.470.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 1.470"
 },
 {
  "id": "unica-darknite-drifter",
  "layer": "armas-unicas",
  "title": "Darknite Drifter",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Gellhorn Outfitters",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 2.420.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 2.420",
  "area": "port-gellhorn",
  "x": 24.0,
  "y": 34.5,
  "pinKind": "zona",
  "linkItemId": "loja-gellhorn-outfitters",
  "linkLabel": "Ver a loja no mapa: Gellhorn Outfitters"
 },
 {
  "id": "unica-woodhatch-longshot",
  "layer": "armas-unicas",
  "title": "Woodhatch Longshot",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Woodhatch",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 2.990.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 2.990",
  "area": "grassrivers",
  "x": -10.0,
  "y": 0.0,
  "pinKind": "zona",
  "linkItemId": "loja-woodhatch",
  "linkLabel": "Ver a loja no mapa: Woodhatch"
 },
 {
  "id": "unica-nitepower-az1200",
  "layer": "armas-unicas",
  "title": "Nitepower AZ1200",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Black Eagle",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 4.830.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 4.830",
  "area": "vice-city",
  "x": 16.3,
  "y": 36.5,
  "pinKind": "zona",
  "linkItemId": "loja-black-eagle",
  "linkLabel": "Ver a loja no mapa: Black Eagle"
 },
 {
  "id": "unica-bruiser-super400",
  "layer": "armas-unicas",
  "title": "Bruiser Super400",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Vice City Gun & Pawn",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 5.930.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 5.930"
 },
 {
  "id": "unica-star-spangled-556",
  "layer": "armas-unicas",
  "title": "Star Spangled 556",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Phil's",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 3.050.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 3.050",
  "area": "key-lento",
  "x": 84.0,
  "y": -10.0,
  "pinKind": "zona",
  "linkItemId": "loja-phils",
  "linkLabel": "Ver a loja no mapa: Phil's Ammu-Nation"
 },
 {
  "id": "unica-little-cuba-hind",
  "layer": "armas-unicas",
  "title": "Little Cuba Hind",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Martez Empeños",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 3.570.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 3.570",
  "area": "vice-city",
  "x": 31.5,
  "y": 41.5,
  "pinKind": "zona",
  "linkItemId": "loja-martez",
  "linkLabel": "Ver a loja no mapa: Martez Empeños"
 },
 {
  "id": "unica-vice-city-heathen",
  "layer": "armas-unicas",
  "title": "Vice City Heathen",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Prestige Firearms",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 5.150.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 5.150"
 },
 {
  "id": "unica-mossy-mediator",
  "layer": "armas-unicas",
  "title": "Mossy Mediator",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Barrage Gun Supply",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 1.890.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 1.890"
 },
 {
  "id": "unica-fincredible-laird-350",
  "layer": "armas-unicas",
  "title": "Fincredible Laird 350",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Guns Aplenty!",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 2.000.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 2.000",
  "area": "grassrivers",
  "x": 28.5,
  "y": 52.5,
  "pinKind": "zona",
  "linkItemId": "loja-guns-aplenty",
  "linkLabel": "Ver a loja no mapa: Guns Aplenty!"
 },
 {
  "id": "unica-firebreak-sm-69",
  "layer": "armas-unicas",
  "title": "Firebreak SM-69",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Rusty Willis Jr.",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 3.890.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 3.890",
  "area": "kalaga",
  "x": 38.3,
  "y": 54.0,
  "pinKind": "zona",
  "linkItemId": "loja-rusty-willis",
  "linkLabel": "Ver a loja no mapa: Rusty Willis Jr. Hunting Supplies"
 },
 {
  "id": "unica-rogue-alpha-drx",
  "layer": "armas-unicas",
  "title": "Rogue Alpha DRX",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Quickscope",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 4.410.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 4.410"
 },
 {
  "id": "unica-basher-gorse-425",
  "layer": "armas-unicas",
  "title": "Basher Gorse 425",
  "group": "Compráveis em vitrines",
  "where": "Vitrine de loja de armas",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: Pawn & Gun.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · Pawn & Gun"
 },
 {
  "id": "unica-backdoor-hobo",
  "layer": "armas-unicas",
  "title": "Backdoor Hobo",
  "group": "Compráveis em vitrines",
  "where": "Vitrine da loja Zenon's Pawn Shop",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: US$ 2.502.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · US$ 2.502",
  "area": "vice-city",
  "x": 43.1,
  "y": 20.6,
  "pinKind": "zona",
  "linkItemId": "loja-zenons",
  "linkLabel": "Ver a loja no mapa: Zenon's Pawn Shop"
 },
 {
  "id": "unica-pocketblast-dsg",
  "layer": "armas-unicas",
  "title": "Pocketblast DSG",
  "group": "Compráveis em vitrines",
  "where": "Vitrine de loja de armas",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: Griffin Shooting Range.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · Griffin Shooting Range",
  "area": "vice-city",
  "x": 12.7,
  "y": 36.0,
  "pinKind": "zona",
  "linkItemId": "loja-griffin",
  "linkLabel": "Ver a loja no mapa: Griffin Shooting Range"
 },
 {
  "id": "unica-shack-attack-w-14",
  "layer": "armas-unicas",
  "title": "Shack Attack W-14",
  "group": "Compráveis em vitrines",
  "where": "Vitrine de loja de armas",
  "detail": "O que fazer: Compre esta variante única na vitrine da loja.\nPreço: Richardson Hunting Supplies.\nRecompensa: Arma única permanente (nome amarelo), não dá para modificar.\n100%: Não conta para as 50 armas padrão do 100% — é coleção opcional.",
  "meta": "Vitrine · Richardson Hunting Supplies"
 },
 {
  "id": "standout-buckingham-bourbon-windsor",
  "layer": "standouts",
  "title": "Buckingham Bourbon Windsor (base: Windsor Drop)",
  "group": "Donks",
  "area": "vice-city",
  "x": 49.18,
  "y": 14.28,
  "exact": true,
  "where": "Estúdio fotográfico do Sound4Sound Studio, Stockyard, Vice City (operação San4San; entrar pelas portas duplas do oeste). Desbloqueado, sem rastreador. ⚠️ Guias divergem: um diz que precisa do Key Cloner; outros dizem que está desbloqueado e sem rastreador",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Donks. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 9.500.\nVenda: US$ 24.000.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Donks · registro US$ 9.500 · venda US$ 24.000"
 },
 {
  "id": "standout-dundreary-cherry-bomb-chino",
  "layer": "standouts",
  "title": "Dundreary Cherry Bomb Chino (base: '65 Chino)",
  "group": "Ripped & Shredded",
  "area": "vice-city",
  "x": 30.84,
  "y": 47.81,
  "exact": true,
  "where": "Logo dentro do portão do Saber Shipping Yard, Northbrook Dr, Little Cuba (item-chave da operação dos Guardia Brothers). Desbloqueado, sem rastreador",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Ripped & Shredded. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 5.300.\nVenda: US$ 13.695 no scan; pago na prática: US$ 12.425 no Moses / US$ 12.395 no Pay 'n' Spray Downtown conforme o estado do carro.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Ripped & Shredded · registro US$ 5.300 · venda US$ 13.695 no scan"
 },
 {
  "id": "standout-benefactor-nightlight-schafter",
  "layer": "standouts",
  "title": "Benefactor Nightlight Schafter (base: Schafter S 2019)",
  "group": "Street Racer",
  "area": "vice-city",
  "x": 35.9,
  "y": 43.04,
  "exact": true,
  "where": "Canto do quintal atrás da Casa Guardia, Little Cuba (operação Guardia Brothers; entrar pela NW 3rd Ave usando a caçamba como degrau; portão traseiro abre no interruptor). Desbloqueado, sem rastreador",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Street Racer. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 3.650.\nVenda: US$ 9.350 no scan; vendido por US$ 8.500 no Pay 'n' Spray Balsero.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Street Racer · registro US$ 3.650 · venda US$ 9.350 no scan"
 },
 {
  "id": "standout-emperor-moses-sultan",
  "layer": "standouts",
  "title": "Emperor Moses' Sultan",
  "group": "Street Racer",
  "area": "port-gellhorn",
  "x": 41.83,
  "y": 56.73,
  "verified": true,
  "where": "Presente do Moses: completar os 7 Steal Vehicles for Moses (após Daily Driver); ele manda mensagem e o Sultan espera na garagenzinha ao lado da Watkins Auto Parts, Port Gellhorn. Registrar para ficar com ele",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Street Racer. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 1.600.\nVenda: US$ 3.800 — não vender: é único e barato de manter.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Street Racer · registro US$ 1.600 · venda US$ 3.800 — não vender: é único e barato de manter"
 },
 {
  "id": "standout-vapid-firebug-dominator",
  "layer": "standouts",
  "title": "Vapid Firebug Dominator (o \"do nitro\")",
  "group": "Ripped & Shredded",
  "area": "port-gellhorn",
  "x": 34.13,
  "y": 45.71,
  "exact": true,
  "where": "Em frente ao La Cascara Motel abandonado, Gellhorn Ave, praia de Port Gellhorn (operação Kolt & Associates — espere briga). Trancado, alarme, sem rastreador",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Ripped & Shredded. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 2.950.\nVenda: US$ 7.205 no scan; Moses pagou US$ 6.580–7.645.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Ripped & Shredded · registro US$ 2.950 · venda US$ 7.205 no scan"
 },
 {
  "id": "standout-canis-gunrunner-kamacho",
  "layer": "standouts",
  "title": "Canis Gunrunner Kamacho",
  "group": "All-Terrain",
  "area": "vice-city",
  "x": 13.63,
  "y": 38.02,
  "exact": true,
  "where": "Garagem sudeste do Leonida Carrier Warehouse, Balsero (operação ilegal; entrar pela garagem oeste). Desbloqueado, sem rastreador, 6 de storage, guincho para ATM",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto All-Terrain. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 6.700.\nVenda: US$ 16.140.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto All-Terrain · registro US$ 6.700 · venda US$ 16.140"
 },
 {
  "id": "standout-declasse-pink-gin-tulip",
  "layer": "standouts",
  "title": "Declasse Pink Gin Tulip",
  "group": "Donks",
  "area": "vice-city",
  "x": 33.15,
  "y": 28.04,
  "exact": true,
  "where": "Dentro da entrada norte da Janjak's Garage, Del Rio Blvd, La Perle (operação San4San; escada no lado oeste para entrar pelo telhado). Desbloqueado, sem rastreador",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Donks. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 2.450.\nVenda: US$ 6.325 no scan; pago: US$ 5.570–5.750 (Moses/Pay 'n' Spray após reparo; US$ 5.150 danificado).\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Donks · registro US$ 2.450 · venda US$ 6.325 no scan"
 },
 {
  "id": "standout-invetero-spiderweb-coquette",
  "layer": "standouts",
  "title": "Invetero Spiderweb Coquette (Coquette '64)",
  "group": "Retro",
  "area": "key-lento",
  "x": 78.24,
  "y": 48.78,
  "verified": true,
  "where": "Garagem da party house em Dolphin Dr, nordeste de Key Lento. Código 092319 (data 09/23/19 na foto emoldurada perto da cozinha, andar de cima). Rastreador padrão → registrar/vender só em Pay 'n' Spray (capítulo 3)",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Retro. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 8.750.\nVenda: US$ 11.200.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Retro · registro US$ 8.750 · venda US$ 11.200"
 },
 {
  "id": "standout-grotti-1010-cheetah",
  "layer": "standouts",
  "title": "Grotti 1010 Cheetah (base: '95 Cheetah)",
  "group": "Ultra-Luxe",
  "area": "vice-city",
  "x": 24.2,
  "y": 50.9,
  "approx": true,
  "where": "Recompensa dos 5 murais 1010: abrir o post @1010 no Snapmatic cedo no Capítulo 3 (⚠️ perdível — some depois; estimativas de corte 46–55% da história), fotografar os 5 murais (Rockridge, Downtown ×2, Crosstown — trem pintado, Ocean Beach), ir à Southside Storage (ponta sul de Salton, norte da Slator Towing) e digitar 1010. A garagem vira sua",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Ultra-Luxe. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 32.750 ⚠️ um guia diz que registra grátis ao sair dirigindo; outros guias dizem US$ 32.750 — conferir no WAiNK antes de pagar.\nVenda: US$ 22.950 no scan ⚠️ Beebom diz US$ 16.775; Arekkz US$ 22.000.\nPrazo: Perdível: leia o post do @1010 no Snapmatic logo no capítulo 3 e fotografe os 5 murais antes que o post suma (relatos entre 46% e 55% da história ⚠️).\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Ultra-Luxe · registro US$ 32.750 ⚠️ um guia diz que registra grátis ao sair dirigindo; outros guias dizem US$ 32.750 — conferir no WAiNK antes de pagar · venda US$ 22.950 no scan ⚠️ Beebom diz US$ 16.775"
 },
 {
  "id": "standout-pfister-vanessa-s-growler",
  "layer": "standouts",
  "title": "Pfister Vanessa's Growler",
  "group": "Girlypop",
  "area": "vice-city",
  "x": 38.55,
  "y": 24.79,
  "verified": true,
  "where": "Garagem Del Rio Boulevard, atrás do Auntie's Place/Aunt Zola's, La Perle. No apê do Capítulo 3 (Bayside 201), laptop da Vanessa: senha MuffinsQueen15 (Muffins + Queen + 15), ler a conversa \"Unknown\" no WhatUp → código 92665. ⚠️ Perdível ao sair do apê no Capítulo 4. Vem pré-registrado (economiza ~US$ 29.450 do Growler base) e a garagem fica sua",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Girlypop. Depois decida: registrar para ficar com ele ou vender.\nRegistro: grátis — já vem registrado.\nVenda: — (carro pessoal; não é para vender).\nPrazo: Perdível: resolva o laptop da Vanessa enquanto morar no apartamento de Bayside (capítulo 3); ao sair dele no capítulo 4, perde.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Girlypop · registro grátis — já vem registrado · venda —"
 },
 {
  "id": "standout-annis-drifter-elegy",
  "layer": "standouts",
  "title": "Annis Drifter Elegy ('90 Elegy drift)",
  "group": "Street Racer",
  "area": "port-gellhorn",
  "x": 36.04,
  "y": 69.06,
  "verified": true,
  "where": "Garagem da Vapid Racing Performance / Gellhorn International Raceway, Kelly County (levantar a porta de rolo na mão; porta lateral + escritórios). Trancado, alarme, rastreador padrão ⚠️ gta6safecode diz que guias divergem no rastreador",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Street Racer. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 14.250.\nVenda: US$ 3.725.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Street Racer · registro US$ 14.250 · venda US$ 3.725"
 },
 {
  "id": "standout-albany-cuban-hermes",
  "layer": "standouts",
  "title": "Albany Cuban Hermes (Hermes '50, do GTA Vice City)",
  "group": "Throwback",
  "area": "port-gellhorn",
  "x": 15.17,
  "y": 34.08,
  "verified": true,
  "where": "Contêiner amarelo SCOOP no cais sul de Draper Island (área restrita): empurrar o contêiner vermelho da frente com o telehandler e cortar o cadeado com a Cut-Off Tool (missão Meet the Heders, capítulo 3). Rastreador padrão → Pay 'n' Spray",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Throwback. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 21.650.\nVenda: US$ 5.850.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Throwback · registro US$ 21.650 · venda US$ 5.850"
 },
 {
  "id": "standout-declasse-applesauce-bobcat",
  "layer": "standouts",
  "title": "Declasse Applesauce Bobcat (Bobcat '55)",
  "group": "Retro",
  "area": "port-gellhorn",
  "x": 52.21,
  "y": 25.59,
  "verified": true,
  "where": "Garagem do Red Apple Orchard (Father Scrumpy), oeste de Manifest Canyon. Código 360782 (revista ManlyGaze no loft do celeiro: edição 36, julho/1982 → 36+07+82). Rastreador padrão (o registro grátis do Moses não vale)",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Retro. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 14.750.\nVenda: US$ 4.000.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Retro · registro US$ 14.750 · venda US$ 4.000"
 },
 {
  "id": "standout-bravado-revenant-gauntlet",
  "layer": "standouts",
  "title": "Bravado Revenant Gauntlet (\"carro do John Wick\")",
  "group": "Ripped & Shredded",
  "area": "ambrosia",
  "x": 18.87,
  "y": 31.73,
  "exact": true,
  "where": "Celeiro vermelho em Frogswater, Kelly County, em frente à placa \"PILOT WANTED\" (entrada lateral ao lado do contêiner azul; atrás da divisória de madeira). Sem rastreador/alarme. Não é \"do John Wick\" oficialmente: o apelido vem do build gunmetal com listras duplas no Capri Classic (Mustang '69 do filme). ⚠️ pode não spawnar na 1ª visita — salvar/recarregar",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Ripped & Shredded. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 23.750 (1º registro do Moses sai grátis).\nVenda: US$ 5.450 num scan ⚠️ outra fonte US$ 2.800 conforme o estado do carro.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Ripped & Shredded · registro US$ 23.750 · venda US$ 5.450 num scan ⚠️ outra fonte US$ 2.800 conforme o estado do carro"
 },
 {
  "id": "standout-bravado-driveshaft-gauntlet",
  "layer": "standouts",
  "title": "Bravado DriveShaft Gauntlet (\"Charger do Dom\")",
  "group": "DriveShaft Famous",
  "area": "kalaga",
  "x": 16.84,
  "y": 30.51,
  "exact": true,
  "where": "Atrás da casa de madeira de Sid Thompson, Grayson, Lummox County (perto dos trilhos/San Malo Bay). Gauntlet Custom '69 enferrujado azul-claro com supercharger — referência ao Charger '70 do Dom. Sem rastreador; pintar de preto (US$ 100 no Pay 'n' Spray de Grayson) para o visual do filme. ⚠️ Há um segundo carro do Dom: um '74 Vamos vermelho em Capri (Chevelle) — não confundir",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto DriveShaft Famous. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 23.750 (candidato clássico ao registro grátis do Moses).\nVenda: US$ 5.950 (base '69 Gauntlet Custom vende US$ 7.095).\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto DriveShaft Famous · registro US$ 23.750 · venda US$ 5.950"
 },
 {
  "id": "standout-declasse-ghosts-exposed-parkland",
  "layer": "standouts",
  "title": "Declasse Ghosts Exposed Parkland (\"Ecto-1\")",
  "group": "Leonida Man",
  "area": "grassrivers",
  "x": -4.2,
  "y": 3.92,
  "exact": true,
  "where": "Em frente a uma casa decorada de Halloween em Capri (Fortuna St, sudeste de Capri). Não é um Ecto-1 de verdade: é uma Parkland '71 preta/turquesa com grafites de fantasmas e abóboras (referência a Ghostbusters + crew Ghosts Exposed do GTA Online). Desbloqueado",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Leonida Man. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 10.500.\nVenda: US$ 3.135.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Leonida Man · registro US$ 10.500 · venda US$ 3.135"
 },
 {
  "id": "standout-pegassi-lustrous-toros",
  "layer": "standouts",
  "title": "Pegassi Lustrous Toros (Toros dourado, placa CASHTLKS)",
  "group": "Blinged Up",
  "area": "vice-city",
  "x": 73.3,
  "y": 26.56,
  "verified": true,
  "where": "Garagem da mansão pálida de portão preto na estrada sul de Casanova Island (Rialto Islands, leste de Vespucci). Key Cloner + rastreador avançado → só registra após o Mamba GT do Randy; andar rápido para o rastreador não chamar a polícia. ⚠️ Não entregar ao Randy (ele aceita como \"Toros\" da Wish List — entregar um Toros comum e ficar com o dourado). Não confundir com o Charred Toros (La Perle, registro US$ 8.950, venda US$ 22.835)",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Blinged Up. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 29.900.\nVenda: US$ 8.580 (faixa US$ 8.250–8.580).\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Blinged Up · registro US$ 29.900 · venda US$ 8.580"
 },
 {
  "id": "standout-progen-royal-ruby-emerus",
  "layer": "standouts",
  "title": "Progen Royal Ruby Emerus",
  "group": "Ultra-Luxe",
  "area": "vice-city",
  "x": 66.15,
  "y": 27.91,
  "exact": true,
  "where": "Garagenzinha na entrada da Vespucci Mansion, Neptune Circle, Vespucci Island (operação ilegal; passar o portão). Desbloqueado, sem rastreador. Um dos 5 Emerus Standout (os outros: Seaspray/Capri, Black Widow/contêiner Port Vice City, Purple Drank/Waxman Island, Honeycomb/Dolos Crosstown) — o Emerus base só existe como Standout/cheat",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Ultra-Luxe. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 29.900.\nVenda: US$ 33.000 (teto de venda de Standout; Purple Drank também reportado em ~US$ 33.000).\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Ultra-Luxe · registro US$ 29.900 · venda US$ 33.000"
 },
 {
  "id": "standout-truffade-andrew-node-s-thrax",
  "layer": "standouts",
  "title": "Truffade Andrew Node's Thrax (Thrax dos grafites)",
  "group": "Ultra-Luxe",
  "area": "vice-city",
  "x": 71.96,
  "y": 42.81,
  "exact": true,
  "where": "Recompensa da quest secreta No Flusher: escanear 10 dos 15 grafites de privada azul em Vice Beach com o WAiNK → esconderijo (código 8554013) → mansão de Andrew Node em Starfish Island (Sabal Cir), garagem aberta, sem rastreador (não precisa Key Cloner). É o carro mais rápido do jogo (Speed 9.2 vs. 8.7 do Thrax base)",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Ultra-Luxe. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 70.000 (Thrax base: US$ 100.000).\nVenda: US$ 23.375 ⚠️ alguns scans US$ 21.250.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Ultra-Luxe · registro US$ 70.000 · venda US$ 23.375 ⚠️ alguns scans US$ 21.250"
 },
 {
  "id": "standout-canis-black-moth-kamacho",
  "layer": "standouts",
  "title": "Canis Black Moth Kamacho",
  "group": "All-Terrain",
  "area": "grassrivers",
  "x": 38.04,
  "y": 49.0,
  "exact": true,
  "where": "Garagem sob a casa La Polilla Negra, Watson Bay (item-chave de operação)",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto All-Terrain. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 6.700.\nVenda: ~US$ 16.315.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto All-Terrain · registro US$ 6.700 · venda ~US$ 16.315"
 },
 {
  "id": "standout-bravado-devil-s-rope-gauntlet",
  "layer": "standouts",
  "title": "Bravado Devil's Rope Gauntlet",
  "group": "Ripped & Shredded",
  "area": "ambrosia",
  "x": 59.64,
  "y": 40.62,
  "exact": true,
  "where": "Hog Stars Garage, Ambrosia (skylight do telhado)",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Ripped & Shredded. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 8.500.\nVenda: US$ 21.890.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Ripped & Shredded · registro US$ 8.500 · venda US$ 21.890"
 },
 {
  "id": "standout-pegassi-charred-toros",
  "layer": "standouts",
  "title": "Pegassi Charred Toros",
  "group": "Donks",
  "area": "vice-city",
  "x": 42.44,
  "y": 18.44,
  "exact": true,
  "where": "Quintal da Trap House, La Perle",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Donks. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 8.950.\nVenda: US$ 22.835.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Donks · registro US$ 8.950 · venda US$ 22.835"
 },
 {
  "id": "standout-granforma-tsunami-zorrusso",
  "layer": "standouts",
  "title": "Granforma Tsunami Zorrusso",
  "group": "Street Racer",
  "area": "vice-city",
  "x": 37.31,
  "y": 101.81,
  "approx": true,
  "where": "Mansão Peacock Estates",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Street Racer. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 87.400.\nVenda: US$ 23.375.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Street Racer · registro US$ 87.400 · venda US$ 23.375"
 },
 {
  "id": "standout-maibatsu-97-penumbra-ff",
  "layer": "standouts",
  "title": "Maibatsu '97 Penumbra FF",
  "group": "Fora dos conjuntos ⚠️",
  "area": "vice-city",
  "x": 66.74,
  "y": 26.2,
  "exact": true,
  "where": "Garagem de vila em Vespucci Island (Eclipse verde do Paul Walker)",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — ⚠️ as guias atuais dizem que este carro (homenagem ao Paul Walker) NÃO é Standout e não entra na aba Standout do Progress — fica aqui pelo pin e pela foto. Depois decida: registrar para ficar com ele ou vender.\nRegistro: registra com o Moses, sem Key Cloner.\nVenda: —.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "⚠️ Não é Standout (homenagem) · registra com o Moses, sem Key Cloner",
  "countsForGoal": false
 },
 {
  "id": "standout-grotti-preziosa-cheetah",
  "layer": "standouts",
  "title": "Grotti Preziosa Cheetah",
  "group": "Ultra-Luxe",
  "area": "vice-city",
  "x": 55.77,
  "y": 68.94,
  "verified": true,
  "where": "Subsolo B1 das Pegassi Residences (Ultimate Edition)",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Ultra-Luxe. Depois decida: registrar para ficar com ele ou vender.\nRegistro: —.\nVenda: US$ 15.250.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Ultra-Luxe · registro — · venda US$ 15.250",
  "spoiler": "cap-5"
 },
 {
  "id": "standout-pegassi-raul-s-tempesta",
  "layer": "standouts",
  "title": "Pegassi Raul's Tempesta",
  "group": "Ultra-Luxe",
  "area": "vice-city",
  "x": 22.81,
  "y": 42.55,
  "exact": true,
  "where": "Garagem Domestic Timbers, Balsero — recompensa final da cadeia do Randy",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Ultra-Luxe. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 11.600 ⚠️ (guias divergem: já registrada sem taxa × US$ 11.600 para registrar).\nVenda: —.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Standout · Ultra-Luxe · recompensa do Randy (Delivery Day)",
  "spoiler": "cap-4"
 },
 {
  "id": "standout-karin-bret-s-rebel",
  "layer": "standouts",
  "title": "Karin Bret's Rebel",
  "group": "All-Terrain",
  "where": "Recompensa da questline do Bret Vogel (caça)",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto All-Terrain. Depois decida: registrar para ficar com ele ou vender.\nRegistro: —.\nVenda: —.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Standout · All-Terrain · recompensa dos decks de caça do Bret"
 },
 {
  "id": "standout-hauners-ridgway",
  "layer": "standouts",
  "title": "Hauners Ridgway",
  "group": "Fora dos conjuntos ⚠️",
  "area": "grassrivers",
  "x": 15.26,
  "y": 29.22,
  "approx": true,
  "where": "Bunker IAA, Grassrivers — ⚠️ não registrável, nunca vira carro pessoal",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — ⚠️ não consta nos 281 Standouts catalogados — é candidato a um dos modelos base militares sem nome publicado (ver Álbum WAiNK). Depois decida: registrar para ficar com ele ou vender.\nRegistro: não registrável ⚠️.\nVenda: —.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "⚠️ Fora dos 281 Standouts · candidato a modelo base militar · não registrável",
  "countsForGoal": false
 },
 {
  "id": "standout-pegassi-gold-rope-infernus",
  "layer": "standouts",
  "title": "Pegassi Gold Rope Infernus",
  "group": "Blinged Up",
  "area": "ambrosia",
  "x": 50.6,
  "y": 38.9,
  "verified": true,
  "where": "Ambrosia, Reservoir St (Key Cloner) — o Standout de verdade; o da delegacia de Crosstown é modelo-base, código 5270",
  "detail": "O que fazer: Escaneie o carro com o WAiNK antes de vender ou registrar — o scan conta para a coleção do conjunto Blinged Up. Depois decida: registrar para ficar com ele ou vender.\nRegistro: US$ 34.750.\nVenda: US$ 17.160 ⚠️.\n100%: Não conta para os 200 veículos que o 100% pede (só modelos comuns contam) — é coleção opcional.",
  "meta": "Conjunto Blinged Up · registro US$ 34.750 · venda US$ 17.160 ⚠️"
 },
 {
  "id": "garagem-mitchell-auto-center",
  "layer": "garagens",
  "title": "Mitchell Auto Center",
  "group": "Compráveis (8)",
  "area": "port-gellhorn",
  "x": 42.5,
  "y": 44.9,
  "where": "Historic Route 628, Kelly County (leste de Port Gellhorn)",
  "detail": "O que fazer: Compre pelo app Vice City Real Estate, que abre depois de Daily Driver (capítulo 2).\nPreço: US$ 5.000 — ou US$ 4.000 com BuckMe Gold.\nVagas: 1.\n100%: Não conta direto para o 100%; comprar as 8 garagens dá o troféu Little Boxes.",
  "meta": "US$ 5.000 · Gold US$ 4.000"
 },
 {
  "id": "garagem-persistence-road-garage",
  "layer": "garagens",
  "title": "Persistence Road Garage",
  "group": "Compráveis (8)",
  "area": "vice-city",
  "x": 24.97,
  "y": 0.87,
  "where": "Belville (lado oeste), sul de Leonard County",
  "detail": "O que fazer: Compre pelo app Vice City Real Estate, que abre depois de Daily Driver (capítulo 2).\nPreço: US$ 9.500 — ou US$ 7.600 com BuckMe Gold.\nVagas: 1.\n100%: Não conta direto para o 100%; comprar as 8 garagens dá o troféu Little Boxes.",
  "meta": "US$ 9.500 · Gold US$ 7.600"
 },
 {
  "id": "garagem-7th-avenue-garage",
  "layer": "garagens",
  "title": "7th Avenue Garage",
  "group": "Compráveis (8)",
  "area": "vice-city",
  "x": 30.6,
  "y": 64.22,
  "where": "Salton, Vice City (leste do aeroporto VCIA, junto à rodovia)",
  "detail": "O que fazer: Compre pelo app Vice City Real Estate, que abre depois de Daily Driver (capítulo 2).\nPreço: US$ 15.000 — ou US$ 12.000 com BuckMe Gold.\nVagas: 1.\n100%: Não conta direto para o 100%; comprar as 8 garagens dá o troféu Little Boxes.",
  "meta": "US$ 15.000 · Gold US$ 12.000"
 },
 {
  "id": "garagem-store-n-bolt",
  "layer": "garagens",
  "title": "Store n' Bolt",
  "group": "Compráveis (8)",
  "area": "ambrosia",
  "x": 53.85,
  "y": 33.81,
  "where": "Norte de Ambrosia, Kelly County (perto do monumento, noroeste da Wyatt Motors)",
  "detail": "O que fazer: Compre pelo app Vice City Real Estate, que abre depois de Daily Driver (capítulo 2).\nPreço: US$ 21.000 — ou US$ 16.800 com BuckMe Gold.\nVagas: 1.\n100%: Não conta direto para o 100%; comprar as 8 garagens dá o troféu Little Boxes.",
  "meta": "US$ 21.000 · Gold US$ 16.800"
 },
 {
  "id": "garagem-wyatt-motors",
  "layer": "garagens",
  "title": "Wyatt Motors",
  "group": "Compráveis (8)",
  "area": "ambrosia",
  "x": 63.52,
  "y": 41.9,
  "where": "Allied Crystal, centro de Ambrosia (ao lado do Pay 'n' Spray, Route 35)",
  "detail": "O que fazer: Compre pelo app Vice City Real Estate, que abre depois de Daily Driver (capítulo 2).\nPreço: US$ 27.000 — ou US$ 21.600 com BuckMe Gold.\nVagas: 1.\n100%: Não conta direto para o 100%; comprar as 8 garagens dá o troféu Little Boxes.",
  "meta": "US$ 27.000 · Gold US$ 21.600"
 },
 {
  "id": "garagem-vela-rota-drive-garage",
  "layer": "garagens",
  "title": "Vela Rota Drive Garage",
  "group": "Compráveis (8)",
  "area": "grassrivers",
  "x": -7.88,
  "y": 4.29,
  "where": "Centro de Capri, Mariana County",
  "detail": "O que fazer: Compre pelo app Vice City Real Estate, que abre depois de Daily Driver (capítulo 2).\nPreço: US$ 30.000 — ou US$ 24.000 com BuckMe Gold.\nVagas: 1.\n100%: Não conta direto para o 100%; comprar as 8 garagens dá o troféu Little Boxes.",
  "meta": "US$ 30.000 · Gold US$ 24.000"
 },
 {
  "id": "garagem-bonita-court-garage",
  "layer": "garagens",
  "title": "Bonita Court Garage",
  "group": "Compráveis (8)",
  "area": "vice-city",
  "x": 84.93,
  "y": 11.92,
  "where": "Washington Island, norte de Washington Beach, Vice Beach",
  "detail": "O que fazer: Compre pelo app Vice City Real Estate, que abre depois de Daily Driver (capítulo 2).\nPreço: US$ 42.500 — ou US$ 34.000 com BuckMe Gold.\nVagas: 1.\n100%: Não conta direto para o 100%; comprar as 8 garagens dá o troféu Little Boxes.",
  "meta": "US$ 42.500 · Gold US$ 34.000"
 },
 {
  "id": "garagem-atlantic-court-garage",
  "layer": "garagens",
  "title": "Atlantic Court Garage",
  "group": "Compráveis (8)",
  "area": "vice-city",
  "x": 90.78,
  "y": 31.54,
  "where": "Ocean Beach, Vice Beach (sul do hotel Y)",
  "detail": "O que fazer: Compre pelo app Vice City Real Estate, que abre depois de Daily Driver (capítulo 2).\nPreço: US$ 50.000 — ou US$ 40.000 com BuckMe Gold.\nVagas: 1.\n100%: Não conta direto para o 100%; comprar as 8 garagens dá o troféu Little Boxes.",
  "meta": "US$ 50.000 · Gold US$ 40.000"
 },
 {
  "id": "garagem-port-gellhorn-station-garage",
  "layer": "garagens",
  "title": "Port Gellhorn Station Garage",
  "group": "Grátis de história",
  "area": "port-gellhorn",
  "x": 38.19,
  "y": 50.71,
  "where": "Port Gellhorn, Kelly County (norte da oficina do Moses)",
  "detail": "O que fazer: Você ganha esta garagem na história: Capítulo 2, Daily Driver (o Moses entrega).\nVagas: 1.\n100%: Não conta para o 100% — é vaga extra para os seus carros.",
  "meta": "1 vaga · grátis"
 },
 {
  "id": "garagem-thompson-court-garage",
  "layer": "garagens",
  "title": "Thompson Court Garage",
  "group": "Grátis de história",
  "area": "vice-city",
  "x": 87.62,
  "y": 42.53,
  "where": "Ocean Beach, Vice Beach",
  "detail": "O que fazer: Você ganha esta garagem na história: Capítulo 4, Company Cars.\nVagas: 2.\n100%: Não conta para o 100% — é vaga extra para os seus carros.",
  "meta": "2 vagas · grátis",
  "spoiler": "cap-4"
 },
 {
  "id": "garagem-ne-15th-street-garage",
  "layer": "garagens",
  "title": "NE 15th Street Garage",
  "group": "Grátis de história",
  "area": "vice-city",
  "x": 49.9,
  "y": 13.3,
  "where": "Stockyard, Vice City",
  "detail": "O que fazer: Você ganha esta garagem na história: Capítulo 5, Operation Savage Glory.\nVagas: 2.\n100%: Não conta para o 100% — é vaga extra para os seus carros.",
  "meta": "2 vagas · grátis",
  "spoiler": "cap-5"
 },
 {
  "id": "garagem-pegassi-residences-garage",
  "layer": "garagens",
  "title": "Pegassi Residences Garage",
  "group": "Grátis de história",
  "area": "vice-city",
  "x": 56.74,
  "y": 70,
  "where": "Tequesta Retreat, Vice City",
  "detail": "O que fazer: Você ganha esta garagem na história: Capítulo 5, Operation Savage Glory (a maior do jogo; Sky Garage do Giorgio + heliponto).\nVagas: 3.\n100%: Não conta para o 100% — é vaga extra para os seus carros.",
  "meta": "3 vagas · grátis",
  "spoiler": "cap-5"
 },
 {
  "id": "garagem-del-rio-boulevard-garage-missable-cap-3",
  "layer": "garagens",
  "title": "Del Rio Boulevard Garage (perdível no capítulo 3)",
  "group": "Secretas/bônus",
  "area": "vice-city",
  "x": 40.5,
  "y": 18.2,
  "where": "La Perle, atrás do Auntie's Place, Del Rio Blvd (em frente à Twa Ponya Tattoo)",
  "detail": "O que fazer: Laptop da Vanessa no apê Bayside 201: senha MuffinsQueen15 → conversa \"Unknown\" → código 92665. Carro dentro: Vanessa's Growler (pré-registrado).\nVagas: 1.\nPrazo: Perdível no capítulo 3: resolva o laptop da Vanessa enquanto morar no apartamento de Bayside; ao sair dele no capítulo 4, perde.\n100%: Não conta para o 100% — é vaga extra para os seus carros.",
  "meta": "Grátis · 1 vaga"
 },
 {
  "id": "garagem-southside-storage-missable-cap-3",
  "layer": "garagens",
  "title": "Southside Storage (perdível no capítulo 3)",
  "group": "Secretas/bônus",
  "area": "vice-city",
  "x": 27.7,
  "y": 48.7,
  "where": "Ponta sul de Salton, norte da Slator Towing Inc",
  "detail": "O que fazer: Abrir o post @1010 no Snapmatic cedo no capítulo 3 + fotografar os 5 murais → código 1010. Carro dentro: 1010 Cheetah (registrar à parte).\nVagas: 1.\nPrazo: Perdível no capítulo 3: leia o post do @1010 no Snapmatic cedo e fotografe os 5 murais antes que o post suma.\n100%: Não conta para o 100% — é vaga extra para os seus carros.",
  "meta": "Grátis · 1 vaga"
 },
 {
  "id": "garagem-domestic-timbers",
  "layer": "garagens",
  "title": "Domestic Timbers",
  "group": "Secretas/bônus",
  "area": "vice-city",
  "x": 22.91,
  "y": 42.55,
  "where": "Balsero (perto da Leonida Auto World do Randy)",
  "detail": "O que fazer: Concluir a Wish List do Randy até Delivery Day. Carro dentro: Raul's Tempesta.\nVagas: 1.\n100%: Não conta para o 100% — é vaga extra para os seus carros.",
  "meta": "Grátis · 1 vaga"
 },
 {
  "id": "garagem-mcclane-garage",
  "layer": "garagens",
  "title": "McClane Garage",
  "group": "Secretas/bônus",
  "area": "grassrivers",
  "x": 83.69,
  "y": 56.45,
  "where": "East Hamlet, ao lado da Big Shots",
  "detail": "O que fazer: Após o fim da história: voltar à garagem do Brian (onde o Phoenix foi estacionado em Unwanted Attention) e interagir com a porta. Carro dentro: Ganado '70 do Jason (mods do capítulo 1 mantidos) + pistola 1922 do Brian.\nVagas: 1.\n100%: Não conta para o 100% — é vaga extra para os seus carros.",
  "meta": "Grátis · 1 vaga"
 },
 {
  "id": "garagem-scuttlebutt-drive-garage",
  "layer": "garagens",
  "title": "Scuttlebutt Drive Garage",
  "group": "Secretas/bônus",
  "area": "key-lento",
  "x": 72.44,
  "y": 56.16,
  "where": "Scuttlebutt Drive, Key Lento",
  "detail": "O que fazer: Desafios de pesca do Cal ⚠️ guias divergem: logo após Catch a Bigger Fish ou só após o último desafio. Carro dentro: Imponte Phoenix (Blazin' Phoenix).\nVagas: 1.\n100%: Não conta para o 100% — é vaga extra para os seus carros.",
  "meta": "Grátis · 1 vaga"
 },
 {
  "id": "garagem-diablo-roofing",
  "layer": "garagens",
  "title": "Diablo Roofing",
  "group": "Secretas/bônus",
  "area": "vice-city",
  "x": 31.38,
  "y": 58.14,
  "where": "Salton, Vice City",
  "detail": "O que fazer: Escanear as 112 artes de rua do Ahol (Geographies of Trash) com o WAiNK. Carro dentro: Dinka Ahol Blista.\nVagas: 1.\n100%: Não conta para o 100% — é vaga extra para os seus carros.",
  "meta": "Grátis · 1 vaga"
 },
 {
  "id": "garagem-paradise-garage-ultimate-edition",
  "layer": "garagens",
  "title": "Paradise Garage (Ultimate Edition)",
  "group": "Secretas/bônus",
  "area": "grassrivers",
  "x": 50.2,
  "y": 50,
  "where": "Watson Bay, Grassrivers",
  "detail": "O que fazer: Edição Ultimate, após Thrillbillies (capítulo 2). Carro dentro: '67 Vapid Dominator Buggy; tem weapon locker + drop de itens roubados.\nVagas: 1.\n100%: Não conta para o 100% — é vaga extra para os seus carros.",
  "meta": "Grátis · 1 vaga"
 },
 {
  "id": "garagem-shore-court-garage-vintage-vice-city-pack",
  "layer": "garagens",
  "title": "Shore Court Garage (Vintage Vice City Pack)",
  "group": "Secretas/bônus",
  "area": "vice-city",
  "x": 95.8,
  "y": 43.3,
  "where": "Shore Drive, Ocean Beach",
  "detail": "O que fazer: Pacote de pré-venda, a partir do capítulo 3. Carro dentro: '55 Vapid Stanier; weapon locker + drop.\nVagas: 1.\n100%: Não conta para o 100% — é vaga extra para os seus carros.",
  "meta": "Grátis · 1 vaga"
 },
 {
  "id": "garagem-crosstown-garage-gta",
  "layer": "garagens",
  "title": "Crosstown Garage (GTA+)",
  "group": "Secretas/bônus",
  "area": "vice-city",
  "x": 46.4,
  "y": 31.2,
  "where": "Crosstown, Vice City",
  "detail": "O que fazer: Assinatura GTA+, a partir do capítulo 3. Carro dentro: Venturas BLVD Elegy '90; weapon locker + drop.\nVagas: 1.\n100%: Não conta para o 100% — é vaga extra para os seus carros.",
  "meta": "Grátis · 1 vaga"
 },
 {
  "id": "safehouse-casa-do-jason-casa-sobre-palafitas-do-brian",
  "layer": "garagens",
  "title": "Casa do Jason (casa sobre palafitas do Brian)",
  "group": "Casas da história (5)",
  "area": "key-lento",
  "x": 66.8,
  "y": 64.8,
  "where": "Key Lento, Leonida Keys",
  "detail": "O que fazer: Você mora aqui nesta parte da história: Desde o início (capítulo 1, Gone Fishing); Jason mora de graça em troca de ajudar o Brian. Perdida no fim do capítulo 1 (Home Sweet Home — a casa pega fogo). Casas da história não são compráveis — vêm com as missões.\n100%: Não conta para o 100%.",
  "meta": "Casa da história · grátis"
 },
 {
  "id": "safehouse-starlet-motel",
  "layer": "garagens",
  "title": "Starlet Motel",
  "group": "Casas da história (5)",
  "area": "port-gellhorn",
  "x": 62,
  "y": 53.5,
  "where": "Port Gellhorn, Kelly County",
  "detail": "O que fazer: Você mora aqui nesta parte da história: Início do capítulo 2 (após Discharge Time); ⚠️ guias citam Overnight Charges/Just Moved In como marcos. Perdida em Checking Out. Casas da história não são compráveis — vêm com as missões.\n100%: Não conta para o 100%.",
  "meta": "Casa da história · grátis"
 },
 {
  "id": "safehouse-bayside-apartments-unidade-201",
  "layer": "garagens",
  "title": "Bayside Apartments, unidade 201",
  "group": "Casas da história (5)",
  "area": "vice-city",
  "x": 49.4,
  "y": 24,
  "where": "Catalan Boulevard, Bayside, Vice City",
  "detail": "O que fazer: Você mora aqui nesta parte da história: capítulo 3, Welcome to Vice City (emprestado pelo Boobie). É onde fica o laptop da Vanessa (garagem Del Rio) — resolver antes do capítulo 4. Casas da história não são compráveis — vêm com as missões.\n100%: Não conta para o 100%.",
  "meta": "Casa da história · grátis",
  "spoiler": "cap-4"
 },
 {
  "id": "safehouse-the-y-hotel-suite-701",
  "layer": "garagens",
  "title": "The Y Hotel, Suite 701",
  "group": "Casas da história (5)",
  "area": "vice-city",
  "x": 97,
  "y": 43.3,
  "where": "Ocean Beach, Vice Beach",
  "detail": "O que fazer: Você mora aqui nesta parte da história: capítulo 4 ⚠️ missão de desbloqueio diverge entre guias (Ocean Beach vs. outra). Casas da história não são compráveis — vêm com as missões.\n100%: Não conta para o 100%.",
  "meta": "Casa da história · grátis",
  "spoiler": "cap-4"
 },
 {
  "id": "safehouse-pegassi-residences-cobertura-do-giorgio",
  "layer": "garagens",
  "title": "Pegassi Residences (cobertura do Giorgio)",
  "group": "Casas da história (5)",
  "area": "vice-city",
  "x": 42.1,
  "y": 72.2,
  "where": "Tequesta Retreat, Vice City",
  "detail": "O que fazer: Você mora aqui nesta parte da história: capítulo 5, Operation Savage Glory. ⚠️ Guias antigos listam só 4 safehouses (param no Y Hotel). Casas da história não são compráveis — vêm com as missões.\n100%: Não conta para o 100%.",
  "meta": "Casa da história · grátis",
  "spoiler": "cap-5"
 },
 {
  "id": "loja-chucks",
  "layer": "lojas-armas",
  "title": "Chuck's Tackle & Shot",
  "group": "Lojas e estandes",
  "area": "key-lento",
  "x": 69.5,
  "y": 59.5,
  "where": "Cidade de Key Lento (pin na área da faixa urbana; endereço exato não publicado)",
  "detail": "O que fazer: Compre na vitrine — Mahi Nipper .38 (US$ 1.160).\nOnde: Cidade de Key Lento (pin na área da faixa urbana; endereço exato não publicado).\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\nTambém vende a Duke 556 padrão (US$ 1.450), iscas e o Reel Neck Gaiter (~US$ 35).\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-phils",
  "layer": "lojas-armas",
  "title": "Phil's Ammu-Nation",
  "group": "Lojas e estandes",
  "area": "vice-city",
  "x": 23.41,
  "y": 97.78,
  "where": "Bluegrass, norte de Key Lento (a leste dos gazebos brancos)",
  "detail": "O que fazer: Compre na vitrine — Honky Tonk Mustang .357 (US$ 3.780) · Star Spangled 556 (US$ 3.050).\nOnde: Bluegrass, norte de Key Lento (a leste dos gazebos brancos).\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-big-shots",
  "layer": "lojas-armas",
  "title": "Big Shots",
  "group": "Lojas e estandes",
  "area": "grassrivers",
  "x": 72.0,
  "y": 52.8,
  "where": "East Hamlet, junto à I-97 (outdoor atrás da loja)",
  "detail": "O que fazer: Compre na vitrine — Sand Storm ES9 (US$ 1.470) · The Silver 1922 (US$ 2.210).\nOnde: East Hamlet, junto à I-97 (outdoor atrás da loja).\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-biffs",
  "layer": "lojas-armas",
  "title": "Biff's Gun Supply",
  "group": "Lojas e estandes",
  "area": "ambrosia",
  "x": 38.54,
  "y": 32.61,
  "where": "Ambrosia, ao norte do prédio em arco dos Final Chapter",
  "detail": "O que fazer: Compre na vitrine — Jack Sheepe H&L .38 (US$ 2.260).\nOnde: Ambrosia, ao norte do prédio em arco dos Final Chapter.\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\n⚠️ Um guia situa a venda do Jack Sheepe em Millport durante Bad Driver!; os flamingos de Ambrosia referenciam o Biff's aqui.\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-vice-city-firearms",
  "layer": "lojas-armas",
  "title": "Vice City Firearms",
  "group": "Lojas e estandes",
  "area": "vice-city",
  "x": 31.32,
  "y": 62.34,
  "where": "Salton, Vice City — a oeste do prédio angular à beira do rio",
  "detail": "O que fazer: Compre na vitrine — Neon Sunset Type 9 (US$ 2.310).\nOnde: Salton, Vice City — a oeste do prédio angular à beira do rio.\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-zenons",
  "layer": "lojas-armas",
  "title": "Zenon's Pawn Shop",
  "group": "Lojas e estandes",
  "area": "vice-city",
  "x": 35.88,
  "y": 25.78,
  "where": "La Perle, Vice City — ao sul da casa verde e branca da NW 11th Pl",
  "detail": "O que fazer: Compre na vitrine — Backdoor Hobo (US$ 2.502).\nOnde: La Perle, Vice City — ao sul da casa verde e branca da NW 11th Pl.\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-guns-aplenty",
  "layer": "lojas-armas",
  "title": "Guns Aplenty!",
  "group": "Lojas e estandes",
  "area": "grassrivers",
  "x": 28.5,
  "y": 52.5,
  "where": "South Watson Bay, perto do Randy's Big Gas Mart da Seabell Ave",
  "detail": "O que fazer: Compre na vitrine — Fincredible Laird 350 (US$ 2.000).\nOnde: South Watson Bay, perto do Randy's Big Gas Mart da Seabell Ave.\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-rusty-willis",
  "layer": "lojas-armas",
  "title": "Rusty Willis Jr. Hunting Supplies",
  "group": "Lojas e estandes",
  "area": "kalaga",
  "x": 59.26,
  "y": 31.51,
  "where": "Mount Kalaga, ao sul da torre de vigia da Forest Mill Rd",
  "detail": "O que fazer: Compre na vitrine — Firebreak SM-69 (US$ 3.890).\nOnde: Mount Kalaga, ao sul da torre de vigia da Forest Mill Rd.\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\n⚠️ Outra referência situa a loja entre o quadro de avisos do noroeste do Kalaga Reservoir e a Redshaw's — endereço exato divergente.\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-black-eagle",
  "layer": "lojas-armas",
  "title": "Black Eagle",
  "group": "Lojas e estandes",
  "area": "vice-city",
  "x": 8.79,
  "y": 24.87,
  "where": "Armazém Black Eagle, Balsero",
  "detail": "O que fazer: Compre na vitrine — Nite Raptor K17 (US$ 2.050) · Nitepower AZ1200 (US$ 4.830).\nOnde: Armazém Black Eagle, Balsero.\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\nNo mesmo armazém: Black Eagle Import Kalinga .50 (cofre do escritório) e Black Eagle Import M306 TMR (caixa gradeada).\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-griffin",
  "layer": "lojas-armas",
  "title": "Griffin Shooting Range",
  "group": "Lojas e estandes",
  "area": "vice-city",
  "x": 13.58,
  "y": 27.26,
  "where": "Balsero, noroeste de Vice City",
  "detail": "O que fazer: Compre na vitrine — Pocketblast DSG (vitrine do estande).\nOnde: Balsero, noroeste de Vice City.\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\nOuro em todos os desafios do Griffin libera a Pocketblast; os 42 ouros dos dois estandes liberam a Hillinger M306 TMR padrão.\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-rodgers",
  "layer": "lojas-armas",
  "title": "Rodgers Ranch & Shooting Range",
  "group": "Lojas e estandes",
  "area": "port-gellhorn",
  "x": 50.6,
  "y": 36.59,
  "where": "Nordeste de Port Gellhorn, Kelly County",
  "detail": "O que fazer: Compre na vitrine — Nightmare KZ-59 (US$ 2.630 ⚠️ preço de fonte única), após ouro em todos os desafios do estande.\nOnde: Nordeste de Port Gellhorn, Kelly County.\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-tequesta",
  "layer": "lojas-armas",
  "title": "Tequesta Guns & Ammo",
  "group": "Lojas e estandes",
  "area": "vice-city",
  "x": 36.5,
  "y": 71.5,
  "where": "Tequesta, Vice City (pin na área do bairro; endereço exato não publicado)",
  "detail": "O que fazer: Compre na vitrine — Moneymaker W-10 (US$ 1.730 ⚠️ outro guia: US$ 1.557).\nOnde: Tequesta, Vice City (pin na área do bairro; endereço exato não publicado).\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-martez",
  "layer": "lojas-armas",
  "title": "Martez Empeños",
  "group": "Lojas e estandes",
  "area": "vice-city",
  "x": 34.12,
  "y": 48.46,
  "where": "Little Cuba, Vice City",
  "detail": "O que fazer: Compre na vitrine — Little Cuba Hind (US$ 3.570).\nOnde: Little Cuba, Vice City.\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-gellhorn-outfitters",
  "layer": "lojas-armas",
  "title": "Gellhorn Outfitters",
  "group": "Lojas e estandes",
  "area": "port-gellhorn",
  "x": 35.98,
  "y": 44.73,
  "where": "Cidade de Port Gellhorn, à beira da lagoa ao sul da ponte",
  "detail": "O que fazer: Compre na vitrine — Darknite Drifter (US$ 2.420).\nOnde: Cidade de Port Gellhorn, à beira da lagoa ao sul da ponte.\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 },
 {
  "id": "loja-woodhatch",
  "layer": "lojas-armas",
  "title": "Woodhatch",
  "group": "Lojas e estandes",
  "area": "grassrivers",
  "x": -6.35,
  "y": 6,
  "where": "Capri, perto da Halloween House (Fortuna St × Viola St)",
  "detail": "O que fazer: Compre na vitrine — Woodhatch Longshot (US$ 2.990).\nOnde: Capri, perto da Halloween House (Fortuna St × Viola St).\nArmas padrão: estoque varia por loja e por tipo (Standard, Expanded e Hunting); parte abre conforme você compra mais armas. Os guias não detalham o estoque padrão de cada loja, então confira na prateleira — só segurar a arma já registra para as 50 de 66.\n100%: A loja não conta; as armas padrão contam para as 50 de 66 e as únicas de vitrine são coleção opcional.",
  "meta": "Loja de armas · estoque padrão varia",
  "countsForGoal": false,
  "pinKind": "zona"
 }
];
