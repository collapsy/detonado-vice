// Conteúdo do detonado (capítulos, 100%, dinheiro, final), a partir das
// pesquisas em ~/workspace/gta6-detonado/ (14/12/2026). Divergências entre
// guias marcadas com ⚠️ e preservadas como nos arquivos de pesquisa.

export interface Missable {
  title: string;
  prazo: string;
  how: string;
}

export interface Chapter {
  num: number;
  name: string;
  region: string;
  protagonist: string;
  missions: string[];
  noReturn: string;
  intro: string;
  missables: Missable[];
  tips: string[];
  spoiler: boolean;
}

export const CHAPTERS: Chapter[] = [
  {
    num: 1,
    name: "Just Like Paradise",
    region: "Leonida Keys (Key Lento)",
    protagonist: "Jason (prólogo: Lucia)",
    missions: [
      "Prologue", "Gone Fishing", "Gear Up", "Just a Scratch", "Lab Fees",
      "Unwanted Attention", "Pipework", "Hey Arnold!", "Island Dreams",
      "Feng Shui", "Coming Home", "Buck Me", "Clean Up After Donnie",
      "Down to Earth", "Clear Skies", "Day Release", "Swamped", "Don Gone",
      "Recalibration", "Tourist Trap", "Home Sweet Home", "Discharge Time",
    ],
    noReturn: "Tourist Trap (20ª missão)",
    intro:
      "Ao começar Tourist Trap são três missões seguidas sem mundo aberto até o capítulo 2 — e nada na tela avisa. A casa do Jason pega fogo em Home Sweet Home e some todo o dinheiro fora do Family Savings. O fundo de US$ 5.000 sob o assoalho sobrevive e pode ser coletado depois. ⚠️ Um guia lista as missões 3 a 7 em ordem diferente dos demais.",
    missables: [
      { title: "Get Shirley's Rum + Steal the Scooter", prazo: "Início de Tourist Trap", how: "Shirley chama durante Pipework; a segunda tarefa vem ~1 dia depois do rum." },
      { title: "Dinheiro (bolso + conta + esconderijo)", prazo: "Início de Tourist Trap", how: "Deposita até US$ 5.000 no Family Savings — é o único que atravessa o capítulo. Vende os pacotes do Donnie antes de Swamped (Donnie ~US$ 3.400; Brian ~US$ 2.720)." },
      { title: "Preparar a casa + colar da Lucia (US$ 475)", prazo: "Antes de Coming Home", how: "Reparos, pintura, compras, flores e o colar do Siren's Chest sobem o relacionamento; parede sem pintar conta contra." },
      { title: "Ring the Bell! / Clock Out", prazo: "Antes de Swamped / horário das 16h", how: "Mensagem do Cal sobre o Rusty Anchor (camiseta + boné). Clock Out: aceita a ligação da Lucia após Day Release e vai ao Community Center antes das 16h. ⚠️ Um guia diz que a mensagem do Cal chega após Recalibration." },
      { title: "5 leituras da casa do Jason", prazo: "Fim do capítulo (a casa queima)", how: "Ashes of Glory, Lethal by Design, Orca, Body Copy e Off the Hook. Cópias em outros lugares contam para os 30/34." },
      { title: "Itens dentro de missões", prazo: "Ao sair da área/missão", how: "Charutos Macizo (Pipework), óculos da Lucia no iate (Day Release), revólver H&L .38 do Donnie no porta-malas em Don Gone (única arma única perdível do capítulo), jaqueta do Andy em Home Sweet Home." },
    ],
    tips: [
      "Mergulhos do Kenton, pesca do Cal e esconderijos Kingfisher pausam, mas voltam.",
      "Key Lento fica sob calor policial até Meet the Heders (capítulo 3); a vigilância acalma no meio do capítulo 3.",
      "O '70 Ganado do Jason volta numa garagem no sudeste de Hamlet — ⚠️ após a história (maioria) ou no mundo aberto do capítulo 5 (um guia).",
    ],
    spoiler: false,
  },
  {
    num: 2,
    name: "Paradise Lost",
    region: "Port Gellhorn (Kelly County)",
    protagonist: "Lucia (Jason volta em Coffee Break)",
    missions: [
      "What's in the Bag?", "Ambulance Chaser", "Just Moved In", "Girls' Trip",
      "Moses", "Daily Driver", "Slam Dunk", "Breakfast Run", "Coffee Break",
      "Afternoon Delight", "Checking Out",
    ],
    noReturn: "Checking Out (última; exige US$ 15.000)",
    intro:
      "O marcador de Checking Out aparece no quarto do Starlet Motel depois de Afternoon Delight e exige US$ 15.000 (“Prepare for Vice City”). Fecha o motel para sempre; Port Gellhorn fica “quente” e os carros ficam apreendidos no início do capítulo 3. ⚠️ Thrillbillies e Twist Wrist, Smash, Grab são opcionais para uns guias (11 missões) e principais para outros (13).",
    missables: [
      { title: "3 cartas + 2 revistas do Starlet Motel", prazo: "Início de Checking Out", how: "Vicki (banheiro do escritório), Victor Maravilla (geladeira), Bryson Powers (lavanderia); revistas na recepção e na cozinha. ⚠️ Um guia conta 2 cartas + 2 revistas. A carta da Vicki pode não ter cópia — mas cartas só pedem 15/18 conjuntos." },
      { title: "Conta da Linda (Behind on Payments)", prazo: "Fim do capítulo", how: "Paga antes: cresce com o tempo (US$ 900 citados) e ela devolve o colar da Lucia se você comprou." },
      { title: "Show da Vicki no Delights", prazo: "Mesmo dia de Girls' Trip", how: "Volta ao Delights como Lucia logo depois (15h–18h num guia; outro dá até Afternoon Delight)." },
      { title: "Ambulance Chaser", prazo: "Antes de Slam Dunk", how: "Destrói a ambulância roubada no celeiro a leste do motel. ⚠️ A lista majoritária a coloca como missão principal nº 2; guias de itens perdíveis a tratam como expirável." },
      { title: "CPD Moreland 850 (arma única)", prazo: "Ao sair da cena", how: "Encontro Capri Cops após Coffee Break: pega antes de deixar o local (carro de polícia ou van, conforme o guia)." },
      { title: "Saque dentro de missões", prazo: "Dentro da missão", how: "~US$ 1.000 em Slam Dunk e US$ 1.800+ em Afternoon Delight (um guia). Ajudar em Afternoon Delight rende a dança única do Jason sem procurado." },
    ],
    tips: [
      "O primeiro registro de carro no Moses é grátis — guarda para um Standout sem rastreador, não um sedã qualquer.",
      "Trabalhos do Moses, assaltos e tarefas em geral continuam depois, mas estão mais perto agora.",
      "Segura o produto do receptador Dunk (paga mal) para o Tyrone no capítulo 3.",
    ],
    spoiler: false,
  },
  {
    num: 3,
    name: "Tits Ass Drug Money",
    region: "Vice City",
    protagonist: "Jason e Lucia",
    missions: [
      "Welcome to Vice City", "Dealer's Choice", "Meet the Heders",
      "Dubious Provenance", "Mami Knows Best", "South Leonida Real Estate",
      "Tyrone", "Here, Kitty Kitty", "Car Service", "Top Billing",
      "Boobie Time", "First Impressions", "Caught Slipping",
      "Crosstown Traffic", "Credit Check", "Steal the Zorrusso for Randy",
      "Sinfrontera National Bank", "Security Expert", "Ride or Die",
      "Company Property", "The Missing Link", "Safe Word", "Cooties",
      "Bricked Up", "Hidden Charges", "The Cartel Heist",
    ],
    noReturn: "The Cartel Heist (trava suave — trata o início como prazo)",
    intro:
      "O capítulo mais longo (26 missões) — e é onde você está. ⚠️ Guias colocam o corte exato do Cartel Heist em lugares diferentes (início, fim ou 1ª missão do capítulo 4); trata começar o assalto como prazo. Depois dele: Hang Out mantém o mundo aberto até voltar para casa; Go Now começa o capítulo 4. O apartamento de Bayside se perde na mudança, no início do capítulo 4. Salva antes de Hidden Charges: o desempenho define o cronômetro do assalto (3 bombas = 12 min). Desbloqueios: Bayside 201, Key Cloner + Randy's Wish List, Cut-Off Tool, labs Kitty Litter, Smash 'n' Grabs de joalherias e Dye Pack Jammer (Credit Check).",
    missables: [
      { title: "Post 1010 no Snapmatic → murais → Cheetah", prazo: "Logo após Dealer's Choice", how: "Lê o post antes de fotografar. Some entre 46% e 55% da história ⚠️ (um guia diz 43% a 55%). Murais e garagem Southside estão nos pins 20–25 de Vice City." },
      { title: "Laptop da Vanessa → Growler + garagem Del Rio", prazo: "The Cartel Heist", how: "Devolver o laptop libera o Growler e a garagem Del Rio (pin 18/19 de Vice City) — não deixa passar do prazo." },
      { title: "Race Against Yago / Pick Up Shayna", prazo: "Cronometrada (ícone de ampulheta)", how: "Faz quando aparecerem. Perder o Yago pode travar o resto da cadeia dele." },
      { title: "Dubious Provenance (Halifax, 3 partes)", prazo: "Fim do capítulo", how: "Relógio Crowex Octane, ~US$ 2.500 e '32 Hustler. ⚠️ Guias divergem sobre a escolha da estátua — salve antes de decidir." },
      { title: "Pistola 1922 do Monty / Kalinga .50 do Gil", prazo: "Dentro das missões", how: "Monty: chão da sala de fotos em The Missing Link. Gil: cofre de treino em Safe Word. ⚠️ Alguns guias chamam de “1992” por engano." },
      { title: "2 revistas de Bayside", prazo: "Mudança (início do capítulo 4)", how: "Passion B.C. (banheiro) e Two Pricks in the Bush (sala). Têm cópias em outros lugares." },
      { title: "Bolsa em Bricked Up / carros do Y Hotel", prazo: "Durante a missão / capítulo 4", how: "US$ 3.500 se pegar a bolsa no tiroteio (um guia). Carros da Wish List perto do Y Hotel: pega agora, porque ele vira sua base." },
    ],
    tips: [
      "Kitty Litter Labs não precisa terminar no capítulo 3.",
      "Opcionais do capítulo: Yago (só Jason), Tyrone, Yasmani (joalherias), Andy (só Lucia), Randy (Wish List), Shayna e Get Your Wheels.",
      "Duas tarefas enviam US$ 5.000 cada à Lorena — reserva a grana.",
    ],
    spoiler: false,
  },
  {
    num: 4,
    name: "Vice City, Baby",
    region: "Vice City (Y Hotel)",
    protagonist: "Jason e Lucia",
    missions: [
      "Ocean Beach", "Another Life", "Company Cars", "Lawyer Up", "Party Hard",
      "Heavy Lifting", "Photo/Shoot", "Making Gainz", "Watch It",
      "Cash Injections", "Amateur Hour", "Dirty Work", "Too Much Baggage",
      "Adventures in Babysitting", "Fresh Evidence", "Power Play",
      "Child's Play", "Headliners", "Close Surveillance", "Delivery Method",
      "Team Building", "Fully Catered", "VCIA Takedown", "Sunset",
      "Starting From Zero",
    ],
    noReturn: "Sunset (24ª missão)",
    intro:
      "Duas travas: de Making Gainz (8ª) até VCIA Takedown (23ª) o casal não sai junto em público e o relacionamento pode cair — sobe antes, com atividades a dois. Sunset começa ao pegar o bilhete na recepção do Y Hotel e emenda no capítulo 5 sem mundo aberto de verdade: perde o hotel, procurado fixo em 5 estrelas e armas/roupas tomados (voltam após Operation Savage Glory). Salva antes de Heavy Lifting (sequência longa).",
    missables: [
      { title: "Bad Driver! (achar o Felipe)", prazo: "Início de Power Play (16ª)", how: "Abre após Party Hard. ⚠️ Um guia diz que só existe se o motorista fugiu no Cartel Heist. Matar = US$ 20.000; poupar = Declasse '80 Impaler. Salva antes." },
      { title: "This Is a Free Call From... (Shayna, só Lucia)", prazo: "Cronometrada — faça quando aparecer", how: "Após Lawyer Up, dirigindo perto de Hamlet como Lucia. Até ~US$ 6.500 em mercadoria. ⚠️ Um guia diz que pode aparecer no capítulo 3." },
      { title: "K17 do DWNPLY / LMG-6 do Francisco", prazo: "Dentro das missões", how: "K17: Headliners, escolha “Stay in the Club”, sala dos fundos do palco. LMG-6: VCIA Takedown, junto à van — pega antes de entrar na van de fuga." },
      { title: "Dinheiro na conta corrente", prazo: "Antes de Sunset", how: "⚠️ Guias divergem se o saldo zera ou só congela. Move para o Family Savings antes de pegar o bilhete no Y Hotel." },
      { title: "That's Where the Money Is... (Yasmani)", prazo: "Antes de Sunset (recomendado)", how: "Não some, mas abre os cofres grandes de banco — a chave do dinheiro do fim de jogo." },
    ],
    tips: [
      "Missões com troféu próprio: Breakfast Run, The Cartel Heist, Child's Play, Headliners, VCIA Takedown e Operation Savage Glory.",
      "KZ-59 do Pete (cofre 3718) pode cair neste capítulo ⚠️ — guias divergem entre fim do 3 e início do 4.",
    ],
    spoiler: true,
  },
  {
    num: 5,
    name: "Top of the World, Ma",
    region: "Vice City e Leonida (final)",
    protagonist: "Jason e Lucia",
    missions: [
      "Bird in the Hand", "Taking Liberties", "VC Baby", "Doggie Bag",
      "Operation Savage Glory", "Protective Custody", "The End of the Road",
    ],
    noReturn: "Prompt Proceed/Postpone antes de Protective Custody",
    intro:
      "Abre travado: as cinco primeiras rodam em sequência e o mundo aberto volta depois. O único ponto de não retorno que pergunta é o prompt na porta do escritório do Abe: ao confirmar Proceed, relacionamento, Family Savings e perfis criminais travam. Antes: save em slot separado e US$ 150.000 no BuckMe para a taxa do Abe. ⚠️ Um guia conta 9 missões (inclui Honest Abe e Unfinished Business); outro cita um pagamento de US$ 75.000 já no capítulo 4 — provavelmente são dois pagamentos distintos.",
    missables: [
      { title: "Quase nada se perde", prazo: "—", how: "O mundo aberto do capítulo 5 não tem itens perdíveis, porque o pós-jogo devolve você a ele. Dinheiro no bolso na reta final se perde; o Family Savings fica." },
      { title: "Carta Ichiro Yamada (Silver)", prazo: "Durante Doggie Bag", how: "Numa mesa da sala de armazenamento. Ninguém confirmou se dá para voltar depois — pega na passagem." },
      { title: "VC Baby: recusar o Mattia", prazo: "Na missão", how: "Encerra mais cedo: pula hospital, bônus máximo e cena de despedida." },
      { title: "Relacionamento nível 2", prazo: "Antes de Protective Custody", how: "Se estiver em Not So Hot, você escolhe ficar junto ou terminar — e o término fica no pós-jogo." },
    ],
    tips: [
      "Operation Savage Glory paga US$ 50.000 e rende residência Pegassi com garagem.",
      "Pós-créditos volta ao mundo aberto pré-Protective Custody; só espécie se perde.",
    ],
    spoiler: true,
  },
];

