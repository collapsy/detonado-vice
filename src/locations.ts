// Lugares de itens com mais de um ponto no mapa (sub-pins com letra:
// 4a, 4b, 4c…). Um item pode ser uma cadeia de lugares (Missing
// Persons: pôster → armazém), um conjunto de pontos equivalentes
// (cofres dos Kolts, outdoors Peewees) ou cópias alternativas do mesmo
// colecionável (cartas/revistas com segunda cópia relatada).
//
// Regras desta base (auditoria de 2026-12-14):
// - A ordem da lista é a ordem da cadeia ("Local 1 de 3").
// - Coordenada só entra ancorada num marco já pinado/verificado em
//   outra camada (o prédio/rua da ficha) ou no pin atual do item.
//   Lugar cuja fonte só dá bairro/cidade/referência entra com
//   approx: true — selo tracejado de aproximado e a referência exata
//   no texto da tarefa. Nenhuma coordenada foi inventada.
// - Itens que já são itens separados e ligados (5 murais 1010,
//   relíquias Kenton por conjunto, tags WAiNK, meditações por sessão)
//   NÃO viram sub-pins aqui; a ficha deles linka a camada própria.
// - O checklist é por lugar: cada lugar tem estado próprio salvo
//   (chave item+lugar); o item só conta como concluído com todos os
//   lugares marcados. Item marcado como feito antes desta base mantém
//   todos os lugares marcados (migração no App).
import type { MapArea } from "./data";

export interface ItemLocation {
  area: MapArea;
  x: number;
  y: number;
  // Nome curto do lugar ("Armazém perto da loja do Moses").
  name: string;
  // O que fazer neste lugar, em linguagem de jogador.
  task: string;
  // Pin aproximado: a fonte dá a referência (bairro/prédio vizinho),
  // não o ponto exato — o selo sai tracejado.
  approx?: boolean;
  // Pin exato: coordenada dos arquivos do jogo (selo na ficha).
  exact?: boolean;
  // Pin verificado no marco: ponto conferido sobre o prédio/marco da
  // ficha (ou confirmado no jogo nesse marco), sem coordenada dos
  // arquivos do jogo — selo "Pin verificado no marco", borda sólida.
  verified?: boolean;
  // Caixa amarela (loot box) de conteúdo aleatório: o relato de carta
  // neste lugar não é garantia — outra visita pode dar outra carta,
  // dinheiro ou joia. Selo próprio na ficha.
  randomBox?: boolean;
  // Chave de progresso estável quando lugares novos entram no meio da
  // cadeia (a posição muda, o check salvo não pode remapar).
  progressKey?: string;
  // Lugares do mesmo grupo alternativo são cópias/começos equivalentes:
  // marcar UM deles satisfaz o grupo (ex.: 2ª cópia de carta, pôster
  // reserva). Sem grupo, o lugar é obrigatório na cadeia.
  altGroup?: string;
}

const L = (
  area: MapArea,
  x: number,
  y: number,
  name: string,
  task: string,
  approx?: boolean,
  altGroup?: string,
): ItemLocation => ({
  area,
  x,
  y,
  name,
  task,
  ...(approx ? { approx } : {}),
  ...(altGroup ? { altGroup } : {}),
});

// Cadeias reaproveitadas entre camadas (segredo, bônus e stranger da
// mesma linha contam a mesma história com ids diferentes).
// Cadeia completa (guias 2026-12): pôster → sala de troféus do armazém
// (fotos no celular) → os 3 corpos, em qualquer ordem, reportando cada
// um na tip line → volta ao armazém para o encontro final. Coordenadas
// ancoradas em POIs publicados (Dexo/GTADB, gx/gy → % do recorte):
// Starlet Motel (-5366,3480), Delights (-6373,3577), Watkins Auto
// Parts (-6442,3272), objetivo "Investigate the Photos" (-6425,3336),
// Pay 'n' Spray (-6576,3912), torre de água norte (-6337,4537).
const MISSING_PERSONS: ItemLocation[] = [
  { ...L("port-gellhorn", 61.96, 53.56, "Pôsteres no Starlet Motel",
    "Começo (capítulo 2): na recepção do Starlet Motel, lê os 3 pôsteres Missing Persons (Susanne Keeble, Patrick Murray e Donald Miller) e salva a Kelly County Tip Line (555-MISSING) no celular. Alternativa: o pôster reserva do Local 2 — marcar um dos dois basta.", false, "inicio"), verified: true },
  L("port-gellhorn", 43.0, 52.7, "Pôster reserva — 24/7 ao sul do Delights",
    "Os mesmos pôsteres ficam na parede externa do 24/7 ao sul do Delights — mesmo começo, se o Starlet Motel já não estiver acessível. Marcar um dos dois pôsteres basta. Pin aproximado logo ao sul do Delights.", true, "inicio"),
  { ...L("port-gellhorn", 42.15, 56.0, "Armazém do assassino — sala de troféus",
    "Armazém abandonado coberto de hera na Cavalry St, ao lado da Burnout Scooters e do outro lado da rua da Watkins Auto Parts (loja do Moses). A porta da frente trava: contorna pela direita e entra rastejando pelo buraco baixo na lateral (entre os barris vermelhos). Atravessa a sala vermelha (darkroom) e examina os 3 armários com fotos emolduradas — as fotos vão para o álbum Creepy Photos do celular e abrem os 3 locais dos corpos (Locais 4 a 6, em qualquer ordem)."), verified: true },
  { ...L("port-gellhorn", 39.85, 46.6, "Corpo 1 — Susanne Keeble (ferro-velho)",
    "Foto do ferro-velho: no ferro-velho atrás/a leste do Pay 'n' Spray da Gellhorn Ave, em frente ao drive-in. Pula a cerca (acalma o cachorro de guarda) e procura o carro rosa com placa PRTYGRL e outro destroço empilhado no teto: abre o porta-malas, examina e reporta o corpo na tip line antes de sair. O carro rosa é o marco."), verified: true },
  { ...L("port-gellhorn", 43.68, 36.38, "Corpo 2 — Patrick Murray (trailer park)",
    "Foto do trailer park: no parque de trailers abandonado logo ao norte da torre de água do norte de Port Gellhorn (a oeste do Hank's Waffles). Entra pelo portão ao lado da torre e vai ao trailer azul/verde-azulado que dá para abrir, o mais perto da torre: levanta as tábuas quebradas do assoalho, à direita da porta, examina e reporta o corpo na tip line."), verified: true },
  L("port-gellhorn", 31.6, 52.9, "Corpo 3 — Donald Miller (carro submerso)",
    "Foto da árvore: no laguinho em forma de U entre a pista de Wild Hog Point e a cidade, a oeste de Port Gellhorn. Procura a árvore morta/torta na margem e entra na água ao lado dela: o carro enferrujado submerso (só o bagageiro aparece) guarda os restos — examina e reporta o corpo na tip line. Pin aproximado no lago em U; a árvore da foto é o marco exato.", true),
  { ...L("port-gellhorn", 42.15, 56.0, "Volta ao armazém — encontro final",
    "Depois de reportar os 3 corpos, a tip line marca o encontro na sala de troféus (Return to the Trophy Room): salva manualmente antes de entrar. Ir com o parceiro rende os óculos Square Specs do Alvan West; ir sozinho leva ao resgate na mina abandonada em Lummox County — o jogo marca a mina no mapa, por isso ela não tem pin aqui. Há relato de travamento na troca de personagem: o save manual é a volta."), verified: true },
];

