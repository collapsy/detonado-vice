// Coordenada publicada pelo GTA Town (-5631, 3603), convertida para
// o recorte Port Gellhorn: origem (-8650, 6850), 5300 × 6300 m.
// O carro é um encontro aleatório; este ponto é uma referência de
// busca, não uma garantia de spawn.
export const UFO_FIRST = {
  x: 56.96,
  y: 51.54,
  where: "Estrada de terra a noroeste do Starlet Motel, perto das obras da US-183",
  source: "https://gtatown.com/pt-br/locations/ufo-abduction-starlet-motel-kelly-county",
  task: "A partir do capítulo 2, vá sozinho (Jason ou Lucia) depois das 2h da manhã. O ponto é cerca de 970 m a leste da estação de trem de Port Gellhorn, perto das obras da US-183. Procure um carro abandonado com portas abertas e luzes piscando. Se não estiver lá, afaste-se e volte em outra noite: o encontro é aleatório e pode surgir em outras estradas de Kelly County. Siga as roupas pela trilha até a luz, converse com a mulher e volte ao carro dela. Pare aqui para evitar spoilers da próxima etapa.",
} as const;

// A continuação é opcional e fica fechada até uma escolha explícita.
export const UFO_NEXT_SPOILER = "ufo-next" as const;
export const UFO_SECRET_ID = "pg-ovni";
export const UFO_NEXT_SECRET_ID = "gr-alien";
export const UFO_BONUS_ID = "bonus-ufo-alien-rescue-alien-dreams";

export function ufoSecretVisible(id: string, spoilers: ReadonlySet<string>): boolean {
  return id !== UFO_NEXT_SECRET_ID || spoilers.has(UFO_NEXT_SPOILER);
}

// Antes, o segredo inicial tinha dois lugares. Conserva as chaves antigas
// e migra seu primeiro check para o item de um só lugar; a continuação
// retém seu estado no registro de bônus sem substituir escolhas existentes.
type State = "pendente" | "feito" | "perdi";
export function migrateUfoProgress(map: Record<string, State>): Record<string, State> {
  const next = { ...map };
  const inherited = map[UFO_SECRET_ID] === "feito" ? "feito" : undefined;
  const first = map[UFO_SECRET_ID + "--loc-1"] ?? inherited;
  const second = map[UFO_SECRET_ID + "--loc-2"] ?? inherited;
  if (first !== undefined) next[UFO_SECRET_ID] = first;
  for (const [index, state] of [[1, first], [2, second]] as const) {
    const key = UFO_BONUS_ID + "--loc-" + index;
    if (state !== undefined && next[key] === undefined && map[UFO_BONUS_ID] !== "feito" && map[UFO_BONUS_ID] !== "perdi") {
      next[key] = state;
    }
  }
  return next;
}