export interface CompletionGroup {
  title: string;
  rows: Array<{ line: string; need: string; note: string }>;
}

export const COMPLETION: CompletionGroup[] = [
  {
    title: "História e tarefas (12 itens)",
    rows: [
      { line: "Terminar a história", need: "Créditos", note: "História pesa 50% dos 100%." },
      { line: "Tarefas opcionais", need: "100", note: "Existem 200–300 (entregas, labs, pesca, estranhos, meditações)." },
      { line: "Operações de gangue", need: "39 de 39", note: "Sem folga. Saquear todos os itens-chave de cada esconderijo amarelo." },
      { line: "Bank Jobs", need: "22 de 22", note: "Sem folga. Desde Credit Check (cap. 3)." },
      { line: "Payday Loans", need: "7 de 7", note: "Sem folga. Balcão + cofre dos fundos." },
      { line: "Smash 'N' Grabs", need: "34 de 35", note: "Folga de 1. Penhores (cap. 2) e joalherias (cap. 3)." },
      { line: "Stick Ups", need: "50 de 91", note: "Folga grande." },
      { line: "Narcóticos receptados", need: "US$ 100.000", note: "Operações de gangue e flamingos." },
      { line: "Joias receptadas", need: "US$ 100.000", note: "Joalherias do capítulo 3 em diante." },
      { line: "Cédulas marcadas receptadas", need: "US$ 250.000", note: "Bancos e Payday Loans." },
      { line: "Cofres grandes (vaults)", need: "8 de 8", note: "Sem folga. Capítulo 4, após a missão da Yasmani que abre os cofres (nome atrás do spoiler do capítulo 4)." },
      { line: "Veículos receptados", need: "US$ 200.000", note: "Moses (cap. 2), Randy e Pay 'n' Spray (cap. 3)." },
    ],
  },
  {
    title: "Exploração e atividades (20 itens)",
    rows: [
      { line: "Conjuntos do Kenton (naufrágios)", need: "5 de 7", note: "Pula 2 conjuntos." },
      { line: "Conjuntos de cartas", need: "15 de 18 conjuntos", note: "Não são as 480 cartas: pulando três conjuntos de 36, fecha com 372/480." },
      { line: "Locais WAiNK escaneados", need: "100", note: "De 108 escaneamentos ⚠️ (um guia conta 112 ou mais)." },
      { line: "Descobertas subaquáticas", need: "33 de 33", note: "Sem folga — Kraken e Leviatã inclusos." },
      { line: "Revistas, livros e quadrinhos", need: "30 de 34", note: "Folga de 4 cobre as perdíveis de Bayside/casa do Jason." },
      { line: "Pontos de meditação", need: "15 de 18", note: "Maioria conta 1× por personagem — precisa dos dois. Platina pede as 18." },
      { line: "Flamingos de cocaína", need: "100 de 125", note: "Só os de bico preto-e-branco quebram." },
      { line: "Playlists únicas", need: "2 de 2", note: "Sem folga. The Vault + The Sniper of La Perle." },
      { line: "Estilos descobertos", need: "70 de 79", note: "Revistas de estilo, tatuagens e 34 relógios de luxo." },
      { line: "Corridas únicas vencidas", need: "30 de 40", note: "Folga de 10." },
      { line: "Ouros em desafios de corrida", need: "10 de 13", note: "Folga de 3." },
      { line: "Ouros em estandes de tiro", need: "42 de 42", note: "Sem folga. 2 estandes × 6 desafios." },
      { line: "Videogames jogados", need: "4 de 4", note: "Sem folga. Iniciar e sair conta." },
      { line: "Oponentes de sinuca vencidos", need: "5 de 7", note: "Folga de 2." },
      { line: "Locais de minigolfe", need: "2 de 3", note: "Folga de 1." },
      { line: "Cestas de basquete", need: "90 de 100", note: "Folga de 10." },
      { line: "Time trials de drone (Top Fun)", need: "42 de 42", note: "Sem folga nos locais; só 28 tempos-par exigidos." },
      { line: "Stunts", need: "300 de 397", note: "Qualquer mistura; voos sob pontes são o caminho rápido. Mesmo com voos+base jumps (267), faltam ≥33 saltos." },
      { line: "Desafios (challenges)", need: "70 de 80", note: "8 categorias × 10." },
      { line: "Target Decks do Bret (caça)", need: "15 de 15", note: "Sem folga. Encomendas de animais do Bret Vogel (não é skate): só Jason, a partir de Veteran Hunted no capítulo 2; carcaças Good/Pristine." },
    ],
  },
  {
    title: "Descoberta (3 itens)",
    rows: [
      { line: "Veículos base escaneados (WAiNK)", need: "200 de 277", note: "Standouts não contam; barcos e aeronaves contam." },
      { line: "Armas padrão encontradas", need: "50 de 66", note: "As ~130 variantes únicas não contam." },
      { line: "Animais estudados (binóculo)", need: "100 de 255", note: "Cada raça de cachorro/gato conta separada." },
    ],
  },
];