const SHIRLEY: ItemLocation[] = [
  { ...L("key-lento", 72.8, 52.59, "Casa da Shirley",
    "Fala com a Shirley, vizinha do Jason: ela pede o rum Salty Squid (Get Shirley's Rum) e a scooter (Steal the Scooter). As duas tarefas somem depois de Tourist Trap, no capítulo 1."), verified: true },
  { ...L("key-lento", 70.56, 61.67, "Three Sheets Liquor",
    "Pega o rum Salty Squid na Three Sheets Liquor e volta para entregar na casa da Shirley (Local 1)."), exact: true },
];

const RUMBA: ItemLocation[] = [
  { ...L("vice-city", 50.02, 52.55, "Memorial Friends of Freedom",
    "De dia, fala com o Jose Bermudez no memorial Friends of Freedom, na Catalan Boulevard, leste de Downtown."), exact: true },
  { ...L("vice-city", 35.14, 55.13, "Apartamento do Jose Bermudez",
    "Apartamento do Jose na NW 4th Avenue, sul de Little Cuba (prédio salmão, bandeiras cubanas): continua a conversa e pega as pistas dos bunkers."), verified: true },
  { ...L("kalaga", 122.05, 103.48, "Bunker 1 — Sharktooth Island",
    "Sharktooth Island fica a nordeste de Millport, na ilhazinha ao sul de Little Hardin Island. Código da porta: 010317. Cofre: 2975 (o rádio 5297 reordenado por “2341”). A Russo's 1922 fica aqui."), exact: true },
  { ...L("grassrivers", 16.45, 28.82, "Bunker 2 — Big Pine / Project Rumba",
    "Escotilha perto de Big Pine: 085355; botões vermelhos abrem o hangar. Simulação Project Rumba: teclado 090607, login President/Russo/0612. Cold War 556 e Brainwasher 1922 saem daqui."), exact: true },
];

const FINAL_FLUSH: ItemLocation[] = [
  { ...L("key-lento", 89.67, 21.88, "Pôster #NOFLUSHERS — banheiro de Corsair Key",
    "Escaneia o QR code do pôster “Stop! Don't Flush” dentro do banheiro público de Corsair Key com o WAiNK e responde TRUTH (há pôster também no Nine1Nine, em Vice City). As 15 tags No Flusher são itens próprios em Colecionáveis > Escaneamentos WAiNK."), verified: true },
  { ...L("vice-city", 34.27, 74.1, "Frank's Waffles — Tequesta",
    "Encontro com o contato do Dr. Merle no Frank's Waffles, em Tequesta."), exact: true },
  L("grassrivers", 78.7, 63.3, "Câmara escondida — Hamlet",
    "Câmara escondida sob a estação de esgoto em Hamlet: é o fim da cadeia The Final Flush. Pin aproximado em Hamlet — a entrada fica sob a estação de esgoto.", true),
];

// McKittrick Farm: um único lugar físico, mesma região e posição em
// todos os itens que a citam (coordenada dos arquivos do jogo:
// -3985, 4024 — Frogswater, Kelly County, oeste de Ambrosia).
const MCKITTRICK_FARM: ItemLocation = L("ambrosia", 10.7, 42.3,
  "McKittrick Farm — Frogswater",
  "Vai à McKittrick Farm, em Frogswater (Kelly County, oeste de Ambrosia), pulveriza os campos (US$ 400) e conhece o Kyle. No capítulo 3 vem a decisão com o Kyle mutante: matar = US$ 5.000; poupar = sem dinheiro, mas abre um encontro oculto relatado por um único guia ⚠️ — para o bônus, escolhe Eat no morango gigante.");
const VAN_BELVILLE: ItemLocation = L("vice-city", 31.0, -3.8,
  "Van de químicos — Belville",
  "Busca a van de químicos em Belville (US$ 1.000) e leva de volta à fazenda. Pin aproximado em Belville, ao norte de Vice City — sem coordenada publicada.", true);

const KYLE: ItemLocation[] = [
  { ...L("port-gellhorn", 61.96, 53.56, "Pôster Pilot Wanted — Starlet Motel",
    "Capítulo 2, como Lucia: lê o folheto “Pilot Wanted” no Starlet Motel para abrir a cadeia do Kyle."), verified: true },
  MCKITTRICK_FARM,
  VAN_BELVILLE,
];

const UFO: ItemLocation[] = [
  { ...L("port-gellhorn", 55.87, 41.98, "Estrada a noroeste do Starlet Motel",
    "Depois das 2h da manhã, sozinho: carro abandonado com luzes piscando e roupas espalhadas, trilha mato adentro até o feixe de luz. Quem é abduzido é você — depois dorme para os pesadelos do sonho alienígena. O mesmo evento tem outros pontos relatados na região; este é o da estrada a noroeste do Starlet."), verified: true },
  { ...L("grassrivers", 77.57, 67.44, "South Point Airfield — laboratório",
    "Complexo cercado ao sul de Hamlet, nordeste do Cottonmouth Lake: liberta o alienígena no laboratório real do South Point."), verified: true },
];

const SKUNK: ItemLocation[] = [
  { ...L("grassrivers", 78.69, 63.42, "Folheto no Skeeter's — Hamlet",
    "Lê o folheto “Have You Seen Skunk Ape?” no Skeeter's, em Hamlet, e liga para o Kirk (alternativa: o caixa eletrônico do Local 2 — marcar um dos dois basta).", false, "folheto"), exact: true },
  { ...L("key-lento", 67.78, 65.18, "Caixa eletrônico — Key Lento",
    "O mesmo folheto “Have You Seen Skunk Ape?” fica no caixa eletrônico ao sul da Nifty Threads Island Wear, em Key Lento — marcar um dos dois folhetos basta.", false, "folheto"), exact: true },
  { ...L("grassrivers", 49.84, 57.58, "Cottonmouth Lake Trail — missões noturnas",
    "As 3 missões noturnas do Kirk terminam no Cottonmouth Lake (Mr. Mangrove; a última é só com a Lucia e fecha no capítulo 2). O pin marca a trilha do lago."), exact: true },
];

// Gun Nut SMS-01: quatro casas Gun Nut com a mesma maleta preta no
// balcão da cozinha — o rifle só spawna com o dono em casa, então
// são cópias alternativas (marcar a casa onde pegou fecha o item).
// Cada casa foi posicionada sobre o telhado no satélite cruzando o
// relato fb da arma com o cofre dos arquivos do jogo na mesma casa
// (SE -2765,-6496; Gambit -2241,-5392; Watson -4758,-3143;
// Ambrosia -3255,4088) — selo verificado no marco, sem coordenada
// de arquivo da própria arma.
const GUN_NUT: ItemLocation[] = [
  { ...L("key-lento", 66.9, 72.37, "Casa da costa sudeste — sudeste do Wonder Whale",
    "Casa de palafita creme na fileira de casas de praia da costa sudeste de Key Lento, sudeste do The Wonder Whale e em frente ao bar com piscina: carport embaixo, antena parabólica na parede, placa Beware of the Dog e escada externa à direita. Confere o dono em casa com o Focus na porta (vermelha = fora, maleta vazia), sobe, arromba e pega o rifle na maleta preta do balcão. Loot extra desta casa: cofre, colete, espingarda, LMG 6 no quarto e lança-foguetes H-AT na banheira.", false, "casa"), verified: true },
  { ...L("key-lento", 73.53, 49.84, "Casa de Gambit Bay — ao sul do Rusty Anchor",
    "Orla de Gambit Bay, logo ao sul do The Rusty Anchor, no nordeste de Key Lento (do outro lado do canal). Entra por baixo da casa até a escada externa, sobe os dois lances até o deck e arromba a porta branca de vidro — se o dono estiver em casa, ele grita antes. Mesma maleta preta no balcão da cozinha; maleta vazia = dono fora ou rifle em outra casa.", false, "casa"), verified: true },
  { ...L("grassrivers", 34.53, 52.17, "Casa de Watson Bay — rua em loop no nordeste",
    "Casa de palafita na rua em loop do nordeste de Watson Bay, escada externa lateral até a porta do deck. Mesmo interior: maleta preta no balcão da cozinha, logo depois da porta. Há relato de que aqui o rifle só aparece se você perdeu nas Keys — se a maleta estiver vazia, volta depois com o dono em casa ou tenta as casas de Key Lento.", false, "casa"), verified: true },
  { ...L("ambrosia", 40.28, 39.47, "Casa de Ambrosia oeste — perto da Spaceship House",
    "Oeste de Ambrosia, a poucos metros a oeste da Spaceship House: entra pela porta lateral. Maleta preta no balcão da cozinha com munição ao lado e colete no quarto. Como nas outras, o rifle só está lá com o dono em casa — Focus na porta antes de arrombar.", false, "casa"), verified: true },
];

