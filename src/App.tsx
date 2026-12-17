import { MOBILE_DESTINATIONS, MOBILE_MAP_PRESETS, activeMapPreset, mobileDestinationFor } from "./mobile-navigation";
import { MISSING_PHOTOS_ID, FIRST_PHOTO_INDEX, PHOTO_STOPS } from "./missing-photos";
import { createContext, useContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PhotoFocus } from "./PhotoFocus";
import { BLACK_PANTHER_ID, pinSearchIntent, nextPhotoClue } from "./pin-navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
ArrowLeft,
BookOpen,
Car,
Check,
ChevronDown,
ChevronLeft,
ChevronRight,
ChevronUp,
CircleHelp,
Crosshair,
Dumbbell,
Ellipsis,
EyeOff,
Flag,
Heart,
Home,
Layers,
KeyRound,
Landmark,
Link2,
LocateFixed,
Lock,
Map as MapIcon,
MapPin,
Maximize,
Minus,
Moon,
PawPrint,
PiggyBank,
Play,
Plus,
Route,
Search,
Shirt,
TriangleAlert,
Trophy,
Users,
Wallet,
X,
Undo2,
} from "lucide-react";
import { api } from "./api";
import keyLentoMapImg from "./assets/key-lento-map.webp";
import portGellhornMapImg from "./assets/port-gellhorn-map.webp";
import viceCityMapImg from "./assets/vice-city-map.webp";
import grassriversMapImg from "./assets/grassrivers-map.webp";
import ambrosiaMapImg from "./assets/ambrosia-map.webp";
import kalagaMapImg from "./assets/kalaga-map.webp";
import { MAP_TILES } from "./tiles";
import { SAT_TILES } from "./sat-tiles";
import { EXT_CROPS } from "./ext-tiles";
import { PLACE_LABELS } from "./places";
import {
AREAS,
ITEMS,
MAP_AREAS,
STATUS_LABEL,
type Category,
type Item,
type MapArea,
type Status,
} from "./data";
import { CHAPTERS, COLLECTIBLES, COMPLETION, ENDINGS, MONEY } from "./guide";
import { CATALOG_ITEMS, type CatalogItem, type CatalogLayer } from "./catalog";
import { EXPANSION_ITEMS } from "./expansion";
import { CAR_ITEMS } from "./cars";

// Catálogo completo: expansão 1 (catalog.ts) + expansão 2
// (expansion.ts) + carros raros (cars.ts). Busca global, camada Tudo
// do mapa, contadores e fichas cruzadas leem daqui.
const ALL_CATALOG_ITEMS: CatalogItem[] = [
  ...CATALOG_ITEMS,
  ...EXPANSION_ITEMS,
  ...CAR_ITEMS,
];
import {
COLLECTIBLE_ITEMS,
type Collectible,
type CollectibleType,
} from "./collectibles";
import {
GENERIC_PHOTOS,
ITEM_PHOTOS,
type ItemPhoto,
} from "./photos";
import {
TypeIcon,
iconForCategory,
iconForCollectible,
iconForLayer,
type TypeIconKind,
} from "./icons";
import {
ITEM_LOCATIONS,
catalogStartIndex,
locationCount,
placeLetter,
placeProgressId,
placeStillNeeded,
placesComplete,
type ItemLocation,
} from "./locations";


type Tab = "geral" | "capitulos" | "mapa" | "colecionaveis" | "operacoes" | "armas" | "garagem" | "carros" | "dinheiro" | "atividades" | "animais" | "eventos" | "personagem" | "trofeus" | "cem" | "final";
type ItemState = "pendente" | "feito" | "perdi";
type StateFilter = "todos" | ItemState | Status;

const STATUS_COLOR: Record<Status, string> = {
  disponivel: "var(--accent)",
  "talvez-perdido": "var(--coral)",
  "capitulo-3": "var(--amber)",
};

function statusChipStyle(status: Status): React.CSSProperties {
  return { color: STATUS_COLOR[status], borderColor: STATUS_COLOR[status] };
}

function CategoryIcon({ category }: { category: Category }) {
  return (
    <TypeIcon
      kind={iconForCategory(category)}
      className="h-4 w-4 shrink-0"
      style={{ color: "var(--accent)" }}
    />
  );
}

const MAP_IMAGE: Record<MapArea, string> = {
  "key-lento": keyLentoMapImg,
  "port-gellhorn": portGellhornMapImg,
  "vice-city": viceCityMapImg,
  grassrivers: grassriversMapImg,
  ambrosia: ambrosiaMapImg,
  kalaga: kalagaMapImg,
};

// Mapas em alta resolução (3600px) costurados dos tiles GTADB; cada região
// tem recorte próprio em coordenadas do jogo, então proporção e largura em
// metros variam. Pins fora do recorte ganham seta de borda no GameMap.
const MAP_RATIO: Record<MapArea, number> = {
  "key-lento": 4900 / 7900,
  "port-gellhorn": 6300 / 5300,
  "vice-city": 5260 / 5370,
  grassrivers: 6600 / 4900,
  ambrosia: 2260 / 2470,
  kalaga: 4608 / 10496,
};
const MAP_WIDTH_M: Record<MapArea, number> = {
  "key-lento": 7900,
  "port-gellhorn": 5300,
  "vice-city": 5370,
  grassrivers: 4900,
  ambrosia: 2470,
  kalaga: 5248,
};

// Canto superior esquerdo de cada recorte em coordenadas do jogo
// (gx da borda oeste, gy da borda norte). Os recortes se sobrepõem:
// com a origem de todos, o GameMap desenha os recortes vizinhos além
// da borda da região atual — pan/foco perto da borda continua o mapa
// de verdade em vez de cair num azul sólido (ex.: Reator 2 do Portal,
// em x=99% de Grassrivers, com Key Lento cobrindo o lado leste).
const MAP_CROP: Record<MapArea, { gx: number; gyTop: number }> = {
  "key-lento": { gx: -8050, gyTop: -2950 },
  "port-gellhorn": { gx: -8650, gyTop: 6850 },
  "vice-city": { gx: -3050, gyTop: 2680 },
  grassrivers: { gx: -6450, gyTop: 300 },
  ambrosia: { gx: -4250, gyTop: 4980 },
  kalaga: { gx: -6272, gyTop: 7680 },
};

const INITIAL_REGION: Record<MapArea, { x1: number; x2: number; y1: number; y2: number }> = {
  "key-lento": { x1: 54, x2: 95, y1: 12, y2: 88 },
  "port-gellhorn": { x1: 14, x2: 72, y1: 20, y2: 82 },
  "vice-city": { x1: 4, x2: 99, y1: 6, y2: 88 },
  grassrivers: { x1: 13, x2: 87, y1: 14, y2: 83 },
  ambrosia: { x1: 18, x2: 79, y1: 12, y2: 74 },
  kalaga: { x1: 0, x2: 97, y1: 2, y2: 98 },
};

// Itens com mais de um lugar (sub-pins 4a/4b/4c…) vivem em
// locations.ts: cada lugar tem pin, nome, tarefa e check próprios.

interface PinEntry {
  key: string;
  id: string;
  x: number;
  y: number;
  label: string;
  title: string;
  place: string;
  color: string;
  state: ItemState;
  arrow?: string;
  // Pin de zona (habitat de animal): a fonte dá a área, não um ponto —
  // o foco abre mais afastado para não fingir precisão.
  zone?: boolean;
  // Sub-pin de item multi-lugar: posição global do lugar no item
  // (0-based) e total de lugares. O selo mostra número+letra.
  subIndex?: number;
  subCount?: number;
  placeName?: string;
  // Lugar com referência de área/prédio vizinho, sem ponto exato
  // publicado: selo tracejado de aproximado.
  approx?: boolean;
  // Grupo da camada "Tudo" (segredos, colecionáveis, operações…): a cor
  // do pin é a do grupo e o cluster de um grupo só herda essa cor;
  // cluster misto fica neutro. Sem grupo, comportamento de sempre.
  group?: string;
  // Ícone próprio do tipo (carta, flamingo, operação…): aparece no
  // selo em zoom médio/foco e no cluster homogêneo. O número continua
  // como selo pequeno ao lado — é a referência da lista da camada.
  icon?: TypeIconKind;
}
interface View {
  s: number;
  ox: number;
  oy: number;
}
// Zoom máximo: ~90 m de largura de tela — casa de ~12 m vira ~45px e dá
// para identificar telhado/lote. A fonte nativa tem 2 px/m, então nesse
// teto o upscale fica em ~2x (sem borrão além disso).
function maxScale(area: MapArea) {
  return MAP_WIDTH_M[area] / 90;
}

function minScale(size: { w: number; h: number }, ratio: number) {
  return Math.min(1, size.h / (size.w * ratio));
}
function clampView(
  v: View,
  size: { w: number; h: number },
  area: MapArea,
  focusPoint?: { x: number; y: number },
): View {
  const ratio = MAP_RATIO[area];
  const s = Math.min(maxScale(area), Math.max(minScale(size, ratio), v.s));
  const planeW = size.w * s;
  const planeH = planeW * ratio;
  // Margem de meia tela em cada eixo: qualquer ponto do recorte —
  // inclusive pin colado na borda (Reator 2 em x=99%) — pode ir ao
  // centro da vista, em qualquer zoom. O pan para aí: a borda do
  // recorte nunca passa do centro, e o que aparece além dela é o
  // recorte vizinho desenhado por baixo (ou o oceano, na borda do
  // mundo). A margem antiga de 90px impedia centralizar pin de borda
  // e deixava uma faixa azul sólida de 90px na lateral.
  // Pin em foco FORA do recorte (Farol St. Lucia, Sharktooth, Belville:
  // nenhum recorte cobre o lugar): a margem expande até o ponto real
  // poder ir ao centro da área visível — antes o foco centrava o selo
  // prensado na borda, a quilômetros do lugar de verdade.
  const clampAxis = (o: number, plane: number, box: number, pct?: number) => {
    let lo = box - plane - box / 2;
    let hi = box / 2;
    if (pct != null && (pct < 0 || pct > 100)) {
      const c = (pct / 100) * plane;
      lo = Math.min(lo, -c);
      hi = Math.max(hi, box - c);
    }
    return Math.min(hi, Math.max(lo, o));
  };
  return {
    s,
    ox: clampAxis(v.ox, planeW, size.w, focusPoint?.x),
    oy: clampAxis(v.oy, planeH, size.h, focusPoint?.y),
  };
}

// Distância (m) do ponto até a borda do recorte; 0 se dentro.
function offCropDistM(area: MapArea, x: number, y: number): number {
  const dx = Math.max(0, -x, x - 100) / 100 * MAP_WIDTH_M[area];
  const dy = Math.max(0, -y, y - 100) / 100 * MAP_WIDTH_M[area] * MAP_RATIO[area];
  return Math.hypot(dx, dy);
}

// Ponto fora do recorte mas dentro de uma extensão de cobertura
// (farol St. Lucia, Sharktooth, Belville): tem imagem de verdade ao
// redor, então o foco usa o zoom normal e não mostra selo de borda.
function coveredByExt(area: MapArea, x: number, y: number): boolean {
  const gx = MAP_CROP[area].gx + (x / 100) * MAP_WIDTH_M[area];
  const gy =
    MAP_CROP[area].gyTop - (y / 100) * MAP_WIDTH_M[area] * MAP_RATIO[area];
  return EXT_CROPS.some(
    (e) => gx >= e.gx && gx <= e.gx + e.wM && gy <= e.gyTop && gy >= e.gyTop - e.hM,
  );
}
interface MapInsets {
  top: number;
  bottom: number;
  right: number;
}

function regionView(
  region: { x1: number; x2: number; y1: number; y2: number },
  size: { w: number; h: number },
  area: MapArea,
  insets: MapInsets = { top: 0, bottom: 0, right: 0 },
): View {
  const ratio = MAP_RATIO[area];
  const visibleW = Math.max(240, size.w - insets.right);
  const visibleH = Math.max(240, size.h - insets.top - insets.bottom);
  const s = Math.min(
    (100 / (region.x2 - region.x1)) * (visibleW / size.w),
    visibleH / (size.w * ratio * ((region.y2 - region.y1) / 100)),
  );
  const planeW = size.w * s;
  const planeH = planeW * ratio;
  return clampView(
    {
      s,
      ox: visibleW / 2 - (planeW * ((region.x1 + region.x2) / 2)) / 100,
      oy:
        insets.top +
        visibleH / 2 -
        (planeH * ((region.y1 + region.y2) / 2)) / 100,
    },
    size,
    area,
  );
}

// Enquadramento completo do recorte ("Mostrar todos"): cabe a região
// inteira na área visível entre controles e sheet, incluindo pins na
// borda leste (Ocean Beach).
function fitView(
  size: { w: number; h: number },
  area: MapArea,
  insets?: MapInsets,
): View {
  return regionView({ x1: 0, x2: 100, y1: 0, y2: 100 }, size, area, insets);
}

// Zoom do modo foco: abre mostrando ~200 m ao redor do pin — casas
// individuais (telhado, lote, entrada) já identificáveis, com contexto
// da rua. Pinça/botões aproximam mais, até ~90 m de largura.
function focusScale(area: MapArea, zone = false) {
  return MAP_WIDTH_M[area] / (zone ? 420 : 200);
}

// Pin fora do recorte da região: o selo fica preso na borda com seta
// apontando para onde o local continua.
function offCropArrow(x: number, y: number): string | undefined {
  const outX = x < 0 ? -1 : x > 100 ? 1 : 0;
  const outY = y < 0 ? -1 : y > 100 ? 1 : 0;
  if (!outX && !outY) return undefined;
  const arrows: Record<string, string> = {
    "-1,-1": "↖", "0,-1": "↑", "1,-1": "↗",
    "-1,0": "←", "1,0": "→",
    "-1,1": "↙", "0,1": "↓", "1,1": "↘",
  };
  return arrows[`${outX},${outY}`];
}

function edgeClamp(entry: PinEntry): PinEntry {
  const arrow = offCropArrow(entry.x, entry.y);
  if (!arrow) return entry;
  return {
    ...entry,
    x: Math.min(98.5, Math.max(1.5, entry.x)),
    y: Math.min(98.5, Math.max(1.5, entry.y)),
    arrow: entry.arrow ?? arrow,
  };
}

// Contexto do lugar para o painel do foco: região + bairro/cidade mais
// próximo + marco próximo ("Vice City · Southside · perto de Mami's
// Grocery Market"), a partir dos nomes de lugares (places.ts). Sem
// bairro a até 2,5 km ou marco a até 700 m, a parte some — nunca
// inventa proximidade.
function placeContext(
  area: MapArea,
  x: number,
  y: number,
  excludeName?: string,
): string {
  const distM = (lx: number, ly: number) =>
    Math.hypot(
      ((x - lx) / 100) * MAP_WIDTH_M[area],
      ((y - ly) / 100) * MAP_WIDTH_M[area] * MAP_RATIO[area],
    );
  const labels = PLACE_LABELS[area];
  const nearest = (tiers: number[], maxM: number) => {
    let best: { name: string; d: number } | null = null;
    for (const l of labels) {
      if (!tiers.includes(l.tier)) continue;
      if (excludeName && l.name === excludeName) continue;
      const d = distM(l.x, l.y);
      if (d <= maxM && (!best || d < best.d)) best = { name: l.name, d };
    }
    return best;
  };
  const parts = [AREAS[area].label];
  const bairro = nearest([1], 2500);
  if (bairro && bairro.name !== AREAS[area].label) parts.push(bairro.name);
  const marco = nearest([2, 3], 700);
  if (marco && marco.name !== bairro?.name)
    parts.push(`perto de ${marco.name}`);
  return parts.join(" · ");
}

// Cache global das imagens do mapa (base + fatias nativas). O mapa é
// desenhado num canvas do tamanho da tela — nunca como <img> gigante do
// tamanho do plano: no iPhone, uma camada de ~1800px CSS (×3 no retina)
// quase toda fora da tela era rasterizada só em parte pelo Safari, e o
// resto da vista mostrava a imagem-base borrada por baixo, com uma
// emenda vertical no meio do modo foco.
interface CachedMapImage {
  img: HTMLImageElement;
  state: "loading" | "loaded" | "error";
  listeners: Set<() => void>;
  retries: number;
}
const MAP_IMAGE_CACHE = new Map<string, CachedMapImage>();
function cachedMapImage(url: string): CachedMapImage {
  const existing = MAP_IMAGE_CACHE.get(url);
  if (existing) return existing;
  const img = new Image();
  const entry: CachedMapImage = { img, state: "loading", listeners: new Set(), retries: 0 };
  MAP_IMAGE_CACHE.set(url, entry);
  img.decoding = "async";
  img.onload = () => {
    entry.state = "loaded";
    entry.listeners.forEach((fn) => fn());
  };
  img.onerror = () => {
    // Fatia que falhou ganha nova tentativa automática (até 3, com
    // espera crescente) em vez de deixar buraco borrado na vista.
    if (entry.retries < 3) {
      entry.retries += 1;
      entry.state = "loading";
      const attempt = entry.retries;
      setTimeout(() => {
        img.src = `${url}${url.includes("?") ? "&" : "?"}retry=${attempt}`;
      }, 400 * attempt);
      return;
    }
    entry.state = "error";
    entry.listeners.forEach((fn) => fn());
  };
  img.src = url;
  if (img.complete && img.naturalWidth > 0) entry.state = "loaded";
  return entry;
}
// Pré-carrega as fatias nativas ao redor de um ponto (x/y em % do recorte),
// para o foco nele — e no próximo da rota — já abrir nítido.
function preloadTilesAround(
  area: MapArea,
  xPct: number,
  yPct: number,
  radiusM: number,
  source: "day" | "sat" = "day",
) {
  const native = source === "sat" ? SAT_TILES[area] : MAP_TILES[area];
  const cx = (xPct / 100) * native.w;
  const cy = (yPct / 100) * native.h;
  const r = radiusM * 2; // fatias nativas: 2 px por metro
  const c1 = Math.max(0, Math.floor((cx - r) / native.tile));
  const c2 = Math.min(native.cols - 1, Math.floor((cx + r) / native.tile));
  const r1 = Math.max(0, Math.floor((cy - r) / native.tile));
  const r2 = Math.min(native.rows - 1, Math.floor((cy + r) / native.tile));
  for (let row = r1; row <= r2; row++) {
    for (let col = c1; col <= c2; col++) {
      const url = native.urls[row * native.cols + col];
      if (url) cachedMapImage(url);
    }
  }
}

function GameMap({
  area,
  pins,
  selectedId,
  selectedKey = null,
  focusNonce = 0,
  focusZoom = true,
  onPick,
  onExitFocus,
  onShowAll,
  showAllLabel = "Ver todos os pins",
  showAllSignal = 0,
  keepViewSignal = 0,
  showAllWhenFocused = false,
  smallPins = false,
  dense = false,
  fill = false,
}: {
  area: MapArea;
  pins: PinEntry[];
  // Item selecionado = modo foco: só o pin dele aparece, aproximado.
  selectedId: string | null;
  // Pin exato tocado quando o item tem mais de um pin (alternativo/2ª
  // cópia): o foco centra NELE, não no pin principal do mesmo item.
  selectedKey?: string | null;
  // Incrementa a cada seleção para recentralizar mesmo no mesmo item.
  focusNonce?: number;
  // true ao entrar no foco (aproxima); false ao navegar anterior/próximo
  // ou avançar após marcar feito (mantém o zoom atual, só recentraliza).
  focusZoom?: boolean;
  onPick: (id: string, key: string) => void;
  onExitFocus?: () => void;
  // Botão sobre o mapa durante o foco ("Ver todos os segredos" na
  // camada Segredos, "Ver todos os pins" no Tudo): sai do foco e volta
  // a desenhar todos os pins DA CAMADA ATUAL, na mesma região — sair
  // do foco nunca troca de camada, nunca rola para a lista.
  onShowAll?: () => void;
  showAllLabel?: string;
  // Incrementa quando o pai sai do foco para a vista de todos os pins
  // sem passar pelo botão (voltar do navegador): mesmo comportamento
  // do botão — zoom e centro atuais ficam exatamente como estão.
  showAllSignal?: number;
  // Incrementa quando o pai sai do foco mantendo o enquadramento
  // (troca de camada Segredos|Tudo com item não-segredo em foco):
  // sem isso, sair do foco restaurava a vista de antes do foco.
  keepViewSignal?: number;
  // Camada "Tudo": mesmo em foco, todos os pins da região continuam
  // visíveis ao redor do pin focado.
  showAllWhenFocused?: boolean;
  smallPins?: boolean;
  // Camada "Tudo" (centenas de pins): o ponto exato de cada pin é
  // desenhado no canvas do mapa, não como botão no DOM — pan/zoom não
  // arrasta centenas de nós. O clique continua no selo/cluster.
  dense?: boolean;
  // Aba Mapa: o mapa preenche o shell fullscreen/lateral e mede os
  // overlays (controles no topo, sheet/painel embaixo) para enquadrar
  // a região e posicionar os controles na área realmente visível.
  fill?: boolean;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [, setImgTick] = useState(0);
  const [showPending, setShowPending] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [view, setView] = useState<View | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ moved: number; pinchDist: number }>({ moved: 0, pinchDist: 0 });
  const suppressClickUntil = useRef(0);
  const appliedFocus = useRef<string | null>(null);
  const prevSelected = useRef<string | null>(null);
  // Pan/zoom de antes do foco: sair do foco restaura a vista anterior
  // em vez de descartar onde o jogador estava olhando.
  const preFocusView = useRef<{ area: MapArea; view: View } | null>(null);
  const lastFocusOffCrop = useRef(false);
  // Saída pelo botão "Todos": mantém centro/zoom atuais em vez de
  // restaurar a vista de antes do foco.
  const keepViewOnExit = useRef(false);
  const keepViewSignalSeen = useRef(keepViewSignal);
  // Saída para "todos os pins da camada" (botão sobre o mapa ou voltar
  // do navegador): mantém EXATAMENTE o zoom e o centro atuais, mesmo
  // no zoom fundo do foco (~200 m) — só os pins da camada voltam a ser
  // desenhados ao redor, sem reenquadrar a região nem recentralizar.
  const allPinsOnExit = useRef(false);
  const showAllSignalSeen = useRef(showAllSignal);
  // Último tamanho medido da caixa: o resize (entrar/sair do foco muda
  // a altura; recolher/expandir o painel, girar a tela e a barra do
  // Safari também) preserva a escala em m/px e a posição do mapa na
  // tela — nunca reenquadra a região nem puxa o centro via clamp.
  const prevSize = useRef<{ w: number; h: number } | null>(null);
  // Enquadramento automático inicial/"região inteira": acompanha os
  // insets dos overlays só até o primeiro gesto manual ou foco. Depois
  // disso, abrir/fechar sheet nunca mexe em zoom/centro escolhidos.
  const autoFrame = useRef<"initial" | "fit" | null>("initial");
  const autoFrameKey = useRef("");
  const [areaNotice, setAreaNotice] = useState<string | null>(null);
  // Camada do zoom fundo: "satelite" (padrão; entra a ≤~430 m de largura
  // de tela, com telhados/quintais/entradas reais a 4 px/m) ou "jogo"
  // (mapa estilizado sempre). Escolha guardada no aparelho.
  const [mapLayer, setMapLayer] = useState<"satelite" | "jogo">(() => {
    try {
      return window.localStorage.getItem("detonado-vice-camada-mapa") === "jogo"
        ? "jogo"
        : "satelite";
    } catch {
      return "satelite";
    }
  });
  const [satDeep, setSatDeep] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  // Lista de escolha de um cluster que o zoom não dissolve (pins no
  // mesmo ponto — tesouros do mesmo naufrágio, itens da mesma operação
  // — ou pins fora do recorte prensados na borda): tocar abre a lista e
  // cada pin continua alcançável, em vez de zoom infinito sem separar.
  const [clusterChooser, setClusterChooser] = useState<{
    title: string;
    entries: PinEntry[];
  } | null>(null);
  function chooseMapLayer(layer: "satelite" | "jogo") {
    setMapLayer(layer);
    try {
      window.localStorage.setItem("detonado-vice-camada-mapa", layer);
    } catch {
      // guardar a escolha é conveniência
    }
  }
  // Nomes de lugares sobre o mapa (cidades/bairros, marcos, POIs):
  // valem para satélite e mapa do jogo, em foco e fora dele — sem eles
  // o zoom fundo é foto/mapa sem referência de onde você está. Padrão
  // ligado; preferência guardada no aparelho.
  const [labelsOn, setLabelsOn] = useState(() => {
    try {
      return window.localStorage.getItem("detonado-vice-nomes-mapa") !== "off";
    } catch {
      return true;
    }
  });
  function toggleLabels() {
    setLabelsOn((on) => {
      try {
        window.localStorage.setItem(
          "detonado-vice-nomes-mapa",
          on ? "off" : "on",
        );
      } catch {
        // guardar a escolha é conveniência
      }
      return !on;
    });
  }

  const imgRatio = MAP_RATIO[area];
  const focused = selectedId !== null;
  const entries = useMemo(
    () =>
      (focused && !showAllWhenFocused
        ? pins.filter((p) => p.id === selectedId)
        : pins
      ).map((p) =>
        // No foco, o pin selecionado fica na posição REAL mesmo fora
        // do recorte (com a seta de direção): o foco centra nele e o
        // zoom de contexto mostra a borda coberta mais próxima. Os
        // irmãos e a vista geral seguem com o selo prensado na borda.
        focused && (selectedKey ? p.key === selectedKey : p.id === selectedId)
          ? { ...p, arrow: p.arrow ?? offCropArrow(p.x, p.y) }
          : edgeClamp(p),
      ),
    [pins, focused, selectedId, selectedKey, showAllWhenFocused],
  );
  useEffect(() => {
    setClusterChooser(null);
  }, [area, focused]);
  // Chave obsoleta (não existe entre os pins atuais, ex.: travessia de
  // histórico que restaurou outro item) não pode apagar o destaque:
  // cai para a seleção por id até a chave certa ser restaurada.
  const selectedKeyValid =
    !selectedKey || entries.some((e) => e.key === selectedKey);
  const isSelectedPin = (e: PinEntry) =>
    selectedKey && selectedKeyValid
      ? e.key === selectedKey
      : e.id === selectedId;
  const selectedEntry = () =>
    entries.find((e) => e.key === selectedKey) ??
    entries.find((e) => e.id === selectedId);
  // Pan/zoom/teclado dentro do foco respeitam o ponto real do pin
  // selecionado, mesmo fora do recorte (senão o primeiro arrasto
  // puxava a vista de volta para a borda).
  const clampHere = (v: View): View => {
    if (!size) return v;
    const entry = focused ? selectedEntry() : undefined;
    return clampView(v, size, area, entry ? { x: entry.x, y: entry.y } : undefined);
  };

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize((prev) =>
          prev && Math.abs(prev.w - rect.width) < 1 && Math.abs(prev.h - rect.height) < 1
            ? prev
            : { w: rect.width, h: rect.height },
        );
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (size && !view) setView(regionView(INITIAL_REGION[area], size, area));
  }, [size, view, area]);
  useEffect(() => {
    if (!size) return;
    const prev = prevSize.current;
    prevSize.current = size;
    if (!prev || prev.w === size.w) return;
    // Só a largura mexe na escala: s é relativo à largura da caixa
    // (px/m = largura × s ÷ largura do recorte), então converter s na
    // razão inversa mantém m/px, ox/oy e cada pin exatamente onde
    // estavam. Mudança só de altura (entrar/sair do foco, painel
    // recolhido/expandido) não toca na vista. Nada de clamp/fit aqui:
    // reenquadrar é só pelo botão "Mostrar todos" ou troca de região;
    // pan/zoom seguintes clampam normalmente.
    setView((v) =>
      v ? { ...v, s: Math.min(maxScale(area), (v.s * prev.w) / size.w) } : v,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  // Insets dos overlays sobre o mapa fullscreen: controles flutuantes
  // no topo e, embaixo, o bottom sheet da lista (fora do foco) ou o
  // painel do foco. Medidos no DOM porque alturas/estados vivem nos
  // componentes irmãos; enquadramento, centro do foco, selos, rótulos
  // e controles internos usam só a área realmente visível.
  const [panelInset, setPanelInset] = useState(0);
  const [topInset, setTopInset] = useState(0);
  const [controlsTopInset, setControlsTopInset] = useState(0);
  useEffect(() => {
    let ro: ResizeObserver | null = null;
    let raf = 0;
    const measure = () => {
      const box = boxRef.current;
      if (!box) return;
      const b = box.getBoundingClientRect();
      const overlapX = (r: DOMRect) => r.left < b.right && r.right > b.left;
      const controls = fill && !focused
        ? document.querySelector("[data-map-controls]")
        : null;
      const searchRow = fill && !focused
        ? document.querySelector("[data-map-search-row]")
        : null;
      const bottomPanel = focused
        ? document.querySelector('[aria-label="Modo foco: navegação entre itens"]')
        : fill
          ? document.querySelector("[data-map-list-sheet]")
          : null;
      const top = controls
        ? (() => {
            const r = controls.getBoundingClientRect();
            return overlapX(r)
              ? Math.min(280, Math.max(0, r.bottom - b.top))
              : 0;
          })()
        : 0;
      const bottom = bottomPanel
        ? (() => {
            const r = bottomPanel.getBoundingClientRect();
            return overlapX(r)
              ? Math.min(b.height * 0.86, Math.max(0, b.bottom - r.top))
              : 0;
          })()
        : 0;
      const controlsTop = searchRow
        ? Math.max(0, searchRow.getBoundingClientRect().bottom - b.top)
        : 0;
      const roundedControlsTop = Math.round(controlsTop / 4) * 4;
      setControlsTopInset((prev) =>
        Math.abs(prev - roundedControlsTop) < 4 ? prev : roundedControlsTop,
      );
      const roundedTop = Math.round(top / 4) * 4;
      const roundedBottom = Math.round(bottom / 4) * 4;
      setTopInset((prev) => (Math.abs(prev - roundedTop) < 4 ? prev : roundedTop));
      setPanelInset((prev) =>
        Math.abs(prev - roundedBottom) < 4 ? prev : roundedBottom,
      );
    };
    raf = requestAnimationFrame(() => {
      measure();
      ro = new ResizeObserver(measure);
      const controls = document.querySelector("[data-map-controls]");
      const searchRow = document.querySelector("[data-map-search-row]");
      const sheet = document.querySelector("[data-map-list-sheet]");
      const panel = document.querySelector(
        '[aria-label="Modo foco: navegação entre itens"]',
      );
      if (controls) ro.observe(controls);
      if (searchRow) ro.observe(searchRow);
      if (sheet) ro.observe(sheet);
      if (panel) ro.observe(panel);
      if (boxRef.current) ro.observe(boxRef.current);
    });
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, {
      passive: true,
      capture: true,
    });
    const timers = [120, 400].map((ms) => setTimeout(measure, ms));
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      ro?.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, { capture: true });
    };
  }, [fill, focused, selectedId, selectedKey]);
  const mapInsets: MapInsets = {
    top: topInset,
    bottom: panelInset,
    right: fill ? 52 : 0,
  };
  // Centro da área visível no foco: desconta overlays e a coluna de
  // controles à direita (+/−/centro/ajuda/Aa).
  const focusCenter = size
    ? {
        x: (size.w - 48) / 2,
        y: Math.max(
          topInset + 64,
          topInset + Math.max(160, size.h - topInset - panelInset) / 2,
        ),
      }
    : null;

  // Primeira vista (ou "região inteira") enquadrada entre controles e
  // sheet. Qualquer pan/zoom manual ou entrada em foco desliga o
  // auto-enquadramento: daí em diante sheet abre/fecha sem tocar na
  // vista, e sair do foco preserva zoom/centro exatamente.
  useEffect(() => {
    if (!fill || focused || !size || !autoFrame.current) return;
    const key = `${autoFrame.current}:${area}:${Math.round(size.w)}x${Math.round(size.h)}:${topInset}:${panelInset}`;
    if (autoFrameKey.current === key) return;
    autoFrameKey.current = key;
    setView(
      autoFrame.current === "fit"
        ? fitView(size, area, mapInsets)
        : regionView(INITIAL_REGION[area], size, area, mapInsets),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fill, focused, size, area, topInset, panelInset]);
  useEffect(() => {
    if (focused) autoFrame.current = null;
  }, [focused]);

  const planeW = size && view ? size.w * view.s : 0;
  const planeH = planeW * imgRatio;

  // Resolução nativa sob demanda, desenhada em canvas do tamanho da tela
  // na escala do devicePixelRatio (retina 3× no iPhone): a imagem-base
  // (3600px) cobre o zoom da região; quando a tela pede mais px/m do que
  // ela tem — contando o DPR —, as fatias nativas dos tiles GTADB
  // (2 px/m) substituem a base de uma vez, só quando TODAS as fatias da
  // vista já carregaram (troca atômica: nada de metade nítida/metade
  // borrada com emenda). Enquanto carrega, a base fica como placeholder
  // uniforme, com indicador discreto se demorar. Pré-carga: vista + 1
  // fatia de margem ao redor, para o pan não cair em buraco.
  const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 3) : 1;
  const pxPerM = planeW ? planeW / MAP_WIDTH_M[area] : 0;
  const visibleWidthM = pxPerM && size ? size.w / pxPerM : 0;
  const showTiles = pxPerM * dpr > (3600 / MAP_WIDTH_M[area]) * 1.05;
  // Continuação além da borda do recorte: os 6 recortes se sobrepõem
  // em coordenadas do jogo (MAP_CROP), então base e fatias dos vizinhos
  // entram posicionados pela mesma projeção — pan/foco na borda mostra
  // o mapa de verdade do outro lado, não um azul sólido. Só o que
  // intersecta a vista (+ margem de pré-carga) é carregado; a troca
  // atômica continua valendo para as fatias da região atual, e as dos
  // vizinhos entram conforme carregam (por baixo das atuais).
  interface TileRect {
    url: string;
    left: number;
    top: number;
    width: number;
    height: number;
    current: boolean;
  }
  const baseRects: TileRect[] = [];
  const visibleTiles: TileRect[] = [];
  const visibleSatTiles: TileRect[] = [];
  const preloadUrls: string[] = [];
  if (view && size && pxPerM > 0) {
    const ordered = [...MAP_AREAS.filter((a) => a !== area), area];
    for (const a of ordered) {
      const current = a === area;
      const wM = MAP_WIDTH_M[a];
      const pw = wM * pxPerM;
      const ph = pw * MAP_RATIO[a];
      const ox = view.ox + (MAP_CROP[a].gx - MAP_CROP[area].gx) * pxPerM;
      const oy = view.oy + (MAP_CROP[area].gyTop - MAP_CROP[a].gyTop) * pxPerM;
      if (ox + pw <= 0 || oy + ph <= 0 || ox >= size.w || oy >= size.h) {
        // Fora da vista: nem a base carrega. A margem de pré-carga das
        // fatias só vale para recorte que já encosta na vista.
        if (
          ox + pw <= -size.w * 0.6 ||
          oy + ph <= -size.h * 0.6 ||
          ox >= size.w * 1.6 ||
          oy >= size.h * 1.6
        )
          continue;
      } else {
        baseRects.push({
          url: MAP_IMAGE[a],
          left: ox,
          top: oy,
          width: pw,
          height: ph,
          current,
        });
        preloadUrls.push(MAP_IMAGE[a]);
      }
      if (!showTiles) continue;
      const collect = (
        native: (typeof MAP_TILES)[MapArea],
        out: TileRect[],
      ) => {
        const marginX = Math.min((native.tile / native.w) * pw, size.w * 0.6);
        const marginY = Math.min((native.tile / native.h) * ph, size.h * 0.6);
        for (let r = 0; r < native.rows; r++) {
          for (let c = 0; c < native.cols; c++) {
            const url = native.urls[r * native.cols + c];
            if (!url) continue;
            const tw = Math.min(native.tile, native.w - c * native.tile);
            const th = Math.min(native.tile, native.h - r * native.tile);
            const left = ox + ((c * native.tile) / native.w) * pw;
            const top = oy + ((r * native.tile) / native.h) * ph;
            const width = (tw / native.w) * pw;
            const height = (th / native.h) * ph;
            if (left + width >= -marginX && top + height >= -marginY && left <= size.w + marginX && top <= size.h + marginY) {
              preloadUrls.push(url);
            }
            if (left + width > 0 && top + height > 0 && left < size.w && top < size.h) {
              out.push({ url, left, top, width, height, current });
            }
          }
        }
      };
      collect(MAP_TILES[a], visibleTiles);
      // Fatias satélite de 512 m (grade própria, mesma projeção).
      if (mapLayer === "satelite") collect(SAT_TILES[a], visibleSatTiles);
    }
    // Extensões de cobertura (nordeste de Kalaga: Little Hardin/farol
    // St. Lucia e Sharktooth; norte de Vice City: Belville) — mesma
    // projeção por coordenadas do jogo, desenhadas como vizinhas.
    for (const ext of EXT_CROPS) {
      const pw = ext.wM * pxPerM;
      const ph = ext.hM * pxPerM;
      const ox = view.ox + (ext.gx - MAP_CROP[area].gx) * pxPerM;
      const oy = view.oy + (MAP_CROP[area].gyTop - ext.gyTop) * pxPerM;
      if (ox + pw > 0 && oy + ph > 0 && ox < size.w && oy < size.h) {
        baseRects.push({
          url: ext.base,
          left: ox,
          top: oy,
          width: pw,
          height: ph,
          current: false,
        });
        preloadUrls.push(ext.base);
      }
      if (!showTiles) continue;
      const collectExt = (
        native: (typeof MAP_TILES)[MapArea],
        out: TileRect[],
      ) => {
        const marginX = Math.min((native.tile / native.w) * pw, size.w * 0.6);
        const marginY = Math.min((native.tile / native.h) * ph, size.h * 0.6);
        for (let r = 0; r < native.rows; r++) {
          for (let c = 0; c < native.cols; c++) {
            const url = native.urls[r * native.cols + c];
            if (!url) continue;
            const tw = Math.min(native.tile, native.w - c * native.tile);
            const th = Math.min(native.tile, native.h - r * native.tile);
            const left = ox + ((c * native.tile) / native.w) * pw;
            const top = oy + ((r * native.tile) / native.h) * ph;
            const width = (tw / native.w) * pw;
            const height = (th / native.h) * ph;
            if (left + width >= -marginX && top + height >= -marginY && left <= size.w + marginX && top <= size.h + marginY) {
              preloadUrls.push(url);
            }
            if (left + width > 0 && top + height > 0 && left < size.w && top < size.h) {
              out.push({ url, left, top, width, height, current: false });
            }
          }
        }
      };
      collectExt(ext.day, visibleTiles);
      if (mapLayer === "satelite") collectExt(ext.sat, visibleSatTiles);
    }
  }
  const visibleReady = visibleTiles
    .filter((t) => t.current)
    .every((t) => cachedMapImage(t.url).state !== "loading");
  // Satélite no zoom fundo (foco ~200 m incluso), com histerese para não
  // piscar na fronteira. Cobertura completa do recorte (tiles de água
  // incluídos): a camada satélite é opaca e contínua até a borda, sem
  // faixa do day aparecendo na costa.
  useEffect(() => {
    if (!visibleWidthM) return;
    if (visibleWidthM <= 430) setSatDeep(true);
    else if (visibleWidthM >= 540) setSatDeep(false);
  }, [visibleWidthM]);
  const satActive = mapLayer === "satelite" && satDeep && showTiles;
  // Prontidão (troca atômica + indicador) só das fatias da região
  // atual; as dos vizinhos entram conforme carregam, sem travar a vista.
  const satReady = visibleSatTiles
    .filter((t) => t.current)
    .every((t) => cachedMapImage(t.url).state !== "loading");
  const satPending = satActive && !satReady;
  const tilesPending =
    showTiles &&
    visibleTiles.some((t) => t.current) &&
    (!visibleReady || satPending);
  const preloadKey = preloadUrls.join("|");

  // Redesenha quando alguma imagem da vista/margem termina de carregar.
  useEffect(() => {
    const bump = () => setImgTick((t) => t + 1);
    const entries = [MAP_IMAGE[area], ...preloadKey.split("|").filter(Boolean)].map(cachedMapImage);
    entries.forEach((e) => e.listeners.add(bump));
    return () => entries.forEach((e) => e.listeners.delete(bump));
  }, [area, preloadKey]);

  // Indicador de carregamento só se a camada nítida demorar (>300ms).
  useEffect(() => {
    if (!tilesPending) {
      setShowPending(false);
      return;
    }
    const t = setTimeout(() => setShowPending(true), 300);
    return () => clearTimeout(t);
  }, [tilesPending]);

  // Pré-carga do pin em foco e dos vizinhos prováveis da rota (anterior/
  // próximo da lista + pendentes mais perto), para o "Próximo" já abrir
  // nítido, sem passar pelo borrão da imagem-base.
  useEffect(() => {
    if (!selectedId) return;
    const sel =
      pins.find((p) => p.key === selectedKey) ??
      pins.find((p) => p.id === selectedId);
    if (sel) {
      preloadTilesAround(area, sel.x, sel.y, 260);
      preloadTilesAround(area, sel.x, sel.y, 260, "sat");
    }
    const idx = pins.findIndex((p) => p.id === selectedId);
    const neighbors = new Map<string, PinEntry>();
    for (const i of [idx - 2, idx - 1, idx + 1, idx + 2]) {
      const p = pins[i];
      if (p) neighbors.set(p.key, p);
    }
    if (sel) {
      pins
        .filter((p) => p.id !== selectedId)
        .sort(
          (a, b) =>
            Math.hypot(a.x - sel.x, (a.y - sel.y) * imgRatio) -
            Math.hypot(b.x - sel.x, (b.y - sel.y) * imgRatio),
        )
        .slice(0, 6)
        .forEach((p) => neighbors.set(p.key, p));
    }
    neighbors.forEach((p) => {
      preloadTilesAround(area, p.x, p.y, 170);
      preloadTilesAround(area, p.x, p.y, 170, "sat");
    });
    // pins/imgRatio do momento da seleção bastam; pré-carga é idempotente.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, selectedKey, area]);

  // Desenho do mapa no canvas: só o retângulo visível de cada imagem é
  // desenhado (nada de camada gigante fora da tela), na escala do DPR,
  // com sobreposição de ~1px entre fatias para não abrir costura.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !view || !size) return;
    const bw = Math.round(size.w * dpr);
    const bh = Math.round(size.h * dpr);
    if (canvas.width !== bw) canvas.width = bw;
    if (canvas.height !== bh) canvas.height = bh;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    // Fora do recorte (margem do pan): cor da água da camada ativa,
    // para não abrir faixa chapada de outra cor na borda.
    ctx.fillStyle = satActive ? "#04384a" : "#1d6f8e";
    ctx.fillRect(0, 0, size.w, size.h);
    const drawRect = (url: string, left: number, top: number, width: number, height: number) => {
      const entry = cachedMapImage(url);
      if (entry.state !== "loaded") return;
      const iw = entry.img.naturalWidth;
      const ih = entry.img.naturalHeight;
      if (!iw || !ih || width <= 0 || height <= 0) return;
      const x1 = Math.max(0, left - 0.6);
      const y1 = Math.max(0, top - 0.6);
      const x2 = Math.min(size.w, left + width + 0.6);
      const y2 = Math.min(size.h, top + height + 0.6);
      if (x2 <= x1 || y2 <= y1) return;
      ctx.drawImage(
        entry.img,
        ((x1 - left) / width) * iw,
        ((y1 - top) / height) * ih,
        ((x2 - x1) / width) * iw,
        ((y2 - y1) / height) * ih,
        x1,
        y1,
        x2 - x1,
        y2 - y1,
      );
    };
    // Bases de todos os recortes que encostam na vista (vizinhos por
    // baixo, região atual por cima): além da borda do recorte o mapa
    // continua, sem faixa azul sólida.
    for (const b of baseRects) drawRect(b.url, b.left, b.top, b.width, b.height);
    if (showTiles) {
      // Vizinhos entram conforme carregam; a região atual só troca
      // quando todas as fatias dela estão prontas (troca atômica).
      for (const t of visibleTiles) {
        if (!t.current || visibleReady)
          drawRect(t.url, t.left, t.top, t.width, t.height);
      }
    }
    // Troca atômica também no satélite: só entra quando todas as fatias
    // da região atual carregaram; até lá o day nítido fica por baixo.
    // As fatias satélite dos vizinhos acompanham a mesma troca para não
    // abrir remendo satélite/day na sobreposição dos recortes.
    if (satActive && satReady) {
      for (const t of visibleSatTiles) drawRect(t.url, t.left, t.top, t.width, t.height);
    }
    // Camada densa ("Tudo"): ponto exato de cada pin direto no canvas
    // (centenas de círculos custam nada; centenas de botões no DOM
    // travariam o pan no celular). Anel tracejado menor marca pin de
    // zona. O pin em foco ganha o destaque em DOM por cima.
    if (dense) {
      for (const entry of entries) {
        const sx = view.ox + (entry.x / 100) * planeW;
        const sy = view.oy + (entry.y / 100) * planeH;
        if (sx < -30 || sx > size.w + 30 || sy < -30 || sy > size.h + 30) continue;
        const color = entry.color.startsWith("#") ? entry.color : "#2ee6a8";
        if (entry.zone && !isSelectedPin(entry)) {
          ctx.beginPath();
          ctx.arc(sx, sy, 13, 0, Math.PI * 2);
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.setLineDash([]);
        }
        // No foco de item multi-lugar, os outros sub-pins ficam
        // esmaecidos/menores: contexto sem competir com o lugar atual.
        const dimmed =
          focused && entry.id === selectedId && !isSelectedPin(entry);
        ctx.save();
        if (dimmed) ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.arc(sx, sy, isSelectedPin(entry) ? 5.5 : dimmed ? 3 : 4, 0, Math.PI * 2);
        ctx.fillStyle =
          entry.state === "feito"
            ? "#2ee6a8"
            : entry.state === "perdi"
              ? "#8a8a8a"
              : color;
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx, sy, isSelectedPin(entry) ? 6.4 : dimmed ? 3.9 : 4.9, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(0,0,0,0.65)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
    }
  });
  // Barra de escala: maior distância "redonda" que cabe em ~110px.
  const scaleBarM = [2000, 1000, 500, 200, 100, 50, 20, 10].find((m) => m * pxPerM <= 110) ?? 10;
  // Realce no zoom fundo: a fonte nativa tem 2 px/m e a vista de foco
  // (~200 m) amplia ~3× numa tela retina — o mapa estilizado fica macio
  // e os telhados somem no fundo cinza. Contraste/saturação sobem de
  // forma progressiva conforme a largura visível cai de 900 m para
  // 300 m, para a borda de cada casa/lote voltar a se destacar sem
  // mudar as cores da visão geral.
  const enhance = visibleWidthM
    ? Math.min(1, Math.max(0, (900 - visibleWidthM) / 600))
    : 0;
  const canvasFilter =
    enhance > 0.01 && !satActive
      ? `contrast(${(1 + enhance * 0.08).toFixed(3)}) saturate(${(1 + enhance * 0.16).toFixed(3)}) brightness(${(1 + enhance * 0.015).toFixed(3)})`
      : undefined;

  // Agrupamento por proximidade na tela: no zoom da região, pins a menos
  // de ~44px um do outro viram um selo de contagem (tocar aproxima e
  // expande); conforme o zoom aumenta, os grupos se desfazem sozinhos.
  // O ponto exato de cada pin continua desenhado mesmo dentro do grupo —
  // o ponto é o pin; o selo numerado é só o rótulo.
  const clusters = useMemo(() => {
    interface Cluster {
      key: string;
      entries: PinEntry[];
      cx: number;
      cy: number;
      // Pin fora do recorte (seta de borda): NUNCA entra em cluster —
      // nem com pin de dentro (o clamp inventaria um grupo no meio do
      // mar/terra), nem com outro de fora. Cada um fica individual na
      // borda, com a seta e a cor do grupo; o leque de separação dos
      // selos espalha os que caem no mesmo canto, com linha guia.
      offCrop: boolean;
      // Diagonal da caixa dos pontos (px do plano): se nem no zoom
      // máximo os selos se separam, tocar abre a lista de escolha.
      spread: number;
    }
    const finish = (c: Omit<Cluster, "spread">): Cluster => {
      const xs = c.entries.map((e) => (e.x / 100) * planeW);
      const ys = c.entries.map((e) => (e.y / 100) * planeH);
      return {
        ...c,
        spread: Math.hypot(
          Math.max(...xs) - Math.min(...xs),
          Math.max(...ys) - Math.min(...ys),
        ),
      };
    };
    if (!planeW || focused) {
      return entries.map((e): Cluster =>
        finish({
          key: e.key,
          entries: [e],
          cx: (e.x / 100) * planeW,
          cy: (e.y / 100) * planeH,
          offCrop: Boolean(e.arrow),
        }),
      );
    }
    // Em zoom alto o raio encolhe: pins do mesmo prédio (portal + topo da
    // torre) precisam se separar antes do zoom máximo, senão o grupo
    // nunca abre e o pin fica inclicável no mapa. (O smallPins da camada
    // Tudo não pode passar na frente disso: com raio 34 até s=10 os
    // clusters da vista intermediária não dissolviam.)
    const radius =
      view && view.s > 10 ? 16 : view && view.s > 6 ? 20 : smallPins ? 34 : 44;
    const clusterPool = (pool: PinEntry[], offCrop: boolean) => {
      const out: Array<Omit<Cluster, "spread">> = [];
      // Grade espacial com célula = raio: cada pin só compara com os
      // clusters das 9 células vizinhas (O(n)), em vez de varrer todos
      // os clusters a cada pin — no Tudo são centenas de pins e o
      // agrupamento roda a cada nível de zoom da pinça.
      const grid = new Map<string, Array<Omit<Cluster, "spread">>>();
      const cellKey = (x: number, y: number) =>
        `${Math.floor(x / radius)},${Math.floor(y / radius)}`;
      for (const e of pool) {
        const ax = (e.x / 100) * planeW;
        const ay = (e.y / 100) * planeH;
        let found: Omit<Cluster, "spread"> | undefined;
        const gx = Math.floor(ax / radius);
        const gy = Math.floor(ay / radius);
        for (let dx = -1; dx <= 1 && !found; dx++) {
          for (let dy = -1; dy <= 1 && !found; dy++) {
            for (const c of grid.get(`${gx + dx},${gy + dy}`) ?? []) {
              if (Math.hypot(c.cx - ax, c.cy - ay) <= radius) {
                found = c;
                break;
              }
            }
          }
        }
        if (found) {
          found.entries.push(e);
          const n = found.entries.length;
          found.cx += (ax - found.cx) / n;
          found.cy += (ay - found.cy) / n;
        } else {
          const cluster = { key: e.key, entries: [e], cx: ax, cy: ay, offCrop };
          out.push(cluster);
          const key = cellKey(ax, ay);
          const bucket = grid.get(key);
          if (bucket) bucket.push(cluster);
          else grid.set(key, [cluster]);
        }
      }
      return out.map(finish);
    };
    return [
      ...clusterPool(entries.filter((e) => !e.arrow), false),
      ...entries
        .filter((e) => e.arrow)
        .map((e) =>
          finish({
            key: e.key,
            entries: [e],
            cx: (e.x / 100) * planeW,
            cy: (e.y / 100) * planeH,
            offCrop: true,
          }),
        ),
    ];
  }, [entries, planeW, planeH, focused, smallPins]);

  // Deslocamento do selo em relação ao ponto exato: separação suave entre
  // selos vizinhos, LIMITADA a 30px na tela — selo nunca flutua longe do
  // ponto (a linha guia liga os dois sempre que há deslocamento). No modo
  // foco o selo fica colado logo acima do ponto, sem deslocamento lateral.
  const badgeOffsets = useMemo(() => {
    const offsets = new Map<string, { dx: number; dy: number }>();
    if (focused) {
      // Selo encostado no ponto: metade do selo (19px) + raio do ponto.
      // Item multi-lugar: os outros sub-pins aparecem esmaecidos para
      // contexto; se estiverem perto do lugar atual, o selo deles
      // desvia um pouco (com linha guia) em vez de cobrir o principal.
      const pos = clusters.map((c) => {
        const entry = c.entries[0];
        const sel = entry ? isSelectedPin(entry) : false;
        return { key: c.key, ax: c.cx, ay: c.cy, x: c.cx, y: c.cy - (sel ? 27 : 22), sel };
      });
      for (let iter = 0; iter < 40; iter++) {
        for (let i = 0; i < pos.length; i++) {
          for (let j = i + 1; j < pos.length; j++) {
            const a = pos[i];
            const b = pos[j];
            if (!a || !b) continue;
            let dx = b.x - a.x;
            let dy = b.y - a.y;
            let dist = Math.hypot(dx, dy);
            if (dist >= 40) continue;
            if (dist < 0.01) { dx = 1; dy = 0.4; dist = Math.hypot(dx, dy); }
            const push = ((40 - dist) / dist) * 0.5;
            if (!a.sel) { a.x -= dx * push; a.y -= dy * push; }
            if (!b.sel) { b.x += dx * push; b.y += dy * push; }
            if (a.sel && !b.sel) { b.x += dx * push; b.y += dy * push; }
            if (b.sel && !a.sel) { a.x -= dx * push; a.y -= dy * push; }
          }
        }
      }
      for (const q of pos) {
        let dx = q.x - q.ax;
        let dy = q.y - q.ay;
        const mag = Math.hypot(dx, dy);
        if (mag > 76) { dx = (dx / mag) * 76; dy = (dy / mag) * 76; }
        offsets.set(q.key, { dx, dy });
      }
      return offsets;
    }
    const pos = clusters.map((c) => ({
      key: c.key, ax: c.cx, ay: c.cy, x: c.cx, y: c.cy, offCrop: c.offCrop,
    }));
    const MIN_DIST = dense ? 36 : smallPins ? 26 : 32;
    // Camada densa em zoom intermediário: centenas de selos — poucas
    // iterações bastam (o deslocamento é limitado a 30px de qualquer
    // forma) e o zoom não engasga recalculando separação.
    const iterations = pos.length > 220 ? 8 : pos.length > 120 ? 24 : 60;
    for (let iter = 0; iter < iterations; iter++) {
      // Grade espacial por iteração: só pares a menos de MIN_DIST se
      // repelem, então comparar todos contra todos (O(n²) × iterações)
      // era o gargalo do zoom no Tudo. Vizinhos vêm das 9 células.
      const grid = new Map<string, number[]>();
      pos.forEach((p, i) => {
        const key = `${Math.floor(p.x / MIN_DIST)},${Math.floor(p.y / MIN_DIST)}`;
        const bucket = grid.get(key);
        if (bucket) bucket.push(i);
        else grid.set(key, [i]);
      });
      for (let i = 0; i < pos.length; i++) {
        const a = pos[i];
        if (!a) continue;
        const gx = Math.floor(a.x / MIN_DIST);
        const gy = Math.floor(a.y / MIN_DIST);
        for (let cx = -1; cx <= 1; cx++) {
          for (let cy = -1; cy <= 1; cy++) {
            for (const j of grid.get(`${gx + cx},${gy + cy}`) ?? []) {
              if (j <= i) continue;
              const b = pos[j];
              if (!b) continue;
              let dx = b.x - a.x;
              let dy = b.y - a.y;
              if (Math.abs(dx) > MIN_DIST || Math.abs(dy) > MIN_DIST) continue;
              let dist = Math.hypot(dx, dy);
              if (dist < 0.01) {
                dx = Math.cos(i * 2.4 + j);
                dy = Math.sin(i * 2.4 + j);
                dist = 1;
              }
              if (dist < MIN_DIST) {
                const push = ((MIN_DIST - dist) / dist) * 0.5;
                a.x -= dx * push;
                a.y -= dy * push;
                b.x += dx * push;
                b.y += dy * push;
              }
            }
          }
        }
      }
      for (const p of pos) {
        p.x += (p.ax - p.x) * 0.06;
        p.y += (p.ay - p.y) * 0.06;
      }
    }
    for (const p of pos) {
      // Pin fora do recorte prensado no mesmo canto (ex.: 18 pins de
      // Belpoint no canto de Key Lento): leque maior para cada selo
      // continuar tocável, sempre com linha guia até a borda.
      const MAX_OFFSET = p.offCrop ? 110 : 30;
      let dx = p.x - p.ax;
      let dy = p.y - p.ay;
      const mag = Math.hypot(dx, dy);
      if (mag > MAX_OFFSET) {
        dx = (dx / mag) * MAX_OFFSET;
        dy = (dy / mag) * MAX_OFFSET;
      }
      offsets.set(p.key, mag < 3 ? { dx: 0, dy: 0 } : { dx, dy });
    }
    return offsets;
  }, [clusters, focused, smallPins, dense]);

  // Rótulos de lugares visíveis na vista atual. Densidade por zoom:
  // afastado só cidades/bairros; aproximando entram marcos e POIs.
  // Prioridade bairro/cidade > marco > POI, com anti-colisão simples
  // (caixa estimada do texto) e teto de rótulos — nunca polui, nunca
  // cobre o pin focado nem a coluna de controles. DOM leve (dezenas de
  // spans no máximo), recalculado da vista como os clusters.
  const placeLabels = useMemo(() => {
    if (!labelsOn || !size || !view || !visibleWidthM) return [];
    const tiers =
      visibleWidthM > 2600
        ? [1]
        : visibleWidthM > 1100
          ? [1, 2]
          : [1, 2, 3];
    const cap = visibleWidthM > 2600 ? 14 : visibleWidthM > 450 ? 20 : 16;
    const pin = focused ? selectedEntry() : undefined;
    const pinX = pin ? view.ox + (pin.x / 100) * planeW : -999;
    const pinY = pin ? view.oy + (pin.y / 100) * planeH : -999;
    // Fonte acompanha o zoom: afastado, nome de cidade/bairro menor
    // para não dominar a tela (no print do Portal, SALTON/SOUTHSIDE
    // ocupavam a vista de ~4,7 km); aproximando, volta ao tamanho cheio.
    const fontPx = (tier: number) =>
      tier === 1
        ? visibleWidthM > 2600
          ? 11
          : visibleWidthM > 1100
            ? 12
            : 13
        : tier === 2
          ? visibleWidthM > 1100
            ? 10
            : 11
          : 10;
    // Obstáculos: selos de pin/cluster, pontos exatos e controles são
    // caixas que nenhum rótulo pode invadir — nome coberto por selo lê
    // errado ("CATALAN ISLAND" virando "ATALAN ISLAND", "West Mall
    // Drive" virando "West 18 Drive"). Nome que não couber inteiro em
    // nenhuma posição ao redor do ponto é omitido, nunca mutilado.
    interface Box { x: number; y: number; w: number; h: number }
    const obstacles: Box[] = [];
    const addObstacle = (cx: number, cy: number, w: number, h: number) => {
      if (cx + w / 2 < -8 || cx - w / 2 > size.w + 8) return;
      if (cy + h / 2 < -8 || cy - h / 2 > size.h + 8) return;
      obstacles.push({ x: cx - w / 2, y: cy - h / 2, w, h });
    };
    // Selos (mesma posição final do render: offset de separação +
    // clamp dentro da vista para selo de borda/visível).
    for (const cluster of clusters) {
      const off = badgeOffsets.get(cluster.key) ?? { dx: 0, dy: 0 };
      const rawX = view.ox + cluster.cx + off.dx;
      const rawY = view.oy + cluster.cy + off.dy;
      if (rawX < -24 || rawX > size.w + 24 || rawY < -24 || rawY > size.h + 24)
        continue;
      const bx =
        cluster.offCrop || (rawX >= 0 && rawX <= size.w)
          ? Math.min(size.w - 19, Math.max(19, rawX))
          : rawX;
      const by =
        cluster.offCrop || (rawY >= 0 && rawY <= size.h)
          ? Math.min(size.h - panelInset - 16, Math.max(topInset + 16, rawY))
          : rawY;
      if (cluster.entries.length > 1) {
        // Pílula de grupo: min-w 44 + ícone + contagem (+ setas).
        const arrows = new Set(
          cluster.entries.map((e) => e.arrow).filter(Boolean),
        ).size;
        addObstacle(bx, by, 52 + arrows * 12, 34);
      } else {
        const entry = cluster.entries[0];
        if (!entry) continue;
        const isSel = isSelectedPin(entry);
        const badge = isSel ? 34 : 26;
        const labelW =
          entry.state === "pendente"
            ? entry.label.length * (isSel ? 8 : 7) + 10
            : badge;
        addObstacle(bx, by, Math.max(badge, labelW) + (entry.arrow ? 12 : 0) + 4, badge + 4);
      }
    }
    // Pontos exatos (o pontinho com anel branco) de todos os pins.
    for (const entry of entries) {
      const sx = view.ox + (entry.x / 100) * planeW;
      const sy = view.oy + (entry.y / 100) * planeH;
      const d = isSelectedPin(entry) ? 34 : 18;
      addObstacle(sx, sy, d, d);
    }
    // Controles: coluna direita (+/−/centro/[todos]/ajuda/Aa), botão
    // Todos do foco, barra de escala, alternância Satélite/Mapa e a
    // faixa do crédito no rodapé esquerdo.
    const controlCount = focused ? 5 : 6;
    const controlsTop = focused ? 6 : controlsTopInset + 6;
    obstacles.push({
      x: size.w - 52,
      y: controlsTop,
      w: 48,
      h: controlCount * 46 + 6,
    });
    if (topInset > 0) obstacles.push({ x: 0, y: 0, w: size.w, h: topInset });
    if (panelInset > 0)
      obstacles.push({ x: 0, y: size.h - panelInset, w: size.w, h: panelInset });
    if (focused) obstacles.push({ x: 6, y: 6, w: 96, h: 48 });
    obstacles.push({
      x: 6,
      y: focused ? 48 : size.h - panelInset - 112,
      w: 132,
      h: 34,
    }); // escala
    obstacles.push({ x: 6, y: size.h - panelInset - 72, w: 158, h: 42 }); // Satélite/Mapa
    obstacles.push({ x: 6, y: size.h - panelInset - 28, w: 252, h: 24 }); // crédito GTADB
    const hitsObstacle = (box: Box) =>
      obstacles.some(
        (o) =>
          box.x < o.x + o.w + 2 &&
          box.x + box.w + 2 > o.x &&
          box.y < o.y + o.h + 2 &&
          box.y + box.h + 2 > o.y,
      );
    const candidates = PLACE_LABELS[area]
      .filter((l) => tiers.includes(l.tier))
      .map((l) => ({
        ...l,
        sx: view.ox + (l.x / 100) * planeW,
        sy: view.oy + (l.y / 100) * planeH,
      }))
      .filter(
        (l) =>
          // Marco/POI só com a âncora dentro da vista: nome deslocado
          // para dentro com o lugar fora da tela lê como outro lugar.
          (l.tier === 1
            ? l.sx > -70 && l.sx < size.w + 70 && l.sy > -20 && l.sy < size.h + 20
            : l.sx >= 0 && l.sx <= size.w && l.sy >= 0 && l.sy <= size.h) ||
          // Cidade/bairro logo fora da vista do foco (ex.: Key Lento
          // 160 m ao sul da torre Badger): entra preso na borda, como
          // referência de direção — sem isso o foco fica sem nome.
          (focused &&
            l.tier === 1 &&
            l.sx > -180 &&
            l.sx < size.w + 180 &&
            l.sy > -160 &&
            l.sy < size.h + 160),
      )
      .sort(
        (a, b) =>
          a.tier - b.tier ||
          Math.hypot(a.sx - size.w / 2, a.sy - size.h / 2) -
            Math.hypot(b.sx - size.w / 2, b.sy - size.h / 2),
      );
    const placed: Box[] = [];
    const out: Array<{
      name: string;
      tier: number;
      street?: boolean;
      x: number;
      y: number;
      font: number;
    }> = [];
    for (const l of candidates) {
      if (out.length >= cap) break;
      const font = fontPx(l.tier);
      // Largura estimada com folga: tier 1 é caixa-alta com tracking e
      // peso 800 — subestimar cortava o nome na borda ("EY LENTO").
      const charW = l.tier === 1 ? 0.8 : l.tier === 2 ? 0.68 : 0.64;
      const w = l.name.length * font * charW + 10;
      const h = font + 8;
      // Posições ao redor do ponto, da mais fiel à mais deslocada: a
      // primeira que couber inteira sem invadir selo, ponto, controle
      // ou outro rótulo. Nenhuma coube → o nome some nesta vista.
      const spots: Array<[number, number]> = [
        [l.sx, l.sy],
        [l.sx, l.sy - h - 6],
        [l.sx, l.sy + h + 6],
        [l.sx + w / 2 + 16, l.sy],
        [l.sx - w / 2 - 16, l.sy],
        [l.sx + w / 2 + 16, l.sy - h - 4],
        [l.sx - w / 2 - 16, l.sy - h - 4],
        [l.sx + w / 2 + 16, l.sy + h + 4],
        [l.sx - w / 2 - 16, l.sy + h + 4],
        [l.sx, l.sy - h * 2 - 10],
        [l.sx, l.sy + h * 2 + 10],
      ];
      if (l.tier === 1) {
        // Último recurso (cidade/bairro fora da vista ou encostado na
        // borda): preso dentro da vista, na direção do lugar, com a
        // faixa do crédito, a alternância e os controles reservados —
        // o nome nunca renderiza cortado nem sob o crédito.
        const clampX = (x: number) =>
          Math.min(size.w - w / 2 - 4, Math.max(w / 2 + 4, x));
        const clampY = (y: number) =>
          Math.min(
            size.h - h / 2 - Math.max(32, panelInset + 8),
            Math.max(topInset + h / 2 + 4, y),
          );
        spots.push(
          [clampX(l.sx), clampY(l.sy)],
          [clampX(l.sx), clampY(l.sy - h - 8)],
          [clampX(l.sx), clampY(l.sy + h + 8)],
          // Desvia da faixa esquerda (alternância + crédito): entra à
          // direita dela, ainda na altura do lugar.
          [Math.max(clampX(l.sx), 168 + w / 2), clampY(l.sy)],
          [clampX(l.sx), size.h - panelInset - h / 2 - 80],
        );
      }
      for (const [cx, cy] of spots) {
        const box = { x: cx - w / 2, y: cy - h / 2, w, h };
        if (box.x < 2 || box.x + w > size.w - 2) continue;
        // Rodapé ocupado: crédito/alternância sempre; no foco, o
        // painel (recolhido ou expandido, altura medida) cobre ainda
        // mais — rótulo não entra aí nem cortado pela borda.
        if (
          box.y < topInset + 2 ||
          box.y + h > size.h - Math.max(26, panelInset + 4)
        )
          continue;
        if (
          focused &&
          Math.abs(cx - pinX) < w / 2 + 30 &&
          Math.abs(cy - pinY) < h / 2 + 30
        )
          continue;
        if (hitsObstacle(box)) continue;
        if (
          placed.some(
            (p) =>
              box.x < p.x + p.w + 4 &&
              box.x + w + 4 > p.x &&
              box.y < p.y + p.h + 2 &&
              box.y + h + 2 > p.y,
          )
        )
          continue;
        placed.push(box);
        out.push({
          name: l.name,
          tier: l.tier,
          street: l.street,
          x: cx,
          y: cy,
          font: l.street ? Math.max(10, font - 1) : font,
        });
        break;
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [labelsOn, area, size, view, visibleWidthM, focused, entries, clusters, badgeOffsets, panelInset, topInset, controlsTopInset]);

  // Selo nunca sai do mapa: pin de borda prensado no canto era empurrado
  // pelo leque de separação para fora da caixa (selo cortado/inalcançável
  // no celular — ex.: Hovercraft naufragado em Port Gellhorn, cartas da
  // borda oeste em Grassrivers). O centro do selo fica preso dentro da
  // vista; a linha guia continua ligando selo e ponto exato.
  const clampBadgePos = (x: number, y: number) =>
    size
      ? {
          x: Math.min(size.w - 19, Math.max(19, x)),
          // Selo nunca cai atrás de controles/sheet/painel.
          y: Math.min(
            size.h - panelInset - 16,
            Math.max(topInset + 16, y),
          ),
        }
      : { x, y };

  function zoomAt(px: number, py: number, factor: number) {
    if (!size) return;
    autoFrame.current = null;
    setView((v) => {
      if (!v) return v;
      const s = Math.min(maxScale(area), Math.max(minScale(size, imgRatio), v.s * factor));
      const ratio = s / v.s;
      return clampHere({ s, ox: px - (px - v.ox) * ratio, oy: py - (py - v.oy) * ratio });
    });
  }

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, e.deltaY < 0 ? 1.18 : 1 / 1.18);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const pts = pointers.current;
      if (!pts.has(e.pointerId) || !size) return;
      const prev = pts.get(e.pointerId);
      if (!prev) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) {
        const dx = e.clientX - prev.x;
        const dy = e.clientY - prev.y;
        gesture.current.moved += Math.abs(dx) + Math.abs(dy);
        if (gesture.current.moved > 6) {
          autoFrame.current = null;
          setView((v) => (v ? clampHere({ ...v, ox: v.ox + dx, oy: v.oy + dy }) : v));
        }
      } else if (pts.size === 2) {
        const [p1, p2] = [...pts.values()];
        if (!p1 || !p2) return;
        const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        const rect = boxRef.current?.getBoundingClientRect();
        if (gesture.current.pinchDist > 0 && rect) {
          zoomAt((p1.x + p2.x) / 2 - rect.left, (p1.y + p2.y) / 2 - rect.top, dist / gesture.current.pinchDist);
        }
        gesture.current.pinchDist = dist;
        gesture.current.moved += 10;
      }
    };
    const onUp = (e: PointerEvent) => {
      if (pointers.current.delete(e.pointerId) && gesture.current.moved > 6) {
        suppressClickUntil.current = Date.now() + 300;
      }
      if (pointers.current.size < 2) gesture.current.pinchDist = 0;
      if (pointers.current.size === 0) gesture.current.moved = 0;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  // Troca de região sem remontar (navegação anterior/próximo ou
  // Local 1↔2 de item multi-lugar cruzando regiões, ex.: Portal torre
  // em Key Lento → Reator 2 em Grassrivers): a escala da vista é
  // relativa à largura do recorte, então converte já no render para
  // manter a mesma largura visível em metros no recorte novo. Fora do
  // foco o efeito abaixo volta à visão da região; no foco, libera o
  // guard para recentralizar com o zoom convertido.
  const [renderArea, setRenderArea] = useState(area);
  if (renderArea !== area) {
    setRenderArea(area);
    if (view && selectedId) {
      // px/m constante: s é proporcional à largura do recorte.
      setView({
        ...view,
        s: (view.s * MAP_WIDTH_M[area]) / MAP_WIDTH_M[renderArea],
      });
    }
  }
  const prevArea = useRef(area);
  useEffect(() => {
    if (prevArea.current === area) return;
    prevArea.current = area;
    appliedFocus.current = null;
    // Troca de região nunca é silenciosa: aviso visível sobre o mapa.
    setAreaNotice(AREAS[area].label);
    const t = setTimeout(() => setAreaNotice(null), 2600);
    if (!selectedId && size) {
      autoFrame.current = "initial";
      autoFrameKey.current = "";
      setView(regionView(INITIAL_REGION[area], size, area, mapInsets));
    }
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area, selectedId, size]);

  // Modo foco: ao selecionar, centra no pin aproximando (ou mantendo o
  // zoom ao navegar entre itens); ao sair, volta para a camada completa
  // na mesma região. O guard por nonce evita que arrastar/zoom manual
  // dentro do foco seja desfeito a cada render.
  useEffect(() => {
    if (!selectedId) {
      const signalExit = showAllSignal !== showAllSignalSeen.current;
      if (signalExit) showAllSignalSeen.current = showAllSignal;
      if (keepViewSignal !== keepViewSignalSeen.current) {
        keepViewSignalSeen.current = keepViewSignal;
        keepViewOnExit.current = true;
      }
      if (prevSelected.current && size) {
        if (allPinsOnExit.current || signalExit || keepViewOnExit.current) {
          // "Ver todos os segredos/pins", voltar do navegador ou troca
          // de camada: NÃO tocar na vista — zoom (s) e centro (ox/oy)
          // ficam exatamente como estavam no foco, mesmo no zoom fundo
          // de ~200 m; só os pins da camada voltam a ser desenhados ao
          // redor (clusters conforme o zoom), sem trocar de camada,
          // sem ir para a lista e sem reenquadrar a região. Quem quer
          // a região inteira usa o botão "Mostrar todos" (Maximize).
          // O resize da transição (altura da caixa) também não toca
          // na vista: ver o efeito de resize do GameMap.
        } else {
          const saved = preFocusView.current;
          setView(
            saved && saved.area === area
              ? clampView(saved.view, size, area)
              : fitView(size, area, mapInsets),
          );
        }
      }
      if (
        !prevSelected.current ||
        keepViewOnExit.current ||
        allPinsOnExit.current ||
        signalExit
      ) {
        keepViewOnExit.current = false;
        allPinsOnExit.current = false;
        preFocusView.current = null;
      }
      prevSelected.current = null;
      appliedFocus.current = null;
      return;
    }
    prevSelected.current = selectedId;
    if (!size || !view || !focusCenter) return;
    // A altura do mapa cresce ao entrar no foco (painel recolhível):
    // incluir tamanho e sobreposição do painel na chave recentraliza o
    // pin na área visível nova (entrar no foco, recolher/expandir o
    // painel, trocar de item/lugar), sem desfazer pan/zoom manual
    // (nem tamanho nem painel mudam durante o gesto).
    const key = `${selectedId}:${selectedKey ?? ""}:${focusNonce}:${Math.round(size.w)}x${Math.round(size.h)}:${panelInset}`;
    if (appliedFocus.current === key) return;
    // Lugar selecionado ainda em outra região (troca de recorte a
    // caminho): não centrar no sub-pin irmão interpretado neste
    // recorte — espera a região trocar e o pin certo entrar. Defesa:
    // se o item já está nesta região, a chave está obsoleta (não é
    // trânsito) — centra pelo pin do item em vez de bloquear para
    // sempre.
    if (
      selectedKey &&
      !entries.some((e) => e.key === selectedKey) &&
      !entries.some((e) => e.id === selectedId)
    )
      return;
    const entry = selectedEntry();
    if (!entry) return;
    if (!preFocusView.current) preFocusView.current = { area, view };
    appliedFocus.current = key;
    let s = focusZoom ? Math.max(view.s, focusScale(area, entry.zone)) : view.s;
    // Lugar fora de todos os recortes (Farol, Sharktooth, Belville):
    // centra o pin na posição real e afasta até a borda coberta mais
    // próxima entrar na vista — contexto de direção/distância em vez
    // de azul sólido ao redor do pin. Ao voltar para um lugar dentro
    // do recorte, retoma o zoom de foco (~200 m).
    const offDist = coveredByExt(area, entry.x, entry.y)
      ? 0
      : offCropDistM(area, entry.x, entry.y);
    if (offDist > 0) {
      const targetWidthM = Math.min(4600, Math.max(420, offDist * 2.6));
      s = Math.min(s, MAP_WIDTH_M[area] / targetWidthM);
    } else if (lastFocusOffCrop.current) {
      s = Math.max(s, focusScale(area, entry.zone));
    }
    lastFocusOffCrop.current = offDist > 0;
    setView(
      clampView(
        {
          s,
          ox: focusCenter.x - (entry.x / 100) * size.w * s,
          oy: focusCenter.y - (entry.y / 100) * size.w * s * imgRatio,
        },
        size,
        area,
        { x: entry.x, y: entry.y },
      ),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, selectedKey, focusNonce, focusZoom, entries, size, view, area, panelInset, keepViewSignal, showAllSignal]);

  function onPointerDown(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest("[data-map-control]")) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) gesture.current.moved = 0;
  }
  function onKeyDown(e: React.KeyboardEvent) {
    if (!size) return;
    const step = 60;
    if (e.key === "+" || e.key === "=") zoomAt(size.w / 2, size.h / 2, 1.6);
    else if (e.key === "-") zoomAt(size.w / 2, size.h / 2, 1 / 1.6);
    else if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      const dx = e.key === "ArrowLeft" ? step : e.key === "ArrowRight" ? -step : 0;
      const dy = e.key === "ArrowUp" ? step : e.key === "ArrowDown" ? -step : 0;
      autoFrame.current = null;
      setView((v) => (v ? clampHere({ ...v, ox: v.ox + dx, oy: v.oy + dy }) : v));
    }
  }

  // Controles compactos (~40px, rótulo curto): o mapa fica com a tela e
  // nenhum botão cobre fileira de pins no celular.
  const controlBtn =
    "flex h-10 min-h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white backdrop-blur-sm";
  // Zoom +/− ancorado no pin em foco (não no centro da tela): o pin
  // fica parado e o mapa aproxima ao redor dele.
  const zoomAnchor = () => {
    if (!size) return null;
    const entry = selectedId ? selectedEntry() : undefined;
    if (entry && view) {
      return {
        x: view.ox + (entry.x / 100) * planeW,
        y: view.oy + (entry.y / 100) * planeH,
      };
    }
    return { x: (size.w - (fill ? 52 : 0)) / 2, y: topInset + Math.max(160, size.h - topInset - panelInset) / 2 };
  };

  return (
    <div className={fill ? "h-full w-full" : undefined}>
      <div
        ref={boxRef}
        role="application"
        aria-label={
          focused
            ? `Mapa do jogo de ${AREAS[area].label} em modo foco, mostrando só o item selecionado aproximado. Arrasta para mover, pinça ou usa os botões para zoom, ou toca em ${showAllLabel} para voltar a ver todos os pins da camada.`
            : `Mapa do jogo de ${AREAS[area].label}. Arrasta para mover, pinça ou usa os botões para zoom, toca num pin numerado para focar só nele.`
        }
        tabIndex={0}
        onScroll={(e) => {
          // A caixa é overflow-hidden, mas fatias/pins largos criam área
          // rolável: foco ou scrollIntoView num controle rolaria o mapa
          // por dentro e deslocaria pins e controles. Pan é só pelo view.
          e.currentTarget.scrollLeft = 0;
          e.currentTarget.scrollTop = 0;
        }}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onDoubleClick={(e) => {
          // Toque duplo nos controles (+/−/Mostrar todos) não é zoom do
          // mapa: sem este guard, tocar rápido no + também disparava o
          // zoom centrado no botão e o pin fugia do centro.
          if ((e.target as HTMLElement).closest("[data-map-control]")) return;
          const rect = boxRef.current?.getBoundingClientRect();
          if (rect) zoomAt(e.clientX - rect.left, e.clientY - rect.top, 1.5);
        }}
        className={`relative w-full cursor-grab touch-none select-none overflow-hidden bg-[#1d6f8e] active:cursor-grabbing ${
          fill
            ? "h-full min-h-0 rounded-none border-0 sm:rounded-[var(--radius)] sm:border sm:border-[var(--border)]"
            : `rounded-[var(--radius)] border border-[var(--border)] ${
                focused
                  ? "h-[calc(100svh-262px)] min-h-[340px] sm:h-[68svh] sm:max-h-[720px]"
                  : "h-[calc(100svh-268px)] max-h-[800px] min-h-[440px] sm:h-[74svh]"
              }`
        }`}
      >
        {view && size && (
          <>
            {/* Mapa em canvas do tamanho da tela (base + fatias nativas
                desenhadas só no retângulo visível, na escala do DPR).
                Antes eram <img> gigantes do tamanho do plano, que o
                Safari rasterizava só em parte — metade nítida, metade
                borrada, com emenda vertical no modo foco. */}
            <canvas
              ref={canvasRef}
              aria-hidden
              className="pointer-events-none absolute inset-0 h-full w-full"
              style={canvasFilter ? { filter: canvasFilter } : undefined}
            />
            {showPending && (
              <span
                role="status"
                className="absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/25 bg-black/65 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm"
                style={{ bottom: panelInset + 40 }}
              >
                {satPending ? "Carregando satélite…" : "Carregando mapa nítido…"}
              </span>
            )}
            <svg className="pointer-events-none absolute inset-0" width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden>
              {clusters.map((cluster) => {
                const off = badgeOffsets.get(cluster.key) ?? { dx: 0, dy: 0 };
                const rawBx = view.ox + cluster.cx + off.dx;
                const rawBy = view.oy + cluster.cy + off.dy;
                const clamped =
                  cluster.offCrop ||
                  (rawBx >= 0 && rawBx <= size.w && rawBy >= 0 && rawBy <= size.h)
                    ? clampBadgePos(rawBx, rawBy)
                    : { x: rawBx, y: rawBy };
                const bx = clamped.x;
                const by = clamped.y;
                // Cluster deslocado pela separação de selos: UMA linha
                // guia até o centro do grupo (não uma por pin — viraria
                // teia), para o selo nunca parecer pin em outro lugar.
                if (cluster.entries.length > 1) {
                  const ax = view.ox + cluster.cx;
                  const ay = view.oy + cluster.cy;
                  if (Math.hypot(bx - ax, by - ay) < 4) return null;
                  return (
                    <g key={cluster.key}>
                      <line x1={ax} y1={ay} x2={bx} y2={by} stroke="rgba(0,0,0,0.55)" strokeWidth={3.5} />
                      <line x1={ax} y1={ay} x2={bx} y2={by} stroke="rgba(255,255,255,0.95)" strokeWidth={1.8} strokeDasharray="4 2.5" />
                    </g>
                  );
                }
                // Linha guia SEMPRE que o selo não está sobre o ponto:
                // halo escuro + tracejado branco, visível sobre água e terra.
                return cluster.entries.map((entry) => {
                  const ax = view.ox + (entry.x / 100) * planeW;
                  const ay = view.oy + (entry.y / 100) * planeH;
                  if (Math.hypot(bx - ax, by - ay) < 4) return null;
                  return (
                    <g key={entry.key}>
                      <line x1={ax} y1={ay} x2={bx} y2={by} stroke="rgba(0,0,0,0.55)" strokeWidth={3.5} />
                      <line x1={ax} y1={ay} x2={bx} y2={by} stroke="rgba(255,255,255,0.95)" strokeWidth={1.8} strokeDasharray="4 2.5" />
                    </g>
                  );
                });
              })}
            </svg>
            {/* Nomes de lugares: sobre satélite e mapa do jogo, sob os
                pins. Halo escuro para ler sobre qualquer fundo. */}
            {placeLabels.map((l) => (
              <span
                key={`${l.name}-${l.x}-${l.y}`}
                aria-hidden
                className="pointer-events-none absolute whitespace-nowrap"
                style={{
                  left: l.x,
                  top: l.y,
                  transform: "translate(-50%, -50%)",
                  zIndex: 1,
                  fontSize: l.font,
                  fontWeight: l.tier === 1 ? 800 : l.tier === 2 ? 700 : 600,
                  fontStyle: l.street ? "italic" : "normal",
                  letterSpacing: l.tier === 1 ? "0.04em" : "0.01em",
                  textTransform: l.tier === 1 ? "uppercase" : "none",
                  color:
                    l.tier === 1
                      ? "rgba(255,255,255,0.96)"
                      : l.tier === 2
                        ? "rgba(255,244,214,0.95)"
                        : "rgba(232,243,240,0.88)",
                  textShadow:
                    "0 1px 2px rgba(0,0,0,0.9), 0 0 7px rgba(0,0,0,0.75), 1px 0 2px rgba(0,0,0,0.8), -1px 0 2px rgba(0,0,0,0.8)",
                }}
              >
                {l.name}
              </span>
            ))}
            {/* Ponto exato de cada pin: sempre visível, em qualquer zoom,
                mesmo dentro de um grupo. É ele que marca o local. */}
            {entries.map((entry) => {
              const screenX = view.ox + (entry.x / 100) * planeW;
              const screenY = view.oy + (entry.y / 100) * planeH;
              if (screenX < -16 || screenX > size.w + 16 || screenY < -16 || screenY > size.h + 16) return null;
              const isSel = isSelectedPin(entry);
              const dimmed = focused && entry.id === selectedId && !isSel;
              // Denso: ponto exato já está no canvas; DOM só para o
              // destaque do pin em foco (ping, anel de zona, contorno).
              if (dense && !isSel) return null;
              const dot = isSel ? 11 : dimmed ? 6 : 8;
              // Contorno de ~15 m ao redor do ponto no zoom fundo:
              // mostra a pegada de uma casa sem esconder o ponto.
              const contour = Math.min(46, Math.max(20, 15 * pxPerM));
              return (
                <span key={`dot-${entry.key}`}>
                  {isSel && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute h-11 w-11"
                      style={{ left: screenX, top: screenY, transform: "translate(-50%, -50%)", zIndex: 3 }}
                    >
                      <span className="block h-full w-full animate-ping rounded-full border-[3px] border-white/90" />
                    </span>
                  )}
                  {entry.zone && (
                    // Pin de zona: anel tracejado = área (habitat/loja),
                    // não ponto exato. No foco o anel abre para mostrar
                    // o entorno que deve ser procurado.
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{
                        left: screenX,
                        top: screenY,
                        width: isSel ? 104 : 52,
                        height: isSel ? 104 : 52,
                        border: `2px dashed ${entry.color}`,
                        background: "rgba(0,0,0,0.08)",
                        boxShadow: "0 0 0 1px rgba(0,0,0,0.35)",
                        zIndex: 1,
                      }}
                    />
                  )}
                  {(isSel || (visibleWidthM < 450 && !dimmed)) && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{
                        left: screenX,
                        top: screenY,
                        width: contour,
                        height: contour,
                        border: `2px solid ${isSel ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.55)"}`,
                        boxShadow: "0 0 0 1px rgba(0,0,0,0.45)",
                        zIndex: 2,
                      }}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (Date.now() < suppressClickUntil.current) return;
                      onPick(entry.id, entry.key);
                    }}
                    aria-label={`${entry.approx ? "Área de busca do pin" : "Centro do pin"} ${entry.label}: ${entry.title}${entry.place ? ` (${entry.place})` : ""}${entry.subCount && entry.subCount > 1 ? ` — local ${(entry.subIndex ?? 0) + 1} de ${entry.subCount}` : ""}${entry.approx ? " (pin aproximado)" : ""}`}
                    className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
                    style={{
                      left: screenX,
                      top: screenY,
                      width: 44,
                      height: 44,
                      minHeight: 44,
                      background: "transparent",
                      zIndex: isSel ? 4 : 1,
                    }}
                  >
                    <span
                      aria-hidden
                      className="block rounded-full"
                      style={{
                        width: dot,
                        height: dot,
                        background:
                          entry.state === "feito"
                            ? "var(--accent)"
                            : entry.state === "perdi"
                              ? "#8a8a8a"
                              : entry.color,
                        border: "2px solid #ffffff",
                        opacity: dimmed ? 0.5 : 1,
                        boxShadow: "0 0 0 1.5px rgba(0,0,0,0.65), 0 1px 4px rgba(0,0,0,0.6)",
                      }}
                    />
                  </button>
                </span>
              );
            })}
            {clusters.map((cluster) => {
              const off = badgeOffsets.get(cluster.key) ?? { dx: 0, dy: 0 };
              const rawX = view.ox + cluster.cx + off.dx;
              const rawY = view.oy + cluster.cy + off.dy;
              if (rawX < -24 || rawX > size.w + 24 || rawY < -24 || rawY > size.h + 24) return null;
              const { x: screenX, y: screenY } =
                cluster.offCrop ||
                (rawX >= 0 && rawX <= size.w && rawY >= 0 && rawY <= size.h)
                  ? clampBadgePos(rawX, rawY)
                  : { x: rawX, y: rawY };
              // Posição por transform (compositor/GPU), não left/top:
              // no pan, dezenas de selos se movem sem relayout a cada
              // frame — é o que mantém o arrasto liso com centenas de pins.
              const badgeStyle: React.CSSProperties = {
                minHeight: 0,
                left: 0,
                top: 0,
                transform: `translate3d(${screenX}px, ${screenY}px, 0) translate(-50%, -50%)`,
                willChange: "transform",
              };
              if (cluster.entries.length > 1) {
                const allDone = cluster.entries.every((e) => e.state === "feito");
                const names = cluster.entries.slice(0, 3).map((e) => e.title).join(", ");
                // Camada "Tudo": cluster de um grupo só herda a cor do
                // grupo; misto fica neutro (branco) para não fingir que
                // é de uma categoria só.
                const clusterGroup = cluster.entries[0]?.group;
                const singleGroup =
                  clusterGroup !== undefined &&
                  cluster.entries.every((e) => e.group === clusterGroup);
                const clusterColor = singleGroup
                  ? cluster.entries[0]!.color
                  : clusterGroup !== undefined
                    ? "#e8f3f0"
                    : "var(--accent)";
                const arrows = [
                  ...new Set(cluster.entries.map((e) => e.arrow).filter(Boolean)),
                ].join("");
                // Zoom dissolve? Só se no zoom máximo os pontos se
                // afastam o bastante para selos separados. Pins no
                // mesmo ponto (naufrágio, operação) e pins fora do
                // recorte (clampados na borda) nunca separam: tocar
                // abre a lista de escolha com todos os pins do grupo.
                const spreadAtMax =
                  view.s > 0 ? cluster.spread * (maxScale(area) / view.s) : 0;
                const opensChooser =
                  cluster.offCrop || spreadAtMax < 44 || view.s > maxScale(area) * 0.9;
                return (
                  <button
                    key={cluster.key}
                    type="button"
                    onClick={() => {
                      if (Date.now() < suppressClickUntil.current) return;
                      if (opensChooser) {
                        setClusterChooser({
                          title: cluster.offCrop
                            ? `${cluster.entries.length} pins fora do recorte ${arrows}`
                            : `${cluster.entries.length} pins neste ponto`,
                          entries: cluster.entries,
                        });
                      } else {
                        zoomAt(screenX, screenY, 2.2);
                      }
                    }}
                    aria-label={
                      cluster.offCrop
                        ? `Grupo de ${cluster.entries.length} pins fora do recorte, direção ${arrows} (${names}${cluster.entries.length > 3 ? "…" : ""}). Toca para escolher um pin.`
                        : opensChooser
                          ? `Grupo de ${cluster.entries.length} pins no mesmo ponto (${names}${cluster.entries.length > 3 ? "…" : ""}). Toca para escolher um pin.`
                          : `Grupo de ${cluster.entries.length} pins próximos (${names}${cluster.entries.length > 3 ? "…" : ""}). Toca para aproximar e separar.`
                    }
                    // Selo de GRUPO ≠ selo de item: pílula escura larga
                    // com ícone de camadas + contagem (item é círculo
                    // preenchido na cor do grupo com o número dele).
                    className="absolute flex h-[30px] min-w-[44px] items-center justify-center gap-1 rounded-full border-2 px-2 text-[11px] font-black shadow-lg"
                    style={{
                      ...badgeStyle,
                      background: "#06222b",
                      borderColor: clusterColor,
                      borderStyle: cluster.entries.every((e) => e.zone)
                        ? "dashed"
                        : "solid",
                      color: clusterColor,
                      zIndex: 3,
                    }}
                  >
                    {(() => {
                      const firstIcon = cluster.entries[0]?.icon;
                      const homogeneous =
                        firstIcon !== undefined &&
                        cluster.entries.every((e) => e.icon === firstIcon);
                      return homogeneous && firstIcon ? (
                        <TypeIcon kind={firstIcon} className="h-4 w-4 shrink-0" />
                      ) : (
                        <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      );
                    })()}
                    {allDone ? <Check className="h-3.5 w-3.5" aria-hidden /> : cluster.entries.length}
                    {arrows && <span aria-hidden>{arrows}</span>}
                  </button>
                );
              }
              const entry = cluster.entries[0];
              if (!entry) return null;
              const done = entry.state === "feito";
              const lost = entry.state === "perdi";
              const isSel = isSelectedPin(entry);
              const dimmed = focused && entry.id === selectedId && !isSel;
              const arrow = entry.arrow ?? "";
              // Zoom médio (largura visível até ~2,6 km) e foco: o selo
              // mostra o ícone do tipo com o número pequeno ao lado.
              // No zoom aberto da região fica só o número — ícone em
              // centenas de selos viraria confete ilegível.
              const showIcon =
                entry.icon !== undefined &&
                (isSel || (visibleWidthM > 0 && visibleWidthM <= 2600));
              const badgeSize = isSel ? 36 : dimmed ? 21 : showIcon ? 29 : 26;
              return (
                <button
                  key={cluster.key}
                  type="button"
                  onClick={() => {
                    if (Date.now() < suppressClickUntil.current) return;
                    onPick(entry.id, entry.key);
                  }}
                  aria-label={`Pin ${entry.label}: ${entry.title}${entry.place ? ` (${entry.place})` : ""}${entry.subCount && entry.subCount > 1 ? ` — local ${(entry.subIndex ?? 0) + 1} de ${entry.subCount}` : ""}${entry.approx ? " (pin aproximado)" : ""}${arrow ? ` (fora do recorte, direção ${arrow})` : ""}${done ? " (feito)" : lost ? " (perdido)" : ""}`}
                  aria-pressed={isSel}
                  className="absolute flex items-center justify-center gap-1 rounded-full border-2 px-1.5 font-black shadow-lg"
                  style={{
                    ...badgeStyle,
                    // Largura automática: rótulo de 3+ caracteres (ex.:
                    // carta 171) não vaza do círculo.
                    height: badgeSize,
                    minWidth: badgeSize,
                    fontSize: isSel ? 13 : dimmed ? 9 : smallPins ? 10 : 11,
                    opacity: dimmed ? 0.55 : 1,
                    background: done ? "var(--surface)" : lost ? "#3a3a3a" : entry.color,
                    borderColor: isSel ? "#ffffff" : "rgba(0,0,0,0.5)",
                    borderStyle: entry.zone || entry.approx ? "dashed" : "solid",
                    color: done ? "var(--accent)" : lost ? "#bbb" : "#04231a",
                    zIndex: isSel ? 5 : 2,
                  }}
                >
                  {done ? (
                    <Check className="h-3.5 w-3.5" aria-hidden />
                  ) : lost ? (
                    <X className="h-4 w-4" aria-hidden />
                  ) : showIcon && entry.icon ? (
                    <>
                      <TypeIcon
                        kind={entry.icon}
                        className={isSel ? "h-5 w-5 shrink-0" : "h-4 w-4 shrink-0"}
                      />
                      <span className={isSel ? "text-xs" : "text-[10px] leading-none"}>
                        {entry.label}
                      </span>
                    </>
                  ) : (
                    <>{entry.label}</>
                  )}
                  {arrow && <span aria-hidden>{arrow}</span>}
                </button>
              );
            })}
          </>
        )}
        {clusterChooser && !focused && (
          <div
            data-map-control
            role="dialog"
            aria-label={clusterChooser.title}
            className="absolute inset-x-2.5 z-30 flex flex-col overflow-hidden rounded-[var(--radius)] border border-white/25 bg-black/85 backdrop-blur-sm"
            style={{
              bottom: panelInset + 8,
              maxHeight: `calc(100% - ${topInset + panelInset + 16}px)`,
            }}
          >
            <div className="flex items-center gap-2 px-3 py-2">
              <Layers className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden />
              <p className="min-w-0 flex-1 text-sm font-extrabold text-white">
                {clusterChooser.title}
              </p>
              <button
                type="button"
                aria-label="Fechar lista de pins do grupo"
                onClick={() => setClusterChooser(null)}
                className="flex h-9 min-h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 text-white"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <ul
              className="overflow-y-auto px-1.5 pb-1.5"
              style={{ touchAction: "pan-y" }}
            >
              {clusterChooser.entries.map((entry) => (
                <li key={entry.key}>
                  <button
                    type="button"
                    onClick={() => {
                      setClusterChooser(null);
                      onPick(entry.id, entry.key);
                    }}
                    aria-label={`Pin ${entry.label}: ${entry.title}${entry.place ? ` (${entry.place})` : ""}${entry.arrow ? ` (fora do recorte, direção ${entry.arrow})` : ""}`}
                    className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left"
                  >
                    <span
                      aria-hidden
                      className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full border-2 px-1 text-[11px] font-black"
                      style={{
                        background:
                          entry.state === "feito"
                            ? "var(--surface)"
                            : entry.state === "perdi"
                              ? "#3a3a3a"
                              : entry.color,
                        borderColor: "rgba(0,0,0,0.5)",
                        borderStyle: entry.zone || entry.approx ? "dashed" : "solid",
                        color:
                          entry.state === "feito"
                            ? "var(--accent)"
                            : entry.state === "perdi"
                              ? "#bbb"
                              : "#04231a",
                      }}
                    >
                      {entry.state === "feito" ? (
                        <Check className="h-3.5 w-3.5" aria-hidden />
                      ) : entry.state === "perdi" ? (
                        <X className="h-4 w-4" aria-hidden />
                      ) : (
                        entry.label
                      )}
                      {entry.arrow ?? ""}
                    </span>
                    {entry.icon && (
                      <span
                        aria-hidden
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20"
                        style={{ color: entry.color }}
                      >
                        <TypeIcon kind={entry.icon} className="h-4.5 w-4.5" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-white">
                        {entry.title}
                      </span>
                      {entry.place && (
                        <span className="block truncate text-xs font-semibold text-white/70">
                          {entry.place}
                          {entry.subCount && entry.subCount > 1
                            ? ` · local ${(entry.subIndex ?? 0) + 1} de ${entry.subCount}`
                            : ""}
                          {entry.zone ? " · área" : ""}
                          {entry.approx ? " · aproximado" : ""}
                        </span>
                      )}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-white/60" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {focused && (onShowAll || onExitFocus) && (
          <button
            type="button"
            data-map-control
            aria-label={`${showAllLabel} da camada atual, saindo do foco sem sair do mapa`}
            onClick={() => {
              allPinsOnExit.current = true;
              (onShowAll ?? onExitFocus)?.();
            }}
            className="absolute left-2.5 top-2.5 z-10 flex h-11 min-h-11 items-center gap-1.5 rounded-full border border-white/35 bg-black/70 px-3.5 text-sm font-extrabold text-white shadow-lg backdrop-blur-sm"
          >
            <Layers className="h-5 w-5 shrink-0" aria-hidden />
            {showAllLabel}
          </button>
        )}
        <div
          className="absolute right-2.5 z-10 flex flex-col items-end gap-1.5"
          style={{ top: focused ? 10 : controlsTopInset + 8 }}
          data-map-control
        >
          <button type="button" aria-label="Aproximar o mapa" className={controlBtn} onClick={() => { const a = zoomAnchor(); if (a) zoomAt(a.x, a.y, 1.6); }}>
            <Plus className="h-5 w-5" aria-hidden />
          </button>
          <button type="button" aria-label="Afastar o mapa" className={controlBtn} onClick={() => { const a = zoomAnchor(); if (a) zoomAt(a.x, a.y, 1 / 1.6); }}>
            <Minus className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label={focused ? "Recentralizar no pin selecionado" : "Recentralizar o mapa"}
            className={controlBtn}
            onClick={() => {
              if (!size) return;
              const entry = selectedId ? selectedEntry() : undefined;
              if (entry && view && focusCenter) {
                let s = Math.max(view.s, focusScale(area, entry.zone));
                const offDist = coveredByExt(area, entry.x, entry.y)
                  ? 0
                  : offCropDistM(area, entry.x, entry.y);
                if (offDist > 0) {
                  const targetWidthM = Math.min(4600, Math.max(420, offDist * 2.6));
                  s = Math.min(s, MAP_WIDTH_M[area] / targetWidthM);
                }
                setView(
                  clampView(
                    {
                      s,
                      ox: focusCenter.x - (entry.x / 100) * size.w * s,
                      oy: focusCenter.y - (entry.y / 100) * size.w * s * imgRatio,
                    },
                    size,
                    area,
                    { x: entry.x, y: entry.y },
                  ),
                );
              } else {
                autoFrame.current = "initial";
                autoFrameKey.current = "";
                setView(regionView(INITIAL_REGION[area], size, area, mapInsets));
              }
            }}
          >
            <LocateFixed className="h-5 w-5" aria-hidden />
          </button>
          {!focused && (
            <button
              type="button"
              aria-label="Mostrar todos os pins da região inteira"
              className={controlBtn}
              onClick={() => {
                if (!size) return;
                autoFrame.current = "fit";
                autoFrameKey.current = "";
                setView(fitView(size, area, mapInsets));
              }}
            >
              <Maximize className="h-5 w-5" aria-hidden />
            </button>
          )}
          <button
            type="button"
            aria-label="Ajuda do mapa: o que significam os pins"
            aria-expanded={helpOpen}
            className="flex h-10 min-h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/65 text-sm font-black text-white backdrop-blur-sm"
            onClick={() => setHelpOpen((o) => !o)}
          >
            ?
          </button>
          <button
            type="button"
            aria-label={
              labelsOn
                ? "Ocultar nomes de lugares no mapa"
                : "Mostrar nomes de lugares no mapa"
            }
            aria-pressed={labelsOn}
            className={`flex h-10 min-h-10 w-10 items-center justify-center rounded-full border text-[13px] font-black backdrop-blur-sm ${
              labelsOn
                ? "border-[var(--accent)] bg-black/65 text-[var(--accent)]"
                : "border-white/25 bg-black/65 text-white/60"
            }`}
            onClick={toggleLabels}
          >
            Aa
          </button>
        </div>
        {helpOpen && (
          <div
            role="note"
            data-map-control
            className="absolute left-2.5 right-[60px] z-20 max-h-[70%] overflow-y-auto rounded-[var(--radius)] border border-white/25 bg-black/85 p-3 text-xs leading-relaxed text-white backdrop-blur-sm"
            style={{ top: focused ? 10 : controlsTopInset + 8 }}
          >
            <p>
              O <strong>pontinho com anel branco</strong> é o local do item; o{" "}
              <strong>selo redondo colorido</strong> é o rótulo dele (número =
              posição na lista da camada). Aproximando o zoom, o selo ganha o{" "}
              <strong>ícone do tipo</strong> (carta, flamingo, operação, animal…)
              com o número pequeno ao lado — o mesmo ícone dos chips, da lista e
              da ficha. A{" "}
              <strong>pílula escura</strong> é um grupo de
              pins (com o ícone do tipo quando o grupo é de um tipo só): o número é a contagem — toca para aproximar e separar, ou,
              quando os pins estão no mesmo ponto, para escolher um da lista.
            </p>
            <p className="mt-1.5">
              Selo com <strong>número e letra</strong> (4a, 4b, 4c) = item com
              mais de um lugar: cada letra é um lugar da cadeia/cópia, com check
              próprio — o item só fecha com todos os lugares obrigatórios
              marcados (cópia alternativa basta uma). No foco,
              os outros lugares aparecem esmaecidos e o painel navega entre eles
              ("Local 1 de 3"). Selo tracejado pequeno também marca lugar
              aproximado (a fonte dá a referência, não o ponto exato).
            </p>
            <p className="mt-1.5">
              <strong>Anel tracejado</strong> = pin de área (habitat de animal ou
              loja): a fonte dá a área, não um ponto exato — procura ao redor do
              pin e confere a referência na ficha. Seta no selo = o local continua
              fora do recorte (cada pin fica individual na borda, com a seta e
              a cor do grupo; os do mesmo canto abrem em leque com linha guia).
              No foco, lugar fora do recorte da região centra o pin na
              posição real — farol St. Lucia, Sharktooth e Belville têm
              cobertura própria de mapa/satélite além da borda; onde não
              há imagem, um selo mostra distância/direção da borda.
              Arrasta para
              mover; pinça ou Zoom para aproximar até as casas; no zoom
              fundo entra o satélite. Os{" "}
              <strong>nomes de lugares</strong> (cidade/bairro no zoom afastado;
              ruas, marcos e lojas no fundo) valem nas duas camadas — o botão{" "}
              <strong>Aa</strong> liga e desliga.
            </p>
            {dense && (
              <p className="mt-1.5">
                Na camada <strong>Tudo</strong>, a cor do selo redondo é o grupo
                (legenda nos chips sobre o mapa) e o número é o item dentro da
                camada dele. A pílula escura é contagem de grupo: borda branca
                mistura grupos, borda colorida é de um grupo só.
              </p>
            )}
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="mt-2 min-h-10 rounded-full border border-white/40 px-3 text-xs font-extrabold"
            >
              Fechar ajuda
            </button>
          </div>
        )}
        {focused &&
          (() => {
            const entry = selectedEntry();
            if (!entry) return null;
            const dist = coveredByExt(area, entry.x, entry.y)
              ? 0
              : offCropDistM(area, entry.x, entry.y);
            if (dist <= 0) return null;
            const dirWord: Record<string, string> = {
              "↖": "noroeste", "↑": "norte", "↗": "nordeste",
              "←": "oeste", "→": "leste",
              "↙": "sudoeste", "↓": "sul", "↘": "sudeste",
            };
            const distLabel =
              dist >= 1000
                ? `${(dist / 1000).toFixed(1).replace(".", ",")} km`
                : `${Math.round(dist)} m`;
            return (
              <span
                role="status"
                className="absolute left-2.5 top-[92px] z-10 max-w-[72%] rounded-2xl border border-[var(--amber)] bg-black/75 px-2.5 py-1 text-[11px] font-extrabold leading-snug text-white backdrop-blur-sm"
              >
                Fora do recorte do mapa · ~{distLabel} a{" "}
                {entry.arrow ? dirWord[entry.arrow] ?? "" : ""} da borda de{" "}
                {AREAS[area].label} — pin na posição real, sem imagem do
                lugar neste mapa
              </span>
            );
          })()}
        {areaNotice && (
          <span
            role="status"
            className="absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-[var(--accent)] bg-black/75 px-3.5 py-1.5 text-sm font-extrabold text-white backdrop-blur-sm"
            style={{ top: focused ? 56 : topInset + 8 }}
          >
            Região: {areaNotice}
          </span>
        )}
        {(!size || panelInset < size.h * 0.55) && (
        <div
          className="absolute left-2.5 z-10 flex overflow-hidden rounded-full border border-white/25 bg-black/65 backdrop-blur-sm"
          style={{ bottom: panelInset + 32 }}
          data-map-control
          role="group"
          aria-label="Camada do mapa no zoom fundo"
        >
          {(
            [
              { key: "satelite", label: "Satélite" },
              { key: "jogo", label: "Mapa" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              aria-pressed={mapLayer === opt.key}
              onClick={() => chooseMapLayer(opt.key)}
              className={`h-9 min-h-9 px-2 text-[10px] font-extrabold ${
                mapLayer === opt.key
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        )}
        {(!size || panelInset < size.h * 0.55) && (
        <span
          className="absolute left-2.5 z-10 rounded bg-black/55 px-1.5 py-0.5 text-[9px] font-semibold text-white/85"
          style={{ bottom: panelInset + 8 }}
        >
          {satActive
            ? "Satélite: tiles GTADB · map.gtadb.org"
            : "Mapa: tiles GTADB · map.gtadb.org"}
        </span>
        )}
        {view && size && pxPerM > 0 && panelInset < size.h * 0.55 && (
          <span
            aria-hidden
            className="absolute left-2.5 z-10 flex flex-col items-start gap-0.5 text-[9px] font-bold text-white/95"
            style={focused ? { top: 58 } : { bottom: panelInset + 76 }}
          >
            <span className="rounded bg-black/55 px-1.5 py-px">{scaleBarM >= 1000 ? `${scaleBarM / 1000} km` : `${scaleBarM} m`}</span>
            <span className="block h-[5px] rounded-sm border border-white/90 bg-black/40" style={{ width: Math.max(18, scaleBarM * pxPerM) }} />
          </span>
        )}
      </div>
      {/* Explicação do mapa só sob demanda, no botão "?" sobre o mapa. */}
    </div>
  );
}

/* ---------------- Navegação, estado persistido e foco ----------------
   Bloco reconstruído em 2026-12-14 a partir do bundle publicado e dos
   usos no restante do arquivo, após uma edição apagar o trecho entre o
   GameMap e o catálogo genérico. Comportamento e textos preservados. */

const TABS: Array<{ key: Tab; label: string; icon: typeof Home }> = [
  { key: "geral", label: "Início", icon: Home },
  { key: "capitulos", label: "Capítulos", icon: BookOpen },
  { key: "mapa", label: "Mapa", icon: MapIcon },
  { key: "colecionaveis", label: "Colecionáveis", icon: Layers },
  { key: "operacoes", label: "Operações", icon: Landmark },
  { key: "armas", label: "Armas", icon: Crosshair },
  { key: "garagem", label: "Garagem", icon: Car },
  { key: "carros", label: "Carros raros", icon: KeyRound },
  { key: "dinheiro", label: "Dinheiro", icon: Wallet },
  { key: "atividades", label: "Atividades", icon: Dumbbell },
  { key: "animais", label: "Animais", icon: PawPrint },
  { key: "eventos", label: "Eventos & Estilo", icon: Shirt },
  { key: "personagem", label: "Personagem", icon: Users },
  { key: "trofeus", label: "Troféus & Cheats", icon: Trophy },
  { key: "cem", label: "100%", icon: Flag },
  { key: "final", label: "Final", icon: Play },
];

const NAV_GROUPS: Array<{ label: string; tabs: Tab[] }> = [
  { label: "Principal", tabs: ["geral", "mapa", "colecionaveis", "capitulos"] },
  { label: "Jogar", tabs: ["final", "atividades", "eventos"] },
  { label: "Colecionar", tabs: ["animais", "armas"] },
  { label: "Economia", tabs: ["operacoes", "dinheiro", "garagem", "carros"] },
  { label: "Progresso", tabs: ["cem", "trofeus", "personagem"] },
];

const MOBILE_NAV = {
  mapa: { label: "Mapa", icon: MapIcon },
  geral: { label: "Detonado", icon: BookOpen },
  cem: { label: "Progresso", icon: Flag },
};

const LAYER_TAB: Record<CatalogLayer, Tab> = {
  operacoes: "operacoes",
  bancos: "operacoes",
  vaults: "operacoes",
  "armas-padrao": "armas",
  "armas-unicas": "armas",
  "lojas-armas": "armas",
  standouts: "carros",
  randy: "carros",
  especiais: "carros",
  album: "carros",
  garagens: "garagem",
  corridas: "atividades",
  "race-challenges": "atividades",
  tiro: "atividades",
  sinuca: "atividades",
  campos: "atividades",
  fliperamas: "atividades",
  academias: "atividades",
  pesca: "atividades",
  challenges: "atividades",
  animais: "animais",
  snapmatic: "animais",
  strangers: "eventos",
  styles: "eventos",
  bonus: "personagem",
  trofeus: "trofeus",
  cheats: "trofeus",
};

type RouteMode = "proximidade" | "guia";

interface PendingCrossRegion {
  itemId: string;
  targetArea: MapArea;
  place: string;
  kind: "next" | "prev" | "advance" | "done-next";
}

interface ContinueInfo {
  tab: Tab;
  title: string;
  detail: string;
  colType?: CollectibleType;
  colArea?: MapArea;
  colSelectedId?: string | null;
  area?: MapArea;
  selectedId?: string | null;
  catalogItemId?: string | null;
  // Camada do Mapa onde parou (Segredos ou Tudo) e item em foco no Tudo.
  mapMode?: "segredos" | "tudo";
  tudoSelectedId?: string | null;
}

const TAB_STORAGE_KEY = "detonado-vice-ultima-aba";
const CONTINUE_STORAGE_KEY = "detonado-vice-continuar";
const PERSISTED_STORAGE_KEY = "detonado-vice-estado-v1";

const PERSISTED_TAB_KEYS = new Set<string>(TABS.map((t) => t.key));
const PERSISTED_AREA_KEYS = new Set<string>(MAP_AREAS);
const PERSISTED_COL_TYPE_KEYS = new Set<string>([
  "cartas", "flamingos", "stunt-jumps", "pontes", "knife", "base", "subaq",
  "drones", "meditacoes", "kenton", "waink", "tattoo", "revistas", "decks",
  "caixas",
]);
const PERSISTED_LAYER_KEYS = new Set<string>([
  "operacoes", "bancos", "vaults", "armas-padrao", "armas-unicas",
  "lojas-armas", "standouts", "garagens", "corridas", "race-challenges",
  "tiro", "sinuca", "campos", "fliperamas", "academias", "pesca",
  "challenges", "animais", "snapmatic", "trofeus", "cheats", "bonus",
  "strangers", "styles", "randy", "especiais", "album",
]);
const PERSISTED_CATEGORY_KEYS = new Set<string>([
  "todas", "Easter egg", "Curiosidade", "Recompensa", "Colecionável", "Carro",
  "Alerta",
]);
const PERSISTED_STATE_FILTER_KEYS = new Set<string>([
  "todos", "pendente", "feito", "perdi", "disponivel", "talvez-perdido",
  "capitulo-3",
]);
const PERSISTED_ITEM_STATE_KEYS = new Set<string>(["todos", "pendente", "feito", "perdi"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanString(value: unknown, max = 200): string | undefined {
  return typeof value === "string" && value.length <= max ? value : undefined;
}

function cleanId(value: unknown): string | null | undefined {
  if (value === null) return null;
  return typeof value === "string" && /^[a-z0-9-_]{1,80}$/.test(value)
    ? value
    : undefined;
}

function cleanChapter(value: unknown): number | undefined {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
    ? value
    : undefined;
}

function cleanEnum<T extends string>(
  value: unknown,
  allowed: Set<string>,
): T | undefined {
  return typeof value === "string" && allowed.has(value)
    ? (value as T)
    : undefined;
}

interface PersistedState {
  tab?: Tab;
  area?: MapArea;
  stateFilter?: StateFilter;
  category?: Category | "todas";
  mapQuery?: string;
  selectedId?: string | null;
  // Camada do Mapa: "segredos" (de sempre) ou "tudo" (todos os pins da
  // região), com grupos ligados, filtro de estado, busca e foco próprios.
  mapMode?: "segredos" | "tudo";
  tudoGroups?: TudoGroup[];
  tudoState?: "todos" | ItemState;
  tudoQuery?: string;
  tudoSelectedId?: string | null;
  colType?: CollectibleType;
  colArea?: MapArea;
  colQuery?: string;
  colGroup?: string;
  colState?: "todos" | ItemState;
  colSelectedId?: string | null;
  colRouteMode?: RouteMode;
  playerChapter?: number;
  currentMission?: { chapter: number; name: string } | null;
  catalog?: Record<
    string,
    {
      layerKey: CatalogLayer;
      area: MapArea;
      query: string;
      group: string;
      stateFilter: "todos" | ItemState;
      selectedId: string | null;
      routeMode: RouteMode;
      tab?: Tab;
    }
  >;
}

function sanitizePersisted(value: unknown): PersistedState | null {
  if (!isRecord(value)) return null;
  if ("tab" in value && !cleanEnum<Tab>(value.tab, PERSISTED_TAB_KEYS)) {
    return null;
  }
  const out: PersistedState = {};
  out.tab = cleanEnum<Tab>(value.tab, PERSISTED_TAB_KEYS);
  out.area = cleanEnum<MapArea>(value.area, PERSISTED_AREA_KEYS);
  out.stateFilter = cleanEnum<StateFilter>(
    value.stateFilter,
    PERSISTED_STATE_FILTER_KEYS,
  );
  out.category = cleanEnum<Category | "todas">(
    value.category,
    PERSISTED_CATEGORY_KEYS,
  );
  out.mapQuery = cleanString(value.mapQuery);
  out.selectedId = cleanId(value.selectedId);
  out.mapMode =
    value.mapMode === "tudo" || value.mapMode === "segredos"
      ? value.mapMode
      : undefined;
  if (Array.isArray(value.tudoGroups)) {
    const allowed = new Set<string>(TUDO_GROUPS.map((g) => g.key));
    out.tudoGroups = value.tudoGroups.filter(
      (g): g is TudoGroup => typeof g === "string" && allowed.has(g),
    );
  }
  out.tudoState = cleanEnum<"todos" | ItemState>(
    value.tudoState,
    PERSISTED_ITEM_STATE_KEYS,
  );
  out.tudoQuery = cleanString(value.tudoQuery);
  out.tudoSelectedId = cleanId(value.tudoSelectedId);
  out.colType = cleanEnum<CollectibleType>(
    value.colType,
    PERSISTED_COL_TYPE_KEYS,
  );
  out.colArea = cleanEnum<MapArea>(value.colArea, PERSISTED_AREA_KEYS);
  out.colQuery = cleanString(value.colQuery);
  out.colGroup = cleanString(value.colGroup, 80);
  out.colState = cleanEnum<"todos" | ItemState>(
    value.colState,
    PERSISTED_ITEM_STATE_KEYS,
  );
  out.colSelectedId = cleanId(value.colSelectedId);
  out.colRouteMode =
    value.colRouteMode === "proximidade" || value.colRouteMode === "guia"
      ? value.colRouteMode
      : undefined;
  out.playerChapter = cleanChapter(value.playerChapter);
  if (value.currentMission === null) {
    out.currentMission = null;
  } else if (isRecord(value.currentMission)) {
    const chapter = cleanChapter(value.currentMission.chapter);
    const name = cleanString(value.currentMission.name, 120);
    if (chapter && name) out.currentMission = { chapter, name };
  }
  if (isRecord(value.catalog)) {
    const catalog: NonNullable<PersistedState["catalog"]> = {};
    for (const [key, raw] of Object.entries(value.catalog)) {
      if (key.length > 80 || !isRecord(raw)) continue;
      const layerKey = cleanEnum<CatalogLayer>(
        raw.layerKey,
        PERSISTED_LAYER_KEYS,
      );
      const area = cleanEnum<MapArea>(raw.area, PERSISTED_AREA_KEYS);
      if (!layerKey || !area) continue;
      catalog[key] = {
        layerKey,
        area,
        query: cleanString(raw.query) ?? "",
        group: cleanString(raw.group, 80) ?? "todos",
        stateFilter:
          cleanEnum<"todos" | ItemState>(
            raw.stateFilter,
            PERSISTED_ITEM_STATE_KEYS,
          ) ?? "todos",
        selectedId: cleanId(raw.selectedId) ?? null,
        routeMode: raw.routeMode === "guia" ? "guia" : "proximidade",
        tab: cleanEnum<Tab>(raw.tab, PERSISTED_TAB_KEYS),
      };
    }
    out.catalog = catalog;
  }
  return out;
}

function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(PERSISTED_STORAGE_KEY);
    if (!raw) return {};
    const clean = sanitizePersisted(JSON.parse(raw) as unknown);
    if (clean) return clean;
    window.localStorage.removeItem(PERSISTED_STORAGE_KEY);
    window.localStorage.removeItem(TAB_STORAGE_KEY);
  } catch {
    try {
      window.localStorage.removeItem(PERSISTED_STORAGE_KEY);
      window.localStorage.removeItem(TAB_STORAGE_KEY);
    } catch {
      // sem localStorage: abre no Início
    }
  }
  return {};
}

const PERSISTED: PersistedState =
  typeof window !== "undefined" ? loadPersistedState() : {};

function savePersistedState(patch: Partial<PersistedState>) {
  try {
    const current = loadPersistedState();
    window.localStorage.setItem(
      PERSISTED_STORAGE_KEY,
      JSON.stringify({ ...current, ...patch }),
    );
  } catch {
    // persistir estado é conveniência; nunca bloqueia a navegação
  }
}

function pageScrollY(): number {
  try {
    const root = document.querySelector(".hatch-space-root");
    return Math.max(
      window.scrollY || 0,
      document.scrollingElement?.scrollTop ?? 0,
      root?.scrollTop ?? 0,
    );
  } catch {
    return 0;
  }
}

function scrollPageTo(top: number, smooth = false) {
  try {
    const behavior = smooth ? "smooth" : "auto";
    document
      .querySelector(".hatch-space-root")
      ?.scrollTo({ top, behavior: behavior as ScrollBehavior });
    document.scrollingElement?.scrollTo({
      top,
      behavior: behavior as ScrollBehavior,
    });
    window.scrollTo({ top, behavior: behavior as ScrollBehavior });
  } catch {
    // rolagem é conveniência
  }
}

function scrollToAnchor(anchor: string, delayMs = 0) {
  window.setTimeout(() => requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const els = document.querySelectorAll(`[data-anchor="${anchor}"]`);
      for (const el of Array.from(els)) {
        const node = el as HTMLElement;
        // Lista dentro do bottom sheet: rola só o sheet até a linha,
        // sem rolar a página/mapa fullscreen por trás.
        const scroller = node.closest<HTMLElement>("[data-map-list-scroll]");
        if (scroller && scroller.offsetParent !== null) {
          const top =
            scroller.scrollTop +
            node.getBoundingClientRect().top -
            scroller.getBoundingClientRect().top -
            scroller.clientHeight / 2 +
            node.clientHeight / 2;
          scroller.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
          return;
        }
        if (node.offsetParent !== null || el === document.body) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
      }
      els[0]?.scrollIntoView({ behavior: "smooth", block: "center" });
    }),
  ), delayMs);
}

function tabInfo(key: Tab) {
  return TABS.find((t) => t.key === key) ?? TABS[0]!;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const ALERT_IDS = [
  "c3-snapmatic", "c3-laptop", "c3-revistas-bayside", "c3-yago", "c3-shayna",
  "c3-monty", "c3-gil", "c3-halifax", "c3-cartel",
];
const DEFAULT_DONE_IDS = ["c3-laptop", "vc-del-rio"];
const DEFAULT_LOST_IDS = ["bonus-shirley-s-rum-get-shirley-s-rum"];
const POST_1010_WARNING_IDS = new Set([
  "vc-mural-rockridge", "vc-mural-piker", "vc-mural-newquay",
  "vc-mural-crosstown", "vc-mural-ocean", "vc-southside",
]);
const MURAL_1010_IDS = [
  "vc-mural-rockridge", "vc-mural-piker", "vc-mural-newquay",
  "vc-mural-crosstown", "vc-mural-ocean",
];

// Cadeia 1010: marcar o post/murais/Cheetah sincroniza o passo
// correspondente da "Ordem segura — Capítulo 3" (e vice-versa).
function chain1010Writes(
  itemId: string,
  state: ItemState,
  doneIds: Set<string>,
): Array<{ itemId: string; state: ItemState }> {
  const stepState: ItemState = state === "feito" ? "feito" : "pendente";
  if (itemId === "ordem-cap3-2") {
    return [
      { itemId: "c3-snapmatic", state: stepState },
      { itemId, state: stepState },
    ];
  }
  if (itemId === "ordem-cap3-3") {
    return [
      ...MURAL_1010_IDS.map((id) => ({ itemId: id, state: stepState })),
      { itemId, state: stepState },
    ];
  }
  if (itemId === "ordem-cap3-4") {
    return [
      { itemId: "vc-southside", state: stepState },
      { itemId, state: stepState },
    ];
  }
  if (itemId === "c3-snapmatic") {
    return [
      { itemId, state },
      { itemId: "ordem-cap3-2", state: stepState },
    ];
  }
  if (MURAL_1010_IDS.includes(itemId)) {
    const all = MURAL_1010_IDS.every((id) =>
      id === itemId ? state === "feito" : doneIds.has(id),
    );
    return [
      { itemId, state },
      { itemId: "ordem-cap3-3", state: all ? "feito" : "pendente" },
    ];
  }
  if (itemId === "vc-southside") {
    return [
      { itemId, state },
      { itemId: "ordem-cap3-4", state: stepState },
    ];
  }
  return [{ itemId, state }];
}

const ORDEM_CAP3: Array<{
  id: string;
  text: string;
  links: Array<{ itemId: string; label: string }>;
}> = [
  { id: "ordem-cap3-1", text: "Salvar num slot separado agora.", links: [] },
  {
    id: "ordem-cap3-2",
    text: "Ler o post 1010 no Snapmatic logo após Dealer's Choice, antes de qualquer mural (foto antes de ler não conta).",
    links: [{ itemId: "c3-snapmatic", label: "Ficha do post 1010" }],
  },
  {
    id: "ordem-cap3-3",
    text: "Fotografar os 5 murais (Rockridge, Downtown ×2, Crosstown, Ocean Beach).",
    links: [
      { itemId: "vc-mural-rockridge", label: "Rockridge" },
      { itemId: "vc-mural-piker", label: "Downtown · Piker" },
      { itemId: "vc-mural-newquay", label: "Downtown · New Quay" },
      { itemId: "vc-mural-crosstown", label: "Crosstown" },
      { itemId: "vc-mural-ocean", label: "Ocean Beach" },
    ],
  },
  {
    id: "ordem-cap3-4",
    text: "Pegar o Cheetah na Southside Storage (código 1010); não registrar nem vender ainda (decisão pendente tua).",
    links: [{ itemId: "vc-southside", label: "Southside no mapa" }],
  },
  {
    id: "ordem-cap3-5",
    text: "Race Against Yago e Pick Up Shayna quando a ampulheta aparecer.",
    links: [
      { itemId: "c3-yago", label: "Race Against Yago" },
      { itemId: "c3-shayna", label: "Pick Up Shayna" },
    ],
  },
  {
    id: "ordem-cap3-6",
    text: "Salvar antes de The Missing Link (pistola 1922 do Monty) e de Safe Word (Kalinga .50 do Gil).",
    links: [
      { itemId: "c3-monty", label: "Pistola do Monty" },
      { itemId: "c3-gil", label: "Kalinga .50 do Gil" },
    ],
  },
  {
    id: "ordem-cap3-7",
    text: "Pegar as revistas de Bayside (Passion B.C. no banheiro; Two Pricks in the Bush na sala) antes da mudança / de The Cartel Heist.",
    links: [{ itemId: "c3-revistas-bayside", label: "Ficha das revistas" }],
  },
  {
    id: "ordem-cap3-8",
    text: "Save separado antes de Hidden Charges e de The Cartel Heist.",
    links: [{ itemId: "c3-cartel", label: "Ficha do save / limpeza" }],
  },
];

const COLLECTIBLE_TYPES: Array<{
  key: CollectibleType;
  label: string;
  color: string;
  goal: string;
  goalCount: number;
  how: string;
}> = [
  { key: "cartas", label: "Cartas", color: "#ffd166", goal: "15 de 18 conjuntos completos", goalCount: 15, how: "480 cartas em 18 conjuntos (477 com local publicado; as 3 Ed Comics sem local ficam sem pin e fora da conta). Para o 100% bastam 15 conjuntos — pulando três conjuntos de 36, fecha com 372 cartas. A carta conta ao pegar e continua contando depois de vender em penhor. Troféu Don't Touch My Deck: completar quaisquer 3 conjuntos (caminho curto: Backyard Wrestling, com 12, Delights, com 18, e um de 24). As 3 cartas do Starlet Motel (Vicki, Victor Maravilla e Bryson Powers) têm segunda cópia recuperável — cada uma mostra os dois pins. ⚠️ Guias divergem: um confirma os segundos locais; outro trata o Victor Maravilla como perdível no capítulo 2. Nenhum conjunto bloqueia o 100%. Como funciona: cada carta padrão tem um spawn fixo (o pin principal, em geral na coordenada dos arquivos do jogo) — esse é o lugar garantido. Caixas amarelas (caixas telefônicas amarelas) têm conteúdo aleatório por visita: carta, dinheiro ou joia; relato de carta numa caixa não é garantia, e dois jogadores abrindo a mesma caixa podem tirar itens diferentes. Carta duplicada não avança o conjunto e pode ser vendida em penhor. Farm relatado: a caixa amarela na sala de depósito do Fleeca Bank de Peacock Bay (entrada pelos fundos, ao lado da sala de segurança; pin do banco em Operações) respawna todo dia, testado pela GameRant — dormir custa massa muscular e um patch pode fechar o farm. As caixas mapeadas estão na camada Caixas amarelas." },
  { key: "flamingos", label: "Flamingos", color: "#ff7ab6", goal: "100 de 125", goalCount: 100, how: "Flamingos rosa de jardim com cocaína dentro: bico preto-e-branco quebra (bico preto-e-amarelo é decoração). Atire no corpo e pegue o pacote Half Brick (cerca de US$ 600; melhor preço relatado é com o Tyrone em La Perle, a partir do capítulo 3). O jogo não marca no mapa. Quebrar 50 libera o cheat Inflatable Flamingo. Dá para pular 25 — Mariana, Vice-Dale e Kelly somam 95. ⚠️ A numeração é convenção dos guias, não do jogo." },
  { key: "stunt-jumps", label: "Stunt Jumps", color: "#c792ff", goal: "Stunts: 300 de 397", goalCount: 300, how: "130 saltos de veículo nomeados. Os 397 stunts contam juntos, misturando os 4 tipos: quaisquer 300 fecham a meta do 100% e quaisquer 250 dão o troféu Cunning Stunts. Como os aéreos somam 267, o 100% exige no mínimo 33 saltos de veículo. O desafio opcional de cada salto não é necessário. ⚠️ The Hog House (nº 86) não tem local descrito nos guias; relatos dizem que o La Perle Parking Lot (nº 65) está bloqueado por obra." },
  { key: "pontes", label: "Voos sob pontes", color: "#7ac7ff", goal: "Stunts: 300 de 397", goalCount: 300, how: "202 voos sob pontes e viadutos — o tipo mais rápido de acumular stunts (300 para o 100%, 250 para o troféu Cunning Stunts). Voe de avião ou helicóptero por baixo da estrutura nomeada. Distribuição: Vice-Dale 67, Kelly 51, Mariana 35, Leonard 32 e Lummox 17." },
  { key: "knife", label: "Knife Flights", color: "#6ee7d8", goal: "Stunts: 300 de 397", goalCount: 300, how: "40 voos de faca entre prédios, todos em Vice City e Vice Beach (31 mais 9). Avião pequeno de lado, com as asas na vertical. Contam para os 300 stunts do 100%." },
  { key: "base", label: "Base Jumps", color: "#a8e063", goal: "Stunts: 300 de 397", goalCount: 300, how: "25 saltos de paraquedas de mastros, telhados e montanhas: passe pelos anéis e pouse no alvo (conta mesmo errando o tempo). Vice-Dale 22, Kelly 1 e Lummox 2. Três dividem o Tequesta Tides e dois, as Arcadia Towers — dá para encadear. Contam para os 300 stunts do 100%." },
  { key: "subaq", label: "Subaquáticas", color: "#4dd0e1", goal: "33 de 33 (sem folga)", goalCount: 33, how: "Todas as 33 são exigidas no 100%. Vá de barco, vista o equipamento de mergulho (na popa do barco amarelo do Kenton e no barco do Jason) e desça até o local — chegar já registra. Os pins desta camada são exatos, convertidos das coordenadas do jogo. Tubarões patrulham alguns pontos; a defesa é o arpão Arras, de Island Dreams. Seis naufrágios do Kenton contam aqui também." },
  { key: "drones", label: "Drones Top Fun", color: "#ffb340", goal: "42 de 42 (28 tempos vencidos + 14 conclusões)", goalCount: 42, how: "14 vans Top Fun, 3 provas cada. Vença o tempo da prova 1 para abrir a 2, e o da 2 para abrir a 3; a 3 só precisa terminar. Prêmios de US$ 750, US$ 1.500 e US$ 3.000 por van — US$ 73.500 no total. Troféu Top Fun: vencer 1 prova em cada van. ⚠️ Guias divergem na taxa de entrada: US$ 250 por van ou US$ 500 pelo QR. Táxi chega a todas, menos Dalton Island." },
  { key: "meditacoes", label: "Meditações", color: "#b39ddb", goal: "15 de 18 sessões", goalCount: 15, how: "10 pontos, 18 sessões: a varanda da casa do Jason (capítulo 1, 1 sessão), oito pontos ao ar livre com Jason e Lucia (16) e Ascent Mountain no fim (1). Cada sessão aumenta o Focus para sempre. Troféu Positive Mental Attitude ao marcar 17 sessões — a da varanda não é exigida. ⚠️ Se você pulou a varanda, guias relatam um ponto substituto a leste de Port Gellhorn no capítulo 2: nada do 100% nem do troféu se perde." },
  { key: "kenton", label: "Conjuntos do Kenton", color: "#e8c872", goal: "5 de 7 conjuntos", goalCount: 5, how: "41 relíquias em 7 conjuntos de mergulho, que abrem com Island Dreams. Detector de metais na roda de armas: gire devagar — verde indica a direção do tesouro; baús enterrados abrem com L2+R2 e X/A. Venda no balcão do Kenton em Key Lento (cerca de US$ 200 cada); entregar um lote libera os próximos locais. Nada é perdível. ⚠️ Bobcat Dive Site e Belpoint Strait abrem mais tarde, depois de Maritime Dispute no capítulo 3, segundo parte dos guias." },
  { key: "waink", label: "Escaneamentos WAiNK", color: "#8be9a8", goal: "100 de 108", goalCount: 100, how: "31 Landmarks, 35 Curiosities, 23 Sculptures, 4 Peewees e 15 No Flusher Tags: 108 no total. Escanear 100 dá o troféu You WAiNKer! e fecha a meta do 100%. Atalho: Landmarks, Curiosities, Sculptures e Peewees somam 93 — só 7 tags fecham os 100, então deixe as tags por último. ⚠️ Um guia lista 23 No Flusher Tags, então o total é disputado. A arte do Ahol e os murais 1010 não contam aqui." },
  { key: "tattoo", label: "Revistas de tatuagem", color: "#ff9e7a", goal: "Dentro dos 70 estilos de 79", goalCount: 17, how: "17 revistas para escanear com o WAiNK (D-pad ↑, mire e segure R1/RB); cada uma libera desenhos nos 11 estúdios e conta para os estilos descobertos (70 de 79 para o 100%). A ordem da lista é do sul para o norte: uma viagem coleta todas." },
  { key: "revistas", label: "Revistas e livros", color: "#f2e6a2", goal: "30 de 34", goalCount: 30, how: "27 publicações e 7 Book Swaps: 34 no total, e 30 bastam. Cada título só precisa ser lido uma vez e cópias contam — os locais listados são os permanentes. ⚠️ A Wizard Wang só tem a cópia do Starlet Motel (capítulo 2) detalhada nos guias; por isso a lista mostra 35 itens para uma meta de 30 de 34." },
  { key: "caixas", label: "Caixas amarelas", color: "#facc15", goal: "sem meta de 100% — 240 mapeadas", goalCount: 240, how: "Caixas amarelas (yellow loot boxes / caixas telefônicas amarelas) de conteúdo aleatório por visita: carta colecionável, dinheiro ou joia. Relato de carta numa caixa é só relato — outra visita pode dar outra carta, dinheiro ou joia; carta duplicada não avança o conjunto e pode ser vendida. Cobertura mapeada: 240 caixas do dataset aberto GTA6Help/openmap (CC BY 4.0, coordenadas em metros do jogo) — as contagens das fontes divergem (240 aqui; 257, 378 e 585 em outros guias), então 240 é cobertura, não total do jogo. Só 11 das 240 têm relato de carta registrado; a maioria é só o ponto da caixa. Marca 'aberta' para registrar que já passou nela — sem meta de 100%. Farm relatado: a caixa da sala de depósito do Fleeca de Peacock Bay respawna todo dia (ver Cartas)." },
  { key: "decks", label: "Cartões do Bret", color: "#d7a86e", goal: "15 de 15 (sem folga)", goalCount: 15, how: "Cartões de caça do Bret Vogel (Target Decks — não são decks de skate): encomendas de animais, só com o Jason, a partir de Veteran Hunted no capítulo 2. O Bret manda um cartão por vez, por mensagem. Só aceita carcaças em bom estado (Good ou Pristine): use a arma certa do cartão e atire nos pontos vermelhos do Focus. Total de cerca de US$ 94 mil com carcaças perfeitas, mais o Bret's Rebel no cartão 15. Troféu Fair Game ao caçar o primeiro animal único." },
];

const COLLECTIBLE_FICHA: Record<CollectibleType, { fazer: string; cem: string }> = {
  cartas: { fazer: "Pegue a carta neste local. Vender depois em penhor não tira da coleção.", cem: "Conta para completar este conjunto — o 100% pede 15 dos 18 conjuntos, então dá para pular 3 conjuntos inteiros." },
  flamingos: { fazer: "Atire no flamingo de bico preto-e-branco e pegue o pacote que cai (bico preto-e-amarelo é só decoração).", cem: "Conta para os 100 flamingos (de 125) que o 100% pede." },
  "stunt-jumps": { fazer: "Passe de veículo pela rampa e complete o salto. O desafio opcional de cada salto não é necessário.", cem: "Conta para os 300 stunts do 100% (de 397 no total, misturando saltos, voos sob pontes, knife flights e base jumps)." },
  pontes: { fazer: "Voe de avião ou helicóptero por baixo desta estrutura.", cem: "Conta para os 300 stunts do 100% (de 397 no total, misturando saltos, voos sob pontes, knife flights e base jumps)." },
  knife: { fazer: "Voe de avião pequeno de lado, com as asas na vertical, entre os prédios.", cem: "Conta para os 300 stunts do 100% (de 397 no total, misturando saltos, voos sob pontes, knife flights e base jumps)." },
  base: { fazer: "Pule de paraquedas, passe pelos anéis e pouse no alvo (conta mesmo errando o tempo).", cem: "Conta para os 300 stunts do 100% (de 397 no total, misturando saltos, voos sob pontes, knife flights e base jumps)." },
  subaq: { fazer: "Vá de barco, vista o equipamento de mergulho e desça até o local — chegar já registra.", cem: "Conta para o 100% — precisa das 33, sem folga." },
  drones: { fazer: "Na van Top Fun, pilote o drone nesta prova. Nas provas 1 e 2, vença o tempo par para abrir a próxima; a prova 3 só precisa terminar.", cem: "Conta para o 100% — precisa das 42 provas (28 tempos par + 14 conclusões)." },
  meditacoes: { fazer: "Sente-se no ponto e medite: segure L2+R2 para inspirar e solte para expirar, com os analógicos centrados.", cem: "Conta para as 15 sessões (de 18) que o 100% pede. Cada sessão também aumenta o Focus para sempre." },
  kenton: { fazer: "Mergulhe e procure com o detector de metais (na roda de armas): gire devagar — verde indica a direção do tesouro. Depois venda a relíquia ao Kenton em Key Lento.", cem: "Conta para completar este conjunto — o 100% pede 5 dos 7 conjuntos do Kenton." },
  waink: { fazer: "Escaneie com o WAiNK: D-pad ↑ para abrir, mire e segure R1/RB.", cem: "Conta para os 100 scans (de 108) que o 100% pede." },
  tattoo: { fazer: "Escaneie a revista com o WAiNK (D-pad ↑, mire e segure R1/RB) para liberar o desenho nos estúdios de tatuagem.", cem: "Conta para os 70 estilos descobertos (de 79) que o 100% pede." },
  revistas: { fazer: "Leia a publicação neste local. Cada título só precisa ser lido uma vez — cópias em outros lugares também contam.", cem: "Conta para as 30 publicações lidas (de 34) que o 100% pede." },
  caixas: { fazer: "Abra a caixa amarela: o conteúdo é aleatório por visita (carta, dinheiro ou joia). Relato de carta nesta caixa não é garantia.", cem: "Não conta para o 100% — é fonte aleatória de cartas/dinheiro/joias. Carta duplicada não avança o conjunto e pode ser vendida." },
  decks: { fazer: "Cace os animais do cartão (só com o Jason) e entregue as carcaças em bom estado (Good/Pristine) na Killtelligence Provisions do Bret.", cem: "Conta para o 100% — precisa dos 15 cartões do Bret, sem folga." },
};

const STUNT_TYPES: CollectibleType[] = ["stunt-jumps", "pontes", "knife", "base"];

interface CollectibleLocation extends ItemLocation {
  // Posição global do lugar no item (0-based) e se é cópia alternativa.
  index: number;
  alt: boolean;
  label: string;
  place: string;
}

// Lugares de um colecionável: registro multi-lugar (locations.ts)
// quando existe — inclui as 2ªs cópias do Starlet e as cópias
// alternativas relatadas — senão o pin principal (+ altPins legados).
function collectibleLocations(item: Collectible): CollectibleLocation[] {
  if (item.noLocation) return [];
  // Precisão do pin principal, alinhada ao selo da ficha: coordenada
  // dos arquivos do jogo (exact) ou conferido no marco (verified) =
  // borda sólida; sem nenhum dos dois = aproximado, borda tracejada.
  // Cópias alternativas mantêm a marcação de aproximado que já têm.
  const mainApprox = !item.exact && !item.verified && !item.coordDataset;
  const registered = ITEM_LOCATIONS[item.id];
  if (registered) {
    return registered.map((loc, index) => ({
      ...loc,
      ...(index === 0 ? { approx: mainApprox || undefined } : {}),
      index,
      alt: index > 0,
      label: index === 0 ? "pin principal" : "cópia alternativa",
      place: loc.name,
    }));
  }
  return [
    {
      area: item.area,
      x: item.x,
      y: item.y,
      name: AREAS[item.area].label,
      task: item.where,
      approx: mainApprox || undefined,
      index: 0,
      label: "pin principal",
      place: AREAS[item.area].label,
      alt: false,
    },
    ...(item.altPins ?? []).map((pin, i) => ({
      area: pin.area,
      x: pin.x,
      y: pin.y,
      name: pin.place,
      task: item.where,
      index: i + 1,
      label: pin.label,
      place: pin.place,
      alt: true,
    })),
  ];
}

function locationsInArea(
  item: Collectible,
  area: MapArea,
): CollectibleLocation[] {
  return collectibleLocations(item).filter((loc) => loc.area === area);
}

function locationInArea(
  item: Collectible,
  area: MapArea,
): CollectibleLocation | undefined {
  return locationsInArea(item, area)[0];
}

// Lugares de um segredo: registro multi-lugar ou o pin único atual.
function secretLocations(item: Item): ItemLocation[] {
  return itemLocations(
    item.id,
    item.pin > 0 && item.area !== "capitulo-3"
      ? {
          area: item.area,
          x: item.x,
          y: item.y,
          name: item.where,
          task: item.how,
          ...(item.exact ? { exact: true } : {}),
          ...(item.verified ? { verified: true } : {}),
          ...(item.approx ? { approx: true } : {}),
        }
      : null,
  );
}

// Índice do lugar a partir da chave do sub-pin ("item--loc-2" -> 1).
function parsePlaceKey(key: string | null, itemId: string): number | null {
  if (!key) return null;
  // Lugar com chave de progresso estável (subestações LPL): a chave do
  // sub-pin é a progressKey, não "item--loc-N" — resolve pela lista.
  const locations = ITEM_LOCATIONS[itemId];
  if (locations) {
    const idx = locations.findIndex(
      (_loc, i) => placeProgressId(itemId, i) === key,
    );
    if (idx >= 0) return idx;
  }
  const prefix = `${itemId}--loc-`;
  if (!key.startsWith(prefix)) return null;
  const n = Number(key.slice(prefix.length));
  return Number.isInteger(n) && n >= 1 ? n - 1 : null;
}

// Lugares de um item de catálogo/segredo: registro multi-lugar ou o
// pin único atual como lugar 1.
function itemLocations(
  itemId: string,
  fallback: {
    area: MapArea; x: number; y: number; name: string; task: string;
    exact?: boolean; approx?: boolean;
  } | null,
): ItemLocation[] {
  const registered = ITEM_LOCATIONS[itemId];
  if (registered) return registered;
  return fallback ? [fallback] : [];
}

function pinDistancePct(
  area: MapArea,
  a: { x: number; y: number },
  b: { x: number; y: number },
): number {
  return Math.hypot(b.x - a.x, (b.y - a.y) * MAP_RATIO[area]);
}

function formatPinDistance(dist: number): string {
  if (dist < 0.05) return "~<0,1% da largura do mapa";
  return `~${dist.toFixed(1).replace(".", ",")}% da largura do mapa`;
}

function chipBtnClass(active: boolean): string {
  return `min-h-11 rounded-full border px-3.5 py-2 text-sm font-bold ${
    active
      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
      : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
  }`;
}

const CARD_CLASS =
  "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5";

/* ---------------- Camada "Tudo" do Mapa ----------------
   Todos os pins da região de uma vez: segredos + 14 tipos de
   colecionável + camadas do catálogo com pin (operações/bancos/vaults,
   armas únicas e lojas, animais, atividades com local, strangers,
   garagens/Standouts, bônus). Mesmos ids, mesmas coordenadas e mesmo
   número de selo da camada de origem; a cor passa a ser a do grupo.
   Itens atrás de spoiler fechado não entram (nem o nome vaza). */
type TudoGroup =
  | "segredos"
  | "colecionaveis"
  | "operacoes"
  | "armas"
  | "animais"
  | "atividades"
  | "carros"
  | "outros";

const TUDO_GROUPS: Array<{
  key: TudoGroup;
  label: string;
  color: string;
  icon: TypeIconKind;
}> = [
  { key: "segredos", label: "Segredos", color: "#2ee6a8", icon: "segredo" },
  { key: "colecionaveis", label: "Colecionáveis", color: "#ffd166", icon: "colecionavel" },
  { key: "operacoes", label: "Operações", color: "#ff5a4e", icon: "operacao" },
  { key: "armas", label: "Armas", color: "#7ac7ff", icon: "arma-unica" },
  { key: "animais", label: "Animais", color: "#a3e635", icon: "animal" },
  { key: "atividades", label: "Atividades", color: "#c792ff", icon: "atividade" },
  { key: "carros", label: "Carros raros", color: "#fb923c", icon: "standout" },
  { key: "outros", label: "Outros", color: "#f472b6", icon: "pin" },
];

const TUDO_GROUP_COLOR: Record<TudoGroup, string> = Object.fromEntries(
  TUDO_GROUPS.map((g) => [g.key, g.color]),
) as Record<TudoGroup, string>;

function tudoGroupOfLayer(layer: CatalogLayer): TudoGroup {
  switch (layer) {
    case "operacoes":
    case "bancos":
    case "vaults":
      return "operacoes";
    case "armas-unicas":
    case "armas-padrao":
    case "lojas-armas":
      return "armas";
    case "animais":
    case "snapmatic":
      return "animais";
    case "randy":
    case "standouts":
    case "especiais":
      return "carros";
    case "corridas":
    case "race-challenges":
    case "tiro":
    case "sinuca":
    case "campos":
    case "fliperamas":
    case "academias":
    case "pesca":
    case "challenges":
      return "atividades";
    default:
      return "outros";
  }
}

const CATALOG_LAYER_LABEL: Record<CatalogLayer, string> = {
  operacoes: "Operações ilegais",
  bancos: "Bancos pequenos",
  vaults: "Cofres grandes",
  "armas-unicas": "Armas únicas",
  "armas-padrao": "Armas padrão",
  "lojas-armas": "Lojas de armas",
  standouts: "Standouts",
  garagens: "Garagens e casas",
  corridas: "Corridas",
  "race-challenges": "Provas contra o relógio",
  tiro: "Estandes de tiro",
  sinuca: "Sinuca",
  campos: "Golfe & minigolfe",
  fliperamas: "Video games",
  academias: "Academias",
  pesca: "Pesca",
  challenges: "Desafios",
  animais: "Animais (compêndio)",
  snapmatic: "Snapmatic Animals",
  strangers: "Strangers & Freaks",
  styles: "Estilos",
  bonus: "Bônus permanentes",
  trofeus: "Troféus",
  cheats: "Cheats",
  randy: "Lista do Randy",
  especiais: "Veículos especiais",
  album: "Álbum WAiNK",
};

interface TudoEntry {
  key: string;
  id: string;
  kind: "segredo" | "colecionavel" | "catalogo";
  group: TudoGroup;
  title: string;
  where: string;
  // "Cartas · Backyard Wrestling", "Operações ilegais · Kingfishers"…
  sub: string;
  area: MapArea;
  x: number;
  y: number;
  // Número do selo na camada de origem (pin do segredo, posição do
  // item na lista da camada na região).
  label: string;
  zone?: boolean;
  // Sub-pin de item multi-lugar (posição global + total) e tarefa do
  // lugar, para foco/ficha/lista mostrarem "Local 1 de 3".
  subIndex?: number;
  subCount?: number;
  placeName?: string;
  placeTask?: string;
  approx?: boolean;
  // Referência sem checklist (loja de armas): só mapa e ficha.
  reference?: boolean;
  genericKey?: string;
  // Ícone específico do tipo (carta, banco, animal…), não só o grupo:
  // é ele que vai no pin, na lista e na ficha do Tudo.
  icon: TypeIconKind;
  // Texto da ficha já montado nos campos curtos do padrão.
  detail: string;
  meta?: string;
  note?: string;
  subitems?: Array<{ id: string; label: string }>;
  linkItemId?: string;
  linkLabel?: string;
}

// Dobra só no celular: no desktop o conteúdo fica sempre visível.
function MobileFold({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-11 items-center gap-1.5 py-2 text-sm font-extrabold text-[var(--accent)] sm:hidden"
      >
        <span aria-hidden>{open ? "▾" : "▸"}</span>
        {label}
      </button>
      <div className={open ? "block" : "hidden sm:block"}>{children}</div>
    </div>
  );
}

function HomeAccordion({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-base font-extrabold leading-snug">{title}</span>
          {sub && (
            <span className="block text-sm leading-snug text-[var(--dim)]">{sub}</span>
          )}
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-[var(--accent)] transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>
      {open && (
        <div className="border-t border-[var(--border)] px-4 py-4">{children}</div>
      )}
    </section>
  );
}

function MiniBar({
  label,
  value,
  sub,
  pct,
  onOpen,
}: {
  label: string;
  value: string;
  sub: string;
  pct: number;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${label}: ${value}. Abrir seção`}
      className="block w-full rounded-[var(--radius)] px-2 py-2 text-left"
    >
      <span className="flex items-baseline justify-between gap-3">
        <span className="text-base font-extrabold">{label}</span>
        <span className="shrink-0 text-sm font-extrabold text-[var(--accent)]">
          {value}
        </span>
      </span>
      <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-[var(--border)]">
        <span
          className="block h-full rounded-full bg-[var(--accent)]"
          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
        />
      </span>
      <span className="mt-1 block text-xs font-semibold text-[var(--dim)]">{sub}</span>
    </button>
  );
}

const FOCUS_PANEL_KEY = "detonado-vice-foco-painel";

// Filtro de estado de um toque, sempre visível logo acima do mapa
// (antes morava abaixo do mapa, junto da lista: filtrar "só o que
// falta" exigia rolar a tela inteira). Sincroniza com os chips de
// estado da lista — é o mesmo filtro, só que ao alcance do polegar.
function StateSegmented({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (next: "todos" | ItemState) => void;
  label: string;
}) {
  const options: Array<{ key: "todos" | ItemState; text: string }> = [
    { key: "todos", text: "Tudo" },
    { key: "pendente", text: "Só o que falta" },
    { key: "feito", text: "Só o que já fiz" },
  ];
  return (
    <div
      className="flex overflow-hidden rounded-full border border-[var(--border)] bg-[var(--surface)]"
      role="group"
      aria-label={label}
    >
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          aria-pressed={value === opt.key}
          aria-label={`${label}: ${opt.text}`}
          onClick={() => onChange(opt.key)}
          className={`min-h-10 flex-1 whitespace-nowrap px-2 py-2 text-[13px] font-extrabold ${
            value === opt.key
              ? "bg-[var(--accent)] text-[var(--on-accent)]"
              : "text-[var(--dim)]"
          }`}
        >
          {opt.text}
        </button>
      ))}
    </div>
  );
}

type MapSheetState = "recolhido" | "meio" | "expandido";
const MAP_LIST_SHEET_KEY = "detonado-vice-mapa-lista";

// Bottom sheet da lista fora do foco: recolhido mostra contadores e o
// filtro de estado sem tirar o mapa da tela; meio/expandido revelam a
// lista rolável. Arrastar a alça sobe/desce um estado; tocar cicla.
// No desktop vira painel lateral/abaixo do mapa, sempre com a lista.
function MapListSheet({
  state,
  onStateChange,
  title,
  subtitle,
  headerExtra,
  children,
}: {
  state: MapSheetState;
  onStateChange: (next: MapSheetState) => void;
  title: string;
  subtitle: string;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
}) {
  const dragRef = useRef<{ y: number; dragged: boolean } | null>(null);
  const order: MapSheetState[] = ["recolhido", "meio", "expandido"];
  function step(dir: 1 | -1) {
    const idx = Math.min(2, Math.max(0, order.indexOf(state) + dir));
    onStateChange(order[idx] ?? "recolhido");
  }
  function cycle() {
    onStateChange(
      state === "recolhido" ? "meio" : state === "meio" ? "expandido" : "recolhido",
    );
  }
  const heightClass =
    state === "expandido"
      ? "h-[82svh]"
      : state === "meio"
        ? "h-[48svh]"
        : "h-[136px]";
  return (
    <section
      data-map-list-sheet
      aria-label={`Lista de itens do mapa: ${title}. ${subtitle}`}
      className={`fixed inset-x-0 bottom-safe-offset-15 z-30 flex flex-col overflow-hidden rounded-t-[20px] border-t border-[var(--border)] bg-[var(--surface)]/97 shadow-2xl backdrop-blur transition-[height] duration-300 ease-out sm:static sm:mt-4 sm:h-auto sm:max-h-none sm:rounded-[var(--radius)] sm:border sm:shadow-none lg:mt-0 lg:max-h-[calc(100svh-170px)] ${heightClass}`}
    >
      <div className="shrink-0 px-3 pb-2 pt-1.5">
        <button
          type="button"
          aria-expanded={state !== "recolhido"}
          aria-label={
            state === "recolhido"
              ? "Abrir lista de itens do mapa"
              : state === "meio"
                ? "Expandir lista de itens do mapa"
                : "Recolher lista de itens do mapa"
          }
          onClick={() => {
            if (dragRef.current?.dragged) {
              dragRef.current = null;
              return;
            }
            cycle();
          }}
          onPointerDown={(e) => {
            dragRef.current = { y: e.clientY, dragged: false };
            e.currentTarget.setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => {
            const drag = dragRef.current;
            if (!drag || drag.dragged) return;
            const dy = e.clientY - drag.y;
            if (Math.abs(dy) > 24) {
              drag.dragged = true;
              step(dy < 0 ? 1 : -1);
            }
          }}
          onPointerUp={() => {
            if (!dragRef.current?.dragged) dragRef.current = null;
          }}
          onPointerCancel={() => {
            dragRef.current = null;
          }}
          className="flex w-full touch-none flex-col items-center gap-1 pb-1 pt-0.5 text-[11px] font-extrabold text-[var(--dim)] sm:hidden"
          style={{ minHeight: 28 }}
        >
          <span aria-hidden className="h-1 w-10 rounded-full bg-[var(--border)]" />
          <span className="flex items-center gap-0.5">
            {state === "expandido" ? (
              <>Recolher lista <ChevronDown className="h-3.5 w-3.5" aria-hidden /></>
            ) : state === "meio" ? (
              <>Expandir lista <ChevronUp className="h-3.5 w-3.5" aria-hidden /></>
            ) : (
              <>Lista <ChevronUp className="h-3.5 w-3.5" aria-hidden /></>
            )}
          </span>
        </button>
        <div className="flex items-center gap-2">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-black leading-tight">
              {title}
            </span>
            <span className="block truncate text-xs font-semibold leading-tight text-[var(--dim)]">
              {subtitle}
            </span>
          </span>
          <button
            type="button"
            aria-expanded={state !== "recolhido"}
            aria-label={
              state === "recolhido"
                ? "Mostrar lista de itens"
                : state === "meio"
                  ? "Expandir lista de itens"
                  : "Recolher lista de itens"
            }
            onClick={cycle}
            className="flex min-h-10 shrink-0 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[13px] font-extrabold sm:hidden"
          >
            {state === "recolhido" ? "Lista" : state === "meio" ? "Expandir" : "Recolher"}
            {state === "expandido" ? (
              <ChevronDown className="h-4 w-4" aria-hidden />
            ) : (
              <ChevronUp className="h-4 w-4" aria-hidden />
            )}
          </button>
        </div>
        {headerExtra && <div className="mt-2">{headerExtra}</div>}
      </div>
      <div
        data-map-list-scroll
        className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4 sm:block lg:max-h-[calc(100svh-300px)] ${
          state === "recolhido" ? "hidden" : "block"
        }`}
        style={{ touchAction: "pan-y" }}
      >
        {children}
      </div>
    </section>
  );
}

// Painel do modo foco: recolhido é uma barra fina fixa sobre o mapa
// (nome, contador, Anterior/Próximo, Feito); expandido mostra avanço,
// próximo pendente e ficha resumida. A preferência fica no aparelho.
const SearchReturnContext = createContext<(() => void) | null>(null);

function FocusBar({
  title,
  summary,
  context,
  index,
  total,
  onPrev,
  onNext,
  onExit,
  doneLabel,
  onDone,
  doneDisabled,
  onUnmark,
  unmarkLabel,
  statusText,
  positionSub,
  routeMode,
  onRouteMode,
  routeInfo,
  crossPrompt,
  placeNav,
  layerToggle,
  shareId,
  detail,
  overlaySheet = false,
  icon,
  iconColor,
  cover,
}: {
  title?: string;
  summary?: string;
  // Contexto do lugar ("Vice City · Southside · perto de …") para
  // identificar a região sem depender só do mapa.
  context?: string;
  index: number;
  total: number;
  onPrev?: () => void;
  onNext?: () => void;
  onExit: () => void;
  doneLabel?: string;
  onDone?: () => void;
  doneDisabled?: boolean;
  // Item/lugar em foco já feito: botão para desmarcar (nenhuma
  // marcação é irreversível pela interface).
  onUnmark?: () => void;
  unmarkLabel?: string;
  statusText?: string;
  positionSub?: string;
  routeMode?: RouteMode;
  onRouteMode?: (mode: RouteMode) => void;
  routeInfo?: string;
  crossPrompt?: {
    text: string;
    confirmLabel: string;
    onConfirm: () => void;
    onCancel: () => void;
  };
  // Item multi-lugar: navegação entre os lugares do mesmo item
  // ("Local 1 de 3 — nome"), voando ao sub-pin mantendo o zoom.
  // Seletor de camada do Mapa (Segredos|Tudo) dentro do painel de
  // foco: no celular o seletor do topo sai da tela quando o mapa
  // entra em foco, e voltar para Segredos não pode exigir reiniciar.
  layerToggle?: {
    mode: "segredos" | "tudo";
    onChange: (mode: "segredos" | "tudo") => void;
  };
  placeNav?: {
    index: number;
    total: number;
    name: string;
    doneCount: number;
    onPrev?: () => void;
    onNext?: () => void;
  };
  // Deep link do pin em foco (#item=<id>): botão "Copiar link" na
  // ficha/painel abre direto neste item para quem recebe.
  shareId?: string;
  // Ficha completa dentro do próprio sheet (aba Mapa fullscreen):
  // expandido mostra tudo sem tirar o mapa da tela; no desktop a
  // ficha fica visível no painel lateral em qualquer estado.
  detail?: React.ReactNode;
  overlaySheet?: boolean;
  // Ícone do tipo ao lado do nome (mesmo do pin/lista/chip) e capa
  // (foto em destaque ou ícone grande) no topo do estado meio: clicar
  // no pin já mostra imagem, nome e ações, sem expandir o sheet.
  icon?: TypeIconKind;
  iconColor?: string;
  cover?: React.ReactNode;
}) {
  // Bottom sheet de três estados: recolhido (barra fina, mapa livre),
  // meio (onde + navegação + feito) e expandido (rota, ajuda, tudo).
  // Arrastar a alça sobe/desce um estado; tocar cicla. Preferência
  // guardada; valores antigos ("expandido"/"recolhido") migram direto.
  type SheetState = "recolhido" | "meio" | "expandido";
  const [sheet, setSheet] = useState<SheetState>(() => {
    // Clicar num pin/item abre a ficha já no meio: foto em destaque,
    // nome e ações visíveis sem precisar expandir. Só o "expandido"
    // salvo é respeitado; recolher continua sendo escolha do toque,
    // e avançar pela rota não reabre o painel (mesmo componente).
    try {
      return window.localStorage.getItem(FOCUS_PANEL_KEY) === "expandido"
        ? "expandido"
        : "meio";
    } catch {
      return "meio";
    }
  });
  const returnToSearch = useContext(SearchReturnContext);
  const expanded = sheet !== "recolhido";
  const [helpOpen, setHelpOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dragRef = useRef<{ y: number; dragged: boolean } | null>(null);
  const hasCross = Boolean(crossPrompt);
  useEffect(() => {
    if (hasCross) setSheet("expandido");
  }, [hasCross]);
  function setPanel(next: SheetState) {
    setSheet(next);
    try {
      window.localStorage.setItem(FOCUS_PANEL_KEY, next);
    } catch {
      // preferência é conveniência
    }
  }
  function stepPanel(dir: 1 | -1) {
    const order: SheetState[] = ["recolhido", "meio", "expandido"];
    const idx = Math.min(2, Math.max(0, order.indexOf(sheet) + dir));
    setPanel(order[idx] ?? "recolhido");
  }
  async function copyShareLink() {
    if (!shareId) return;
    const url = `${window.location.href.split("#")[0]}#item=${encodeURIComponent(shareId)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sem clipboard (permissão): o hash já está na barra pelo foco.
      setCopied(false);
    }
  }
  const copyLinkBtn = shareId ? (
    <button
      type="button"
      onClick={copyShareLink}
      aria-label={`Copiar link direto para ${title ?? "este pin"}`}
      className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[13px] font-extrabold"
    >
      {copied ? (
        <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden />
      ) : (
        <Link2 className="h-4 w-4" aria-hidden />
      )}
      {copied ? "Link copiado" : "Copiar link"}
    </button>
  ) : null;
  const position = index >= 0 ? `${index + 1} de ${total}` : "Modo foco";
  const placeNavBlock = placeNav ? (
    <div
      className="mt-2 flex items-center gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1.5"
      role="group"
      aria-label={`Lugares deste item: local ${placeNav.index + 1} de ${placeNav.total}, ${placeNav.name}. ${placeNav.doneCount} de ${placeNav.total} lugares feitos.`}
    >
      <button
        type="button"
        aria-label="Lugar anterior deste item"
        disabled={!placeNav.onPrev}
        onClick={placeNav.onPrev}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] disabled:opacity-35"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden />
      </button>
      <span className="min-w-0 flex-1 text-center">
        <span className="block truncate text-[13px] font-extrabold leading-tight" title={placeNav.name}>
          Local {placeNav.index + 1} de {placeNav.total} — {placeNav.name}
        </span>
        <span className="block text-[11px] font-bold leading-tight text-[var(--dim)]">
          {placeNav.doneCount} de {placeNav.total} lugares feitos · check por lugar
        </span>
      </span>
      <button
        type="button"
        aria-label="Próximo lugar deste item"
        disabled={!placeNav.onNext}
        onClick={placeNav.onNext}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] disabled:opacity-35"
      >
        <ChevronRight className="h-5 w-5" aria-hidden />
      </button>
    </div>
  ) : null;
  const layerToggleBlock = layerToggle ? (
    <div
      className="mt-2 flex gap-1.5"
      role="group"
      aria-label="Camada do mapa: Segredos ou Tudo"
    >
      {(
        [
          { key: "segredos", label: "Só Segredos" },
          { key: "tudo", label: "Tudo · todos os pins" },
        ] as Array<{ key: "segredos" | "tudo"; label: string }>
      ).map((opt) => (
        <button
          key={opt.key}
          type="button"
          aria-pressed={layerToggle.mode === opt.key}
          aria-label={
            opt.key === "segredos"
              ? "Ver só os Segredos no mapa, mantendo região, centro e zoom"
              : "Ver todos os pins no mapa (Tudo), mantendo região, centro e zoom"
          }
          onClick={() => layerToggle.onChange(opt.key)}
          className={`min-h-10 flex-1 rounded-full border px-3 py-2 text-[13px] font-extrabold ${
            layerToggle.mode === opt.key
              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
              : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  ) : null;
  const navBtn =
    "flex min-h-10 items-center gap-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-sm font-extrabold disabled:opacity-35";
  const iconBtn =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] disabled:opacity-35";
  return (
    <>
      <div
        className={`${
          overlaySheet
            ? "fixed inset-x-2 bottom-safe-offset-17 z-40 rounded-[20px] shadow-2xl sm:static sm:mt-0 sm:shadow-none lg:max-h-[calc(100svh-170px)] lg:overflow-y-auto"
            : "fixed inset-x-3 bottom-safe-offset-19 z-40 rounded-[var(--radius)] shadow-2xl sm:static sm:mt-3 sm:shadow-none"
        } overflow-y-auto border border-[var(--accent)] bg-[var(--surface)] px-3 pb-2.5 sm:max-h-none sm:overflow-visible lg:overflow-y-auto ${
          sheet === "expandido"
            ? overlaySheet
              ? "max-h-[calc(100svh-150px)]"
              : "max-h-[72svh]"
            : "max-h-[56svh]"
        }`}
        aria-label="Modo foco: navegação entre itens"
      >
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={
            sheet === "recolhido"
              ? "Expandir painel do foco: onde fica, navegação e feito"
              : sheet === "meio"
                ? "Expandir painel do foco por completo: rota e ajuda"
                : "Recolher painel do foco"
          }
          onClick={() => {
            if (dragRef.current?.dragged) {
              dragRef.current = null;
              return;
            }
            setPanel(
              sheet === "recolhido"
                ? "meio"
                : sheet === "meio"
                  ? "expandido"
                  : "recolhido",
            );
          }}
          onPointerDown={(e) => {
            dragRef.current = { y: e.clientY, dragged: false };
            e.currentTarget.setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => {
            const drag = dragRef.current;
            if (!drag || drag.dragged) return;
            const dy = e.clientY - drag.y;
            if (Math.abs(dy) > 24) {
              drag.dragged = true;
              stepPanel(dy < 0 ? 1 : -1);
            }
          }}
          onPointerUp={() => {
            if (!dragRef.current?.dragged) dragRef.current = null;
          }}
          onPointerCancel={() => {
            dragRef.current = null;
          }}
          className="flex w-full touch-none flex-col items-center gap-0.5 pb-1 pt-1.5 text-[11px] font-extrabold text-[var(--dim)]"
          style={{ minHeight: 30 }}
        >
          <span aria-hidden className="h-1 w-10 rounded-full bg-[var(--border)]" />
          <span className="flex items-center gap-0.5">
            {sheet === "expandido" ? (
              <>
                Recolher <ChevronDown className="h-3.5 w-3.5" aria-hidden />
              </>
            ) : sheet === "meio" ? (
              <>
                Mais detalhes <ChevronUp className="h-3.5 w-3.5" aria-hidden />
              </>
            ) : (
              <>
                Detalhes <ChevronUp className="h-3.5 w-3.5" aria-hidden />
              </>
            )}
          </span>
        </button>
        {returnToSearch && (
          <button type="button" onClick={returnToSearch}
            className="mb-1 flex min-h-11 w-full items-center gap-2 rounded-xl px-2 text-left text-sm font-bold text-[var(--accent)]">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Voltar aos resultados
          </button>
        )}
        {cover && sheet === "meio" && <div className="-mt-1">{cover}</div>}
        {!expanded ? (
          <>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Item anterior da lista"
              disabled={!onPrev}
              onClick={onPrev}
              className={iconBtn}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            {icon && (
              <span
                aria-hidden
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-2)]"
                style={{ color: iconColor ?? "var(--accent)" }}
              >
                <TypeIcon kind={icon} className="h-5.5 w-5.5" />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span
                className="block truncate text-sm font-extrabold leading-tight"
                title={title}
              >
                {title ?? "Modo foco"}
              </span>
              <span className="block text-[11px] font-bold leading-tight text-[var(--dim)]">
                {position}
                {positionSub === "rota por proximidade" ? " · rota" : ""}
              </span>
              {context ? (
                // Contexto em linha própria, sem truncar: é ele que diz
                // onde você está ("Vice City · Southside · perto de …").
                <span className="block text-[11px] font-extrabold leading-tight text-[var(--accent)]">
                  {context}
                </span>
              ) : null}
            </span>
            <button
              type="button"
              aria-label="Próximo item da lista"
              disabled={!onNext}
              onClick={onNext}
              className={iconBtn}
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
            {onDone && doneLabel ? (
              <button
                type="button"
                disabled={doneDisabled}
                onClick={onDone}
                aria-label={doneLabel}
                className="flex h-11 shrink-0 items-center gap-1.5 rounded-[var(--radius)] bg-[var(--accent)] px-3.5 text-sm font-extrabold text-[var(--on-accent)] disabled:opacity-50"
              >
                <Check className="h-4 w-4" aria-hidden />{" "}
                {doneLabel.startsWith("Aberta") ||
                doneLabel.includes("como aberta")
                  ? "Aberta"
                  : "Feito"}
              </button>
            ) : onUnmark ? (
              <button
                type="button"
                disabled={doneDisabled}
                onClick={onUnmark}
                aria-label={unmarkLabel ?? "Desmarcar como feito"}
                className="flex h-11 shrink-0 items-center gap-1.5 rounded-[var(--radius)] border border-[var(--accent)] px-3.5 text-sm font-extrabold text-[var(--accent)] disabled:opacity-50"
              >
                <Undo2 className="h-4 w-4" aria-hidden /> Desmarcar
              </button>
            ) : statusText ? (
              <span
                className="flex h-11 shrink-0 items-center gap-1 px-1 text-xs font-extrabold text-[var(--dim)]"
                title={statusText}
              >
                <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden />
                {statusText.includes("perdido")
                  ? "Perdido"
                  : statusText.includes("feito")
                    ? "Feito"
                    : statusText}
              </span>
            ) : null}
          </div>
          {placeNavBlock}
          {layerToggleBlock}
          </>
        ) : (
          <>
            <div className="mt-1 flex items-center gap-2">
              {icon && (
                <span
                  aria-hidden
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-2)]"
                  style={{ color: iconColor ?? "var(--accent)" }}
                >
                  <TypeIcon kind={icon} className="h-5 w-5" />
                </span>
              )}
              {title && (
                <p
                  className="min-w-0 flex-1 truncate text-base font-extrabold"
                  title={title}
                >
                  {title}
                </p>
              )}
              <button
                type="button"
                aria-expanded={helpOpen}
                aria-label="Como funciona o modo foco"
                onClick={() => setHelpOpen((o) => !o)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--dim)]"
                style={{ minHeight: 36 }}
              >
                <CircleHelp className="h-4 w-4" aria-hidden />
              </button>
            </div>
            {helpOpen && (
              <p className="mt-1 text-[13px] leading-snug text-[var(--dim)]">
                Foco: só este item no mapa, aproximado — pinça ou Zoom chega nas
                casas ao redor. Item com mais de um lugar mostra os sub-pins
                (4a, 4b…) esmaecidos e navega entre eles em "Local 1 de 3", com
                check por lugar. A referência exata (rua, prédio, andar) está em
                Onde, aqui e na ficha abaixo. O botão{" "}
                <strong className="text-[var(--text)]">
                  Ver todos os segredos/pins
                </strong>
                , no canto do mapa, sai do foco e volta a mostrar todos os
                pins da camada atual (só segredos em Segredos), sem trocar de
                camada; Anterior/Próximo seguem o avanço escolhido e Feito
                avança ao próximo pendente.
              </p>
            )}
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label="Item anterior da lista"
                disabled={!onPrev}
                onClick={onPrev}
                className={navBtn}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden /> Anterior
              </button>
              <span className="text-center text-sm font-bold leading-tight text-[var(--dim)]">
                {index >= 0 ? (
                  <>
                    Item {position}
                    <span className="block whitespace-nowrap text-[10px] font-semibold">
                      {positionSub ?? "da lista filtrada"}
                    </span>
                  </>
                ) : (
                  "Modo foco"
                )}
              </span>
              <button
                type="button"
                aria-label="Próximo item da lista"
                disabled={!onNext}
                onClick={onNext}
                className={navBtn}
              >
                Próximo <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
            {summary && (
              <p
                className="mt-1.5 flex items-start gap-1.5 text-[13px] font-semibold leading-snug text-[var(--dim)]"
                title={summary}
              >
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                  aria-hidden
                />
                <span>
                  <span className="line-clamp-2">
                    <strong className="text-[var(--text)]">Onde:</strong> {summary}
                  </span>
                  {context ? (
                    <span className="block font-bold text-[var(--accent)]">
                      {context}
                    </span>
                  ) : null}
                </span>
              </p>
            )}
            {placeNavBlock}
            {routeMode && onRouteMode && (
              <div
                className="mt-2 flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Modo de avanço da rota"
              >
                <span className="flex items-center text-[var(--dim)]" title="Avanço">
                  <Route className="h-4 w-4" aria-hidden />
                </span>
                {(
                  [
                    { key: "proximidade", label: "Rota por proximidade" },
                    { key: "guia", label: "Ordem do guia" },
                  ] as Array<{ key: RouteMode; label: string }>
                ).map((mode) => (
                  <button
                    key={mode.key}
                    type="button"
                    aria-pressed={routeMode === mode.key}
                    onClick={() => onRouteMode(mode.key)}
                    className={`rounded-full border px-2.5 py-1.5 text-xs font-bold ${
                      routeMode === mode.key
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                    }`}
                    style={{ minHeight: 36 }}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            )}
            {routeInfo && (
              <p
                className="mt-1.5 line-clamp-2 text-[13px] font-semibold leading-snug text-[var(--dim)]"
                aria-live="polite"
                title={routeInfo}
              >
                {routeInfo}
              </p>
            )}
            {crossPrompt && (
              <div
                role="alertdialog"
                aria-label="Confirmar troca de região"
                className="mt-2 rounded-[var(--radius)] border border-[var(--amber)] bg-[var(--surface-2)] p-2.5"
              >
                <p className="flex items-start gap-2 text-sm font-bold leading-snug">
                  <TriangleAlert
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--amber)]"
                    aria-hidden
                  />
                  {crossPrompt.text}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={crossPrompt.onConfirm}
                    className="min-h-10 rounded-[var(--radius)] bg-[var(--amber)] px-4 py-2 text-sm font-extrabold text-black"
                  >
                    {crossPrompt.confirmLabel}
                  </button>
                  <button
                    type="button"
                    onClick={crossPrompt.onCancel}
                    className="min-h-10 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 text-sm font-extrabold"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
            {layerToggleBlock}
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onExit}
                aria-label="Voltar à lista, mostrando todos os pins da camada"
                className="flex min-h-10 items-center gap-1.5 rounded-[var(--radius)] border border-[var(--border)] px-3.5 py-2 text-sm font-extrabold"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden /> Voltar à lista
              </button>
              {copyLinkBtn}
              {onDone && doneLabel ? (
                <button
                  type="button"
                  disabled={doneDisabled}
                  onClick={onDone}
                  className="flex min-h-10 flex-1 items-center justify-center gap-2 rounded-[var(--radius)] bg-[var(--accent)] px-3.5 py-2 text-sm font-extrabold text-[var(--on-accent)] disabled:opacity-50"
                >
                  <Check className="h-4 w-4" aria-hidden /> {doneLabel}
                </button>
              ) : onUnmark ? (
                <button
                  type="button"
                  disabled={doneDisabled}
                  onClick={onUnmark}
                  className="flex min-h-10 flex-1 items-center justify-center gap-2 rounded-[var(--radius)] border border-[var(--accent)] px-3.5 py-2 text-sm font-extrabold text-[var(--accent)] disabled:opacity-50"
                >
                  <Undo2 className="h-4 w-4" aria-hidden />{" "}
                  {unmarkLabel ?? "Desmarcar como feito"}
                </button>
              ) : statusText ? (
                <span className="flex flex-1 items-center justify-center text-sm font-bold text-[var(--dim)]">
                  {statusText}
                </span>
              ) : null}
            </div>
          </>
        )}
        {detail && (
          <div
            className={
              sheet !== "recolhido" ? "mt-3 block" : "mt-3 hidden sm:block"
            }
          >
            {detail}
          </div>
        )}
      </div>
      {!overlaySheet && (
      <div
        aria-hidden
        className={`${layerToggle ? (sheet === "expandido" ? (placeNav ? "h-[348px]" : "h-[288px]") : sheet === "meio" ? (placeNav ? "h-[300px]" : "h-[240px]") : placeNav ? "h-[244px]" : "h-[184px]") : sheet === "expandido" ? (placeNav ? "h-[300px]" : "h-[240px]") : sheet === "meio" ? (placeNav ? "h-[252px]" : "h-[192px]") : placeNav ? "h-[196px]" : "h-[136px]"} sm:hidden`}
      />
      )}
    </>
  );
}

// Toast de desfazer após "Feito — próximo pendente": reverte a
// marcação e volta o foco ao item/lugar anterior.
function UndoToast({
  label,
  onUndo,
  onClose,
}: {
  label: string;
  onUndo: () => void;
  onClose: () => void;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-3 bottom-safe-offset-24 z-50 mx-auto flex max-w-md items-center gap-2 rounded-[var(--radius)] border border-[var(--accent)] bg-[var(--surface)] px-3 py-2.5 shadow-lg sm:bottom-6"
    >
      <Check className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
      <span className="min-w-0 flex-1 truncate text-sm font-bold" title={label}>
        {label}
      </span>
      <button
        type="button"
        onClick={onUndo}
        className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-[var(--radius)] bg-[var(--accent)] px-3.5 py-2 text-sm font-extrabold text-[var(--on-accent)]"
      >
        <Undo2 className="h-4 w-4" aria-hidden /> Desfazer
      </button>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar aviso de desfazer"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius)] border border-[var(--border)]"
      >
        <X className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}

// Selo de item multi-lugar na lista: "3 locais" ou, com progresso
// parcial, "1 de 3 lugares".
function PlacesBadge({
  done,
  total,
  complete = false,
}: {
  done: number;
  total: number;
  complete?: boolean;
}) {
  if (total <= 1) return null;
  return (
    <span className="ml-1.5 inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--accent)] px-2 py-0.5 align-middle text-[11px] font-extrabold text-[var(--accent)]">
      <MapPin className="h-3 w-3" aria-hidden />
      {complete
        ? `${total} locais`
        : done > 0
          ? `${done} de ${total} lugares`
          : `${total} locais`}
    </span>
  );
}

// Lista de lugares na ficha do item multi-lugar: cada lugar tocável
// para focar no mapa e com checkbox próprio (check por lugar; o item
// só fecha com todos marcados).
function PlacesList({
  locations,
  currentIndex,
  stateOfPlace,
  onPick,
  onTogglePlace,
  isSavingPlace,
}: {
  locations: ItemLocation[];
  currentIndex: number;
  stateOfPlace: (index: number) => ItemState;
  onPick: (index: number) => void;
  onTogglePlace: (index: number, checked: boolean) => void;
  isSavingPlace?: (index: number) => boolean;
}) {
  if (locations.length <= 1) return null;
  const doneCount = locations.filter((_, i) => stateOfPlace(i) === "feito").length;
  const hasAlternative = locations.some((l) => l.altGroup);
  const allAlternative = locations.every((l) => l.altGroup);
  return (
    <fieldset className="mt-4">
      <legend className="text-sm font-extrabold">
        Lugares deste item ({doneCount} de {locations.length} feitos) — toca num
        lugar para focar no mapa; o check é por lugar
        {allAlternative
          ? ". São lugares alternativos: marcar qualquer um fecha o item"
          : hasAlternative
            ? ". Lugares alternativos (cópia/começo equivalente): marcar um deles basta para aquele passo"
            : ""}
        {locations.some((l) => l.randomBox)
          ? ". Lugar com selo de caixa amarela é relato de conteúdo aleatório, sem garantia da carta — o spawn garantido é o lugar da coordenada dos arquivos do jogo"
          : ""}
      </legend>
      <ol className="mt-2 space-y-1.5">
        {locations.map((loc, i) => {
          const st = stateOfPlace(i);
          const current = i === currentIndex;
          return (
            <li
              key={`${loc.area}-${i}`}
              className={`flex items-stretch gap-2 rounded-[var(--radius)] border px-2.5 py-2 ${
                current
                  ? "border-[var(--accent)] bg-[var(--surface-2)]"
                  : "border-[var(--border)] bg-[var(--surface-2)]"
              }`}
            >
              <label
                className="flex cursor-pointer items-center px-1"
                aria-label={
                  st === "feito"
                    ? `Desmarcar lugar ${i + 1} (${loc.name})`
                    : `Marcar lugar ${i + 1} (${loc.name}) como feito`
                }
              >
                <input
                  type="checkbox"
                  checked={st === "feito"}
                  disabled={isSavingPlace?.(i)}
                  onChange={(e) => onTogglePlace(i, e.target.checked)}
                  className="h-6 w-6 shrink-0 accent-[#2ee6a8]"
                />
              </label>
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-pressed={current}
                aria-label={`Focar no mapa: local ${i + 1} de ${locations.length}, ${loc.name}, em ${AREAS[loc.area].label}${loc.randomBox ? " (caixa amarela, conteúdo aleatório, relato sem garantia)" : ""}${loc.approx ? " (pin aproximado)" : loc.exact ? " (pin exato, coordenadas do jogo)" : loc.verified ? " (pin verificado no marco)" : ""}${st === "feito" ? " (feito)" : ""}`}
                className="min-w-0 flex-1 text-left"
              >
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span
                    aria-hidden
                    className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[11px] font-black text-[var(--on-accent)]"
                    style={loc.approx ? { border: "2px dashed rgba(0,0,0,0.55)" } : undefined}
                  >
                    {placeLetter(i)}
                  </span>
                  <span
                    className={`text-base font-extrabold leading-snug ${
                      st === "feito" ? "text-[var(--dim)] line-through" : ""
                    }`}
                  >
                    Local {i + 1} — {loc.name}
                  </span>
                  <span className="text-xs font-bold text-[var(--dim)]">
                    {AREAS[loc.area].label}
                    {loc.recommended ? " · Tenta aqui primeiro" : ""}
                    {loc.randomBox
                      ? " · Caixa amarela — conteúdo aleatório (relato)"
                      : ""}
                    {loc.approx
                      ? " · pin aproximado"
                      : loc.exact
                        ? " · Pin exato (coordenadas do jogo)"
                        : loc.verified
                          ? " · Pin verificado no marco"
                          : ""}
                    {current ? " · você está aqui" : ""}
                  </span>
                </span>
                <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
                  {loc.task}
                </span>
              </button>
              {loc.sourceUrl && (
                <a href={loc.sourceUrl} target="_blank" rel="noreferrer" className="mt-1 shrink-0 text-xs font-bold underline" aria-label={`Referência externa: ${loc.name}`}>Print</a>
              )}
              <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-[var(--dim)]" aria-hidden />
            </li>
          );
        })}
      </ol>
    </fieldset>
  );
}

function SpoilerPanel({
  title,
  description,
  revealLabel,
  onReveal,
}: {
  title: string;
  description: string;
  revealLabel: string;
  onReveal: () => void;
}) {
  return (
    <div className="rounded-[var(--radius)] border-2 border-dashed border-[var(--amber)] bg-[var(--surface)] p-6 text-center sm:p-8">
      <Lock className="mx-auto h-10 w-10 text-[var(--amber)]" aria-hidden />
      <h3 className="mt-3 text-xl font-black leading-tight sm:text-2xl">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--dim)]">{description}</p>
      <button
        type="button"
        onClick={onReveal}
        className="mt-4 rounded-[var(--radius)] bg-[var(--amber)] px-5 py-3 text-base font-extrabold text-black"
      >
        {revealLabel}
      </button>
    </div>
  );
}

const FICHA_LABELS = [
  "O que fazer", "Onde", "Recompensa", "Prazo", "100%", "Preço", "Custo",
  "Registro", "Venda", "Vagas", "Segurança", "Quando abre", "Código",
  "Spawn", "Registrar ou entregar", "Visual", "Nota",
  "Para desbloquear", "Efeito", "Grau", "Dica", "Atenção",
];

// Ficha em campos curtos: cada linha "Rótulo: texto" vira parágrafo com o
// rótulo em destaque; "Onde" entra na segunda posição se ainda não houver.
function FichaTexto({
  text,
  onde,
  className = "",
}: {
  text: string;
  onde?: string;
  className?: string;
}) {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (onde && !lines.some((line) => line.startsWith("Onde:"))) {
    lines.splice(Math.min(1, lines.length), 0, `Onde: ${onde}`);
  }
  return (
    <div className={className}>
      {lines.map((line, i) => {
        const label = FICHA_LABELS.find((l) => line.startsWith(`${l}:`));
        return (
          <p
            key={i}
            className="mt-1.5 text-base leading-relaxed text-[var(--dim)] first:mt-0"
          >
            {label ? (
              <>
                <strong className="font-extrabold text-[var(--text)]">
                  {label}:{" "}
                </strong>
                {line.slice(label.length + 1).trim()}
              </>
            ) : (
              line
            )}
          </p>
        );
      })}
    </div>
  );
}

/* ---------------- Foto indicativa da ficha ----------------
   Foto do item (arte da carta, render da arma/carro, arte da espécie) e,
   quando a fonte tem, foto do local. Sem foto: nada é renderizado (sem
   espaço reservado, sem ícone quebrado) e a ficha começa direto nos
   campos. Foto que falha ao carregar some silenciosamente. Toque amplia
   (lightbox). Genérica do tipo só entra rotulada como ilustração. */
function FichaFoto({
  itemId,
  genericKey,
  title,
  icon,
  iconColor,
  coverLabel,
  variant = "ficha",
}: {
  itemId: string;
  genericKey?: string;
  title: string;
  // Ícone do tipo: capa da ficha quando não há foto publicada (nunca
  // buraco nem imagem quebrada) e selo sobre a foto quando há.
  icon?: TypeIconKind;
  iconColor?: string;
  coverLabel?: string;
  // "cover" = topo do painel de foco (estado meio): foto em destaque
  // sem precisar expandir o sheet. "ficha" = foto completa no artigo.
  variant?: "ficha" | "cover";
}) {
  const entry = ITEM_PHOTOS[itemId];
  // Labels vêm dos dados e são preservados: ressalvas como "Modelo base:
  // … (sem foto do Standout publicada)" e "Um dos locais da revista"
  // precisam continuar visíveis mesmo com item + local lado a lado.
  const photos: ItemPhoto[] = entry
    ? [entry.item, entry.place].filter((p): p is ItemPhoto => Boolean(p))
    : genericKey && GENERIC_PHOTOS[genericKey]
      ? [GENERIC_PHOTOS[genericKey]]
      : [];
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set());
  const [open, setOpen] = useState<ItemPhoto | null>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open ]);
  const visible = photos.filter((p) => !failed.has(p.src));
  if (visible.length === 0) {
    if (!icon) return null;
    // Sem foto publicada: o ícone grande do tipo vira a capa da ficha,
    // na cor da camada/grupo — o item continua reconhecível de relance.
    return (
      <div
        aria-hidden
        className={`mt-3 flex flex-col items-center justify-center gap-1.5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] ${
          variant === "cover" ? "h-28" : "h-40"
        }`}
        style={{ color: iconColor ?? "var(--accent)" }}
      >
        <TypeIcon kind={icon} className={variant === "cover" ? "h-14 w-14" : "h-[72px] w-[72px]"} />
        {coverLabel && (
          <span className="px-3 text-center text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">
            {coverLabel}
          </span>
        )}
      </div>
    );
  }
  return (
    <>
      <div
        className={`mt-3 grid gap-2 ${
          visible.length > 1 ? "grid-cols-[1.55fr_1fr]" : "grid-cols-1"
        }`}
      >
        {visible.map((photo, photoIndex) => (
          <figure key={photo.src} className="min-w-0">
            <button
              type="button"
              onClick={() => setOpen(photo)}
              aria-label={`Ampliar foto: ${photo.label} — ${title}`}
              className="relative block w-full overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-black/40"
            >
              <img
                src={photo.src}
                alt={`${photo.label}: ${title}`}
                loading="lazy"
                decoding="async"
                onError={() =>
                  setFailed((prev) => new Set(prev).add(photo.src))
                }
                className={`w-full object-contain ${
                  variant === "cover"
                    ? photoIndex === 0
                      ? "h-28 sm:h-36"
                      : "h-28 sm:h-36"
                    : "aspect-[4/3]"
                }`}
              />
              {icon && photoIndex === 0 && (
                <span
                  aria-hidden
                  className="absolute left-2 top-2 flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-black/70"
                  style={{ color: iconColor ?? "#fff" }}
                >
                  <TypeIcon kind={icon} className="h-5 w-5" />
                </span>
              )}
            </button>
            <figcaption className="mt-1 flex flex-wrap items-baseline justify-between gap-x-2 text-xs font-semibold text-[var(--dim)]">
              <span>{photo.label} · toque para ampliar</span>
              <span>{photo.credit}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Foto ampliada: ${open.label} — ${title}`}
          className="fixed inset-0 z-[70] flex flex-col bg-black px-3 py-4 pb-safe pt-safe"
          onClick={() => setOpen(null)}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 text-sm font-extrabold text-white">
              {open.label} — {title}
              <span className="block text-xs font-semibold text-white/70">
                {open.credit}
              </span>
            </p>
            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label="Fechar foto ampliada"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/40 text-white"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <img
            src={open.src}
            alt={`${open.label}: ${title}`}
            onClick={(e) => e.stopPropagation()}
            onError={() => {
              setFailed((prev) => new Set(prev).add(open.src));
              setOpen(null);
            }}
            className="mt-3 min-h-0 w-full flex-1 object-contain"
          />
        </div>
      )}
    </>
  );
}

// Miniatura da lista: foto do item (na falta, a do local); sem foto
// publicada — ou se a imagem falhar — o ícone do tipo ocupa a caixa,
// na cor da camada/grupo. Caixa de tamanho fixo em todos os casos:
// nenhuma linha desloca nem fica com buraco. object-contain (não
// cover): a arte da carta é retrato e o cover cortava nome e rosto,
// fazendo a miniatura parecer outra carta.
function PhotoThumb({
  itemId,
  icon,
  iconColor,
}: {
  itemId?: string;
  icon?: TypeIconKind;
  iconColor?: string;
}) {
  const entry = itemId ? ITEM_PHOTOS[itemId] : undefined;
  const photo = entry?.item ?? entry?.place;
  const [failed, setFailed] = useState(false);
  if (!photo && !icon) return null;
  return (
    <span
      aria-hidden
      className="flex h-14 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border)] bg-black/40"
      style={{ color: iconColor ?? "var(--accent)" }}
    >
      {photo && !failed ? (
        <img
          src={photo.src}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      ) : icon ? (
        <TypeIcon kind={icon} className="h-7 w-7" />
      ) : null}
    </span>
  );
}

/* ---------------- Catálogo genérico (expansão) ----------------
   Operações, bancos/vaults, armas, Standouts e garagens compartilham a
   mesma mecânica dos colecionáveis: uma camada por vez no mapa, modo
   foco com rota por proximidade (padrão) ou ordem do guia, checklist
   persistente nos mesmos ids da tabela progress e troca de região só
   com confirmação. Itens de capítulo 4/5 ficam atrás do bloqueio de
   spoiler existente. */

// Estado de cada seção de catálogo guardado fora do componente: trocar de
// aba desmonta a seção, e voltar não pode perder camada, filtro, região
// nem o item em foco.
const catalogStateCache = new Map<
  string,
  {
    layerKey: CatalogLayer;
    area: MapArea;
    query: string;
    group: string;
    stateFilter: "todos" | ItemState;
    selectedId: string | null;
    routeMode: RouteMode;
    tab?: Tab;
  }
>(Object.entries(PERSISTED.catalog ?? {}));

interface CatalogLayerInfo {
  key: CatalogLayer;
  label: string;
  color: string;
  goal: string;
  goalCount?: number;
  how: string;
  // Substantivo da linha de contagem do mapa ("32 animais com habitat
  // em Key Lento"); sem ele, usa "pins".
  pinNoun?: string;
}

function CatalogSection({
  title,
  intro,
  layers,
  items: catalogItems,
  stateOf,
  placeStateOf,
  placesDoneOf,
  placeNeeded,
  nextNeededPlace,
  onSetState,
  onSetPlaceState,
  isSaving,
  spoilers,
  onRevealSpoiler,
  onNavigateTab,
  onOpenItem,
  focusRequest,
  onEnterFocus,
  onExitFocus,
  onClearFocus,
  visitTab,
  onVisit,
}: {
  title: string;
  intro: string;
  layers: CatalogLayerInfo[];
  items?: CatalogItem[];
  stateOf: (id: string) => ItemState;
  placeStateOf: (id: string, index: number) => ItemState;
  placesDoneOf: (id: string) => number;
  placeNeeded: (id: string, index: number) => boolean;
  nextNeededPlace: (id: string, current: number) => number;
  onSetState: (itemId: string, state: ItemState, onSuccess?: () => void) => void;
  onSetPlaceState: (
    itemId: string,
    placeIndex: number,
    state: ItemState,
    onSuccess?: () => void,
  ) => void;
  isSaving: (id: string) => boolean;
  spoilers: Set<string>;
  onRevealSpoiler: (key: string) => void;
  onNavigateTab?: (tab: Tab) => void;
  // Abre a ficha de outro item do catálogo (operação/loja) em foco.
  onOpenItem?: (item: CatalogItem) => void;
  // Pedido da busca global: abrir direto na ficha deste item, em foco.
  focusRequest?: { itemId: string; nonce: number } | null;
  // Entrada/troca no modo foco entra no histórico tipado do App.
  onEnterFocus?: (itemId: string) => void;
  // Saída do foco consome/ajusta a entrada do histórico (sem voltar morto).
  onExitFocus?: (itemId: string | null) => void;
  onClearFocus?: () => void;
  // Avisa o Início onde o jogador parou (camada/item), para o Continuar.
  visitTab?: Tab;
  onVisit?: (
    tab: Tab,
    info: { layerLabel: string; itemId: string | null; itemTitle: string | null },
  ) => void;
}) {
  const allCatalog = catalogItems ?? CATALOG_ITEMS;
  const locationsOf = (item: CatalogItem): ItemLocation[] =>
    itemLocations(
      item.id,
      item.area && item.x != null && item.y != null
        ? {
            area: item.area, x: item.x, y: item.y, name: item.where,
            task: item.detail,
            ...(item.exact ? { exact: true } : {}),
            ...(item.verified ? { verified: true } : {}),
            ...(item.approx ? { approx: true } : {}),
          }
        : null,
    );
  const cached = catalogStateCache.get(title);
  const [layerKey, setLayerKey] = useState<CatalogLayer>(() => {
    // Armas abria na camada Padrão (sem mapa); quem tinha essa camada
    // guardada pousa agora nas Únicas, que têm o mapa.
    if (cached?.layerKey === "armas-padrao" && layers[0]?.key === "armas-unicas") {
      return "armas-unicas";
    }
    return cached && layers.some((l) => l.key === cached.layerKey)
      ? cached.layerKey
      : layers[0]!.key;
  });
  const [area, setArea] = useState<MapArea>(() => {
    const initialLayer =
      cached?.layerKey === "armas-padrao" && layers[0]?.key === "armas-unicas"
        ? "armas-unicas"
        : cached && layers.some((l) => l.key === cached.layerKey)
          ? cached.layerKey
          : layers[0]!.key;
    const counts = new Map<MapArea, number>();
    for (const i of (catalogItems ?? CATALOG_ITEMS)) {
      if (i.layer === initialLayer && i.area) {
        counts.set(i.area, (counts.get(i.area) ?? 0) + 1);
      }
    }
    if (cached?.area && (counts.get(cached.area) ?? 0) > 0) return cached.area;
    let best: MapArea = "vice-city";
    let bestCount = -1;
    for (const a of MAP_AREAS) {
      const c = counts.get(a) ?? 0;
      if (c > bestCount) { best = a; bestCount = c; }
    }
    return best;
  });
  const [query, setQuery] = useState(cached?.query ?? "");
  const [group, setGroup] = useState(cached?.group ?? "todos");
  const [stateFilter, setStateFilter] = useState<"todos" | ItemState>(
    cached?.stateFilter ?? "todos",
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    cached?.selectedId ?? null,
  );
  const [selectedPlace, setSelectedPlace] = useState<number | null>(null);
  const [focus, setFocus] = useState({ nonce: 0, zoom: true });
  // Voltar do navegador sai do foco mantendo zoom/centro atuais (só os
  // pins da camada voltam a aparecer), igual ao botão sobre o mapa.
  const [showAllSignal, setShowAllSignal] = useState(0);
  const [routeMode, setRouteMode] = useState<RouteMode>(
    cached?.routeMode ?? "proximidade",
  );
  const [undoToast, setUndoToast] = useState<{
    id: number;
    label: string;
    undo: () => void;
  } | null>(null);
  useEffect(() => {
    if (!undoToast) return;
    const timer = window.setTimeout(() => setUndoToast(null), 8000);
    return () => window.clearTimeout(timer);
  }, [undoToast]);

  const prevSelectedRef = useRef(selectedId);
  useEffect(() => {
    if (selectedId !== null && prevSelectedRef.current !== selectedId) {
      onEnterFocus?.(selectedId);
    }
    prevSelectedRef.current = selectedId;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);
  // Limpar a seleção por filtro/região/camada também consome a entrada
  // de foco do histórico — nada de "voltar morto" depois.
  function clearFocusLocal() {
    if (selectedId !== null) onClearFocus?.();
    setSelectedId(null);
    setSelectedPlace(null);
  }

  // Botão voltar do navegador com item em foco: sai do foco mantendo
  // camada, filtro, região, zoom e centro atuais — só os pins da
  // camada voltam a ser desenhados ao redor, sem reenquadrar a região
  // nem cair na lista (mesmo comportamento do Mapa Segredos/Tudo).
  useEffect(() => {
    const onExit = (e: Event) => {
      const detail = (e as CustomEvent<{ tab?: Tab }>).detail;
      if (detail?.tab && visitTab && detail.tab !== visitTab) return;
      setShowAllSignal((n) => n + 1);
      setSelectedId(null);
      setSelectedPlace(null);
      setPendingCross(null);
      setHistory([]);
      requestAnimationFrame(() =>
        mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    };
    window.addEventListener("detonado-exit-focus", onExit);
    return () => window.removeEventListener("detonado-exit-focus", onExit);
  }, []);

  useEffect(() => {
    catalogStateCache.set(title, {
      layerKey, area, query, group, stateFilter, selectedId, routeMode,
      tab: visitTab,
    });
    savePersistedState({
      catalog: Object.fromEntries(catalogStateCache.entries()),
    });
    if (visitTab && onVisit) {
      const item = selectedId
        ? allCatalog.find((i) => i.id === selectedId)
        : undefined;
      // Item atrás de spoiler fechado não vaza nome para o Continuar.
      const safe = item && !(item.spoiler && !spoilers.has(item.spoiler));
      onVisit(visitTab, {
        layerLabel: layers.find((l) => l.key === layerKey)?.label ?? title,
        itemId: safe ? item.id : null,
        itemTitle: safe ? item.title : null,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, layerKey, area, query, group, stateFilter, selectedId, routeMode]);

  // Busca global apontou para um item desta seção: troca a camada, limpa
  // os filtros que esconderiam o item e entra no modo foco nele.
  const focusNonceSeen = useRef(0);
  useEffect(() => {
    if (!focusRequest || focusRequest.nonce === focusNonceSeen.current) return;
    focusNonceSeen.current = focusRequest.nonce;
    const item = allCatalog.find((i) => i.id === focusRequest.itemId);
    if (!item || !layers.some((l) => l.key === item.layer)) return;
    setLayerKey(item.layer);
    setQuery("");
    // Item sem pin só entra na lista pelo grupo dele (senão a ficha abre
    // sem linha correspondente e o contador do foco fica órfão).
    setGroup(item.area ? "todos" : item.group);
    setStateFilter("todos");
    const locations = locationsOf(item);
    const startIndex = catalogStartIndex(locations, item.area);
    if (locations[startIndex]) setArea(locations[startIndex].area);
    setSelectedId(item.id);
    setSelectedPlace(locations.length > 1 ? startIndex : null);
    setFocus((f) => ({ nonce: f.nonce + 1, zoom: true }));
    setPendingCross(null);
    setHistory([]);
    requestAnimationFrame(() =>
      mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequest]);
  const [pendingCross, setPendingCross] = useState<
    (PendingCrossRegion & { placeIndex?: number }) | null
  >(null);
  const [history, setHistory] = useState<
    Array<{ id: string; area: MapArea; placeIndex?: number }>
  >([]);
  const mapRef = useRef<HTMLDivElement>(null);

  const layer = layers.find((l) => l.key === layerKey) ?? layers[0]!;
  const allItems = useMemo(
    () => allCatalog.filter((i) => i.layer === layerKey),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [layerKey],
  );
  const unlocked = useMemo(
    () => allItems.filter((i) => !i.spoiler || spoilers.has(i.spoiler)),
    [allItems, spoilers],
  );
  const lockedSpoilers = useMemo(
    () =>
      [...new Set(allItems.map((i) => i.spoiler).filter(Boolean))].filter(
        (k) => k && !spoilers.has(k),
      ) as Array<"cap-4" | "cap-5">,
    [allItems, spoilers],
  );
  const layerLocked = unlocked.length === 0 && lockedSpoilers.length > 0;
  const hasPins = unlocked.some((i) => i.area && i.x != null);

  const groups = useMemo(() => {
    const map = new Map<string, { done: number; total: number }>();
    for (const i of unlocked) {
      if (i.countsForGoal === false) continue;
      const g = map.get(i.group) ?? { done: 0, total: 0 };
      g.total += 1;
      if (stateOf(i.id) === "feito") g.done += 1;
      map.set(i.group, g);
    }
    return [...map.entries()].map(([name, v]) => ({ name, ...v }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked, stateOf]);

  const goalItems = unlocked.filter((i) => i.countsForGoal !== false);
  const doneCount = goalItems.filter((i) => stateOf(i.id) === "feito").length;
  const progressGoal = layer.goalCount ?? goalItems.length;
  const progressNote = (() => {
    if (layerKey === "operacoes") {
      const subs = goalItems.flatMap((i) => i.subitems ?? []);
      const subsDone = subs.filter((s) => stateOf(s.id) === "feito").length;
      const groupsDone = groups.filter((g) => g.done > 0).length;
      return `${doneCount}/39 operações · itens-chave ${subsDone}/${subs.length} · Pest Control: ${groupsDone}/9 grupos com 1 operação limpa`;
    }
    if (layerKey === "garagens") {
      const buy = unlocked.filter((i) => i.group === "Compráveis (8)");
      const buyDone = buy.filter((i) => stateOf(i.id) === "feito").length;
      return `Compráveis ${buyDone}/8 (Little Boxes) · ${doneCount}/${goalItems.length} no total da camada`;
    }
    if (layerKey === "lojas-armas") {
      return `${unlocked.length} lojas/estandes com pin · estoque padrão varia por loja`;
    }
    return `${doneCount}/${goalItems.length} marcados · meta: ${layer.goal}`;
  })();

  const matchesSearch = (i: CatalogItem, q: string) =>
    `${i.title} ${i.group} ${i.where} ${i.detail} ${locationsOf(i)
      .map((l) => `${l.name} ${AREAS[l.area].label}`)
      .join(" ")}`
      .toLowerCase()
      .includes(q);

  // Contagens por região respeitam grupo/estado/busca ativos: o número
  // do botão da região é o número de pins que o mapa desenha nela.
  const areaCounts = useMemo(() => {
    const out = {} as Record<MapArea, { done: number; total: number }>;
    for (const a of MAP_AREAS) out[a] = { done: 0, total: 0 };
    const q = query.trim().toLowerCase();
    for (const i of unlocked) {
      if (q.length >= 2 && !matchesSearch(i, q)) continue;
      if (group !== "todos" && i.group !== group) continue;
      if (stateFilter !== "todos" && stateOf(i.id) !== stateFilter) continue;
      // Contagem por lugar: item multi-lugar conta em cada região onde
      // tem sub-pin, e o feito é o do lugar.
      locationsOf(i).forEach((loc, index) => {
        out[loc.area].total += 1;
        if (placeStateOf(i.id, index) === "feito") out[loc.area].done += 1;
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked, stateOf, query, group, stateFilter]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = unlocked.filter((i) => {
      if (group !== "todos" && i.group !== group) return false;
      if (stateFilter !== "todos" && stateOf(i.id) !== stateFilter) return false;
      if (q.length >= 2) return matchesSearch(i, q);
      if (!hasPins) return true;
      const locations = locationsOf(i);
      // Sem pin (slot ⚠️): só aparece filtrando pelo grupo dele — na
      // lista da região ele inflava a contagem sem pin no mapa.
      if (locations.length === 0) return group === i.group && group !== "todos";
      // Item multi-lugar aparece na lista de cada região onde tem lugar.
      return locations.some((l) => l.area === area);
    });
    // Item em foco sempre tem linha na lista (voltar pousa nela).
    if (selectedId && !list.some((i) => i.id === selectedId)) {
      const sel = unlocked.find((i) => i.id === selectedId);
      if (sel) list.push(sel);
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked, query, group, stateFilter, area, hasPins, stateOf, selectedId]);

  const pins = useMemo<PinEntry[]>(() => {
    const out: PinEntry[] = [];
    visible
      .filter((i) => locationsOf(i).some((l) => l.area === area))
      .forEach((item, idx) => {
        const locations = locationsOf(item);
        locations.forEach((loc, index) => {
          if (loc.area !== area) return;
          out.push({
            key:
              locations.length > 1
                ? placeProgressId(item.id, index)
                : item.id,
            id: item.id, x: loc.x, y: loc.y,
            label:
              locations.length > 1
                ? `${idx + 1}${placeLetter(index)}`
                : String(idx + 1),
            title: item.title,
            place: locations.length > 1 ? `${item.group} · ${loc.name}` : item.group,
            color: layer.color,
            state:
              stateOf(item.id) === "perdi"
                ? "perdi"
                : placeStateOf(item.id, index),
            zone: item.pinKind === "zona",
            icon: iconForLayer(item.layer),
            subIndex: index,
            subCount: locations.length,
            placeName: loc.name,
            approx: loc.approx,
          });
        });
      });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, area, layer, stateOf, placeStateOf]);
  const pinLabel = useMemo(() => {
    const map = new Map<string, string>();
    for (const pin of pins) {
      if (!map.has(pin.id)) map.set(pin.id, pin.label);
    }
    return map;
  }, [pins]);

  const selected = unlocked.find((i) => i.id === selectedId) ?? null;
  const selectedLocations = selected ? locationsOf(selected) : [];
  const selectedPlaceIndex = selected
    ? (selectedPlace != null &&
      selectedPlace < selectedLocations.length
        ? selectedPlace
        : Math.max(
            0,
            selectedLocations.findIndex((l) => l.area === area),
          ))
    : 0;
  const selectedLoc = selectedLocations[selectedPlaceIndex];
  const selectedPinned = selectedLocations.some((l) => l.area === area);
  const focusIndex = visible.findIndex((i) => i.id === selectedId);
  const guidePrev = focusIndex > 0 ? visible[focusIndex - 1] : undefined;
  const guideNext =
    focusIndex >= 0 && focusIndex < visible.length - 1 ? visible[focusIndex + 1] : undefined;
  const guideNextPending =
    focusIndex < 0
      ? undefined
      : (visible.slice(focusIndex + 1).find((i) => stateOf(i.id) === "pendente") ??
        visible.slice(0, focusIndex).find((i) => stateOf(i.id) === "pendente"));

  const routePool = useMemo(() => {
    const q = query.trim().toLowerCase();
    return unlocked.filter((i) => {
      if (locationsOf(i).length === 0 || stateOf(i.id) !== "pendente") return false;
      if (group !== "todos" && i.group !== group) return false;
      if (stateFilter === "feito" || stateFilter === "perdi") return false;
      if (q.length >= 2) return matchesSearch(i, q);
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked, query, group, stateFilter, stateOf]);

  const nearest = useMemo(() => {
    if (!selected || !selectedLoc || selectedLoc.area !== area) return null;
    const here = { x: selectedLoc.x, y: selectedLoc.y };
    const candidates = routePool.filter((i) => i.id !== selected.id);
    let best: {
      item: CatalogItem;
      placeIndex: number;
      dist: number;
    } | null = null;
    for (const item of candidates) {
      // Rota mira o sub-pin pendente mais próximo do lugar atual.
      locationsOf(item).forEach((loc, index) => {
        if (loc.area !== area) return;
        if (!placeNeeded(item.id, index)) return;
        const dist = pinDistancePct(area, here, loc);
        if (!best || dist < best.dist) best = { item, placeIndex: index, dist };
      });
    }
    const bestFound = best as {
      item: CatalogItem;
      placeIndex: number;
      dist: number;
    } | null;
    if (bestFound) return { ...bestFound, cross: false as const };
    const cross = candidates.filter((i) =>
      locationsOf(i).some(
        (loc, index) => loc.area !== area && placeNeeded(i.id, index),
      ),
    );
    if (cross.length === 0) return null;
    const counts = new Map<MapArea, number>();
    for (const item of cross) {
      locationsOf(item).forEach((loc, index) => {
        if (loc.area !== area && placeNeeded(item.id, index)) {
          counts.set(loc.area, (counts.get(loc.area) ?? 0) + 1);
        }
      });
    }
    let targetArea: MapArea | null = null;
    let targetCount = -1;
    for (const a of MAP_AREAS) {
      const c = counts.get(a) ?? 0;
      if (c > targetCount) { targetArea = a; targetCount = c; }
    }
    if (!targetArea) return null;
    let found: { item: CatalogItem; placeIndex: number } | null = null;
    for (const item of cross) {
      const index = locationsOf(item).findIndex(
        (loc, i) => loc.area === targetArea && placeNeeded(item.id, i),
      );
      if (index >= 0) {
        found = { item, placeIndex: index };
        break;
      }
    }
    if (!found) return null;
    return { ...found, dist: null, cross: true as const, pendingThere: targetCount };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, selectedLoc, area, routePool, placeStateOf]);

  function resetRoute() {
    setPendingCross(null);
    setHistory([]);
  }
  function exitFocus() {
    const itemId = selectedId;
    onExitFocus?.(itemId);
    clearFocusLocal();
    resetRoute();
    // Volta para a LINHA tocada na lista, não para o topo do mapa.
    if (itemId) scrollToAnchor(`row-cat-${itemId}`);
  }
  function pick(
    item: CatalogItem,
    opts?: { keepZoom?: boolean; placeIndex?: number },
  ) {
    const keepZoom = opts?.keepZoom ?? (selectedId !== null && selectedId !== item.id);
    const locations = locationsOf(item);
    const placeIndex =
      opts?.placeIndex ?? catalogStartIndex(locations, area);
    const loc = locations[placeIndex];
    setFocus((f) => ({ nonce: f.nonce + 1, zoom: !keepZoom }));
    setSelectedId(item.id);
    setSelectedPlace(locations.length > 1 ? placeIndex : null);
    if (loc && loc.area !== area) setArea(loc.area);
    if (loc) {
      requestAnimationFrame(() =>
        mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    }
  }
  function navigate(
    item: CatalogItem,
    kind: PendingCrossRegion["kind"],
    placeIndex?: number,
  ) {
    const locations = locationsOf(item);
    const idx =
      placeIndex ??
      Math.max(0, locations.findIndex((l) => l.area === area));
    const loc = locations[idx];
    if (loc && loc.area !== area) {
      setPendingCross({
        itemId: item.id,
        targetArea: loc.area,
        place: loc.name,
        kind,
        placeIndex: idx,
      });
      return;
    }
    setPendingCross(null);
    if (kind === "prev") setHistory((h) => h.slice(0, -1));
    else if (selected)
      setHistory((h) => [
        ...h,
        { id: selected.id, area, placeIndex: selectedPlaceIndex },
      ]);
    pick(item, { keepZoom: true, placeIndex: idx });
  }
  function confirmCross() {
    const pending = pendingCross;
    if (!pending) return;
    const item = unlocked.find((i) => i.id === pending.itemId);
    setPendingCross(null);
    if (!item) return;
    if (pending.kind === "prev") setHistory((h) => h.slice(0, -1));
    else if (selected)
      setHistory((h) => [
        ...h,
        { id: selected.id, area, placeIndex: selectedPlaceIndex },
      ]);
    pick(item, { keepZoom: true, placeIndex: pending.placeIndex });
  }
  const historyPrev = history[history.length - 1];
  const hasPrev = routeMode === "proximidade" ? Boolean(historyPrev) : Boolean(guidePrev);
  const hasNext = routeMode === "proximidade" ? Boolean(nearest) : Boolean(guideNext);
  const advanceTarget =
    routeMode === "proximidade"
      ? nearest
        ? { item: nearest.item, placeIndex: nearest.placeIndex }
        : undefined
      : guideNextPending
        ? {
            item: guideNextPending,
            placeIndex: (() => {
              const locations = locationsOf(guideNextPending);
              const inArea = locations.findIndex(
                (loc, i) =>
                  loc.area === area && placeNeeded(guideNextPending.id, i),
              );
              if (inArea >= 0) return inArea;
              const any = locations.findIndex((_loc, i) =>
                placeNeeded(guideNextPending.id, i),
              );
              return any >= 0 ? any : 0;
            })(),
          }
        : undefined;

  function prevAction() {
    if (routeMode === "proximidade") {
      if (!historyPrev) return;
      const item = unlocked.find((i) => i.id === historyPrev.id);
      if (item) navigate(item, "prev", historyPrev.placeIndex);
      return;
    }
    if (guidePrev) navigate(guidePrev, "prev");
  }
  function nextAction() {
    if (routeMode === "proximidade") {
      if (nearest) navigate(nearest.item, "next", nearest.placeIndex);
      return;
    }
    if (guideNext) navigate(guideNext, "next");
  }
  function doneAndAdvance(item: CatalogItem) {
    const target = advanceTarget;
    const locations = locationsOf(item);
    const current = selectedPlaceIndex;
    const nextPlace = nextNeededPlace(item.id, current);
    const advance = () => {
      setUndoToast({
        id: Date.now(),
        label:
          locations.length > 1
            ? `Feito: ${item.title} — local ${current + 1} de ${locations.length}`
            : `Feito: ${item.title}`,
        undo: () => {
          if (locations.length > 1) {
            onSetPlaceState(item.id, current, "pendente");
          } else {
            onSetState(item.id, "pendente");
          }
          pick(item, { keepZoom: true, placeIndex: current });
        },
      });
      if (nextPlace >= 0) {
        pick(item, { keepZoom: true, placeIndex: nextPlace });
      } else if (target) {
        navigate(target.item, "done-next", target.placeIndex);
      }
    };
    if (locations.length > 1) {
      onSetPlaceState(item.id, current, "feito", advance);
    } else {
      onSetState(item.id, "feito", advance);
    }
  }
  function changeLayer(key: CatalogLayer) {
    setLayerKey(key);
    setGroup("todos");
    setQuery("");
    clearFocusLocal();
    resetRoute();
    // Região com mais pins da nova camada.
    const counts = new Map<MapArea, number>();
    for (const i of allCatalog) {
      if (i.layer === key && i.area) {
        counts.set(i.area, (counts.get(i.area) ?? 0) + 1);
      }
    }
    let best: MapArea = "vice-city";
    let bestCount = -1;
    for (const a of MAP_AREAS) {
      const c = counts.get(a) ?? 0;
      if (c > bestCount) { best = a; bestCount = c; }
    }
    setArea(best);
  }

  const st = selected ? stateOf(selected.id) : "pendente";
  const totalPlaces = selectedLocations.length;
  const donePlaces = selected ? placesDoneOf(selected.id) : 0;
  // Item de referência (loja de armas): sem checklist, só mapa e ficha.
  const selectedIsReference = selected?.countsForGoal === false;

  return (
    <div>
      {undoToast && (
        <UndoToast
          key={undoToast.id}
          label={undoToast.label}
          onUndo={() => {
            const undo = undoToast.undo;
            setUndoToast(null);
            undo();
          }}
          onClose={() => setUndoToast(null)}
        />
      )}
      <section aria-label={title}>
        <h2 className="text-2xl font-black">{title}</h2>
        <MobileFold label="Sobre esta seção" className="mt-1">
          <p className="max-w-2xl text-base text-[var(--dim)] sm:block">{intro}</p>
        </MobileFold>
      </section>

      {layers.length > 1 && (
        <label className="mt-3 block sm:hidden">
          <span className="text-sm font-extrabold text-[var(--dim)]">Camada</span>
          <select
            aria-label={`Camada de ${title}`}
            value={layerKey}
            onChange={(e) => changeLayer(e.target.value as CatalogLayer)}
            className="mt-1 min-h-12 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 text-base font-extrabold text-[var(--text)]"
          >
            {layers.map((l) => {
              const items = allCatalog.filter(
                (i) => i.layer === l.key && i.countsForGoal !== false &&
                  (!i.spoiler || spoilers.has(i.spoiler)),
              );
              const done = items.filter((i) => stateOf(i.id) === "feito").length;
              return (
                <option key={l.key} value={l.key}>
                  {l.label} ({items.length ? `${done}/${items.length}` : "spoiler"})
                </option>
              );
            })}
          </select>
        </label>
      )}
      {layers.length > 1 && (
        <nav aria-label={`Camadas de ${title}`} className="mt-4 hidden flex-wrap gap-2 sm:flex">
          {layers.map((l) => {
            const items = allCatalog.filter(
              (i) => i.layer === l.key && i.countsForGoal !== false &&
                (!i.spoiler || spoilers.has(i.spoiler)),
            );
            const refCount = allCatalog.filter(
              (i) => i.layer === l.key && i.countsForGoal === false &&
                (!i.spoiler || spoilers.has(i.spoiler)),
            ).length;
            const done = items.filter((i) => stateOf(i.id) === "feito").length;
            const active = layerKey === l.key;
            return (
              <button
                key={l.key}
                type="button"
                aria-pressed={active}
                onClick={() => changeLayer(l.key)}
                className={`min-h-11 rounded-full border px-3.5 py-2 text-sm font-extrabold ${
                  active
                    ? "border-transparent text-black"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
                style={active ? { background: l.color } : undefined}
              >
                <TypeIcon
                  kind={iconForLayer(l.key)}
                  className="mr-1.5 inline-block h-4.5 w-4.5 align-[-3px]"
                  style={{ color: active ? "#111111" : l.color }}
                />
                {l.label}{" "}
                <span className={active ? "font-bold" : "font-semibold text-[var(--dim)]"}>
                  {items.length
                    ? `${done}/${items.length}`
                    : refCount
                      ? `${refCount} no mapa`
                      : "spoiler"}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {layerLocked ? (
        <div className="mt-4">
          <SpoilerPanel
            title={`${layer.label} — contém spoilers do capítulo 4`}
            description="Nomes e locais desta camada são do capítulo 4, então ficam atrás do mesmo bloqueio dos capítulos. Revelar aqui também abre o capítulo 4 na aba Capítulos."
            revealLabel="Revelar spoilers do capítulo 4"
            onReveal={() => onRevealSpoiler("cap-4")}
          />
        </div>
      ) : (
        <>
          <section className={`${CARD_CLASS} mt-4`} aria-label={`Progresso: ${layer.label}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="flex items-center gap-2 text-xl font-black">
                <TypeIcon
                  kind={iconForLayer(layer.key)}
                  className="h-6 w-6 shrink-0"
                  style={{ color: layer.color }}
                />
                {layer.label}
              </h3>
              <span
                className="rounded-full px-3 py-1 text-sm font-extrabold text-black"
                style={{ background: layer.color }}
              >
                Meta: {layer.goal}
              </span>
            </div>
            <MobileFold label="Como funciona" className="mt-2">
              <p className="text-sm leading-relaxed text-[var(--dim)] sm:block">{layer.how}</p>
            </MobileFold>
            <div className="mt-3">
              <div className="flex flex-wrap justify-between gap-2 text-xs font-bold text-[var(--dim)]">
                <span>{progressNote}</span>
                <span>
                  {progressGoal
                    ? Math.min(100, Math.round((doneCount / progressGoal) * 100))
                    : 0}
                  % da meta
                </span>
              </div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[var(--border)]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${progressGoal ? Math.min(100, (doneCount / progressGoal) * 100) : 0}%`,
                    background: layer.color,
                  }}
                />
              </div>
            </div>
            {groups.length > 1 && (
              <MobileFold label={`Grupos — filtrar${group !== "todos" ? `: ${group}` : ""}`} className="mt-3">
              <div className="mt-2 flex flex-wrap gap-2 sm:flex" role="group" aria-label={`Grupos de ${layer.label}`}>
                {groups.map((g) => {
                  const active = group === g.name;
                  return (
                    <button
                      key={g.name}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setGroup(active ? "todos" : g.name);
                        setQuery("");
                        clearFocusLocal();
                        resetRoute();
                      }}
                      className={chipBtnClass(active)}
                    >
                      {g.name}{" "}
                      <span className={active ? "font-bold" : "font-semibold text-[var(--dim)]"}>
                        {g.done}/{g.total}
                      </span>
                    </button>
                  );
                })}
              </div>
              </MobileFold>
            )}
          </section>

          {lockedSpoilers.map((k) => (
            <div key={k} className="mt-4">
              <SpoilerPanel
                title={`Itens do capítulo ${k === "cap-4" ? 4 : 5} nesta camada — contém spoilers`}
                description="Parte desta lista só aparece nos capítulos finais, então fica atrás do bloqueio de spoiler existente."
                revealLabel={`Revelar spoilers do capítulo ${k === "cap-4" ? 4 : 5}`}
                onReveal={() => onRevealSpoiler(k)}
              />
            </div>
          ))}

          {hasPins && (
            <>
              <nav aria-label={`Região do mapa de ${layer.label}`} className="mt-4 grid grid-cols-3 gap-2">
                {MAP_AREAS.map((a) => {
                  const c = areaCounts[a];
                  const active = area === a;
                  return (
                    <button
                      key={a}
                      type="button"
                      aria-pressed={active}
                      onClick={() => { setArea(a); clearFocusLocal(); resetRoute(); }}
                      className={`rounded-[var(--radius)] border px-2 py-2 text-left sm:px-3 sm:py-2.5 ${
                        active
                          ? "border-[var(--accent)] bg-[var(--surface-2)]"
                          : "border-[var(--border)] bg-[var(--surface)]"
                      }`}
                    >
                      <span className="block text-sm font-extrabold leading-tight sm:text-base">{AREAS[a].label}</span>
                      <span className="mt-0.5 block text-xs font-bold" style={{ color: layer.color }}>
                        {c.done}/{c.total}
                        <span className="hidden sm:inline"> {layer.label.toLowerCase()}</span>
                      </span>
                    </button>
                  );
                })}
              </nav>
              <div className="mt-3">
                <StateSegmented
                  label={`Filtrar ${layer.label} por estado`}
                  value={stateFilter}
                  onChange={(next) => {
                    setStateFilter(next);
                    clearFocusLocal();
                    resetRoute();
                  }}
                />
              </div>
              <section
                aria-label={`Mapa de ${layer.label} em ${AREAS[area].label}`}
                className="mt-3 scroll-mt-[76px]"
                ref={mapRef}
              >
                <GameMap
                  key={layerKey}
                  area={area}
                  pins={pins}
                  selectedId={selectedPinned ? selectedId : null}
                  selectedKey={
                    selected && selectedLocations.length > 1
                      ? placeProgressId(selected.id, selectedPlaceIndex)
                      : null
                  }
                  focusNonce={focus.nonce}
                  focusZoom={focus.zoom}
                  onExitFocus={exitFocus}
                  showAllSignal={showAllSignal}
                  onShowAll={() => {
                    clearFocusLocal();
                    resetRoute();
                  }}
                  smallPins
                  onPick={(id, key) => {
                    const item = unlocked.find((i) => i.id === id);
                    if (!item) return;
                    resetRoute();
                    const placeIndex = parsePlaceKey(key ?? null, id);
                    pick(item, {
                      placeIndex: placeIndex ?? undefined,
                    });
                  }}
                />
                {!selectedPinned && (
                  <p className="mt-1.5 text-xs font-semibold text-[var(--dim)]">
                    {pins.length} {layer.pinNoun ?? "pins"} em {AREAS[area].label}
                    {group !== "todos" ? ` · ${group}` : ""}
                    {stateFilter !== "todos" ? ` · ${stateFilter === "pendente" ? "pendentes" : stateFilter === "feito" ? "feitos" : "perdidos"}` : ""}
                    {query.trim().length >= 2 ? " · busca" : ""}
                    {pins.some((pin) => pin.zone)
                      ? " · anel tracejado = área; a ficha traz o local"
                      : ""}
                    {(() => {
                      const semPin = unlocked.filter((i) => !i.area).length;
                      return semPin > 0 && group === "todos" && query.trim().length < 2
                        ? ` · +${semPin} sem pin (filtra pelo grupo)`
                        : "";
                    })()}
                  </p>
                )}
              </section>
            </>
          )}

          {selected && selectedPinned && (
            <FocusBar
              shareId={selected.id}
              title={selected.title}
              icon={iconForLayer(selected.layer)}
              iconColor={layer.color}
              cover={
                <FichaFoto
                  itemId={selected.id}
                  genericKey={selected.layer}
                  title={selected.title}
                  icon={iconForLayer(selected.layer)}
                  iconColor={layer.color}
                  coverLabel={layer.label}
                  variant="cover"
                />
              }
              summary={
                selectedLocations.length > 1 && selectedLoc
                  ? `Local ${selectedPlaceIndex + 1} de ${selectedLocations.length} — ${selectedLoc.name}: ${selectedLoc.task}`
                  : selected.where
              }
              context={
                selectedLoc
                  ? placeContext(
                      selectedLoc.area,
                      selectedLoc.x,
                      selectedLoc.y,
                      selectedLoc.name,
                    )
                  : undefined
              }
              placeNav={
                selectedLocations.length > 1 && selectedLoc
                  ? {
                      index: selectedPlaceIndex,
                      total: selectedLocations.length,
                      name: selectedLoc.name,
                      doneCount: donePlaces,
                      onPrev:
                        selectedPlaceIndex > 0
                          ? () =>
                              pick(selected, {
                                keepZoom: true,
                                placeIndex: selectedPlaceIndex - 1,
                              })
                          : undefined,
                      onNext:
                        selectedPlaceIndex < selectedLocations.length - 1
                          ? () =>
                              pick(selected, {
                                keepZoom: true,
                                placeIndex: selectedPlaceIndex + 1,
                              })
                          : undefined,
                    }
                  : undefined
              }
              index={focusIndex}
              total={visible.length}
              positionSub={routeMode === "proximidade" ? "rota por proximidade" : "da lista filtrada"}
              onPrev={hasPrev ? prevAction : undefined}
              onNext={hasNext ? nextAction : undefined}
              onExit={exitFocus}
              routeMode={routeMode}
              onRouteMode={(mode) => { setRouteMode(mode); resetRoute(); }}
              routeInfo={
                routeMode === "proximidade"
                  ? nearest
                    ? nearest.cross
                      ? `Sem pendentes deste filtro em ${AREAS[area].label}. Próximo destino sugerido: ${nearest.item.title} em ${AREAS[locationsOf(nearest.item)[nearest.placeIndex]?.area ?? area].label} (${nearest.pendingThere} lugares pendentes do filtro lá) — trocar de mapa só com a tua confirmação.`
                      : `Próximo pendente mais perto: ${nearest.item.title}${locationsOf(nearest.item).length > 1 ? ` · local ${nearest.placeIndex + 1} (${locationsOf(nearest.item)[nearest.placeIndex]?.name ?? ""})` : ""} · ${formatPinDistance(nearest.dist)} (aproximado, entre pins).`
                    : "Sem outro pendente neste filtro — rota esgotada."
                  : "Avanço pela ordem da lista filtrada (ordem do guia)."
              }
              crossPrompt={
                pendingCross
                  ? {
                      text: `Próximo pendente fica em ${AREAS[pendingCross.targetArea].label} (${pendingCross.place}). Trocar de mapa?`,
                      confirmLabel: `Trocar para ${AREAS[pendingCross.targetArea].label}`,
                      onConfirm: confirmCross,
                      onCancel: () => setPendingCross(null),
                    }
                  : undefined
              }
              doneLabel={
                !selectedIsReference &&
                st === "pendente" &&
                placeStateOf(selected.id, selectedPlaceIndex) !== "feito"
                  ? advanceTarget
                    ? "Feito — próximo pendente"
                    : "Marcar como feito"
                  : undefined
              }
              onDone={
                !selectedIsReference &&
                st === "pendente" &&
                placeStateOf(selected.id, selectedPlaceIndex) !== "feito"
                  ? () => doneAndAdvance(selected)
                  : undefined
              }
              onUnmark={
                !selectedIsReference &&
                placeStateOf(selected.id, selectedPlaceIndex) === "feito"
                  ? () =>
                      selectedLocations.length > 1
                        ? onSetPlaceState(
                            selected.id,
                            selectedPlaceIndex,
                            "pendente",
                          )
                        : onSetState(selected.id, "pendente")
                  : undefined
              }
              unmarkLabel={
                selectedLocations.length > 1
                  ? "Desmarcar este lugar"
                  : "Desmarcar como feito"
              }
              doneDisabled={isSaving(selected.id)}
              statusText={
                selectedIsReference
                  ? "Loja de referência"
                  : st === "feito"
                    ? "Já marcado como feito"
                    : st === "perdi"
                      ? "Marcado como perdido"
                      : totalPlaces > 1 && donePlaces > 0
                        ? `${donePlaces} de ${totalPlaces} lugares feitos`
                        : undefined
              }
            />
          )}

          {selected && (
            <article className={`${CARD_CLASS} mt-4`} aria-label={`Ficha: ${selected.title}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-[var(--dim)]">
                    <TypeIcon
                      kind={iconForLayer(selected.layer)}
                      className="h-4.5 w-4.5 shrink-0"
                      style={{ color: layer.color }}
                    />
                    {layer.label} · {selected.group}
                    {selected.area ? ` · ${AREAS[selected.area].label}` : ""}
                    {pinLabel.get(selected.id) ? ` · pin ${pinLabel.get(selected.id)}` : ""}
                  </p>
                  <h3 className="mt-1 text-2xl font-black leading-tight">{selected.title}</h3>
                </div>
                <span
                  className="rounded-full px-3 py-1 text-sm font-extrabold text-black"
                  style={{ background: layer.color }}
                >
                  {!selectedPinned ? "Sem pin" : selected.pinKind === "zona" ? "Pin na área do habitat" : selected.exact ? "Pin exato — coordenadas do jogo" : selected.verified ? "Pin verificado no marco" : selected.pinKind === "marco" ? "Pin no local" : "Pin aproximado"}
                </span>
              </div>
              <FichaFoto
                itemId={selected.id}
                genericKey={selected.layer}
                title={selected.title}
                icon={iconForLayer(selected.layer)}
                iconColor={layer.color}
                coverLabel={layer.label}
              />
              <p className="mt-2 text-sm font-bold" style={{ color: layer.color }}>
                {selected.meta}
              </p>
              <FichaTexto text={selected.detail} onde={selected.where} className="mt-2" />
              {selected.linkTab && selected.linkLabel && onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab(selected.linkTab as Tab)}
                  className="mt-3 rounded-[var(--radius)] border border-[var(--accent)] px-4 py-2.5 text-sm font-extrabold text-[var(--accent)]"
                >
                  {selected.linkLabel} →
                </button>
              )}
              {selected.linkItemId && selected.linkLabel && onOpenItem && (
                <button
                  type="button"
                  onClick={() => {
                    const target = ALL_CATALOG_ITEMS.find(
                      (i) => i.id === selected.linkItemId,
                    );
                    if (!target) return;
                    // Mesmo destino dentro desta seção (arma padrão ->
                    // loja): foca direto, sem depender do foco global.
                    if (layers.some((l) => l.key === target.layer)) {
                      setLayerKey(target.layer);
                      setQuery("");
                      setGroup(target.area ? "todos" : target.group);
                      setStateFilter("todos");
                      resetRoute();
                      pick(target, { keepZoom: false });
                    } else {
                      onOpenItem(target);
                    }
                  }}
                  className="mt-3 rounded-[var(--radius)] border border-[var(--accent)] px-4 py-2.5 text-sm font-extrabold text-[var(--accent)]"
                >
                  {selected.linkLabel} →
                </button>
              )}
              {selected.linkLayer && selected.linkLabel &&
                layers.some((l) => l.key === selected.linkLayer) && (
                  <button
                    type="button"
                    onClick={() => changeLayer(selected.linkLayer!)}
                    className="mt-3 rounded-[var(--radius)] border border-[var(--accent)] px-4 py-2.5 text-sm font-extrabold text-[var(--accent)]"
                  >
                    {selected.linkLabel} →
                  </button>
                )}
              <PlacesList
                locations={selectedLocations}
                currentIndex={selectedPlaceIndex}
                stateOfPlace={(i) => placeStateOf(selected.id, i)}
                onPick={(i) => {
                  resetRoute();
                  pick(selected, { keepZoom: true, placeIndex: i });
                }}
                onTogglePlace={(i, checked) =>
                  onSetPlaceState(
                    selected.id,
                    i,
                    checked ? "feito" : "pendente",
                  )
                }
                isSavingPlace={() => isSaving(selected.id)}
              />
              {selected.subitems && selected.subitems.length > 0 && (
                <fieldset className="mt-4">
                  <legend className="text-sm font-extrabold">
                    Itens-chave ({selected.subitems.filter((s) => stateOf(s.id) === "feito").length}/
                    {selected.subitems.length})
                  </legend>
                  <ul className="mt-2 space-y-1.5">
                    {selected.subitems.map((sub) => (
                      <li key={sub.id}>
                        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-[var(--surface-2)] px-3 py-2 text-sm font-semibold">
                          <input
                            type="checkbox"
                            checked={stateOf(sub.id) === "feito"}
                            disabled={isSaving(sub.id)}
                            onChange={(e) =>
                              onSetState(sub.id, e.target.checked ? "feito" : "pendente")
                            }
                            className="h-5 w-5 shrink-0 accent-[#2ee6a8]"
                          />
                          <span className={stateOf(sub.id) === "feito" ? "text-[var(--dim)] line-through" : ""}>
                            {sub.label}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </fieldset>
              )}
              {!selectedIsReference && (
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isSaving(selected.id)}
                  aria-pressed={st === "feito"}
                  onClick={() => onSetState(selected.id, st === "feito" ? "pendente" : "feito")}
                  className={`flex items-center gap-2 rounded-[var(--radius)] px-4 py-2.5 text-sm font-extrabold ${
                    st === "feito"
                      ? "border border-[var(--accent)] text-[var(--accent)]"
                      : "bg-[var(--accent)] text-[var(--on-accent)]"
                  }`}
                >
                  <Check className="h-4 w-4" aria-hidden />
                  {st === "feito"
            ? totalPlaces > 1
              ? "Todos os lugares feitos — desmarcar"
              : "Feito — desmarcar"
            : totalPlaces > 1
              ? donePlaces > 0
                ? `Marcar todos os lugares (${donePlaces}/${totalPlaces})`
                : `Marcar todos os ${totalPlaces} lugares`
              : "Marcar como feito"}
                </button>
                <button
                  type="button"
                  disabled={isSaving(selected.id)}
                  aria-pressed={st === "perdi"}
                  onClick={() => onSetState(selected.id, st === "perdi" ? "pendente" : "perdi")}
                  className={`flex items-center gap-2 rounded-[var(--radius)] border px-4 py-2.5 text-sm font-bold ${
                    st === "perdi"
                      ? "border-[var(--coral)] text-[var(--coral)]"
                      : "border-[var(--border)] text-[var(--dim)]"
                  }`}
                >
                  <X className="h-4 w-4" aria-hidden />
                  {st === "perdi" ? "Perdi — desfazer" : "Perdi esse"}
                </button>
              </div>
              )}
            </article>
          )}

          <section aria-label={`Buscar e filtrar ${layer.label}`} className="mt-5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--dim)]" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  const value = e.target.value;
                  setQuery(value);
                  clearFocusLocal();
                  resetRoute();
                  // Busca sem resultado com pin na região atual: o mapa
                  // acompanha para a região com mais resultados, em vez
                  // de ficar vazio com a lista cheia de outra região.
                  const q = value.trim().toLowerCase();
                  if (q.length >= 2 && hasPins) {
                    const counts = new Map<MapArea, number>();
                    for (const i of unlocked) {
                      if (!matchesSearch(i, q)) continue;
                      if (group !== "todos" && i.group !== group) continue;
                      if (stateFilter !== "todos" && stateOf(i.id) !== stateFilter) continue;
                      for (const loc of locationsOf(i)) {
                        counts.set(loc.area, (counts.get(loc.area) ?? 0) + 1);
                      }
                    }
                    if ((counts.get(area) ?? 0) === 0 && counts.size > 0) {
                      let best: MapArea = area;
                      let bestCount = -1;
                      for (const a of MAP_AREAS) {
                        const c = counts.get(a) ?? 0;
                        if (c > bestCount) { best = a; bestCount = c; }
                      }
                      setArea(best);
                    }
                  }
                }}
                aria-label={`Buscar em ${layer.label} (todas as regiões)`}
                placeholder={`Buscar em ${layer.label}: nome, grupo, local… (todas as regiões)`}
                className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] py-3 pl-11 pr-3 text-base text-[var(--text)] placeholder:text-[var(--dim)]"
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap gap-2" role="group" aria-label={`Filtrar ${layer.label} por estado`}>
                {(
                  [
                    { key: "todos", label: "Todos" },
                    { key: "pendente", label: "Pendentes" },
                    { key: "feito", label: "Feitos" },
                    { key: "perdi", label: "Perdi" },
                  ] as Array<{ key: "todos" | ItemState; label: string }>
                ).map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={stateFilter === chip.key}
                    onClick={() => { setStateFilter(chip.key); clearFocusLocal(); resetRoute(); }}
                    className={chipBtnClass(stateFilter === chip.key)}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
              {groups.length > 1 && (
                <label className="flex items-center gap-2 text-sm font-bold text-[var(--dim)]">
                  Grupo
                  <select
                    value={group}
                    onChange={(e) => { setGroup(e.target.value); clearFocusLocal(); resetRoute(); }}
                    aria-label={`Filtrar ${layer.label} por grupo`}
                    className="max-w-[240px] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-sm font-bold text-[var(--text)]"
                  >
                    <option value="todos">Todos os grupos</option>
                    {groups.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.name} ({g.done}/{g.total})
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </section>

          <section aria-label={`Lista de ${layer.label}`} className="mt-4">
            <h3 className="text-lg font-extrabold">
              {query.trim().length >= 2
                ? `Resultados da busca em ${layer.label}`
                : hasPins
                  ? `${layer.label} em ${AREAS[area].label}`
                  : layer.label}
              <span className="text-sm font-semibold text-[var(--dim)]">
                {" "}· {visible.length} {visible.length === 1 ? "item" : "itens"}
              </span>
            </h3>
            {visible.length === 0 ? (
              <p className={`mt-3 ${CARD_CLASS} text-[var(--dim)]`}>
                Nada com esses filtros. Troca a região, o grupo ou limpa a busca.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
                {visible.slice(0, 400).map((item) => {
                  const itemState = stateOf(item.id);
                  const label = pinLabel.get(item.id);
                  const subTotal = item.subitems?.length ?? 0;
                  const subDone = item.subitems?.filter((s) => stateOf(s.id) === "feito").length ?? 0;
                  return (
                    <li key={item.id} data-anchor={`row-cat-${item.id}`} className="flex scroll-mt-24 items-stretch">
                      {item.countsForGoal !== false && (
                      <label
                        className="flex cursor-pointer items-center px-3"
                        aria-label={
                          itemState === "feito"
                            ? `Desmarcar ${item.title}`
                            : `Marcar ${item.title} como feito`
                        }
                      >
                        <input
                          type="checkbox"
                          checked={itemState === "feito"}
                          disabled={isSaving(item.id)}
                          onChange={(e) =>
                            onSetState(item.id, e.target.checked ? "feito" : "pendente")
                          }
                          className="h-6 w-6 accent-[#2ee6a8]"
                        />
                      </label>
                      )}
                      <button
                        type="button"
                        onClick={() => { resetRoute(); pick(item); }}
                        aria-pressed={selectedId === item.id}
                        className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-2 text-left"
                      >
                        <span
                          className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full px-1 text-[11px] font-black"
                          style={{
                            background:
                              itemState === "feito"
                                ? "var(--surface-2)"
                                : itemState === "perdi"
                                  ? "#3a3a3a"
                                  : layer.color,
                            color:
                              itemState === "feito"
                                ? "var(--accent)"
                                : itemState === "perdi"
                                  ? "#bbb"
                                  : "#111111",
                          }}
                        >
                          {itemState === "feito" ? (
                            <Check className="h-4 w-4" aria-hidden />
                          ) : itemState === "perdi" ? (
                            <X className="h-4 w-4" aria-hidden />
                          ) : (
                            (label ?? "•")
                          )}
                        </span>
                        <PhotoThumb
                          itemId={item.id}
                          icon={iconForLayer(item.layer)}
                          iconColor={layer.color}
                        />
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block break-words text-base font-bold leading-snug ${
                              itemState !== "pendente" ? "text-[var(--dim)] line-through" : ""
                            }`}
                          >
                            {item.title}
                            <PlacesBadge
                              done={placesDoneOf(item.id)}
                              total={locationsOf(item).length}
                              complete={itemState === "feito"}
                            />
                          </span>
                          <span className="block break-words text-sm leading-snug text-[var(--dim)]">
                            {item.group}
                            {item.area ? ` · ${AREAS[item.area].label}` : ""} · {item.meta}
                            {subTotal ? ` · itens-chave ${subDone}/${subTotal}` : ""} · {item.where}
                          </span>
                        </span>
                        <ChevronRight className="h-5 w-5 shrink-0 text-[var(--dim)]" aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            {visible.length > 400 && (
              <p className="mt-2 text-sm text-[var(--dim)]">
                Mostrando os primeiros 400 — usa a busca ou o filtro de grupo para estreitar.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}

/* ---------------- Tracker do Family Savings ---------------- */

function SavingsTracker({ onNavigateTab }: { onNavigateTab: (tab: Tab) => void }) {
  const queryClient = useQueryClient();
  const savings = useQuery({ queryKey: ["savings"], queryFn: () => api.getSavings({}) });
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const save = useMutation({
    mutationFn: (balance: number) => api.setSavings({ balance }),
    onSuccess: () => {
      setError("");
      setDraft("");
      queryClient.invalidateQueries({ queryKey: ["savings"] });
    },
    onError: () => setError("Não consegui salvar o saldo agora. Tenta de novo."),
  });
  const balance = savings.data?.balance ?? 0;
  const goal = 2_000_000;
  const missing = Math.max(0, goal - balance);
  const pct = Math.min(100, Math.round((balance / goal) * 100));
  const fmt = (n: number) => `US$ ${n.toLocaleString("pt-BR")}`;
  const milestones = [5_000, 15_000, 100_000, 2_000_000];

  function submit() {
    const value = Number(draft.replace(/[^\d]/g, ""));
    if (!draft.trim() || Number.isNaN(value)) {
      setError("Digita o saldo atual do Family Savings (só números).");
      return;
    }
    save.mutate(value);
  }

  return (
    <section id="family-savings-tracker" className={`${CARD_CLASS} scroll-mt-20`} aria-label="Acompanhamento do Family Savings">
      <h2 className="flex items-center gap-2 text-2xl font-black">
        <PiggyBank className="h-6 w-6 text-[var(--accent)]" aria-hidden /> Family Savings — rumo aos US$ 2 milhões
      </h2>
      <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
        O cofrinho compartilhado do BuckMe: <strong className="text-[var(--text)]">depósito não
        sai</strong> e não paga juros ⚠️. Metas: US$ 5 mil → 15 mil → 100 mil (BuckMe Gold, −20% em
        garagens) → <strong className="text-[var(--text)]">US$ 2.000.000 antes da missão
        final</strong>, requisito do melhor final (detalhe atrás do spoiler). Depositar também sobe
        o relacionamento.
      </p>
      <div className="mt-4">
        <div className="flex flex-wrap justify-between gap-2 text-sm font-bold">
          <span>
            Saldo registrado: <span className="text-[var(--accent)]">{fmt(balance)}</span>
          </span>
          <span className="text-[var(--dim)]">
            {missing > 0 ? `Faltam ${fmt(missing)} · ${pct}% da meta` : "Meta batida — US$ 2M no cofre"}
          </span>
        </div>
        <div className="mt-1 h-3 overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className="h-full rounded-full bg-[var(--accent)]"
            style={{ width: `${pct}%` }}
          />
        </div>
        <ul className="mt-2 flex flex-wrap gap-2 text-xs font-bold">
          {milestones.map((m) => (
            <li
              key={m}
              className={`rounded-full border px-2.5 py-1 ${
                balance >= m
                  ? "border-[var(--accent)] text-[var(--accent)]"
                  : "border-[var(--border)] text-[var(--dim)]"
              }`}
            >
              {balance >= m ? "✓ " : ""}{fmt(m)}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-2">
        <label className="flex min-w-52 flex-1 flex-col gap-1 text-sm font-bold text-[var(--dim)]">
          Atualizar saldo (US$)
          <input
            
            type="number"
            inputMode="numeric"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={String(balance)}
            aria-label="Saldo atual do Family Savings em dólares"
            className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2.5 text-base text-[var(--text)] placeholder:text-[var(--dim)]"
          />
        </label>
        <button
          type="button"
          onClick={submit}
          disabled={save.isPending}
          className="rounded-[var(--radius)] bg-[var(--accent)] px-5 py-2.5 text-sm font-extrabold text-[var(--on-accent)] disabled:opacity-60"
        >
          {save.isPending ? "Salvando…" : "Salvar saldo"}
        </button>
      </div>
      {error && (
        <p role="status" className="mt-2 text-sm font-semibold text-[var(--coral)]">{error}</p>
      )}
      {savings.isError && (
        <p role="status" className="mt-2 text-sm font-semibold text-[var(--coral)]">
          Não consegui carregar o saldo salvo. Recarrega para tentar de novo.
        </p>
      )}
      <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
        Melhor método por capítulo: no capítulo 3, bancos pequenos, operações e receptadores; os cofres grandes
        grandes do capítulo 4 (US$ 65–205 mil cada) são o caminho dos US$ 2M. Ver{" "}
        <button type="button" onClick={() => onNavigateTab("operacoes")} className="font-extrabold text-[var(--accent)]">Operações &amp; Bancos</button>{" "}
        e <button type="button" onClick={() => onNavigateTab("dinheiro")} className="font-extrabold text-[var(--accent)]">Dinheiro por capítulo</button>.
        Não vende carro bom cedo por trocado — o cofre cobra no fim.
      </p>
    </section>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>(() => {
    if (PERSISTED.tab && TABS.some((t) => t.key === PERSISTED.tab))
      return PERSISTED.tab;
    try {
      const saved = window.localStorage.getItem(TAB_STORAGE_KEY);
      if (saved && TABS.some((t) => t.key === saved)) return saved as Tab;
    } catch {
      // sem localStorage: abre na visão geral
    }
    return "geral";
  });
  const [area, setArea] = useState<MapArea>(
    PERSISTED.area && MAP_AREAS.includes(PERSISTED.area)
      ? PERSISTED.area
      : "vice-city",
  );
  const [stateFilter, setStateFilter] = useState<StateFilter>(
    PERSISTED.stateFilter ?? "todos",
  );
  const [category, setCategory] = useState<Category | "todas">(
    PERSISTED.category ?? "todas",
  );
  const [query, setQuery] = useState("");
  const [mapQuery, setMapQuery] = useState(PERSISTED.mapQuery ?? "");
  const [selectedId, setSelectedId] = useState<string | null>(
    PERSISTED.selectedId ?? null,
  );
  // Camada do Mapa: Segredos (de sempre) ou Tudo (todos os pins da
  // região). A última camada escolhida fica guardada no aparelho.
  const [mapMode, setMapMode] = useState<"segredos" | "tudo">(
    PERSISTED.mapMode ?? "segredos",
  );
  const [tudoGroups, setTudoGroups] = useState<Set<TudoGroup>>(
    () =>
      new Set(
        PERSISTED.tudoGroups && PERSISTED.tudoGroups.length > 0
          ? PERSISTED.tudoGroups
          : TUDO_GROUPS.map((g) => g.key),
      ),
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [tudoState, setTudoState] = useState<"todos" | ItemState>(
    PERSISTED.tudoState ?? "todos",
  );
  const [tudoQuery, setTudoQuery] = useState(PERSISTED.tudoQuery ?? "");
  const [tudoSelectedId, setTudoSelectedId] = useState<string | null>(
    PERSISTED.tudoSelectedId ?? null,
  );
  // Pin exato em foco no Tudo/Segredos (item com pin alternativo ou 2ª
  // cópia): sem isso, tocar no pin alternativo focava o principal.
  const [tudoSelectedKey, setTudoSelectedKey] = useState<string | null>(null);
  const [mapPinKey, setMapPinKey] = useState<string | null>(null);
  const [tudoFocus, setTudoFocus] = useState({ nonce: 0, zoom: true });
  const [tudoRouteMode, setTudoRouteMode] = useState<RouteMode>("proximidade");
  const [tudoPendingCross, setTudoPendingCross] =
    useState<PendingCrossRegion | null>(null);
  const [tudoRouteHistory, setTudoRouteHistory] = useState<
    Array<{ id: string; area: MapArea; key?: string }>
  >([]);
  const [tudoListLimit, setTudoListLimit] = useState(80);
  // Bottom sheet da lista do Mapa fora do foco (recolhido/meio/
  // expandido), com preferência guardada no aparelho.
  const [mapSheet, setMapSheetState] = useState<MapSheetState>(() => {
    try {
      const saved = window.localStorage.getItem(MAP_LIST_SHEET_KEY);
      return saved === "meio" || saved === "expandido" ? saved : "recolhido";
    } catch {
      return "recolhido";
    }
  });
  const [mapFiltersOpen, setMapFiltersOpen] = useState(false);
  function setMapSheet(next: MapSheetState) {
    setMapSheetState(next);
    try {
      window.localStorage.setItem(MAP_LIST_SHEET_KEY, next);
    } catch {
      // preferência é conveniência
    }
  }
  // Chip da região atual sempre visível na faixa rolável de regiões.
  useEffect(() => {
    if (tab !== "mapa") return;
    const nav = regionNavRef.current;
    const chip = nav?.querySelector<HTMLElement>(
      `[data-region-chip="${area}"]`,
    );
    if (!nav || !chip) return;
    nav.scrollTo({
      left: Math.max(
        0,
        chip.offsetLeft - nav.clientWidth / 2 + chip.clientWidth / 2,
      ),
      behavior: "smooth",
    });
  }, [tab, area, mapMode, selectedId, tudoSelectedId]);
  // Sinal para o GameMap manter centro/zoom ao sair do foco pela
  // troca de camada (item focado não é segredo).
  const [keepViewSignal, setKeepViewSignal] = useState(0);
  // Sinal para o GameMap sair do foco pelo voltar do navegador
  // mantendo zoom/centro atuais (mesmo comportamento do botão sobre
  // o mapa: só os pins da camada voltam a aparecer).
  const [showAllSignal, setShowAllSignal] = useState(0);
  // Mesmo sinal para a aba Colecionáveis: voltar do navegador sai do
  // foco mantendo zoom/centro e redesenhando os pins do tipo.
  const [colShowAllSignal, setColShowAllSignal] = useState(0);
  const [playerChapter, setPlayerChapter] = useState<number>(
    PERSISTED.playerChapter ?? PERSISTED.currentMission?.chapter ?? 3,
  );
  const [currentMission, setCurrentMission] = useState<{
    chapter: number;
    name: string;
  } | null>(PERSISTED.currentMission ?? null);
  const [highlightAnchor, setHighlightAnchor] = useState<string | null>(null);
  const [expandedSearchGroups, setExpandedSearchGroups] = useState<Set<string>>(
    new Set(),
  );
  const [modalId, setModalId] = useState<string | null>(null);
  const [ordemOpen, setOrdemOpen] = useState(false);
  const [continueInfo, setContinueInfo] = useState<ContinueInfo | null>(() => {
    try {
      const raw = window.localStorage.getItem(CONTINUE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (isRecord(parsed)) {
          const tab = cleanEnum<Tab>(parsed.tab, PERSISTED_TAB_KEYS);
          const title = cleanString(parsed.title, 160);
          if (tab && tab !== "geral" && title) {
            return {
              tab,
              title,
              detail: cleanString(parsed.detail, 200) ?? "",
              colType: cleanEnum<CollectibleType>(
                parsed.colType,
                PERSISTED_COL_TYPE_KEYS,
              ),
              colArea: cleanEnum<MapArea>(
                parsed.colArea,
                PERSISTED_AREA_KEYS,
              ),
              colSelectedId: cleanId(parsed.colSelectedId),
              area: cleanEnum<MapArea>(parsed.area, PERSISTED_AREA_KEYS),
              selectedId: cleanId(parsed.selectedId),
              catalogItemId: cleanId(parsed.catalogItemId),
              mapMode:
                parsed.mapMode === "tudo" || parsed.mapMode === "segredos"
                  ? parsed.mapMode
                  : undefined,
              tudoSelectedId: cleanId(parsed.tudoSelectedId),
            };
          }
        }
        // Formato incompatível: limpa para não quebrar o Início.
        window.localStorage.removeItem(CONTINUE_STORAGE_KEY);
      }
    } catch {
      // sem histórico: o Início mostra "Começar pelo capítulo 3"
      try {
        window.localStorage.removeItem(CONTINUE_STORAGE_KEY);
      } catch {
        // sem localStorage: nada a limpar
      }
    }
    return null;
  });
  const [notice, setNotice] = useState("");
  // Desfazer imediato após marcar feito e avançar (8 segundos).
  const [undoToast, setUndoToast] = useState<{
    id: number;
    label: string;
    undo: () => void;
  } | null>(null);
  useEffect(() => {
    if (!undoToast) return;
    const timer = window.setTimeout(() => setUndoToast(null), 8000);
    return () => window.clearTimeout(timer);
  }, [undoToast]);
  const showUndo = (label: string, undo: () => void) =>
    setUndoToast({ id: Date.now(), label, undo });
  const [spoilers, setSpoilers] = useState<Set<string>>(new Set());
  const [colType, setColType] = useState<CollectibleType>(
    PERSISTED.colType &&
      COLLECTIBLE_TYPES.some((t) => t.key === PERSISTED.colType)
      ? PERSISTED.colType
      : "cartas",
  );
  const [colArea, setColArea] = useState<MapArea>(
    PERSISTED.colArea && MAP_AREAS.includes(PERSISTED.colArea)
      ? PERSISTED.colArea
      : "vice-city",
  );
  const [colQuery, setColQuery] = useState(PERSISTED.colQuery ?? "");
  const [colGroup, setColGroup] = useState<string>(PERSISTED.colGroup ?? "todos");
  const [colState, setColState] = useState<"todos" | ItemState>(
    PERSISTED.colState ?? "todos",
  );
  const [colSelectedId, setColSelectedId] = useState<string | null>(
    PERSISTED.colSelectedId ?? null,
  );
  // Sub-pin em foco do colecionável multi-lugar (chave item+lugar).
  const [colPinKey, setColPinKey] = useState<string | null>(null);
  // Modo foco: nonce recentraliza a cada seleção; zoom=false mantém o
  // nível atual ao navegar anterior/próximo ou avançar após marcar feito.
  const [mapFocus, setMapFocus] = useState({ nonce: 0, zoom: true });
  const [colFocus, setColFocus] = useState({ nonce: 0, zoom: true });
  // Avanço no foco dos colecionáveis: rota por proximidade (padrão) leva
  // ao pendente mais perto; ordem do guia segue a lista filtrada. Troca
  // de região na navegação automática nunca é silenciosa: vira confirmação.
  const [colRouteMode, setColRouteMode] = useState<RouteMode>(PERSISTED.colRouteMode ?? "proximidade");
  const [colPendingCross, setColPendingCross] = useState<PendingCrossRegion | null>(null);
  const [colRouteHistory, setColRouteHistory] = useState<
    Array<{ id: string; area: MapArea; placeIndex?: number }>
  >([]);
  const colMapRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLElement>(null);
  const regionNavRef = useRef<HTMLElement>(null);
  // Navegação mobile: menu "Mais", busca global em tela cheia e pilha de
  // navegação própria sincronizada com o botão voltar do navegador.
  const [maisOpen, setMaisOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchReturn, setSearchReturn] = useState<{
    query: string; groups: Set<string>; scroll: number;
  } | null>(null);
  const searchScroller = useRef<HTMLDivElement>(null);
  const searchScrollToRestore = useRef<number | null>(null);
  const [suppressSearchKeyboard, setSuppressSearchKeyboard] = useState(false);
  useEffect(() => {
    if (searchOpen && searchScrollToRestore.current != null && searchScroller.current) {
      searchScroller.current.scrollTop = searchScrollToRestore.current;
      searchScrollToRestore.current = null;
    }
  }, [searchOpen]);

  const [catalogFocus, setCatalogFocus] = useState<{
    tab: Tab;
    itemId: string;
    nonce: number;
  } | null>(null);
  const scrollByTab = useRef<Partial<Record<Tab, number>>>({});
  const tabRef = useRef(tab);
  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;
  const tudoSelectedIdRef = useRef(tudoSelectedId);
  tudoSelectedIdRef.current = tudoSelectedId;
  const mapModeRef = useRef(mapMode);
  mapModeRef.current = mapMode;
  const colSelectedIdRef = useRef(colSelectedId);
  colSelectedIdRef.current = colSelectedId;
  const tudoSelectedKeyRef = useRef(tudoSelectedKey);
  tudoSelectedKeyRef.current = tudoSelectedKey;
  const mapPinKeyRef = useRef(mapPinKey);
  mapPinKeyRef.current = mapPinKey;
  const colPinKeyRef = useRef(colPinKey);
  colPinKeyRef.current = colPinKey;
  useEffect(() => {
    tabRef.current = tab;
    try {
      window.localStorage.setItem(TAB_STORAGE_KEY, tab);
    } catch {
      // lembrar a aba é conveniência; falhar aqui não quebra nada
    }
  }, [tab]);

  // Persiste o subestado inteiro: recarregar restaura onde estava.
  useEffect(() => {
    savePersistedState({
      tab, area, stateFilter, category, mapQuery, selectedId,
      mapMode, tudoGroups: [...tudoGroups], tudoState, tudoQuery,
      tudoSelectedId,
      colType, colArea, colQuery, colGroup, colState, colSelectedId,
      colRouteMode, playerChapter, currentMission,
    });
  }, [
    tab, area, stateFilter, category, mapQuery, selectedId,
    mapMode, tudoGroups, tudoState, tudoQuery, tudoSelectedId,
    colType, colArea, colQuery, colGroup, colState, colSelectedId,
    colRouteMode, playerChapter, currentMission,
  ]);

  /* ---- Histórico como fonte única de verdade ----
     Entradas tipadas (seção / overlay / ficha, com foco opcional na
     seção). Regras:
     - Navegar a partir de um overlay (Mais/Busca) SUBSTITUI a entrada
       do overlay pelo destino: o primeiro Voltar nunca reabre o
       menu/busca que acabou de ser usado.
     - Entrar em foco empilha uma entrada; trocar de item no foco
       substitui o item da entrada; sair do foco (Voltar à lista,
       Mostrar todos, filtro, região) substitui a entrada de foco pela
       seção — zero "voltar morto".
     - Ficha (modal) empilha: da ficha do post 1010 abrir um mural e
       voltar restaura a ficha do post.
     - Voltar/Avançar do navegador aplicam a entrada guardada no
       history.state, sem corromper a pilha. */
  type FocusSurface = "mapa" | "colecionaveis" | "catalogo";
  interface NavFocus {
    surface: FocusSurface;
    itemId: string;
    area?: MapArea;
    colType?: CollectibleType;
    // Foco na camada "Tudo" do Mapa (item pode ser de qualquer grupo).
    tudo?: boolean;
    // Chave do pin focado (tudo: entry.key; segredos/colecionáveis:
    // placeProgressId do lugar). Sem ela, o Voltar restaurava o item
    // mas mantinha a chave do foco anterior, e o mapa não
    // recentralizava no pin.
    key?: string;
  }
  interface NavEntry {
    id: number;
    kind: "section" | "overlay" | "detail";
    tab: Tab;
    overlay?: "mais" | "busca";
    modalId?: string;
    focus?: NavFocus | null;
  }
  const navIdRef = useRef(0);
  const navEntries = useRef<NavEntry[]>([]);
  const navIndex = useRef(0);
  const currentEntry = useRef<NavEntry | null>(null);
  // Troca de hash externa (#item=<id> com a sessão aberta) cria uma
  // entrada nova no navegador sem estado nosso; a primeira escrita de
  // histórico da ação de foco adota essa entrada (replaceState) em
  // vez de empilhar outra por cima dela.
  const adoptHashEntryRef = useRef(false);

  function restoreScroll(t: Tab) {
    const y = scrollByTab.current[t] ?? 0;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => scrollPageTo(y)),
    );
  }
  function writeHistory(entry: NavEntry, mode: "push" | "replace") {
    try {
      // Preserva o hash (#item=<id> do deep link): pushState com URL
      // vazia apaga o fragmento, e a entrada inicial apagava o deep
      // link antes de ele ser lido.
      const url = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      const adopt = adoptHashEntryRef.current;
      if (adopt) adoptHashEntryRef.current = false;
      if (mode === "push" && !adopt)
        window.history.pushState({ detonadoEntry: entry }, "", url);
      else window.history.replaceState({ detonadoEntry: entry }, "", url);
    } catch {
      // histórico indisponível: a navegação na tela continua funcionando
    }
  }
  function pushNav(entry: Omit<NavEntry, "id">) {
    const full: NavEntry = { ...entry, id: ++navIdRef.current };
    navEntries.current = navEntries.current.slice(0, navIndex.current + 1);
    navEntries.current.push(full);
    navIndex.current = navEntries.current.length - 1;
    currentEntry.current = full;
    writeHistory(full, "push");
    return full;
  }
  function replaceNav(entry: Omit<NavEntry, "id">) {
    const id = currentEntry.current?.id ?? ++navIdRef.current;
    const full: NavEntry = { ...entry, id };
    if (navEntries.current.length === 0) navEntries.current = [full];
    else navEntries.current[navIndex.current] = full;
    currentEntry.current = full;
    writeHistory(full, "replace");
    return full;
  }
  // Entrada da seção destino, já com o foco ativo dela (se houver):
  // voltar para uma seção restaura o item em foco que ela tinha.
  function sectionEntry(next: Tab): Omit<NavEntry, "id"> {
    if (next === "mapa" && mapModeRef.current === "tudo" && tudoSelectedIdRef.current)
      return {
        kind: "section", tab: next,
        focus: {
          surface: "mapa", itemId: tudoSelectedIdRef.current, area, tudo: true,
          key: tudoSelectedKeyRef.current ?? undefined,
        },
      };
    if (next === "mapa" && selectedIdRef.current)
      return {
        kind: "section", tab: next,
        focus: {
          surface: "mapa", itemId: selectedIdRef.current, area,
          key: mapPinKeyRef.current ?? undefined,
        },
      };
    if (next === "colecionaveis" && colSelectedIdRef.current)
      return {
        kind: "section", tab: next,
        focus: {
          surface: "colecionaveis",
          itemId: colSelectedIdRef.current,
          area: colArea,
          colType,
          key: colPinKeyRef.current ?? undefined,
        },
      };
    for (const cached of catalogStateCache.values()) {
      if (cached.tab === next && cached.selectedId)
        return {
          kind: "section", tab: next,
          focus: { surface: "catalogo", itemId: cached.selectedId, area: cached.area },
        };
    }
    return { kind: "section", tab: next, focus: null };
  }
  // Prepara a entrada da seção destino antes de empilhar foco/ficha:
  // overlay é substituído (nunca fica embaixo do destino).
  function prepareDestination(next: Tab) {
    const cur = currentEntry.current;
    if (cur?.kind === "overlay") {
      replaceNav({ kind: "section", tab: next, focus: null });
    } else if (cur?.kind === "detail") {
      // Ficha embaixo: o foco empilha direto sobre ela (pilha de fichas).
      return;
    } else if (next !== tabRef.current) {
      scrollByTab.current[tabRef.current] = pageScrollY();
      pushNav({ kind: "section", tab: next, focus: null });
    }
  }
  function enterFocusNav(focus: NavFocus, focusTab: Tab) {
    const cur = currentEntry.current;
    if (cur?.kind === "section" && cur.focus?.surface === focus.surface) {
      // Troca de item dentro do foco: mesma entrada, item novo.
      replaceNav({ kind: "section", tab: focusTab, focus });
    } else if (cur?.kind === "overlay") {
      replaceNav({ kind: "section", tab: focusTab, focus });
    } else {
      pushNav({ kind: "section", tab: focusTab, focus });
    }
  }
  // Consome a entrada de foco atual (vira a seção sem foco).
  function consumeFocusNav(surface: FocusSurface, focusTab: Tab) {
    const cur = currentEntry.current;
    if (cur?.kind === "section" && cur.focus?.surface === surface) {
      replaceNav({ kind: "section", tab: focusTab, focus: null });
    }
  }
  function goTab(next: Tab, opts?: { top?: boolean }) {
    const cur = currentEntry.current;
    setMaisOpen(false);
    setSearchOpen(false);
    setModalId(null);
    if (next === tab && cur?.kind !== "overlay") {
      scrollPageTo(0, true);
      return;
    }
    scrollByTab.current[tab] = pageScrollY();
    if (opts?.top) scrollByTab.current[next] = 0;
    if (cur?.kind === "overlay") replaceNav(sectionEntry(next));
    else pushNav(sectionEntry(next));
    setTab(next);
    restoreScroll(next);
  }
  function openMais() {
    if (maisOpen) return;
    const cur = currentEntry.current;
    if (cur?.kind === "overlay")
      replaceNav({ kind: "overlay", tab, overlay: "mais" });
    else pushNav({ kind: "overlay", tab, overlay: "mais" });
    setSearchOpen(false);
    setMaisOpen(true);
  }
  function showSearch() {
    if (searchOpen) return;
    const cur = currentEntry.current;
    if (cur?.kind === "overlay")
      replaceNav({ kind: "overlay", tab, overlay: "busca" });
    else pushNav({ kind: "overlay", tab, overlay: "busca" });
    setMaisOpen(false);
    setSearchOpen(true);
  }
  function openSearch() {
    setSuppressSearchKeyboard(false);
    showSearch();
  }
  function openSearchResult(open: () => void) {
    setSearchReturn({ query, groups: new Set(expandedSearchGroups), scroll: searchScroller.current?.scrollTop ?? 0 });
    open();
  }
  function returnToSearch(fallback = "") {
    setSuppressSearchKeyboard(true);
    setQuery(searchReturn?.query || fallback);
    setExpandedSearchGroups(new Set(searchReturn?.groups));
    searchScrollToRestore.current = searchReturn?.scroll ?? 0;
    showSearch();
  }
  // Fechar overlay/ficha pelo X consome a entrada via Voltar, para o
  // botão voltar do navegador não reabrir o que já foi fechado.
  function closeOverlay(kind: "mais" | "busca" | "ficha") {
    const cur = currentEntry.current;
    if (
      (kind === "ficha" && cur?.kind === "detail") ||
      (kind !== "ficha" && cur?.kind === "overlay" && cur.overlay === kind)
    ) {
      window.history.back();
      return;
    }
    if (kind === "mais") setMaisOpen(false);
    if (kind === "busca") setSearchOpen(false);
    if (kind === "ficha") setModalId(null);
  }
  function goToAnchor(next: Tab, anchor: string) {
    setHighlightAnchor(anchor);
    prepareDestination(next);
    setMaisOpen(false);
    setSearchOpen(false);
    setModalId(null);
    if (next !== tabRef.current) {
      scrollByTab.current[tabRef.current] = pageScrollY();
      setTab(next);
    }
    scrollToAnchor(anchor);
  }

  // Entrada do histórico em formato antigo/inválido nunca é aplicada:
  // o Voltar cai no Início em vez de travar ou abrir seção inexistente.
  function validNavEntry(v: unknown): NavEntry | null {
    if (!isRecord(v)) return null;
    const tab = cleanEnum<Tab>(v.tab, PERSISTED_TAB_KEYS);
    if (!tab || typeof v.id !== "number") return null;
    if (v.kind === "overlay") {
      if (v.overlay !== "mais" && v.overlay !== "busca") return null;
      return { id: v.id, kind: "overlay", tab, overlay: v.overlay };
    }
    if (v.kind === "detail") {
      const modalId = cleanId(v.modalId);
      if (!modalId) return null;
      return { id: v.id, kind: "detail", tab, modalId };
    }
    if (v.kind !== "section") return null;
    let focus: NavFocus | null = null;
    if (isRecord(v.focus)) {
      const itemId = cleanId(v.focus.itemId);
      const surface = v.focus.surface;
      if (
        itemId &&
        (surface === "mapa" ||
          surface === "colecionaveis" ||
          surface === "catalogo")
      ) {
        const key = cleanId(v.focus.key);
        focus = {
          surface,
          itemId,
          area: cleanEnum<MapArea>(v.focus.area, PERSISTED_AREA_KEYS),
          colType: cleanEnum<CollectibleType>(
            v.focus.colType,
            PERSISTED_COL_TYPE_KEYS,
          ),
          tudo: v.focus.tudo === true ? true : undefined,
          // Entradas antigas não têm chave: applyEntry deriva do
          // item+área. Chave inválida também cai na derivação.
          key: typeof key === "string" ? key : undefined,
        };
      }
    }
    return { id: v.id, kind: "section", tab, focus };
  }

  // Chave do pin para restaurar o foco numa travessia: a guardada na
  // entrada; entradas antigas (sem chave) derivam do item+área.
  function restoredFocusKey(focus: NavFocus): string | null {
    if (focus.key) return focus.key;
    if (focus.surface === "mapa" && focus.tudo) {
      return (
        allTudoEntries.find(
          (e) => e.id === focus.itemId && e.area === focus.area,
        )?.key ??
        allTudoEntries.find((e) => e.id === focus.itemId)?.key ??
        null
      );
    }
    if (focus.surface === "mapa") {
      const item = ITEMS.find((i) => i.id === focus.itemId);
      if (!item) return null;
      const locs = secretLocations(item);
      if (locs.length <= 1) return null;
      const idx = locs.findIndex((l) => l.area === focus.area);
      return placeProgressId(focus.itemId, idx >= 0 ? idx : 0);
    }
    if (focus.surface === "colecionaveis") {
      const item = COLLECTIBLE_ITEMS.find((i) => i.id === focus.itemId);
      if (!item) return null;
      const locs = collectibleLocations(item);
      if (locs.length <= 1) return null;
      const loc = locs.find((l) => l.area === focus.area) ?? locs[0];
      return loc ? placeProgressId(focus.itemId, loc.index) : null;
    }
    return null;
  }

  // Aplica uma entrada do histórico (Voltar/Avançar): seção, overlay,
  // ficha e foco voltam exatamente como estavam naquela entrada.
  function applyEntry(entry: NavEntry) {
    const prevTab = tabRef.current;
    currentEntry.current = entry;
    setMaisOpen(entry.kind === "overlay" && entry.overlay === "mais");
    setSearchOpen(entry.kind === "overlay" && entry.overlay === "busca");
    setModalId(entry.kind === "detail" ? (entry.modalId ?? null) : null);
    if (entry.tab !== prevTab) {
      scrollByTab.current[prevTab] = pageScrollY();
      setTab(entry.tab);
    }
    if (entry.kind === "section") {
      const focus = entry.focus ?? null;
      if (focus?.surface === "mapa") {
        setMapSheet("recolhido");
        if (focus.area) setArea(focus.area);
        if (focus.tudo) {
          setMapMode("tudo");
          setTudoSelectedId(focus.itemId);
          setTudoSelectedKey(restoredFocusKey(focus));
          setTudoFocus((f) => ({ nonce: f.nonce + 1, zoom: true }));
        } else {
          setMapMode("segredos");
          setSelectedId(focus.itemId);
          setMapPinKey(restoredFocusKey(focus));
          setMapFocus((f) => ({ nonce: f.nonce + 1, zoom: true }));
        }
        requestAnimationFrame(() =>
          mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
      } else if (entry.tab === "mapa" && tudoSelectedIdRef.current) {
        // Voltar do navegador sai do foco para todos os pins da camada
        // atual no mapa — não para a lista.
        setMapSheet("recolhido");
        setTudoSelectedId(null);
        setTudoSelectedKey(null);
        setTudoPendingCross(null);
        setTudoRouteHistory([]);
        setShowAllSignal((n) => n + 1);
        requestAnimationFrame(() =>
          mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
      } else if (entry.tab === "mapa" && selectedIdRef.current) {
        setMapSheet("recolhido");
        setSelectedId(null);
        setMapPinKey(null);
        setShowAllSignal((n) => n + 1);
        requestAnimationFrame(() =>
          mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
      }
      if (focus?.surface === "colecionaveis") {
        if (focus.colType) setColType(focus.colType);
        if (focus.area) setColArea(focus.area);
        setColSelectedId(focus.itemId);
        setColPinKey(restoredFocusKey(focus));
        setColFocus((f) => ({ nonce: f.nonce + 1, zoom: true }));
        requestAnimationFrame(() =>
          colMapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
      } else if (entry.tab === "colecionaveis" && colSelectedIdRef.current) {
        // Voltar do navegador sai do foco para todos os pins do tipo no
        // mapa, mantendo zoom e centro atuais — não para a lista nem
        // reenquadrando a região.
        setColSelectedId(null);
        setColPinKey(null);
        setColPendingCross(null);
        setColRouteHistory([]);
        setColShowAllSignal((n) => n + 1);
        requestAnimationFrame(() =>
          colMapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
      }
      if (focus?.surface === "catalogo") {
        setCatalogFocus({ tab: entry.tab, itemId: focus.itemId, nonce: Date.now() });
      } else {
        window.dispatchEvent(
          new CustomEvent("detonado-exit-focus", { detail: { tab: entry.tab } }),
        );
      }
      if (!focus && entry.tab !== prevTab) restoreScroll(entry.tab);
    }
  }

  useEffect(() => {
    // Entrada inicial reflete o subestado restaurado (seção + foco).
    const initial: NavEntry = { ...sectionEntry(tabRef.current), id: ++navIdRef.current };
    navEntries.current = [initial];
    navIndex.current = 0;
    currentEntry.current = initial;
    writeHistory(initial, "replace");
    const onPop = (e: PopStateEvent) => {
      const raw = (e.state as { detonadoEntry?: unknown } | null)
        ?.detonadoEntry;
      if (raw === undefined) return;
      const entry = validNavEntry(raw);
      if (!entry) {
        // Entrada incompatível: fecha overlays e volta ao Início.
        const fallback: NavEntry = {
          id: ++navIdRef.current,
          kind: "section",
          tab: "geral",
          focus: null,
        };
        navEntries.current = [fallback];
        navIndex.current = 0;
        applyEntry(fallback);
        return;
      }
      const idx = navEntries.current.findIndex((n) => n.id === entry.id);
      if (idx >= 0) navIndex.current = idx;
      applyEntry(entry);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const progress = useQuery({ queryKey: ["progress"], queryFn: () => api.getProgress({}) });
  const savingsQuery = useQuery({ queryKey: ["savings"], queryFn: () => api.getSavings({}) });
  const doneIds = useMemo(() => {
    const ids = new Set(progress.data?.doneIds ?? []);
    // Padrão "já resolvido" só vale enquanto o jogador não tiver mexido no
    // item: qualquer marcação explícita (inclusive desmarcar) prevalece.
    if (progress.data) {
      const touched = new Set(progress.data.touchedIds);
      for (const id of DEFAULT_DONE_IDS) {
        if (!touched.has(id)) ids.add(id);
      }
    }
    return ids;
  }, [progress.data]);
  const lostIds = useMemo(() => {
    const ids = new Set(progress.data?.lostIds ?? []);
    if (progress.data) {
      const touched = new Set(progress.data.touchedIds);
      for (const id of DEFAULT_LOST_IDS) {
        if (!touched.has(id) && !doneIds.has(id)) ids.add(id);
      }
    }
    return ids;
  }, [progress.data, doneIds]);

  // Check por lugar (item multi-lugar): cada lugar tem estado próprio
  // salvo na chave item+lugar (placeProgressId); o item só conta como
  // concluído com TODOS os lugares marcados — denominadores não mudam.
  // Migração: item marcado como feito antes dos sub-pins (só a linha do
  // item existe) mantém todos os lugares marcados; ao desmarcar um
  // lugar, os outros são materializados como feitos para não perder
  // progresso. Item de um lugar só continua exatamente como antes.
  const touchedIds = useMemo(
    () => new Set(progress.data?.touchedIds ?? []),
    [progress.data],
  );
  const placeStateOf = (id: string, index: number): ItemState => {
    if (locationCount(id) <= 1) {
      return doneIds.has(id) ? "feito" : lostIds.has(id) ? "perdi" : "pendente";
    }
    const key = placeProgressId(id, index);
    if (doneIds.has(key)) return "feito";
    if (lostIds.has(key)) return "perdi";
    if (touchedIds.has(key)) return "pendente";
    // Sem linha própria: herda o estado do item (migração).
    return doneIds.has(id) ? "feito" : "pendente";
  };
  const placesDoneOf = (id: string): number => {
    const total = locationCount(id);
    let n = 0;
    for (let i = 0; i < total; i++) {
      if (placeStateOf(id, i) === "feito") n += 1;
    }
    return n;
  };
  const placeDoneArray = (id: string): boolean[] =>
    Array.from({ length: locationCount(id) }, (_, i) =>
      placeStateOf(id, i) === "feito",
    );
  // Lugar que ainda falta de verdade (cópia alternativa já satisfeita
  // por outra cópia não é pendência nem destino de rota).
  const placeNeeded = (id: string, index: number): boolean =>
    placeStateOf(id, index) === "pendente" &&
    placeStillNeeded(id, index, placeDoneArray(id));
  // Próximo lugar pendente do item depois de marcar o atual (cópia
  // alternativa satisfeita não avança para a outra cópia).
  const nextNeededPlace = (id: string, current: number): number => {
    const done = placeDoneArray(id);
    done[current] = true;
    if (placesComplete(id, done)) return -1;
    return done.findIndex(
      (d, i) => i !== current && !d && placeStillNeeded(id, i, done),
    );
  };
  const stateOf = (id: string): ItemState => {
    const total = locationCount(id);
    if (total > 1) {
      if (placesComplete(id, placeDoneArray(id))) return "feito";
      if (lostIds.has(id)) return "perdi";
      return "pendente";
    }
    return doneIds.has(id) ? "feito" : lostIds.has(id) ? "perdi" : "pendente";
  };

  const setState = useMutation({
    mutationFn: async (args: {
      itemId: string;
      state: ItemState;
      // Escrita de um lugar específico do item multi-lugar.
      placeIndex?: number;
    }) => {
      const total = locationCount(args.itemId);
      const writes: Array<{ itemId: string; state: ItemState }> = [];
      if (total > 1 && args.placeIndex != null) {
        const idx = args.placeIndex;
        // Materializa os outros lugares herdados do item feito antes
        // de mexer neste, para o progresso antigo não se perder.
        for (let i = 0; i < total; i++) {
          if (i === idx) continue;
          const key = placeProgressId(args.itemId, i);
          if (!touchedIds.has(key) && doneIds.has(args.itemId)) {
            writes.push({ itemId: key, state: "feito" });
          }
        }
        writes.push({
          itemId: placeProgressId(args.itemId, idx),
          state: args.state,
        });
        const doneAfter = placeDoneArray(args.itemId);
        doneAfter[idx] = args.state === "feito";
        if (placesComplete(args.itemId, doneAfter)) {
          writes.push({ itemId: args.itemId, state: "feito" });
        } else if (doneIds.has(args.itemId) || lostIds.has(args.itemId)) {
          // Sai do feito/perdi do item: vira parcial pendente.
          writes.push({ itemId: args.itemId, state: "pendente" });
        }
      } else if (total > 1 && args.state !== "perdi") {
        // Checkbox do item inteiro: marca/desmarca todos os lugares.
        writes.push({ itemId: args.itemId, state: args.state });
        for (let i = 0; i < total; i++) {
          writes.push({
            itemId: placeProgressId(args.itemId, i),
            state: args.state,
          });
        }
      } else {
        writes.push({ itemId: args.itemId, state: args.state });
      }
      let last: { itemId: string; state: ItemState } | undefined;
      for (const write of writes) {
        last = await api.setState(write);
      }
      // Cadeia 1010 grava item + passo da ordem juntos (ver chain1010Writes).
      if (args.placeIndex == null) {
        for (const write of chain1010Writes(args.itemId, args.state, doneIds)) {
          if (write.itemId === args.itemId && write.state === args.state) continue;
          last = await api.setState(write);
        }
      }
      return last ?? { itemId: args.itemId, state: args.state };
    },
    onSuccess: () => setNotice(""),
    onError: () => setNotice("Não consegui salvar agora. Tenta de novo."),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["progress"] }),
  });

  const catalogSetState = (
    itemId: string,
    state: ItemState,
    onSuccess?: () => void,
  ) => setState.mutate({ itemId, state }, { onSuccess });
  const catalogSetPlaceState = (
    itemId: string,
    placeIndex: number,
    state: ItemState,
    onSuccess?: () => void,
  ) => setState.mutate({ itemId, state, placeIndex }, { onSuccess });

  // Só o controle do item sendo salvo fica desabilitado; o resto do
  // checklist continua clicável durante a gravação.
  const isSaving = (id: string) =>
    setState.isPending && setState.variables?.itemId === id;

  const totals = useMemo(() => {
    const done = ITEMS.filter((i) => stateOf(i.id) === "feito").length;
    const lost = ITEMS.filter((i) => stateOf(i.id) === "perdi").length;
    const base = ITEMS.length - lost;
    return { done, lost, total: ITEMS.length, pct: base ? Math.round((done / base) * 100) : 0 };
  }, [doneIds, lostIds]);

  const areaCounts = useMemo(() => {
    const out = {} as Record<MapArea, { done: number; lost: number; total: number }>;
    for (const a of MAP_AREAS) {
      const items = ITEMS.filter((i) => i.area === a);
      out[a] = {
        done: items.filter((i) => stateOf(i.id) === "feito").length,
        lost: items.filter((i) => stateOf(i.id) === "perdi").length,
        total: items.length,
      };
    }
    return out;
  }, [doneIds, lostIds]);

  const areaItems = useMemo(() => ITEMS.filter((i) => i.area === area), [area]);
  const visible = useMemo(
    () =>
      areaItems.filter((i) => {
        if (stateFilter === "feito" && stateOf(i.id) !== "feito") return false;
        if (stateFilter === "perdi" && stateOf(i.id) !== "perdi") return false;
        if (stateFilter === "pendente" && stateOf(i.id) !== "pendente") return false;
        if (
          stateFilter !== "todos" &&
          stateFilter !== "feito" &&
          stateFilter !== "perdi" &&
          stateFilter !== "pendente" &&
          i.status !== stateFilter
        )
          return false;
        if (category !== "todas" && i.category !== category) return false;
        const mq = normalizeText(mapQuery.trim());
        if (mq.length >= 2) {
          const hay = normalizeText(
            `${i.title} ${i.where} ${i.category} ${i.reward}`,
          );
          if (!mq.split(/\s+/).every((w) => hay.includes(w))) return false;
        }
        return true;
      }),
    [areaItems, stateFilter, category, mapQuery, doneIds, lostIds],
  );


  // Pins da camada Segredos na região: todos os lugares (sub-pins) dos
  // itens que casam com os filtros, inclusive lugares de itens cuja
  // região "de casa" é outra (ex.: bunker do Russo em Sharktooth
  // aparece no mapa de Key Lento). Estado do selo = estado do lugar.
  const secretPins = useMemo<PinEntry[]>(() => {
    const out: PinEntry[] = [];
    const mq = normalizeText(mapQuery.trim());
    for (const item of ITEMS) {
      if (item.area === "capitulo-3") continue;
      if (stateFilter === "feito" && stateOf(item.id) !== "feito") continue;
      if (stateFilter === "perdi" && stateOf(item.id) !== "perdi") continue;
      if (stateFilter === "pendente" && stateOf(item.id) !== "pendente") continue;
      if (
        stateFilter !== "todos" &&
        stateFilter !== "feito" &&
        stateFilter !== "perdi" &&
        stateFilter !== "pendente" &&
        item.status !== stateFilter
      )
        continue;
      if (category !== "todas" && item.category !== category) continue;
      if (mq.length >= 2) {
        const hay = normalizeText(
          `${item.title} ${item.where} ${item.category} ${item.reward}`,
        );
        if (!mq.split(/\s+/).every((w) => hay.includes(w))) continue;
      }
      const locations = secretLocations(item);
      locations.forEach((loc, index) => {
        if (loc.area !== area) return;
        out.push({
          key: locations.length > 1 ? placeProgressId(item.id, index) : item.id,
          id: item.id, x: loc.x, y: loc.y,
          label:
            locations.length > 1
              ? `${item.pin}${placeLetter(index)}`
              : String(item.pin),
          title: item.title, place: loc.name,
          color: STATUS_COLOR[item.status],
          icon: iconForCategory(item.category),
          state: placeStateOf(item.id, index),
          subIndex: index,
          subCount: locations.length,
          placeName: loc.name,
          approx: loc.approx,
        });
      });
    }
    // Item em foco sempre tem os sub-pins da região, mesmo se marcar
    // feito o tirar do filtro de pendentes no meio da navegação.
    if (selectedId && !out.some((pin) => pin.id === selectedId)) {
      const item = ITEMS.find((i) => i.id === selectedId);
      if (item) {
        const locations = secretLocations(item);
        locations.forEach((loc, index) => {
          if (loc.area !== area) return;
          out.push({
            key: locations.length > 1 ? placeProgressId(item.id, index) : item.id,
            id: item.id, x: loc.x, y: loc.y,
            label:
              locations.length > 1
                ? `${item.pin}${placeLetter(index)}`
                : String(item.pin),
            title: item.title, place: loc.name,
            color: STATUS_COLOR[item.status],
            icon: iconForCategory(item.category),
            state: placeStateOf(item.id, index),
            subIndex: index,
            subCount: locations.length,
            placeName: loc.name,
            approx: loc.approx,
          });
        });
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area, stateFilter, category, mapQuery, selectedId, doneIds, lostIds, touchedIds]);

  // Navegação do modo foco (segredos): itens com pin na região atual,
  // na ordem do catálogo de segredos.
  const secretFocusList = useMemo(() => {
    const seen = new Set<string>();
    const list: Item[] = [];
    for (const pin of secretPins) {
      if (seen.has(pin.id)) continue;
      seen.add(pin.id);
      const item = ITEMS.find((i) => i.id === pin.id);
      if (item) list.push(item);
    }
    return list;
  }, [secretPins]);
  const secretFocusIndex = secretFocusList.findIndex((i) => i.id === selectedId);
  const secretPrev = secretFocusIndex > 0 ? secretFocusList[secretFocusIndex - 1] : undefined;
  const secretNext =
    secretFocusIndex >= 0 && secretFocusIndex < secretFocusList.length - 1
      ? secretFocusList[secretFocusIndex + 1]
      : undefined;
  const secretNextPending =
    secretFocusIndex < 0
      ? undefined
      : (secretFocusList.slice(secretFocusIndex + 1).find((i) => stateOf(i.id) === "pendente") ??
        secretFocusList.slice(0, secretFocusIndex).find((i) => stateOf(i.id) === "pendente"));

  /* ---- Camada "Tudo": todos os pins da região, de todos os grupos.
     Entradas montadas das mesmas fontes das outras camadas (ids,
     coordenadas e número de selo da camada de origem preservados);
     spoiler fechado não entra. A numeração de colecionável/catálogo é
     a posição do item na lista da camada dele naquela região — a mesma
     que a aba de origem mostra sem filtros. ---- */
  const allTudoEntries = useMemo<TudoEntry[]>(() => {
    const out: TudoEntry[] = [];
    // Item multi-lugar: uma entrada por lugar (sub-pin com letra), em
    // todas as fontes. Número-base = posição do item na camada/região;
    // a letra é a posição global do lugar no item.
    for (const item of ITEMS) {
      if (item.pin <= 0 || item.area === "capitulo-3") continue;
      const locations = secretLocations(item);
      locations.forEach((loc, index) => {
        out.push({
          key: `seg-${item.id}-loc-${index + 1}`,
          id: item.id,
          kind: "segredo",
          group: "segredos",
          title: item.title,
          where:
            locations.length > 1 ? `${loc.name} — ${item.where}` : item.where,
          sub: `Segredos · ${item.category}`,
          icon: iconForCategory(item.category),
          area: loc.area,
          x: loc.x,
          y: loc.y,
          label:
            locations.length > 1
              ? `${item.pin}${placeLetter(index)}`
              : String(item.pin),
          detail: `O que fazer: ${item.how}\nRecompensa: ${item.reward}`,
          subIndex: index,
          subCount: locations.length,
          placeName: loc.name,
          placeTask: loc.task,
          approx: loc.approx,
        });
      });
    }
    const colCounters = new Map<string, number>();
    const colBase = new Map<string, number>();
    for (const item of COLLECTIBLE_ITEMS) {
      if (item.noLocation) continue;
      const typeLabel =
        COLLECTIBLE_TYPES.find((t) => t.key === item.type)?.label ?? item.type;
      const locations = collectibleLocations(item);
      for (const loc of locations) {
        const baseKey = `${item.id}:${loc.area}`;
        let n = colBase.get(baseKey);
        if (n == null) {
          const counterKey = `${item.type}:${loc.area}`;
          n = (colCounters.get(counterKey) ?? 0) + 1;
          colCounters.set(counterKey, n);
          colBase.set(baseKey, n);
        }
        out.push({
          key: `col-${item.id}-loc-${loc.index + 1}`,
          id: item.id,
          kind: "colecionavel",
          group: "colecionaveis",
          title: item.title,
          where:
            locations.length > 1 ? `${loc.name} — ${item.where}` : item.where,
          sub: `${typeLabel} · ${item.group}`,
          icon: iconForCollectible(item.type),
          area: loc.area,
          x: loc.x,
          y: loc.y,
          label:
            locations.length > 1 ? `${n}${placeLetter(loc.index)}` : String(n),
          genericKey: item.type,
          detail: `O que fazer: ${COLLECTIBLE_FICHA[item.type].fazer}\n100%: ${COLLECTIBLE_FICHA[item.type].cem}`,
          note: item.note,
          subIndex: loc.index,
          subCount: locations.length,
          placeName: loc.name,
          placeTask: loc.task,
          approx: loc.approx,
        });
      }
    }
    const catCounters = new Map<string, number>();
    const catBase = new Map<string, number>();
    for (const item of ALL_CATALOG_ITEMS) {
      if (item.spoiler && !spoilers.has(item.spoiler)) continue;
      const locations = itemLocations(
        item.id,
        item.area && item.x != null && item.y != null
          ? {
              area: item.area,
              x: item.x,
              y: item.y,
              name: item.where,
              task: item.detail,
              ...(item.exact ? { exact: true } : {}),
              ...(item.verified ? { verified: true } : {}),
              ...(item.approx ? { approx: true } : {}),
            }
          : null,
      );
      locations.forEach((loc, index) => {
        const baseKey = `${item.id}:${loc.area}`;
        let n = catBase.get(baseKey);
        if (n == null) {
          const counterKey = `${item.layer}:${loc.area}`;
          n = (catCounters.get(counterKey) ?? 0) + 1;
          catCounters.set(counterKey, n);
          catBase.set(baseKey, n);
        }
        out.push({
          key: `cat-${item.id}-loc-${index + 1}`,
          id: item.id,
          kind: "catalogo",
          group: tudoGroupOfLayer(item.layer),
          title: item.title,
          where:
            locations.length > 1 ? `${loc.name} — ${item.where}` : item.where,
          sub: `${CATALOG_LAYER_LABEL[item.layer]} · ${item.group}`,
          icon: iconForLayer(item.layer),
          area: loc.area,
          x: loc.x,
          y: loc.y,
          label:
            locations.length > 1
              ? `${n}${placeLetter(index)}`
              : String(n),
          zone: item.pinKind === "zona",
          reference: item.countsForGoal === false,
          genericKey: item.layer,
          detail: item.detail,
          meta: item.meta,
          subitems: item.subitems,
          linkItemId: item.linkItemId,
          linkLabel: item.linkLabel,
          subIndex: index,
          subCount: locations.length,
          placeName: loc.name,
          placeTask: loc.task,
          approx: loc.approx,
        });
      });
    }
    return out;
  }, [spoilers]);

  // Estado de uma entrada do Tudo = estado do lugar dela (item perdido
  // conta como perdido em todos os lugares).
  const tudoEntryState = (entry: TudoEntry): ItemState =>
    stateOf(entry.id) === "perdi"
      ? "perdi"
      : placeStateOf(entry.id, entry.subIndex ?? 0);
  const tudoEntryNeeded = (entry: TudoEntry): boolean =>
    !entry.reference &&
    tudoEntryState(entry) === "pendente" &&
    placeNeeded(entry.id, entry.subIndex ?? 0);

  const tudoMatchesQuery = (entry: TudoEntry, q: string) => {
    if (q.length < 2) return true;
    const hay = normalizeText(
      `${entry.title} ${entry.sub} ${entry.where} ${AREAS[entry.area].label}`,
    );
    return q.split(/\s+/).every((w) => hay.includes(w));
  };
  // Filtro de grupo + estado + busca, sem travar na região (contadores
  // por região e pool da rota usam esta base).
  const tudoFiltered = useMemo(() => {
    const q = normalizeText(tudoQuery.trim());
    return allTudoEntries.filter((entry) => {
      if (!tudoGroups.has(entry.group)) return false;
      if (
        tudoState === "pendente"
          ? !tudoEntryNeeded(entry)
          : tudoState !== "todos" && tudoEntryState(entry) !== tudoState
      )
        return false;
      return tudoMatchesQuery(entry, q);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allTudoEntries, tudoGroups, tudoState, tudoQuery, doneIds, lostIds]);

  const tudoAreaCounts = useMemo(() => {
    const out = {} as Record<MapArea, { done: number; total: number }>;
    for (const a of MAP_AREAS) out[a] = { done: 0, total: 0 };
    for (const entry of tudoFiltered) {
      out[entry.area].total += 1;
      if (tudoEntryState(entry) === "feito") out[entry.area].done += 1;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tudoFiltered, doneIds, lostIds]);

  const tudoGroupCounts = useMemo(() => {
    const q = normalizeText(tudoQuery.trim());
    const out = {} as Record<TudoGroup, number>;
    for (const g of TUDO_GROUPS) out[g.key] = 0;
    for (const entry of allTudoEntries) {
      if (entry.area !== area) continue;
      if (
        tudoState === "pendente"
          ? !tudoEntryNeeded(entry)
          : tudoState !== "todos" && tudoEntryState(entry) !== tudoState
      )
        continue;
      if (!tudoMatchesQuery(entry, q)) continue;
      out[entry.group] += 1;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allTudoEntries, area, tudoState, tudoQuery, doneIds, lostIds]);

  const tudoVisible = useMemo(
    () => tudoFiltered.filter((entry) => entry.area === area),
    [tudoFiltered, area],
  );
  const tudoPins = useMemo<PinEntry[]>(() => {
    const entries = [...tudoVisible];
    // Item em foco sempre tem pin, mesmo se marcar feito o tirar do
    // filtro de pendentes no meio da rota.
    if (tudoSelectedId) {
      // Todos os sub-pins do item em foco na região aparecem (os outros
      // lugares esmaecidos), mesmo fora do filtro de estado.
      for (const entry of allTudoEntries) {
        if (
          entry.id === tudoSelectedId &&
          entry.area === area &&
          !entries.some((e) => e.key === entry.key)
        ) {
          entries.push(entry);
        }
      }
    }
    return entries.map((entry) => ({
      key: entry.key,
      id: entry.id,
      x: entry.x,
      y: entry.y,
      label: entry.label,
      title: entry.title,
      place:
        entry.subCount && entry.subCount > 1
          ? `${entry.sub} · ${entry.placeName ?? ""}`
          : entry.sub,
      color: TUDO_GROUP_COLOR[entry.group],
      state: tudoEntryState(entry),
      zone: entry.zone,
      group: entry.group,
      icon: entry.icon,
      subIndex: entry.subIndex,
      subCount: entry.subCount,
      placeName: entry.placeName,
      approx: entry.approx,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tudoVisible, tudoSelectedId, tudoSelectedKey, allTudoEntries, area, doneIds, lostIds]);
  // Lista da região: um item por linha (pin alternativo/2ª cópia não
  // duplica a linha), ordenada por grupo e número do selo.
  const tudoList = useMemo(() => {
    const seen = new Set<string>();
    const list: TudoEntry[] = [];
    for (const entry of tudoVisible) {
      const dedupeKey = `${entry.kind}:${entry.id}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      list.push(entry);
    }
    const groupOrder = new Map(TUDO_GROUPS.map((g, i) => [g.key, i]));
    return list.sort(
      (a, b) =>
        (groupOrder.get(a.group) ?? 0) - (groupOrder.get(b.group) ?? 0) ||
        a.sub.localeCompare(b.sub, "pt-BR") ||
        (parseInt(a.label, 10) || 0) - (parseInt(b.label, 10) || 0) ||
        a.title.localeCompare(b.title, "pt-BR"),
    );
  }, [tudoVisible]);
  const tudoSelected =
    allTudoEntries.find(
      (entry) => entry.key === tudoSelectedKey && entry.id === tudoSelectedId,
    ) ??
    tudoVisible.find((entry) => entry.id === tudoSelectedId) ??
    allTudoEntries.find(
      (entry) => entry.id === tudoSelectedId && entry.area === area,
    ) ??
    null;
  const tudoFocusIndex = tudoList.findIndex((e) => e.id === tudoSelectedId);
  const tudoGuidePrev =
    tudoFocusIndex > 0 ? tudoList[tudoFocusIndex - 1] : undefined;
  const tudoGuideNext =
    tudoFocusIndex >= 0 && tudoFocusIndex < tudoList.length - 1
      ? tudoList[tudoFocusIndex + 1]
      : undefined;
  const tudoGuideNextPendingItem =
    tudoFocusIndex < 0
      ? undefined
      : (tudoList
          .slice(tudoFocusIndex + 1)
          .find((e) => !e.reference && stateOf(e.id) === "pendente") ??
        tudoList
          .slice(0, tudoFocusIndex)
          .find((e) => !e.reference && stateOf(e.id) === "pendente"));
  // Destino do avanço = lugar pendente desse item (na região, se houver).
  const tudoGuideNextPending = tudoGuideNextPendingItem
    ? (allTudoEntries.find(
        (e) =>
          e.kind === tudoGuideNextPendingItem.kind &&
          e.id === tudoGuideNextPendingItem.id &&
          e.area === area &&
          tudoEntryNeeded(e),
      ) ??
      allTudoEntries.find(
        (e) =>
          e.kind === tudoGuideNextPendingItem.kind &&
          e.id === tudoGuideNextPendingItem.id &&
          tudoEntryNeeded(e),
      ) ??
      tudoGuideNextPendingItem)
    : undefined;
  // Pool da rota: pendentes visíveis pelos filtros ligados (grupo,
  // estado e busca), em qualquer região — trocar de região pede
  // confirmação, como nas outras camadas.
  const tudoRoutePool = useMemo(
    () =>
      tudoFiltered.filter((entry) => tudoEntryNeeded(entry)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tudoFiltered, doneIds, lostIds],
  );
  const tudoNearest = useMemo(() => {
    if (!tudoSelected) return null;
    const here = { x: tudoSelected.x, y: tudoSelected.y };
    const candidates = tudoRoutePool.filter((e) => e.id !== tudoSelected.id);
    let best: { entry: TudoEntry; dist: number } | null = null;
    for (const entry of candidates) {
      if (entry.area !== area) continue;
      const dist = pinDistancePct(area, here, entry);
      if (!best || dist < best.dist) best = { entry, dist };
    }
    if (best) return { ...best, cross: false as const };
    const cross = candidates.filter((e) => e.area !== area);
    if (cross.length === 0) return null;
    const counts = new Map<MapArea, number>();
    for (const entry of cross) {
      counts.set(entry.area, (counts.get(entry.area) ?? 0) + 1);
    }
    let targetArea: MapArea | null = null;
    let targetCount = -1;
    for (const a of MAP_AREAS) {
      const c = counts.get(a) ?? 0;
      if (c > targetCount) { targetArea = a; targetCount = c; }
    }
    if (!targetArea) return null;
    const entry = cross.find((e) => e.area === targetArea);
    if (!entry) return null;
    return { entry, dist: null, cross: true as const, pendingThere: targetCount };
  }, [tudoSelected, area, tudoRoutePool]);

  const colTypeInfo = COLLECTIBLE_TYPES.find((t) => t.key === colType) ?? COLLECTIBLE_TYPES[0]!;
  const colOfType = useMemo(
    () => COLLECTIBLE_ITEMS.filter((i) => i.type === colType),
    [colType],
  );
  // Totais por tipo contam só itens com local publicado: as 3 Ed Comics
  // sem local ficam fora da conta (não são pendentes impossíveis).
  const colDoneByType = useMemo(() => {
    const out = {} as Record<CollectibleType, { done: number; total: number }>;
    for (const t of COLLECTIBLE_TYPES) out[t.key] = { done: 0, total: 0 };
    for (const i of COLLECTIBLE_ITEMS) {
      if (i.noLocation) continue;
      out[i.type].total += 1;
      if (stateOf(i.id) === "feito") out[i.type].done += 1;
    }
    return out;
  }, [doneIds]);
  const tabCounters = useMemo<Partial<Record<Tab, string>>>(() => {
    const count = (items: Array<{ id: string; countsForGoal?: boolean }>) => {
      const goal = items.filter((i) => i.countsForGoal !== false);
      return `${goal.filter((i) => stateOf(i.id) === "feito").length}/${goal.length}`;
    };
    const byLayers = (layers: string[]) =>
      count(
        ALL_CATALOG_ITEMS.filter((i) =>
          layers.includes(i.layer),
        ),
      );
    const colDone = COLLECTIBLE_TYPES.reduce(
      (n, t) => n + colDoneByType[t.key].done,
      0,
    );
    const colTotal = COLLECTIBLE_TYPES.reduce(
      (n, t) => n + colDoneByType[t.key].total,
      0,
    );
    return {
      geral: `${totals.done}/${totals.total - totals.lost}`,
      mapa: `${totals.done}/${totals.total - totals.lost}`,
      colecionaveis: `${colDone}/${colTotal}`,
      operacoes: byLayers(["operacoes", "bancos", "vaults"]),
      armas: byLayers(["armas-padrao", "armas-unicas"]),
      garagem: byLayers(["garagens"]),
      carros: byLayers(["randy", "standouts", "especiais", "album"]),
      atividades: byLayers([
        "corridas", "race-challenges", "tiro", "sinuca", "campos",
        "fliperamas", "academias", "pesca", "challenges",
      ]),
      animais: byLayers(["animais", "snapmatic"]),
      eventos: byLayers(["strangers", "styles"]),
      personagem: byLayers(["bonus"]),
      trofeus: byLayers(["trofeus", "cheats"]),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doneIds, totals, colDoneByType]);

  const stuntPoolDone = STUNT_TYPES.reduce((n, t) => n + colDoneByType[t].done, 0);
  const tabCountersRef = useRef(tabCounters);
  tabCountersRef.current = tabCounters;
  // done/total = itens com local publicado (denominador de fechamento);
  // unknown = sem local publicado (Ed Comics #4–#6), fora dessa conta.
  // Um conjunto só conta como completo para a meta se TODAS as cartas
  // estiverem feitas, inclusive as sem local.
  const colGroups = useMemo(() => {
    const groups = new Map<
      string,
      { done: number; total: number; unknown: number; doneAll: number; totalAll: number }
    >();
    for (const i of colOfType) {
      const g =
        groups.get(i.group) ?? { done: 0, total: 0, unknown: 0, doneAll: 0, totalAll: 0 };
      g.totalAll += 1;
      if (stateOf(i.id) === "feito") g.doneAll += 1;
      if (i.noLocation) {
        g.unknown += 1;
      } else {
        g.total += 1;
        if (stateOf(i.id) === "feito") g.done += 1;
      }
      groups.set(i.group, g);
    }
    return [...groups.entries()].map(([name, v]) => ({
      name,
      ...v,
      complete: v.doneAll === v.totalAll,
    }));
  }, [colOfType, doneIds]);
  const colSetsComplete = colGroups.filter((g) => g.complete).length;
  // Contagem por região é por local pinável: a segunda cópia de uma carta
  // do Starlet conta na região dela também (é pegável lá).
  const colAreaCounts = useMemo(() => {
    const out = {} as Record<MapArea, { done: number; total: number }>;
    for (const a of MAP_AREAS) out[a] = { done: 0, total: 0 };
    for (const i of colOfType) {
      for (const loc of collectibleLocations(i)) {
        out[loc.area].total += 1;
        if (placeStateOf(i.id, loc.index) === "feito") out[loc.area].done += 1;
      }
    }
    return out;
  }, [colOfType, doneIds]);
  const colVisible = useMemo(() => {
    const q = colQuery.trim().toLowerCase();
    return colOfType.filter((i) => {
      if (q.length >= 2) {
        const areas = collectibleLocations(i)
          .map((l) => AREAS[l.area].label)
          .join(" ");
        return `${i.title} ${i.group} ${i.where} ${areas}`.toLowerCase().includes(q);
      }
      if (colGroup !== "todos" && i.group !== colGroup) return false;
      if (colState !== "todos" && stateOf(i.id) !== colState) return false;
      // Sem local publicado: aparece na lista do conjunto (com ⚠️, sem
      // foco no mapa), mas não entra em nenhuma região.
      if (i.noLocation) return colGroup === i.group;
      // Item com segunda cópia aparece na lista das duas regiões.
      return collectibleLocations(i).some((l) => l.area === colArea);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colOfType, colQuery, colArea, colGroup, colState, doneIds, lostIds]);
  const colPins = useMemo<PinEntry[]>(() => {
    const out: PinEntry[] = [];
    const inArea = colVisible.filter((i) => locationInArea(i, colArea));
    inArea.forEach((item, idx) => {
      const locations = collectibleLocations(item);
      for (const loc of locations) {
        if (loc.area !== colArea) continue;
        out.push({
          key:
            locations.length > 1
              ? placeProgressId(item.id, loc.index)
              : item.id,
          id: item.id, x: loc.x, y: loc.y,
          label:
            locations.length > 1
              ? `${idx + 1}${placeLetter(loc.index)}`
              : String(idx + 1),
          title: item.title,
          place:
            locations.length > 1
              ? `${item.group} · ${loc.name}`
              : item.group,
          color: colTypeInfo.color,
          icon: iconForCollectible(item.type),
          state: placeStateOf(item.id, loc.index),
          subIndex: loc.index,
          subCount: locations.length,
          placeName: loc.name,
          approx: loc.approx,
        });
      }
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colVisible, colArea, colTypeInfo, doneIds, lostIds, touchedIds]);
  const colPinLabel = useMemo(() => {
    const map = new Map<string, string>();
    for (const pin of colPins) {
      if (!map.has(pin.id)) map.set(pin.id, pin.label);
    }
    return map;
  }, [colPins]);
  const colSelected =
    COLLECTIBLE_ITEMS.find((i) => i.id === colSelectedId && i.type === colType) ?? null;
  const colSelectedLocations = colSelected
    ? collectibleLocations(colSelected)
    : [];
  const colSelectedPlaceIndex = colSelected
    ? (parsePlaceKey(colPinKey, colSelected.id) ??
      Math.max(
        0,
        colSelectedLocations.findIndex((l) => l.area === colArea),
      ))
    : 0;
  const colSelectedLoc = colSelectedLocations[colSelectedPlaceIndex];
  const colProgress = useMemo(() => {
    if (colType === "cartas" || colType === "kenton") {
      return {
        done: colSetsComplete,
        goal: colTypeInfo.goalCount,
        text:
          colType === "cartas"
            ? `${colSetsComplete}/${colGroups.length} conjuntos completos · meta ${colTypeInfo.goalCount} de 18 · ${colDoneByType[colType].done}/${colDoneByType[colType].total} cartas localizadas · 3 Ed Comics sem local publicado, fora da conta`
            : `${colSetsComplete}/${colGroups.length} conjuntos completos · meta ${colTypeInfo.goalCount} · ${colDoneByType[colType].done}/${colDoneByType[colType].total} itens`,
      };
    }
    if (colType === "caixas") {
      return {
        done: colDoneByType[colType].done,
        goal: colTypeInfo.goalCount,
        text: `${colDoneByType[colType].done}/${colDoneByType[colType].total} abertas · cobertura mapeada (contagens das fontes divergem: 240/257/378/585) · sem meta de 100%`,
      };
    }
    if (STUNT_TYPES.includes(colType)) {
      return {
        done: stuntPoolDone,
        goal: 300,
        text: `Pool de stunts ${stuntPoolDone}/397 · meta 300 · troféu Cunning Stunts aos 250 · este tipo: ${colDoneByType[colType].done}/${colDoneByType[colType].total}`,
      };
    }
    return {
      done: colDoneByType[colType].done,
      goal: colTypeInfo.goalCount,
      text: `${colDoneByType[colType].done}/${colDoneByType[colType].total} · meta do 100%: ${colTypeInfo.goal}`,
    };
  }, [colType, colSetsComplete, colGroups.length, colDoneByType, colTypeInfo, stuntPoolDone]);

  // Navegação do modo foco (colecionáveis), dois modos de avanço:
  // - "guia": anterior/próximo e próximo pendente seguem a lista filtrada;
  // - "proximidade" (padrão): Próximo e "Feito — próximo pendente" levam
  //   ao pendente mais perto do pin atual, na mesma região e no filtro
  //   ativo (tipo + busca/grupo/estado). Esgotou a região, o destino vira
  //   a região com mais pendentes do filtro — e trocar de mapa exige
  //   confirmação, nunca acontece em silêncio.
  const colFocusIndex = colVisible.findIndex((i) => i.id === colSelectedId);
  const colGuidePrev = colFocusIndex > 0 ? colVisible[colFocusIndex - 1] : undefined;
  const colGuideNext =
    colFocusIndex >= 0 && colFocusIndex < colVisible.length - 1
      ? colVisible[colFocusIndex + 1]
      : undefined;
  const colGuideNextPending =
    colFocusIndex < 0
      ? undefined
      : (colVisible.slice(colFocusIndex + 1).find((i) => stateOf(i.id) === "pendente") ??
        colVisible.slice(0, colFocusIndex).find((i) => stateOf(i.id) === "pendente"));

  // Pool da rota: pendentes do tipo que casam com busca/grupo/estado
  // ativos, sem travar na região atual (a região entra como preferência).
  const colRoutePool = useMemo(() => {
    const q = colQuery.trim().toLowerCase();
    return colOfType.filter((i) => {
      if (i.noLocation || stateOf(i.id) !== "pendente") return false;
      if (q.length >= 2) {
        const areas = collectibleLocations(i)
          .map((l) => AREAS[l.area].label)
          .join(" ");
        return `${i.title} ${i.group} ${i.where} ${areas}`.toLowerCase().includes(q);
      }
      if (colGroup !== "todos" && i.group !== colGroup) return false;
      // Filtro de estado em feitos/perdi: nenhum pendente casa com ele.
      if (colState === "feito" || colState === "perdi") return false;
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colOfType, colQuery, colGroup, colState, doneIds, lostIds]);

  const colNearest = useMemo(() => {
    if (!colSelected) return null;
    const here =
      colSelectedLoc && colSelectedLoc.area === colArea
        ? colSelectedLoc
        : locationInArea(colSelected, colArea);
    if (!here) return null;
    const candidates = colRoutePool.filter((i) => i.id !== colSelected.id);
    let best: { item: Collectible; loc: CollectibleLocation; dist: number } | null = null;
    for (const item of candidates) {
      // Só lugares pendentes contam: a rota mira o sub-pin pendente
      // mais próximo, não o lugar principal já marcado.
      for (const loc of locationsInArea(item, colArea)) {
        if (!placeNeeded(item.id, loc.index)) continue;
        const dist = pinDistancePct(colArea, here, loc);
        if (!best || dist < best.dist) best = { item, loc, dist };
      }
    }
    if (best) return { ...best, cross: false as const };
    // Região atual esgotada: destino = região com mais lugares
    // pendentes do filtro (distância entre mapas não é comparável).
    const cross = candidates.filter((i) =>
      collectibleLocations(i).some(
        (loc) =>
          loc.area !== colArea && placeNeeded(i.id, loc.index),
      ),
    );
    if (cross.length === 0) return null;
    const counts = new Map<MapArea, number>();
    for (const item of cross) {
      for (const loc of collectibleLocations(item)) {
        if (loc.area !== colArea && placeNeeded(item.id, loc.index))
          counts.set(loc.area, (counts.get(loc.area) ?? 0) + 1);
      }
    }
    let targetArea: MapArea | null = null;
    let targetCount = -1;
    for (const a of MAP_AREAS) {
      const c = counts.get(a) ?? 0;
      if (c > targetCount) { targetArea = a; targetCount = c; }
    }
    if (!targetArea) return null;
    const item = cross.find((i) =>
      locationsInArea(i, targetArea!).some((loc) =>
        placeNeeded(i.id, loc.index),
      ),
    );
    const loc = item
      ? locationsInArea(item, targetArea).find((l) =>
          placeNeeded(item.id, l.index),
        )
      : undefined;
    if (!item || !loc) return null;
    return { item, loc, dist: null, cross: true as const, pendingThere: targetCount };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colSelected, colSelectedLoc, colArea, colRoutePool, doneIds, lostIds, touchedIds]);

  function bestAreaForType(type: CollectibleType): MapArea {
    const counts = new Map<MapArea, number>();
    for (const i of COLLECTIBLE_ITEMS) {
      if (i.type !== type) continue;
      for (const loc of collectibleLocations(i)) {
        counts.set(loc.area, (counts.get(loc.area) ?? 0) + 1);
      }
    }
    let best: MapArea = "vice-city";
    let bestCount = -1;
    for (const a of MAP_AREAS) {
      const c = counts.get(a) ?? 0;
      if (c > bestCount) { best = a; bestCount = c; }
    }
    return best;
  }

  function resetColRoute() {
    setColPendingCross(null);
    setColRouteHistory([]);
  }

  // Selecionar um colecionável (lista, busca ou pin) entra no modo foco:
  // só o pin dele no mapa, aproximado, com a ficha logo abaixo. Se o item
  // tem cópia na região atual (segunda cópia do Starlet), o foco fica nela.
  // Rola até o mapa (não até a ficha) para o pin não ficar escondido.
  function pickCollectibleAt(
    item: Collectible,
    loc: CollectibleLocation,
    opts?: { keepZoom?: boolean },
  ) {
    const keepZoom =
      opts?.keepZoom ?? (colSelectedId !== null && colSelectedId !== item.id);
    const pinKey =
      collectibleLocations(item).length > 1
        ? placeProgressId(item.id, loc.index)
        : null;
    enterFocusNav(
      {
        surface: "colecionaveis", itemId: item.id, area: loc.area,
        colType: item.type, key: pinKey ?? undefined,
      },
      "colecionaveis",
    );
    setColFocus((f) => ({ nonce: f.nonce + 1, zoom: !keepZoom }));
    setColSelectedId(item.id);
    setColPinKey(pinKey);
    if (loc.area !== colArea) setColArea(loc.area);
    requestAnimationFrame(() =>
      colMapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }
  function pickCollectible(item: Collectible, opts?: { keepZoom?: boolean }) {
    if (item.noLocation) return;
    const loc = locationInArea(item, colArea) ?? collectibleLocations(item)[0];
    if (!loc) return;
    resetColRoute();
    pickCollectibleAt(item, loc, opts);
  }
  function clearColFocus() {
    if (colSelectedIdRef.current)
      consumeFocusNav("colecionaveis", "colecionaveis");
    setColSelectedId(null);
    setColPinKey(null);
    resetColRoute();
  }
  function exitColFocus() {
    const itemId = colSelectedIdRef.current;
    clearColFocus();
    if (itemId) scrollToAnchor(`row-col-${itemId}`);
  }
  function clearMapFocus() {
    if (selectedIdRef.current) consumeFocusNav("mapa", "mapa");
    setSelectedId(null);
    setMapPinKey(null);
  }

  // Navegação automática (anterior/próximo/feito): dentro da região vai
  // direto; para outra região, pede confirmação antes de trocar o mapa.
  function navigateCollectible(
    item: Collectible,
    loc: CollectibleLocation,
    kind: PendingCrossRegion["kind"],
  ) {
    if (loc.area !== colArea) {
      setColPendingCross({ itemId: item.id, targetArea: loc.area, place: loc.place, kind });
      return;
    }
    setColPendingCross(null);
    if (kind === "prev") {
      setColRouteHistory((h) => h.slice(0, -1));
    } else if (colSelected) {
      setColRouteHistory((h) => [
        ...h,
        { id: colSelected.id, area: colArea, placeIndex: colSelectedPlaceIndex },
      ]);
    }
    pickCollectibleAt(item, loc, { keepZoom: true });
  }
  function confirmCrossRegion() {
    const pending = colPendingCross;
    if (!pending) return;
    const item = COLLECTIBLE_ITEMS.find((i) => i.id === pending.itemId);
    const loc = item ? locationInArea(item, pending.targetArea) : undefined;
    setColPendingCross(null);
    if (!item || !loc) return;
    if (pending.kind === "prev") {
      setColRouteHistory((h) => h.slice(0, -1));
    } else if (colSelected) {
      setColRouteHistory((h) => [
        ...h,
        { id: colSelected.id, area: colArea, placeIndex: colSelectedPlaceIndex },
      ]);
    }
    pickCollectibleAt(item, loc, { keepZoom: true });
  }

  const colHistoryPrev = colRouteHistory[colRouteHistory.length - 1];
  function colPrevAction() {
    if (colRouteMode === "proximidade") {
      if (!colHistoryPrev) return;
      const item = COLLECTIBLE_ITEMS.find((i) => i.id === colHistoryPrev.id);
      const loc = item
        ? (collectibleLocations(item)[colHistoryPrev.placeIndex ?? -1] ??
          locationInArea(item, colHistoryPrev.area))
        : undefined;
      if (item && loc) navigateCollectible(item, loc, "prev");
      return;
    }
    if (!colGuidePrev) return;
    const loc =
      locationInArea(colGuidePrev, colArea) ?? collectibleLocations(colGuidePrev)[0];
    if (loc) navigateCollectible(colGuidePrev, loc, "prev");
  }
  function colNextAction() {
    if (colRouteMode === "proximidade") {
      if (colNearest) navigateCollectible(colNearest.item, colNearest.loc, "next");
      return;
    }
    if (!colGuideNext) return;
    const loc =
      locationInArea(colGuideNext, colArea) ?? collectibleLocations(colGuideNext)[0];
    if (loc) navigateCollectible(colGuideNext, loc, "next");
  }
  const colHasPrev =
    colRouteMode === "proximidade" ? Boolean(colHistoryPrev) : Boolean(colGuidePrev);
  const colHasNext =
    colRouteMode === "proximidade" ? Boolean(colNearest) : Boolean(colGuideNext);
  const colAdvanceTarget =
    colRouteMode === "proximidade"
      ? colNearest
        ? { item: colNearest.item, loc: colNearest.loc }
        : undefined
      : colGuideNextPending
        ? {
            item: colGuideNextPending,
            loc:
              locationsInArea(colGuideNextPending, colArea).find((l) =>
                placeNeeded(colGuideNextPending.id, l.index),
              ) ??
              collectibleLocations(colGuideNextPending).find((l) =>
                placeNeeded(colGuideNextPending.id, l.index),
              ) ??
              collectibleLocations(colGuideNextPending)[0],
          }
        : undefined;

  // Marcar feito dentro do foco avança para o próximo pendente (mais
  // perto, na rota por proximidade; da lista, na ordem do guia). Se ele
  // estiver em outra região, a troca de mapa pede confirmação depois de
  // marcar. Sem forçar: os botões da ficha marcam no lugar.
  function doneAndAdvanceCollectible(item: Collectible) {
    const target = colAdvanceTarget;
    const locations = collectibleLocations(item);
    const current = colSelectedPlaceIndex;
    const nextPlaceIndex = nextNeededPlace(item.id, current);
    const nextPlace =
      nextPlaceIndex >= 0 ? locations[nextPlaceIndex] : undefined;
    const currentLoc = locations[current];
    setState.mutate(
      locations.length > 1
        ? { itemId: item.id, state: "feito", placeIndex: current }
        : { itemId: item.id, state: "feito" },
      {
        onSuccess: () => {
          showUndo(
            locations.length > 1
              ? `Feito: ${item.title} — local ${current + 1} de ${locations.length}`
              : `Feito: ${item.title}`,
            () => {
              setState.mutate(
                locations.length > 1
                  ? { itemId: item.id, state: "pendente", placeIndex: current }
                  : { itemId: item.id, state: "pendente" },
              );
              if (currentLoc) {
                pickCollectibleAt(item, currentLoc, { keepZoom: true });
              }
            },
          );
          if (nextPlace) {
            pickCollectibleAt(item, nextPlace, { keepZoom: true });
          } else if (target?.loc) {
            navigateCollectible(target.item, target.loc, "done-next");
          }
        },
      },
    );
  }

  const selected = ITEMS.find((i) => i.id === selectedId) ?? null;
  const modalItem = ITEMS.find((i) => i.id === modalId) ?? null;

  // Ficha detalhada em painel sobreposto: é o destino dos alertas do
  // capítulo 3 (que não têm pin) e de qualquer item aberto fora do mapa.
  function openDetail(item: Item) {
    const cur = currentEntry.current;
    if (cur?.kind === "overlay")
      replaceNav({ kind: "detail", tab, modalId: item.id });
    else pushNav({ kind: "detail", tab, modalId: item.id });
    setSearchOpen(false);
    setMaisOpen(false);
    setModalId(item.id);
    setQuery("");
  }
  function openItem(item: Item, placeIndex?: number) {
    if (item.area === "capitulo-3") {
      openDetail(item);
      return;
    }
    // Item cujos lugares ficam fora da região dele (farol St. Lucia:
    // item de Ambrosia, lugares em Kalaga; Red Hulk: item de Kalaga,
    // lugares em Port Gellhorn/Ambrosia/Belville) abre já na região
    // do primeiro lugar — senão o foco não tinha pin para centrar.
    const locations = secretLocations(item);
    const loc =
      (placeIndex != null ? locations[placeIndex] : undefined) ??
      locations.find((l) => l.area === item.area) ?? locations[0];
    const targetArea = loc?.area ?? item.area;
    setArea(targetArea);
    prepareDestination("mapa");
    const pinKey =
      locations.length > 1 && loc
        ? placeProgressId(item.id, locations.indexOf(loc))
        : null;
    enterFocusNav(
      {
        surface: "mapa", itemId: item.id, area: targetArea,
        key: pinKey ?? undefined,
      },
      "mapa",
    );
    setSearchOpen(false);
    setMaisOpen(false);
    setMapSheet("recolhido");
    setTab("mapa");
    // Segredo abre na camada Segredos, mesmo se o Mapa estava no Tudo.
    setMapMode("segredos");
    setTudoSelectedId(null);
    // Sem filtros escondendo o item: o modo foco precisa do pin dele.
    setStateFilter("todos");
    setCategory("todas");
    setMapQuery("");
    setMapFocus((f) => ({ nonce: f.nonce + 1, zoom: true }));
    setMapPinKey(pinKey);
    setSelectedId(item.id);
    setModalId(null);
    setQuery("");
    requestAnimationFrame(() =>
      mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  useEffect(() => {
    if (!modalId && !maisOpen && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (modalId) closeOverlay("ficha");
      else if (searchOpen) closeOverlay("busca");
      else if (maisOpen) closeOverlay("mais");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalId, maisOpen, searchOpen]);
  function pick(
    item: Item,
    opts?: { keepZoom?: boolean; pinKey?: string; placeIndex?: number },
  ) {
    const keepZoom =
      opts?.keepZoom ?? (selectedId !== null && selectedId !== item.id);
    const locations = secretLocations(item);
    const placeIndex =
      opts?.placeIndex ?? parsePlaceKey(opts?.pinKey ?? null, item.id);
    const loc =
      placeIndex != null
        ? locations[placeIndex]
        : locations.find((l) => l.area === area) ?? locations[0];
    const targetArea =
      loc?.area ?? (item.area === "capitulo-3" ? area : item.area);
    if (targetArea !== area) setArea(targetArea);
    const pinKey =
      locations.length > 1 && loc
        ? placeProgressId(item.id, locations.indexOf(loc))
        : (opts?.pinKey ?? null);
    enterFocusNav(
      {
        surface: "mapa", itemId: item.id, area: targetArea,
        key: pinKey ?? undefined,
      },
      "mapa",
    );
    setMapFocus((f) => ({ nonce: f.nonce + 1, zoom: !keepZoom }));
    setMapPinKey(pinKey);
    setMapSheet("recolhido");
    setSelectedId(item.id);
    requestAnimationFrame(() =>
      mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }
  function exitMapFocus() {
    const itemId = selectedIdRef.current;
    // Voltar à lista abre o sheet no meio já na linha do item; se um
    // filtro escondia a linha, limpa só o necessário para ela existir.
    if (itemId && !visible.some((i) => i.id === itemId)) {
      setStateFilter("todos");
      setCategory("todas");
      setMapQuery("");
    }
    setMapSheet("meio");
    clearMapFocus();
    if (itemId) scrollToAnchor(`row-mapa-${itemId}`, 340);
  }
  function doneAndAdvanceSecret(item: Item) {
    const locations = secretLocations(item);
    const current =
      parsePlaceKey(mapPinKey, item.id) ??
      Math.max(0, locations.findIndex((l) => l.area === area));
    const nextPlace = nextNeededPlace(item.id, current);
    const next = secretNextPending;
    setState.mutate(
      locations.length > 1
        ? { itemId: item.id, state: "feito", placeIndex: current }
        : { itemId: item.id, state: "feito" },
      {
        onSuccess: () => {
          showUndo(
            locations.length > 1
              ? `Feito: ${item.title} — local ${current + 1} de ${locations.length}`
              : `Feito: ${item.title}`,
            () => {
              setState.mutate(
                locations.length > 1
                  ? { itemId: item.id, state: "pendente", placeIndex: current }
                  : { itemId: item.id, state: "pendente" },
              );
              pick(item, { keepZoom: true, placeIndex: current });
            },
          );
          if (nextPlace >= 0) {
            pick(item, { keepZoom: true, placeIndex: nextPlace });
          } else if (next) {
            pick(next, { keepZoom: true });
          }
        },
      },
    );
  }

  /* ---- Camada "Tudo": foco, rota e troca de camada ---- */
  function clearTudoFocus() {
    if (tudoSelectedIdRef.current) consumeFocusNav("mapa", "mapa");
    setTudoSelectedId(null);
    setTudoSelectedKey(null);
    setTudoPendingCross(null);
    setTudoRouteHistory([]);
  }
  function changeMapMode(mode: "segredos" | "tudo") {
    if (mode === mapMode) return;
    // Alternar Segredos|Tudo acontece NO LUGAR: mesma região, centro
    // e zoom (o GameMap não remonta), e o item/lugar em foco atravessa
    // a troca — segredo focado continua focado no Tudo (com todos os
    // pins ao redor) e volta focado para Segredos. Nunca rola para a
    // lista nem troca de aba.
    if (mode === "tudo" && selectedId) {
      const placeIndex = parsePlaceKey(mapPinKey, selectedId) ?? 0;
      const entry =
        allTudoEntries.find(
          (e) =>
            e.kind === "segredo" &&
            e.id === selectedId &&
            (e.subIndex ?? 0) === placeIndex &&
            e.area === area,
        ) ??
        allTudoEntries.find(
          (e) => e.kind === "segredo" && e.id === selectedId && e.area === area,
        );
      if (entry) {
        enterFocusNav(
          {
            surface: "mapa", itemId: entry.id, area: entry.area, tudo: true,
            key: entry.key,
          },
          "mapa",
        );
        setTudoSelectedId(entry.id);
        setTudoSelectedKey(entry.key);
        setTudoFocus((f) => ({ nonce: f.nonce + 1, zoom: false }));
        setSelectedId(null);
        setMapPinKey(null);
      } else {
        setKeepViewSignal((n) => n + 1);
        setMapSheet("recolhido");
        clearMapFocus();
      }
    } else if (mode === "segredos" && tudoSelected) {
      if (tudoSelected.kind === "segredo") {
        const pinKey =
          (tudoSelected.subCount ?? 1) > 1
            ? placeProgressId(tudoSelected.id, tudoSelected.subIndex ?? 0)
            : null;
        enterFocusNav(
          {
            surface: "mapa", itemId: tudoSelected.id, area: tudoSelected.area,
            key: pinKey ?? undefined,
          },
          "mapa",
        );
        setSelectedId(tudoSelected.id);
        setMapPinKey(pinKey);
        setMapFocus((f) => ({ nonce: f.nonce + 1, zoom: false }));
        setTudoSelectedId(null);
        setTudoSelectedKey(null);
        setTudoPendingCross(null);
        setTudoRouteHistory([]);
      } else {
        // Item focado não é segredo: sai do foco de forma limpa para
        // o mapa de Segredos na mesma região, centro e zoom — nunca
        // para a lista.
        setKeepViewSignal((n) => n + 1);
        setMapSheet("recolhido");
        clearTudoFocus();
      }
    }
    setMapMode(mode);
    setTudoListLimit(80);
  }
  // Botão sobre o mapa durante o foco ("Ver todos os segredos" em
  // Segredos, "Ver todos os pins" no Tudo): sai do foco mantendo a
  // camada atual — só segredos continuam desenhados em Segredos.
  // Sair do foco nunca troca de camada nem rola para a lista, e o
  // GameMap mantém exatamente o zoom e o centro atuais — só os pins
  // da camada voltam a ser desenhados. Trocar de camada é só pelo
  // seletor Segredos|Tudo.
  function showAllInPlace() {
    setMapSheet("recolhido");
    if (mapMode === "segredos") {
      clearMapFocus();
      return;
    }
    clearTudoFocus();
  }
  function pickTudo(entry: TudoEntry, opts?: { keepZoom?: boolean }) {
    const keepZoom =
      opts?.keepZoom ??
      (tudoSelectedIdRef.current !== null &&
        tudoSelectedIdRef.current !== entry.id);
    enterFocusNav(
      {
        surface: "mapa", itemId: entry.id, area: entry.area, tudo: true,
        key: entry.key,
      },
      "mapa",
    );
    setMapMode("tudo");
    setTudoFocus((f) => ({ nonce: f.nonce + 1, zoom: !keepZoom }));
    setMapSheet("recolhido");
    setTudoSelectedKey(entry.key);
    setTudoSelectedId(entry.id);
    if (entry.area !== area) setArea(entry.area);
    requestAnimationFrame(() =>
      mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }
  function exitTudoFocus() {
    const itemId = tudoSelectedIdRef.current;
    // A linha de destino precisa existir na lista (ela é paginada e
    // filtrada): expande a página ou limpa o filtro que a escondia.
    const idx = tudoList.findIndex((e) => e.id === itemId);
    if (idx < 0) {
      setTudoState("todos");
      setTudoQuery("");
      setTudoGroups(new Set(TUDO_GROUPS.map((g) => g.key)));
      setTudoListLimit(400);
    } else if (idx >= tudoListLimit) {
      setTudoListLimit(idx + 20);
    }
    setMapSheet("meio");
    clearTudoFocus();
    if (itemId) scrollToAnchor(`row-tudo-${itemId}`, 340);
  }
  function navigateTudo(
    entry: TudoEntry,
    kind: PendingCrossRegion["kind"],
  ) {
    if (entry.area !== area) {
      setTudoPendingCross({
        itemId: entry.id,
        targetArea: entry.area,
        place: entry.where,
        kind,
      });
      return;
    }
    setTudoPendingCross(null);
    if (kind === "prev") {
      setTudoRouteHistory((h) => h.slice(0, -1));
    } else if (tudoSelected) {
      setTudoRouteHistory((h) => [
        ...h,
        { id: tudoSelected.id, area, key: tudoSelected.key },
      ]);
    }
    pickTudo(entry, { keepZoom: true });
  }
  function confirmTudoCross() {
    const pending = tudoPendingCross;
    if (!pending) return;
    const entry = allTudoEntries.find(
      (e) => e.id === pending.itemId && e.area === pending.targetArea,
    );
    setTudoPendingCross(null);
    if (!entry) return;
    if (pending.kind === "prev") {
      setTudoRouteHistory((h) => h.slice(0, -1));
    } else if (tudoSelected) {
      setTudoRouteHistory((h) => [
        ...h,
        { id: tudoSelected.id, area, key: tudoSelected.key },
      ]);
    }
    pickTudo(entry, { keepZoom: true });
  }
  const tudoHistoryPrev = tudoRouteHistory[tudoRouteHistory.length - 1];
  function tudoPrevAction() {
    if (tudoRouteMode === "proximidade") {
      if (!tudoHistoryPrev) return;
      const entry =
        allTudoEntries.find((e) => e.key === tudoHistoryPrev.key) ??
        allTudoEntries.find(
          (e) => e.id === tudoHistoryPrev.id && e.area === tudoHistoryPrev.area,
        );
      if (entry) navigateTudo(entry, "prev");
      return;
    }
    if (tudoGuidePrev) navigateTudo(tudoGuidePrev, "prev");
  }
  function tudoNextAction() {
    if (tudoRouteMode === "proximidade") {
      if (tudoNearest) navigateTudo(tudoNearest.entry, "next");
      return;
    }
    if (tudoGuideNext) navigateTudo(tudoGuideNext, "next");
  }
  const tudoHasPrev =
    tudoRouteMode === "proximidade" ? Boolean(tudoHistoryPrev) : Boolean(tudoGuidePrev);
  const tudoHasNext =
    tudoRouteMode === "proximidade" ? Boolean(tudoNearest) : Boolean(tudoGuideNext);
  const tudoAdvanceTarget =
    tudoRouteMode === "proximidade" ? tudoNearest?.entry : tudoGuideNextPending;
  function doneAndAdvanceTudo(entry: TudoEntry) {
    const target = tudoAdvanceTarget;
    const nextPlaceIndex = nextNeededPlace(entry.id, entry.subIndex ?? 0);
    const nextPlace =
      nextPlaceIndex >= 0
        ? allTudoEntries.find(
            (e) =>
              e.kind === entry.kind &&
              e.id === entry.id &&
              e.subIndex === nextPlaceIndex,
          )
        : undefined;
    setState.mutate(
      entry.subCount && entry.subCount > 1
        ? { itemId: entry.id, state: "feito", placeIndex: entry.subIndex ?? 0 }
        : { itemId: entry.id, state: "feito" },
      {
        onSuccess: () => {
          showUndo(
            entry.subCount && entry.subCount > 1
              ? `Feito: ${entry.title} — local ${(entry.subIndex ?? 0) + 1} de ${entry.subCount}`
              : `Feito: ${entry.title}`,
            () => {
              setState.mutate(
                entry.subCount && entry.subCount > 1
                  ? {
                      itemId: entry.id,
                      state: "pendente",
                      placeIndex: entry.subIndex ?? 0,
                    }
                  : { itemId: entry.id, state: "pendente" },
              );
              pickTudo(entry, { keepZoom: true });
            },
          );
          if (nextPlace) pickTudo(nextPlace, { keepZoom: true });
          else if (target) navigateTudo(target, "done-next");
        },
      },
    );
  }
  function toggleTudoGroup(group: TudoGroup) {
    clearTudoFocus();
    setTudoListLimit(80);
    setTudoGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  }
  function chooseMapPreset(key: (typeof MOBILE_MAP_PRESETS)[number]["key"]) {
    if (key === "segredos") {
      setMobileFiltersOpen(false);
      changeMapMode("segredos");
      return;
    }
    changeMapMode("tudo");
    setTudoGroups(new Set(key === "tudo" ? TUDO_GROUPS.map((group) => group.key) : [key]));
    setTudoListLimit(80);
  }
  function openPendingMap() {
    clearMapFocus();
    clearTudoFocus();
    setMapMode("tudo");
    setTudoGroups(new Set(TUDO_GROUPS.map((group) => group.key)));
    setTudoState("pendente");
    setTudoQuery("");
    setTudoListLimit(80);
    setMapSheet("recolhido");
    goTab("mapa");
  }
  function isolateTudoGroup(group: TudoGroup) {
    clearTudoFocus();
    setTudoListLimit(80);
    setTudoGroups((prev) =>
      prev.size === 1 && prev.has(group)
        ? new Set(TUDO_GROUPS.map((g) => g.key))
        : new Set([group]),
    );
  }
  function toggleSpoiler(key: string) {
    setSpoilers((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function openCollectibleFromSearch(item: Collectible) {
    setSearchOpen(false);
    setMaisOpen(false);
    setColType(item.type);
    setColGroup("todos");
    setColState("todos");
    prepareDestination("colecionaveis");
    setTab("colecionaveis");
    if (item.noLocation) {
      // Sem local publicado: abre a lista filtrada pelo nome, com o aviso.
      setColQuery(item.title);
      setColSelectedId(null);
      scrollByTab.current.colecionaveis = 0;
      restoreScroll("colecionaveis");
      return;
    }
    setColQuery("");
    pickCollectible(item, { keepZoom: false });
  }
  function openCatalogFromSearch(item: CatalogItem) {
    const target = LAYER_TAB[item.layer];
    if (!target) return;
    setSearchOpen(false);
    setMaisOpen(false);
    prepareDestination(target);
    setTab(target);
    setCatalogFocus({ tab: target, itemId: item.id, nonce: Date.now() });
  }

  /* ---- Deep link por pin (#item=<id>) ----
     Link compartilhável que abre direto no foco do item: segredo abre
     na camada Segredos, colecionável na aba dele, item de catálogo na
     camada Tudo. Item atrás de spoiler fechado NÃO abre pelo link
     (spoiler continua fechado). O hash acompanha o foco atual, então
     copiar a URL a qualquer momento leva ao pin que está na tela. */
  const deepLinkHandled = useRef(false);
  // Resolve um #item=<id> para o foco do item (mesma rota da carga
  // fresca): segredo na camada Segredos, colecionável na aba dele,
  // item de catálogo/carros na camada Tudo. Retorna false se o id
  // não existe (hash ignorado, como na abertura).
  function focusItemFromHash(id: string): boolean {
    const photoIndex = ITEM_LOCATIONS[MISSING_PHOTOS_ID]?.findIndex((_, index) =>
      index >= FIRST_PHOTO_INDEX && index < FIRST_PHOTO_INDEX + 3 &&
      placeProgressId(MISSING_PHOTOS_ID, index) === id);
    if (photoIndex != null && photoIndex >= 0) {
      const photos = ITEMS.find((item) => item.id === MISSING_PHOTOS_ID);
      if (photos) {
        openItem(photos, photoIndex);
        return true;
      }
    }
    const secret = ITEMS.find((i) => i.id === id && i.pin > 0);
    if (secret) {
      prepareDestination("mapa");
      setTab("mapa");
      setMapMode("segredos");
      pick(secret, { keepZoom: false });
      return true;
    }
    const collectible = COLLECTIBLE_ITEMS.find((i) => i.id === id);
    if (collectible) {
      openCollectibleFromSearch(collectible);
      return true;
    }
    const places = ITEM_LOCATIONS[id];
    const recommendedIndex = places?.some((place) => place.recommended) ? catalogStartIndex(places) : null;
    const entry = allTudoEntries.find((e) => e.id === id &&
      (recommendedIndex == null || e.subIndex === recommendedIndex));
    if (entry) {
      prepareDestination("mapa");
      setTab("mapa");
      pickTudo(entry, { keepZoom: false });
      return true;
    }
    return false;
  }
  const focusItemFromHashRef = useRef(focusItemFromHash);
  focusItemFromHashRef.current = focusItemFromHash;
  useEffect(() => {
    if (deepLinkHandled.current) return;
    deepLinkHandled.current = true;
    const match = window.location.hash.match(/#item=([a-z0-9-]+)/i);
    if (!match?.[1]) return;
    focusItemFromHashRef.current(decodeURIComponent(match[1]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Troca de hash com a sessão já aberta (link tocado com o detonado
  // aberto no Safari, hash editado): o navegador cria uma entrada
  // nova sem estado nosso e dispara hashchange — foca o novo item
  // igual à carga fresca, sem recarregar. Travessia (Voltar/Avançar)
  // cai em entrada com detonadoEntry e já foi aplicada pelo popstate:
  // ali o hash é consequência da entrada, não comando. A primeira
  // escrita de histórico da ação adota a entrada criada pelo
  // navegador (adoptHashEntryRef), então o Voltar depois da troca
  // retorna ao foco anterior, sem "voltar morto".
  useEffect(() => {
    const onHashChange = () => {
      if (!deepLinkHandled.current) return;
      const state = window.history.state as {
        detonadoEntry?: unknown;
      } | null;
      if (state && state.detonadoEntry !== undefined) return;
      const match = window.location.hash.match(/#item=([a-z0-9-]+)/i);
      if (!match?.[1]) return;
      const id = decodeURIComponent(match[1]);
      if (currentEntry.current?.focus?.itemId === id) return;
      const focusedId =
        tabRef.current === "mapa"
          ? mapModeRef.current === "tudo"
            ? tudoSelectedIdRef.current
            : selectedIdRef.current
          : tabRef.current === "colecionaveis"
            ? colSelectedIdRef.current
            : null;
      if (focusedId === id) return;
      setModalId(null);
      setMaisOpen(false);
      setSearchOpen(false);
      adoptHashEntryRef.current = true;
      if (!focusItemFromHashRef.current(id))
        adoptHashEntryRef.current = false;
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const focusedShareId =
    tab === "mapa"
      ? mapMode === "tudo"
        ? tudoSelectedId
        : selectedId === MISSING_PHOTOS_ID &&
            [0, 1, 2].some((offset) => mapPinKey === placeProgressId(MISSING_PHOTOS_ID, FIRST_PHOTO_INDEX + offset))
          ? mapPinKey
          : selectedId
      : tab === "colecionaveis"
        ? colSelectedId
        : null;
  useEffect(() => {
    if (!deepLinkHandled.current) return;
    try {
      const base = window.location.href.split("#")[0];
      const url = focusedShareId
        ? `${base}#item=${encodeURIComponent(focusedShareId)}`
        : base;
      if (url !== window.location.href) {
        window.history.replaceState(window.history.state, "", url);
      }
    } catch {
      // hash é conveniência; navegação continua sem ele
    }
  }, [focusedShareId]);

  /* ---- Tour guiado da primeira visita ao Mapa ----
     Quatro passos curtos sobre o mapa, dispensável a qualquer
     momento e nunca repetido (preferência no aparelho). */
  const [tourStep, setTourStep] = useState<number | null>(() => {
    try {
      return window.localStorage.getItem("detonado-vice-tour-mapa") === "visto"
        ? null
        : 0;
    } catch {
      return null;
    }
  });
  function endTour() {
    setTourStep(null);
    try {
      window.localStorage.setItem("detonado-vice-tour-mapa", "visto");
    } catch {
      // sem localStorage: o tour pode voltar; nada quebra
    }
  }

  interface SearchHit {
    key: string;
    title: string;
    sub: string;
    section: string;
    group: string;
    state: ItemState;
    // Mesmo ícone do tipo usado no pin/lista/ficha; itemId traz a
    // miniatura com foto quando existe (fallback: o ícone).
    icon: TypeIconKind;
    iconColor?: string;
    itemId?: string;
    open: () => void;
  }
  // Linha do 100% -> seção que ajuda nela (link, não texto morto).
  function completionTarget(line: string): Tab {
    const l = normalizeText(line);
    if (/operac|bank|payday|smash|stick|vault|narcot|joias|cédulas|cedulas|veiculos recept/.test(l))
      return "operacoes";
    if (/carta|kenton|waink|subaqu|revista|medita|flamingo|deck|drone|stunt|salto|ponte/.test(l))
      return "colecionaveis";
    if (/corrida|tiro|sinuca|videogame|fliperama|challenge|atividade/.test(l))
      return "atividades";
    if (/200.*veiculo|veiculo.*200|modelos base|album/.test(l)) return "carros";
    if (/arma/.test(l)) return "armas";
    if (/animal|pesca/.test(l)) return "animais";
    if (/estilo|style|tatuagem|relogio/.test(l)) return "eventos";
    if (/historia|tarefa/.test(l)) return "capitulos";
    return "cem";
  }
  const globalHits = useMemo<SearchHit[]>(() => {
    const q = normalizeText(query.trim());
    if (q.length < 2) return [];
    const words = q.split(/\s+/).filter(Boolean);
    const match = (...parts: string[]) => {
      const haystack = normalizeText(parts.join(" "));
      return words.every((w) => haystack.includes(w));
    };
    const hits: SearchHit[] = [];
    // Capítulos e missões (cap. 4–5 só se o spoiler estiver aberto).
    for (const c of CHAPTERS) {
      const hidden = c.spoiler && !spoilers.has(`cap-${c.num}`);
      if (!hidden && match(`capítulo ${c.num}`, c.name, c.region, c.protagonist)) {
        hits.push({
          key: `cap-${c.num}`,
          title: `Capítulo ${c.num} — ${c.name}`,
          sub: `${c.region} · ${c.missions.length} missões`,
          section: "Capítulos",
          group: "Capítulos e missões",
          icon: "missao",
          state: "pendente",
          open: () => goToAnchor("capitulos", `capitulo-${c.num}`),
        });
      }
      if (hidden) continue;
      c.missions.forEach((m, idx) => {
        if (match(m, `capítulo ${c.num}`, c.name)) {
          hits.push({
            key: `missao-${c.num}-${idx}`,
            title: m,
            sub: `Missão ${idx + 1} de ${c.missions.length} · Capítulo ${c.num} (${c.region})`,
            section: "Capítulos · missões",
            group: "Capítulos e missões",
          icon: "missao",
            state: "pendente",
            open: () => goToAnchor("capitulos", `missao-${c.num}-${idx}`),
          });
        }
      });
      for (const mb of c.missables) {
        if (match(mb.title, mb.prazo, mb.how, `capítulo ${c.num}`)) {
          hits.push({
            key: `missable-${c.num}-${mb.title}`,
            title: mb.title,
            sub: `Perdível · Capítulo ${c.num} · prazo: ${mb.prazo}`,
            section: "Capítulos · itens perdíveis",
            group: "Capítulos e missões",
          icon: "alerta",
            state: "pendente",
            open: () => goToAnchor("capitulos", `capitulo-${c.num}`),
          });
        }
      }
    }
    for (const item of ITEMS) {
      if (match(item.title, item.where, item.how, item.reward, AREAS[item.area].label)) {
        hits.push({
          key: `segredo-${item.id}`,
          title: item.title,
          sub: `${AREAS[item.area].label} · ${item.where}`,
          section: "Mapa · segredos",
          group: "Mapa · segredos",
          icon: iconForCategory(item.category),
          iconColor: STATUS_COLOR[item.status],
          itemId: item.id,
          state: stateOf(item.id),
          open: () => openItem(item, item.id === MISSING_PHOTOS_ID && /investig.*fotos|creepy photos/.test(q) ? FIRST_PHOTO_INDEX : undefined),
        });
      }
    }
    for (const item of COLLECTIBLE_ITEMS) {
      const typeLabel =
        COLLECTIBLE_TYPES.find((t) => t.key === item.type)?.label ?? item.type;
      const alias =
        item.type === "flamingos"
          ? "flamingos de cocaína"
          : item.type === "cartas"
            ? "cartas colecionáveis"
            : item.type === "subaq"
              ? "descobertas subaquáticas mergulho"
              : item.type === "decks"
                ? "decks de caça do bret"
                : item.type === "caixas"
                  ? "caixa amarela caixas amarelas yellow loot box caixa telefônica amarela conteúdo aleatório"
                  : "";
      if (match(item.title, item.group, item.where, typeLabel, alias, "colecionável")) {
        hits.push({
          key: `col-${item.id}`,
          title: item.title,
          sub: `${item.group} · ${item.where}`,
          section: `Colecionáveis · ${typeLabel}`,
          group: "Colecionáveis",
          icon: iconForCollectible(item.type),
          iconColor:
            COLLECTIBLE_TYPES.find((t) => t.key === item.type)?.color,
          itemId: item.id,
          state: stateOf(item.id),
          open: () => openCollectibleFromSearch(item),
        });
      }
    }
    for (const item of ALL_CATALOG_ITEMS) {
      // Item atrás de spoiler fechado não aparece nem na busca.
      if (item.spoiler && !spoilers.has(item.spoiler)) continue;
      const target = LAYER_TAB[item.layer];
      const targetLabel = target ? tabInfo(target).label : "";
      if (match(item.title, item.group, item.where, item.detail, targetLabel)) {
        hits.push({
          key: `cat-${item.id}`,
          title: item.title,
          sub: `${item.group} · ${item.where}`,
          section: target ? tabInfo(target).label : item.layer,
          group: "Catálogos",
          icon: iconForLayer(item.layer),
          itemId: item.id,
          state: stateOf(item.id),
          open: () => openCatalogFromSearch(item),
        });
      }
    }
    COMPLETION.forEach((g, gi) => {
      g.rows.forEach((r, ri) => {
        if (match(r.line, r.need, r.note, "100% cem por cento")) {
          const target = completionTarget(r.line);
          hits.push({
            key: `cem-${gi}-${ri}`,
            title: r.line,
            sub: `100% · precisa ${r.need} · ${r.note}`,
            section: `100% → ${tabInfo(target).label}`,
            group: "100%",
            icon: "desafio",
            state: "pendente",
            open: () =>
              target === "cem"
                ? goToAnchor("cem", `cem-${gi}-${ri}`)
                : goTab(target, { top: true }),
          });
        }
      });
    });
    MONEY.forEach((m, mi) => {
      const chapterHidden =
        /capítulo [45]/i.test(m.chapter) &&
        !spoilers.has(m.chapter.includes("5") ? "cap-5" : "cap-4");
      if (chapterHidden) return;
      if (match(m.chapter, m.best, m.pay, m.methods.join(" "), "dinheiro")) {
        hits.push({
          key: `dinheiro-${mi}`,
          title: `Dinheiro — ${m.chapter}`,
          sub: `${m.best} · ${m.pay}`,
          section: "Dinheiro",
          group: "Dinheiro",
          icon: "dinheiro",
          state: "pendente",
          open: () => goToAnchor("dinheiro", `dinheiro-${mi}`),
        });
      }
    });
    return hits;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, doneIds, lostIds, spoilers, colArea, tab]);
  const globalHitGroups = useMemo(() => {
    const order = [
      "Capítulos e missões",
      "Mapa · segredos",
      "Colecionáveis",
      "Catálogos",
      "100%",
      "Dinheiro",
    ];
    return order
      .map((group) => ({
        group,
        hits: globalHits.filter((h) => h.group === group),
      }))
      .filter((g) => g.hits.length > 0);
  }, [globalHits]);

  const directIntent = pinSearchIntent(query);
  const photoSearchItem = directIntent === "photos"
    ? ITEMS.find((item) => item.id === MISSING_PHOTOS_ID)
    : undefined;
  const pantherSearchEntry = directIntent === "panther"
    ? allTudoEntries.find((entry) => entry.id === BLACK_PANTHER_ID && entry.subIndex === 0)
    : undefined;
  const directPins = photoSearchItem ? PHOTO_STOPS.map((stop, i) => ({
    title: stop.name, info: "Port Gellhorn · Pista da missão",
    open: () => openItem(photoSearchItem, FIRST_PHOTO_INDEX + i),
  })) : pantherSearchEntry ? [{
    title: "Pantera-negra de Leonida",
    info: `${pantherSearchEntry.placeName ?? "North Kelly"} · Animal raro`,
    open: () => {
      setSearchOpen(false);
      setMaisOpen(false);
      prepareDestination("mapa");
      setTab("mapa");
      pickTudo(pantherSearchEntry, { keepZoom: false });
    },
  }] : [];

  const categories: Array<Category | "todas"> = [
    "todas", "Easter egg", "Carro", "Colecionável", "Recompensa", "Curiosidade", "Alerta",
  ];
  const stateChips: Array<{ key: StateFilter; label: string }> = [
    { key: "todos", label: "Todos" },
    { key: "pendente", label: "Pendentes" },
    { key: "feito", label: "Feitos" },
    { key: "perdi", label: "Perdi" },
    { key: "disponivel", label: "Disponível agora" },
    { key: "capitulo-3", label: "Perdível cap. 3" },
    { key: "talvez-perdido", label: "Talvez perdido" },
  ];

  const card = "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5";
  const chipBtn = chipBtnClass;

  function StateButtons({
    item,
    doneVerb,
  }: {
    item: { id: string };
    // Rótulo do check quando "feito" não é a palavra certa
    // (caixa amarela: "aberta").
    doneVerb?: { mark: string; done: string };
  }) {
    const st = stateOf(item.id);
    const totalPlaces = locationCount(item.id);
    const donePlaces = placesDoneOf(item.id);
    return (
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isSaving(item.id)}
          aria-pressed={st === "feito"}
          onClick={() => setState.mutate({ itemId: item.id, state: st === "feito" ? "pendente" : "feito" })}
          className={`flex items-center gap-2 rounded-[var(--radius)] px-4 py-2.5 text-sm font-extrabold ${
            st === "feito"
              ? "border border-[var(--accent)] text-[var(--accent)]"
              : "bg-[var(--accent)] text-[var(--on-accent)]"
          }`}
        >
          <Check className="h-4 w-4" aria-hidden />
          {st === "feito"
            ? totalPlaces > 1
              ? "Todos os lugares feitos — desmarcar"
              : (doneVerb?.done ?? "Feito — desmarcar")
            : totalPlaces > 1
              ? donePlaces > 0
                ? `Marcar todos os lugares (${donePlaces}/${totalPlaces})`
                : `Marcar todos os ${totalPlaces} lugares`
              : (doneVerb?.mark ?? "Marcar como feito")}
        </button>
        <button
          type="button"
          disabled={isSaving(item.id)}
          aria-pressed={st === "perdi"}
          onClick={() => setState.mutate({ itemId: item.id, state: st === "perdi" ? "pendente" : "perdi" })}
          className={`flex items-center gap-2 rounded-[var(--radius)] border px-4 py-2.5 text-sm font-bold ${
            st === "perdi"
              ? "border-[var(--coral)] text-[var(--coral)]"
              : "border-[var(--border)] text-[var(--dim)]"
          }`}
        >
          <X className="h-4 w-4" aria-hidden />
          {st === "perdi" ? "Perdi — desfazer" : "Perdi esse"}
        </button>
      </div>
    );
  }

  function ItemRow({
    item,
    showArea = false,
    onOpen,
  }: {
    item: Item;
    showArea?: boolean;
    onOpen?: (item: Item) => void;
  }) {
    const st = stateOf(item.id);
    return (
      <li data-anchor={`row-mapa-${item.id}`} className="flex scroll-mt-24 items-stretch">
        <label className="flex cursor-pointer items-center px-3" aria-label={
                          st === "feito"
                            ? `Desmarcar ${item.title}`
                            : `Marcar ${item.title} como feito`
                        }>
          <input
            type="checkbox"
            checked={st === "feito"}
            disabled={isSaving(item.id)}
            onChange={(e) =>
              setState.mutate({ itemId: item.id, state: e.target.checked ? "feito" : "pendente" })
            }
            className="h-6 w-6 accent-[#2ee6a8]"
          />
        </label>
        <button
          type="button"
          onClick={() => (onOpen ?? openItem)(item)}
          aria-pressed={selectedId === item.id || modalId === item.id}
          className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-2 text-left"
        >
          {item.pin > 0 && (
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black"
              style={{
                background: st === "feito" ? "var(--surface-2)" : st === "perdi" ? "#3a3a3a" : STATUS_COLOR[item.status],
                color: st === "feito" ? "var(--accent)" : st === "perdi" ? "#bbb" : "#04231a",
              }}
            >
              {st === "feito" ? <Check className="h-4 w-4" aria-hidden /> : st === "perdi" ? <X className="h-4 w-4" aria-hidden /> : item.pin}
            </span>
          )}
          <PhotoThumb
            itemId={item.id}
            icon={iconForCategory(item.category)}
            iconColor={STATUS_COLOR[item.status]}
          />
          <span className="min-w-0 flex-1">
            <span className={`block break-words text-base font-bold leading-snug ${st !== "pendente" ? "text-[var(--dim)] line-through" : ""}`}>
              {item.title}
              <PlacesBadge
                done={placesDoneOf(item.id)}
                total={locationCount(item.id)}
                complete={st === "feito"}
              />
            </span>
            <span className="block break-words text-sm leading-snug text-[var(--dim)]">
              {showArea ? `${AREAS[item.area].label} · ` : ""}{item.where}
            </span>
            <span className="mt-0.5 block text-xs font-bold" style={{ color: STATUS_COLOR[item.status] }}>
              {STATUS_LABEL[item.status]} · {item.category}
              {st === "perdi" ? " · marcado como perdido (não afeta o 100%)" : ""}
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-[var(--dim)]" aria-hidden />
        </button>
      </li>
    );
  }

  function ItemDetail({
    item,
    className = "",
    onPickPlace,
    currentPlaceIndex,
  }: {
    item: Item;
    className?: string;
    onPickPlace?: (item: Item, index: number) => void;
    currentPlaceIndex?: number;
  }) {
    const st = stateOf(item.id);
    return (
      <article className={`${card} ${className}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-bold text-[var(--dim)]">
              <CategoryIcon category={item.category} />
              {item.pin > 0 ? `Pin ${item.pin} · ` : "Sem pin (ver referência) · "}
              {item.category} · {AREAS[item.area].label}
            </p>
            <h2 className="mt-1 text-2xl font-black leading-tight">{item.title}</h2>
          </div>
          <span className="rounded-full border px-3 py-1 text-sm font-bold" style={statusChipStyle(item.status)}>
            {STATUS_LABEL[item.status]}
          </span>
        </div>
        {item.pin > 0 && locationCount(item.id) <= 1 && (item.exact || item.verified || item.approx) && (
          <p className="mt-2 text-sm font-bold text-[var(--dim)]">
            <MapPin className="mr-1 inline h-4 w-4 align-[-2px]" aria-hidden />
            {item.approx
              ? "Pin aproximado — a referência da ficha é o guia"
              : item.exact
                ? "Pin exato (coordenadas do jogo)"
                : "Pin verificado no marco"}
          </p>
        )}
        {POST_1010_WARNING_IDS.has(item.id) && (
          <p
            role="note"
            className="mt-3 flex items-start gap-2 rounded-lg border border-[var(--amber)] bg-[var(--surface-2)] px-3 py-2.5 text-base font-extrabold text-[var(--amber)]"
          >
            <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            Leia o post 1010 no Snapmatic ANTES de fotografar — foto tirada antes não conta.
          </p>
        )}
        {DEFAULT_DONE_IDS.includes(item.id) && (
          <p
            role="note"
            className="mt-3 flex items-start gap-2 rounded-lg border border-[var(--accent)] bg-[var(--surface-2)] px-3 py-2.5 text-sm font-bold text-[var(--accent)]"
          >
            <Check className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            Resolvido para você: o Growler já é teu e a garagem Del Rio está
            liberada{st === "feito" ? " — marcado como feito por padrão" : ""}. As
            instruções abaixo ficam para referência; dá para desmarcar nos botões.
          </p>
        )}
        <FichaFoto
          itemId={item.id}
          title={item.title}
          icon={iconForCategory(item.category)}
          iconColor={STATUS_COLOR[item.status]}
          coverLabel={item.category}
        />
        <FichaTexto
          className="mt-3"
          text={`O que fazer: ${item.how}\nRecompensa: ${item.reward}`}
          onde={item.where}
        />
        <PlacesList
          locations={secretLocations(item)}
          currentIndex={
            currentPlaceIndex ??
            (selectedId === item.id
              ? (parsePlaceKey(mapPinKey, item.id) ?? 0)
              : -1)
          }
          stateOfPlace={(i) => placeStateOf(item.id, i)}
          onPick={(i) => {
            if (onPickPlace) {
              onPickPlace(item, i);
              return;
            }
            setModalId(null);
            setMapMode("segredos");
            setTab("mapa");
            pick(item, { keepZoom: true, placeIndex: i });
          }}
          onTogglePlace={(i, checked) =>
            setState.mutate({
              itemId: item.id,
              state: checked ? "feito" : "pendente",
              placeIndex: i,
            })
          }
          isSavingPlace={() => isSaving(item.id)}
        />
        {item.id === "c3-snapmatic" && (
          <div className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 py-3">
            <p className="text-sm font-extrabold">
              Os 5 murais ({MURAL_1010_IDS.filter((id) => doneIds.has(id)).length}/5
              feitos) — toca para abrir cada um em foco no mapa:
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {MURAL_1010_IDS.map((id) => {
                const mural = ITEMS.find((i) => i.id === id);
                if (!mural) return null;
                const muralDone = doneIds.has(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => openItem(mural)}
                    aria-label={`Abrir ${mural.title} em foco no mapa${muralDone ? " (feito)" : ""}`}
                    className={`flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-extrabold ${
                      muralDone
                        ? "border-[var(--accent)] text-[var(--accent)]"
                        : "border-[var(--amber)] text-[var(--amber)]"
                    }`}
                  >
                    {muralDone ? (
                      <Check className="h-4 w-4" aria-hidden />
                    ) : (
                      <MapPin className="h-4 w-4" aria-hidden />
                    )}
                    {mural.title.replace("Mural 1010 — ", "")}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  const southside = ITEMS.find((i) => i.id === "vc-southside");
                  if (southside) openItem(southside);
                }}
                aria-label="Abrir a garagem Southside Storage e o Cheetah em foco no mapa"
                className="flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--accent)] px-3 py-2 text-sm font-extrabold text-[var(--accent)]"
              >
                <Car className="h-4 w-4" aria-hidden />
                Southside · código 1010
              </button>
            </div>
          </div>
        )}
        {item.status !== "disponivel" && (
          <p className="mt-2 text-sm text-[var(--dim)]">
            Se já passou, marca como “perdi” — nada aqui bloqueia os 100%
            nem troféus, e o progresso recalcula sem esse item.
          </p>
        )}
        <div className="mt-4">
          <StateButtons item={item} />
        </div>
      </article>
    );
  }

  // Linha da lista da camada "Tudo": selo na cor do grupo com o número
  // do item na camada dele, miniatura e categoria · local.
  function TudoRow({ entry }: { entry: TudoEntry }) {
    const st = stateOf(entry.id);
    const color = TUDO_GROUP_COLOR[entry.group];
    return (
      <li data-anchor={`row-tudo-${entry.id}`} className="flex scroll-mt-24 items-stretch">
        {!entry.reference ? (
          <label
            className="flex cursor-pointer items-center px-3"
            aria-label={
              st === "feito"
                ? `Desmarcar ${entry.title}`
                : `Marcar ${entry.title} como feito`
            }
          >
            <input
              type="checkbox"
              checked={st === "feito"}
              disabled={isSaving(entry.id)}
              onChange={(e) =>
                setState.mutate({ itemId: entry.id, state: e.target.checked ? "feito" : "pendente" })
              }
              className="h-6 w-6 accent-[#2ee6a8]"
            />
          </label>
        ) : (
          <span className="w-[52px] shrink-0" aria-hidden />
        )}
        <button
          type="button"
          onClick={() => pickTudo(entry)}
          aria-pressed={tudoSelectedId === entry.id}
          className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-2 text-left"
        >
          <span
            className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full px-1 text-xs font-black"
            style={{
              background: st === "feito" ? "var(--surface-2)" : st === "perdi" ? "#3a3a3a" : color,
              color: st === "feito" ? "var(--accent)" : st === "perdi" ? "#bbb" : "#04231a",
              border: entry.zone ? `2px dashed ${color}` : undefined,
            }}
          >
            {st === "feito" ? <Check className="h-4 w-4" aria-hidden /> : st === "perdi" ? <X className="h-4 w-4" aria-hidden /> : entry.label}
          </span>
          <PhotoThumb itemId={entry.id} icon={entry.icon} iconColor={color} />
          <span className="min-w-0 flex-1">
            <span className={`block break-words text-base font-bold leading-snug ${st !== "pendente" ? "text-[var(--dim)] line-through" : ""}`}>
              {entry.title}
              <PlacesBadge
                done={placesDoneOf(entry.id)}
                total={entry.subCount ?? 1}
                complete={st === "feito"}
              />
            </span>
            <span className="block break-words text-sm leading-snug text-[var(--dim)]">
              {entry.where}
            </span>
            <span className="mt-0.5 block text-xs font-bold" style={{ color }}>
              {entry.sub}
              {entry.reference ? " · referência (sem checklist)" : ""}
              {st === "perdi" ? " · marcado como perdido" : ""}
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-[var(--dim)]" aria-hidden />
        </button>
      </li>
    );
  }

  // Ficha do item em foco no "Tudo": mesma estrutura das fichas das
  // outras camadas (foto do item/local, campos curtos, checklist,
  // itens-chave) + atalho para abrir na aba de origem.
  function TudoDetail({ entry }: { entry: TudoEntry }) {
    const st = stateOf(entry.id);
    const color = TUDO_GROUP_COLOR[entry.group];
    const groupLabel =
      TUDO_GROUPS.find((g) => g.key === entry.group)?.label ?? entry.group;
    if (entry.kind === "segredo") {
      const item = ITEMS.find((i) => i.id === entry.id);
      if (item)
        return (
          <ItemDetail
            item={item}
            className="mt-4"
            currentPlaceIndex={entry.subIndex ?? 0}
            onPickPlace={(_item, index) => {
              const target = allTudoEntries.find(
                (e) =>
                  e.kind === entry.kind &&
                  e.id === entry.id &&
                  e.subIndex === index,
              );
              if (target) pickTudo(target, { keepZoom: true });
            }}
          />
        );
    }
    const placeEntries = allTudoEntries
      .filter((e) => e.kind === entry.kind && e.id === entry.id)
      .sort((a, b) => (a.subIndex ?? 0) - (b.subIndex ?? 0));
    const openInOrigin = () => {
      if (entry.kind === "colecionavel") {
        const item = COLLECTIBLE_ITEMS.find((i) => i.id === entry.id);
        if (item) openCollectibleFromSearch(item);
      } else if (entry.kind === "catalogo") {
        const item = ALL_CATALOG_ITEMS.find(
          (i) => i.id === entry.id,
        );
        if (item) openCatalogFromSearch(item);
      }
    };
    const originLabel =
      entry.kind === "colecionavel"
        ? "Colecionáveis"
        : (() => {
            const item = ALL_CATALOG_ITEMS.find(
              (i) => i.id === entry.id,
            );
            return item ? tabInfo(LAYER_TAB[item.layer]).label : "aba de origem";
          })();
    return (
      <article className={`${card} mt-4`} aria-label={`Ficha: ${entry.title}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-bold text-[var(--dim)]">
              <TypeIcon
                kind={entry.icon}
                className="h-4.5 w-4.5 shrink-0"
                style={{ color }}
              />
              {entry.sub} · {AREAS[entry.area].label} · pin {entry.label}
            </p>
            <h2 className="mt-1 text-2xl font-black leading-tight">{entry.title}</h2>
          </div>
          <span
            className="rounded-full px-3 py-1 text-sm font-extrabold text-black"
            style={{ background: color }}
          >
            {groupLabel}
            {entry.zone ? " · pin de área" : ""}
          </span>
        </div>
        <FichaFoto
          itemId={entry.id}
          genericKey={entry.genericKey}
          title={entry.title}
          icon={entry.icon}
          iconColor={color}
          coverLabel={entry.sub}
        />
        {entry.meta && (
          <p className="mt-2 text-sm font-bold" style={{ color }}>
            {entry.meta}
          </p>
        )}
        <FichaTexto className="mt-3" text={entry.detail} onde={entry.where} />
        <PlacesList
          locations={ITEM_LOCATIONS[entry.id] ?? placeEntries.map((e) => ({
            area: e.area,
            x: e.x,
            y: e.y,
            name: e.placeName ?? e.where,
            task: e.placeTask ?? e.detail,
            approx: e.approx,
          }))}
          currentIndex={entry.subIndex ?? 0}
          stateOfPlace={(i) => placeStateOf(entry.id, i)}
          onPick={(i) => {
            const target = placeEntries[i];
            if (target) pickTudo(target, { keepZoom: true });
          }}
          onTogglePlace={(i, checked) =>
            setState.mutate({
              itemId: entry.id,
              state: checked ? "feito" : "pendente",
              placeIndex: i,
            })
          }
          isSavingPlace={() => isSaving(entry.id)}
        />
        {entry.note && (
          <div className="mt-3 rounded-[var(--radius)] border border-[var(--amber)] bg-[var(--surface-2)] p-3">
            <p className="flex items-start gap-2 text-sm font-semibold leading-relaxed">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--amber)]" aria-hidden />
              {entry.note}
            </p>
          </div>
        )}
        {entry.linkItemId && entry.linkLabel && (
          <button
            type="button"
            onClick={() => {
              const target =
                allTudoEntries.find((e) => e.id === entry.linkItemId) ?? null;
              if (target) {
                pickTudo(target, { keepZoom: false });
                return;
              }
              const item = ALL_CATALOG_ITEMS.find(
                (i) => i.id === entry.linkItemId,
              );
              if (item) openCatalogFromSearch(item);
            }}
            className="mt-3 rounded-[var(--radius)] border border-[var(--accent)] px-4 py-2.5 text-sm font-extrabold text-[var(--accent)]"
          >
            {entry.linkLabel} →
          </button>
        )}
        {entry.subitems && entry.subitems.length > 0 && (
          <fieldset className="mt-4">
            <legend className="text-sm font-extrabold">
              Itens-chave ({entry.subitems.filter((s) => stateOf(s.id) === "feito").length}/
              {entry.subitems.length})
            </legend>
            <ul className="mt-2 space-y-1.5">
              {entry.subitems.map((sub) => (
                <li key={sub.id}>
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-[var(--surface-2)] px-3 py-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={stateOf(sub.id) === "feito"}
                      disabled={isSaving(sub.id)}
                      onChange={(e) =>
                        setState.mutate({
                          itemId: sub.id,
                          state: e.target.checked ? "feito" : "pendente",
                        })
                      }
                      className="h-5 w-5 shrink-0 accent-[#2ee6a8]"
                    />
                    <span className={stateOf(sub.id) === "feito" ? "text-[var(--dim)] line-through" : ""}>
                      {sub.label}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {!entry.reference && <StateButtons item={entry} />}
          <button
            type="button"
            onClick={openInOrigin}
            className="flex items-center gap-2 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2.5 text-sm font-extrabold"
          >
            Abrir em {originLabel} →
          </button>
          {entry.reference && (
            <span className="text-sm font-bold text-[var(--dim)]">
              Loja de referência — sem checklist
              {st === "feito" ? " (marcado como feito em outra tela)" : ""}
            </span>
          )}
        </div>
      </article>
    );
  }

  /* ----- Início: Continuar / Agora / Progresso ----- */

  const recordContinue = useCallback((info: ContinueInfo) => {
    setContinueInfo((prev) =>
      JSON.stringify(prev) === JSON.stringify(info) ? prev : info,
    );
    try {
      window.localStorage.setItem(CONTINUE_STORAGE_KEY, JSON.stringify(info));
    } catch {
      // lembrar onde parou é conveniência; falhar aqui não quebra nada
    }
  }, []);

  const recordCatalogVisit = useCallback(
    (
      tabKey: Tab,
      info: { layerLabel: string; itemId: string | null; itemTitle: string | null },
    ) => {
      recordContinue({
        tab: tabKey,
        title: `${tabInfo(tabKey).label} · ${info.layerLabel}`,
        detail: info.itemTitle ?? tabCountersRef.current[tabKey] ?? "",
        catalogItemId: info.itemId,
      });
    },
    [recordContinue],
  );

  // Seções sem catálogo próprio registram a visita aqui; as de catálogo
  // avisam pelo onVisit (camada/item em foco). O Início nunca se registra.
  useEffect(() => {
    if (tab === "geral") return;
    if (tab === "colecionaveis") {
      const item = colSelectedId
        ? COLLECTIBLE_ITEMS.find((i) => i.id === colSelectedId)
        : undefined;
      const pos = item ? colVisible.findIndex((i) => i.id === item.id) : -1;
      recordContinue({
        tab,
        title: `Colecionáveis · ${colTypeInfo.label} em ${AREAS[colArea].label}`,
        detail: item
          ? `${item.title}${pos >= 0 ? ` · item ${pos + 1} de ${colVisible.length}` : ""}`
          : `${colDoneByType[colType].done}/${colDoneByType[colType].total} marcados neste tipo`,
        colType,
        colArea,
        colSelectedId,
      });
    } else if (tab === "mapa") {
      const c = areaCounts[area];
      if (mapMode === "tudo") {
        const entry = tudoSelectedId
          ? allTudoEntries.find((e) => e.id === tudoSelectedId)
          : undefined;
        recordContinue({
          tab,
          title: `Mapa · Tudo em ${AREAS[area].label}`,
          detail: entry
            ? entry.title
            : `${tudoAreaCounts[area].total} pins visíveis nesta região`,
          area,
          mapMode,
          tudoSelectedId,
        });
      } else {
        const item = selectedId ? ITEMS.find((i) => i.id === selectedId) : undefined;
        recordContinue({
          tab,
          title: `Mapa · ${AREAS[area].label}`,
          detail: item
            ? item.title
            : `${c.done}/${c.total - c.lost} segredos feitos nesta região`,
          area,
          selectedId,
          mapMode,
        });
      }
    } else if (
      tab === "capitulos" || tab === "dinheiro" || tab === "cem" || tab === "final"
    ) {
      recordContinue({
        tab,
        title: tabInfo(tab).label,
        detail:
          tab === "capitulos"
            ? `Capítulo ${playerChapter} — você está aqui`
            : tab === "cem"
              ? "35 itens, nenhum perdível"
              : tab === "dinheiro"
                ? "Métodos por capítulo"
                : spoilers.has("final")
                  ? "Preparação para o melhor final"
                  : "Spoilers fechados",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, area, selectedId, mapMode, tudoSelectedId, colType, colArea, colSelectedId]);

  function openContinue() {
    const c = continueInfo;
    if (!c) {
      setOrdemOpen(true);
      requestAnimationFrame(() =>
        document
          .getElementById("inicio-agora")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
      return;
    }
    if (c.tab === "colecionaveis") {
      const item = c.colSelectedId
        ? COLLECTIBLE_ITEMS.find((i) => i.id === c.colSelectedId)
        : undefined;
      if (item) {
        openCollectibleFromSearch(item);
        return;
      }
      if (c.colType) setColType(c.colType);
      if (c.colArea) setColArea(c.colArea);
      goTab("colecionaveis");
      return;
    }
    if (c.tab === "mapa") {
      if (c.mapMode === "tudo") {
        if (c.area) setArea(c.area);
        setMapMode("tudo");
        const entry = c.tudoSelectedId
          ? allTudoEntries.find(
              (e) => e.id === c.tudoSelectedId && (!c.area || e.area === c.area),
            )
          : undefined;
        goTab("mapa");
        if (entry) pickTudo(entry, { keepZoom: false });
        return;
      }
      const item = c.selectedId
        ? ITEMS.find((i) => i.id === c.selectedId)
        : undefined;
      if (item) {
        openItem(item);
        return;
      }
      if (c.area) setArea(c.area);
      setMapMode("segredos");
      goTab("mapa");
      return;
    }
    if (c.catalogItemId) {
      const item = ALL_CATALOG_ITEMS.find(
        (i) => i.id === c.catalogItemId,
      );
      if (item && !(item.spoiler && !spoilers.has(item.spoiler))) {
        openCatalogFromSearch(item);
        return;
      }
    }
    goTab(c.tab);
  }

  const post1010Done = doneIds.has("c3-snapmatic");
  const murais1010Done = MURAL_1010_IDS.filter((id) => doneIds.has(id)).length;
  const cheetah1010Done = doneIds.has("vc-southside");
  const ordemStepDone = (stepId: string) =>
    stepId === "ordem-cap3-2"
      ? post1010Done
      : stepId === "ordem-cap3-3"
        ? murais1010Done === MURAL_1010_IDS.length
        : stepId === "ordem-cap3-4"
          ? cheetah1010Done
          : doneIds.has(stepId);
  const ordemDoneCount = ORDEM_CAP3.filter((s) => ordemStepDone(s.id)).length;
  const ordemNextIndex = ORDEM_CAP3.findIndex((s) => !ordemStepDone(s.id));
  const ordemNext = ordemNextIndex >= 0 ? ORDEM_CAP3[ordemNextIndex] : undefined;
  const urgentAlert: { text: string; itemId: string } | null =
    murais1010Done === MURAL_1010_IDS.length && !cheetah1010Done
      ? { text: "Murais 5/5! Vai à Southside Storage em Salton e digita o código 1010 para pegar o Cheetah.", itemId: "vc-southside" }
      : !post1010Done
        ? { text: "Leia o post 1010 logo após Dealer's Choice — foto de mural antes de ler não conta.", itemId: "c3-snapmatic" }
        : !doneIds.has("ordem-cap3-5")
      ? { text: "Ampulheta apareceu? Race Against Yago e Pick Up Shayna expiram de vez.", itemId: "c3-yago" }
      : !doneIds.has("ordem-cap3-8")
        ? { text: "Save separado antes de Hidden Charges e de The Cartel Heist.", itemId: "c3-cartel" }
        : null;

  // Progresso do Início, derivado dos mesmos checklists das seções.
  const layerDone = (layer: string) =>
    ALL_CATALOG_ITEMS.filter(
      (i) => i.layer === layer && i.countsForGoal !== false && stateOf(i.id) === "feito",
    ).length;
  const layerTotal = (layer: string) =>
    ALL_CATALOG_ITEMS.filter(
      (i) => i.layer === layer && i.countsForGoal !== false,
    ).length;
  const setsCompleteOf = (type: CollectibleType) => {
    const groups = new Map<string, { done: number; total: number }>();
    for (const i of COLLECTIBLE_ITEMS) {
      if (i.type !== type) continue;
      const g = groups.get(i.group) ?? { done: 0, total: 0 };
      g.total += 1;
      if (stateOf(i.id) === "feito") g.done += 1;
      groups.set(i.group, g);
    }
    return [...groups.values()].filter((g) => g.done === g.total).length;
  };
  const colDoneTotal = COLLECTIBLE_TYPES.reduce((n, t) => n + colDoneByType[t.key].done, 0);
  const colTotalAll = COLLECTIBLE_TYPES.reduce((n, t) => n + colDoneByType[t.key].total, 0);
  const colMetas = [
    setsCompleteOf("cartas") >= 15,
    colDoneByType.flamingos.done >= 100,
    stuntPoolDone >= 300,
    colDoneByType.subaq.done >= 33,
    colDoneByType.drones.done >= 42,
    colDoneByType.meditacoes.done >= 15,
    setsCompleteOf("kenton") >= 5,
    colDoneByType.waink.done >= 100,
    colDoneByType.revistas.done >= 30,
    colDoneByType.decks.done >= 15,
  ].filter(Boolean).length;
  const opsDone = layerDone("operacoes") + layerDone("bancos");
  const opsTotal = layerTotal("operacoes") + layerTotal("bancos");
  // Linhas do 100% cuja meta dá para conferir nos checklists do detonado;
  // as demais (história, receptados em US$ etc.) não têm marcação própria.
  const cemLinesMet = [
    layerDone("operacoes") >= 39,
    layerDone("bancos") + layerDone("vaults") >= 22,
    layerDone("vaults") >= 8,
    setsCompleteOf("kenton") >= 5,
    setsCompleteOf("cartas") >= 15,
    colDoneByType.waink.done >= 100,
    colDoneByType.subaq.done >= 33,
    colDoneByType.revistas.done >= 30,
    colDoneByType.meditacoes.done >= 15,
    colDoneByType.flamingos.done >= 100,
    layerDone("styles") >= 70,
    layerDone("corridas") >= 30,
    layerDone("race-challenges") >= 10,
    layerDone("tiro") >= 42,
    layerDone("fliperamas") >= 4,
    layerDone("sinuca") >= 5,
    colDoneByType.drones.done >= 42,
    stuntPoolDone >= 300,
    layerDone("challenges") >= 70,
    colDoneByType.decks.done >= 15,
    layerDone("armas-padrao") >= 50,
    layerDone("animais") >= 100,
  ].filter(Boolean).length;
  const savingsBalance = savingsQuery.data?.balance ?? 0;

  const tabLocked = (key: Tab) =>
    (key === "final" && !spoilers.has("final")) ||
    (key === "capitulos" && (!spoilers.has("cap-4") || !spoilers.has("cap-5")));
  const CurrentIcon = tabInfo(tab).icon;
  const currentMobileDestination = mobileDestinationFor(tab);
  const currentMapPreset = activeMapPreset(mapMode, tudoGroups, TUDO_GROUPS.length);

  return (
    <SearchReturnContext.Provider value={searchReturn ? () => returnToSearch() : null}>
    <div
      className={`bg-[var(--bg)] text-[var(--text)] ${
        tab === "mapa"
          ? "h-[100svh] overflow-hidden sm:h-auto sm:min-h-screen sm:overflow-visible"
          : "min-h-screen"
      }`}
    >
      
      <main
        className={`mx-auto w-full ${
          tab === "mapa"
            ? "max-w-none px-0 pb-0 sm:max-w-[1400px] sm:px-4 sm:pb-10"
            : "max-w-5xl px-4 pb-32 sm:pb-10"
        }`}
      >
        {/* Topo fixo: seção atual sempre visível + busca de qualquer tela.
            Na aba Mapa do celular ele sai: o mapa é fullscreen e busca/
            seletores flutuam sobre ele. */}
        <header
          className={`sticky top-0 z-40 -mx-4 border-b border-[var(--border)] bg-[var(--bg)]/95 px-4 backdrop-blur ${
            tab === "mapa" ? "hidden sm:block" : ""
          }`}
        >
          <div className="flex min-h-14 items-center gap-2.5 py-1.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)]">
              <CurrentIcon className="h-5 w-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 truncate text-base font-black leading-tight">
                {tab === "geral" ? "Detonado" : tab === "cem" ? "Progresso" : tabInfo(tab).label}
                {tabLocked(tab) && (
                  <Lock className="h-4 w-4 shrink-0 text-[var(--amber)]" aria-label="(spoilers fechados)" />
                )}
              </span>
              <span className="block truncate text-xs font-semibold text-[var(--dim)]">
                <span className="hidden sm:inline">Detonado GTA 6 · </span>capítulo {playerChapter}
                {currentMission ? ` · ${currentMission.name}` : ""}
                {tabCounters[tab] ? ` · ${tabCounters[tab]} feitos` : ""}
              </span>
            </span>
            <button
              type="button"
              onClick={openSearch}
              aria-label="Buscar no detonado inteiro"
              className="flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm font-extrabold"
            >
              <Search className="h-5 w-5" aria-hidden />
              <span className="hidden min-[360px]:inline">Buscar</span>
            </button>
            <button type="button" onClick={openMais} aria-haspopup="dialog" aria-expanded={maisOpen}
              aria-label="Mais seções" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] sm:hidden">
              <Ellipsis className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </header>

        {/* Abas (desktop; no celular quem navega é a barra inferior) */}
        <nav aria-label="Seções do detonado" className="mt-4 hidden flex-wrap gap-2 sm:flex">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => goTab(key)}
              aria-pressed={tab === key}
              className={`flex min-h-11 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-extrabold ${
                tab === key
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
              {tabLocked(key) && (
                <Lock className="h-3.5 w-3.5 text-[var(--amber)]" aria-label="(spoilers fechados)" />
              )}
            </button>
          ))}
        </nav>

        {notice && (
          <p
            role="status"
            className={
              tab === "mapa"
                ? "fixed inset-x-3 top-safe-offset-36 z-[60] rounded-[var(--radius)] border border-[var(--coral)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold text-[var(--coral)] shadow-2xl sm:static sm:mt-3 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:shadow-none"
                : "mt-3 text-sm font-semibold text-[var(--coral)]"
            }
          >
            {notice}
          </p>
        )}
        {undoToast && (
          <UndoToast
            key={undoToast.id}
            label={undoToast.label}
            onUndo={() => {
              const undo = undoToast.undo;
              setUndoToast(null);
              undo();
            }}
            onClose={() => setUndoToast(null)}
          />
        )}
        {progress.isError && (
          <p
            role="status"
            className={
              tab === "mapa"
                ? "fixed inset-x-3 top-safe-offset-36 z-[60] rounded-[var(--radius)] border border-[var(--coral)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold text-[var(--coral)] shadow-2xl sm:static sm:mt-3 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:shadow-none"
                : "mt-3 text-sm font-semibold text-[var(--coral)]"
            }
          >
            Não consegui carregar teu checklist salvo. O detonado continua utilizável; recarrega para tentar de novo.
          </p>
        )}

        {tab === "mapa" && tourStep !== null && (
          <div
            role="dialog"
            aria-label={`Tour do mapa, passo ${tourStep + 1} de 4`}
            className="fixed inset-x-3 top-safe-offset-44 z-50 mx-auto max-w-md rounded-[var(--radius)] border border-[var(--accent)] bg-[var(--surface)] p-4 shadow-2xl sm:inset-x-auto sm:right-6 sm:top-auto sm:bottom-6 sm:w-[420px]"
          >
            <p className="text-xs font-black text-[var(--accent)]">
              Tour do mapa · {tourStep + 1}/4
            </p>
            <p className="mt-1 text-base font-extrabold leading-snug">
              {
                [
                  "O mapa ocupa a tela: arrasta, pinça e toca num pin para focar só nele, com satélite no zoom fundo.",
                  "Busca, Segredos|Tudo e região flutuam sobre o mapa. No sheet embaixo, “Só o que falta” filtra num toque; no Tudo, “Só” isola um grupo.",
                  "Arrasta a alça do sheet para abrir a lista; tocar num item foca o pin e o sheet vira o painel do foco. “Ver todos os segredos/pins” volta sem mexer no zoom.",
                  "A busca abre direto no pin, e “Copiar link” no painel compartilha o item exato. Bom jogo!",
                ][tourStep]
              }
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={endTour}
                className="min-h-10 rounded-[var(--radius)] border border-[var(--border)] px-3.5 py-2 text-sm font-extrabold"
              >
                Pular tour
              </button>
              <span className="flex-1" aria-hidden />
              {tourStep > 0 && (
                <button
                  type="button"
                  onClick={() => setTourStep(tourStep - 1)}
                  className="min-h-10 rounded-[var(--radius)] border border-[var(--border)] px-3.5 py-2 text-sm font-extrabold"
                >
                  Voltar
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  tourStep >= 3 ? endTour() : setTourStep(tourStep + 1)
                }
                className="min-h-10 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 text-sm font-extrabold text-[var(--on-accent)]"
              >
                {tourStep >= 3 ? "Entendi" : "Próximo"}
              </button>
            </div>
          </div>
        )}

        {tab === "geral" && (
          <div className="mt-4 space-y-4 sm:mt-6 sm:space-y-6">
            {/* 1. Continuar de onde parou */}
            <section
              className="rounded-[var(--radius)] border border-[var(--accent)] bg-[var(--surface)] p-4 sm:p-5"
              aria-label="Continuar de onde parou"
            >
              <p className="text-sm font-bold text-[var(--accent)]">
                Você está no capítulo {playerChapter}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1">
                  <h1 className="text-xl font-black leading-tight sm:text-2xl">
                    {continueInfo ? continueInfo.title : "Começar pelo capítulo 3"}
                  </h1>
                  <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">
                    {continueInfo
                      ? continueInfo.detail || "Volta exatamente para onde você parou."
                      : "Ordem segura, alertas com prazo e o próximo passo — sem perder nada."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openContinue}
                  className="flex min-h-12 shrink-0 items-center gap-2 rounded-[var(--radius)] bg-[var(--accent)] px-5 text-base font-extrabold text-[var(--on-accent)]"
                >
                  <Play className="h-5 w-5" aria-hidden />
                  {continueInfo ? "Continuar" : "Começar"}
                </button>
              </div>
            </section>

            <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-2">
              {/* 2. Agora — capítulo 3 */}
              <section
                id="inicio-agora"
                className={`${card} scroll-mt-20`}
                aria-label="Agora, no capítulo 3"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="flex items-center gap-2 text-lg font-black sm:text-xl">
                    <Route className="h-6 w-6 shrink-0 text-[var(--accent)]" aria-hidden />
                    Agora — capítulo 3
                  </h2>
                  <span className="shrink-0 rounded-full bg-[var(--surface-2)] px-3 py-1 text-sm font-bold text-[var(--accent)]">
                    {ordemDoneCount}/{ORDEM_CAP3.length} passos
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--border)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent)]"
                    style={{ width: `${(ordemDoneCount / ORDEM_CAP3.length) * 100}%` }}
                  />
                </div>
                <div
                  className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-3"
                  aria-label={`Cadeia 1010: post ${post1010Done ? "lido" : "pendente"}, murais ${murais1010Done} de 5, Cheetah ${cheetah1010Done ? "pego" : "pendente"}`}
                >
                  <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">
                    Cadeia 1010
                  </p>
                  <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-1.5">
                    {[
                      {
                        label: "Post 1010",
                        sub: post1010Done ? "lido" : "ler no Snapmatic",
                        done: post1010Done,
                        open: () => {
                          const item = ITEMS.find((i) => i.id === "c3-snapmatic");
                          if (item) openDetail(item);
                        },
                      },
                      {
                        label: `Murais ${murais1010Done}/5`,
                        sub:
                          murais1010Done === 5
                            ? "todos fotografados"
                            : "fotografar os 5",
                        done: murais1010Done === 5,
                        open: () => {
                          const nextId =
                            MURAL_1010_IDS.find((id) => !doneIds.has(id)) ??
                            "vc-southside";
                          const item = ITEMS.find((i) => i.id === nextId);
                          if (item) openItem(item);
                        },
                      },
                      {
                        label: "Cheetah",
                        sub: cheetah1010Done
                          ? "pego na Southside"
                          : murais1010Done === 5
                            ? "Southside · código 1010"
                            : "Southside Storage",
                        done: cheetah1010Done,
                        open: () => {
                          const item = ITEMS.find((i) => i.id === "vc-southside");
                          if (item) openItem(item);
                        },
                      },
                    ].map((milestone, idx) => (
                      <span key={milestone.label} className="contents">
                        {idx > 0 && (
                          <span key={`${milestone.label}-arrow`} aria-hidden className="flex items-center font-black text-[var(--dim)]">
                            →
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={milestone.open}
                          aria-label={`${milestone.label}: ${milestone.sub}${milestone.done ? " (feito)" : ""}`}
                          className={`flex min-h-14 w-full min-w-0 flex-col items-start justify-center gap-0.5 rounded-lg border px-2.5 py-2 text-left ${
                            milestone.done
                              ? "border-[var(--accent)] text-[var(--accent)]"
                              : "border-[var(--border)] text-[var(--text)]"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-1 break-words text-sm font-extrabold leading-tight">
                            {milestone.done ? (
                              <Check className="h-4 w-4 shrink-0" aria-hidden />
                            ) : (
                              <MapPin className="h-4 w-4 shrink-0 text-[var(--amber)]" aria-hidden />
                            )}
                            {milestone.label}
                          </span>
                          <span className="min-w-0 break-words text-xs font-semibold leading-tight text-[var(--dim)]">
                            {milestone.sub}
                          </span>
                        </button>
                      </span>
                    ))}
                  </div>
                  {murais1010Done === 5 && !cheetah1010Done && (
                    <button
                      type="button"
                      onClick={() => {
                        const item = ITEMS.find((i) => i.id === "vc-southside");
                        if (item) openItem(item);
                      }}
                      className="mt-2.5 flex w-full items-center gap-2 rounded-lg border border-[var(--amber)] px-3 py-2.5 text-left text-sm font-extrabold leading-snug text-[var(--amber)]"
                    >
                      <Car className="h-5 w-5 shrink-0" aria-hidden />
                      Próximo passo: Southside Storage em Salton, código 1010 —
                      toca para ver o pin em foco.
                    </button>
                  )}
                </div>
                {urgentAlert && (
                  <button
                    type="button"
                    onClick={() => {
                      const item = ITEMS.find((i) => i.id === urgentAlert.itemId);
                      if (item) openItem(item);
                    }}
                    className="mt-3 flex w-full items-start gap-2 rounded-lg border border-[var(--amber)] bg-[var(--surface-2)] px-3 py-2.5 text-left text-sm font-extrabold leading-snug text-[var(--amber)]"
                  >
                    <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                    {urgentAlert.text}
                  </button>
                )}
                {ordemNext ? (
                  <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface-2)] px-3 py-3">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--dim)]">
                      Próximo passo · {ordemNextIndex + 1} de {ORDEM_CAP3.length}
                    </p>
                    <label className="mt-1.5 flex cursor-pointer items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={false}
                        disabled={isSaving(ordemNext.id)}
                        onChange={(e) =>
                          setState.mutate({
                            itemId: ordemNext.id,
                            state: e.target.checked ? "feito" : "pendente",
                          })
                        }
                        aria-label={`Marcar passo ${ordemNextIndex + 1} da ordem segura como feito`}
                        className="mt-0.5 h-6 w-6 shrink-0 accent-[#2ee6a8]"
                      />
                      <span className="text-base font-semibold leading-relaxed">
                        {ordemNext.text}
                      </span>
                    </label>
                    {ordemNext.links.length > 0 && (
                      <span className="mt-2 flex flex-wrap gap-1.5 pl-9">
                        {ordemNext.links.map((link) => {
                          const target = ITEMS.find((i) => i.id === link.itemId);
                          return target ? (
                            <button
                              key={link.itemId}
                              type="button"
                              onClick={() => openItem(target)}
                              className="rounded-full border border-[var(--accent)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent)]"
                            >
                              {link.label}
                            </button>
                          ) : null;
                        })}
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="mt-3 flex items-start gap-2 rounded-[var(--radius)] bg-[var(--surface-2)] px-3 py-3 text-base font-semibold leading-relaxed">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
                    Ordem segura completa — nada do capítulo 3 ficou para trás.
                  </p>
                )}
                <button
                  type="button"
                  aria-expanded={ordemOpen}
                  onClick={() => setOrdemOpen((o) => !o)}
                  className="mt-2 flex min-h-11 items-center gap-1.5 py-2 text-sm font-extrabold text-[var(--accent)]"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${ordemOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                  {ordemOpen ? "Recolher ordem completa" : "Ver ordem completa (8 passos)"}
                </button>
                {ordemOpen && (
                  <>
                    <p className="text-sm text-[var(--dim)]">
                      A sequência que não perde nada antes de The Cartel Heist.
                      Marca cada passo conforme for fazendo — fica salvo.
                    </p>
                    <ol className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)]">
                {ORDEM_CAP3.map((step, idx) => {
                  const done = ordemStepDone(step.id);
                  return (
                    <li key={step.id} className="flex items-start gap-3 px-3 py-3">
                      <span
                        aria-hidden
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-black"
                        style={{
                          background: done ? "var(--surface)" : "var(--amber)",
                          color: done ? "var(--accent)" : "#1a1200",
                        }}
                      >
                        {done ? <Check className="h-4 w-4" aria-hidden /> : idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <label className="flex cursor-pointer items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={done}
                            disabled={isSaving(step.id)}
                            onChange={(e) =>
                              setState.mutate({
                                itemId: step.id,
                                state: e.target.checked ? "feito" : "pendente",
                              })
                            }
                            aria-label={`Marcar passo ${idx + 1} da ordem segura como feito`}
                            className="mt-0.5 h-6 w-6 shrink-0 accent-[#2ee6a8]"
                          />
                          <span
                            className={`text-base leading-relaxed ${
                              done ? "text-[var(--dim)] line-through" : ""
                            }`}
                          >
                            {step.text}
                          </span>
                        </label>
                        {step.links.length > 0 && (
                          <span className="mt-1.5 flex flex-wrap gap-1.5 pl-9">
                            {step.links.map((link) => {
                              const target = ITEMS.find((i) => i.id === link.itemId);
                              return target ? (
                                <button
                                  key={link.itemId}
                                  type="button"
                                  onClick={() => openItem(target)}
                                  className="rounded-full border border-[var(--accent)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent)]"
                                >
                                  {link.label}
                                </button>
                              ) : null;
                            })}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
                  </>
                )}
              </section>

              {/* 3. Progresso */}
              <section className={card} aria-label="Progresso">
                <h2 className="text-xl font-black">Progresso</h2>
                <div className="mt-1 divide-y divide-[var(--border)]">
                  <MiniBar
                    label="Geral"
                    value={`${totals.done}/${totals.total - totals.lost}`}
                    sub={`Segredos e alertas do mapa · ${totals.pct}%${totals.lost ? ` · ${totals.lost} perdido(s), sem bloquear o 100%` : ""}`}
                    pct={totals.pct}
                    onOpen={() => goTab("mapa")}
                  />
                  <MiniBar
                    label="Colecionáveis"
                    value={`${colDoneTotal}/${colTotalAll}`}
                    sub={`${colMetas}/10 metas do 100% batidas (cartas, flamingos, stunts…)`}
                    pct={colTotalAll ? (colDoneTotal / colTotalAll) * 100 : 0}
                    onOpen={() => goTab("colecionaveis")}
                  />
                  <MiniBar
                    label="Operações e bancos"
                    value={`${opsDone}/${opsTotal}`}
                    sub={
                      spoilers.has("cap-4")
                        ? "39 operações e bancos pequenos · cofres grandes na mesma seção"
                        : "39 operações e bancos pequenos · cofres grandes atrás do spoiler do capítulo 4"
                    }
                    pct={opsTotal ? (opsDone / opsTotal) * 100 : 0}
                    onOpen={() => goTab("operacoes")}
                  />
                  <MiniBar
                    label="100%"
                    value={`${cemLinesMet}/22 itens conferíveis`}
                    sub="Metas batidas nos checklists · os outros 13 dos 35 itens não têm marcação no detonado"
                    pct={(cemLinesMet / 22) * 100}
                    onOpen={() => goTab("cem")}
                  />
                  <MiniBar
                    label="Family Savings"
                    value={`US$ ${savingsBalance.toLocaleString("pt-BR")} / US$ 2M`}
                    sub={
                      savingsBalance > 0
                        ? `Faltam US$ ${Math.max(0, 2_000_000 - savingsBalance).toLocaleString("pt-BR")} para o melhor final`
                        : "Registre seu saldo no acompanhamento (aba Personagem)"
                    }
                    pct={(savingsBalance / 2_000_000) * 100}
                    onOpen={() => {
                      goTab("personagem");
                      // Depois da restauração de rolagem da aba (2 frames),
                      // pousa direto no tracker.
                      requestAnimationFrame(() =>
                        requestAnimationFrame(() =>
                          requestAnimationFrame(() =>
                            document
                              .getElementById("family-savings-tracker")
                              ?.scrollIntoView({ behavior: "auto", block: "start" }),
                          ),
                        ),
                      );
                    }}
                  />
                </div>
              </section>
            </div>

            {/* 4. Atalhos */}
            <section aria-label="Atalhos">
              <h2 className="text-xl font-black">Atalhos</h2>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { label: "Mapa", sub: tabCounters.mapa ? `${tabCounters.mapa} segredos` : "6 regiões", icon: MapIcon, open: () => goTab("mapa") },
                  { label: "Colecionáveis", sub: tabCounters.colecionaveis ? `${tabCounters.colecionaveis} marcados` : "14 tipos", icon: Layers, open: () => goTab("colecionaveis") },
                  { label: "Capítulos", sub: "história e ordem segura", icon: BookOpen, open: () => goTab("capitulos") },
                  { label: "Garagem", sub: "teu plano de carros", icon: Car, open: () => goTab("garagem") },
                  { label: "Carros raros", sub: tabCounters.carros ? `${tabCounters.carros} marcados` : "Randy · Standouts · especiais · álbum", icon: KeyRound, open: () => goTab("carros") },
                  { label: "Buscar", sub: "no detonado inteiro", icon: Search, open: openSearch },
                ].map(({ label, sub, icon: Icon, open }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={open}
                    className="flex min-h-[84px] flex-col items-start justify-center gap-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left"
                  >
                    <Icon className="h-6 w-6 text-[var(--accent)]" aria-hidden />
                    <span className="text-base font-extrabold leading-tight">{label}</span>
                    <span className="text-xs font-semibold text-[var(--dim)]">{sub}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* 5. Referência recolhida */}
            <section aria-label="Referência">
              <h2 className="text-xl font-black">Referência</h2>
              <p className="mt-1 text-sm text-[var(--dim)]">
                O resto do detonado, recolhido — abre só quando precisar.
              </p>
              <div className="mt-3 space-y-2">
                <HomeAccordion
                  title="Os 5 capítulos e pontos de não retorno"
                  sub="Capítulos 4 e 5 fechados atrás de spoiler"
                >
                  <p className="text-sm leading-relaxed text-[var(--dim)]">
                    91 missões principais (22 + 11 + 26 + 25 + 7) ⚠️ contagens
                    variam entre guias (93–109) conforme opcionais e tarefas
                    curtas. A história pesa 50% dos 100%.
                  </p>
                  <p className="mt-2 flex items-start gap-2 rounded-lg border border-[var(--amber)] bg-[var(--surface-2)] px-3 py-2.5 text-sm font-bold text-[var(--amber)]">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    Capítulos 4 e 5 e o final ficam fechados atrás dos painéis de
                    spoiler nas abas Capítulos e Final.
                  </p>
                  <ul className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)]">
                {CHAPTERS.map((c) => {
                  const locked = c.spoiler && !spoilers.has(`cap-${c.num}`);
                  return (
                    <li key={c.num} className={`px-3 py-3 ${c.num === 3 ? "bg-[var(--surface-2)]" : ""}`}>
                      <p className="flex flex-wrap items-center gap-1.5 text-base font-extrabold">
                        {locked ? (
                          <>
                            <Lock className="h-4 w-4 text-[var(--amber)]" aria-hidden />
                            Capítulo {c.num}
                            <span className="rounded-full bg-[var(--amber)] px-2 py-0.5 text-[11px] font-black text-black">spoiler fechado</span>
                          </>
                        ) : (
                          <>
                            {c.num}. {c.name}
                            {c.num === 3 && <span className="rounded-full bg-[var(--amber)] px-2 py-0.5 text-[11px] font-black text-black">você está aqui</span>}
                          </>
                        )}
                      </p>
                      <p className="mt-1 text-sm text-[var(--dim)]">
                        {c.region}
                        {locked ? " · missões: spoiler" : ` · ${c.missions.length} missões`}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[var(--coral)]">
                        {locked ? (
                          <span className="flex items-center gap-1 text-[var(--dim)]">
                            <Lock className="h-3.5 w-3.5" aria-hidden /> Ponto de não retorno: spoiler
                          </span>
                        ) : (
                          <>Não retorno: {c.noReturn}</>
                        )}
                      </p>
                    </li>
                  );
                })}
              </ul>
                  <button type="button" onClick={() => goTab("capitulos", { top: true })} className="mt-3 flex items-center gap-1 text-sm font-extrabold text-[var(--accent)]">
                    Ver missões e itens perdíveis por capítulo <ChevronRight className="h-4 w-4" aria-hidden />
                  </button>
                </HomeAccordion>

                <HomeAccordion
                  title="Alertas completos do capítulo 3"
                  sub="Todos os prazos, com ficha detalhada"
                >
                  <p className="text-sm leading-relaxed text-[var(--dim)]">
                    O laptop da Vanessa já está resolvido e marcado como feito
                    (Growler é teu, garagem Del Rio liberada). O resto tem prazo:
                    post 1010 logo após Dealer's Choice, ampulhetas quando
                    aparecerem e save separado antes de The Cartel Heist. Toca
                    num alerta para abrir a ficha com as instruções.
                  </p>
                  <ul className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)]">
                {ALERT_IDS.map((id) => {
                  const item = ITEMS.find((i) => i.id === id);
                  return item ? (
                    <ItemRow key={id} item={item} showArea onOpen={openDetail} />
                  ) : null;
                })}
              </ul>
                </HomeAccordion>

                <HomeAccordion
                  title="Regras de save e avisos gerais"
                  sub="Valem o jogo todo"
                >
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed">
                <li><strong>Sem replay de missão, sem seleção de capítulo, sem New Game Plus.</strong> São 15 slots de save manual + 1 autosave sobrescrito a cada missão. Não dá para salvar durante missão.</li>
                <li>Mantém um <strong>save próprio no início e no fim de cada capítulo</strong> — é o único jeito de rever finais e recuperar itens perdíveis.</li>
                <li>Missões com <strong>ampulheta</strong> expiram de vez.</li>
                <li>Perfil criminal <strong>Irredeemable é permanente</strong> (só volta com save antigo) e empurra para finais ruins.</li>
                <li><strong>Nada do checklist de 100% e nenhum troféu é perdível.</strong> O que se perde: missões pontuais, itens únicos dentro de missões, colecionáveis em casas que fecham e dinheiro.</li>
                <li>Cheats desligam save e troféus na sessão em que são usados.</li>
              </ul>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full border px-3 py-1 text-sm font-semibold" style={statusChipStyle("disponivel")}>
                      ● Disponível agora
                    </span>
                    <span className="rounded-full border px-3 py-1 text-sm font-semibold" style={statusChipStyle("capitulo-3")}>
                      ● Perdível do capítulo 3
                    </span>
                    <span className="rounded-full border px-3 py-1 text-sm font-semibold" style={statusChipStyle("talvez-perdido")}>
                      ● Talvez perdido
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
                    E o alívio de sempre:{" "}
                    <strong className="text-[var(--text)]">
                      nada do 100% nem troféu nenhum é perdível
                    </strong>{" "}
                    — o que some são itens únicos e missões pontuais.
                  </p>
                </HomeAccordion>

                <HomeAccordion
                  title="Rota sugerida de revisita"
                  sub="Key Lento e Port Gellhorn, do capítulo 3"
                >
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <h3 className="font-extrabold text-[var(--accent)]">Passada por Key Lento</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                    Torre Badger (portal + SM-69) → Party House da Coquette → papagaio
                    da Three Sheets → casa queimada do Jason (Dolores + US$ 5.000) →
                    mergulhos do Kenton. De quebra, nada mar adentro pro Cool Dog.
                  </p>
                </div>
                <div>
                  <h3 className="font-extrabold text-[var(--accent)]">Passada por Port Gellhorn</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                    De dia: chapéu do Arthur, cofres dos Kolts, Elegy no autódromo e
                    entregas do Moses. À noite, sozinho: Hell Hole entre meia-noite e
                    4h e, depois das 2h, a estrada do OVNI perto do Starlet Motel.
                  </p>
                  <p className="mt-2 flex items-center gap-1 text-sm font-semibold text-[var(--amber)]">
                    <Moon className="h-4 w-4" aria-hidden /> Os dois grandes são noturnos e solo — planeja a madrugada.
                  </p>
                </div>
              </div>
                </HomeAccordion>

                <HomeAccordion
                  title="Precisão dos pins"
                  sub="Verificação pin a pin nas 6 regiões — relatório"
                >
                  <div className="mt-3 space-y-3 text-sm leading-relaxed text-[var(--dim)]">
                    <p>
                      Cada pin foi conferido sobre a imagem de tiles em zoom, contra o
                      prédio/rua/marco da ficha e os POIs com coordenadas do jogo.
                      Critério: coordenada publicada ≤25 m do ponto; prédio/rua na
                      ficha, pin sobre o marco (≤50 m); só bairro/cidade na fonte,
                      pin no marco mais provável do bairro, com selo de aproximado e
                      a referência exata na ficha. A rota por proximidade recalcula
                      das posições novas.
                    </p>
                    <ul className="space-y-2.5">
                      <li><strong className="text-[var(--text)]">Vice City — 659 pins verificados, 22 movidos</strong> (mediana de 1.294 m, máximo de 8,1 km): operações de Southside e a 2ª cópia da carta Vicki estavam 2 km ao norte, em Salton — agora em Southside; o ovo do Bluegrass Antenna Mast foi para a coordenada publicada do mastro (X -2543, Y -2346, norte de Hamlet); Leaf Links saiu de um parque de Vice Beach para a ilha do golfe; Ajax Gym, Sumerian (flamingo), Waxman Island, Cheetah 1010 (estava em Ocean Beach), Thrax/Toros alinhados aos segredos, armas únicas alinhadas às operações. Segredos de Vice Beach (Scarface, Pennywise, Dexter, atiradores) e murais 1010 conferidos em zoom e mantidos. Só 3 pins fora do recorte.</li>
                      <li><strong className="text-[var(--text)]">Grassrivers — 213 verificados, 20 movidos</strong> (mediana de 1.031 m, máximo de 7,2 km): Manatee Motel saiu da água para o sul de Hamlet/nordeste do Cottonmouth Lake; laboratório alienígena foi para o South Point Airfield; Paradise Garage encaixada no POI; Boone Speedway (trial e carta do Hamlet Car Wash) saiu do mapa errado para Hamlet; King Gator/Kowaachobee/Buckskin foram para o recorte que contém Buckskin Swamp. 36 pins fora do recorte (Capri, Bobcat Key e arredores) seguem na borda com seta, na direção e distância certas.</li>
                      <li><strong className="text-[var(--text)]">Ambrosia — 214 verificados, 46 movidos</strong> (mediana de 255 m, máximo de 9,7 km): registro conferido por marcos visíveis (estádio oval, malha urbana, refinaria) e Spaceship House confirmada no bairro oeste; os 34 pins de Waning Sands, que estavam todos empilhados no mesmo ponto do rótulo, foram espalhados ao redor da cidade; campos de golfe de Waning Sands saíram do noroeste de Ambrosia para a borda leste; Little Hardin Island saiu do mapa de Vice City. 81 pins fora do recorte (Waning Sands, Belville, Little Hardin) — a região é maior que o recorte; eles apontam na borda com seta.</li>
                      <li><strong className="text-[var(--text)]">Kalaga/Lummox — 177 verificados, 24 movidos</strong> (mediana de 1.060 m, máximo de 13,0 km): flamingos de Saint Attaway saíram do mapa de Vice City para a borda norte de Kalaga; pilhas de Featherstone/Bonanza espalhadas ao redor dos povoados; carta do Overkeel Boatyard foi para a costa leste de Lummox. 25 pins fora do recorte (Bonanza, Grayson, Featherstone) com seta de borda.</li>
                      <li><strong className="text-[var(--text)]">Key Lento e Port Gellhorn</strong> já tinham recebido a mesma conferência individual em zoom na passada anterior (Portal/Badger na torre, segredos sobre o marco).</li>
                    </ul>
                    <p>
                      <strong className="text-[var(--text)]">Por camada</strong> (verificados → movidos;
                      mediana/máximo do deslocamento): Vice City — segredos 34→1 (1.858 m), colecionáveis
                      481→5 (1.146 m/8,1 km), operações 17→5 (1.917 m/2,2 km), bancos 9→0, vaults
                      8→0, armas únicas 25→5 (1.293 m/1.423 m), Standouts 15→3 (1.218 m/3.673 m), garagens 15→0, atividades
                      (corridas/tiro/campos/sinuca/academias/pesca) 41→2 (campo 1.541 m, academia 614 m), Snapmatic 1→1 (1.557 m), eventos
                      (strangers/styles/bônus) 13→0. Grassrivers — segredos 7→1 (1.006 m), colecionáveis
                      158→10 (94 m/7,2 km), operações 8→2 (1.556 m/2.469 m), bancos 2→0, armas únicas 19→5 (1.263 m/4.156 m),
                      Standouts/garagens 6→1 (1.056 m), atividades 7→1 (4.103 m), Snapmatic 3→0, eventos 3→0.
                      Ambrosia — segredos 4→0, colecionáveis 162→42 (248 m/9,7 km), operações
                      5→0, bancos 2→0, armas únicas 6→1 (2.048 m), Standouts/garagens 5→1 (3.876 m), atividades
                      23→2 (3.350 m/3.361 m), Snapmatic 1→0, eventos 6→0. Kalaga — segredos 12→0, colecionáveis
                      134→22 (1.122 m/13,0 km), operações 2→0, armas únicas 9→0, Standouts 1→0,
                      atividades 8→0, Snapmatic 2→0, eventos 9→2 (700 m/998 m). No total foram 118 pins
                      movidos: 112 com destino nas 4 regiões acima e 6 devolvidos a Key
                      Lento/Port Gellhorn (revistas de Southwind/Key Lento, sinuca e campo do
                      Buckskin Swamp, jacaré do Buckskin e deck de North Kelly).
                    </p>
                    <p>
                      <strong className="text-[var(--text)]">Itens que permanecem aproximados, por motivo:</strong>{" "}
                      fora do recorte da região, na borda com seta — Ambrosia: 81 itens de
                      Waning Sands, Belville e Little Hardin Island (73 colecionáveis, 2 campos,
                      operação, banco, arma única, garagem, sinuca e Snapmatic); Grassrivers: 36
                      de Capri, Bobcat Key e arredores (29 colecionáveis e 7 de outras camadas);
                      Kalaga: 25 de Bonanza, Grayson e Featherstone (22 colecionáveis, 2 styles,
                      1 Snapmatic); Vice City: 3 colecionáveis. Só bairro/cidade na fonte, sem
                      coordenada publicada: a maioria das cartas, flamingos, WAiNK, corridas e
                      strangers das 4 regiões — pin no marco mais provável do bairro, selo de
                      aproximado e referência exata na ficha. Sem localização publicada: as 3
                      cartas Ed Comics #4–#6, sem pin. Divergência entre guias mantida com ⚠️:
                      Saber Shipping (operação em Balsero × Chino em Little Cuba) e a torre
                      alternativa do ovo (pin 3b em Vice City).
                    </p>
                    <p>
                      <strong className="text-[var(--text)]">O que continua aproximado, e por quê:</strong>{" "}
                      pins cuja fonte só dá bairro/cidade (a maioria das cartas, flamingos
                      e atividades) ficam ancorados no marco mais provável do bairro —
                      sem coordenada publicada não dá para garantir ≤50 m um a um, e a
                      ficha traz a referência exata (rua, prédio, andar) para a
                      orientação fina; pins fora do recorte ficam na borda com
                      seta na vista geral e, no foco, centram na posição real
                      (farol St. Lucia, Sharktooth e Belville têm cobertura
                      própria além da borda; onde não há imagem, selo de
                      distância/direção);
                      as 3 cartas Ed Comics sem local publicado seguem sem pin.
                      Itens de água (subaquáticas com coordenada exata, pontes, knife
                      flights, Kraken, naufrágios) ficam na água de propósito.
                    </p>
                    <p>
                      <strong className="text-[var(--text)]">Migração 15/12/2026 (coordenadas dos arquivos do jogo):</strong>{" "}
                      1.047 dos 1.308 colecionáveis (cartas 400/477, flamingos
                      118/125, pontes 151/202, stunt jumps 107/130, knife
                      35/40, base 23/25, WAiNK 100/108, drones 39/42,
                      subaquáticas 33/33, revistas 32/35, tattoo 10/17) e 53
                      itens do catálogo (Standouts, operações e bancos) foram
                      casados por categoria+nome com o dataset aberto GTA6Help
                      (CC BY 4.0; posições dos arquivos do jogo via GTAVIMap) e
                      adotaram a coordenada do jogo — pin exato, sem selo de
                      aproximado. Amostra visual de 30 pins migrados no
                      satélite (10 cartas de conjuntos diferentes, Perla e o
                      armazém do Missing Persons inclusos) confirmou o ponto
                      sobre o prédio/marco. Seguem aproximados 261
                      colecionáveis: decks do Bret (15), relíquias Kenton
                      (41) e meditações (18) não têm correspondente na base;
                      o restante não casou com segurança (nome genérico longe
                      demais do pin atual, cópia da história × cópia
                      permanente) e mantém o marco da ficha com selo
                      tracejado. As 3 cartas Ed Comics sem local seguem sem
                      pin.
                    </p>
                    <p>
                      <strong className="text-[var(--text)]">Reauditoria completa das cartas 15/12/2026 (satélite × foto do local):</strong>{" "}
                      todas as 408 cartas com pin dentro do recorte foram lidas
                      visualmente — recorte de satélite centrado no pin ao lado da
                      foto do local — com uma segunda passada em zoom fino para
                      confirmar cada movimento proposto (a lista exata das 144 da
                      amostra anterior não pôde ser reconstruída, então o conjunto
                      inteiro foi refeito). Cruzando com a migração acima: onde
                      existe coordenada dos arquivos do jogo, ela prevalece — 13
                      casos em que a leitura visual discordava da coordenada foram
                      conferidos um a um no satélite e a coordenada do jogo estava
                      sobre o prédio da ficha em todos. Para as 77 cartas sem
                      coordenada de arquivo: 37 pins foram movidos para cima do
                      prédio/marco da foto (mediana de 118 m, máximo de 580 m) e 8
                      já estavam corretos — essas 45 ganham o selo &quot;Pin
                      verificado no marco&quot;. Seguem aproximadas, com a
                      referência exata na ficha: 18 cartas dentro do recorte cujo
                      prédio não foi identificável com segurança (13 de marco
                      genérico, 3 fora do enquadramento mesmo em recorte amplo, 2
                      de item pequeno ou subterrâneo), 13 cartas fora do recorte
                      (borda com seta) e as 3 Ed Comics #4–#6 sem local publicado.
                      Na varredura dos demais tipos sem coordenada, 4 pins foram
                      verificados e movidos para o marco (flamingo do Oceanarium e
                      3 tags No Flusher de Ocean Beach, que estavam na areia em vez
                      da calçada da esquina); os demais seguem aproximados e
                      listados para uma passada fina futura. As cópias alternativas
                      (sub-pins) não foram reauditadas nesta passada. Pin inventado
                      não entra: onde o prédio não dá para identificar, o selo de
                      aproximado fica.
                    </p>
                    <p>
                      <strong className="text-[var(--text)]">Auditoria dos segredos 15/12/2026 (casa da Mandy):</strong>{" "}
                      o pin do jardim da Mandy caía num estacionamento perto da
                      marina — os segredos não tinham passado pela migração de
                      coordenadas dos colecionáveis. Todos os 126 segredos foram
                      conferidos contra as fontes gratuitas (GTA6Help/GTAVIMap,
                      GTADB e o dataset fb) e o satélite: 118 com pin e 8 alertas
                      do capítulo 3, que seguem sem pin de propósito. Resultado:
                      84 pins principais movidos (mediana de ~460 m; o maior
                      destino coordenado foi os caps do Mario/Luigi, 1,9 km,
                      para a Lawton Paper Mill — fora dessa conta, a âncora de
                      zona da La Llorona mudou 3,1 km para a Killtelligence,
                      segue aproximada, e o pin principal do No Flushers foi
                      alinhado ao Frank's Waffles, 2,9 km, porque os lugares da
                      cadeia já mandavam no mapa;
                      a Mandy andou 519 m até a casa dela na Peach Palm Drive,
                      selo &quot;Pin verificado no marco&quot;) e 5 segredos que
                      não tinham pin ganharam um (Ecto-1/Halloween House, ritual
                      do pentagrama e The Gentrifier em Grassrivers; casa do San
                      Andreas e Arthur Morgan miniatura em Ambrosia — pins novos
                      no fim da região, sem renumerar nada). Os sub-pins das
                      cadeias (Missing Persons, Russo, Radio Sniper, atiradores,
                      Peewees, gato preto, Martha &amp; Lyle, torres, Millport,
                      farol, Shirley, Final Flush, OVNI, Skunk Ape, Karkinos e
                      os 3 códigos da ilha, que viraram sub-pins 15a/15b/15c)
                      foram reauditados junto. Hoje: 66 segredos com pin exato
                      (coordenadas do jogo), 46 verificados no marco e 6
                      aproximados, por motivo: Cool Dog e Family Savings são de
                      zona/qualquer ATM (sem ponto fixo); La Llorona e White Lady
                      são encontros aleatórios de estrada (o pin da Llorona marca
                      a Killtelligence como referência); Ambulance Chaser e o
                      túnel pintado não têm coordenada publicada que feche com o
                      marco — a referência da ficha é o guia. Nos sub-pins seguem
                      aproximados o pôster reserva do 24/7 e o corpo do Donald
                      Miller (Missing Persons), a câmara de Hamlet (Final Flush),
                      a torre divergente do ovo, a van de Belville, o cemitério
                      de animais e o bueiro de Millport.
                    </p>
                    <p>
                      <strong className="text-[var(--text)]">Migração final 15/12/2026 (auditoria nome + coordenada):</strong>{" "}
                      cruzando o nome de cada item com o segundo dataset gratuito
                      (fb) e o ponto dos arquivos do jogo (GTA6Help,{" "}
                      <em>game_files</em>), com conferência do marco no satélite,
                      fecharam as categorias que a migração por proximidade tinha
                      embaralhado: <strong className="text-[var(--text)]">pontes 202/202,
                      stunt jumps 130/130, knife flights 40/40 e base jumps 25/25</strong>{" "}
                      com pin exato — 187 pontes, 108 stunts, 34 knife e 21 base
                      estavam no ponto de outro item da mesma categoria (o stunt
                      do portão norte do VCIA, por exemplo, estava em Key Lento,
                      7,7 km fora; o da Ocean Beach Marina estava no ponto da
                      Mariner&apos;s Highway). Também fecharam:{" "}
                      <strong className="text-[var(--text)]">cartas 475/480 exatas</strong>{" "}
                      (34 aproximadas ganharam a coordenada publicada, inclusive
                      Jason no Delights e Junior Taufua prata no Overkeel
                      Boatyard; restam 2 verificadas no marco — cópias originais
                      do Starlet Motel — e as 3 Ed Comics sem local),{" "}
                      <strong className="text-[var(--text)]">WAiNK 108/108</strong>{" "}
                      (as 15 tags No Flusher foram reatribuídas pelo prédio/rua da
                      ficha: Fuji Kitchen, Jollies, Wash Haus, Bean Machine…),{" "}
                      <strong className="text-[var(--text)]">tattoo 17/17, meditações
                      18/18</strong> (sessões nos pontos nomeados: Smooth Sand,
                      Swamp, Worn Stone, Red Rocks, Water Wheel, Jutting Cliff,
                      Waterfall, Seaside, casa do Jason e Ascent), drones 40
                      exatos + 2 verificados e revistas 31 exatas + 3 verificadas.
                      As <strong className="text-[var(--text)]">40 caixas amarelas de
                      Kalaga</strong> tinham um bug de conversão (altura do recorte
                      dobrada): o y de todas foi recalculado da coordenada da
                      própria ficha. No catálogo,{" "}
                      <strong className="text-[var(--text)]">45 pins nomeados</strong>{" "}
                      foram para a coordenada do jogo conferindo o prédio no
                      satélite: 14 garagens, 11 lojas de armas, 7 operações, 5
                      academias, 3 strangers (Randy, Tyrone, Yasmani — o ponto de
                      contato é o ícone &quot;?&quot;), 2 vaults de Downtown, 2
                      armas únicas (Redneck W-22 no vagão de Moreau, Smuggler
                      Gorse 425 na ilha norte de Permit Keys) e o King Gator
                      Adventure Golf. Os pins de zona dos animais não mudaram —
                      são área de habitat, não ponto.
                    </p>
                    <p>
                      <strong className="text-[var(--text)]">Auditoria dos carros raros 15/12/2026 (Randy + Standouts):</strong>{" "}
                      os 305 itens da seção Carros raros foram conferidos um a um no
                      satélite contra o marco da ficha e os datasets gratuitos — e
                      não, não estavam todos certos: a conversão usada na geração
                      deslocava os pins aproximados em ~120 m (mediana), e os pins
                      de Kalaga tinham o mesmo bug de altura do recorte das caixas
                      amarelas. Resultado: <strong className="text-[var(--text)]">203 pins movidos</strong> (mediana
                      de 120 m; maior: Hauners Ridgway, 2,7 km — estava num
                      pântano de Grassrivers, o bunker é em Big Pine), 9 carros
                      que estavam sem pin ganharam um (Lagoon Schafter, Sunset
                      Sanchez, Donk Verus e Lacewing Maverick verificados no
                      marco; Royal Sanchez, Turbo Ruiner, Dogfight FCR,
                      Sandblasted Cliffhanger e Alpha Bison aproximados) e os 29
                      Standouts antigos ganharam selo de verdade (16 já estavam na
                      coordenada do jogo; o Bourbon Windsor andou 87 m até ela).
                      Hoje a seção tem <strong className="text-[var(--text)]">283 pins: 73 exatos</strong> (coordenadas
                      dos arquivos do jogo), <strong className="text-[var(--text)]">162 verificados no marco</strong> e{" "}
                      <strong className="text-[var(--text)]">48 aproximados</strong> — esses seguem tracejados porque o
                      marco não aparece no satélite (Waning Sands, Belville,
                      Dwindle Wood, Mount Hailes e Moreau ficam fora da cobertura),
                      porque as fontes divergem do lugar (Peppermint Stanier,
                      Caliente Picador, Status RSX, Battler Picador) ou porque o
                      ponto é variável (Henshaw Rhode é barco em movimento;
                      Cereza Manana é cena de crime). Na Lista do Randy: 9 exatos,
                      9 verificados e só o Jugular aproximado (garagem em Belville,
                      fora da cobertura — o ponto é o do pedido do Randy). Sem pin
                      seguem 22: os 3 disputados do Randy (Neon, Carbonizzare e
                      Cypher — nenhum ponto publicado fecha com a ficha) e 19
                      Standouts que são recompensa de missão/coleção ou sem fonte
                      que feche com o marco (Burning Cypher, Pink Sunset Baller e
                      Beer Buggy Bandito têm candidato no dataset, mas o marco não
                      bate com a ficha — pin inventado não entra). Spot-checks que
                      valem no jogo: o Jugular na garagem de Belville, o Burning
                      Cypher no container de Port Gellhorn e o Gold Rope Infernus
                      na casa da Reservoir St (o ponto comunitário cai num campo
                      523 m ao norte; mantivemos a casa da ficha).
                    </p>
                    <p>
                      <strong className="text-[var(--text)]">Resíduo honesto depois da migração final:</strong>{" "}
                      aproximados, sem coordenada publicada que feche com a ficha,
                      restam só os 15 decks do Bret, 11 relíquias Kenton e a
                      revista Outback Gas Junkie. Verificados no marco (ponto
                      sobre o prédio/marco da ficha, sem coordenada de arquivo
                      daquele lugar): 2 cartas do Starlet Motel, 5 flamingos —
                      os guias contam 125, a base de coordenadas tem 123 pontos,
                      e 3 pontos publicados (ruínas de navio ×2 e topo de ilha)
                      não casam com nenhuma ficha, então não viraram pin de
                      ninguém —, as revistas Orca e Remote Strike sobre o
                      Chicky&apos;s Tiki Bar e a Off the Hook sobre o expositor
                      do 247 de Key Lento (as cópias dela nos arquivos do jogo
                      ficam na casa do Jason e em Surfside Drive), e as provas
                      de drone Adler Creek e Macalister Gold Mine (a base só
                      publica a van do Top Fun de Moreau). Divergência vira selo
                      e nota na ficha, nunca pin forçado.
                    </p>
                  </div>
                </HomeAccordion>

                <HomeAccordion
                  title="Atualizações do detonado"
                  sub="Histórico do que mudou, com data"
                >
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--dim)]">
                                <li><strong className="text-[var(--text)]">16/12/2026 — Correção: o ponto principal da pantera é North Kelly:</strong> a ficha da Pantera-negra-de-Leonida (Animais) e a do deck 5 estavam erradas na ordem — o Local 1 agora é a <strong className="text-[var(--text)]">mata de North Kelly (zona roxa)</strong>, a leste de Port Gellhorn e ao sul do rio, na borda norte da zona junto à bifurcação da trilha de terra: é onde o achado documentado no jogo e a confirmação em jogo aconteceram. O pin antigo de Kelly caía na mata do Monumento, fora da zona documentada, e foi movido para a mata da zona (conferido no satélite, sobre as árvores). O den do Big Pine Creek e a ilha NW do Paradise RV Park continuam como alternativas (Locais 2 e 3, marcar um basta), com o aviso honesto de que são citados por guias e os achados não foram lá. Horário atualizado nas fichas: diurna pelo compêndio, achado documentado às 8h, relatos de dia (~11h e ~15h) e à noite ⚠️. Resíduo: os 3 pins seguem aproximados — variante rara que vaga, sem coordenada de spawn; a conferência final é o rosnado/rastro no Focus, no jogo. Checklist preservado: cada lugar manteve a chave de progresso antiga, então nenhum check salvo remapou.</li>
                                <li><strong className="text-[var(--text)]">16/12/2026 — Pantera-negra: 3 pontos conferidos no satélite (o pin antigo caía numa rua):</strong> a ficha da <strong className="text-[var(--text)]">Pantera-negra-de-Leonida</strong> (Animais) ganhou 3 sub-pins alternativos — marcar um basta. <strong className="text-[var(--text)]">Local 1:</strong> o den (toca) no bloco de pinheiros ao sul do Big Pine Creek, ~290 m a oeste do creek, com a rota desde a Richardson Hunting Supplies (Focus para rastro/rosnado, SM-69 de longe). <strong className="text-[var(--text)]">Local 2:</strong> a mata da ilha a noroeste do <strong className="text-[var(--text)]">Paradise RV Park</strong> — o pin antigo (42/55) caía sobre a estrada ao sul do parque e saiu; o nome do parque é Paradise RV Park (Sunrise é outro parque, e a divergência saiu das fichas). <strong className="text-[var(--text)]">Local 3:</strong> a mata do Monumento de Kelly, ~170 m a sudeste do Monumento, ao norte da rua — o ponto de Kelly que faltava tentar. A ficha do deck 5 ganhou os mesmos 3 pontos. Horário nas fichas: diurna pelo compêndio, com relatos de encontro de dia (~11h e ~15h) e também à noite ⚠️ — tenta de dia primeiro e volta no entardecer/noite se não aparecer; a abordagem de stalk (Focus ligado, rosnado como sinal, tiro antes do bote) vale a qualquer hora no den e nas matas dos três pontos. Os 3 pins são aproximados por referência (distância/marco das fontes), não coordenada de arquivo do animal — a conferência final é o rosnado/rastro no den, no jogo. Checklist preservado: quem já tinha o estudo marcado mantém o feito (a migração herda o estado do item).</li>
                                <li><strong className="text-[var(--text)]">16/12/2026 — Deck 5: fechar sem perder a carga:</strong> as fichas do deck 5 e da pantera ganharam o protocolo de fechamento: salvar manualmente com as carcaças na caçamba antes de caçar animal agressivo ou com heat ativo (morrer ou ser preso pode apreender o veículo ⚠️), limpar a estrela vermelha saindo da zona e mexendo em arma/roupa/veículo, conferir a condição pelo cifrão no ícone BV do Bret no mapa, entregar encostando no Hunter Drop Off da Killtelligence (carregar uma carcaça entrega tudo) e confirmar em Progresso &gt; Contatos &gt; Bret Vogel — próximo deck por texto só com o Jason sozinho, com save + reload se não chegar. A pantera ganhou a foto em detalhe: prompt Take Photo for Bret junto à carcaça, pagamento via BuckMe e prompt cinza por 10–15 min ⚠️. Pins, selos e checklist intactos.</li>
                                <li><strong className="text-[var(--text)]">16/12/2026 — Deck 5: o que conta é a entrega, não só a morte:</strong> as fichas do deck 5 e dos três animais pretos ganharam a mecânica conferida: o Bret só marca o deck com carcaça Pristine ou Good entregue (coiote e raposa na caçamba da picape até a Killtelligence Provisions; pantera por foto quando o jogo pedir) — Pristine pede arma certa + 1 tiro num ponto vermelho do Focus, e tiro extra rebaixa. Entraram também horário (diurnos; pantera com relatos à noite ⚠️), temperamento de cada um (coiote e pantera agressivos, raposa tímida — Mediator com scope de longe), o aviso de chuva forte e a abordagem da pantera (margem, ponte, mata a pé). Pins, selos e checklist intactos.</li>
                                <li><strong className="text-[var(--text)]">16/12/2026 — Deck 5 do Bret destravado (os 3 animais pretos):</strong> a ficha do <strong className="text-[var(--text)]">Deck 5 — Pelugem Preta e Glândulas de Predador</strong> (Colecionáveis &gt; Cartões do Bret) ganhou os pontos específicos de cada animal, porque os três são <strong className="text-[var(--text)]">variantes raras que vagam</strong> — não é spawn fixo. <strong className="text-[var(--text)]">Coiote-do-norte preto</strong> e <strong className="text-[var(--text)]">Raposa-preta</strong> ficam nos campos abertos: áreas úmidas e ilha ao norte de Watson Bay, perto da Mill Station Radar Base (pin do deck refinado pra essa zona, selo aproximado), com pontos alternativos na ficha (oeste do Scarlet Hotel junto ao North Gellhorn Overpass; colina a leste da delegacia de Port Gellhorn, norte de Waning Sands, Little Hardin Island e Gloriana Key) — carcaça perfeita com a Hawk &amp; Little Mediator. A <strong className="text-[var(--text)]">Pantera-negra-de-Leonida</strong> fica na mata fechada: ilha de pântano a noroeste do Sunrise RV Park e norte de Kelly — ela ataca, atira de longe com a Shrewsbury SM-69. As fichas dos três em Animais ganharam os mesmos pontos e os pins de zona do coiote e da raposa saíram do Mount Kalaga pra zona de Watson Bay. Recompensa do deck: ~US$ 7.250. Checklist intacto.</li>
                                <li><strong className="text-[var(--text)]">16/12/2026 — Build anfíbia na Caracara:</strong> sim, dá pra tunar a sua <strong className="text-[var(--text)]">Smuggler Caracara</strong> pra entrar na água — ficha dela ganhou a build: <strong className="text-[var(--text)]">Wasteland Off-Road</strong> (norte de Port Gellhorn) &gt; Bodywork &gt; <strong className="text-[var(--text)]">Snorkel</strong> (motor ligado enquanto a ponta do snorkel estiver acima da superfície; travessias curtas — o personagem pode se afogar mesmo com o motor ligado ⚠️) e Bodywork &gt; Towing &gt; <strong className="text-[var(--text)]">Winch US$ 1.795</strong> pra arrancar ATM. A ficha da Sandking XT ganhou o mesmo alerta: mergulho fundo pode danificar o motor mesmo com snorkel ⚠️.</li>
                                <li><strong className="text-[var(--text)]">16/12/2026 — Correção: as picapes &quot;indestrutíveis&quot; não são Standouts:</strong> você tinha razão — nasceu a camada <strong className="text-[var(--text)]">Carros raros &gt; Veículos especiais</strong> para spawns kitados de modelo base. Entrou a <strong className="text-[var(--text)]">Karin Contender da garagem de porta vermelha</strong> na estação de tratamento de água de Gloriana Key (pin verificado sobre o galpão a oeste dos tanques redondos, foto dela dentro da garagem): Key Cloner + alarme, tracker padrão na filmada (varia ⚠️), registrar <strong className="text-[var(--text)]">US$ 29.150</strong>, vel. 4.5 / acel. 5.5 / off-road 6.7, variante com snorkel nem sempre aparece (salvar e recarregar troca) e spawns alternativos na ficha (Sunrise RV Park, casa do Jason cap. 1, Griffin Shooting Range em Balsero, Thrillbilly Mud Club em Frogswater e outros). E a picape teal da casa sobre palafitas saiu dos Standouts para a mesma camada, identificada como <strong className="text-[var(--text)]">Vapid Sandking XT kitada</strong> (sem chave, com alarme, registro US$ 21.000, guincho US$ 1.795–1.995 ⚠️) — mesmo id e mesmo pin, o link já enviado continua válido. Checklist intacto.</li>
                                <li><strong className="text-[var(--text)]">16/12/2026 — Picape com snorkel da casa sobre palafitas:</strong> entrou em Carros raros &gt; Standouts (grupo Fora dos conjuntos ⚠️) a picape verde-azulada dos vídeos &quot;anda até debaixo d&apos;água&quot;, sob o deck da casa sobre palafitas no oeste de Port Gellhorn (Ignatius Rd × Gellhorn Ave) — pule a cerca pelo barco, leve o Key Cloner (fontes divergem se está trancada), tracker padrão registra no Pay &apos;n&apos; Spray e o guincho da Wasteland Off-Road (US$ 1.995) arranca ATM. ⚠️ Sem nome de Standout publicado: o dataset comunitário registra um Vapid Sandking XT no ponto e os vídeos chamam de Sandking XL — confirma no WAiNK. Pin aproximado sobre a casa conferida no satélite, com foto da casa e da picape. Checklist e demais pins intactos.</li>
<li><strong className="text-[var(--text)]">15/12/2026 — Auditoria dos pins de carros raros:</strong> você perguntou se os pins estavam certos — conferimos os <strong className="text-[var(--text)]">305</strong> (Lista do Randy + Standouts) um a um no satélite e <strong className="text-[var(--text)]">203 estavam deslocados</strong> (mediana de 120 m; a conversão da geração errava sistematicamente, e Kalaga tinha o bug de altura do recorte). Agora são <strong className="text-[var(--text)]">73 pins exatos, 162 verificados no marco e 48 aproximados</strong> com motivo registrado, 9 carros ganharam pin novo e 22 seguem sem pin (recompensa ou sem fonte que feche — detalhe em &quot;Precisão dos pins&quot;). O selo da ficha também foi corrigido: carro com pin exato não aparece mais como &quot;Pin aproximado&quot;. Checklist, ids e fotos preservados.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Foto dos carros + auditoria geral de fotos:</strong> a seção Carros raros ganhou foto em tudo: <strong className="text-[var(--text)]">Lista do Randy 22/22</strong> (antes 0), <strong className="text-[var(--text)]">Standouts 283/283 fichas</strong> (281 dos conjuntos + 2 fora dos conjuntos; antes 29 — foto própria de cada Standout; a única exceção é o Lacewing Maverick, sem foto publicada, que mostra o modelo base Buckingham Maverick com o rótulo dizendo isso, sem fingir que é o Standout) e <strong className="text-[var(--text)]">álbum WAiNK 268/277</strong> (antes 0; ficam sem foto os 8 slots de modelo sem nome publicado e o Taxi, que nenhuma fonte publica). A mesma auditoria varreu todas as camadas atrás de foto publicada faltando, com casamento por nome/local exatos e conferência visual de cada imagem: <strong className="text-[var(--text)]">animais 202→213/255, troféus 0→27/55</strong> (ícone oficial de cada troféu com arte publicada), <strong className="text-[var(--text)]">styles 19→44/79, revistas de tatuagem 6→16/17, revistas 3→15/35</strong> (rótulo “Um dos locais da revista”, porque a fonte mostra uma cópia do título), <strong className="text-[var(--text)]">flamingos 105→120/125, Strangers 11→15/25, vaults 6→7/8, operações 29→30/40, stunt jumps 127→129/130</strong>, Kraken subaquático e o bônus Making Gainz com a foto da Ajax Gym. Foto errada continua pior que nenhuma: duas revistas cuja fonte reusava o mesmo screenshot de lojas diferentes e uma tatuagem cuja foto mostrava um interior em vez do contêiner na praia foram descartadas na conferência. Lacunas honestas que seguem sem foto por falta de fonte confiável: 3 cartas Ed Comics sem local, 5 flamingos, 20 revistas, 18 garagens/safehouses, 10 operações, 2 bancos, 1 vault, 4 pontes, 2 knife flights, 3 drones de Moreau, 11 meditações, Kenton/decks/subaquáticas/caixas amarelas sem foto por item, lojas de armas, corridas, trials, tiro, pesca, challenges e cheats (capa de ícone do tipo cobre). Checklist, pins, foco e spoilers intactos.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Seção Carros raros:</strong> nova seção (menu Mais &gt; Economia) com a <strong className="text-[var(--text)]">Lista do Randy</strong> completa — 19 entregáveis confirmados com onde achar, spawn, valor-base + bônus de condição (US$ 5.000/7.500/10.000) e a regra registrar × entregar, mais os 3 disputados riscados no quadro (Neon, Carbonizzare, Cypher) marcados ⚠️ sem valor inventado; os <strong className="text-[var(--text)]">281 Standouts</strong> em 25 conjuntos com local, registro/venda quando publicados (⚠️ onde falta), Ultimate Edition e GTA+ sinalizados; e o <strong className="text-[var(--text)]">álbum WAiNK dos 277 modelos base</strong> por categoria, com a meta de 200 scans do 100% e os 8 slots sem nome publicado ⚠️. Pins no mapa: coordenada dos arquivos do jogo = selo exato, coordenada convertida do mapa comunitário = selo tracejado de aproximado com a referência na ficha; recompensa sem spawn fica sem pin. Os Standouts saíram da aba Garagem para cá com os mesmos ids — checks e fotos preservados — e a camada Tudo do mapa ganhou o grupo Carros raros. A recompensa final do Randy (Delivery Day) fica atrás do spoiler do capítulo 4.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Ícone próprio por tipo e foto ao clicar:</strong> cada tipo de coisa ganhou um <strong className="text-[var(--text)]">ícone próprio desenhado para o detonado</strong> — carta, flamingo, revista, revista de tatuagem, salto, voo sob ponte, knife flight, base jump, drone, meditação, tesouro do Kenton, WAiNK, cartão do Bret, descoberta subaquática, caixa amarela, segredo, operação, banco, cofre, receptador, arma única, loja de armas, animal, corrida, atividade, stranger, garagem, Standout, bônus e missão. O mesmo ícone aparece no <strong className="text-[var(--text)]">selo do pin</strong> ao aproximar o zoom (com o número pequeno ao lado), no grupo homogêneo, nos chips de filtro e legenda, na lista, na busca e no cabeçalho da ficha. Clicar num pin ou item abre o painel já no meio, com a <strong className="text-[var(--text)]">foto em destaque no topo</strong> (toque amplia), nome e ações — sem precisar expandir; item sem foto publicada mostra o ícone grande do tipo como capa, e a miniatura da lista usa o ícone quando não há foto. Cores por grupo, selos de precisão, foco um-a-um, zoom/camada ao voltar, spoilers e checklist intactos.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Migração final de pins: pontes, stunts, knife e base fechados:</strong> a auditoria nome + coordenada achou o estrago da migração por proximidade: nas categorias sem nome no ponto, os pins estavam <strong className="text-[var(--text)]">trocados entre si</strong> — 187 pontes, 108 stunt jumps, 34 knife flights e 21 base jumps estavam no ponto de outro item. Agora <strong className="text-[var(--text)]">pontes 202/202, stunts 130/130, knife 40/40 e base 25/25</strong> têm pin exato dos arquivos do jogo, conferido no satélite (o stunt do portão do VCIA saiu de Key Lento para Vice City; o The Hog House ganhou o ponto publicado e a ficha parou de dizer que ninguém tinha publicado). Junto: <strong className="text-[var(--text)]">34 cartas</strong> aproximadas viraram exatas (475/480; só restam as cópias do Starlet verificadas e as 3 Ed Comics sem local), as <strong className="text-[var(--text)]">15 tags No Flusher</strong> foram reatribuídas pelo prédio da ficha (WAiNK 108/108), <strong className="text-[var(--text)]">tattoo 17/17 e meditações 18/18</strong> fecharam, as <strong className="text-[var(--text)]">40 caixas amarelas de Kalaga</strong> tiveram o bug de conversão do y corrigido, revistas Orca/Remote Strike foram para cima do Chicky&apos;s Tiki Bar e a Off the Hook para o expositor do 247 (selo verificado — sem coordenada de arquivo nesses lugares), e <strong className="text-[var(--text)]">45 pins do catálogo</strong> (garagens, lojas de armas, operações, academias, vaults de Downtown, strangers Randy/Tyrone/Yasmani e as armas únicas Redneck W-22 e Smuggler Gorse 425) foram para a coordenada do jogo. Flamingos: 120 exatos + 5 verificados — os guias contam 125 e a base tem 123 pontos, divergência registrada nas fichas. Restam aproximados só decks do Bret, 11 relíquias Kenton e a revista Outback. Detalhes em &quot;Precisão dos pins&quot;. Checklist, ids, checks por lugar, spoilers e fotos preservados.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Gun Nut House são quatro casas:</strong> o segredo <strong className="text-[var(--text)]">Gun Nut House</strong> (Key Lento, pin 12) tratava o rifle como se ficasse numa casa só no sul da ilha — na verdade a <strong className="text-[var(--text)]">Gun Nut SMS-01</strong> pode estar em <strong className="text-[var(--text)]">quatro casas Gun Nut</strong> com a mesma maleta preta no balcão da cozinha: a casa de palafita creme da costa sudeste de Key Lento (sudeste do Wonder Whale, carport embaixo, parabólica na parede, placa Beware of the Dog), a casa de Gambit Bay logo ao sul do Rusty Anchor, a casa da rua em loop no nordeste de Watson Bay e a casa no oeste de Ambrosia, perto da Spaceship House (entrada pela porta lateral). Agora são <strong className="text-[var(--text)]">sub-pins 12a a 12d</strong>, cada um sobre o telhado da casa no satélite com selo &quot;Pin verificado no marco&quot; — e os mesmos lugares na arma única, na aba Armas. O rifle só aparece com o dono armado em casa: a ficha explica conferir com o Focus na porta (vermelha = dono fora, maleta vazia) antes de arrombar, o loot extra da casa sudeste (cofre, colete, espingarda, LMG 6 no quarto, H-AT na banheira) e que dá pra pegar desde o capítulo 1. Marcar a casa onde pegou fecha o item — as outras não viram pendência, e quem já tinha marcado mantém o check.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Pins de 39 cartas corrigidos com as coordenadas do jogo:</strong> a conferência por foto tinha posto vários pins no prédio errado — a <strong className="text-[var(--text)]">Brianna Blue</strong>, por exemplo, estava num complexo industrial a ~360 m da ilha certa em Pelican Valley (o galpão da caçada do Mr. Mangrove). Agora <strong className="text-[var(--text)]">39 cartas têm pin exato</strong> dos arquivos do jogo, conferido no satélite. A <strong className="text-[var(--text)]">Chastity</strong> separou os dois lugares possíveis — fora do Lusting Sensations, em East Salton, e o galpão de robôs no Decor District, que só abre à noite — e as segundas cópias da <strong className="text-[var(--text)]">Vicki</strong> (Southside) e do <strong className="text-[var(--text)]">Bryson Powers</strong> (Ocean Beach) foram ajustadas para o ponto exato. Checklist preservado.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Casa da Mandy corrigida e auditoria de todos os segredos:</strong> o pin do <strong className="text-[var(--text)]">jardim da Mandy</strong> (Key Lento, pin 9) caía num estacionamento perto da marina — agora cai na casa dela, na Peach Palm Drive, com selo &quot;Pin verificado no marco&quot;. Como os segredos não tinham passado pela migração de coordenadas, os <strong className="text-[var(--text)]">126 segredos foram auditados</strong> contra as fontes gratuitas e o satélite: <strong className="text-[var(--text)]">84 pins movidos</strong> (mediana de ~460 m; maior destino coordenado: caps do Mario/Luigi, 1,9 km — a âncora de zona da La Llorona mudou 3,1 km e segue aproximada), 5 ganharam pin novo (Ecto-1, ritual do pentagrama, The Gentrifier, casa do San Andreas e Arthur Morgan miniatura) e os sub-pins das cadeias foram reauditados junto — inclusive os 3 códigos da ilha, que viraram sub-pins com check próprio. Cada segredo agora mostra o selo de precisão na ficha: 66 pin exato (coordenadas do jogo), 46 verificado no marco e 6 aproximado (zona, encontro aleatório ou sem coordenada publicada — motivos em &quot;Precisão dos pins&quot;). Checklist e checks por lugar preservados.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Navegação do mapa otimizada:</strong> o mapa virou a superfície principal da aba (mais alto, filtros compactos acima dele). <strong className="text-[var(--text)]">Tudo / Só o que falta / Só o que já fiz</strong> fica sempre visível logo acima do mapa — no Mapa, em Colecionáveis e nos catálogos — sem rolar até a lista. No Tudo, cada grupo ganhou o botão <strong className="text-[var(--text)]">Só</strong>: isola aquele tipo num toque (e "Todos" volta). O painel do foco virou bottom sheet de três estados (recolhido / meio / expandido, arrastando a alça), com <strong className="text-[var(--text)]">Copiar link</strong>: o link abre direto no pin (<strong className="text-[var(--text)]">#item=…</strong>) e o endereço acompanha o item em foco. Primeira visita ao Mapa ganha um tour curto de 4 passos, dispensável e sem repetir. Por baixo: clusters e separação de selos por grade espacial e selos movidos por transform (GPU), para o pan/zoom seguir liso com centenas de pins. Foco, satélite, selos de precisão, "Ver todos os segredos/pins" mantendo zoom/centro/camada, spoilers e progresso intactos.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Sair do foco volta para todos os pins da camada:</strong> clicou num pin de segredo e entrou no foco? O botão grande no canto do mapa, <strong className="text-[var(--text)]">Ver todos os segredos</strong> (no Tudo, <strong className="text-[var(--text)]">Ver todos os pins</strong>), sai do foco e mostra de novo todos os pins da camada atual na região — só segredos em Segredos, sem trocar de camada e sem cair na lista. O zoom e o centro ficam exatamente como estavam no foco — só os pins da camada voltam a aparecer ao redor, mesmo no zoom fundo; o voltar do navegador faz o mesmo caminho. Vale em todas as camadas com foco: Colecionáveis e os catálogos com mapa (Operações, Armas, Animais, Atividades etc.) saem do foco pelo botão ou pelo voltar mantendo zoom/centro e redesenhando os pins da camada/tipo.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Caixas amarelas: conteúdo aleatório, camada nova e correções:</strong> triangulação com fontes gratuitas mostrou que caixa amarela (caixa telefônica amarela) tem <strong className="text-[var(--text)]">conteúdo aleatório por visita</strong> — carta, dinheiro ou joia — e relato de carta numa caixa não é garantia. O <strong className="text-[var(--text)]">Axel Hughes</strong> da torre Badger saiu dessa caixa (outros jogadores tiraram Tyson Brooks, Asher Rodriguez, Jacob Schneeman e dinheiro da mesma): o Local 2 virou &quot;Caixa telefônica amarela — topo da torre Badger (conteúdo aleatório)&quot;, mantendo pin, grupo alternativo e o check de quem já marcou; o spawn garantido continua o trailer de West Ambrosia. Os lugares alternativos que citam caixa (J.D. Wild em Grayson, Juan Carlos Garcia, Garth Buxton, D&apos;Angelou Miles, Dimitri Petrov na torre, Kalvyn em Crosstown) ganharam selo &quot;Caixa amarela — conteúdo aleatório (relato)&quot;, com o spawn garantido na coordenada dos arquivos do jogo. A <strong className="text-[var(--text)]">Amber</strong> foi corrigida: os dois lugares dos guias são caixas, e a coordenada do jogo (-1858, 1566) cai perto de Balsero, Vice City — novo Local 1 exato, checks antigos de Draper/Ocean Beach preservados. Nova camada <strong className="text-[var(--text)]">Caixas amarelas</strong> em Colecionáveis: 240 caixas mapeadas (dataset aberto GTA6Help/openmap, CC BY 4.0), pin, foco, check &quot;aberta&quot; e ficha com relatos rotulados como relato (só 11 das 240 têm relato de carta); as contagens das fontes divergem (240/257/378/585), então é cobertura mapeada, sem meta de 100%. &quot;Como funciona&quot; das Cartas explica spawn fixo × caixa aleatória, duplicada vendável e o farm do Fleeca de Peacock Bay (caixa da sala de depósito respawna todo dia, testado pela GameRant; dormir custa massa muscular, patch pode fechar) — a nota também entrou na ficha do banco. Checklist, ids, spoilers e selos de precisão preservados; as cópias fixas do Starlet (Vicki, Bryson, Victor) não mudaram.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Voltar do Tudo para Segredos sem reiniciar:</strong> o seletor Segredos|Tudo agora fica visível também durante o foco — dentro do painel de foco (recolhido e expandido, botões &quot;Só Segredos&quot; e &quot;Tudo · todos os pins&quot;) e fixo no topo da aba Mapa ao rolar. Trocar para Segredos a partir do Tudo mantém região, centro e zoom: se o item focado é um segredo, o foco permanece nele; se não é, sai do foco direto para o mapa só de segredos no mesmo enquadramento (não para a lista, e sem restaurar a vista antiga). O caminho inverso também mantém o enquadramento, e &quot;Voltar à lista&quot; continua levando à lista da camada atual, com o seletor visível no topo.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Axel Hughes tem cópia no topo da torre:</strong> conferido no jogo — a carta <strong className="text-[var(--text)]">Axel Hughes</strong> também fica no <strong className="text-[var(--text)]">topo da torre Badger R&amp;D, em Key Lento</strong>, uma cópia alternativa que os arquivos do jogo não registram (eles só têm a do trailer em West Ambrosia, que continua como pin principal exato). O Axel ganhou sub-pin de cópia alternativa na torre, com selo &quot;Pin verificado no marco&quot; (sem coordenada de arquivo) — marcar qualquer cópia fecha o item, e quem já tinha a carta marcada mantém o check. De quebra, a divergência do <strong className="text-[var(--text)]">Danny McLean</strong> ficou registrada: guias antigos o situavam no topo da torre, mas os arquivos do jogo colocam a carta em Watson Bay, Grassrivers (pin exato, onde já estava) — sem confirmação de cópia do Danny na torre, nada de pin inventado; a ficha do topo da torre foi corrigida (Thelma + Axel Hughes).</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — &quot;Todos&quot; não sai mais do mapa:</strong> alternar Segredos|Tudo (seletor ou botão &quot;Todos&quot; sobre o mapa) agora acontece no lugar — mesma região, centro e zoom, e o item/lugar em foco atravessa a troca: no Tudo o pin focado continua centrado com todos os pins da região ao redor, e voltar para Segredos restaura a camada no mesmo enquadramento. Nas outras camadas, &quot;Todos&quot; sai do foco mostrando todos os pins sem rolar para a lista (&quot;Voltar à lista&quot; do painel continua levando à linha do item).</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — As 12 subestações LPL ganharam pin:</strong> a cadeia do Portal 2002 agora tem 14 lugares com check próprio: torre Badger → <strong className="text-[var(--text)]">12 subestações LPL</strong> na ordem da frase LIFEISPASSINGMEBY (cada ficha diz a letra do interruptor — 01 L, 02 iF, 03 Ei, 04 S, 05 P, 06 A, 07 Ss, 08 iN, 09 G, 10 Me, 11 B, 12 Y — com selo &quot;Pin exato (coordenadas do jogo)&quot;, conferidas no satélite sobre a estrutura elétrica) → Reator 2, que também foi ajustado para a coordenada do jogo (~86 m). A navegação &quot;Local X de 14&quot; cruza regiões sozinha (Vice City, Key Lento, Port Gellhorn e Grassrivers). Quem já tinha torre/Reator marcados mantém os checks — as subestações entram pendentes, sem remapar nada.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Foco multi-lugar e lugares repetidos corrigidos:</strong> navegar entre os lugares de um item (Peewees 1–5, Presidente Russo 1–4, Kyle, Farol St. Lucia, Portal) agora centra cada pin na área visível do mapa, descontando o painel, inclusive trocando de região. Vários lugares estavam a quilômetros do ponto real e foram movidos para a coordenada dos arquivos do jogo: outdoors Peewees de Mariana (~2,4 km), Leonard (agora ao sul de Millport, em Kalaga) e Lummox; memorial Friends of Freedom e bunker de Big Pine do Russo; e o bunker de Sharktooth Island, que estava em Key Lento e fica a nordeste de Millport. A <strong className="text-[var(--text)]">McKittrick Farm</strong> aparecia em duas regiões e duas posições diferentes (ambas erradas): agora é um lugar só — Frogswater, oeste de Ambrosia — em todos os itens que a citam (segredo, bônus e stranger do Kyle), e a oficina Farm Fix deixou de ser atribuída à fazenda. O farol St. Lucia (deck, casa do faroleiro e naufrágio) usa as coordenadas do jogo na região de Kalaga, igual ao WAiNK do farol. Lugar fora do recorte da região (farol, Sharktooth, resgate/van em Belville) ganhou cobertura própria de mapa e satélite além da borda (nordeste de Kalaga e norte de Vice City, tiles GTADB na mesma projeção): o foco centra o pin na posição real, com a ilha/cidade ao redor, em vez de selo prensado na borda a quilômetros do lugar. Carta Axel Hughes conferida: o pin está exato (coordenada do jogo, conversão de Ambrosia sem desvio — 24 pins exatos da região casados a ≤0,1 m); no modo Mapa o lote parece vazio porque o mapa do jogo não desenha o trailer/ringue — no Satélite eles aparecem, e a ficha avisa. Checklist, ids e spoilers intactos.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Reauditoria completa dos pins das cartas:</strong> as 408 cartas com pin no recorte foram conferidas visualmente no satélite contra a foto do local, com verificação em zoom fino de cada movimento. Onde há coordenada dos arquivos do jogo ela prevalece (13 divergências conferidas uma a uma — a coordenada estava certa em todas, inclusive a Perla no pátio ferroviário). Nas cartas sem coordenada de arquivo: 37 pins movidos para cima do prédio da foto (mediana de 118 m, máximo de 580 m) e 8 confirmados — selo novo &quot;Pin verificado no marco&quot;. Restam aproximadas 18 cartas de prédio não identificável com segurança, 13 fora do recorte e as 3 Ed Comics sem local. Detalhes em &quot;Precisão dos pins&quot;. Checklist, ids e spoilers intactos.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Renderização do mapa corrigida:</strong> no foco do Portal (Local 2, Reator 2), o pin caía no canto inferior direito, cortado pelo painel, com o lado direito da tela em azul sólido — o pin fica em x=99% do recorte de Grassrivers e o limite de pan impedia centralizar pin de borda. Agora o foco centra o ponto exato na área visível do mapa, descontando a altura do painel (recolhido ou expandido) e a coluna de controles, em qualquer zoom; além da borda do recorte da região o mapa continua com os recortes vizinhos (base, fatias e satélite posicionados pelas coordenadas do jogo), sem faixa vazia; trocar de lugar em item multi-lugar cruzando regiões (torre em Key Lento ↔ Reator 2 em Grassrivers) mantém o zoom em metros e recentraliza; e os nomes de lugares encolhem no zoom afastado e nunca renderizam cortados pela borda. Nenhum pin mudou de lugar; checklist, rota e spoilers intactos.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Pins migrados para coordenadas dos arquivos do jogo:</strong> com o dataset aberto GTA6Help (CC BY 4.0, dados GTAVIMap/GTADB), <strong className="text-[var(--text)]">1.047 colecionáveis e 53 itens do catálogo</strong> passaram a usar a coordenada exata do jogo (cartas por conjunto+nome+variante, flamingos/pontes/stunts por proximidade conferida, WAiNK/drones/subaquáticas por nome) — a Perla, por exemplo, estava ~735 m ao sul do prédio de controle do pátio ferroviário. Quem não casou com segurança mantém selo de aproximado e a referência da ficha; detalhes em &quot;Precisão dos pins&quot;. Créditos da base no rodapé.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Missing Persons refeita e âncoras de Port Gellhorn corrigidas:</strong> o pin do armazém continuava errado no jogo porque a âncora estava errada — a loja do Moses (Watkins Auto Parts) fica na Cavalry St, bem mais ao sul do que o mapa marcava, e o armazém coberto de hera fica ao lado da Burnout Scooters, em frente a ela (o pin antigo caía no ferro-velho atrás do Pay &apos;n&apos; Spray). A cadeia agora tem <strong className="text-[var(--text)]">7 lugares</strong>: pôsteres no Starlet Motel (ou reserva no 24/7 ao sul do Delights), sala de troféus do armazém, os <strong className="text-[var(--text)]">3 corpos</strong> (Susanne no carro rosa PRTYGRL do ferro-velho, Patrick sob o assoalho do trailer ao norte da torre de água, Donald no carro submerso do laguinho em U a oeste da cidade — selo tracejado onde a fonte dá o marco, não o ponto exato) e a volta ao galpão, sem contar o desfecho. Cada local tem instrução e check próprio. Na mesma passada, as âncoras publicadas de Starlet Motel, Delights e Watkins Auto Parts foram aplicadas a tudo que nomeia esses lugares (cartas e revista do Starlet, cartas do Delights, entregas/registro do Moses, show da Vicki, folheto do Kyle, safehouse e strangers) — vários pins estavam a mais de 1 km do prédio. Checklist e contadores intactos.</li>
                <li><strong className="text-[var(--text)]">15/12/2026 — Pins com múltiplos lugares:</strong> item que acontece em mais de um lugar não tem mais um pin só com o resto escondido no texto. <strong className="text-[var(--text)]">65 itens ganharam sub-pins, 161 lugares no total</strong>, em todas as camadas e no Tudo: selo com número e letra (4a, 4b, 4c), cada lugar com nome e o que fazer ali. Missing Persons (pin 4 de Port Gellhorn) virou 4a pôster no Starlet Motel, 4b pôster reserva no 24/7 ao sul do Delights e 4c armazém perto do Moses (a reunião final é lá mesmo); cofres dos Kolts 5a/5b/5c; Portal com torre Badger + Reator 2 (as 12 subestações LPL seguem sem pin individual — os guias ainda não publicaram os locais, e pin inventado não entra); 4 pôsteres do Radio Sniper, cadeia do Russo/Project Rumba em 4 lugares, 4 outdoors Peewees + resgate em Belville, Karkinos, Shirley, OVNI, atiradores, gato preto, Kyle, Martha &amp; Lyle, torres de vigia, Millport e farol St. Lucia (esses quatro últimos ganharam pin novo no fim da região, sem renumerar nada). Cartas e revistas com cópia alternativa/da história entraram no mesmo mecanismo — como são cópias do mesmo colecionável, marcar qualquer uma fecha o item (idem pôster inicial/reserva do Missing Persons e folheto do Skunk Ape). <strong className="text-[var(--text)]">O check agora é por lugar:</strong> marcar o cofre da La Cascara não marca os outros dois; a lista mostra &quot;3 locais&quot; ou &quot;1 de 3 lugares&quot;, a ficha lista os lugares em ordem com checkbox próprio e tocável para focar, o foco navega &quot;Local 1 de 3&quot; mantendo o zoom com os outros sub-pins esmaecidos, &quot;Feito — próximo pendente&quot; marca o lugar atual e vai ao próximo lugar pendente do item (depois, à rota, que mira o sub-pin pendente mais perto). O item só conta como concluído nos contadores e no 100% com todos os lugares obrigatórios marcados (cópia alternativa basta uma) — denominadores intactos — e quem já tinha um item multi-lugar marcado como feito mantém todos os lugares marcados. Lugar cuja fonte só dá bairro/referência mantém selo tracejado de aproximado com a referência exata na ficha. Tags No Flusher, murais 1010, relíquias Kenton e meditações continuam itens próprios nas camadas deles, agora linkados das fichas. E nenhuma marcação é irreversível: todo check alterna nos dois sentidos, o foco de item/lugar feito mostra botão &quot;Desmarcar&quot;, e depois de &quot;Feito — próximo pendente&quot; aparece &quot;Desfazer&quot; por alguns segundos, que reverte a marcação e volta o foco ao item/lugar anterior. Spoilers, satélite e nomes de lugares intactos. <strong className="text-[var(--text)]">Auditoria das fotos das cartas:</strong> as 480 cartas foram conferidas contra a fonte (MapPulse), foto a foto — hash exato (nenhuma foto de item repetida entre cartas) e comparação perceptual de cada foto nossa contra todas as artes e fotos de local da fonte. Resultado: 444 artes casam exatamente com a carta da ficha, 24 são a carta certa sob slug com erro de digitação da fonte (ex.: &quot;Back R. Heffer&quot;) e 3 cópias do Starlet (Vicki, Victor Maravilla, Chastity) conferem pelo nome na arte. Trocas reais encontradas: 2 fotos de local — a da Right Wing ouro (Ed Comics #36) era a foto compartilhada do Park Apartments da carta do Cyrus e ganhou a foto própria do apartamento; a do Bryson Powers mostrava a segunda cópia (Ocean Beach) e voltou para a cópia original do Starlet Motel. Nenhuma foto precisou ser removida. Bônus: 6 cartas Right Wing que estavam sem foto (Burning Desire e Red White &amp; Boom, que a fonte lista como cartas em dupla Flamer &amp; Right Wing e Great Uncle Sam &amp; President Blunt) ganharam arte e foto do local, e as Right Wing bronze/prata do Ed Comics ganharam foto do local — agora são 477 das 480 cartas com arte (só as 3 do Ed Comics sem local publicado seguem sem foto). E o &quot;parece foto repetida/errada&quot; tinha causa na miniatura da lista: ela cortava a arte retrato da carta numa caixa paisagem, escondendo nome e rosto (a Perla era o caso visível) — a miniatura agora mostra a carta inteira. O mesmo hash-check em armas únicas, animais e Standouts só achou repetições legítimas: a mesma entidade em duas camadas (carro de segredo = Standout, animal = Snapmatic) e foto de local compartilhada apenas entre itens do mesmo lugar nomeado. E a localização da Perla também não batia: o pin caía na rua entre o galpão e o prédio de controle do pátio ferroviário de North Balsero — movido para cima do prédio de controle (14,0/37,6 → 14,3/36,9). Reauditados os pins das 18 cartas Delights Dancers no satélite contra o prédio da ficha: 5 estavam fora do marco e foram movidos (Perla; Harley e Jason, do campo do drive-in para o prédio do Delights; Thelma, da rua para a torre Badger; Tracy, do estacionamento para o prédio do Vice-Dale Water Dept). As demais já estavam sobre o prédio ou mantêm o selo de aproximado onde a fonte só dá o bairro/referência, com a referência exata na ficha. Caso concreto apontado em print: o armazém do Creepy Photos (Missing Persons) caía numa curva de rua vazia ao norte da Gellhorn Drive — movido para cima do hangar abandonado perto da garagem do Moses, ao sul da via (39,8/45,8 → 39,5/46,9, ~140 m). Regra da reauditá daqui em diante: pin cuja ficha cita prédio/construção e cujo ponto cai em rua, água, estacionamento ou terreno vazio no satélite está errado até prova contrária — move para o prédio da ficha/foto ou fica aproximado com justificativa.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Nomes de lugares corrigidos:</strong> no zoom afastado os selos de pin/cluster cobriam os nomes e a leitura saía errada ("CATALAN ISLAND" virando "ATALAN ISLAND", "West Mall Drive" virando "West 18 Drive", "KEY LENTO" cortado sob o crédito no foco). Agora selos, pontos exatos e controles são obstáculos na colocação: o nome desloca para caber inteiro ou some naquela vista — nunca mutila. A faixa do crédito e da alternância Satélite/Mapa fica reservada na borda, o painel recolhido mostra o contexto ("região · bairro · perto de marco") em linha própria sem truncar, e a base de nomes foi limpa ("Prison Tower (1)–(6)" virou um nome único, "Bruiser? Skate Shop" perdeu o "?", "Mid" saiu, duplicatas próximas deduplicadas, Cedar Street/Maple Lane com âncoras distintas). Pins, checklist, spoilers e a preferência do Aa intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Nomes de lugares no mapa:</strong> o foco não mostrava nome de nada (satélite é foto pura e os nomes impressos no mapa do jogo somem no zoom fundo), então o mapa ganhou camada de nomes sobre as duas camadas: cidades e bairros no zoom afastado (Southside, Salton, Ocean Beach, Key Lento…), ruas nomeadas nas fichas (Catalan Boulevard, Dolphin Drive, Peach Palm Drive…), marcos e lojas ao aproximar (arena, marina, mercado da esquina), com halo para ler sobre o satélite e sem cobrir o pin focado. O botão <strong className="text-[var(--text)]">Aa</strong> no mapa liga/desliga (padrão ligado, preferência guardada). O painel do foco mostra o contexto do lugar (&quot;Vice City · Southside · perto de Mami&apos;s Grocery Market&quot;). De quebra, selo de pin de borda não sai mais do mapa: os prensados no canto eram empurrados para fora da tela e ficavam cortados/inalcançáveis — agora o selo fica preso dentro da vista, com a linha guia até o ponto. Pins, clusters, satélite e checklist intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Pins da camada Tudo corrigidos:</strong> alguns selos pareciam quebrados no Tudo — principalmente no mar ao sul de Key Lento. Diagnóstico: os naufrágios juntam 7–8 pins no mesmo ponto (o naufrágio + os tesouros Kenton dentro dele), então o grupo nunca se dissolvia por zoom e o pin ficava intocável; pins fora do recorte eram prensados na borda e agrupados com pins de dentro, perdendo a seta; e selo de grupo e selo de item eram parecidos demais (o 22 dourado era um item, o 7 escuro era contagem). Agora o selo de item é o círculo preenchido na cor do grupo com o número dele, e o grupo é uma pílula escura larga com ícone de camadas + contagem (borda branca = mistura de grupos, colorida = um grupo só). Grupo que o zoom dissolve aproxima ao tocar; grupo no mesmo ponto abre a lista dos pins para escolher um. Pin fora do recorte nunca agrupa: cada um fica individual na borda, com seta e cor do grupo (os prensados no mesmo canto abrem em leque com linha guia, para continuar tocáveis). Tocar num pin alternativo/2ª cópia foca nele (antes focava o pin principal do mesmo item), rótulo de 3 dígitos não vaza mais do selo, e o contador diz o filtro (&quot;171 de 260 · só Colecionáveis&quot;). Coordenadas, checklist, satélite e fichas intactos — nenhum pin mudou de lugar.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Camada &quot;Tudo&quot; no Mapa:</strong> a aba Mapa ganhou o seletor Segredos | Tudo. No Tudo, a região mostra todos os pins de uma vez — segredos, os 14 tipos de colecionável, operações/bancos/vaults, armas únicas e lojas, animais, atividades com local, strangers, garagens/Standouts e bônus (Vice City 684 pins, Port Gellhorn 312, Grassrivers 296, Key Lento 260, Ambrosia 242, Kalaga/Lummox 222; itens de capítulo 4/5 seguem atrás do spoiler). A cor do pin é o grupo (chips acima do mapa são legenda e filtro: toca para ligar/desligar Segredos, Colecionáveis, Operações, Armas, Animais, Atividades e Outros) e o número do selo continua sendo o número do item na camada dele. No zoom da região os pins viram selos de contagem (branco = mistura de grupos, colorido = um grupo só) que se desfazem ao aproximar; tocar num pin foca só ele, com painel recolhível, satélite no zoom fundo, ficha com fotos e rota por proximidade entre pendentes de qualquer categoria, respeitando os filtros ligados. Filtro de estado (pendentes/feitos/perdi), busca na região, contadores por região com os filtros atuais e lista paginada embaixo do mapa. Trocar de região mantém camada e filtros, e a última camada escolhida fica guardada. Pins, coordenadas, checklist e fichas intactos — é só uma vista nova sobre os mesmos dados.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Foto do local compartilhada por lugar:</strong> itens no mesmo marco agora exibem a mesma foto do local — ela é do lugar, não do item. O Portal para a Vice City de 2002 (pin 1 de Key Lento) ganhou a foto da torre Badger R&amp;D que já estava no Topo da torre (pin 2), na miniatura da lista e no &quot;O local&quot; da ficha. No total, 93 itens ganharam foto do local por compartilhamento em 58 lugares: 30 armas únicas (25 itens-chave de operação com a foto da operação, Assassin Nipper no barco espião, Stoner K17 no quarto 115 do Big Day Motel...), 11 Standouts e 6 segredos de carro nas operações/garagens onde ficam (Tulip na JanJak&apos;s, Nightlight na Casa Guardia, Kamacho no Leonida Carrier, Chino no Saber Shipping, Windsor no Sound4Sound, Royal Ruby na Vespucci Mansion, Coquette na Party House), casa do Jason (Dolores, revistas, Tenebrae Lux, pesos, meditação), Starlet Motel, Delights, Skeeter&apos;s, apartamento Bayside 201 (laptop, revistas, Halifax e alerta do Cartel Heist), Pegassi Residences, academias com carta dentro (Ajax, Zenith, Venus, Dynamix, Vice Seven, Grand Majestic), King Gator e Dino Golf, revistas de tatuagem nos marcos (Spaceship House, Oceanarium, Neptune Rises, hovercraft, ringue da Grisette), meditações em pares Jason/Lucia no mesmo ponto e a van de drones de Buckskin. A regra continua: foto do item é única por item e foto de um lugar nunca aparece em item de outro lugar — proximidade de pin sozinha não compartilhou nada (pins de bairro coincidem em lugares diferentes; lojas de armas, por exemplo, seguem sem foto porque as cartas próximas são da casa ao lado, não da loja). Item sem foto continua sem reservar espaço. Checklist, pins e satélite intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Fotos dos locais ampliadas + aba Mapa enxuta:</strong> a foto do local (o ponto exato/entrada, como você vê chegando) agora cobre cartas 465/480, flamingos 105/125, WAiNK 108/108, pontes 198/202, stunt jumps 127/130, knife flights 38/40, base jumps 25/25, drones 38/42 (a van da prova), operações 29/40, bancos 12/14, vaults 6/8, meditações 3/18 e 24 segredos — ficha com item + local mostra as duas lado a lado, rotuladas “O item”/“O local”, toque amplia. Auditoria de qualidade: a foto da Goodwin LMG 6 era o logo do jogo e foi trocada pelo render real da arma; 14 fotos de local de revistas não batiam com o local da ficha (duas repetiam o mesmo arquivo) e foram removidas — restam 2/35 conferidas, sem foto errada; Holstein Cattle, Fleeca Peacock Bay, Charred Toros e Spiderweb Coquette foram confirmados na fonte e mantidos; o rótulo da ilustração de tatuagem foi corrigido. Lacunas honestas: 11 operações, 3 cartas Tusi Taufua e 3 Ed Comics sem screenshot publicado, Kenton/decks/subaquáticas/tattoo sem foto por item e garagens 7/26 (a fonte limitou o acesso). A aba Mapa ficou enxuta: regiões viraram chips compactos com feitos/total, o mapa ocupa a maior parte da tela ao abrir, controles e selos menores. Checklist, pins, satélite e painel recolhível intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Foto indicativa nas fichas:</strong> as fichas ganharam foto do item e, quando a fonte tem, foto do local — toque amplia. Cobertura: arte da carta em 471/480 cartas (faltam 6 do Right Wing sem arte publicada e as 3 Ed Comics não identificadas), render da arma em 65/66 padrão e 114/118 únicas, arte da espécie em 202/255 animais (39 slots sem nome nas fontes e 14 espécies sem arte) e 9/11 Snapmatic, foto do carro nos 29 Standouts, foto do local em 86/108 WAiNK, 29/125 flamingos, 16/35 revistas, 9/14 bancos, 5/8 vaults, 7/26 garagens/safehouses e 24 segredos; strangers com arte da missão (11/25) e styles com foto do estilo (13/79). Tipos sem foto exata por item (stunt jumps, pontes, knife/base jumps, drones, meditações, Kenton, decks, subaquáticas, tatuagem, operações, corridas e academias) mostram uma ilustração do tipo, rotulada como tal. Item sem foto não reserva espaço nenhum — a ficha começa direto nos campos — e foto que falha ao carregar some sem quebrar a ficha. As listas ganharam miniatura ao lado do nome. Fontes das imagens: mappulse.gg e gamemapa.com, com crédito em cada foto. Checklist, pins, satélite e painel recolhível intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Animais reancorados, Armas com mapa e revisão geral:</strong> o mapa de Animais estava bugado mesmo: os pins de zona eram distribuídos numa grade genérica por região, então pet caía na baía, ave costeira em água aberta e peixe de rio em terra. Os 198 pins de zona foram reancorados no habitat certo nas 6 regiões (pet na cidade, ave em praia/mangue/mata, peixe em costa/recife/rio/lago), com anel tracejado indicando área; Unique Panther do compêndio estava com a coordenada do Coyote e foi corrigido, e Wild Boar/Cobia saíram da água/praia. Controles do mapa compactos (Zoom/Centro/Todos), explicação só no botão &quot;?&quot;, escala fora dos pins e contagem limpa (&quot;32 animais com habitat em Key Lento&quot;). A aba Armas ganhou mapa: abre nas Únicas (93 de 118 com pin — 31 de operações com link para a ficha da operação, 18 de vitrine na loja, Cursed Knife fora do recorte com seta; 25 sem pin são recompensa de missão/Ultimate Edition ou sem local publicado ⚠️), camada Lojas de armas com 15 lojas pinadas e estoque padrão variável (sem inventar estoque; Duke 556 confirmada na Chuck&apos;s) e meta 50/66 das padrão visível. Na revisão geral: estande do Rodgers Ranch saiu da ilha urbana para o rancho, fliperamas da casa do Jason foram para a casa, armas de operação alinhadas às operações, busca global focando mesmo já estando na aba e contagens por região batendo com os pins desenhados. Checklist, satélite, spoilers e Family Savings intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Painel do foco recolhível:</strong> os parágrafos explicativos do modo foco saíram da tela (a explicação mora no botão &quot;?&quot; do painel). O painel virou bottom-sheet com alça: recolhido é uma barra fina com nome, contador, Anterior/Próximo e Feito, e o mapa ocupa quase toda a altura útil já ao entrar no foco, sem corte no topo; tocar ou arrastar a alça expande para avanço (rota por proximidade/ordem do guia), próximo pendente com distância, ficha resumida (Onde) e Voltar à lista. A preferência recolhido/expandido fica guardada no aparelho e vale para todas as camadas. Anterior/Próximo, Feito, Mostrar todos, satélite, rota, histórico e checklist intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Descrições reescritas em todas as fichas:</strong> auditoria completa das descrições do detonado. Cada ficha agora é curta e em campos rotulados — <strong className="text-[var(--text)]">O que fazer, Onde, Recompensa, Prazo e 100%</strong> — sem nota de pesquisa misturada: contagens divergentes entre guias, listas de outros perdíveis e comentários sobre fontes saíram das fichas e ficaram uma única vez na nota &quot;Como funciona&quot; de cada camada. O ⚠️ só aparece quando a divergência afeta aquele item, explicado em uma frase. Reescritas: Operações/bancos/cofres grandes 62, Armas 184, Garagem/Standouts 55, Atividades 207, Animais 266, Eventos &amp; Estilo 104, Personagem (bônus) 13 e Troféus &amp; Cheats 116 — 1.007 fichas de catálogo. As 1.311 fichas de colecionáveis ganharam a mesma estrutura (instrução e meta por tipo, referência exata preservada) e as 126 fichas de segredos e alertas foram limpas de jargão. Antes, a ficha do Yago trazia &quot;Contagem total diverge: 25 linhas vs 24/21/17/15 conforme o critério… Halifax NÃO é Stranger&quot;; agora traz as 4 corridas, onde o ícone aparece, o prêmio, o prazo da corrida cronometrada e o que conta para o 100%. Antes, cada operação repetia o método inteiro e &quot;conta para as 39/39&quot;; agora o método mora na nota da camada e a ficha mostra só segurança, saque e itens-chave daquela operação. Antes, cada animal repetia o método de estudo e &quot;pin de zona&quot; sem explicar; agora a ficha diz o habitat e que o pin marca a área. Pins, checklist, valores, códigos, prazos e spoilers intactos — só a redação mudou.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Mapa de habitats em Animais:</strong> a aba Animais ganhou mapa nas 6 regiões, no mesmo padrão das outras camadas (foco com satélite no zoom fundo, filtros por aba do compêndio e por estado, busca por nome, &quot;Feito — próximo pendente&quot; por proximidade entre habitats). Das 216 espécies nomeadas, 18 têm pin no marco (únicos do Bret, Karkinos, pontos de pesca do Cal, variantes com local publicado) e 198 têm pin de zona no habitat principal — pântanos de Grassrivers, matas do Mount Kalaga, cidades (pets), Lake Leonida e rios (peixes de água doce), mar aberto (peixes de água salgada e aquáticos) — com selo &quot;Pin de zona (habitat)&quot; e foco mais afastado, porque a fonte dá o habitat, não um ponto exato. As 39 entradas sem nome publicado seguem como slot ⚠️ sem pin. Contador 100/255 e checklist sincronizados entre mapa e lista.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Satélite sem faixa azul na costa:</strong> no modo satélite, a parte esquerda da vista (costa de Key Lento) mostrava uma faixa azul chapada com borda diagonal — eram os tiles de água, pulados no download original, deixando o mapa do jogo aparecer por baixo. Baixei os 13.358 tiles de água que faltavam e regenerei todas as fatias com cobertura completa e opaca nas 6 regiões: agora a água fotográfica vai contínua até a borda da tela, sem costura. Pins, checklist e alternância Satélite/Mapa do jogo intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Abas corrigidas:</strong> a versão anterior quebrou a troca de seção — ao tocar numa aba, o detonado tentava guardar a posição de rolagem e caía num erro antes de abrir a seção, então nada acontecia. Corrigido: as abas da barra inferior e os itens do menu Mais voltam a abrir, o Voltar continua previsível e um estado salvo em formato antigo/incompatível agora é descartado com segurança (abre no Início) em vez de travar a navegação. Checklist, pins, foco e camada satélite intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Navegação corrigida + camada satélite:</strong> o botão Voltar ficou previsível (menu Mais e Busca não reabrem ao voltar; sair do foco por filtro, região ou "Mostrar todos" não gera voltar morto; da ficha do post 1010, abrir um mural e voltar restaura a ficha), recarregar restaura seção, região, filtros e foco, e "Voltar à lista" pousa na linha tocada com o pan/zoom anterior restaurado. A barra de foco (Anterior/Próximo/Feito) fica fixa no celular, os controles do mapa ganharam rótulos e zoom ancorado no pin, a busca passou a indexar capítulos, missões, 100% e dinheiro com resultados agrupados ("Hidden Charges" acha a missão), e a barra inferior virou Início/Mapa/Colecionáveis/Capítulos/Mais. No zoom fundo, a camada satélite (telhados, quintais e entradas reais) entra por padrão a partir de ~430 m de largura de tela, com botão Satélite/Mapa do jogo para alternar — nenhum pin mudou de lugar. Checklist, rota e spoilers intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Casas mais legíveis no zoom fundo:</strong> as fatias do mapa em resolução nativa foram regeneradas em qualidade alta direto dos tiles originais (a compressão anterior comia a borda dos telhados) e o zoom fundo ganhou realce progressivo de contraste — no modo foco, telhado, lote e entrada de garagem de cada casa se destacam do fundo para identificar exatamente qual casa é a do pin. Posições dos pins, checklist, rota e spoilers intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Qualidade do foco corrigida:</strong> no celular o modo foco mostrava metade da tela nítida e metade borrada, com uma emenda vertical no meio — as fatias em resolução nativa eram imagens gigantes, quase todas fora da tela, e o Safari só desenhava parte delas. Agora o mapa é desenhado num canvas do tamanho da tela, na resolução do aparelho (retina), só com o pedaço visível de cada fatia: a vista inteira fica nítida de uma vez, sem emenda, e as fatias do pin atual e dos próximos da rota são pré-carregadas para o "Próximo" já abrir nítido. Posições dos pins, checklist, rota e spoilers intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Zoom até as casas:</strong> o mapa agora aproxima até ~90 m de largura de tela, com as casas individuais visíveis (telhado, lote, entrada de garagem) para identificar exatamente qual casa é a do pin. O modo foco já abre a ~200 m do pin e a pinça/botões aproximam mais; a resolução nativa dos tiles entra sob demanda conforme o zoom, sem borrar. Barra de escala no canto do mapa e anel ao redor do ponto exato no zoom fundo. Posições dos pins, checklist, rota e spoilers intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Pins verificados nas 4 regiões restantes:</strong> Vice City, Grassrivers, Ambrosia e Kalaga/Lummox receberam a mesma conferência pin a pin em zoom por marco visual que Key Lento/Port Gellhorn tiveram — 1.263 pins conferidos, 118 movidos (operações de Southside, ovo do Bluegrass na coordenada publicada, Leaf Links na ilha do golfe, Manatee Motel fora da água, pilhas de Waning Sands/Featherstone/Bonanza espalhadas, itens em mapa errado devolvidos à região certa). Relatório completo por região em "Precisão dos pins", aqui em Referência. Checklist, ids, spoilers e rota por proximidade preservados.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Portal e pins por marco visual:</strong> o pin do Portal para a Vice City de 2002 (torre Badger R&amp;D) estava na linha da costa — agora cai na torre, no interior da cidade, no fim da ruazinha sem saída com píeres a noroeste (mesmo ponto para SM-69, carta Thelma e WAiNK da torre). Todos os segredos de Key Lento e Port Gellhorn foram reconferidos em zoom sobre a imagem dos tiles: pins que caíam na água, na rodovia ou na praia foram movidos para o prédio/rua da ficha (Christmas House, Dexter, Tiki, sex dungeon, papagaio, OVNI de Port Gellhorn, Cuban Hermes nos docas do sul de Draper Island, Final Flush em Corsair Key, entre outros). Checklist, rota por proximidade e spoilers intactos. Na mesma passada, os 1.775 pins das 6 regiões e camadas (segredos, colecionáveis, operações, atividades, Standouts/garagens, Snapmatic) foram auditados sobre as imagens de tiles: 198 pins que caíam na água com ficha de prédio/rua foram movidos para a terra/marco mais próximo (mediana de 49 m), e itens de barco/naufrágio foram reconferidos um a um (Assassin Nipper alinhada ao barco do Spy Vessel), as 33 subaquáticas conferem com a coordenada publicada (erro ≤7 m) e os pins legitimamente na água (mergulhos, pontes, knife flights, Kenton, Cool Dog, Kraken) ficaram. Pins só com bairro na fonte seguem com selo de aproximado e a referência exata na ficha.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Murais, Início e mapa:</strong> segredos de Vice City reancorados no bairro da ficha (mural Ocean Beach na faixa de praia leste, mural New Quay no Catalan Boulevard em Downtown, Scarface/Pennywise em Ocean Beach, Dexter/atiradores em Washington Island/Beach, túnel pintado no Decor District, Infernus em Crosstown, Thrax em Starfish, Toros em Casanova). O Início mostra a cadeia Post 1010 → Murais x/5 → Cheetah sincronizada com a ordem segura — marcar post, mural ou Cheetah em qualquer tela avança os dois lados; com 5/5 murais, destaca a Southside Storage (código 1010). A ficha do post linka direto para os 5 murais em foco. No mapa, "Mostrar todos" enquadra a região inteira (inclui Ocean Beach) e "Recentralizar" no modo foco centra o pin selecionado.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Pins realinhados:</strong> conferência pin a pin contra as coordenadas do jogo. A origem dos recortes estava certa, mas 379 pins estavam fora do lugar: itens de Hamlet, Capri, Watson Bay, Belville e de bairros de Vice City (Southside, Tequesta, Salton, Balsero, La Perle, Bayside, Stockyard) estavam ancorados no centro da cidade/região em vez do bairro da ficha — agora caem no bairro certo (Hamlet no mapa de Grassrivers). Pins que nomeiam um prédio conhecido foram encaixados nele, e os de Waning Sands/Bonanza/Featherstone apontam na borda na direção e distância certas. A rota por proximidade recalcula com as posições novas. Checklist e fichas intactos.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Mapas em alta resolução:</strong> as seis regiões agora usam imagens de 3600px costuradas dos tiles do GTADB (antes 1600px), com recortes ampliados para não cortar bairros (Ocean Beach, norte e sul de Port Gellhorn). Todos os pins foram reposicionados pelas coordenadas do jogo — subaquáticas exatas — e o modo foco aproxima até ~750 m ao redor do pin, com ruas legíveis sem borrar. Pins fora do recorte ficam presos na borda com seta.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Início enxuto:</strong> a tela inicial deixou de ser um catadão — agora abre com Continuar de onde parou, o próximo passo da ordem segura do capítulo 3, progresso em mini-barras e atalhos; capítulos, alertas completos, regras de save, rota de revisita e este histórico ficam recolhidos em Referência, no fim da tela.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Navegação no celular, 2ª passada:</strong> tela inicial compacta (alertas do capítulo 3 já na primeira tela), seletor de tipo/camada em vez de fileiras de chips, textos longos atrás de "Como funciona", regiões em grade compacta para o mapa subir, nomes e locais completos nas listas (sem truncar), tabelas empilhadas sem rolagem lateral e barra inferior com o destino "100%" nomeado e a seção atual indicada no botão Mais.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Navegação no celular:</strong> barra inferior fixa (Início, Mapa, Colecionáveis, Progresso e Mais com todas as seções agrupadas e contadores), seção atual sempre no topo, busca global de qualquer tela (segredos, colecionáveis e catálogos), última seção lembrada ao reabrir e botão voltar previsível — ficha, menu e busca fecham voltando, e trocar de seção não perde posição, filtro nem modo foco.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Expansão leva 2:</strong> abas Atividades (corridas, trials, tiro, sinuca, campos, fliperamas, academias, pesca e os 80 Challenges), Animais (compêndio de 255 + Snapmatic Animals), Eventos &amp; Estilo (Strangers &amp; Freaks, encontros, Styles 79, lojas), Personagem (stats, bônus permanentes, Criminal Profile, Hot Together e tracker do Family Savings rumo aos US$ 2M) e Troféus &amp; Cheats (55 troféus com atalhos, 61 cheats com aviso). Checklist, pins e spoilers preservados.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Expansão leva 1:</strong> abas Operações (39 operações, bancos e vaults, fences) e Armas (66 padrão + únicas); Garagem ganhou Standouts, veículos e garagens/safehouses. Correção: o Infernus da delegacia é modelo-base, não Standout.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Rota e pins:</strong> rota por proximidade no modo foco (com confirmação antes de trocar de região), pins duplos das 3 cartas do Starlet Motel e cartas Ed Comics sem local fora do mapa e da conta do conjunto.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Modo foco:</strong> clicar num colecionável/segredo mostra só o pin dele, aproximado, com anterior/próximo e "Feito — próximo pendente".</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Colecionáveis mapeados:</strong> 1.311 itens em 14 tipos, uma camada por vez, progresso vs metas do 100%.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Correções:</strong> alertas do capítulo 3 abrindo a ficha, ordem segura numerada, Growler/Del Rio como resolvido e painéis de spoiler grandes para capítulos 4–5 e Final.</li>
                <li><strong className="text-[var(--text)]">14/12/2026 — Detonado completo:</strong> o mapa de Easter eggs virou detonado dos 5 capítulos, 6 regiões no mapa real do jogo, plano de garagem, dinheiro e 100%.</li>
              </ul>
              <p className="mt-2 text-xs text-[var(--dim)]">
                Os guias ainda divergem em vários pontos (⚠️ nas fichas) e vão se consolidar —
                revisões futuras entram aqui com data.
              </p>
                </HomeAccordion>
              </div>
            </section>
          </div>
        )}

        {tab === "capitulos" && (
          <div className="mt-6 space-y-6">
            <section className={card} aria-label="Teu capítulo atual">
              <label className="flex flex-wrap items-center gap-3 text-base font-extrabold">
                Teu capítulo atual
                <select
                  value={playerChapter}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setPlayerChapter(n);
                    setCurrentMission((cur) =>
                      cur && cur.chapter !== n ? null : cur,
                    );
                  }}
                  aria-label="Teu capítulo atual no jogo"
                  className="min-h-11 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] px-3 text-base font-extrabold text-[var(--text)]"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      Capítulo {n}
                    </option>
                  ))}
                </select>
              </label>
              <p className="mt-1 text-sm text-[var(--dim)]">
                {currentMission
                  ? `Missão atual marcada: ${currentMission.name} (capítulo ${currentMission.chapter}). Toca numa missão abaixo para trocar.`
                  : "Toca numa missão abaixo para marcar onde você está — o topo e o Início acompanham."}
              </p>
            </section>
            <p className="flex items-start gap-2 rounded-lg border border-[var(--amber)] bg-[var(--surface)] px-3 py-2.5 text-sm font-bold text-[var(--amber)]">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              Bloqueio de spoilers: os capítulos 4 e 5 ficam fechados nos painéis
              abaixo — nenhum nome de missão aparece até você tocar para revelar.
            </p>
            {CHAPTERS.map((c) => {
              const hidden = c.spoiler && !spoilers.has(`cap-${c.num}`);
              return (
                <section
                  key={c.num}
                  data-anchor={`capitulo-${c.num}`}
                  className={`${card} scroll-mt-24 ${highlightAnchor === `capitulo-${c.num}` ? "outline outline-2 outline-[var(--accent)]" : ""}`}
                  aria-label={hidden ? `Capítulo ${c.num} (spoilers fechados)` : `Capítulo ${c.num}: ${c.name}`}
                >
                  {hidden ? (
                    <>
                      <p className="text-sm font-bold text-[var(--accent)]">
                        Capítulo {c.num} · {c.region}
                      </p>
                      <h2 className="mt-0.5 flex items-center gap-2 text-2xl font-black">
                        <Lock className="h-6 w-6 text-[var(--amber)]" aria-hidden />
                        Capítulo {c.num}
                      </h2>
                      <div className="mt-4">
                        <SpoilerPanel
                          title={`Capítulo ${c.num} — contém spoilers`}
                          description={`Missões, itens perdíveis e dicas do capítulo ${c.num} ficam escondidos aqui para não estragar sua jogatina no capítulo 3. Nada aparece até você tocar para revelar.`}
                          revealLabel={`Revelar spoilers do capítulo ${c.num}`}
                          onReveal={() => toggleSpoiler(`cap-${c.num}`)}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-[var(--accent)]">
                            Capítulo {c.num} · {c.region} · {c.protagonist}
                            {c.num === playerChapter ? " · você está aqui" : ""}
                          </p>
                          <h2 className="mt-0.5 text-2xl font-black">{c.name}</h2>
                        </div>
                        <span className="rounded-full border border-[var(--coral)] px-3 py-1 text-sm font-bold text-[var(--coral)]">
                          Não retorno: {c.noReturn}
                        </span>
                      </div>
                      <p className="mt-3 text-base leading-relaxed">{c.intro}</p>
                      <h3 className="mt-4 font-extrabold">Missões principais em ordem ({c.missions.length})</h3>
                      <ol className="mt-2 flex flex-wrap gap-1.5">
                        {c.missions.map((m, idx) => {
                          const isCurrent =
                            currentMission?.chapter === c.num &&
                            currentMission?.name === m;
                          const anchor = `missao-${c.num}-${idx}`;
                          return (
                            <li key={m} data-anchor={anchor} className="scroll-mt-32">
                              <button
                                type="button"
                                aria-pressed={isCurrent}
                                aria-label={`Missão ${idx + 1} do capítulo ${c.num}: ${m}${isCurrent ? " (tua missão atual)" : ". Toca para marcar como tua missão atual"}`}
                                onClick={() => {
                                  setCurrentMission({ chapter: c.num, name: m });
                                  setPlayerChapter(c.num);
                                  setHighlightAnchor(anchor);
                                }}
                                className={`min-h-9 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                  isCurrent
                                    ? "bg-[var(--accent)] font-extrabold text-[var(--on-accent)]"
                                    : highlightAnchor === anchor
                                      ? "bg-[var(--surface-2)] outline outline-2 outline-[var(--accent)]"
                                      : "bg-[var(--surface-2)]"
                                }`}
                              >
                                {idx + 1}. {m}
                                {isCurrent ? " · você está aqui" : ""}
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                      <h3 className="mt-5 font-extrabold text-[var(--coral)]">O que pode perder — e até quando</h3>
                      <ul className="mt-2 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] sm:hidden">
                        {c.missables.map((m) => (
                          <li key={m.title} className="px-3 py-3">
                            <p className="text-base font-bold">{m.title}</p>
                            <p className="mt-1 text-sm font-semibold text-[var(--amber)]">Prazo: {m.prazo}</p>
                            <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{m.how}</p>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-2 hidden overflow-x-auto rounded-[var(--radius)] border border-[var(--border)] sm:block">
                        <table className="w-full min-w-[520px] text-left text-sm">
                          <thead>
                            <tr className="border-b border-[var(--border)] text-[var(--dim)]">
                              <th className="px-3 py-2 font-bold">O que some</th>
                              <th className="px-3 py-2 font-bold">Prazo</th>
                              <th className="px-3 py-2 font-bold">Como pegar</th>
                            </tr>
                          </thead>
                          <tbody>
                            {c.missables.map((m) => (
                              <tr key={m.title} className="border-b border-[var(--border)] last:border-0 align-top">
                                <td className="px-3 py-2.5 font-bold">{m.title}</td>
                                <td className="px-3 py-2.5 font-semibold text-[var(--amber)]">{m.prazo}</td>
                                <td className="px-3 py-2.5 text-[var(--dim)]">{m.how}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <h3 className="mt-4 font-extrabold">Dicas</h3>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[var(--dim)]">
                        {c.tips.map((t) => <li key={t}>{t}</li>)}
                      </ul>
                      {c.spoiler && (
                        <button type="button" onClick={() => toggleSpoiler(`cap-${c.num}`)} className="mt-3 flex items-center gap-1 text-sm font-bold text-[var(--dim)]">
                          <EyeOff className="h-4 w-4" aria-hidden /> Esconder spoilers
                        </button>
                      )}
                    </>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {tab === "mapa" && (
          <div className="relative sm:mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-4">
            {/* Mapa fullscreen no celular (toda a altura útil acima da
                barra inferior), grande no desktop com lista lateral.
                Busca/camada/região/grupos flutuam sobre o mapa; a
                lista vive no bottom sheet fora do foco. */}
            <section
              aria-label={
                mapMode === "tudo"
                  ? `Mapa Tudo de ${AREAS[area].label}: todos os pins da região`
                  : `Mapa do jogo de ${AREAS[area].label}`
              }
              className="fixed inset-x-0 top-0 bottom-safe-offset-15 z-20 overflow-hidden bg-[#1d6f8e] sm:relative sm:inset-auto sm:h-[calc(100svh-210px)] sm:min-h-[540px] sm:rounded-[var(--radius)] lg:sticky lg:top-[150px] lg:h-[calc(100svh-170px)]"
              ref={mapRef}
            >
              {!(mapMode === "tudo" ? tudoSelectedId : selectedId) && (
                <div
                  data-map-controls
                  className="pointer-events-none absolute inset-x-2 top-safe-offset-2 z-30 flex flex-col gap-1.5 sm:inset-x-3 sm:top-3"
                >
                  <div data-map-search-row className="pointer-events-auto flex items-center gap-1.5">
                    <div className="relative min-w-0 flex-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--dim)]" aria-hidden />
                      <input
                        type="search"
                        value={mapMode === "tudo" ? tudoQuery : mapQuery}
                        onChange={(e) => {
                          const next = e.target.value;
                          if (mapMode === "tudo") {
                            setTudoQuery(next);
                            clearTudoFocus();
                            setTudoListLimit(80);
                          } else {
                            setMapQuery(next);
                            clearMapFocus();
                          }
                          if (next.trim().length >= 2) setMapSheet("meio");
                        }}
                        aria-label={
                          mapMode === "tudo"
                            ? `Buscar pins de todas as categorias em ${AREAS[area].label} por nome, categoria ou local`
                            : `Buscar pins em ${AREAS[area].label} por nome ou local`
                        }
                        placeholder={
                          mapMode === "tudo"
                            ? `Buscar no Tudo em ${AREAS[area].label}…`
                            : `Buscar pins em ${AREAS[area].label}…`
                        }
                        className="min-h-11 w-full rounded-full border border-[var(--border)] bg-[var(--surface)]/95 py-2.5 pl-11 pr-10 text-base text-[var(--text)] shadow-lg backdrop-blur placeholder:text-[var(--dim)]"
                      />
                      {(mapMode === "tudo" ? tudoQuery : mapQuery) && (
                        <button
                          type="button"
                          aria-label="Limpar busca do mapa"
                          onClick={() => {
                            if (mapMode === "tudo") {
                              setTudoQuery("");
                              setTudoListLimit(80);
                            } else {
                              setMapQuery("");
                            }
                          }}
                          className="absolute right-1 top-1/2 flex h-9 min-h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--dim)]"
                        >
                          <X className="h-5 w-5" aria-hidden />
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={openSearch}
                      aria-label="Buscar item em todo o detonado e abrir direto no pin"
                      className="flex h-11 min-h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/95 shadow-lg backdrop-blur"
                    >
                      <Search className="h-5 w-5" aria-hidden />
                    </button>
                  </div>
                  <div
                    className="pointer-events-auto hidden w-[calc(100%-60px)] gap-1.5 sm:flex"
                    role="group"
                    aria-label="Camada do mapa"
                  >
              <button
                type="button"
                aria-pressed={mapMode === "segredos"}
                aria-label="Camada Segredos: só os segredos e easter eggs da região"
                onClick={() => changeMapMode("segredos")}
                className={`min-h-10 flex-1 rounded-full border px-2.5 py-2 text-[13px] font-extrabold shadow-lg backdrop-blur ${
                  mapMode === "segredos"
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                    : "border-[var(--border)] bg-[var(--surface)]/95 text-[var(--text)]"
                }`}
              >
                Segredos{" "}
                <span className={mapMode === "segredos" ? "font-bold" : "font-semibold text-[var(--dim)]"}>
                  {totals.done}/{totals.total - totals.lost}
                </span>
              </button>
              <button
                type="button"
                aria-pressed={mapMode === "tudo"}
                aria-label="Camada Tudo: todos os pins da região, de todas as categorias"
                onClick={() => changeMapMode("tudo")}
                className={`min-h-10 flex-1 rounded-full border px-2.5 py-2 text-[13px] font-extrabold shadow-lg backdrop-blur ${
                  mapMode === "tudo"
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                    : "border-[var(--border)] bg-[var(--surface)]/95 text-[var(--text)]"
                }`}
              >
                Tudo{" "}
                <span className={mapMode === "tudo" ? "font-bold" : "font-semibold text-[var(--dim)]"}>
                  {allTudoEntries.filter((e) => e.area === area).length}
                </span>
              </button>
            </div>

            <div className="pointer-events-auto min-w-0 w-[calc(100%-54px)] sm:hidden">
              <div role="group" aria-label="Tipo de pin no mapa" className="flex gap-1 overflow-x-auto pb-0.5 pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {MOBILE_MAP_PRESETS.map((preset) => (
                  <button key={preset.key} type="button" aria-pressed={currentMapPreset === preset.key}
                    onClick={() => chooseMapPreset(preset.key)}
                    className="min-h-11 shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)]/95 px-2.5 text-xs font-extrabold shadow-lg aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent)] aria-pressed:text-[var(--on-accent)]">
                    {preset.label}
                  </button>
                ))}
              </div>
              {mapMode === "tudo" && (
                <div className="mt-0.5 flex flex-wrap gap-1">
                  <button type="button" onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                    aria-expanded={mobileFiltersOpen} className="min-h-11 rounded-full border border-[var(--border)] bg-[var(--surface)]/95 px-3 text-xs font-extrabold shadow-lg">
                    {mobileFiltersOpen ? "Recolher filtros" : "Mais filtros"}
                  </button>
                  <button type="button" aria-pressed={tudoState === "pendente"}
                    onClick={() => { setTudoState(tudoState === "pendente" ? "todos" : "pendente"); setTudoListLimit(80); }}
                    className="min-h-11 rounded-full border border-[var(--border)] bg-[var(--surface)]/95 px-3 text-xs font-extrabold shadow-lg aria-pressed:border-[var(--accent)] aria-pressed:text-[var(--accent)]">
                    Só pendentes
                  </button>
                </div>
              )}
            </div>

            <nav
              ref={regionNavRef}
              aria-label="Região do mapa"
              className="pointer-events-auto flex w-[calc(100%-60px)] gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {MAP_AREAS.map((a) => {
                const active = area === a;
                const seg = areaCounts[a];
                const segBase = seg.total - seg.lost;
                const tudo = tudoAreaCounts[a];
                const done = mapMode === "tudo" ? tudo.done : seg.done;
                const base = mapMode === "tudo" ? tudo.total : segBase;
                return (
                  <button
                    key={a}
                    type="button"
                    data-region-chip={a}
                    onClick={() => { setArea(a); clearMapFocus(); clearTudoFocus(); setTudoListLimit(80); }}
                    aria-pressed={active}
                    aria-label={
                      mapMode === "tudo"
                        ? `${AREAS[a].label}: ${tudo.total} pins visíveis no Tudo, ${tudo.done} feitos`
                        : `${AREAS[a].label}: ${seg.done} de ${segBase} feitos${seg.lost ? `, ${seg.lost} perdido(s)` : ""}`
                    }
                    className={`h-10 min-h-10 shrink-0 rounded-full border px-3 py-1.5 text-left shadow-lg backdrop-blur transition-colors ${
                      active ? "border-[var(--accent)] bg-[var(--surface-2)]/95" : "border-[var(--border)] bg-[var(--surface)]/95"
                    }`}
                  >
                    <span className="flex items-baseline gap-1.5 whitespace-nowrap">
                      <span className="text-sm font-extrabold leading-tight">{AREAS[a].label}</span>
                      <span className="text-xs font-bold text-[var(--accent)]">{done}/{base}</span>
                      {mapMode === "segredos" && seg.lost > 0 && <span className="text-[10px] font-bold text-[var(--dim)]">· {seg.lost} perdido(s)</span>}
                      {mapMode === "tudo" && <span className="text-[10px] font-bold text-[var(--dim)]">pins</span>}
                    </span>
                    <span className="mt-0.5 hidden h-1 w-full overflow-hidden rounded-full bg-[var(--border)] sm:block">
                      <span className="block h-full rounded-full bg-[var(--accent)]" style={{ width: base ? `${(done / base) * 100}%` : "0%" }} />
                    </span>
                  </button>
                );
              })}
            </nav>

            {mapMode === "tudo" && (
              <div
                className={`pointer-events-auto ${mobileFiltersOpen ? "flex" : "hidden sm:flex"} w-[calc(100%-60px)] gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
                role="group"
                aria-label="Grupos visíveis no mapa Tudo (legenda e filtro)"
              >
                {TUDO_GROUPS.map((g) => {
                  const on = tudoGroups.has(g.key);
                  const isolated = on && tudoGroups.size === 1;
                  return (
                    <span
                      key={g.key}
                      className={`flex min-h-9 shrink-0 items-center overflow-hidden rounded-full border text-[12px] font-extrabold shadow-lg backdrop-blur ${
                        on
                          ? "border-[var(--border)] bg-[var(--surface-2)]/95 text-[var(--text)]"
                          : "border-[var(--border)] bg-[var(--surface)]/95 text-[var(--dim)] opacity-70"
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-label={`${on ? "Esconder" : "Mostrar"} ${g.label} no mapa Tudo (${tudoGroupCounts[g.key]} pins em ${AREAS[area].label})`}
                        onClick={() => toggleTudoGroup(g.key)}
                        className="flex min-h-9 items-center gap-1.5 py-1 pl-2.5 pr-1.5"
                      >
                        <TypeIcon
                          kind={g.icon}
                          className="h-4.5 w-4.5 shrink-0"
                          style={{ color: g.color, opacity: on ? 1 : 0.45 }}
                        />
                        {g.label}
                        <span className="font-semibold text-[var(--dim)]">{tudoGroupCounts[g.key]}</span>
                      </button>
                      {/* Isolar um tipo com um toque (antes: desligar
                          todos os outros grupos um a um). Isolado, o
                          mesmo botão volta a mostrar todos. */}
                      <button
                        type="button"
                        aria-pressed={isolated}
                        aria-label={
                          isolated
                            ? `Mostrar todos os grupos de novo (hoje só ${g.label})`
                            : `Mostrar só ${g.label} no mapa Tudo`
                        }
                        onClick={() => isolateTudoGroup(g.key)}
                        className={`min-h-9 shrink-0 border-l border-[var(--border)] px-2 py-1 text-[12px] font-black ${
                          isolated
                            ? "bg-[var(--accent)] text-[var(--on-accent)]"
                            : "text-[var(--accent)]"
                        }`}
                      >
                        {isolated ? "Todos" : "Só"}
                      </button>
                    </span>
                  );
                })}
              </div>
            )}

                </div>
              )}
              <GameMap
                // Chave fixa: trocar de região OU de camada
                // (Segredos|Tudo) no foco mantém centro, zoom e
                // centralização em vez de remontar na visão da região.
                key="mapa"
                area={area}
                pins={mapMode === "tudo" ? tudoPins : secretPins}
                selectedId={mapMode === "tudo" ? tudoSelectedId : selectedId}
                selectedKey={mapMode === "tudo" ? tudoSelectedKey : mapPinKey}
                focusNonce={mapMode === "tudo" ? tudoFocus.nonce : mapFocus.nonce}
                focusZoom={mapMode === "tudo" ? tudoFocus.zoom : mapFocus.zoom}
                onExitFocus={mapMode === "tudo" ? exitTudoFocus : exitMapFocus}
                onShowAll={showAllInPlace}
                showAllLabel={
                  mapMode === "segredos"
                    ? "Ver todos os segredos"
                    : "Ver todos os pins"
                }
                showAllSignal={showAllSignal}
                keepViewSignal={keepViewSignal}
                showAllWhenFocused={mapMode === "tudo"}
                smallPins={mapMode === "tudo"}
                dense={mapMode === "tudo"}
                fill
                onPick={(id, key) => {
                  if (mapMode === "tudo") {
                    const entry =
                      tudoVisible.find((e) => e.key === key) ??
                      tudoVisible.find((e) => e.id === id) ??
                      allTudoEntries.find((e) => e.id === id && e.area === area);
                    if (entry) {
                      setTudoPendingCross(null);
                      setTudoRouteHistory([]);
                      pickTudo(entry);
                    }
                    return;
                  }
                  const item = ITEMS.find((i) => i.id === id);
                  if (item) pick(item, { pinKey: key });
                }}
              />
            </section>

            <aside className="relative z-30 lg:sticky lg:top-[150px]">
            {mapMode === "tudo" && tudoSelected && (
              <>
                <FocusBar
                  overlaySheet
                  detail={<TudoDetail entry={tudoSelected} />}
                  shareId={tudoSelected.id}
                  title={tudoSelected.title}
                  icon={tudoSelected.icon}
                  iconColor={TUDO_GROUP_COLOR[tudoSelected.group]}
                  cover={
                    <FichaFoto
                      itemId={tudoSelected.id}
                      genericKey={tudoSelected.genericKey}
                      title={tudoSelected.title}
                      icon={tudoSelected.icon}
                      iconColor={TUDO_GROUP_COLOR[tudoSelected.group]}
                      coverLabel={tudoSelected.sub}
                      variant="cover"
                    />
                  }
                  summary={
                    tudoSelected.subCount && tudoSelected.subCount > 1
                      ? `Local ${(tudoSelected.subIndex ?? 0) + 1} de ${tudoSelected.subCount} — ${tudoSelected.placeName ?? ""}: ${tudoSelected.placeTask ?? tudoSelected.where}`
                      : `${tudoSelected.sub} · ${tudoSelected.where}`
                  }
                  context={placeContext(
                    tudoSelected.area,
                    tudoSelected.x,
                    tudoSelected.y,
                    tudoSelected.placeName ?? tudoSelected.title,
                  )}
                  placeNav={
                    tudoSelected.subCount && tudoSelected.subCount > 1
                      ? {
                          index: tudoSelected.subIndex ?? 0,
                          total: tudoSelected.subCount,
                          name: tudoSelected.placeName ?? "",
                          doneCount: placesDoneOf(tudoSelected.id),
                          onPrev:
                            (tudoSelected.subIndex ?? 0) > 0
                              ? () => {
                                  const target = allTudoEntries.find(
                                    (e) =>
                                      e.kind === tudoSelected.kind &&
                                      e.id === tudoSelected.id &&
                                      e.subIndex ===
                                        (tudoSelected.subIndex ?? 0) - 1,
                                  );
                                  if (target)
                                    pickTudo(target, { keepZoom: true });
                                }
                              : undefined,
                          onNext:
                            (tudoSelected.subIndex ?? 0) <
                            tudoSelected.subCount - 1
                              ? () => {
                                  const target = allTudoEntries.find(
                                    (e) =>
                                      e.kind === tudoSelected.kind &&
                                      e.id === tudoSelected.id &&
                                      e.subIndex ===
                                        (tudoSelected.subIndex ?? 0) + 1,
                                  );
                                  if (target)
                                    pickTudo(target, { keepZoom: true });
                                }
                              : undefined,
                        }
                      : undefined
                  }
                  index={tudoFocusIndex}
                  total={tudoList.length}
                  positionSub={tudoRouteMode === "proximidade" ? "rota por proximidade" : "da lista filtrada"}
                  onPrev={tudoHasPrev ? tudoPrevAction : undefined}
                  onNext={tudoHasNext ? tudoNextAction : undefined}
                  onExit={exitTudoFocus}
                  layerToggle={{ mode: mapMode, onChange: changeMapMode }}
                  routeMode={tudoRouteMode}
                  onRouteMode={(mode) => {
                    setTudoRouteMode(mode);
                    setTudoPendingCross(null);
                    setTudoRouteHistory([]);
                  }}
                  routeInfo={
                    tudoRouteMode === "proximidade"
                      ? tudoNearest
                        ? tudoNearest.cross
                          ? `Sem pendentes dos filtros ligados em ${AREAS[area].label}. Próximo destino sugerido: ${tudoNearest.entry.title} (${tudoNearest.entry.sub}) em ${AREAS[tudoNearest.entry.area].label} (${tudoNearest.pendingThere} pendentes lá) — trocar de mapa só com a tua confirmação.`
                          : `Próximo pendente mais perto: ${tudoNearest.entry.title} · ${tudoNearest.entry.sub} · ${formatPinDistance(tudoNearest.dist)} (aproximado, entre pins).`
                        : "Sem outro pendente nos filtros ligados — rota esgotada."
                      : "Avanço pela ordem da lista filtrada (grupo, camada e número)."
                  }
                  crossPrompt={
                    tudoPendingCross
                      ? {
                          text: `Próximo pendente fica em ${AREAS[tudoPendingCross.targetArea].label} (${tudoPendingCross.place}). Trocar de mapa?`,
                          confirmLabel: `Trocar para ${AREAS[tudoPendingCross.targetArea].label}`,
                          onConfirm: confirmTudoCross,
                          onCancel: () => setTudoPendingCross(null),
                        }
                      : undefined
                  }
                  doneLabel={
                    !tudoSelected.reference &&
                    stateOf(tudoSelected.id) === "pendente" &&
                    tudoEntryState(tudoSelected) !== "feito"
                      ? tudoAdvanceTarget
                        ? "Feito — próximo pendente"
                        : "Marcar como feito"
                      : undefined
                  }
                  onDone={
                    !tudoSelected.reference &&
                    stateOf(tudoSelected.id) === "pendente" &&
                    tudoEntryState(tudoSelected) !== "feito"
                      ? () => doneAndAdvanceTudo(tudoSelected)
                      : undefined
                  }
                  onUnmark={
                    !tudoSelected.reference &&
                    tudoEntryState(tudoSelected) === "feito"
                      ? () =>
                          setState.mutate(
                            tudoSelected.subCount &&
                              tudoSelected.subCount > 1
                              ? {
                                  itemId: tudoSelected.id,
                                  state: "pendente",
                                  placeIndex: tudoSelected.subIndex ?? 0,
                                }
                              : {
                                  itemId: tudoSelected.id,
                                  state: "pendente",
                                },
                          )
                      : undefined
                  }
                  unmarkLabel={
                    tudoSelected.subCount && tudoSelected.subCount > 1
                      ? "Desmarcar este lugar"
                      : "Desmarcar como feito"
                  }
                  doneDisabled={isSaving(tudoSelected.id)}
                  statusText={
                    tudoSelected.reference
                      ? "Loja de referência"
                      : stateOf(tudoSelected.id) === "feito"
                        ? "Já marcado como feito"
                        : stateOf(tudoSelected.id) === "perdi"
                          ? "Marcado como perdido"
                          : tudoSelected.subCount &&
                              tudoSelected.subCount > 1 &&
                              placesDoneOf(tudoSelected.id) > 0
                            ? `${placesDoneOf(tudoSelected.id)} de ${tudoSelected.subCount} lugares feitos`
                            : undefined
                  }
                />
              </>
            )}

            {mapMode === "segredos" &&
              selected &&
              secretLocations(selected).some((l) => l.area === area) &&
              (() => {
                const locations = secretLocations(selected);
                const placeIndex =
                  parsePlaceKey(mapPinKey, selected.id) ??
                  Math.max(0, locations.findIndex((l) => l.area === area));
                const loc = locations[placeIndex];
                const photoIndex = placeIndex - FIRST_PHOTO_INDEX;
                const photo = selected.id === MISSING_PHOTOS_ID ? PHOTO_STOPS[photoIndex] : undefined;
                if (photo) {
                  const pending = PHOTO_STOPS.map((_, i) => placeStateOf(selected.id, FIRST_PHOTO_INDEX + i) !== "feito");
                  const next = nextPhotoClue(photoIndex, pending);
                  const goPhoto = (i: number) => pick(selected, { keepZoom: true, placeIndex: FIRST_PHOTO_INDEX + i });
                  return <PhotoFocus title={photo.name} where={photo.where} action={photo.action}
                    index={photoIndex} completed={pending.filter((isPending) => !isPending).length}
                    done={!pending[photoIndex]} saving={isSaving(selected.id)}
                    onToggle={() => setState.mutate({ itemId: selected.id, state: pending[photoIndex] ? "feito" : "pendente", placeIndex })}
                    onNext={next == null ? undefined : () => goPhoto(next)}
                    onChoose={goPhoto} onResults={() => returnToSearch("investigue as fotos")}
                    onExit={exitMapFocus} detail={<ItemDetail item={selected} />} />;
                }

                return (
              <>
                <FocusBar
                  overlaySheet
                  detail={<ItemDetail item={selected} />}
                  shareId={selected.id}
                  title={selected.title}
                  icon={iconForCategory(selected.category)}
                  iconColor={STATUS_COLOR[selected.status]}
                  cover={
                    <FichaFoto
                      itemId={selected.id}
                      title={selected.title}
                      icon={iconForCategory(selected.category)}
                      iconColor={STATUS_COLOR[selected.status]}
                      coverLabel={selected.category}
                      variant="cover"
                    />
                  }
                  summary={
                    locations.length > 1 && loc
                      ? `Local ${placeIndex + 1} de ${locations.length} — ${loc.name}: ${loc.task}`
                      : selected.where
                  }
                  context={
                    loc
                      ? placeContext(loc.area, loc.x, loc.y, loc.name)
                      : placeContext(
                          selected.area === "capitulo-3" ? area : selected.area,
                          selected.x,
                          selected.y,
                          selected.title,
                        )
                  }
                  placeNav={
                    locations.length > 1 && loc
                      ? {
                          index: placeIndex,
                          total: locations.length,
                          name: loc.name,
                          doneCount: placesDoneOf(selected.id),
                          onPrev:
                            placeIndex > 0
                              ? () =>
                                  pick(selected, {
                                    keepZoom: true,
                                    placeIndex: placeIndex - 1,
                                  })
                              : undefined,
                          onNext:
                            placeIndex < locations.length - 1
                              ? () =>
                                  pick(selected, {
                                    keepZoom: true,
                                    placeIndex: placeIndex + 1,
                                  })
                              : undefined,
                        }
                      : undefined
                  }
                  layerToggle={{ mode: mapMode, onChange: changeMapMode }}
                  index={secretFocusIndex}
                  total={secretFocusList.length}
                  onPrev={secretPrev ? () => pick(secretPrev, { keepZoom: true }) : undefined}
                  onNext={secretNext ? () => pick(secretNext, { keepZoom: true }) : undefined}
                  onExit={exitMapFocus}
                  doneLabel={
                    stateOf(selected.id) === "pendente" &&
                    placeStateOf(selected.id, placeIndex) !== "feito"
                      ? secretNextPending
                        ? "Feito — próximo pendente"
                        : "Marcar como feito"
                      : undefined
                  }
                  onDone={
                    stateOf(selected.id) === "pendente" &&
                    placeStateOf(selected.id, placeIndex) !== "feito"
                      ? () => doneAndAdvanceSecret(selected)
                      : undefined
                  }
                  onUnmark={
                    placeStateOf(selected.id, placeIndex) === "feito"
                      ? () =>
                          setState.mutate(
                            locations.length > 1
                              ? {
                                  itemId: selected.id,
                                  state: "pendente",
                                  placeIndex,
                                }
                              : { itemId: selected.id, state: "pendente" },
                          )
                      : undefined
                  }
                  unmarkLabel={
                    locations.length > 1
                      ? "Desmarcar este lugar"
                      : "Desmarcar como feito"
                  }
                  doneDisabled={isSaving(selected.id)}
                  statusText={
                    stateOf(selected.id) === "feito"
                      ? "Já marcado como feito"
                      : stateOf(selected.id) === "perdi"
                        ? "Marcado como perdido"
                        : locations.length > 1 &&
                            placesDoneOf(selected.id) > 0
                          ? `${placesDoneOf(selected.id)} de ${locations.length} lugares feitos`
                          : undefined
                  }
                />
              </>
                );
              })()}

            {(mapMode === "tudo"
              ? !tudoSelected
              : !(
                  selected &&
                  secretLocations(selected).some((l) => l.area === area)
                )) && (
              <MapListSheet
                state={mapSheet}
                onStateChange={setMapSheet}
                title={`${AREAS[area].label} · ${mapMode === "tudo" ? "Tudo" : "Segredos"}`}
                subtitle={
                  mapMode === "tudo"
                    ? `${tudoPins.length} pins · ${tudoList.length} ${tudoList.length === 1 ? "item" : "itens"} · ${tudoVisible.filter((e) => tudoEntryNeeded(e)).length} lugares pendentes${tudoQuery.trim().length >= 2 ? " · busca ativa" : ""}`
                    : `${secretPins.length} pins · ${visible.length} ${visible.length === 1 ? "item" : "itens"} · ${areaCounts[area].done}/${areaCounts[area].total - areaCounts[area].lost} feitos${mapQuery.trim().length >= 2 ? " · busca ativa" : ""}`
                }
                headerExtra={
                  <StateSegmented
                    label={
                      mapMode === "tudo"
                        ? "Filtrar pins do Tudo por estado"
                        : "Filtrar segredos por estado"
                    }
                    value={mapMode === "tudo" ? tudoState : stateFilter}
                    onChange={(next) => {
                      if (mapMode === "tudo") {
                        setTudoState(next);
                        setTudoListLimit(80);
                      } else {
                        setStateFilter(next);
                      }
                    }}
                  />
                }
              >
            {mapMode === "tudo" ? (
              <>
                <button
                  type="button"
                  onClick={() => setMapFiltersOpen((v) => !v)}
                  aria-expanded={mapFiltersOpen}
                  className="mt-1 flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm font-extrabold"
                >
                  Filtros{tudoState !== "todos" ? " · ativo" : ""}
                  <ChevronDown className={`h-4 w-4 transition-transform ${mapFiltersOpen ? "rotate-180" : ""}`} aria-hidden />
                </button>
                {mapFiltersOpen && (
                <section aria-label="Filtros do mapa Tudo" className="mt-2">
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar pins do Tudo por estado">
                    {(
                      [
                        { key: "todos", label: "Todos os estados" },
                        { key: "pendente", label: "Pendentes" },
                        { key: "feito", label: "Feitos" },
                        { key: "perdi", label: "Perdi" },
                      ] as Array<{ key: "todos" | ItemState; label: string }>
                    ).map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={() => { setTudoState(chip.key); clearTudoFocus(); setTudoListLimit(80); }}
                        aria-pressed={tudoState === chip.key}
                        className={chipBtn(tudoState === chip.key)}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </section>
                )}

                <section aria-label={`Todos os itens de ${AREAS[area].label}`} className="mt-3">
                  <h2 className="text-lg font-extrabold">
                    Tudo em {AREAS[area].label}{" "}
                    <span className="text-sm font-semibold text-[var(--dim)]">
                      · {tudoPins.length} pins · {tudoList.length} {tudoList.length === 1 ? "item" : "itens"} na lista
                    </span>
                  </h2>
                  {tudoList.length === 0 ? (
                    <p className={`mt-3 ${card} text-[var(--dim)]`}>
                      Nenhum pin com esses filtros. Liga um grupo sobre o mapa ou troca o estado/busca para ver o resto.
                    </p>
                  ) : (
                    <>
                      <ul className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
                        {tudoList.slice(0, tudoListLimit).map((entry) => (
                          <TudoRow key={`${entry.kind}-${entry.id}`} entry={entry} />
                        ))}
                      </ul>
                      {tudoList.length > tudoListLimit && (
                        <button
                          type="button"
                          onClick={() => setTudoListLimit((n) => n + 120)}
                          className="mt-3 min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-extrabold"
                        >
                          Mostrar mais itens da lista (restam {tudoList.length - tudoListLimit})
                        </button>
                      )}
                    </>
                  )}
                </section>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setMapFiltersOpen((v) => !v)}
                  aria-expanded={mapFiltersOpen}
                  className="mt-1 flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm font-extrabold"
                >
                  Filtros{stateFilter !== "todos" || category !== "todas" ? " · ativo" : ""}
                  <ChevronDown className={`h-4 w-4 transition-transform ${mapFiltersOpen ? "rotate-180" : ""}`} aria-hidden />
                </button>
                {mapFiltersOpen && (
                <section aria-label="Filtros do mapa" className="mt-2">
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por estado">
                    {stateChips.map((chip) => (
                      <button key={chip.key} type="button" onClick={() => { setStateFilter(chip.key); clearMapFocus(); }} aria-pressed={stateFilter === chip.key} className={chipBtn(stateFilter === chip.key)}>
                        {chip.label}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoria">
                    {categories.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => { setCategory(c); clearMapFocus(); }}
                        aria-pressed={category === c}
                        className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
                          category === c
                            ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                            : "border-[var(--border)] bg-transparent text-[var(--dim)]"
                        }`}
                      >
                        {c !== "todas" && (
                          <TypeIcon
                            kind={iconForCategory(c)}
                            className="mr-1.5 inline-block h-4 w-4 align-[-2px]"
                            style={{
                              color:
                                category === c ? "var(--bg)" : "var(--accent)",
                            }}
                          />
                        )}
                        {c === "todas" ? "Todas as categorias" : c}
                      </button>
                    ))}
                  </div>
                </section>
                )}

                <section aria-label={`Itens de ${AREAS[area].label}`} className="mt-3">
                  <h2 className="text-lg font-extrabold">
                    {AREAS[area].label}{" "}
                    <span className="text-sm font-semibold text-[var(--dim)]">
                      · {areaCounts[area].done}/{areaCounts[area].total - areaCounts[area].lost} feitos
                      {areaCounts[area].lost > 0 ? ` · ${areaCounts[area].lost} perdido(s)` : ""}
                      {" · "}{visible.length} {visible.length === 1 ? "item" : "itens"}
                    </span>
                  </h2>
                  {visible.length === 0 ? (
                    <p className={`mt-3 ${card} text-[var(--dim)]`}>
                      Nada com esses filtros. Troca o estado ou a categoria para ver o resto.
                    </p>
                  ) : (
                    <ul className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
                      {visible.map((item) => (
                        <ItemRow key={item.id} item={item} />
                      ))}
                    </ul>
                  )}
                </section>
              </>
            )}
              </MapListSheet>
            )}
            </aside>
          </div>
        )}

        {tab === "colecionaveis" && (
          <div className="mt-6">
            <section aria-label="Colecionáveis mapeados">
              <h2 className="flex items-center gap-2 text-2xl font-black">
                <Layers className="h-7 w-7 text-[var(--accent)]" aria-hidden />
                Colecionáveis mapeados
              </h2>
              <p className="mt-1 text-base text-[var(--dim)] sm:hidden">
                Toca num item ou pin: o mapa foca só nele. Avanço = pendente mais
                perto. Pin aproximado; a referência exata está na ficha.
              </p>
              <MobileFold label="Como funciona o modo foco e a rota">
              <p className="mt-1 max-w-2xl text-base text-[var(--dim)] sm:block">
                Uma camada por vez no mapa, para não virar confete de pins. Toca num
                item da lista (ou num pin) e o mapa entra em{" "}
                <strong className="text-[var(--text)]">modo foco</strong>: só aquele pin,
                aproximado na área dele. O avanço padrão é a{" "}
                <strong className="text-[var(--text)]">rota por proximidade</strong>:
                Próximo e "Feito — próximo pendente" levam ao pendente mais perto
                do pin atual (dá para trocar para a ordem do guia na barra do foco;
                trocar de região sempre pede confirmação). Pins de colecionável são{" "}
                <strong className="text-[var(--text)]">aproximados por área</strong>{" "}
                (a referência exata — rua, prédio, andar — está na ficha de cada item),
                exceto as subaquáticas, convertidas das coordenadas do jogo. Checklist
                próprio por tipo, salvo junto com o resto do detonado.
              </p>
              </MobileFold>
            </section>

            <label className="mt-3 block sm:hidden">
              <span className="text-sm font-extrabold text-[var(--dim)]">Tipo de colecionável</span>
              <select
                aria-label="Tipo de colecionável"
                value={colType}
                onChange={(e) => {
                  const key = e.target.value as CollectibleType;
                  setColType(key);
                  setColArea(bestAreaForType(key));
                  setColGroup("todos");
                  setColQuery("");
                  clearColFocus();
                }}
                className="mt-1 min-h-12 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 text-base font-extrabold text-[var(--text)]"
              >
                {COLLECTIBLE_TYPES.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.label} ({colDoneByType[t.key].done}/{colDoneByType[t.key].total})
                  </option>
                ))}
              </select>
            </label>
            <nav aria-label="Tipo de colecionável" className="mt-4 hidden flex-wrap gap-2 sm:flex">
              {COLLECTIBLE_TYPES.map((t) => {
                const c = colDoneByType[t.key];
                const active = colType === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setColType(t.key);
                      setColArea(bestAreaForType(t.key));
                      setColGroup("todos");
                      setColQuery("");
                      clearColFocus();
                    }}
                    className={`min-h-11 rounded-full border px-3.5 py-2 text-sm font-extrabold ${
                      active
                        ? "border-transparent text-black"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                    }`}
                    style={active ? { background: t.color } : undefined}
                  >
                    <TypeIcon
                      kind={iconForCollectible(t.key)}
                      className="mr-1.5 inline-block h-4.5 w-4.5 align-[-3px]"
                      style={{ color: active ? "#111111" : t.color }}
                    />
                    {t.label}{" "}
                    <span className={active ? "font-bold" : "font-semibold text-[var(--dim)]"}>
                      {c.done}/{c.total}
                    </span>
                  </button>
                );
              })}
            </nav>

            <section className={`${card} mt-4`} aria-label={`Progresso: ${colTypeInfo.label}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="flex items-center gap-2 text-xl font-black">
                  <TypeIcon
                    kind={iconForCollectible(colTypeInfo.key)}
                    className="h-6 w-6 shrink-0"
                    style={{ color: colTypeInfo.color }}
                  />
                  {colTypeInfo.label}
                </h3>
                <span
                  className="rounded-full px-3 py-1 text-sm font-extrabold text-black"
                  style={{ background: colTypeInfo.color }}
                >
                  {colType === "caixas" ? "Cobertura" : "Meta 100%"}: {colTypeInfo.goal}
                </span>
              </div>
              <MobileFold label="Como funciona" className="mt-2">
                <p className="text-sm leading-relaxed text-[var(--dim)] sm:block">{colTypeInfo.how}</p>
              </MobileFold>
              <div className="mt-3">
                <div className="flex justify-between text-xs font-bold text-[var(--dim)]">
                  <span>{colProgress.text}</span>
                  <span>
                    {Math.min(100, Math.round((colProgress.done / colProgress.goal) * 100))}%
                    {colType === "caixas" ? " da cobertura mapeada" : " da meta"}
                  </span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[var(--border)]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, (colProgress.done / colProgress.goal) * 100)}%`,
                      background: colTypeInfo.color,
                    }}
                  />
                </div>
                {colProgress.done >= colProgress.goal && (
                  <p className="mt-1.5 flex items-center gap-1 text-sm font-extrabold text-[var(--accent)]">
                    <Check className="h-4 w-4" aria-hidden />{" "}
                    {colType === "caixas"
                      ? "Todas as caixas mapeadas abertas."
                      : "Meta do 100% atingida neste tipo."}
                  </p>
                )}
              </div>

              {(colType === "cartas" || colType === "kenton") && (
                <MobileFold label={`Conjuntos — filtrar${colGroup !== "todos" ? `: ${colGroup}` : ""}`} className="mt-3">
                <div className="sm:block">
                  <h4 className="hidden text-sm font-extrabold sm:block">
                    Conjuntos {colType === "cartas" ? "(toca num conjunto para filtrar a lista)" : ""}
                  </h4>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {colGroups.map((g) => {
                      const complete = g.complete;
                      const active = colGroup === g.name;
                      return (
                        <button
                          key={g.name}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setColGroup(active ? "todos" : g.name);
                            setColQuery("");
                            clearColFocus();
                          }}
                          className={`rounded-[var(--radius)] border px-3 py-2.5 text-left ${
                            active
                              ? "border-[var(--accent)] bg-[var(--surface-2)]"
                              : "border-[var(--border)] bg-[var(--surface-2)]"
                          }`}
                        >
                          <span className="flex items-center justify-between gap-2 text-sm font-extrabold leading-tight">
                            {g.name}
                            {complete && <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-label="conjunto completo" />}
                          </span>
                          <span className="mt-0.5 block text-xs font-bold text-[var(--dim)]">
                            {g.unknown > 0 ? (
                              <>
                                {g.done}/{g.total} localizadas · {g.unknown} sem local
                                publicado
                                {complete
                                  ? " · completo"
                                  : g.done === g.total
                                    ? " · só faltam as sem local (100% pede 15 de 18 conjuntos)"
                                    : ` · faltam ${g.total - g.done} localizadas`}
                              </>
                            ) : (
                              <>
                                {g.done}/{g.total}
                                {complete ? " · completo" : ` · faltam ${g.total - g.done}`}
                              </>
                            )}
                          </span>
                          <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
                            <span
                              className="block h-full rounded-full"
                              style={{
                                width: `${g.total ? (g.done / g.total) * 100 : 0}%`,
                                background: complete ? "var(--accent)" : colTypeInfo.color,
                              }}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                </MobileFold>
              )}
            </section>

            <nav aria-label="Região do mapa de colecionáveis" className="mt-4 grid grid-cols-3 gap-2">
              {MAP_AREAS.map((a) => {
                const c = colAreaCounts[a];
                const active = colArea === a;
                return (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={active}
                    onClick={() => { setColArea(a); clearColFocus(); }}
                    className={`rounded-[var(--radius)] border px-2 py-2 text-left sm:px-3 sm:py-2.5 ${
                      active
                        ? "border-[var(--accent)] bg-[var(--surface-2)]"
                        : "border-[var(--border)] bg-[var(--surface)]"
                    }`}
                  >
                    <span className="block text-sm font-extrabold leading-tight sm:text-base">{AREAS[a].label}</span>
                    <span className="mt-0.5 block text-xs font-bold" style={{ color: colTypeInfo.color }}>
                      {c.done}/{c.total}
                      <span className="hidden sm:inline"> {colTypeInfo.label.toLowerCase()}</span>
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-3">
              <StateSegmented
                label={`Filtrar ${colTypeInfo.label} por estado`}
                value={colState}
                onChange={(next) => {
                  setColState(next);
                  clearColFocus();
                }}
              />
            </div>

            <section aria-label={`Mapa de ${colTypeInfo.label} em ${AREAS[colArea].label}`} className="mt-3 scroll-mt-[76px]" ref={colMapRef}>
              <GameMap
                key={colType}
                area={colArea}
                pins={colPins}
                selectedId={colSelectedId}
                selectedKey={colPinKey}
                focusNonce={colFocus.nonce}
                focusZoom={colFocus.zoom}
                onExitFocus={exitColFocus}
                showAllSignal={colShowAllSignal}
                onShowAll={() => clearColFocus()}
                smallPins
                onPick={(id, key) => {
                  const item = COLLECTIBLE_ITEMS.find((i) => i.id === id);
                  if (!item) return;
                  const placeIndex = parsePlaceKey(key ?? null, id);
                  const loc =
                    placeIndex != null
                      ? collectibleLocations(item)[placeIndex]
                      : undefined;
                  if (loc) {
                    resetColRoute();
                    pickCollectibleAt(item, loc);
                  } else {
                    pickCollectible(item);
                  }
                }}
              />
              {!colSelected && (
                <p className="mt-1.5 text-xs font-semibold text-[var(--dim)]">
                  {colPins.length} pins de {colTypeInfo.label.toLowerCase()} em{" "}
                  {AREAS[colArea].label}
                  {colGroup !== "todos" ? ` · ${colGroup}` : ""}
                  {colQuery.trim().length >= 2 ? " · busca" : ""}
                </p>
              )}
            </section>

            {colSelected && (
              <FocusBar
                shareId={colSelected.id}
                title={colSelected.title}
                icon={iconForCollectible(colSelected.type)}
                iconColor={colTypeInfo.color}
                cover={
                  <FichaFoto
                    itemId={colSelected.id}
                    genericKey={colSelected.type}
                    title={colSelected.title}
                    icon={iconForCollectible(colSelected.type)}
                    iconColor={colTypeInfo.color}
                    coverLabel={colTypeInfo.label}
                    variant="cover"
                  />
                }
                summary={
                  colSelectedLocations.length > 1 && colSelectedLoc
                    ? `Local ${colSelectedPlaceIndex + 1} de ${colSelectedLocations.length} — ${colSelectedLoc.name}: ${colSelectedLoc.task}`
                    : colSelected.where
                }
                context={
                  colSelectedLoc
                    ? placeContext(
                        colSelectedLoc.area,
                        colSelectedLoc.x,
                        colSelectedLoc.y,
                        colSelectedLoc.name,
                      )
                    : undefined
                }
                placeNav={
                  colSelectedLocations.length > 1 && colSelectedLoc
                    ? {
                        index: colSelectedPlaceIndex,
                        total: colSelectedLocations.length,
                        name: colSelectedLoc.name,
                        doneCount: placesDoneOf(colSelected.id),
                        onPrev:
                          colSelectedPlaceIndex > 0
                            ? () => {
                                const loc =
                                  colSelectedLocations[
                                    colSelectedPlaceIndex - 1
                                  ];
                                if (loc)
                                  pickCollectibleAt(colSelected, loc, {
                                    keepZoom: true,
                                  });
                              }
                            : undefined,
                        onNext:
                          colSelectedPlaceIndex <
                          colSelectedLocations.length - 1
                            ? () => {
                                const loc =
                                  colSelectedLocations[
                                    colSelectedPlaceIndex + 1
                                  ];
                                if (loc)
                                  pickCollectibleAt(colSelected, loc, {
                                    keepZoom: true,
                                  });
                              }
                            : undefined,
                      }
                    : undefined
                }
                index={colFocusIndex}
                total={colVisible.length}
                positionSub={
                  colRouteMode === "proximidade" ? "rota por proximidade" : "da lista filtrada"
                }
                onPrev={colHasPrev ? colPrevAction : undefined}
                onNext={colHasNext ? colNextAction : undefined}
                onExit={exitColFocus}
                routeMode={colRouteMode}
                onRouteMode={(mode) => {
                  setColRouteMode(mode);
                  resetColRoute();
                }}
                routeInfo={
                  colRouteMode === "proximidade"
                    ? colNearest
                      ? colNearest.cross
                        ? `Sem pendentes deste filtro em ${AREAS[colArea].label}. Próximo destino sugerido: ${colNearest.item.title} em ${AREAS[colNearest.loc.area].label} (${colNearest.pendingThere} pendentes do filtro lá) — trocar de mapa só com a tua confirmação.`
                        : `Próximo pendente mais perto: ${colNearest.item.title} · ${formatPinDistance(colNearest.dist)} (aproximado, entre pins).`
                      : "Sem outro pendente neste filtro — rota esgotada."
                    : "Avanço pela ordem da lista filtrada (ordem do guia)."
                }
                crossPrompt={
                  colPendingCross
                    ? {
                        text: `Próximo pendente fica em ${AREAS[colPendingCross.targetArea].label} (${colPendingCross.place}). Trocar de mapa?`,
                        confirmLabel: `Trocar para ${AREAS[colPendingCross.targetArea].label}`,
                        onConfirm: confirmCrossRegion,
                        onCancel: () => setColPendingCross(null),
                      }
                    : undefined
                }
                doneLabel={
                  stateOf(colSelected.id) === "pendente" &&
                  placeStateOf(colSelected.id, colSelectedPlaceIndex) !==
                    "feito"
                    ? colAdvanceTarget
                      ? colSelected.type === "caixas"
                        ? "Aberta — próxima pendente"
                        : "Feito — próximo pendente"
                      : colSelected.type === "caixas"
                        ? "Marcar como aberta"
                        : "Marcar como feito"
                    : undefined
                }
                onDone={
                  stateOf(colSelected.id) === "pendente" &&
                  placeStateOf(colSelected.id, colSelectedPlaceIndex) !==
                    "feito"
                    ? () => doneAndAdvanceCollectible(colSelected)
                    : undefined
                }
                onUnmark={
                  placeStateOf(colSelected.id, colSelectedPlaceIndex) ===
                  "feito"
                    ? () =>
                        setState.mutate(
                          colSelectedLocations.length > 1
                            ? {
                                itemId: colSelected.id,
                                state: "pendente",
                                placeIndex: colSelectedPlaceIndex,
                              }
                            : { itemId: colSelected.id, state: "pendente" },
                        )
                    : undefined
                }
                unmarkLabel={
                  colSelectedLocations.length > 1
                    ? "Desmarcar este lugar"
                    : colSelected.type === "caixas"
                      ? "Desmarcar como aberta"
                      : "Desmarcar como feito"
                }
                doneDisabled={isSaving(colSelected.id)}
                statusText={
                  stateOf(colSelected.id) === "feito"
                    ? colSelected.type === "caixas"
                      ? "Já marcada como aberta"
                      : "Já marcado como feito"
                    : stateOf(colSelected.id) === "perdi"
                      ? "Marcado como perdido"
                      : colSelectedLocations.length > 1 &&
                          placesDoneOf(colSelected.id) > 0
                        ? `${placesDoneOf(colSelected.id)} de ${colSelectedLocations.length} lugares feitos`
                        : undefined
                }
              />
            )}

            <div>
              {colSelected && (
                <article className={`${card} mt-4`} aria-label={`Ficha: ${colSelected.title}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-sm font-bold text-[var(--dim)]">
                        <TypeIcon
                          kind={iconForCollectible(colSelected.type)}
                          className="h-4.5 w-4.5 shrink-0"
                          style={{ color: colTypeInfo.color }}
                        />
                        {colTypeInfo.label} · {colSelected.group} ·{" "}
                        {collectibleLocations(colSelected)
                          .map((l) => AREAS[l.area].label)
                          .join(" + ")}
                        {colPinLabel.get(colSelected.id)
                          ? ` · pin ${colPinLabel.get(colSelected.id)}`
                          : ""}
                      </p>
                      <h3 className="mt-1 text-2xl font-black leading-tight">{colSelected.title}</h3>
                    </div>
                    <span
                      className="rounded-full px-3 py-1 text-sm font-extrabold text-black"
                      style={{ background: colTypeInfo.color }}
                    >
                      {colSelected.exact
                        ? "Pin exato (coordenadas do jogo)"
                        : colSelected.coordDataset
                          ? "Pin nas coordenadas do dataset (CC BY 4.0)"
                          : colSelected.verified
                            ? "Pin verificado no marco"
                            : "Pin aproximado"}
                    </span>
                  </div>
                  <FichaFoto
                    itemId={colSelected.id}
                    genericKey={colSelected.type}
                    title={colSelected.title}
                    icon={iconForCollectible(colSelected.type)}
                    iconColor={colTypeInfo.color}
                    coverLabel={colTypeInfo.label}
                  />
                  <FichaTexto
                    className="mt-3"
                    text={`O que fazer: ${COLLECTIBLE_FICHA[colSelected.type].fazer}\n100%: ${COLLECTIBLE_FICHA[colSelected.type].cem}`}
                    onde={colSelected.where}
                  />
                  {!colSelected.exact &&
                    !colSelected.verified &&
                    !colSelected.coordDataset &&
                    !colSelected.noLocation && (
                    <p className="mt-2 text-sm text-[var(--dim)]">
                      O pin marca a área; quem te coloca no item é a referência
                      do campo Onde (rua, prédio, andar).
                    </p>
                  )}
                  {colSelected.note && (
                    <div className="mt-3 rounded-[var(--radius)] border border-[var(--amber)] bg-[var(--surface-2)] p-3">
                      <p className="flex items-start gap-2 text-sm font-semibold leading-relaxed">
                        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--amber)]" aria-hidden />
                        {colSelected.note}
                      </p>
                      {colSelectedLocations.length > 1 && (
                        <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
                          Este item tem {colSelectedLocations.length} lugares
                          mapeados (sub-pins com letra) — a lista de lugares
                          abaixo foca cada um e o check é por lugar.
                        </p>
                      )}
                    </div>
                  )}
                  <PlacesList
                    locations={colSelectedLocations}
                    currentIndex={colSelectedPlaceIndex}
                    stateOfPlace={(i) => placeStateOf(colSelected.id, i)}
                    onPick={(i) => {
                      const loc = colSelectedLocations[i];
                      if (loc) {
                        resetColRoute();
                        pickCollectibleAt(colSelected, loc, {
                          keepZoom: true,
                        });
                      }
                    }}
                    onTogglePlace={(i, checked) =>
                      setState.mutate({
                        itemId: colSelected.id,
                        state: checked ? "feito" : "pendente",
                        placeIndex: i,
                      })
                    }
                    isSavingPlace={() => isSaving(colSelected.id)}
                  />
                  <div className="mt-4">
                    <StateButtons
                      item={colSelected}
                      doneVerb={
                        colSelected.type === "caixas"
                          ? {
                              mark: "Marcar como aberta",
                              done: "Aberta — desmarcar",
                            }
                          : undefined
                      }
                    />
                  </div>
                </article>
              )}
            </div>

            <section aria-label={`Buscar e filtrar ${colTypeInfo.label}`} className="mt-5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--dim)]" aria-hidden />
                <input
                  type="search"
                  value={colQuery}
                  onChange={(e) => { setColQuery(e.target.value); clearColFocus(); }}
                  aria-label={`Buscar em ${colTypeInfo.label} (todas as regiões)`}
                  placeholder={`Buscar em ${colTypeInfo.label}: nome, rua, prédio… (todas as regiões)`}
                  className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] py-3 pl-11 pr-3 text-base text-[var(--text)] placeholder:text-[var(--dim)]"
                />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar colecionáveis por estado">
                  {(
                    [
                      { key: "todos", label: "Todos" },
                      { key: "pendente", label: "Pendentes" },
                      { key: "feito", label: "Feitos" },
                      { key: "perdi", label: "Perdi" },
                    ] as Array<{ key: "todos" | ItemState; label: string }>
                  ).map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      aria-pressed={colState === chip.key}
                      onClick={() => { setColState(chip.key); clearColFocus(); }}
                      className={chipBtn(colState === chip.key)}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
                {colGroups.length > 1 && (
                  <label className="flex items-center gap-2 text-sm font-bold text-[var(--dim)]">
                    Grupo
                    <select
                      value={colGroup}
                      onChange={(e) => { setColGroup(e.target.value); clearColFocus(); }}
                      aria-label={`Filtrar ${colTypeInfo.label} por grupo`}
                      className="max-w-[220px] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-sm font-bold text-[var(--text)]"
                    >
                      <option value="todos">Todos os grupos</option>
                      {colGroups.map((g) => (
                        <option key={g.name} value={g.name}>
                          {g.name} ({g.done}/{g.total}
                          {g.unknown > 0 ? ` localizadas, ${g.unknown} sem local` : ""})
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            </section>

            <section aria-label={`Lista de ${colTypeInfo.label}`} className="mt-4">
              <h3 className="text-lg font-extrabold">
                {colQuery.trim().length >= 2
                  ? `Resultados da busca em ${colTypeInfo.label}`
                  : `${colTypeInfo.label} em ${AREAS[colArea].label}`}
                <span className="text-sm font-semibold text-[var(--dim)]">
                  {" "}· {colVisible.length} {colVisible.length === 1 ? "item" : "itens"}
                </span>
              </h3>
              {colVisible.length === 0 ? (
                <p className={`mt-3 ${card} text-[var(--dim)]`}>
                  Nada com esses filtros. Troca a região, o grupo ou limpa a busca.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
                  {colVisible.slice(0, 400).map((item) => {
                    const st = stateOf(item.id);
                    const label = colPinLabel.get(item.id);
                    const locations = collectibleLocations(item);
                    const areaSummary = item.noLocation
                      ? "⚠️ local ainda não publicado pelos guias"
                      : [...new Set(locations.map((l) => AREAS[l.area].label))].join(" + ");
                    const rowInner = (
                      <>
                        <span
                          className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full px-1 text-[11px] font-black"
                          style={{
                            background:
                              st === "feito"
                                ? "var(--surface-2)"
                                : st === "perdi" || item.noLocation
                                  ? "#3a3a3a"
                                  : colTypeInfo.color,
                            color:
                              st === "feito"
                                ? "var(--accent)"
                                : st === "perdi" || item.noLocation
                                  ? "#bbb"
                                  : "#111111",
                          }}
                        >
                          {st === "feito" ? (
                            <Check className="h-4 w-4" aria-hidden />
                          ) : st === "perdi" ? (
                            <X className="h-4 w-4" aria-hidden />
                          ) : item.noLocation ? (
                            <span aria-hidden>⚠️</span>
                          ) : (
                            (label ?? "•")
                          )}
                        </span>
                        <PhotoThumb
                          itemId={item.id}
                          icon={iconForCollectible(item.type)}
                          iconColor={colTypeInfo.color}
                        />
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block break-words text-base font-bold leading-snug ${
                              st !== "pendente" ? "text-[var(--dim)] line-through" : ""
                            }`}
                          >
                            {item.title}
                            <PlacesBadge
                              done={placesDoneOf(item.id)}
                              total={locations.length}
                              complete={st === "feito"}
                            />
                          </span>
                          <span className="block break-words text-sm leading-snug text-[var(--dim)]">
                            {item.group} · {areaSummary} · {item.where}
                          </span>
                        </span>
                        {!item.noLocation && (
                          <ChevronRight className="h-5 w-5 shrink-0 text-[var(--dim)]" aria-hidden />
                        )}
                      </>
                    );
                    return (
                      <li key={item.id} data-anchor={`row-col-${item.id}`} className="flex scroll-mt-24 items-stretch">
                        <label
                          className="flex cursor-pointer items-center px-3"
                          aria-label={
                          st === "feito"
                            ? `Desmarcar ${item.title}`
                            : `Marcar ${item.title} como feito`
                        }
                        >
                          <input
                            type="checkbox"
                            checked={st === "feito"}
                            disabled={isSaving(item.id)}
                            onChange={(e) =>
                              setState.mutate({
                                itemId: item.id,
                                state: e.target.checked ? "feito" : "pendente",
                              })
                            }
                            className="h-6 w-6 accent-[#2ee6a8]"
                          />
                        </label>
                        {item.noLocation ? (
                          // Sem local publicado: sem pin e sem botão de foco,
                          // para não mandar o jogador para um lugar inventado.
                          <div
                            className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-2"
                            aria-label={`${item.title}: local ainda não publicado pelos guias, sem pin no mapa`}
                          >
                            {rowInner}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => pickCollectible(item)}
                            aria-pressed={colSelectedId === item.id}
                            className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-2 text-left"
                          >
                            {rowInner}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              {colVisible.length > 400 && (
                <p className="mt-2 text-sm text-[var(--dim)]">
                  Mostrando os primeiros 400 — usa a busca ou o filtro de grupo para
                  estreitar.
                </p>
              )}
            </section>
          </div>
        )}


        {tab === "operacoes" && (
          <div className="mt-6 space-y-6">
            <CatalogSection
              title="Operações ilegais, bancos e cofres grandes"
              focusRequest={catalogFocus?.tab === "operacoes" ? catalogFocus : null}
              onEnterFocus={(itemId) => enterFocusNav({ surface: "catalogo", itemId }, "operacoes")}
              onExitFocus={() => consumeFocusNav("catalogo", "operacoes")}
              onClearFocus={() => consumeFocusNav("catalogo", "operacoes")}
              visitTab="operacoes"
              onVisit={recordCatalogVisit}
              onOpenItem={openCatalogFromSearch}
              intro="A economia criminal do GTA 6 é assaltar e vender para um receptador: não há empresas compráveis nem renda passiva. Operações são esconderijos de gangues para invadir e pegar os itens-chave; bancos pequenos abrem no capítulo 3 e os cofres grandes ficam atrás do spoiler do capítulo 4."
              layers={[
                {
                  key: "operacoes", label: "Operações ilegais", color: "#ff5a4e",
                  goal: "39/39 (sem folga)", goalCount: 39,
                  how: "São 39 operações em 9 gangues (mais 1 da Ultimate Edition, fora do 100%), com 96 itens-chave no total: 30 armas únicas, 19 veículos, 8 relógios e 39 cofres ⚠️ (um guia conta 9 relógios). Limpar é pegar todos os itens-chave — matar os guardas sem pegar não conta, e não precisa ser numa visita só. O valor do saque só foi publicado para umas 24 das 39 ⚠️; onde falta, a ficha avisa. Troféu Pest Control: limpar 1 operação de cada gangue. Nada é perdível: depois de limpa, os guardas e o saque vendável voltam, mas os itens-chave não.",
                },
                {
                  key: "bancos", label: "Bancos pequenos", color: "#2ee6a8",
                  goal: "14/14 (parte dos 22 assaltos a banco)", goalCount: 14,
                  how: "14 bancos pequenos, que abrem no capítulo 3 depois de Credit Check (a missão que entrega o Dye Pack Jammer). Entre de máscara, renda o saguão, esvazie a gaveta e o cofre e venda as notas marcadas para a Yasmani. Os valores das fichas são faixas relatadas pelos guias ⚠️, sem número oficial.",
                },
                {
                  key: "vaults", label: "Cofres grandes", color: "#ffb340",
                  goal: "8/8 (sem folga)", goalCount: 8,
                  how: "8 cofres grandes em Vice City, de US$ 65 mil a US$ 205 mil cada, e dá para repetir. Eles só abrem durante a entrega do carro-forte, no fim do capítulo 4. Troféu Maximum Withdrawal: assaltar 5 e escapar.",
                },
              ]}
              stateOf={stateOf}
              placeStateOf={placeStateOf}
              placesDoneOf={placesDoneOf}
              placeNeeded={placeNeeded}
              nextNeededPlace={nextNeededPlace}
              onSetState={catalogSetState}
              onSetPlaceState={catalogSetPlaceState}
              isSaving={isSaving}
              spoilers={spoilers}
              onRevealSpoiler={(k) => toggleSpoiler(k)}
            />

            <section className={card} aria-label="Receptadores">
              <h2 className="flex items-center gap-2 text-2xl font-black">
                <TypeIcon kind="fence" className="h-7 w-7 shrink-0 text-[var(--amber)]" />
                Receptadores — onde o saque vira dinheiro
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
                Não existe lavagem separada nem renda passiva: narcóticos, joias e notas
                marcadas só viram dinheiro vendendo a um dos 7 receptadores (5 de mercadorias +
                Randy e Moses para carros). Do capítulo 3 em diante a regra é simples:{" "}
                <strong className="text-[var(--text)]">narcóticos → Tyrone; joias e notas
                marcadas → Yasmani</strong>. Metas de receptação do 100%:{" "}
                <strong className="text-[var(--text)]">US$ 250 mil em notas marcadas ·
                US$ 100 mil em narcóticos · US$ 100 mil em joias · US$ 200 mil em
                veículos</strong>.
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {[
                  ["Brian", "Galpão em Key Lento (código 7700) · capítulo 1, Lab Fees", "Muito baixo", "Muito baixo", "Muito baixo", "Caixa de entrega, pagamento depois"],
                  ["Donnie", "Trailer em Key Lento · capítulo 1, Clean Up After Donnie", "Baixo", "Muito baixo", "Muito baixo", "Caixa de entrega, pagamento depois"],
                  ["Dunk", "Trailer em Port Gellhorn · capítulo 2, Slam Dunk", "Baixo", "Baixo", "Muito baixo", "Porta-malas, BuckMe depois"],
                  ["Tyrone", "Apartamento em La Perle · capítulo 3, Here, Kitty Kitty", "Alto", "Médio", "Médio", "Na hora"],
                  ["Yasmani", "Smoke shop em Little Cuba · capítulo 3, Boobie Time", "Médio", "Alto", "Alto", "Na hora (BuckMe)"],
                  ["Moses (carros)", "Watkins Auto Parts, Port Gellhorn · capítulo 2", "—", "—", "—", "Carros sem rastreador; 1º registro grátis"],
                  ["Randy (carros)", "Leonida Auto World, Balsero · capítulo 3", "—", "—", "—", "Só Wish List; ~US$ 30–35 mil por supercarro limpo ⚠️"],
                ].map(([name, where, narc, jewels, bills, pay]) => (
                  <li key={name} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] p-3">
                    <p className="font-extrabold">{name}</p>
                    <p className="mt-0.5 text-sm text-[var(--dim)]">{where}</p>
                    <p className="mt-1.5 text-sm">
                      Narcóticos <strong>{narc}</strong> · Joias <strong>{jewels}</strong> ·
                      Notas marcadas <strong>{bills}</strong>
                    </p>
                    <p className="mt-0.5 text-sm text-[var(--dim)]">Pagamento: {pay}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm text-[var(--dim)]">
                Brian e Donnie fecham durante o capítulo 1 ⚠️ (guias divergem se é de vez ou
                temporário; Dunk some e volta). Com a Yasmani aberta, dá para deixar bens em
                qualquer garagem e escolher o comprador — e o parceiro pode vender por você.
                Exemplo de diferença: um estoque de narcóticos de US$ 9.600 rendeu US$ 9.600
                com a Yasmani e US$ 4.800 com o Dunk.
              </p>
            </section>
          </div>
        )}

        {tab === "armas" && (
          <div className="mt-6">
            <CatalogSection
              title="Armas"
              focusRequest={catalogFocus?.tab === "armas" ? catalogFocus : null}
              onEnterFocus={(itemId) => enterFocusNav({ surface: "catalogo", itemId }, "armas")}
              onExitFocus={() => consumeFocusNav("catalogo", "armas")}
              onClearFocus={() => consumeFocusNav("catalogo", "armas")}
              visitTab="armas"
              onVisit={recordCatalogVisit}
              onOpenItem={openCatalogFromSearch}
              intro="Duas coleções diferentes: as 66 armas padrão do menu Progress (quaisquer 50 fecham a meta do 100%) e as variantes únicas de nome amarelo — permanentes, não modificáveis e fora dessa conta, exceto as 30 que são itens-chave das operações."
              layers={[
                {
                  key: "armas-unicas", label: "Únicas/lendárias", color: "#ffd166",
                  goal: "coleção opcional (30 são itens-chave)",
                  pinNoun: "armas únicas com pin",
                  how: "Variantes únicas de nome amarelo: permanentes (retire de volta no armário de armas de qualquer Ammu-Nation depois de morte ou prisão), valem para Jason e Lucia e não dá para modificar. 93 das 118 têm pin no local de obtenção: as 31 de operações pinam na operação (a ficha abre a operação), as de vitrine pinam na loja e as escondidas, no ponto do mundo. As 25 sem pin são recompensa de missão/Ultimate Edition ou ainda não têm local/endereço publicado ⚠️ — filtra pelo grupo para ver. Arma só de missão está avisada na ficha, sem pin inventado em local livre. Duas são perdíveis de coleção: a Donnie's H&L .38 (capítulo 1) e uma do capítulo 4, atrás do spoiler. Nenhuma afeta o 100% nem troféus.",
                },
                {
                  key: "armas-padrao", label: "Padrão (66)", color: "#7ac7ff",
                  goal: "50 de 66 quaisquer", goalCount: 50,
                  how: "53 armas de fogo, 9 de corpo a corpo e 4 explosivos. Só segurar a arma já registra — pegar de um inimigo caído conta, então dá para pular as mais caras (lançadores de US$ 12 mil a US$ 16 mil, metralhadoras de US$ 10 mil a US$ 15 mil). Vendidas nas lojas da camada Lojas de armas: os guias não detalham o estoque de cada loja (3 tipos — Standard, Expanded e Hunting — e parte abre conforme você compra), então a ficha de cada arma leva às lojas sem inventar estoque. Exceção confirmada: a Duke 556 vende na Chuck's Tackle & Shot, em Key Lento. ⚠️ Heavy-Duty Blade e Pool Cue ainda não têm local publicado. A Hawk & Little Morgan é da Ultimate Edition e não prejudica a meta dos 50.",
                },
                {
                  key: "lojas-armas", label: "Lojas de armas", color: "#8be9a8",
                  goal: "15 lojas/estandes com âncora publicada",
                  pinNoun: "lojas de armas",
                  how: "Pins de área nas lojas com âncora publicada nos guias (prédio vizinho, carta atrás da loja, bairro). A ficha de cada loja lista a vitrine única vendida ali e avisa que o estoque padrão varia por loja e por tipo — confira na prateleira. Lojas citadas só pelo nome, sem endereço publicado, não ganharam pin para não inventar ponto.",
                },
              ]}
              stateOf={stateOf}
              placeStateOf={placeStateOf}
              placesDoneOf={placesDoneOf}
              placeNeeded={placeNeeded}
              nextNeededPlace={nextNeededPlace}
              onSetState={catalogSetState}
              onSetPlaceState={catalogSetPlaceState}
              isSaving={isSaving}
              spoilers={spoilers}
              onRevealSpoiler={(k) => toggleSpoiler(k)}
            />
          </div>
        )}

        {tab === "garagem" && (
          <div className="mt-6 space-y-6">
            <section className={card} aria-label="Plano de garagem">
              <h2 className="flex items-center gap-2 text-2xl font-black">
                <Car className="h-6 w-6 text-[var(--accent)]" aria-hidden /> Teu plano de garagem
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
                Decidido em conversa: vende Chino + Tulip (após escanear com o
                WAiNK) e registra Nightlight, Kamacho e Windsor. A garagem Del Rio
                já te dá uma vaga grátis e o Cheetah 1010 dá outra (Southside
                Storage, Salton, código 1010) — a Mitchell Auto Center
                (US$ 5.000 / US$ 4.000 Gold) só entra se algum registro travar por
                falta de vaga.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <h3 className="font-extrabold text-[var(--accent)]">Manter / registrar</h3>
                  <ul className="mt-2 space-y-2 text-sm leading-relaxed">
                    {[
                      ["vc-windsor", "Windsor Bourbon", "registrar US$ 9.500"],
                      ["vc-nightlight", "Nightlight Schafter", "registrar US$ 3.650"],
                      ["vc-kamacho", "Gunrunner Kamacho", "registrar US$ 6.700"],
                    ].map(([id, name, note]) => {
                      const item = ITEMS.find((i) => i.id === id);
                      return (
                        <li key={id} className="flex items-center justify-between gap-2 rounded-lg bg-[var(--surface-2)] px-3 py-2">
                          <span><strong>{name}</strong> · {note}</span>
                          {item && (
                            <button type="button" onClick={() => openItem(item)} className="shrink-0 text-xs font-extrabold text-[var(--accent)]">
                              ver no mapa
                            </button>
                          )}
                        </li>
                      );
                    })}
                    <li className="rounded-lg bg-[var(--surface-2)] px-3 py-2"><strong>Sultan do Moses</strong> · registrar US$ 1.600 — Standout único, <strong>não vender</strong></li>
                    <li className="rounded-lg bg-[var(--surface-2)] px-3 py-2"><strong>Dominator Firebug (nitro)</strong> · registrar US$ 2.950 — único, <strong>não vender</strong></li>
                    <li className="rounded-lg bg-[var(--surface-2)] px-3 py-2"><strong>Growler da Vanessa</strong> · já é teu; garagem Del Rio grátis liberada</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-extrabold text-[var(--coral)]">Vender (após escanear com WAiNK)</h3>
                  <ul className="mt-2 space-y-2 text-sm leading-relaxed">
                    {[
                      ["vc-chino", "Cherry Bomb Chino", "US$ 13.695"],
                      ["vc-tulip", "Pink Gin Tulip", "US$ 6.325"],
                    ].map(([id, name, note]) => {
                      const item = ITEMS.find((i) => i.id === id);
                      return (
                        <li key={id} className="flex items-center justify-between gap-2 rounded-lg bg-[var(--surface-2)] px-3 py-2">
                          <span><strong>{name}</strong> · vender por {note}</span>
                          {item && (
                            <button type="button" onClick={() => openItem(item)} className="shrink-0 text-xs font-extrabold text-[var(--accent)]">
                              ver no mapa
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-4 rounded-lg border border-[var(--accent)] px-3 py-3 text-sm leading-relaxed">
                    <p className="font-extrabold">A conta fecha:</p>
                    <p className="mt-1">
                      US$ 20.020 (vendas) − 3.650 (Nightlight) − 6.700 (Kamacho) −
                      9.500 (Windsor) = <strong className="text-[var(--accent)]">sobra US$ 170</strong>
                    </p>
                    <p className="mt-1 text-[var(--dim)]">
                      Sultan (1.600) e Firebug (2.950) ficam para a próxima grana —
                      joalherias da Yasmani pagam isso numa ida.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[var(--radius)] border border-[var(--amber)] bg-[var(--surface)] p-4 sm:p-5" aria-label="Decisão do Cheetah 1010">
              <h2 className="text-xl font-black text-[var(--amber)]">Cheetah 1010 — decisão pendente (tua)</h2>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-base leading-relaxed">
                <li>Lê o post 1010 logo após Dealer's Choice.</li>
                <li>Fotografa os 5 murais (pins 20–24 de Vice City).</li>
                <li>Pega o Cheetah na Southside Storage (código 1010, pin 25).</li>
                <li>Decide: <strong>vender sem registrar</strong> por US$ 16.775–22.950 ⚠️ (guias divergem) ou <strong>registrar</strong> por até US$ 32.750 e ficar com ele.</li>
              </ol>
              <p className="mt-2 text-sm text-[var(--dim)]">
                A vaga grátis da Southside fica de qualquer jeito. Vender o Cheetah
                pagaria Sultan + Firebug e ainda sobraria para a Mitchell, se um dia precisar.
              </p>
            </section>

            <section className={card} aria-label="Avisos de registro">
              <h2 className="text-xl font-black">Avisos antes de registrar/vender</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed">
                <li>Registrar <strong>repinta e apaga o acabamento especial</strong> (camo do Kamacho, rosa da Tulip) e o Standout perde o nome especial na lista.</li>
                <li><strong>Escaneia com o WAiNK antes de vender</strong> qualquer Standout — conta para a coleção e vendido some para sempre.</li>
                <li>Roubos de ATM com o guincho do Kamacho só depois do <strong>Dye Pack Jammer</strong> (capítulo 3, após Credit Check).</li>
                <li>Registro exige vaga livre; a taxa aparece no WAiNK (US$ 800–100.000 no jogo todo, geralmente maior que a venda). O 1º registro no Moses é grátis.</li>
                <li>Carro sem rastreador registra no Moses (cap. 2); rastreador padrão no Pay 'n' Spray (cap. 3); keyless com Key Cloner.</li>
                <li>Garagens no jogo: 21 no total ⚠️ (8 compráveis, 4 de história e 9 de bônus/edições — guias divergem no que incluir na conta). Compráveis de US$ 5.000 a 50.000 (total US$ 200 mil; Gold −20%).</li>
              </ul>
            </section>

            <section className={card} aria-label="Veículos: os 277 modelos comuns">
              <h2 className="text-2xl font-black">Veículos — 277 modelos comuns + 280 Standouts</h2>
              <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
                O banco do menu Progress tem 557 entradas: <strong className="text-[var(--text)]">277
                modelos comuns</strong> (157 carros, 29 motos/bikes, 28 embarcações, 16 aeronaves e 47
                de serviço) + <strong className="text-[var(--text)]">280 Standouts</strong> únicos.
                O 100% pede <strong className="text-[var(--text)]">200 dos 277 modelos comuns escaneados
                com o WAiNK</strong> (barcos e aeronaves contam; Standouts não) e{" "}
                <strong className="text-[var(--text)]">US$ 200 mil em veículos vendidos</strong> a
                receptadores. Troféu Whip It Good aos 100 escaneados. Não há concessionária: todo carro para
                guardar é roubado primeiro e registrado depois, com vaga livre.
              </p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-base leading-relaxed">
                <li><strong>Sem rastreador</strong> → Moses (Port Gellhorn), desde o capítulo 2; o 1º registro é grátis.</li>
                <li><strong>Rastreador padrão</strong> → Pay 'n' Spray, desde o início do capítulo 3. Registrar remove o rastreador.</li>
                <li><strong>Rastreador avançado</strong> → só após o job do Mamba GT do Randy (capítulo 3 ou 4 ⚠️ — guias divergem); antes, só a Wish List dele aceita.</li>
                <li>Carro sem chave ou com segurança avançada exige o <strong>Key Cloner</strong> (capítulo 3). O Slim Jim abre os comuns desde o capítulo 2.</li>
                <li>Ao registrar um Standout, o nome único vira o nome comum do modelo — escaneia antes (coleção WAiNK) e pensa antes de tunar.</li>
              </ul>
              <h3 className="mt-4 font-extrabold">Carros raros têm seção própria</h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                A <strong className="text-[var(--text)]">Lista do Randy</strong> (19 entregáveis + 3
                disputados), os <strong className="text-[var(--text)]">281 Standouts</strong> em 25
                conjuntos e o <strong className="text-[var(--text)]">álbum WAiNK dos 277 modelos
                base</strong> (meta de 200 scans para o 100%) estão na seção{" "}
                <button type="button" onClick={() => goTab("carros", { top: true })} className="font-extrabold text-[var(--accent)]">
                  Carros raros
                </button>
                , com pins, fichas e checklist. Os teus checks de Standout foram junto — nada se perdeu.
              </p>
            </section>

            <CatalogSection
              title="Garagens e casas"
              items={ALL_CATALOG_ITEMS}
              focusRequest={catalogFocus?.tab === "garagem" ? catalogFocus : null}
              onEnterFocus={(itemId) => enterFocusNav({ surface: "catalogo", itemId }, "garagem")}
              onExitFocus={() => consumeFocusNav("catalogo", "garagem")}
              onClearFocus={() => consumeFocusNav("catalogo", "garagem")}
              visitTab="garagem"
              onVisit={recordCatalogVisit}
              onOpenItem={openCatalogFromSearch}
              intro="As garagens compráveis são as únicas propriedades à venda (app Vice City Real Estate, depois de Daily Driver); as casas da história vêm de graça com as missões — as dos capítulos 4 e 5 ficam atrás do spoiler. Os carros para encher as vagas estão em Carros raros."
              layers={[
                {
                  key: "garagens", label: "Garagens e casas", color: "#8be9a8",
                  goal: "8 compráveis (Little Boxes)", goalCount: 8,
                  how: "8 compráveis, da Mitchell (US$ 5.000) à Atlantic Court (US$ 50.000): total de US$ 200 mil, ou US$ 160 mil com BuckMe Gold ⚠️ (guias divergem sobre o que libera o desconto: US$ 100 mil no Family Savings ou avanço na história). Mais 4 grátis da história (8 vagas) e as secretas/bônus — Del Rio (código 92665) e Southside (código 1010) são perdíveis no capítulo 3. São 21 garagens no total ⚠️ e 5 casas da história, nenhuma comprável.",
                },
              ]}
              stateOf={stateOf}
              placeStateOf={placeStateOf}
              placesDoneOf={placesDoneOf}
              placeNeeded={placeNeeded}
              nextNeededPlace={nextNeededPlace}
              onSetState={catalogSetState}
              onSetPlaceState={catalogSetPlaceState}
              isSaving={isSaving}
              spoilers={spoilers}
              onRevealSpoiler={(k) => toggleSpoiler(k)}
            />
          </div>
        )}

        {tab === "carros" && (
          <div className="mt-6 space-y-6">
            <section className={card} aria-label="Carros raros: visão geral">
              <h2 className="flex items-center gap-2 text-2xl font-black">
                <KeyRound className="h-6 w-6 text-[var(--accent)]" aria-hidden /> Carros raros
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
                Quatro coleções num lugar só: a <strong className="text-[var(--text)]">Lista do Randy</strong>{" "}
                (roubar e entregar por dinheiro), os <strong className="text-[var(--text)]">Standouts</strong>{" "}
                (versões únicas nomeadas, em ponto fixo), os{" "}
                <strong className="text-[var(--text)]">veículos especiais</strong> (spawns kitados de modelo
                base, tipo as picapes com snorkel dos vídeos — não são Standouts) e o{" "}
                <strong className="text-[var(--text)]">álbum WAiNK</strong> dos 277 modelos base — é
                dele que sai a meta de <strong className="text-[var(--text)]">200 scans do 100%</strong>.
                Pin sólido = coordenada dos arquivos do jogo; pin tracejado = coordenada convertida do
                mapa comunitário ⚠️ (pode errar por 70–130 m — a ficha traz a referência do lugar).
              </p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-base leading-relaxed">
                <li>Escaneia antes de roubar: o WAiNK mostra modelo, ferramenta de acesso, tracker, valor de venda e custo de registro.</li>
                <li><strong>Nunca entregue um Standout ao Randy</strong> — entrega uma cópia comum do mesmo modelo e guarda a versão única.</li>
                <li>Standout não conta para os 200 do álbum; modelo comum do mesmo carro, sim.</li>
              </ul>
            </section>

            <CatalogSection
              title="Carros raros"
              items={ALL_CATALOG_ITEMS}
              focusRequest={catalogFocus?.tab === "carros" ? catalogFocus : null}
              onEnterFocus={(itemId) => enterFocusNav({ surface: "catalogo", itemId }, "carros")}
              onExitFocus={() => consumeFocusNav("catalogo", "carros")}
              onClearFocus={() => consumeFocusNav("catalogo", "carros")}
              visitTab="carros"
              onVisit={recordCatalogVisit}
              onOpenItem={openCatalogFromSearch}
              intro="Lista do Randy para entregar, Standouts para colecionar, veículos especiais para pegar e registrar e o álbum de modelos base para escanear. Marca cada carro quando entregar, descobrir ou escanear — o progresso fica salvo."
              layers={[
                {
                  key: "randy", label: "Lista do Randy", color: "#fb923c",
                  goal: "entregar os 19 confirmados", goalCount: 19,
                  pinNoun: "carros da lista",
                  how: "Como funciona: a lista abre na missão Clonin' Keys, Makin' Gs (capítulo 3), que instala o Key Cloner no celular (Settings > Third-Party Plugins, dentro da garagem dos Hathaway Apartments, em Ocean Beach). A lista fica em Mapa > Robberies > Randy's Wish List e no quadro da Leonida Auto World, em Balsero — é lá que entrega (o Thrax vai para a garagem da missão). Qualquer cópia comum do modelo conta, em qualquer ordem, com Jason ou Lucia; fale com o Randy após cada entrega para receber a próxima dica (carro de dica só spawna depois da dica). Pagamento = valor do WAiNK da cópia menos o dano, mais bônus de condição se chegar impecável: US$ 5.000, US$ 7.500 ou US$ 10.000 conforme o carro — repara no posto em frente à loja antes de entregar e clone a chave em vez de quebrar o vidro. Tracker avançado (ícone vermelho) chama a polícia se dirigir devagar: mantém a velocidade em vias largas. Registrar ou entregar: antes do job do Mamba GT, carro com tracker avançado NÃO registra (Pay 'n' Spray recusa; só o Randy compra, e só modelo da lista); depois de entregar o Mamba GT e receber a ligação do Randy, qualquer Pay 'n' Spray registra pagando a taxa do WAiNK + vaga livre — e registrar uma cópia NÃO risca a lista, só entregar risca. Nunca entregue a versão Standout (única) de um modelo. Contagem ⚠️: os guias falam em 15, 16, 17, 19, 20, 21 ou 22 conforme onde param de contar, e os '20' têm composições diferentes entre guias — aqui vão os 19 entregáveis confirmados (núcleo de 16 + Coquette D10, Mamba GT e Thrax) e os 3 disputados riscados no quadro (Neon, Carbonizzare, Cypher), sem inventar um 20º carro. A recompensa final da questline fica atrás do spoiler do capítulo 4, no fim desta seção.",
                },
                {
                  key: "standouts", label: "Standouts (281)", color: "#c792ff",
                  goal: "coleção: 280 no Progress + 1 GTA+ (sem meta de 100%)",
                  pinNoun: "Standouts",
                  how: "Como funciona: Standout é a versão única e nomeada de um modelo base, em spawn fixo (garagem, container, telhado, doca) ou como recompensa — nunca aparece no trânsito. São 280 no menu Progress (Map > Progress > Vehicles > Standout) em 25 conjuntos, mais 1 do GTA+ (Venturas BLVD Elegy); 9 são da Ultimate Edition e vêm sinalizados na ficha. Escanear com o WAiNK ou dirigir uma vez já registra na coleção — não precisa ficar com o carro. Para ficar: repinte (respray obrigatório), pague a taxa e tenha vaga livre (máximo de 18 registrados); ao registrar, o nome único some e vira o nome do dono, e a pintura original se perde no respray (restauração ⚠️ incerta entre guias). Barcos e helicópteros não registram; recompensa sem spawn não volta se vender/destruir sem registrar. Não contam para o 100% (a IGN afirma o contrário, sem corroboração ⚠️) nem têm troféu próprio — mas descobrir os 16 Girlypop libera o cheat Neon Jungle. Registro/venda na ficha são os valores publicados; onde falta, está marcado ⚠️ e o scan do WAiNK decide. Dois itens ficam fora dos conjuntos ⚠️: o '97 Penumbra FF (homenagem, não é Standout) e o Hauners Ridgway (candidato a modelo base militar). As picapes kitadas de modelo base que os vídeos chamam de indestrutíveis (Karin Contender da garagem de Gloriana Key e Sandking XT da casa sobre palafitas) NÃO são Standouts — ficam na camada Veículos especiais, aqui ao lado.",
                },
                {
                  key: "especiais", label: "Veículos especiais", color: "#2ee6a8",
                  goal: "pegar e registrar as picapes especiais",
                  pinNoun: "veículos especiais",
                  how: "Como funciona: são spawns fixos já kitados de modelo base — os carros que os vídeos chamam de \u201cindestrutíveis\u201d. NÃO são Standouts (sem nome único, fora dos 281) e aparecem também no trânsito/álbum; o que vale aqui é o spawn garantido já com snorkel e preparação. Leva o Key Cloner (capítulo 3), escaneia no WAiNK para ver alarme e tracker daquela cópia (varia ⚠️) e registra no Pay 'n' Spray com vaga livre — sem registrar, o carro some ao se afastar. Com snorkel atravessa água funda; com o guincho da Wasteland Off-Road (Bodywork > Towing) arranca ATM da parede. Nenhuma é literalmente indestrutível: aguentam muita pancada, mas destroem. Escanear conta para o álbum WAiNK (marca lá também).",
                },
                {
                  key: "album", label: "Álbum WAiNK (277)", color: "#8be9a8",
                  goal: "escanear 200 de 277 modelos base (100%)", goalCount: 200,
                  how: "Como funciona: o 100% pede 200 dos 277 modelos base escaneados com o WAiNK (a pé: D-pad ↑, mire e segure R1/RB, de perto). Só escanear basta — não precisa roubar, dirigir, registrar nem vender — e cada modelo conta uma vez, em Progress > Vehicles. Standouts NÃO contam: escaneie a versão comum. Como só há 157 carros base, pelo menos 43 não-carros são obrigatórios (motos, barcos, aeronaves e serviço contam igual). Nada é perdível: o progresso durante a história conta retroativamente e dá para fechar em free-roam depois dos créditos. Método rápido: rua movimentada escaneando o fluxo e trocando de região quando repetir (supercarros em Ocean Beach, vans/caminhões em Port Gellhorn, básicos em Key Lento, helicópteros nos telhados com H, barcos nas marinas). São 269 nomes confirmados por categoria e 8 slots ⚠️ sem nome publicado — nenhum nome inventado aqui; confere no teu Progress. Troféu Whip It Good aos 100 veículos descobertos. A meta de US$ 200 mil em veículos vendidos a fences é linha separada do 100%: escanear não vende nada.",
                },
              ]}
              stateOf={stateOf}
              placeStateOf={placeStateOf}
              placesDoneOf={placesDoneOf}
              placeNeeded={placeNeeded}
              nextNeededPlace={nextNeededPlace}
              onSetState={catalogSetState}
              onSetPlaceState={catalogSetPlaceState}
              isSaving={isSaving}
              spoilers={spoilers}
              onRevealSpoiler={(k) => toggleSpoiler(k)}
            />

            {spoilers.has("cap-4") ? (
              <section className={card} aria-label="Recompensa final da lista do Randy">
                <h2 className="text-xl font-black">Fim da lista do Randy — Delivery Day</h2>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-base leading-relaxed text-[var(--dim)]">
                  <li><strong className="text-[var(--text)]">Delivery Day</strong> (missão final, Jason e Lucia): escolha dirigir o Mamba GT ou o Thrax, siga o Randy até o porto/ferry em Millport e defenda o comboio. Paga <strong className="text-[var(--text)]">US$ 25.000</strong> e desbloqueia o troféu <strong className="text-[var(--text)]">Supply &amp; Demand</strong>.</li>
                  <li>Cerca de um dia depois, o Randy liga (Collect the Tempesta): você recebe a <strong className="text-[var(--text)]">Tempesta customizada do Raul</strong> e a garagem <strong className="text-[var(--text)]">Domestic Timbers</strong> em Balsero (1 vaga, grátis). ⚠️ Guias divergem se a Tempesta vem já registrada ou custa US$ 11.600 para registrar. É carro único: se vender, não volta.</li>
                  <li>No caminho: roubar a Banshee do showroom dá o troféu Capital/Capitol Offense ⚠️ (grafia diverge).</li>
                </ul>
              </section>
            ) : (
              <SpoilerPanel
                title="Recompensa final da lista do Randy — capítulo 4"
                description="O Delivery Day e o que o Randy entrega no fim da questline ficam atrás do spoiler do capítulo 4."
                revealLabel="Revelar spoilers do capítulo 4"
                onReveal={() => toggleSpoiler("cap-4")}
              />
            )}
          </div>
        )}

        {tab === "dinheiro" && (
          <div className="mt-6 space-y-6">
            <section className={card} aria-label="Regras do dinheiro">
              <h2 className="flex items-center gap-2 text-2xl font-black">
                <PiggyBank className="h-6 w-6 text-[var(--accent)]" aria-hidden /> Regras do dinheiro
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed">
                <li>Bolso carrega até <strong>US$ 20.000 por personagem</strong> e some tudo ao morrer/ser preso (bolsas no carro também; carro apreendido). Deposita em ATM sempre que passar por um.</li>
                <li>Conta corrente: US$ 15.000 (cap. 1) → 100.000 (após Coffee Break) → 500.000 (cap. 3) → 2.000.000 (cap. 4).</li>
                <li><strong>Family Savings</strong>: metas de 5.000 → 15.000 → 100.000 → 2.000.000, <strong>sem saque</strong>. É o cofre do melhor final.</li>
                <li>Joias, narcóticos e cédulas marcadas ficam em bolsas até receptar; cada receptador paga taxas próprias por tipo.</li>
              </ul>
              <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
                Registra teu saldo e vê quanto falta para os US$ 2M no{" "}
                <button type="button" onClick={() => goTab("personagem", { top: true })} className="font-extrabold text-[var(--accent)]">
                  acompanhamento do Family Savings (aba Personagem)
                </button>.
              </p>
            </section>
            {MONEY.map((m, mi) =>
              m.chapter.startsWith("Capítulo 4") && !spoilers.has("cap-4") ? (
                <SpoilerPanel
                  key={m.chapter}
                  title="Capítulo 4 em diante — contém spoilers"
                  description="Os métodos de dinheiro do capítulo 4 em diante citam missões futuras, então ficam atrás do mesmo bloqueio do capítulo 4."
                  revealLabel="Revelar spoilers do capítulo 4"
                  onReveal={() => toggleSpoiler("cap-4")}
                />
              ) : (
                <section key={m.chapter} data-anchor={`dinheiro-${mi}`} className={`${card} scroll-mt-24 ${highlightAnchor === `dinheiro-${mi}` ? "outline outline-2 outline-[var(--accent)]" : ""}`} aria-label={`Dinheiro: ${m.chapter}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="text-xl font-black">{m.chapter}</h2>
                    <span className="rounded-full bg-[var(--surface-2)] px-3 py-1 text-sm font-bold text-[var(--accent)]">
                      Melhor: {m.best} · {m.pay}
                    </span>
                  </div>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-base leading-relaxed text-[var(--dim)]">
                    {m.methods.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                </section>
              ),
            )}
          </div>
        )}

        {tab === "atividades" && (
          <div className="mt-6 space-y-6">
            <CatalogSection
              title="Atividades"
              focusRequest={catalogFocus?.tab === "atividades" ? catalogFocus : null}
              onEnterFocus={(itemId) => enterFocusNav({ surface: "catalogo", itemId }, "atividades")}
              onExitFocus={() => consumeFocusNav("catalogo", "atividades")}
              onClearFocus={() => consumeFocusNav("catalogo", "atividades")}
              visitTab="atividades"
              onVisit={recordCatalogVisit}
              onOpenItem={openCatalogFromSearch}
              intro="Corridas, provas contra o relógio, tiro, sinuca, campos, fliperamas, academias, pesca e os 80 desafios. Drones Top Fun (42), meditações e os cartões de caça do Bret já estão mapeados em Colecionáveis."
              items={EXPANSION_ITEMS}
              layers={[
                { key: "corridas", label: "Corridas únicas", color: "#ffb340", goal: "vencer 30 de 40 ⚠️", goalCount: 30,
                  how: "40 corridas únicas em 6 locais ⚠️ (alguns guias contam 39 — a disputada é a Rallycross Loop, em Gellhorn). Vencer abre a próxima do mesmo local; repetir a mesma não conta. Troféu Earn Cash, Not Kudos ao vencer 20. O cheat Repair Vehicle libera com 10 primeiros lugares somando Gellhorn, Mud Club e Boone. Nenhuma corrida é de barco ou avião." },
                { key: "race-challenges", label: "Provas contra o relógio", color: "#7ac7ff", goal: "ouro em 10 de 13", goalCount: 10,
                  how: "13 provas sozinho, com medalha de bronze, prata ou ouro (ícone azul no mapa do jogo). O 100% pede ouro em 10 das 13. ⚠️ Nem todos os tempos de ouro foram publicados — a ficha de cada prova traz o que já saiu. Para asfalto, Nagasaki SFB 1000 preparada com Boost; para terra, Maibatsu Sanchez preparada (Dirt Merchants, em Port Gellhorn)." },
                { key: "tiro", label: "Estandes de tiro", color: "#ff5a4e", goal: "42/42 ouros (sem folga)", goalCount: 42,
                  how: "Griffin, em Balsero (18 ouros), e Rodgers, no nordeste de Port Gellhorn (24 ouros) — os 42 são obrigatórios para o 100%, sem folga. Passe de US$ 5 e aluguel de US$ 10 por desafio bastam para o ouro. Cada desafio aumenta o Focus para sempre. Para farmar Focus rápido, repita o nível iniciante do curso Market. Troféu The Shootist (prata)." },
                { key: "sinuca", label: "Sinuca", color: "#2ee6a8", goal: "vencer 5 de 7 oponentes", goalCount: 5,
                  how: "17 mesas no total (as sem oponente são treino grátis) e 7 com oponente valendo aposta. Vencer 5 oponentes diferentes fecha a meta do 100%. ⚠️ Os valores das apostas variam entre guias (US$ 5 a US$ 100). Vencer também aumenta o Focus." },
                { key: "campos", label: "Golfe & minigolfe", color: "#a3e635", goal: "minigolfe: jogar 2 de 3", goalCount: 2,
                  how: "Minigolfe conta para o 100%: termine uma rodada em 2 dos 3 campos, sem precisar vencer. Golfe completo (Leaf Links, 9 buracos; Mount Hailes, 18) não conta para o 100% — só aumenta o Focus." },
                { key: "fliperamas", label: "Video games", color: "#c084fc", goal: "iniciar 4/4", goalCount: 4,
                  how: "4 jogos em 31 fliperamas (15 de Bang For Your Buck e 16 de Street Trash III), mais o console JoySystem em casa — que some no capítulo 2 e volta no capítulo 3. Iniciar cada jogo uma vez fecha a meta do 100%; terminar todos os níveis de um deles dá o troféu Stick Fiddler." },
                { key: "academias", label: "Academias", color: "#f472b6", goal: "Strength/Cardio nível 4 nos dois",
                  how: "9 academias em Vice City e Vice Beach, mais os pesos grátis na casa do Jason. A mensalidade é única e vale para os dois personagens. Strength e Cardio caem se ficar sem treinar (veja as janelas no app Fitness); Focus não treina na academia e não cai. Troféu Personal Best: Strength nível 4 nos dois ao mesmo tempo." },
                { key: "pesca", label: "Pesca (Cal + raro)", color: "#38bdf8", goal: "5 desafios do Cal", goalCount: 5,
                  how: "Pesque e solte: peixe não vende. Vara grátis no píer atrás da casa do Jason; iscas no Chuck's Tackle & Shot e nas Ammu-Nations com ícone de peixe. As 35 espécies estão na aba Animais e contam para os 100 animais estudados do 100% — a pesca em si não tem meta própria." },
                { key: "challenges", label: "Desafios (80)", color: "#ffd166", goal: "70 de 80", goalCount: 70,
                  how: "80 desafios em 8 categorias de 10 (menu Progress > Challenges), abertos desde o início e dá para fazer depois da história. Completar 50 dá o troféu One Last Thing; 70 fecha a meta do 100%; os 80 liberam o cheat do jato Hauners P-996 Lazer. Cada categoria libera um cheat de veículo aos 5 e outro aos 10 desafios (só funcionam depois da história). Dá para pular os 10 piores." },
              ]}
              stateOf={stateOf}
              placeStateOf={placeStateOf}
              placesDoneOf={placesDoneOf}
              placeNeeded={placeNeeded}
              nextNeededPlace={nextNeededPlace}
              onSetState={catalogSetState}
              onSetPlaceState={catalogSetPlaceState}
              isSaving={isSaving}
              spoilers={spoilers}
              onRevealSpoiler={(k) => toggleSpoiler(k)}
              onNavigateTab={(t) => goTab(t, { top: true })}
            />

            <section className={card} aria-label="Basquete, drones, caça e meditação">
              <h2 className="text-2xl font-black">Basquete, drones, caça e meditação</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-[var(--dim)]">
                <li><strong className="text-[var(--text)]">Basquete:</strong> sem partidas — pegar a bola ao lado da cesta e arremessar. Acertar em <strong className="text-[var(--text)]">90 cestas distintas</strong> (de 100) fecha a meta do 100%; cada cesta aumenta o Focus para sempre. Distribuição: Vice-Dale 49, Mariana 18, Leonard 14, Kelly 14 e Lummox 5 ⚠️ (outro guia distribui diferente). 1ª cesta: quintal da casa do Jason. Filtro no jogo: Map &gt; Exploration &gt; Points of Interest.</li>
                <li><strong className="text-[var(--text)]">Drones Top Fun:</strong> 42 provas em 14 vans, <strong className="text-[var(--text)]">42/42 sem folga</strong> — já mapeados em <button type="button" onClick={() => goTab("colecionaveis", { top: true })} className="font-extrabold text-[var(--accent)]">Colecionáveis &gt; Drones</button>.</li>
                <li><strong className="text-[var(--text)]">Caça do Bret:</strong> 15 cartões de caça (Target Decks), <strong className="text-[var(--text)]">15/15 sem folga</strong>, só Jason — mapeados em <button type="button" onClick={() => goTab("colecionaveis", { top: true })} className="font-extrabold text-[var(--accent)]">Colecionáveis &gt; Cartões do Bret</button>. Caça livre: vender carcaças Good/Pristine ao Bret (valores divergem ⚠️).</li>
                <li><strong className="text-[var(--text)]">Meditação:</strong> 18 sessões em 10 locais, 15/18 para o 100% — em <button type="button" onClick={() => goTab("colecionaveis", { top: true })} className="font-extrabold text-[var(--accent)]">Colecionáveis &gt; Meditações</button>. Aumenta o Focus para sempre.</li>
                <li><strong className="text-[var(--text)]">Stunts:</strong> 397 no total, misturando os 4 tipos (300 para o 100%, troféu aos 250) — em <button type="button" onClick={() => goTab("colecionaveis", { top: true })} className="font-extrabold text-[var(--accent)]">Colecionáveis</button> (saltos, pontes, knife flights, base jumps).</li>
              </ul>
            </section>

            <section className={card} aria-label="O que não existe como minigame">
              <h2 className="text-2xl font-black">O que NÃO existe (não procura)</h2>
              <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
                Sem táxi dirigível (Paradise Taxi/RydeMe são transporte que você <em>pega</em>),
                vigilante de polícia, paramédico, bombeiro, guincho como trabalho, entregador, caça a
                recompensas repetível, tênis jogável (as quadras são cenário ⚠️), dardos, boliche jogável
                (o Kingpin Bowling é local de roubo), cassino e cartas, triatlo e clube da luta repetível
                (há 1 luta de backyard wrestling em Hamlet que dá a Luchador Mask). Trabalho pago é por contatos:
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {[
                  ["Moses — carros roubados", "Capítulo 2 · Watkins Auto Parts, Port Gellhorn", "US$ 1.000 a US$ 6.300 por carro ⚠️ (guias divergem)"],
                  ["Randy — Wish List de luxo", "Capítulo 3 · precisa do Key Cloner", "US$ 30.000 ou mais por carro impecável ⚠️ (valor relatado)"],
                  ["Kyle McKittrick — pulverização e químicos", "Capítulo 2 · fazenda (anúncio no Starlet Motel)", "US$ 400, depois US$ 1.000"],
                  ["Tyrone — ataques a laboratórios", "Capítulo 3 · 14 laboratórios", "US$ 2.000 a US$ 2.500 por laboratório"],
                  ["Bret — caça", "Capítulo 2 · só Jason", "Cartões somam cerca de US$ 94.460, mais armas e a caminhonete"],
                  ["Kenton — mergulho de tesouro", "Capítulo 1 · Island Dreams, Key Lento", "Conjunto completo paga muito mais que peças soltas"],
                  ["Yago — corridas de rua", "Capítulo 3 · Vice City", "Prêmio por corrida (veja a camada Corridas)"],
                  ["Pilot Pete — voos de entrega", "Capítulo 4 (atrás do spoiler)", "Cerca de US$ 92.000 no total ⚠️ (valor relatado)"],
                ].map(([name, when, pay]) => (
                  <li key={name} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-2)] p-3">
                    <p className="font-extrabold">{name}</p>
                    <p className="mt-0.5 text-sm text-[var(--dim)]">{when}</p>
                    <p className="mt-1 text-sm">{pay}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm text-[var(--dim)]">
                Esses trabalhos contam para as 100 tarefas opcionais do 100%. O guincho do
                Kamacho serve para roubar caixas eletrônicos e para o desafio Cop Tow — não há trabalho de reboque.
              </p>
            </section>
          </div>
        )}

        {tab === "animais" && (
          <div className="mt-6 space-y-6">
            <CatalogSection
              title="Animais — compêndio de 255"
              focusRequest={catalogFocus?.tab === "animais" ? catalogFocus : null}
              onEnterFocus={(itemId) => enterFocusNav({ surface: "catalogo", itemId }, "animais")}
              onExitFocus={() => consumeFocusNav("catalogo", "animais")}
              onClearFocus={() => consumeFocusNav("catalogo", "animais")}
              visitTab="animais"
              onVisit={recordCatalogVisit}
              onOpenItem={openCatalogFromSearch}
              intro="Menu Progress > Animals: 255 entradas em 8 abas, com mapa de habitats nas 6 regiões. Registrar é estudar o animal vivo com o binóculo (zoom com ↑ até aparecer Study e segure R1/RB), sem matar. O 100% pede quaisquer 100. Das 216 espécies nomeadas, 18 têm pin no local específico (únicos do Bret, Karkinos, pontos de pesca do Cal) e 198 têm pin na área do habitat principal (pântano, mata, cidade, mar) — procure ao redor do pin. As 39 entradas ainda sem nome publicado ficam sem pin, para você marcar conforme estudar."
              items={EXPANSION_ITEMS}
              layers={[
                { key: "animais", label: "Compêndio (255)", color: "#a3e635", goal: "estudar 100 de 255", goalCount: 100, pinNoun: "animais com habitat",
                  how: "Caça 61 · Aves 60 · Peixes 35 · Gatos e cachorros 34 · Outros 23 · Mamíferos 18 · Aquáticos 18 · Répteis e anfíbios 6. Cada raça de pet, peixe e variante rara de cor é uma entrada. Rota rápida: pets nas cidades, aves nos pântanos e na costa, animais de caça nas matas do Mount Kalaga. ⚠️ Peixes: guias divergem se dá para estudar nadando perto ou só pescando — pescar é o caminho seguro, e nenhum peixe é necessário para fechar os 100. ⚠️ Animal de zoológico ou oceanário conta? Sem confirmação — estude os selvagens. Desafios Zoologist (20 animais) e Encyclopedia (100) acompanham o progresso." },
                { key: "snapmatic", label: "Snapmatic Animals", color: "#ffb340", goal: "8 únicos (Legendary Hunter)", goalCount: 8, pinNoun: "caçadas Snapmatic",
                  how: "As caçadas únicas do Bret: 8 no registro dele, mais o Golf Course Alligator e 2 secretos sem pista — 11 no total ⚠️ (guias divergem se os 3 extras entram na conta oficial). Pagamentos de até US$ 28.250 (o crocodilo). Sem a dica do Bret no Snapmatic, o animal não aparece — os secretos são a exceção. Troféu Fair Game no primeiro animal único." },
              ]}
              stateOf={stateOf}
              placeStateOf={placeStateOf}
              placesDoneOf={placesDoneOf}
              placeNeeded={placeNeeded}
              nextNeededPlace={nextNeededPlace}
              onSetState={catalogSetState}
              onSetPlaceState={catalogSetPlaceState}
              isSaving={isSaving}
              spoilers={spoilers}
              onRevealSpoiler={(k) => toggleSpoiler(k)}
              onNavigateTab={(t) => goTab(t, { top: true })}
            />
          </div>
        )}

        {tab === "eventos" && (
          <div className="mt-6 space-y-6">
            <CatalogSection
              title="Eventos & Estilo"
              focusRequest={catalogFocus?.tab === "eventos" ? catalogFocus : null}
              onEnterFocus={(itemId) => enterFocusNav({ surface: "catalogo", itemId }, "eventos")}
              onExitFocus={() => consumeFocusNav("catalogo", "eventos")}
              onClearFocus={() => consumeFocusNav("catalogo", "eventos")}
              visitTab="eventos"
              onVisit={recordCatalogVisit}
              onOpenItem={openCatalogFromSearch}
              intro="Personagens secundários (Strangers & Freaks), encontros aleatórios e os 79 estilos descobertos. Lojas, salões e estúdios estão resumidos abaixo das camadas. Missões com ícone de ampulheta são cronometradas: faça quando aparecerem, porque somem se você ignorar."
              items={EXPANSION_ITEMS}
              layers={[
                { key: "strangers", label: "Strangers & Freaks", color: "#c084fc", goal: "8 cadeias (troféu)", goalCount: 8,
                  how: "25 cadeias listadas aqui ⚠️ (guias contam de 15 a 25, conforme o que cada um considera personagem secundário). Perdíveis: as 2 tarefas da Shirley (capítulo 1), Race Against Yago (capítulo 3, cronometrada — ícone de ampulheta) e a Shayna ⚠️ (capítulo disputado entre guias). O troféu pede completar 8 cadeias, mas o jogo não diz quais contam; Andy, Billy, Kenton, Randy e Tyrone têm troféu próprio e não contam para esse. O Halifax é da história principal, não é personagem secundário. As cadeias do capítulo 4 ficam atrás do spoiler." },
                { key: "styles", label: "Estilos descobertos (79)", color: "#f472b6", goal: "70 de 79", goalCount: 70,
                  how: "13 estilos do Jason e 15 da Lucia (revistas escaneadas com o WAiNK), 17 revistas de tatuagem (mapeadas em Colecionáveis, mesmo checklist) e 34 relógios de luxo (pickups dourados, a maioria dentro das operações de gangue). Com 10 relógios libera o cheat de avançar o tempo; com 20, o de pausar a hora. Dá para pular 9 estilos e nada é perdível para sempre." },
              ]}
              stateOf={stateOf}
              placeStateOf={placeStateOf}
              placesDoneOf={placesDoneOf}
              placeNeeded={placeNeeded}
              nextNeededPlace={nextNeededPlace}
              onSetState={catalogSetState}
              onSetPlaceState={catalogSetPlaceState}
              isSaving={isSaving}
              spoilers={spoilers}
              onRevealSpoiler={(k) => toggleSpoiler(k)}
              onNavigateTab={(t) => goTab(t, { top: true })}
            />

            <section className={card} aria-label="Encontros aleatórios">
              <h2 className="text-2xl font-black">Encontros aleatórios</h2>
              <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
                De 70 a 103 documentados ⚠️ (guias divergem sobre o que conta como encontro e o que já é missão de personagem secundário). Sem ícone até acontecer: ouça gritos, sirenes ou tiros e use o Focus para apontar a direção do som. Muitos têm escolha com recompensas diferentes e afetam o Criminal Profile, o Focus,
                dinheiro, armas ou veículos. Exemplos: a queda do Sahara (chantagem de US$ 37.500), a armadilha
                do sofá que vira a caçada Manhunt em Hyde Island, a perseguição furry em Crosstown (21h–4h,
                a partir do capítulo 3), o tigre no Manatee Motel, o Gene pelado em Ocean Beach (relógio de
                luxo) e o Iguana Contest (aumenta o Focus). Não têm meta própria no 100% nem troféu dedicado.
              </p>
            </section>

            <section className={card} aria-label="Lojas, salões e estúdios">
              <h2 className="text-2xl font-black">Lojas, salões e estúdios</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-[var(--dim)]">
                <li><strong className="text-[var(--text)]">Roupa:</strong> 67 lojas ⚠️ (um guia conta 37, por outro critério de contagem) em 5 tipos — Casual &amp; Street 17 (Slinger, This/That, Mid, Suburban, Urban Legendz, Drip Drops, Stock 305 Ultimate), Sportswear 11, Formal 10 (Nola/Tucci), Souvenir &amp; Swimwear 24, Thrift 5. Calçados: 17 (Flip Flop House, Podium Sports, Callus, WHS). Item mais caro relatado: Nola Finery, US$ 4.249.</li>
                <li><strong className="text-[var(--text)]">Salões:</strong> 18 barbearias e salões (corte de US$ 35 a US$ 65 ⚠️ — valores relatados). Cortes padrão são iguais em todo lugar; os exclusivos variam por salão. O primeiro é o Barnacle Beauties, em Key Lento.</li>
                <li><strong className="text-[var(--text)]">Tatuagem:</strong> 11 estúdios, cada um com um estilo próprio (o The Inked Mermaid, em Key Lento, é o primeiro; o Electric Fang é da Ultimate Edition). Preços relatados de US$ 110 a cerca de US$ 1.975 ⚠️, com faixa geral de até US$ 14.500.</li>
                <li><strong className="text-[var(--text)]">Grillz:</strong> aba nos estúdios de tatuagem, de US$ 1.260 a US$ 22.000 (o Full Gold &amp; Diamond Bejeweled é a customização mais cara do jogo). Piercings ficam nas mesmas abas.</li>
                <li><strong className="text-[var(--text)]">Guarda-roupa:</strong> troque de roupa em casa ou no provador; dá para salvar favoritos e levar 5 conjuntos no porta-malas do carro registrado ⚠️ (15 favoritos salvos). Máscara ou lenço de pescoço esconde o rosto e ajuda com a polícia — o primeiro comum é o Reel Neck Gaiter, cerca de US$ 35 no Chuck's Tackle &amp; Shot.</li>
              </ul>
            </section>

            <section className={card} aria-label="Extras: meteoritos, Leonida Man e SOS Island">
              <h2 className="text-2xl font-black">Extras</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-[var(--dim)]">
                <li><strong className="text-[var(--text)]">Meteoritos:</strong> fragmentos com brilho roxo ⚠️ (um guia diz vermelho), mais visíveis à noite; Focus e detector de metais ajudam. <strong className="text-[var(--text)]">O total oficial é desconhecido</strong> ⚠️ — contagens publicadas vão de 36 a 319 e nenhuma é oficial. Ficam fora do 100%; vendem por US$ 50 em penhor ou para o Kenton. Cratera inicial: acampamento a leste do Mount Kalaga.</li>
                <li><strong className="text-[var(--text)]">Leonida Man:</strong> não é NPC — é um conjunto de 30 veículos Standout. Ver em <button type="button" onClick={() => goTab("carros", { top: true })} className="font-extrabold text-[var(--accent)]">Carros raros &gt; Standouts</button>.</li>
                <li><strong className="text-[var(--text)]">SOS Island:</strong> ⚠️ sem detalhe confirmado nos guias (há um meteorito relatado numa ilha SOS em Leonida Bay). Não trate como colecionável fechado.</li>
              </ul>
            </section>
          </div>
        )}

        {tab === "personagem" && (
          <div className="mt-6 space-y-6">
            <section className={card} aria-label="Stats dos personagens">
              <h2 className="flex items-center gap-2 text-2xl font-black">
                <Heart className="h-6 w-6 text-[var(--accent)]" aria-hidden /> Stats — Jason e Lucia
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
                3 atributos por personagem (app Fitness), até o nível 4.{" "}
                <strong className="text-[var(--text)]">Strength</strong> (pesos → vida máxima + dano
                corpo a corpo) e <strong className="text-[var(--text)]">Cardio</strong> (esteira, bike, saco de pancada,
                correr, pedalar e nadar — aumenta a stamina) <strong className="text-[var(--text)]">caem</strong>{" "}
                se pular as janelas de treino. <strong className="text-[var(--text)]">Focus</strong>{" "}
                (duração do Combat Focus, câmera lenta L3+R3) sobe com estande de tiro, golfe, sinuca,
                pesca, basquete, meditação e derrubadas não-letais — e <strong className="text-[var(--text)]">não cai</strong>.
                Treinar em dupla sobe os dois; proteína depois corta a recuperação.
              </p>
            </section>

            <CatalogSection
              title="Bônus permanentes"
              focusRequest={catalogFocus?.tab === "personagem" ? catalogFocus : null}
              onEnterFocus={(itemId) => enterFocusNav({ surface: "catalogo", itemId }, "personagem")}
              onExitFocus={() => consumeFocusNav("catalogo", "personagem")}
              onClearFocus={() => consumeFocusNav("catalogo", "personagem")}
              visitTab="personagem"
              onVisit={recordCatalogVisit}
              onOpenItem={openCatalogFromSearch}
              intro="Aumentos permanentes que não caem com o tempo. ⚠️ Guias contam de 5 a 12 bônus — aqui vão todos os nomeados, com os dois estandes de tiro separados. O perdível do capítulo 1 vem marcado como perdido para você; desmarque se tiver pegado."
              items={EXPANSION_ITEMS}
              layers={[
                { key: "bonus", label: "Bônus permanentes", color: "#2ee6a8", goal: "coleção opcional (não bloqueia 100%)",
                  how: "⚠️ Guias divergem se cada bônus vale para os dois personagens ou só para quem executa — confira a tela de atributos depois de cada um. Nenhum bônus bloqueia o 100% nem troféus. O item do capítulo 4 fica atrás do spoiler." },
              ]}
              stateOf={stateOf}
              placeStateOf={placeStateOf}
              placesDoneOf={placesDoneOf}
              placeNeeded={placeNeeded}
              nextNeededPlace={nextNeededPlace}
              onSetState={catalogSetState}
              onSetPlaceState={catalogSetPlaceState}
              isSaving={isSaving}
              spoilers={spoilers}
              onRevealSpoiler={(k) => toggleSpoiler(k)}
              onNavigateTab={(t) => goTab(t, { top: true })}
            />

            <section className={card} aria-label="Criminal Profile">
              <h2 className="text-2xl font-black">Criminal Profile</h2>
              <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
                5 níveis por personagem: <strong className="text-[var(--text)]">Professional →
                Hardened → Violent → Psycho → Irredeemable</strong>. Melhora (rumo a Professional) com
                furtividade, derrubadas não-letais, ameaçar sem ferir, desativar alarme, destruir fitas,
                fugir antes da polícia e gentilezas; piora com tiros na cabeça, matar civis, polícia ou
                testemunhas e destruição gratuita. Os 4 primeiros são reversíveis jogando limpo;{" "}
                <strong className="text-[var(--coral)]">Irredeemable é permanente</strong> (só save
                antigo resolve) — o aviso de que está perto do Irredeemable é o último alerta. Melhor final pede
                Professional nos dois (detalhe atrás do spoiler na aba Final). Troféu Actions Speak
                Louder: 500 ações que movem o perfil.
              </p>
            </section>

            <section className={card} aria-label="Relacionamento Hot Together">
              <h2 className="text-2xl font-black">Relacionamento — rumo ao Hot Together</h2>
              <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
                4 níveis: Running on Empty → Not So Hot → Crazy in Love →{" "}
                <strong className="text-[var(--text)]">Hot Together (4/4)</strong>, requisito do
                melhor final. Sobe com: cumprimentar e conversar, andar de mãos dadas (segure R2/RT), abraço e
                beijo, abrir a porta do carro, dar comida e bebida, comprar roupas um para o outro,
                atividades em dupla (minigolfe, sinuca, academia, mergulho, dançar), crimes juntos
                bem-sucedidos, responder mensagens e ligações, fazer check-in, dormir ao mesmo tempo e
                depositar no Family Savings. Desce ignorando mensagens, passando tempo separados (o
                check-in reinicia o contador), falhando um trabalho juntos ou batendo no parceiro.{" "}
                <strong className="text-[var(--text)]">Precisa dos dois lados</strong> — alterna de
                personagem (segurar → + R1/RB). Impulso grande: a Old Goliath, a figueira gigante no noroeste de
                Ambrosia (Magnolia Rd com Sycamore Ave) — leve os dois com uma faca e entalhe J+L.
                ⚠️ Os impulsos do capítulo 1 (reparos na casa, colar de US$ 475) já passaram para você.
              </p>
            </section>

            <SavingsTracker onNavigateTab={(t) => goTab(t, { top: true })} />
          </div>
        )}

        {tab === "trofeus" && (
          <div className="mt-6 space-y-6">
            <section className="rounded-[var(--radius)] border-2 border-[var(--coral)] bg-[var(--surface)] p-4 sm:p-5" aria-label="Aviso de cheats">
              <h2 className="flex items-center gap-2 text-xl font-black text-[var(--coral)]">
                <TriangleAlert className="h-6 w-6" aria-hidden /> Cheats desativam troféus e salvamento
              </h2>
              <p className="mt-1 text-base leading-relaxed text-[var(--dim)]">
                Os 61 cheats ⚠️ só funcionam <strong className="text-[var(--text)]">depois de
                terminar a história</strong> e cumprir o requisito de cada um. Usar qualquer um{" "}
                <strong className="text-[var(--text)]">desliga troféus/conquistas e o salvamento</strong>{" "}
                até sair ou recarregar um save limpo. Salva antes, sempre.
              </p>
            </section>
            <CatalogSection
              title="Troféus & Cheats"
              focusRequest={catalogFocus?.tab === "trofeus" ? catalogFocus : null}
              onEnterFocus={(itemId) => enterFocusNav({ surface: "catalogo", itemId }, "trofeus")}
              onExitFocus={() => consumeFocusNav("catalogo", "trofeus")}
              onClearFocus={() => consumeFocusNav("catalogo", "trofeus")}
              visitTab="trofeus"
              onVisit={recordCatalogVisit}
              onOpenItem={openCatalogFromSearch}
              intro="Os 55 troféus (1 platina, 2 ouro, 6 prata e 46 bronze; nenhum online e nenhum perdível confirmado ⚠️), cada um com atalho para a aba que ajuda, e os 61 cheats com código e requisito. Troféus de história dos capítulos 4 e 5 ficam atrás do bloqueio de spoiler."
              items={EXPANSION_ITEMS}
              layers={[
                { key: "trofeus", label: "Troféus (55)", color: "#ffd166", goal: "platina: 55/55", goalCount: 55,
                  how: "Platina de umas 200 horas (história de 60 a 80h e 100% em umas 100h), dificuldade 4 de 10, sem nível de dificuldade para escolher nem medalhas de missão. 28 troféus são ocultos. ⚠️ No Xbox, guias divergem: 55 conquistas ou 54 mais uma especial. ⚠️ O Positive Mental Attitude pode ser perdível por causa do convite de meditação do capítulo 1 — ainda em disputa entre guias." },
                { key: "cheats", label: "Cheats (61)", color: "#ff5a4e", goal: "desbloquear os 61", goalCount: 61,
                  how: "10 de jogador, 11 de combate, 21 de veículos, 3 de ambiente e 16 filtros de tela ⚠️ (um guia conta 62 no total). Para ativar: ↑ pega o celular, segure L1/LB, aperte R1/RB e digite a sequência no D-Pad. Marque aqui os que já desbloqueou — o requisito conta desde já, mas o uso só funciona depois de terminar a história." },
              ]}
              stateOf={stateOf}
              placeStateOf={placeStateOf}
              placesDoneOf={placesDoneOf}
              placeNeeded={placeNeeded}
              nextNeededPlace={nextNeededPlace}
              onSetState={catalogSetState}
              onSetPlaceState={catalogSetPlaceState}
              isSaving={isSaving}
              spoilers={spoilers}
              onRevealSpoiler={(k) => toggleSpoiler(k)}
              onNavigateTab={(t) => goTab(t, { top: true })}
            />
          </div>
        )}

        {tab === "cem" && (
          <div className="mt-6 space-y-6">
            <section className={card} aria-label="Seu progresso">
              <h2 className="text-xl font-black">Seu progresso</h2>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div><dt className="text-xs text-[var(--dim)]">Segredos</dt><dd className="font-black">{totals.done}/{totals.total - totals.lost}</dd></div>
                <div><dt className="text-xs text-[var(--dim)]">Colecionáveis</dt><dd className="font-black">{colDoneTotal}/{colTotalAll}</dd></div>
                <div><dt className="text-xs text-[var(--dim)]">Metas conferíveis</dt><dd className="font-black">{cemLinesMet}/22</dd></div>
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={openPendingMap} className="min-h-11 rounded-xl bg-[var(--accent)] px-3 text-sm font-extrabold text-[var(--on-accent)]">Ver pendentes no mapa</button>
                <button type="button" onClick={() => goTab("colecionaveis")} className="min-h-11 rounded-xl border border-[var(--border)] px-3 text-sm font-extrabold">Checklist de colecionáveis</button>
              </div>
            </section>
            <section className={card} aria-label="Resumo dos 100%">
              <h2 className="flex items-center gap-2 text-2xl font-black">
                <Trophy className="h-6 w-6 text-[var(--accent)]" aria-hidden /> 100% — 35 itens, nenhum perdível
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">
                Pesos: História 50% · Tarefas 27% · Exploração 20% · Descoberta 3%.
                A lista (Progress &gt; Stats) só aparece depois dos créditos, mas tudo
                feito antes conta. Completar rende o troféu de ouro{" "}
                <strong className="text-[var(--text)]">A Long Road</strong>. ⚠️ Um guia
                conta 34 itens; a maioria, 35. Tempo estimado: 100 a 200 horas ⚠️ (estimativa dos guias).
              </p>
              <p className="mt-2 text-base leading-relaxed">
                <strong>Itens sem folga</strong> (exigem tudo): 39 operações, 22 assaltos a banco,
                7 Payday Loans, 8 cofres grandes, 33 descobertas subaquáticas, 2 playlists, 42 ouros
                de tiro, 42 drones, 4 videogames e os 15 cartões de caça do Bret. O resto tem folga
                generosa — cartas só pedem 15 dos 18 conjuntos e stunts, 300 de 397.
              </p>
              <p className="mt-2 text-sm text-[var(--dim)]">
                100% não é platina: são 54 troféus no total (55 com a platina ⚠️ — guias divergem na contagem do Xbox), incluindo limpar a névoa do mapa, as 8 cadeias de personagens secundários e as 18 meditações.
              </p>
            </section>
            {COMPLETION.map((g, gi) => (
              <section key={g.title} aria-label={g.title}>
                <h2 className="text-xl font-black">{g.title}</h2>
                <ul className="mt-2 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] sm:hidden">
                  {g.rows.map((r, ri) => {
                    const target = completionTarget(r.line);
                    const anchor = `cem-${gi}-${ri}`;
                    return (
                      <li
                        key={r.line}
                        data-anchor={anchor}
                        className={`scroll-mt-24 px-3 py-3 ${highlightAnchor === anchor ? "outline outline-2 outline-[var(--accent)]" : ""}`}
                      >
                        <button
                          type="button"
                          onClick={() => goTab(target, { top: true })}
                          aria-label={`${r.line}: precisa ${r.need}. Abrir ${tabInfo(target).label}`}
                          className="block w-full text-left"
                        >
                          <span className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-base font-bold text-[var(--accent)] underline decoration-dotted underline-offset-4">{r.line}</span>
                            <span className="text-sm font-extrabold text-[var(--accent)]">{r.need}</span>
                          </span>
                          <span className="mt-1 block text-sm leading-relaxed text-[var(--dim)]">{r.note}</span>
                          <span className="mt-0.5 block text-xs font-bold text-[var(--dim)]">
                            Abrir {tabInfo(target).label} →
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-2 hidden overflow-x-auto rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] sm:block">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border)] text-[var(--dim)]">
                        <th className="px-3 py-2 font-bold">Item</th>
                        <th className="px-3 py-2 font-bold">Necessário</th>
                        <th className="px-3 py-2 font-bold">Folga / observação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {g.rows.map((r, ri) => (
                        <tr key={r.line} data-anchor={`cem-${gi}-${ri}`} className={`scroll-mt-24 border-b border-[var(--border)] last:border-0 align-top ${highlightAnchor === `cem-${gi}-${ri}` ? "outline outline-2 outline-[var(--accent)]" : ""}`}>
                          <td className="px-3 py-2.5 font-bold">
                            <button
                              type="button"
                              onClick={() => goTab(completionTarget(r.line), { top: true })}
                              aria-label={`${r.line}: precisa ${r.need}. Abrir ${tabInfo(completionTarget(r.line)).label}`}
                              className="text-left font-bold text-[var(--accent)] underline decoration-dotted underline-offset-4"
                            >
                              {r.line}
                            </button>
                          </td>
                          <td className="px-3 py-2.5 font-semibold text-[var(--accent)]">{r.need}</td>
                          <td className="px-3 py-2.5 text-[var(--dim)]">{r.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
            <p className="text-sm text-[var(--dim)]">
              Todos os colecionáveis abaixo estão mapeados um a um, com checklist e
              progresso contra a meta, na aba{" "}
              <button type="button" onClick={() => goTab("colecionaveis", { top: true })} className="font-extrabold text-[var(--accent)] underline">
                Colecionáveis
              </button>
              .
            </p>
            <section aria-label="Colecionáveis e quantidades">
              <h2 className="text-xl font-black">Colecionáveis — totais e quanto o 100% pede</h2>
              <ul className="mt-2 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] sm:hidden">
                {COLLECTIBLES.map((r) => (
                  <li key={r.type} className="px-3 py-3">
                    <p className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-base font-bold">{r.type}</span>
                      <span className="text-sm font-semibold text-[var(--dim)]">
                        {r.total} no jogo ·{" "}
                        <span className="font-extrabold text-[var(--accent)]">{r.need} p/ 100%</span>
                      </span>
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{r.note}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-2 hidden overflow-x-auto rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] sm:block">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-[var(--dim)]">
                      <th className="px-3 py-2 font-bold">Tipo</th>
                      <th className="px-3 py-2 font-bold">Total no jogo</th>
                      <th className="px-3 py-2 font-bold">P/ 100%</th>
                      <th className="px-3 py-2 font-bold">Observação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COLLECTIBLES.map((r) => (
                      <tr key={r.type} className="border-b border-[var(--border)] last:border-0 align-top">
                        <td className="px-3 py-2.5 font-bold">{r.type}</td>
                        <td className="px-3 py-2.5">{r.total}</td>
                        <td className="px-3 py-2.5 font-semibold text-[var(--accent)]">{r.need}</td>
                        <td className="px-3 py-2.5 text-[var(--dim)]">{r.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {tab === "final" && (
          <div className="mt-6 space-y-6">
            {!spoilers.has("final") ? (
              <SpoilerPanel
                title="Final — contém spoilers do desfecho"
                description="A preparação para o melhor final, o passo a passo do finale e os desfechos ficam escondidos aqui. Nada aparece até você tocar para revelar."
                revealLabel="Revelar spoilers do final"
                onReveal={() => toggleSpoiler("final")}
              />
            ) : (
              <>
            <section className={card} aria-label="Preparação para o melhor final">
              <h2 className="flex items-center gap-2 text-2xl font-black">
                <Flag className="h-6 w-6 text-[var(--accent)]" aria-hidden /> Melhor final — como se preparar
              </h2>
              <p className="mt-2 text-sm text-[var(--dim)]">
                Os requisitos que você constrói ao longo do jogo. ⚠️ A maioria dos
                guias conta 8 finais; um
                mais antigo fala em 4–5. A Rockstar não publicou limiares oficiais.
              </p>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-base leading-relaxed">
                <li><strong>Relacionamento em Hot Together (4/4)</strong> e não terminar antes do finale: missões e atividades a dois, responder ligações/mensagens, evitar trechos longos solo. Cuidado com o trecho do capítulo 4 em que eles não saem juntos — sobe antes.</li>
                <li><strong>Perfis criminais Professional nos dois</strong>: evitar matar civis e policiais, preferir imobilização não letal e furtividade. Irredeemable é irreversível.</li>
                <li><strong>US$ 2.000.000 no Family Savings</strong> antes de Protective Custody (só o depositado conta; sem saque). Caminho: cofres grandes do capítulo 4.</li>
                <li>Ter <strong>US$ 150.000 no BuckMe</strong> para a taxa do Abe e <strong>salvar em slot separado</strong> antes de Proceed (Postpone mantém o mundo aberto). Sem replay de missões, esse save é o único jeito de ver outros finais.</li>
              </ol>
            </section>

            <section className={card} aria-label="Desfechos (spoilers)">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-black">Passo a passo e desfechos</h2>
                  <button type="button" onClick={() => toggleSpoiler("final")} className="flex items-center gap-1 text-sm font-bold text-[var(--dim)]">
                    <EyeOff className="h-4 w-4" aria-hidden /> Esconder
                  </button>
                </div>
                <p className="mt-3 text-base leading-relaxed">
                  <strong>Melhor final:</strong> Hot Together + 2 Professional + US$ 2M
                  salvos → em Protective Custody, escolhe <strong>Shoot</strong> assim
                  que o prompt aparecer → na ponte, <strong>Swim for It</strong> → aperta{" "}
                  <strong>Exit</strong> antes de o prompt acabar, para sair do carro desarmado.
                </p>
                <ul className="mt-4 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] sm:hidden">
                  {ENDINGS.map((e) => (
                    <li key={e.name} className="px-3 py-3">
                      <p className="text-base font-bold">{e.name}</p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                        <strong className="text-[var(--text)]">Requisitos:</strong> {e.req}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                        <strong className="text-[var(--text)]">Desfecho:</strong> {e.outcome}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 hidden overflow-x-auto rounded-[var(--radius)] border border-[var(--border)] sm:block">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border)] text-[var(--dim)]">
                        <th className="px-3 py-2 font-bold">Final</th>
                        <th className="px-3 py-2 font-bold">Requisitos (reportado)</th>
                        <th className="px-3 py-2 font-bold">Desfecho</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ENDINGS.map((e) => (
                        <tr key={e.name} className="border-b border-[var(--border)] last:border-0 align-top">
                          <td className="px-3 py-2.5 font-bold">{e.name}</td>
                          <td className="px-3 py-2.5 text-[var(--dim)]">{e.req}</td>
                          <td className="px-3 py-2.5 text-[var(--dim)]">{e.outcome}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-sm text-[var(--dim)]">
                  Relacionamento 3/4 ou 4/4 + atirar no Méndez é o que leva à ponte;
                  Hot Together é exigido para o melhor. Após os créditos dá para
                  continuar jogando, e o troféu You Gotta Know When to Get Off
                  desbloqueia com qualquer final.
                </p>
            </section>
              </>
            )}
          </div>
        )}

        {modalItem && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Ficha: ${modalItem.title}`}
            className="fixed inset-0 z-50 bg-black/70"
            onClick={() => closeOverlay("ficha")}
          >
            <div className="flex h-full items-end justify-center px-3 pt-6 pb-safe sm:items-center sm:py-6">
              <div
                className="relative max-h-full w-full max-w-2xl overflow-y-auto rounded-[var(--radius)]"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => closeOverlay("ficha")}
                  className="absolute left-3 top-3 z-10 flex min-h-11 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm font-extrabold text-[var(--text)]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden /> Voltar
                </button>
                <button
                  type="button"
                  onClick={() => closeOverlay("ficha")}
                  aria-label="Fechar ficha"
                  className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
                <ItemDetail item={modalItem} className="[&>div:first-child]:pt-12" />
              </div>
            </div>
          </div>
        )}

        <footer className="mt-10 text-xs leading-relaxed text-[var(--dim)]">
          <p>
            Fotos indicativas das fichas: arte/renders/screenshots de{" "}
            <a className="underline" href="https://mappulse.gg/gta-6/collectible-cards" target="_blank" rel="noopener">mappulse.gg</a>{" "}
            (cartas e o ponto exato de cada carta, armas únicas, Standouts, locais WAiNK/flamingos/pontes/bancos e ilustrações de tipo),{" "}
            <a className="underline" href="https://gamemapa.com/en/gta-6/tools/animals/" target="_blank" rel="noopener">gamemapa.com</a>{" "}
            (animais, armas padrão, styles, strangers e safehouses),{" "}
            <a className="underline" href="https://gta6arabi.com/wikis/gta-6/Stunt_Jumps" target="_blank" rel="noopener">gta6arabi.com</a>{" "}
            (stunt/knife/base jumps, drones, operações e segredos),{" "}
            <a className="underline" href="https://www.gta6heists.com/robberies" target="_blank" rel="noopener">gta6heists.com</a>{" "}
            (entrada das operações e bancos),{" "}
            <a className="underline" href="https://www.wikigtavi.com/properties" target="_blank" rel="noopener">wikigtavi.com</a>{" "}
            (fachada das garagens) e allgta6.org (meditações), baixadas e embutidas no detonado com crédito em cada foto.{" "}
            Mapas em alta resolução costurados dos tiles do GTADB
            (map.gtadb.org), com camada satélite no zoom fundo. Map data:{" "}
            <a className="underline" href="https://gta6help.com/map/data/" target="_blank" rel="noopener">GTA6Help</a>{" "}
            (CC BY 4.0), com dados de localização do GTAVIMap (jeanropke) e
            landmarks do GTADB — 1.269 dos 1.311 colecionáveis (fora as caixas
            amarelas) usam a coordenada dos arquivos do jogo dessa base (pin
            exato); 12 têm pin verificado sobre o marco da ficha, 27 seguem
            aproximados pela referência da ficha e 3 cartas Ed Comics não
            têm local publicado. No catálogo, 98 pins nomeados usam a
            coordenada do jogo.
            As 240 caixas amarelas vêm da mesma base (categoria
            yellow-loot-boxes, fonte openmap, CC BY 4.0), com selo de
            coordenadas do dataset. Preços, códigos e janelas de horário variam entre
            guias; onde divergem, mostramos os dois valores com ⚠️.
          </p>
          <p className="mt-2">
            Fontes consultadas em dez/2026 (pesquisas completas do detonado):
            capítulos e itens perdíveis —{" "}
            <a className="underline" href="https://gta6eggs.com/guides/missables-points-of-no-return" target="_blank" rel="noopener">GTA6Eggs</a>,{" "}
            <a className="underline" href="https://gtaside.com/tips/gta6/missables/" target="_blank" rel="noopener">GTASide</a>,{" "}
            <a className="underline" href="https://gta6codebook.com/mission-list/" target="_blank" rel="noopener">GTA6 Codebook</a>; Vice City —{" "}
            <a className="underline" href="https://screenrant.com/gta-6-chapter-3-missable-items-quests-weapons/" target="_blank" rel="noopener">ScreenRant</a>,{" "}
            <a className="underline" href="https://oploot.com/blog/gta-6-easter-eggs" target="_blank" rel="noopener">OpLoot</a>,{" "}
            <a className="underline" href="https://everyeasteregg.com/region/vice-city" target="_blank" rel="noopener">Every Easter Egg</a>; regiões e colecionáveis —{" "}
            <a className="underline" href="https://gtascoop.com/guides/gta-6-collectibles/" target="_blank" rel="noopener">GTAScoop</a>,{" "}
            <a className="underline" href="https://gtafieldguide.com/guides/100-percent-completion/" target="_blank" rel="noopener">GTA Field Guide</a>,{" "}
            <a className="underline" href="https://gameoverdrive.com.br/easter-eggs-gta-6-onde-encontrar/" target="_blank" rel="noopener">Game Overdrive</a>{" "}
            e os demais guias citados nas pesquisas.
          </p>
        </footer>
      </main>

      {/* No celular, detalhes e catálogos ficam no Detonado ou no mapa. */}
      <nav aria-label="Navegação principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/97 backdrop-blur sm:hidden">
        <div className="mx-auto grid max-w-5xl grid-cols-3 pb-safe">
          {MOBILE_DESTINATIONS.map((key) => {
            const { label, icon: Icon } = MOBILE_NAV[key];
            const active = currentMobileDestination === key;
            return (
              <button key={key} type="button" onClick={() => goTab(key)}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-xs font-extrabold leading-tight ${active ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}>
                <span aria-hidden className={`h-1 w-8 rounded-full ${active ? "bg-[var(--accent)]" : "bg-transparent"}`} />
                <Icon className="h-6 w-6" aria-hidden /><span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Menu Mais: todas as seções agrupadas, com contador e cadeado */}
      {maisOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Todas as seções do detonado"
          className="fixed inset-0 z-50 bg-black/70"
          onClick={() => closeOverlay("mais")}
        >
          <div
            className="absolute inset-x-0 bottom-0 max-h-[90svh] overflow-y-auto rounded-t-3xl bg-[var(--bg)] px-4 pt-3 pb-safe sm:left-1/2 sm:right-auto sm:w-full sm:max-w-2xl sm:-translate-x-1/2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-1">
              <h2 className="text-xl font-black">Todas as seções</h2>
              <button
                type="button"
                onClick={() => closeOverlay("mais")}
                aria-label="Fechar menu de seções"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            {NAV_GROUPS.map((group) => (
              <section key={group.label} aria-label={group.label} className="mt-3">
                <h3 className="text-sm font-black text-[var(--dim)]">{group.label}</h3>
                <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                  {group.tabs.map((key) => {
                    const info = tabInfo(key);
                    const Icon = info.icon;
                    const active = tab === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => goTab(key)}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-[56px] items-center gap-3 rounded-[var(--radius)] border px-3 py-2 text-left ${
                          active
                            ? "border-[var(--accent)] bg-[var(--surface-2)]"
                            : "border-[var(--border)] bg-[var(--surface)]"
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                            active
                              ? "bg-[var(--accent)] text-[var(--on-accent)]"
                              : "bg-[var(--surface-2)] text-[var(--accent)]"
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5 truncate text-base font-extrabold">
                            {info.label}
                            {tabLocked(key) && (
                              <Lock className="h-4 w-4 shrink-0 text-[var(--amber)]" aria-label="(spoilers fechados)" />
                            )}
                          </span>
                          {tabCounters[key] && (
                            <span className="block text-sm font-semibold text-[var(--dim)]">
                              {tabCounters[key]} feitos
                            </span>
                          )}
                        </span>
                        {active ? (
                          <Check className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
                        ) : (
                          <ChevronRight className="h-5 w-5 shrink-0 text-[var(--dim)]" aria-hidden />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
            <div className="h-3" />
          </div>
        </div>
      )}

      {/* Busca global em tela cheia: segredos, colecionáveis e catálogos */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Buscar no detonado inteiro"
          className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)]"
        >
          <div className="mx-auto flex w-full max-w-5xl items-center gap-2 px-4 pt-3">
            <button
              type="button"
              onClick={() => closeOverlay("busca")}
              aria-label="Voltar da busca"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden />
            </button>
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--dim)]"
                aria-hidden
              />
              <input
                type="search"
                autoFocus={!suppressSearchKeyboard}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setExpandedSearchGroups(new Set()); }}
                aria-label="Buscar no detonado inteiro"
                placeholder="Pantera, investigue as fotos, carta…"
                className="min-h-11 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-11 pr-11 text-base text-[var(--text)] placeholder:text-[var(--dim)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Limpar busca"
                  className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--dim)]"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              )}
            </div>
          </div>
          <div ref={searchScroller} className="mx-auto w-full max-w-5xl flex-1 overflow-y-auto px-4 pb-safe pt-3">
            {directPins.length > 0 && (
              <section aria-label="Abrir direto no mapa" className="mb-4 rounded-2xl border border-[var(--accent)] bg-[var(--surface)] p-3">
                <h2 className="mb-1 text-sm font-black text-[var(--accent)]">Abrir direto no mapa</h2>
                {directPins.map((pin) => (
                  <button type="button" key={pin.title} onClick={() => openSearchResult(pin.open)}
                    className="flex min-h-12 w-full items-center gap-3 border-b border-[var(--border)] py-2 text-left last:border-0">
                    <MapPin className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
                    <span className="min-w-0 flex-1"><strong className="block text-base leading-tight">{pin.title}</strong>
                      <span className="block text-sm text-[var(--dim)]">{pin.info}</span></span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--dim)]" aria-hidden />
                  </button>
                ))}
              </section>
            )}
            {query.trim().length < 2 ? (
              <>
                <p className="text-base text-[var(--dim)]">
                  Busca em tudo: capítulos e missões, segredos do mapa, os
                  1.551 colecionáveis (incl. 240 caixas amarelas), operações, armas, animais, troféus,
                  itens do 100% e dinheiro… Tocar num resultado abre
                  direto na ficha, já em foco no mapa quando tem pin.
                </p>
                <h3 className="mt-5 text-sm font-black text-[var(--dim)]">Atalhos</h3>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {(["mapa", "colecionaveis", "capitulos", "cem"] as Tab[]).map(
                    (key) => {
                      const info = tabInfo(key);
                      const Icon = info.icon;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => goTab(key)}
                          className="flex min-h-[56px] items-center gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--accent)]">
                            <Icon className="h-5 w-5" aria-hidden />
                          </span>
                          <span className="min-w-0 flex-1 truncate text-base font-extrabold">
                            {info.label}
                          </span>
                          {tabCounters[key] && (
                            <span className="text-sm font-semibold text-[var(--dim)]">
                              {tabCounters[key]}
                            </span>
                          )}
                          <ChevronRight className="h-5 w-5 shrink-0 text-[var(--dim)]" aria-hidden />
                        </button>
                      );
                    },
                  )}
                </div>
              </>
            ) : globalHits.length === 0 && directPins.length ? null : globalHits.length === 0 ? (
              <p className="text-base text-[var(--dim)]">
                Nada encontrado para “{query}”. Itens atrás de spoiler fechado
                não aparecem na busca.
              </p>
            ) : (
              <div>
                <p className="text-sm font-bold text-[var(--dim)]" aria-live="polite">
                  {globalHits.length} resultado(s) em {globalHitGroups.length}{" "}
                  grupo(s) — sem corte: cada grupo mostra a contagem total.
                </p>
                {globalHitGroups.map(({ group, hits }) => {
                  const expanded = expandedSearchGroups.has(group);
                  const shown = expanded ? hits : hits.slice(0, 25);
                  return (
                    <section key={group} aria-label={`Resultados: ${group}`} className="mt-4">
                      <h3 className="text-sm font-black text-[var(--accent)]">
                        {group} <span className="text-[var(--dim)]">· {hits.length}</span>
                      </h3>
                      <ul className="divide-y divide-[var(--border)]">
                        {shown.map((hit) => (
                          <li key={hit.key}>
                            <button
                              type="button"
                              onClick={() => openSearchResult(hit.open)}
                              className="flex min-h-[60px] w-full items-center gap-3 py-2.5 text-left"
                            >
                              <PhotoThumb
                                itemId={hit.itemId}
                                icon={hit.icon}
                                iconColor={hit.iconColor}
                              />
                              <span className="min-w-0 flex-1">
                                <span
                                  className={`block break-words text-base font-bold leading-snug ${
                                    hit.state !== "pendente" ? "text-[var(--dim)] line-through" : ""
                                  }`}
                                >
                                  {hit.title}
                                </span>
                                <span className="block break-words text-sm leading-snug text-[var(--dim)]">
                                  {hit.sub}
                                </span>
                                <span className="mt-0.5 block text-xs font-bold text-[var(--accent)]">
                                  {hit.section}
                                  {hit.state === "feito" ? " · feito" : hit.state === "perdi" ? " · perdi" : ""}
                                </span>
                              </span>
                              <ChevronRight className="h-5 w-5 shrink-0 text-[var(--dim)]" aria-hidden />
                            </button>
                          </li>
                        ))}
                      </ul>
                      {hits.length > shown.length && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSearchGroups((prev) => new Set(prev).add(group))
                          }
                          className="mt-2 min-h-11 rounded-full border border-[var(--accent)] px-4 py-2 text-sm font-extrabold text-[var(--accent)]"
                        >
                          Mostrar todos os {hits.length} de {group}
                        </button>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
            <div className="h-4" />
          </div>
        </div>
      )}
    </div>
    </SearchReturnContext.Provider>
  );
}