export const COLLECTIBLES: Array<{
  type: string;
  total: string;
  need: string;
  note: string;
}> = [
  { type: "Cartas colecionáveis", total: "480 em 18 conjuntos ⚠️ (um guia conta 481 cartas)", need: "15 conjuntos completos", note: "Vender carta em penhor não remove da coleção. Troféu Don't Touch My Deck com 3 conjuntos." },
  { type: "Flamingos de cocaína", total: "125", need: "100", note: "Bico preto-e-branco quebra; cai pacote ~US$ 600. Mariana 37, Vice-Dale 39, Kelly 19, Leonard 13, Lummox 17." },
  { type: "Escaneamentos WAiNK", total: "108 ⚠️ (112 ou mais, segundo um guia)", need: "Quaisquer 100", note: "31 Landmarks, 35 Curiosities, 23 Sculptures, 4 Peewees, 15 No Flusher Tags." },
  { type: "Arte de rua do Ahol", total: "112 em 11 grupos", need: "Não exigido", note: "Lista própria; não conta para os 100 escaneamentos. ⚠️ Um guia conta 113 artes." },
  { type: "Murais 1010", total: "5", need: "Não exigido", note: "Foto com câmera (não WAiNK). Início perdível no capítulo 3." },
  { type: "Underwater Discoveries", total: "33", need: "Todas", note: "Kraken #32, Leviatã, carcaças das Keys." },
  { type: "Conjuntos do Kenton", total: "7 conjuntos (41 relíquias)", need: "5 de 7", note: "Cerca de US$ 200 por relíquia vendida ao Kenton." },
  { type: "Revistas/livros/quadrinhos", total: "34", need: "Quaisquer 30", note: "27 itens + 7 Book Swaps. Cópias contam." },
  { type: "Revistas de tatuagem", total: "17 locais", need: "Dentro dos Styles", note: "Escanear libera o design nos 11 estúdios." },
  { type: "Relógios de luxo", total: "34", need: "Dentro dos Styles", note: "Cheats com 10 e 20 relógios." },
  { type: "Meditações", total: "18 sessões em 10 ou 11 locais ⚠️ (guias divergem)", need: "15", note: "Troféu Positive Mental Attitude aos 17 pontos marcados (a varanda do capítulo 1 não é exigida) — nada se perde." },
  { type: "Stunts", total: "397", need: "Quaisquer 300", note: "130 saltos, 202 pontes, 40 knife flights, 25 base jumps." },
  { type: "Animais", total: "255", need: "Estudar 100", note: "Ride 'Em Chihuahua conta." },
  { type: "Veículos base", total: "277 (+~280 Standouts)", need: "Escanear 200", note: "Standouts não contam para os 200." },
  { type: "Armas padrão", total: "66 + variantes únicas", need: "Descobrir 50", note: "Únicas: Tallaloko/Cursed Knife, Crabshack VF5, Laird 350, FF-50, Russo's/Brainwasher 1922…" },
  { type: "Pacotes escondidos (Hidden Packages)", total: "290", need: "Fora do 100%", note: "⚠️ Um guia lista também os meteoritos aqui (329 no total); outro nega. Não contam para o 100%." },
];