export const ITEM_LOCATIONS: Record<string, ItemLocation[]> = {
  /* ---------------- Segredos ---------------- */
  "kl-gun-nut": GUN_NUT,
  "unica-gun-nut-sms-01": GUN_NUT,
  "kl-portal": [
    { ...L("key-lento", 68.35, 62.86, "Torre Badger R&D",
      "Sobe na torre, puxa a alavanca e aperta o botão até aparecer o logo do Malibu Club na TV. Depois visita as 12 subestações LPL (Locais 2 a 13) apertando o interruptor da letra certa de cada uma — a frase é LIFEISPASSINGMEBY."), exact: true },
    // 12 subestações LPL: coordenadas dos arquivos do jogo (GTA6Help
    // CC BY 4.0), conferidas no satélite sobre a estrutura elétrica.
    // Chave de progresso própria: o Reator 2 mantém a chave antiga
    // (loc-2) para o check já salvo não remapar.
    { ...L("vice-city", 39.3, 63.3, "Subestação 01 — letra L",
      "Aperta o interruptor da letra L nesta subestação. Pin exato (coordenadas do jogo)."), exact: true, progressKey: "kl-portal--lpl-01" },
    { ...L("vice-city", 6.3, 32.5, "Subestação 02 — letra iF",
      "Aperta o interruptor da letra iF nesta subestação. Pin exato (coordenadas do jogo)."), exact: true, progressKey: "kl-portal--lpl-02" },
    { ...L("key-lento", 75.8, 54.6, "Subestação 03 — letra Ei",
      "Aperta o interruptor da letra Ei nesta subestação. Pin exato (coordenadas do jogo)."), exact: true, progressKey: "kl-portal--lpl-03" },
    { ...L("vice-city", 76.2, 7.9, "Subestação 04 — letra S",
      "Aperta o interruptor da letra S nesta subestação. Pin exato (coordenadas do jogo)."), exact: true, progressKey: "kl-portal--lpl-04" },
    { ...L("vice-city", 45.5, 21.7, "Subestação 05 — letra P",
      "Aperta o interruptor da letra P nesta subestação. Pin exato (coordenadas do jogo)."), exact: true, progressKey: "kl-portal--lpl-05" },
    { ...L("port-gellhorn", 40.6, 53.6, "Subestação 06 — letra A",
      "Aperta o interruptor da letra A nesta subestação. Pin exato (coordenadas do jogo)."), exact: true, progressKey: "kl-portal--lpl-06" },
    { ...L("grassrivers", 86.9, 55.9, "Subestação 07 — letra Ss",
      "Aperta o interruptor da letra Ss nesta subestação. Pin exato (coordenadas do jogo)."), exact: true, progressKey: "kl-portal--lpl-07" },
    { ...L("vice-city", 70.4, 76.8, "Subestação 08 — letra iN",
      "Aperta o interruptor da letra iN nesta subestação. Pin exato (coordenadas do jogo)."), exact: true, progressKey: "kl-portal--lpl-08" },
    { ...L("grassrivers", 70.5, 52.5, "Subestação 09 — letra G",
      "Aperta o interruptor da letra G nesta subestação. Pin exato (coordenadas do jogo)."), exact: true, progressKey: "kl-portal--lpl-09" },
    { ...L("port-gellhorn", 40.8, 65.5, "Subestação 10 — letra Me",
      "Aperta o interruptor da letra Me nesta subestação. Pin exato (coordenadas do jogo)."), exact: true, progressKey: "kl-portal--lpl-10" },
    { ...L("grassrivers", 74.0, 58.9, "Subestação 11 — letra B",
      "Aperta o interruptor da letra B nesta subestação. Pin exato (coordenadas do jogo)."), exact: true, progressKey: "kl-portal--lpl-11" },
    { ...L("grassrivers", 54.9, 30.4, "Subestação 12 — letra Y",
      "Aperta o interruptor da letra Y nesta subestação — fecha a frase LIFEISPASSINGMEBY. Pin exato (coordenadas do jogo)."), exact: true, progressKey: "kl-portal--lpl-12" },
    { ...L("grassrivers", 99.3, 59.0, "Reator 2 — T.H. Power Station",
      "Depois das 12 subestações, vai ao Reator 2 da T.H. Power Station entre 19h e 6h. Salva antes e vai dirigindo: morrer ou usar viagem rápida reinicia a cadeia. Pin exato (coordenadas do jogo)."), exact: true, progressKey: "kl-portal--loc-2" },
  ],
  "kl-codigos": [
    { ...L("key-lento", 60.72, 73.53, "Brian's Lockup — código 7700",
      "Fechadura do Brian's Lockup: código 7700."), exact: true },
    { ...L("key-lento", 72.44, 56.82, "Escritório de canoas/caiaques — código 8953",
      "Escritório da locadora de canoas e caiaques: código 8953 (há um cofre lá dentro)."), verified: true },
    { ...L("key-lento", 73.57, 55.18, "Depósito da Keyline Painters — código 5035",
      "Depósito da Keyline Painters: código 5035."), verified: true },
  ],
  "kl-shirley": SHIRLEY,
  "kl-final-flush": FINAL_FLUSH,
  "pg-creepy": MISSING_PERSONS,
  "pg-cofres": [
    { ...L("port-gellhorn", 33.7, 45.9, "La Cascara Motel — código 6969",
      "Cofre no quarto do tenente, no último andar do La Cascara Motel: código 6969 (US$ 3–7 mil)."), exact: true },
    { ...L("port-gellhorn", 39.51, 39.94, "Brooks Boatworks — código 6823",
      "Cofre da Brooks Boatworks: código 6823 — o mapa na parede do escritório de segurança lista os códigos dos três cofres."), exact: true },
    { ...L("port-gellhorn", 42.68, 57.68, "Kingpin Bowling — código 0300",
      "Cofre do Kingpin Bowling: código 0300 — o boliche repovoa no capítulo 3 se ficou valor pra trás."), exact: true },
  ],
  "pg-ovni": UFO,
  "vc-ovo": [
    { ...L("vice-city", 9.31, 95.3, "Bluegrass Antenna Mast",
      "Ponto mais consistente dos guias (coordenadas do jogo X -2543, Y -2346): salva antes, pula a cerca e sobe as escadas internas (5–8 min); no topo, pega um ovo do ninho e joga com força máxima em direção à estrada para a cutscene do ovo no para-brisa.", false, "torre"), exact: true },
    L("vice-city", 43.1, 46, "Torre em Vice City (divergência)",
      "Alguns guias apontam o ninho numa torre em Vice City. Se o mastro de Bluegrass não render, confere esta torre — pin aproximado da divergência. Marcar uma das duas torres fecha o item.", true, "torre"),
  ],
  "vc-russo": RUMBA,
  "vc-radio-sniper": [
    { ...L("vice-city", 39.27, 25.95, "Pôster 1 — Aunt Zola's Soul Food, La Perle",
      "Escaneia o pôster com QR no Aunt Zola's Soul Food, em La Perle."), exact: true },
    { ...L("vice-city", 37.02, 24.41, "Pôster 2 — TWA Ponya Tattoo, Del Rio Blvd",
      "Escaneia o pôster com QR no TWA Ponya Tattoo, na Del Rio Boulevard (em frente à garagem Del Rio)."), exact: true },
    { ...L("vice-city", 38.08, 22.55, "Pôster 3 — Drip Drops, Del Rio Blvd",
      "Escaneia o pôster com QR no Drip Drops, na Del Rio Boulevard."), verified: true },
    { ...L("vice-city", 44.19, 27.53, "Pôster 4 — Jack of Hearts, Crosstown",
      "Estúdio no 2º andar do Jack of Hearts, em Crosstown — só do capítulo 3 em diante."), exact: true },
  ],
  "vc-atiradores": [
    { ...L("vice-city", 81.92, 3.38, "Estacionamento ao lado dos Aichi Condominiums",
      "À noite: sobe ao último andar do estacionamento ao lado dos Aichi Condominiums, na Northside Avenue, e mantém distância do homem de colete branco ao telefone."), verified: true },
    { ...L("vice-city", 87.29, -1.19, "Telhado — Crimson Palms",
      "Depois do tiro e do OVNI, investiga o telhado do Crimson Palms: um dos atiradores estava aqui."), exact: true },
    { ...L("vice-city", 88.54, 4.21, "Telhado — The Wash Haus",
      "Telhado do The Wash Haus, em Washington Beach: outro atirador, que eliminou o anterior."), verified: true },
    { ...L("vice-city", 84.49, -2.18, "Telhado — Aichi Condominiums",
      "Telhado dos Aichi Condominiums: o último atirador — os rifles do evento (FIB, IAA e Internal Affairs) ficam nos telhados."), verified: true },
  ],
  "vc-no-flushers": FINAL_FLUSH,
  "vc-peewees": [
    { ...L("vice-city", 4.53, 32.38, "Outdoor 1 — Vice-Dale/Balsero",
      "Escaneia o outdoor Peewees sobre a rampa da US-10 no oeste de Balsero, pelo lado certo (lado oeste), com o WAiNK."), exact: true },
    { ...L("grassrivers", 37.88, 29.15, "Outdoor 2 — Mariana County",
      "Outdoor no canteiro central da US-82, entre o norte de Mariana e Grassrivers: escaneia pelo lado certo com o WAiNK."), exact: true },
    { ...L("kalaga", 23.88, 50.66, "Outdoor 3 — Lummox County",
      "Outdoor sobre a US-628, na fronteira entre o sudoeste de Lummox e o Mount Kalaga NP: escaneia pelo lado certo com o WAiNK."), exact: true },
    { ...L("kalaga", 89.77, 95.28, "Outdoor 4 — Leonard County/Waning Sands",
      "Outdoor entre a ferrovia e a SR-27, noroeste de Waning Sands, ao sul de Millport: escaneia pelo lado certo com o WAiNK. As letras cobertas dos 4 formam BELVILLE."), exact: true },
    { ...L("vice-city", 31.03, -3.84, "Resgate do prêmio — Peewees de Belville",
      "Com os 4 outdoors escaneados, resgata o prêmio na Peewees de Belville, em frente ao Druthers State Bank. Belville fica ao norte de Vice City."), exact: true },
  ],
  "gr-skunk": SKUNK,
  "gr-caranguejo": [
    { ...L("grassrivers", 50.53, 66.62, "Pelican Valley Outpost — prédio principal",
      "Ilha de lama no Gullet Marsh (vai de barco): liga a energia atrás do prédio, senha do computador CLEAVES (a palavra não riscada no assoalho). O experimento de sucesso é o 0036; dobro = cofre 0072, dentro do prédio."), exact: true },
    { ...L("grassrivers", 49.9, 67.14, "Galpão de barcos — código 0212",
      "Casa de barcos do posto de pesquisa de Pelican Valley: código da porta 0212 (a Crabshack VF5 fica aqui)."), exact: true },
  ],
  "ka-gato": [
    { ...L("kalaga", 9.81, 42.06, "Loja de iscas — Grayson",
      "Avista o gato preto pela primeira vez perto da loja de iscas (Marlin's Bait Shop), em Grayson."), exact: true },
    { ...L("kalaga", 14.37, 31.73, "Loja de motos — Grayson",
      "Segunda aparição do gato preto, perto da loja de motos (Ledford Motorcycle Workshop). Depois dorme ao menos 2 dias."), exact: true },
    { ...L("kalaga", 10.86, 38.5, "Benson Real Estate — Grayson",
      "Entra no Benson Real Estate/Rentals na SR-45 (o escritório abre depois da segunda aparição) e escaneia a revista sob a mesa com velas, como Jason."), verified: true },
    L("kalaga", 11.7, 41.02, "Cemitério de animais — sul de Grayson",
      "Segue o gato pela Ghost Trail até o cemitério de animais perto da SR-73: escaneia o altar e, à noite, acende a vela apagada. Pin aproximado — o miado ecoante perto daqui é a pista do cemitério.", true),
  ],
  "ka-hulk": [
    { ...L("port-gellhorn", 61.96, 53.56, "Folheto Pilot Wanted — Starlet Motel",
      "Capítulo 2: lê o folheto “Pilot Wanted” no Starlet Motel para abrir a cadeia do Kyle."), verified: true },
    MCKITTRICK_FARM,
    VAN_BELVILLE,
  ],
  "ka-martha": [
    { ...L("kalaga", 43.18, -26.82, "Galpão em Bonanza",
      "Ordem que não perde nada: abre o porta-malas do Vamos primeiro e pega o revólver do Lyle — registrar/vender antes pode apagar a arma para sempre ⚠️. Lê o scrapbook (mesa, banco ou porta-malas ⚠️)."), verified: true },
    { ...L("kalaga", 51.66, -20.05, "Cabana ao norte de Moreau — Outlaw's Cabin",
      "Na cabana, entra pela escotilha dos fundos/porão: a pistola da Martha fica no forno/lareira."), verified: true },
  ],
  "ka-torres": [
    { ...L("kalaga", 70.83, 60.37, "Switchback Tower — sudeste do Mount Kalaga",
      "Diário de bordo com avistamento de 14 de junho, 23h59, no topo da torre Switchback."), verified: true },
    { ...L("kalaga", 38.53, 49.44, "Kalaga Tower — Forest Mill Rd",
      "Torre de vigia de incêndio na Forest Mill Rd, norte do Rusty Willis Jr. Hunting Supplies: diário sobre ruídos estranhos vindos de Moreau e uma ordem de evacuação; pegue dinheiro e a carta colecionável no topo."), verified: true },
    { ...L("kalaga", 61.22, 24.87, "Stone Hills Tower",
      "Bilhete no topo com o código do galpão na base: ⚠️ 69185 ou 691865 conforme o guia. Dentro fica o Watch Guard Logbook. A quarta torre, Moreau Tower, está queimada e sem diário."), verified: true },
  ],
  "ka-millport": [
    { ...L("kalaga", 98.44, 52.13, "Jacob's Tavern — Millport",
      "Na taverna, o romance The Cowboy's Prayer Is to Die Young (referência a RDR) conta como leitura colecionável."), exact: true },
    { ...L("kalaga", 98.38, 57.69, "Rua do SUV Jurassic Park — Millport",
      "Na rua, o SUV amarelo-e-verde placa RAWWRR estilo Jurassic Park pode ser pego."), verified: true },
    L("kalaga", 93.4, 50.8, "Bueiro ao norte de Millport",
      "Ao norte da cidade, bueiro com tartarugas e um rato com pizzas. Pin aproximado no norte de Millport.", true),
  ],
  "am-farol": [
    { ...L("kalaga", 132.13, 59.0, "Farol St. Lucia — deck da lanterna",
      "Ponta norte de Little Hardin Island, a leste de Millport. À noite no deck da lanterna (⚠️ janela 22h–4h divergente), os fantasmas brigam — pega a foto."), exact: true },
    { ...L("kalaga", 129.5, 54.77, "Casa do faroleiro",
      "Lê o diário na casa do faroleiro, junto ao farol, antes de sair para o naufrágio."), verified: true },
    { ...L("kalaga", 136.66, 58.46, "Naufrágio a leste — Cursed Knife",
      "Navega ~210u para leste chegando 1h–1h30 e mergulha com detector de metais até o barquinho afundado (Cursed Knife). Volta ao topo do farol antes do amanhecer e olha para nordeste com binóculos."), verified: true },
  ],

  /* ---------------- Catálogo: bônus, strangers, Standouts, pesca ---------------- */
  "bonus-shirley-s-rum-get-shirley-s-rum": SHIRLEY,
  "stranger-shirley": SHIRLEY,
  "bonus-project-rumba-brainwashing-presidente-russo": RUMBA,
  "stranger-jose-bermudez": RUMBA,
  "bonus-the-final-flush-dr-merle-no-flushers": FINAL_FLUSH,
  "stranger-dr-merle-no-flushers": FINAL_FLUSH,
  "bonus-kyle-s-mutated-strawberry": KYLE,
  "stranger-kyle-mckittrick": KYLE,
  "bonus-ufo-alien-rescue-alien-dreams": UFO,
  "stranger-alvan-west-missing-persons": MISSING_PERSONS,
  "stranger-kirk-skunk-ape": SKUNK,
  "standout-pfister-vanessa-s-growler": [
    { ...L("vice-city", 47.9, 27.74, "Apartamento Bayside 201 — laptop da Vanessa",
      "No apê do capítulo 3 (Bayside 201), laptop da Vanessa: senha MuffinsQueen15, ler a conversa “Unknown” no WhatUp → código 92665. ⚠️ Perdível ao sair do apê no capítulo 4."), verified: true },
    { ...L("vice-city", 38.58, 24.68, "Garagem Del Rio Boulevard",
      "Garagem na Del Rio Boulevard, atrás do Auntie's Place/Aunt Zola's, em La Perle (em frente ao Twa Ponya Tattoo): o Growler vem pré-registrado e a garagem fica sua."), exact: true },
  ],
  "pesca-candy-fish": [
    L("ambrosia", 54.4, 38.3, "Anti Sugar Residence — Candy Cane Lure",
      "Pega a isca Candy Cane Lure grátis na caixa de pesca da garagem branca a sudoeste de Ambrosia (Anti Sugar Residence) — é a única isca que pega o Candy Fish e não dá para comprar."),
    L("ambrosia", 76, 20, "Lake Leonida — Candy Fish",
      "Pesca o Candy Fish no Lake Leonida usando a Candy Cane Lure. Pin aproximado na área do lago (ponto do desafio do Cal).", true),
  ],

  /* ---------------- Colecionáveis: cópias alternativas ----------------
     Local 1 = pin principal da ficha; Local 2+ = cópia alternativa
     relatada pelos guias. São cópias do mesmo colecionável: o check é
     por lugar, mas marcar qualquer cópia fecha o item (grupo
     alternativo "copia") — a outra cópia não vira pendência. */
  // Axel Hughes: spawn garantido é o trailer em Ambrosia
  // (-3071,4028, arquivos do jogo). O Local 2 NÃO é spawn fixo
  // alternativo: é a caixa telefônica amarela ao lado da SM-69 no
  // topo da torre Badger, de conteúdo aleatório — o jogador tirou o
  // Axel dela (sem nunca ter ido ao trailer), outros jogadores
  // tiraram Tyson Brooks, Asher Rodriguez, Jacob Schneeman e
  // dinheiro da mesma caixa. Pin e altGroup mantidos: quem já marcou
  // continua marcado.
  "carta-backyard-wrestling-1": [
    { ...L("ambrosia", 47.73, 42.12, "Trailer em West Ambrosia — cópia dos arquivos do jogo",
      "Trailer verde e branco em West Ambrosia: no sofá preto do quintal dos fundos (no modo Mapa o lote parece vazio — o trailer e o ringue só aparecem no Satélite). É a cópia registrada nos arquivos do jogo. Pin exato (coordenadas do jogo).", false, "copia"), exact: true },
    { ...L("key-lento", 68.43, 62.92, "Caixa telefônica amarela — topo da torre Badger (conteúdo aleatório)",
      "Caixa telefônica amarela ao lado da SM-69, no topo da torre Badger R&D (Key Lento). Conteúdo aleatório por visita: daqui já saiu o Axel Hughes (conferido no jogo), mas outros jogadores tiraram Tyson Brooks, Asher Rodriguez, Jacob Schneeman e dinheiro da mesma caixa — não é spawn fixo do Axel. O spawn garantido é o trailer de West Ambrosia (Local 1). Pin verificado no marco (a torre), sem coordenada de arquivo.", false, "copia"), verified: true, randomBox: true },
  ],
  "carta-backyard-wrestling-7": [
    { ...L("grassrivers", 71.31, 66.35, "Barracão ao sul de Hamlet — spawn garantido",
      "Sul de Hamlet, fora da Aminita Rd, nordeste do Manatee Motel: dentro de um barracão, na boca de um jacaré decapitado. Spawn garantido (coordenadas dos arquivos do jogo).", false, "copia"), exact: true },
    { ...L("kalaga", 15.5, 29.8, "Caixa amarela (relato) — casa ao norte do Pay 'n' Spray de Grayson",
      "Relato: caixa amarela no deck dos fundos de uma casa ao norte do Pay 'n' Spray de Grayson. Conteúdo aleatório — pode sair outra carta, dinheiro ou joia; o spawn garantido é o barracão ao sul de Hamlet (Local 1). Pin aproximado em Grayson.", true, "copia"), randomBox: true },
  ],
  "carta-delights-dancers-1": [
    L("port-gellhorn", 62.0, 53.5, "Starlet Motel — cópia original",
      "Porta em frente à recepção, no chão do banheiro ao lado do vaso. Some após Checking Out no capítulo 2.", false, "copia"),
    { ...L("vice-city", 22.51, 89.79, "Southside — 2ª cópia recuperável",
      "Segunda cópia em Southside, Vice City, a leste do Reggie's Family Soul Food — recuperável depois do capítulo 2.", false, "copia"), exact: true },
  ],
  // Amber: os dois lugares citados pelos guias são caixas amarelas
  // (conteúdo aleatório). A coordenada dos arquivos do jogo
  // (-1858,1566) cai perto de Balsero, Vice City — é o spawn
  // garantido e vira o Local 1. progressKey preserva os checks de
  // quem já marcou Draper/Ocean Beach (loc-1/loc-2 antigos).
  "carta-delights-dancers-2": [
    { ...L("vice-city", 22.2, 21.18, "Balsero, Vice City — spawn garantido (arquivos do jogo)",
      "Spawn garantido: coordenada dos arquivos do jogo (-1858, 1566), perto de Balsero, Vice City. Os guias consultados não descrevem o marco deste ponto — quem te coloca na carta é o pin exato. Os lugares de Draper Island e Ocean Beach citados nos guias são caixas amarelas de conteúdo aleatório (Locais 2 e 3).", false, "copia"), exact: true, progressKey: "carta-delights-dancers-2--loc-balsero" },
    { ...L("port-gellhorn", 45.2, 44.2, "Caixa amarela (relato) — Draper Island",
      "Borda sul de Draper Island: caixa telefônica amarela na parede norte do prédio junto aos postos de guarda da estrada (onde fica o Futo do Moses). Conteúdo aleatório — a Amber já foi relatada aqui, mas outra visita pode dar outra carta, dinheiro ou joia. O spawn garantido é Balsero (Local 1).", false, "copia"), randomBox: true, progressKey: "carta-delights-dancers-2--loc-1" },
    { ...L("vice-city", 92, 46.5, "Caixa amarela (relato) — telhado a oeste do Cafe Orquidea, Ocean Beach",
      "Também relatada em caixa amarela no telhado a oeste do Cafe Orquidea, em Ocean Beach. Conteúdo aleatório, sem garantia da Amber. Pin aproximado em Ocean Beach.", true, "copia"), randomBox: true, progressKey: "carta-delights-dancers-2--loc-2" },
  ],
  "carta-vice-city-narcos-7": [
    L("port-gellhorn", 62.1, 53.6, "Starlet Motel — lavanderia (cópia original)",
      "Sobre uma máquina de lavar da lavanderia do Starlet Motel. Some após Checking Out no capítulo 2.", false, "copia"),
    { ...L("vice-city", 97.88, 27.72, "Ocean Beach — 2ª cópia recuperável",
      "Segunda cópia em Ocean Beach, Vice City, ao norte do Ocean Beach Refreshments — recuperável depois do capítulo 2.", false, "copia"), exact: true },
    L("vice-city", 95.1, 11.9, "Alternativa — posto de salva-vidas de Washington Beach",
      "Outro guia sugere uma cópia alternativa numa revista no posto de salva-vidas sul de Washington Beach. Pin aproximado no posto de salva-vidas da praia.", true, "copia"),
  ],
  "carta-los-santos-corkers-2": [
    L("port-gellhorn", 61.9, 53.4, "Cozinha do Starlet Motel — cópia original",
      "Grudada na geladeira da cozinha do Starlet Motel. Some após Checking Out no capítulo 2.", false, "copia"),
    L("ambrosia", 51.9, 39.7, "Ambrosia — 2ª cópia recuperável",
      "Segunda cópia em Ambrosia, a sudoeste do Biff's Gun Supply — recuperável depois do capítulo 2.", false, "copia"),
  ],
  "carta-vice-city-manatees-3": [
    L("vice-city", 32.4, 37.6, "Rockridge — passarela do Fleeca Field",
      "Passarela elevada do Fleeca Field à estação Manatees Stadium, em Rockridge: sob um banco.", false, "copia"),
    L("port-gellhorn", 41.4, 45.2, "Alternativa — telhado do Gellhorn Drive-In",
      "Alternativa: telhado do drive-in ao norte do Pay 'n' Spray de Port Gellhorn (Gellhorn Drive-In, junto à I-404 e Gellhorn Ave).", false, "copia"),
  ],
  "carta-liberty-city-swingers-1": [
    { ...L("vice-city", 44.23, 54.18, "Downtown — ponto de ônibus North Vice Ave A (spawn garantido)",
      "No chão junto ao banco do ponto de ônibus North Vice Ave A, em Downtown. Spawn garantido (coordenadas dos arquivos do jogo).", false, "copia"), exact: true },
    { ...L("key-lento", 68.5, 61, "Caixa amarela (relato) — garagem no meio de Key Lento",
      "Relato: caixa amarela numa garagem no meio de Key Lento. Conteúdo aleatório — sem garantia desta carta. Pin aproximado no centro da cidade.", true, "copia"), randomBox: true },
  ],
  "carta-liberty-city-swingers-2": [
    { ...L("grassrivers", 34.76, 55.11, "Watson Bay — trailer sobre a água (spawn garantido)",
      "Trailer vermelho e branco sobre a água perto da Seabell Ave, em Watson Bay: sob a cadeira da varanda. Spawn garantido (coordenadas dos arquivos do jogo).", false, "copia"), exact: true },
    { ...L("ambrosia", 120.6, 89.5, "Caixa amarela (relato) — armazém Celerica, Belville",
      "Relato: Belville, caixa telefônica amarela na parede dos fundos do armazém Celerica grande, a leste da joalheria Brilliant Cuts. Conteúdo aleatório — sem garantia desta carta. Pin aproximado em Belville (fora do recorte).", true, "copia"), randomBox: true },
  ],
  "carta-liberty-city-penetrators-3": [
    { ...L("ambrosia", 182.39, 43.27, "Waning Sands — casa bege na Catalan Blvd (spawn garantido)",
      "Casa bege à beira da água na Catalan Blvd, em Waning Sands: no sofá em L da varanda dos fundos do último andar (fora do recorte — pin na borda). Spawn garantido (coordenadas dos arquivos do jogo).", false, "copia"), exact: true },
    { ...L("key-lento", 73.5, 49.3, "Caixa amarela (relato) — prédio ao sul do The Rusty Anchor",
      "Relato: caixa amarela no prédio retangular logo ao sul do The Rusty Anchor, em Key Lento. Conteúdo aleatório — sem garantia desta carta.", false, "copia"), randomBox: true },
  ],
  "carta-liberty-city-penetrators-5": [
    { ...L("ambrosia", 119.68, 80.58, "Belville — parque das quadras de basquete (spawn garantido)",
      "Parque com duas quadras de basquete em Belville: assento mais baixo das arquibancadas mais ao sul (fora do recorte de Ambrosia — pin na borda). Spawn garantido: coordenada dos arquivos do jogo (-1294, 3159), perto de Belville.", false, "copia"), exact: true },
    { ...L("key-lento", 68.1, 62.2, "Caixa amarela (relato) — torre Badger R&D, Key Lento",
      "Relato: torre Badger R&D junto ao trailer do Donnie, armário pequeno na parede da varanda um andar abaixo do topo. Não está confirmado se é a caixa telefônica amarela do topo — trata como relato de conteúdo aleatório, sem garantia do Dimitri. O spawn garantido é Belville (Local 1).", false, "copia"), randomBox: true },
  ],
  "carta-america-s-next-top-hooker-1": [
    { ...L("vice-city", 89.18, 51.62, "South Ocean Beach — Harmony Plaza (spawn garantido)",
      "Prédio Harmony Plaza na Atlantic Ave, South Ocean Beach: no telhado inferior do meio. Spawn garantido (coordenadas dos arquivos do jogo).", false, "copia"), exact: true },
    { ...L("vice-city", 46.6, 32.8, "Caixa amarela (relato) — Big House Storage Inc., Crosstown",
      "Relato: telhado do Big House Storage Inc. em Crosstown, dentro da caixinha telefônica amarela junto à porta da escada. Conteúdo aleatório — sem garantia do Kalvyn. Pin aproximado em Crosstown.", true, "copia"), randomBox: true },
  ],
  "carta-america-s-next-top-hooker-2": [
    { ...L("vice-city", 35.05, 64.32, "East Salton — fora do Lusting Sensations",
      "Westbrook Dr, East Salton: fora do clube Lusting Sensations, sobre uma lixeira vermelha sob a mão de um manequim.", false, "copia"), exact: true },
    L("vice-city", 54.9, 9.8, "Alternativa — galpão de robôs, Decor District",
      "Alternativa: galpão de robôs na NE 17th St, Decor District, nordeste do Stockyard Speedshop — mesa dos fundos, junto ao computador. Só abre à noite (depois das 20h40), como Jason.", true, "copia"),
  ],
  "carta-america-s-next-top-hooker-4": [
    L("vice-city", 36.6, 73.9, "North Tequesta — torre de controle da ponte",
      "South Vice Ave, North Tequesta: torre de controle da ponte junto ao rio, térreo, dentro de uma revista.", false, "copia"),
    L("kalaga", 7, -30, "Alternativa — naufrágio nas Featherstone Islands",
      "Alternativa: contêiner junto ao naufrágio nas Featherstone Islands (fora do recorte — pin na borda).", false, "copia"),
  ],
  "carta-the-legends-of-ratface-26": [
    { ...L("grassrivers", 32.68, 55.61, "South Watson Bay — Randy's Big Gas Mart",
      "Randy's Big Gas Mart na Seabell Ave: área só de funcionários nos fundos, corredor, dentro do arquivo.", false, "copia"), exact: true },
    L("grassrivers", 28.5, 52.5, "Alternativa — atrás do Guns Aplenty!",
      "Alternativa: atrás do Guns Aplenty!, gaveta aberta contra a parede no térreo.", false, "copia"),
  ],
  "carta-right-wing-america-s-hero-8": [
    L("grassrivers", -11.1, -0.3, "Northern Capri — restaurante Cor Blimey!",
      "Restaurante Cor Blimey! em Northern Capri: num parapeito ao longo da lateral (fora do recorte — pin na borda).", false, "copia"),
    L("grassrivers", -11.4, 1.5, "Alternativa — casas ao norte do posto LTD, Capri",
      "Alternativa: casas coloridas logo ao norte do posto LTD — passe o portão de arame, no parapeito junto à parede verde.", false, "copia"),
  ],
  "carta-right-wing-america-s-hero-26": [
    L("grassrivers", 74.3, 34.2, "North Bluegrass — casa vermelha na Farmers Walk",
      "Casa vermelha na Farmers Walk, North Bluegrass: sobre o sofá azul junto ao pátio lateral.", false, "copia"),
    L("vice-city", 41.1, 39.7, "Alternativa — ponta norte de South Vice-Dale",
      "Alternativa: canteiro na ponta norte de South Vice-Dale — sobre um sofá gasto em frente a uma das casas. Pin aproximado no sul de Vice-Dale.", true, "copia"),
  ],
  "carta-right-wing-america-s-hero-30": [
    { ...L("grassrivers", 29.88, 54.39, "Watson Bay — bar abandonado Beachie's",
      "Bar abandonado Beachie's em Watson Bay: sobre um barril no pátio dos fundos.", false, "copia"), exact: true },
    L("grassrivers", 28.5, 52.5, "Alternativa — jardim a noroeste do Lori Scott Hair & Beauty",
      "Alternativa: jardim compartilhado de duas casas logo a noroeste do salão Lori Scott Hair & Beauty — sob a varanda da casa da direita, no corrimão. Pin aproximado em Watson Bay.", true, "copia"),
  ],
  "carta-ed-comics-universe-12": [
    L("grassrivers", -10.1, 1.6, "Centro de Capri — salão Elegance",
      "Salão Elegance na South Cunningham Dr, centro de Capri: num canto do telhado baixo do prédio amarelo atrás dele (fora do recorte — pin na borda).", false, "copia"),
    L("grassrivers", -10.3, 2.4, "Alternativa — beco do Viviv's Vegan Deli, Capri",
      "Alternativa: beco atrás do Viviv's Vegan Deli & Bakery na praça principal — escada e pranchas à direita, ao lado de uma mochila. Pin aproximado em Capri.", true, "copia"),
  ],
  "carta-ed-comics-universe-29": [
    L("grassrivers", 76.2, 51.7, "Hamlet Town Hall — Cicada Ave",
      "Hamlet Town Hall na Cicada Ave: no telhado sobre a entrada principal, atrás do muro baixo.", false, "copia"),
    L("grassrivers", 78.7, 63.3, "Alternativa — atrás do Valentin's Cuban Cuisine, Hamlet",
      "Alternativa: atrás do Valentin's Cuban Cuisine — suba no contêiner e mais um nível, ao lado de uma cadeira e um rádio. Pin aproximado em Hamlet.", true, "copia"),
  ],
  "revista-1": [
    { ...L("key-lento", 21.9, 73.27, "Chicky's Tiki Bar — Southwind (permanente)",
      "Sobre uma mesa no Chicky's Tiki Bar, em Southwind — cópia permanente.", false, "copia"), verified: true },
    L("key-lento", 72.13, 52.65, "Cópia da história — casa do Jason (cap. 1)",
      "Cópia da história: mesa da sala junto à janela leste da casa do Jason, só no capítulo 1.", false, "copia"),
  ],
  "revista-2": [
    { ...L("key-lento", 22.71, 72.63, "Píer nordeste do Chicky's Tiki Bar — Southwind",
      "Sobre uma mesa no deck inferior do prédio no píer nordeste do Chicky's Tiki Bar, em Southwind.", false, "copia"), verified: true },
    L("vice-city", 83.2, 17.4, "Cópia citada — sala de trauma do Ajax Gym",
      "Outro guia cita uma cópia na sala de trauma do Ajax Gym, em Washington Beach, acessível como Lucia a partir do capítulo 4.", false, "copia"),
  ],
  "revista-3": [
    L("key-lento", 70.9, 64.3, "Quintal a leste da Coastal Auto Care — Key Lento",
      "Sobre uma mesa no quintal de uma casa a leste da Coastal Auto Care, em Key Lento.", false, "copia"),
    L("port-gellhorn", 44.8, 44.9, "Local divergente — trailer em Lost Vista",
      "Outro guia situa num trailer em Lost Vista, Port Gellhorn (trailer park junto ao rio, fora da Gellhorn Ave).", false, "copia"),
  ],
  "revista-5": [
    { ...L("key-lento", 76.58, 49.04, "Expositor do 247 — Key Lento (permanente)",
      "No expositor do 247, em Key Lento — cópia permanente.", false, "copia"), verified: true },
    L("key-lento", 72.13, 52.65, "Cópia da história — galpão sob a casa do Jason (cap. 1)",
      "Cópia da história: galpão de ferramentas sob a casa do Jason, só no capítulo 1.", false, "copia"),
  ],
  "revista-8": [
    L("grassrivers", 73.2, 50.9, "Expositor do 247 — Hamlet (permanente)",
      "No expositor do 247, em Hamlet — cópia permanente.", false, "copia"),
    L("key-lento", 72.13, 52.65, "Cópia da história — deck dos fundos da casa do Jason (cap. 1)",
      "Cópia da história: deck dos fundos da casa do Jason, junto aos pesos, só no capítulo 1.", false, "copia"),
  ],
  "revista-11": [
    L("vice-city", 23, 88.9, "Xero Food Mart — Southside (permanente)",
      "No expositor do Xero Food Mart em Southside (Issue 69) — cópia permanente.", false, "copia"),
    { ...L("key-lento", 78.24, 48.78, "Cópia citada — casa de festa, Key Lento",
      "Outro guia cita uma cópia dentro da casa de festa no canto sudeste de Key Lento (Party House, Dolphin Drive).", false, "copia"), verified: true },
  ],
  "revista-12": [
    L("vice-city", 50.4, 68.9, "Tequesta Retreat — gazebo",
      "Sobre uma mesa sob um gazebo ao lado do prédio na ponta norte do Tequesta Retreat (uma carta colecionável fica bem ao lado).", false, "copia"),
    L("vice-city", 46.6, 34.7, "Local divergente — Jack of Hearts, Crosstown",
      "Outro guia situa no corredor do 2º andar do Jack of Hearts, em Crosstown (Issue 37). Pin aproximado no quarteirão.", true, "copia"),
  ],
  "revista-13": [
    L("vice-city", 97.3, 43.9, "Ocean Beach — bloco ao norte do parque (permanente)",
      "Bloco quadrado no lado norte do parque, sudoeste do WHS Ocean Beach: 3º andar, apartamento do canto nordeste, no quarto — cópia permanente.", false, "copia"),
    L("key-lento", 72.13, 52.65, "Cópia da história — mesa da sala da casa do Jason (cap. 1)",
      "Cópia da história: mesa da sala da casa do Jason, só no capítulo 1.", false, "copia"),
  ],
  "revista-14": [
    L("vice-city", 33.3, 45.6, "Little Cuba — motel a leste do Fast Cash (permanente)",
      "Motel logo a leste do Fast Cash pawn shop, em Little Cuba: sobre uma mesa no quarto do 2º andar — cópia permanente.", false, "copia"),
    L("vice-city", 51, 25.7, "Cópia da história — apartamento Bayside (até o cap. 3)",
      "Cópia da história: apartamento de Bayside, ao lado da banheira, até o fim do capítulo 3.", false, "copia"),
  ],
  "revista-16": [
    L("vice-city", 39.9, 22.3, "La Perle — casa ao norte do apartamento do Tyrone (permanente)",
      "Sobre a mesa da cozinha de uma casa ao norte do apartamento do Tyrone, em La Perle (uma carta na mesma casa) — cópia permanente.", false, "copia"),
    L("key-lento", 72.13, 52.65, "Cópia da história — mesinha da casa do Jason (cap. 1)",
      "Cópia da história: mesinha ao lado da cama da casa do Jason, só no capítulo 1. Um guia também cita cópia em Port Gellhorn, sem detalhar o ponto.", false, "copia"),
  ],
  "revista-20": [
    { ...L("ambrosia", 111.42, 88.23, "Belville — casa ao norte do Peewees (permanente)",
      "Na sala de uma casa ao norte do Peewees em Belville, a logo à direita da casa do Andy — cópia permanente (fora do recorte — pin na borda).", false, "copia"), exact: true },
    L("port-gellhorn", 62.0, 53.5, "Cópia da história — recepção do Starlet Motel (até o cap. 2)",
      "Cópia da história: mesa da recepção do Starlet Motel, até o fim do capítulo 2.", false, "copia"),
  ],
  "revista-21": [
    L("grassrivers", -10.3, 2.2, "Capri — casa na estrada noroeste (permanente)",
      "Casa na estrada noroeste de Capri: sobre a cama do quarto bem no topo das escadas (os moradores costumam atacar; nocauteie-os) — cópia permanente, fora do recorte.", false, "copia"),
    L("vice-city", 51, 25.7, "Cópia da história — apartamento Bayside (até o cap. 3)",
      "Cópia da história: apartamento de Bayside, mesa em frente à TV, até o fim do capítulo 3.", false, "copia"),
  ],
  "revista-27": [
    L("kalaga", 94.3, 51.9, "Millport — escritório do acampamento madeireiro (permanente)",
      "Sobre um balcão no escritório de obra pequeno do acampamento madeireiro ao norte de Millport — cópia permanente.", false, "copia"),
    { ...L("key-lento", 66.75, 65.2, "Cópia citada — casa de praia na Sunset Dr, Key Lento",
      "Outro guia cita uma cópia (Issue 99) na ponta da mesa de jantar de uma casa de praia na Sunset Dr, perto da Christmas House (suba as escadas externas).", false, "copia"), exact: true },
  ],

  /* ---------------- Animais: pontos de caça alternativos ----------------
     Pantera-negra (deck 5 do Bret): 3 lugares alternativos de caça —
     marcar UM satisfaz o grupo "caca" (não é cadeia). Correção
     16/12/2026: o ponto principal é a mata de North Kelly (zona
     roxa a leste de Port Gellhorn, sul do rio) — o achado
     documentado no jogo e a confirmação em jogo foram lá; o pin
     antigo de Kelly caía na mata do Monumento, fora da zona
     documentada, e saiu. Big Pine e Paradise seguem como
     alternativas citadas por guias. Pins aproximados (variante rara
     que vaga, sem coordenada de spawn); progressKey fixa a chave
     antiga de cada lugar para a reordenação não remapar check. */
  "animal-hunting-caca-14": [
    { ...L("port-gellhorn", 59.20, 42.60, "Mata de North Kelly (zona roxa)",
      "Ponto principal: a mata na borda norte da zona roxa de North Kelly, a leste de Port Gellhorn e ao sul do rio. Entra pela bifurcação norte (estrada leste–oeste × trilha de terra), segue a trilha para o sul e varre a mata dos dois lados com o Focus ligado — ela pode rosnar e passar a te caçar. Pin aproximado: marca a mata da zona, não um spawn exato; o sinal de que você está no ponto é o rosnado/rastro no Focus.", true, "caca"), progressKey: "animal-hunting-caca-14--loc-3" },
    { ...L("grassrivers", 32.37, 37.30, "Den do Big Pine Creek (alternativo)",
      "Alternativa citada por guias — não é onde o achado documentado nem a confirmação em jogo aconteceram. A toca fica no bloco de pinheiros ao sul do Big Pine Creek, ~290 m a oeste do creek: da Richardson Hunting Supplies segue rumo sudeste (~1,0 km), cruza o creek e entra no bloco de pinheiros com o Focus ligado e a Shrewsbury SM-69 pronta, de longe. Pin aproximado: a fonte dá a distância a partir do creek, não a coordenada do animal.", true, "caca"), progressKey: "animal-hunting-caca-14--loc-1" },
    { ...L("grassrivers", 40.41, 45.76, "Ilha NW do Paradise RV Park (alternativo)",
      "Alternativa citada por guias — não é onde o achado documentado nem a confirmação em jogo aconteceram. Mata da ilha a noroeste do Paradise RV Park: estaciona na margem, observa da ponte e entra a pé na mata densa. Pin aproximado: a fonte dá a ilha, não a coordenada exata.", true, "caca"), progressKey: "animal-hunting-caca-14--loc-2" },
  ],
};