export interface MoneyChapter {
  chapter: string;
  best: string;
  pay: string;
  methods: string[];
}

export const MONEY: MoneyChapter[] = [
  {
    chapter: "Capítulo 1 — Key Lento",
    best: "Esconderijos e acampamentos de gangue",
    pay: "US$ 1.000–2.000 cada",
    methods: [
      "Pacotes do Donnie: Donnie paga ~US$ 3.400 no total, Brian ~US$ 2.720 — vende antes de Swamped.",
      "Mergulhos do Kenton: US$ 200–2.600 por saque, lento e seguro.",
      "Papagaio da Three Sheets: ~US$ 1.300 + ~US$ 900 + US$ 100.",
      "Drone Top Fun: US$ 750/1.500/3.000 por trial (entrada US$ 250).",
      "Meta: encher o Family Savings até US$ 5.000 antes de Tourist Trap.",
    ],
  },
  {
    chapter: "Capítulo 2 — Port Gellhorn",
    best: "Vender carros ao Moses",
    pay: "US$ 1.000–5.000/carro (maioria 1–2 mil)",
    methods: [
      "Moses compra carros sem rastreador; escaneia com WAiNK, entrega sem dano para bônus. Cooldown reseta dormindo.",
      "Operações de gangue (39): pequenos alguns milhares, grandes cinco dígitos — entre os melhores dinheiros do jogo.",
      "Roubar outros criminosos: bolsas de US$ 1.000–15.000; vai com os dois (2 bolsas cada).",
      "Demolition derby (Ambrosia): ~US$ 3.800–6.300 por vitória, sem procurado.",
      "Caça para o Bret: ~US$ 500/animal (javali grande rendeu US$ 2.500).",
      "Meta: US$ 15.000 para Checking Out. Dunk paga mal — segura para o Tyrone.",
    ],
  },
  {
    chapter: "Capítulo 3 — Vice City (você está aqui)",
    best: "Joalherias da Yasmani",
    pay: "US$ 10.000–25.000 cada",
    methods: [
      "Bancos pequenos: US$ 5.000–45.000 (Druthers e Lombank pagam melhor). Payday Loans: US$ 5.000–25.000 em ~3 min. Tudo em cédulas marcadas — planeja o receptador.",
      "ATM com guincho (Kamacho): ~US$ 7.000–8.000; trabalhos da Yasmani pagam US$ 10.000–13.000. Só depois do Dye Pack Jammer (Credit Check).",
      "Randy's Wish List: US$ 30.000 ou mais por carro perfeito ⚠️ (guias divergem se a lista tem 16 ou 22 carros).",
      "Pay 'n' Spray compra rastreados por ~US$ 4.000 (poucos por dia).",
      "Portas dos fundos com Snap Gun: US$ 6.000–15.000.",
      "Faz o trabalho de Payday Loans de US$ 1.000 da Yasmani, senão ela não vende as dicas seguintes.",
    ],
  },
  {
    chapter: "Capítulo 4 em diante",
    best: "Cofres grandes de banco",
    pay: "US$ 65.000–205.000 por cofre ⚠️",
    methods: [
      "Desbloqueiam após That's Where the Money Is... (Yasmani). 4 estrelas instantâneas; é o caminho para os US$ 2.000.000 do melhor final.",
      "Entregas do Pilot Pete (só Jason): US$ 10.000–20.000 por corrida.",
      "Custos: pagamento ao Abe de US$ 75.000 no capítulo 4 ⚠️ (um guia) e US$ 150.000 antes do final.",
      "Operation Savage Glory (cap. 5) paga US$ 50.000.",
      "Cheat de US$ 250.000 pós-história desliga save e troféus enquanto ativo — não usa.",
    ],
  },
];

export const ENDINGS: Array<{ name: string; req: string; outcome: string }> = [
  { name: "Melhor final — “Two Years Later”", req: "Hot Together 4/4 + 2 perfis Professional + US$ 2.000.000 no Family Savings → Shoot no Méndez → Swim for It → Exit a tempo", outcome: "Jason se entrega para Lucia escapar; dois anos depois ela usa as economias para libertá-lo e a família se reúne (Tomás aparece em todos os epílogos)." },
  { name: "Jason Takes the Fall (bom)", req: "Swim for It + Exit, Hot Together, perfil limpo, menos de US$ 2M", outcome: "Lucia escapa e cria o Tomás; Jason fica preso." },
  { name: "Jason Escapes with Rocco (bom)", req: "Terminar na conversa, aceitar o acordo, 2 Professional, ≥ US$ 500.000", outcome: "Lucia se entrega e sai livre; Jason escapa e depois deixa uma bolsa de dinheiro para ela." },
  { name: "Méndez's Deal (ruim)", req: "Aceitar o acordo ainda como casal", outcome: "Méndez usa os dois e manda prendê-los; o plano final sugere que foram mortos." },
  { name: "Defend Jason (ruim)", req: "Relacionamento ruim, atirar no Méndez, defender o Jason na torre", outcome: "Lucia morre ao lado dele." },
  { name: "The Sacrifice (ruim)", req: "Variante da torre", outcome: "Jason morre." },
  { name: "Failed Escape (ruim)", req: "Swim for It com perfil Violent/Psycho/Irredeemable e deixar o Exit expirar", outcome: "Os dois são baleados." },
  { name: "No Surrender (ruim)", req: "Não se render na ponte", outcome: "Os dois morrem." },
];