// Quantos lugares o item tem (1 = item comum, sem sub-pins).
export function locationCount(itemId: string): number {
  return ITEM_LOCATIONS[itemId]?.length ?? 1;
}

// Chave de progresso de um lugar: item + posição na lista. Itens de um
// lugar só continuam usando o id puro, como sempre.
export function placeProgressId(itemId: string, index: number): string {
  return (
    ITEM_LOCATIONS[itemId]?.[index]?.progressKey ??
    `${itemId}--loc-${index + 1}`
  );
}

// Letra do sub-pin pela posição global do lugar no item (a, b, c…).
export function placeLetter(index: number): string {
  return String.fromCharCode(97 + index);
}

// Item concluído: todos os lugares obrigatórios feitos e, de cada
// grupo alternativo (cópias/começos equivalentes), pelo menos um feito.
export function placesComplete(itemId: string, done: boolean[]): boolean {
  const locations = ITEM_LOCATIONS[itemId];
  if (!locations) return done[0] ?? false;
  const groups = new Map<string, boolean>();
  for (let i = 0; i < locations.length; i++) {
    const loc = locations[i];
    if (!loc) continue;
    if (loc.altGroup) {
      groups.set(loc.altGroup, (groups.get(loc.altGroup) ?? false) || Boolean(done[i]));
    } else if (!done[i]) {
      return false;
    }
  }
  return [...groups.values()].every(Boolean);
}

// Lugar ainda necessário: pendente e o grupo alternativo dele ainda
// não foi satisfeito por outro lugar (cópia já pega não vira rota).
export function placeStillNeeded(
  itemId: string,
  index: number,
  done: boolean[],
): boolean {
  if (done[index]) return false;
  const locations = ITEM_LOCATIONS[itemId];
  const loc = locations?.[index];
  if (!locations || !loc?.altGroup) return true;
  return !locations.some(
    (other, i) => i !== index && other.altGroup === loc.altGroup && done[i],
  );
}
