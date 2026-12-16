// Ícones próprios por tipo de item (SVG originais, desenhados para
// este detonado — nenhum ícone copiado de outro guia). Um desenho por
// tipo/categoria, reutilizado em todo lugar: selo do pin no zoom
// médio/foco, cluster homogêneo, chip de filtro/legenda, miniatura da
// lista (fallback quando não há foto), busca global e cabeçalho/capa
// da ficha. Traço leve (stroke, sem imagem) para centenas de pins não
// pesarem no pan do celular; a cor vem de quem chama (grupo/camada).
import type { ReactNode } from "react";
import type { Category } from "./data";
import type { CollectibleType } from "./collectibles";
import type { CatalogLayer } from "./catalog";

export type TypeIconKind =
  | "carta"
  | "flamingo"
  | "revista"
  | "tattoo"
  | "stunt"
  | "ponte"
  | "knife"
  | "base"
  | "drone"
  | "meditacao"
  | "kenton"
  | "waink"
  | "deck"
  | "subaq"
  | "caixa"
  | "segredo"
  | "operacao"
  | "banco"
  | "cofre"
  | "fence"
  | "arma-unica"
  | "arma-padrao"
  | "loja-armas"
  | "animal"
  | "snapmatic"
  | "corrida"
  | "race-challenge"
  | "tiro"
  | "sinuca"
  | "golfe"
  | "fliperama"
  | "academia"
  | "pesca"
  | "desafio"
  | "atividade"
  | "stranger"
  | "garagem"
  | "standout"
  | "bonus"
  | "missao"
  | "trofeu"
  | "cheat"
  | "estilo"
  | "dinheiro"
  | "recompensa"
  | "alerta"
  | "curiosidade"
  | "colecionavel"
  | "carro"
  | "pin";

// Desenhos em grade 24×24, traço de 2 (o componente aplica). Cada tipo
// tem silhueta própria, legível a 14–16 px no selo do pin.
const GLYPHS: Record<TypeIconKind, ReactNode> = {
  // Carta colecionável: retângulo em pé com estrela no meio.
  carta: (
    <>
      <rect x="6" y="3" width="12" height="18" rx="2" />
      <path d="M12 7.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z" />
      <path d="M9 18h6" />
    </>
  ),
  // Flamingo de jardim: corpo, pescoço em S, bico e uma perna só.
  flamingo: (
    <>
      <path d="M14.5 4.2c1.8-.6 3.4.7 3.4 2.4l2.1 1.6-2.8.6c-.4 2.6-2 4.4-4.7 5" />
      <path d="M12.5 13.8c-2.8.6-6-.6-7.2-3-.9-1.9.2-3.9 2.2-4.4 1.7-.4 3.4.6 4.2 2.2" />
      <path d="M10 14.5V21M10 21H7.5M13.5 13.2l2 3.3" />
    </>
  ),
  // Revista/livro aberto.
  revista: (
    <>
      <path d="M12 6C10 4.4 6.8 3.8 4 4v15c2.8-.2 6 .4 8 2 2-1.6 5.2-2.2 8-2V4c-2.8-.2-6 .4-8 2z" />
      <path d="M12 6v15" />
    </>
  ),
  // Revista de tatuagem: coração com agulha diagonal.
  tattoo: (
    <>
      <path d="M12 20s-6.5-4.1-6.5-9A3.6 3.6 0 0 1 12 8.6 3.6 3.6 0 0 1 18.5 11c0 4.9-6.5 9-6.5 9z" />
      <path d="M16.5 3.5L11 12M14.8 3l3.2 3.2" />
    </>
  ),
  // Salto de manobra: rampa com arco tracejado.
  stunt: (
    <>
      <path d="M3 20h18M4 20l9-7v7" />
      <path d="M13.5 10.5c2.5-3.4 5.6-4.6 8-4.2" strokeDasharray="2.4 2.2" />
      <path d="M21.8 3.6l-.3 3-2.8-1.1" />
    </>
  ),
  // Voo sob ponte: tabuleiro, arco e aviãozinho embaixo.
  ponte: (
    <>
      <path d="M2.5 8h19M5 8v9M19 8v9M5 17c4.5-4.6 9.5-4.6 14 0" />
      <path d="M9.5 20.5l5-2-1.8.2L11 16.8l-.6 1.9-1.9-.3z" />
    </>
  ),
  // Knife flight: avião de lado, asas na vertical.
  knife: (
    <>
      <path d="M4 15c4.5-1 9.5-4.5 12-9l3.5-2.5c.8-.6 1.9.4 1.4 1.3L18 10c-2.3 3.8-6.6 6.4-11 7.2L4.6 18z" />
      <path d="M11 9.5L8 4.5M13.5 12.5l3 5" />
    </>
  ),
  // Base jump: paraquedas com pessoa.
  base: (
    <>
      <path d="M4 10a8 8 0 0 1 16 0c-1.8-1.2-3.6-1.2-5.3 0-1.8-1.2-3.6-1.2-5.4 0C7.6 8.8 5.8 8.8 4 10z" />
      <path d="M5 10.5L10.5 16M19 10.5L13.5 16" />
      <circle cx="12" cy="17.2" r="1.6" />
      <path d="M12 18.8V21M9.8 21h4.4" />
    </>
  ),
  // Drone Top Fun: quatro rotores e corpo.
  drone: (
    <>
      <circle cx="5" cy="5" r="2.4" />
      <circle cx="19" cy="5" r="2.4" />
      <circle cx="5" cy="19" r="2.4" />
      <circle cx="19" cy="19" r="2.4" />
      <path d="M6.8 6.8L10 10M17.2 6.8L14 10M6.8 17.2L10 14M17.2 17.2L14 14" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1.4" />
    </>
  ),
  // Meditação: figura sentada em lótus.
  meditacao: (
    <>
      <circle cx="12" cy="5.4" r="2.4" />
      <path d="M12 8.4v4.4M8.6 10.6c1.1 1 2.2 1.5 3.4 1.5s2.3-.5 3.4-1.5" />
      <path d="M4.5 18.5c2.5-2 5-2.9 7.5-2.9s5 .9 7.5 2.9c-2.5 1.3-5 2-7.5 2s-5-.7-7.5-2z" />
    </>
  ),
  // Tesouro do Kenton: baú com cadeado.
  kenton: (
    <>
      <path d="M4 10.5a8 5.5 0 0 1 16 0z" />
      <path d="M4 10.5h16V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z" />
      <rect x="10.4" y="12.4" width="3.2" height="3.6" rx="0.8" />
    </>
  ),
  // WAiNK: celular escaneando (cantos + olho).
  waink: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M9.5 8.5h5M9.5 15.5h5" />
      <circle cx="12" cy="12" r="1.7" />
    </>
  ),
  // Cartão do Bret: cartão-alvo com mira.
  deck: (
    <>
      <rect x="4" y="5.5" width="16" height="13" rx="2" />
      <circle cx="12" cy="12" r="3.4" />
      <circle cx="12" cy="12" r="0.6" fill="currentColor" />
      <path d="M12 5.5v2.6M12 15.9v2.6M4 12h2.6M17.4 12H20" />
    </>
  ),
  // Descoberta subaquática: ondas sobre âncora.
  subaq: (
    <>
      <path d="M2.5 6c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0" />
      <circle cx="12" cy="10.6" r="1.7" />
      <path d="M12 12.3V20M7 15.5c0 2.8 2.2 4.7 5 4.7s5-1.9 5-4.7M7 15.5L5.6 17M7 15.5l1.8.6M17 15.5l1.4 1.5M17 15.5l-1.8.6" />
    </>
  ),
  // Caixa amarela: cabine telefônica com aparelho.
  caixa: (
    <>
      <path d="M6 21V6.5L12 3.5l6 3V21" />
      <path d="M4.5 21h15M6 10h12" />
      <path d="M10 13.2c0 2.3 1.7 4 4 4l.8-1.6-2.2-1-.9.9a5.4 5.4 0 0 1-1.6-1.6l.9-.9-1-2.2z" />
    </>
  ),
  // Segredo/easter egg: faísca de quatro pontas.
  segredo: (
    <>
      <path d="M12 3l1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9z" />
      <circle cx="18.6" cy="18.6" r="1.3" />
    </>
  ),
  // Operação ilegal: máscara de assalto.
  operacao: (
    <>
      <path d="M4 9.5C6.5 7.8 9.2 7 12 7s5.5.8 8 2.5c-.4 3.4-2.2 5.6-4.6 6.2-1.1.3-2.2-.4-3.4-.4s-2.3.7-3.4.4C6.2 15.1 4.4 12.9 4 9.5z" />
      <circle cx="8.6" cy="11.4" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="15.4" cy="11.4" r="1.15" fill="currentColor" stroke="none" />
      <path d="M7 19.5h10" />
    </>
  ),
  // Banco: frontão com colunas.
  banco: (
    <>
      <path d="M3.5 8.5L12 4l8.5 4.5zM5 8.5h14" />
      <path d="M6 11v6M10 11v6M14 11v6M18 11v6M4 20h16" />
    </>
  ),
  // Cofre grande: porta com disco e raios.
  cofre: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <circle cx="12" cy="12" r="4.4" />
      <path d="M12 7.6V10M12 14v2.4M7.6 12H10M14 12h2.4" />
      <circle cx="12" cy="12" r="0.7" fill="currentColor" />
    </>
  ),
  // Fence/receptador: saco de dinheiro.
  fence: (
    <>
      <path d="M9.5 4h5M10.4 4c0 1.8-3.4 3.4-3.4 7.4A5.2 5.2 0 0 0 12.2 16.6 5.2 5.2 0 0 0 17.4 11.4c0-4-3.4-5.6-3.4-7.4" />
      <path d="M12.2 8.8v6M14 10.2c-.4-.7-1-1-1.8-1-1 0-1.8.6-1.8 1.4 0 1.9 3.6 1 3.6 2.8 0 .8-.8 1.4-1.8 1.4-.8 0-1.4-.3-1.8-1" />
      <path d="M6 20.5h12.4" />
    </>
  ),
  // Arma única: pistola com estrela.
  "arma-unica": (
    <>
      <path d="M3.5 7.5h13l1.5 3H9l-1.2 7H4.6l1-7H3.5z" />
      <path d="M17.5 10.5l2.8 2.2" />
      <path d="M15.8 16.6l.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z" />
    </>
  ),
  // Arma padrão: rifle.
  "arma-padrao": (
    <>
      <path d="M2.5 10.5h13.5l5.5-2.2v3.2h-4.2l-1 3.5h-3l.8-3.5H9.8l-1 4H6l1-4H2.5z" />
      <path d="M11 10.5V8.2h3.4v2.3" />
    </>
  ),
  // Loja de armas: vitrine com mira.
  "loja-armas": (
    <>
      <path d="M4.5 10L6 4.5h12L19.5 10c0 1.7-1.3 3-3 3-1 0-1.9-.5-2.4-1.3-.5.8-1.4 1.3-2.4 1.3s-1.9-.5-2.4-1.3C8.8 12.5 7.9 13 6.9 13c-1.7 0-3-1.3-3-3z" />
      <path d="M6 13.6V20h12v-6.4M9.5 20v-3.4h5V20" />
    </>
  ),
  // Animal: pata.
  animal: (
    <>
      <path d="M12 12.2c2.9 0 5.4 2.4 5.4 5 0 1.8-1.4 3-3.2 3-1 0-1.4-.4-2.2-.4s-1.2.4-2.2.4c-1.8 0-3.2-1.2-3.2-3 0-2.6 2.5-5 5.4-5z" />
      <circle cx="5.2" cy="10.6" r="1.7" />
      <circle cx="8.6" cy="6.6" r="1.8" />
      <circle cx="13" cy="5.6" r="1.8" />
      <circle cx="17.2" cy="7.6" r="1.7" />
    </>
  ),
  // Snapmatic Animals: câmera.
  snapmatic: (
    <>
      <rect x="3.5" y="7.5" width="17" height="12" rx="2" />
      <path d="M8.5 7.5L10 4.8h4L15.5 7.5" />
      <circle cx="12" cy="13.5" r="3.4" />
      <circle cx="17.8" cy="10.3" r="0.7" fill="currentColor" />
    </>
  ),
  // Corrida: bandeira quadriculada.
  corrida: (
    <>
      <path d="M5.5 21V3.5" />
      <path d="M5.5 4.5c4.5-1.8 8 1.6 13 0v8c-5 1.6-8.5-1.8-13 0z" />
      <path d="M9.8 3.9v7.6M14 5.2v7.6M5.5 8.5c4.5-1.8 8 1.6 13 0" />
    </>
  ),
  // Prova contra o relógio: cronômetro.
  "race-challenge": (
    <>
      <path d="M9.5 3h5M12 3v3.2" />
      <circle cx="12" cy="14" r="7" />
      <path d="M12 10v4l2.8 1.8" />
    </>
  ),
  // Estande de tiro: alvo com flecha.
  tiro: (
    <>
      <circle cx="10.5" cy="13.5" r="7" />
      <circle cx="10.5" cy="13.5" r="3.6" />
      <circle cx="10.5" cy="13.5" r="0.7" fill="currentColor" />
      <path d="M10.5 13.5L20 4M16.4 3.8h3.8v3.8" />
    </>
  ),
  // Sinuca: bola 8.
  sinuca: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="10.6" r="3.2" />
      <path d="M10.9 9.4c.3-.5.7-.7 1.1-.7s.8.2 1.1.7c-.3.5-.7.8-1.1.8s-.8-.3-1.1-.8zM10.9 11.9c.3-.5.7-.8 1.1-.8s.8.3 1.1.8c-.3.5-.7.7-1.1.7s-.8-.2-1.1-.7z" />
    </>
  ),
  // Golfe/minigolfe: bandeira no buraco.
  golfe: (
    <>
      <path d="M8 20.5V4" />
      <path d="M8 4.5l8 2.6-8 2.6" />
      <path d="M3.5 20.5h17" />
      <circle cx="16.5" cy="18.2" r="1.7" />
    </>
  ),
  // Fliperama: controle.
  fliperama: (
    <>
      <path d="M7 8h10a5 5 0 0 1 4.9 6.2c-.3 1.8-2.3 2.7-3.8 1.7L16 14.5H8l-2.1 1.4c-1.5 1-3.5.1-3.8-1.7A5 5 0 0 1 7 8z" />
      <path d="M7.6 10.8v3.4M5.9 12.5h3.4" />
      <circle cx="15.8" cy="11.2" r="0.8" fill="currentColor" />
      <circle cx="18" cy="13.4" r="0.8" fill="currentColor" />
    </>
  ),
  // Academia: haltere.
  academia: (
    <>
      <path d="M7 8v8M4.5 10v4M17 8v8M19.5 10v4M7 12h10" />
    </>
  ),
  // Pesca: peixe com anzol.
  pesca: (
    <>
      <path d="M3.5 13.5c2.8-3.6 6.4-5.4 10-5.4 3 0 5.4 1.4 7 3.6-1.6 2.2-4 3.6-7 3.6-3.6 0-7.2-1.8-10-5.4z" />
      <path d="M3.5 13.5L2.8 9.8M3.5 13.5l-.7 3.7" />
      <circle cx="16.8" cy="11.8" r="0.8" fill="currentColor" />
      <path d="M18.5 3.5v4.2" />
    </>
  ),
  // Desafio: medalha.
  desafio: (
    <>
      <circle cx="12" cy="14.5" r="5.5" />
      <path d="M8.8 9.8L6 3.5h4l2 3.6 2-3.6h4l-2.8 6.3" />
      <path d="M12 11.6l.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3z" />
    </>
  ),
  // Atividade (genérica): play em círculo.
  atividade: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M10 8.8l5.5 3.2L10 15.2z" />
    </>
  ),
  // Stranger: pessoa com interrogação.
  stranger: (
    <>
      <circle cx="10" cy="8" r="3.4" />
      <path d="M4 20.5c.7-3.4 3-5.2 6-5.2 1.2 0 2.3.3 3.2.9" />
      <path d="M17.2 13.2c-.9 0-1.6.6-1.6 1.4M17.2 13.2c.9 0 1.6.6 1.6 1.4 0 1.1-1.6 1.2-1.6 2.4" />
      <circle cx="17.2" cy="19.6" r="0.7" fill="currentColor" />
    </>
  ),
  // Garagem/casa: porta de garagem.
  garagem: (
    <>
      <path d="M4 10.5L12 4l8 6.5M6 9.5V20h12V9.5" />
      <path d="M9 20v-6.5h6V20M9 16.8h6" />
    </>
  ),
  // Standout: carro com estrela.
  standout: (
    <>
      <path d="M4.5 15.5l1.6-5A2 2 0 0 1 8 9h8a2 2 0 0 1 1.9 1.5l1.6 5" />
      <path d="M3.5 15.5h17V19h-2.6M3.5 19h2.6" />
      <circle cx="7.4" cy="19" r="1.7" />
      <circle cx="16.6" cy="19" r="1.7" />
      <path d="M12 3.2l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.9-1.6.9.3-1.7-1.2-1.2 1.7-.2z" />
    </>
  ),
  // Bônus/personagem: pessoa com mais.
  bonus: (
    <>
      <circle cx="10" cy="8" r="3.4" />
      <path d="M4 20.5c.7-3.4 3-5.2 6-5.2 1 0 2 .2 2.8.7" />
      <path d="M17.5 14v6M14.5 17h6" />
    </>
  ),
  // Missão: losango com exclamação.
  missao: (
    <>
      <path d="M12 3l7 9-7 9-7-9z" />
      <path d="M12 8v5.4" />
      <circle cx="12" cy="16.4" r="0.8" fill="currentColor" />
    </>
  ),
  // Troféu: taça.
  trofeu: (
    <>
      <path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z" />
      <path d="M7.5 5.5H4.8a2.8 2.8 0 0 0 2.9 4M16.5 5.5h2.7a2.8 2.8 0 0 1-2.9 4" />
      <path d="M12 13.5V17M8.5 20.5h7M10 17h4l.6 3.5H9.4z" />
    </>
  ),
  // Cheat: código entre chaves angulares.
  cheat: (
    <>
      <path d="M8 6L3.5 12 8 18M16 6l4.5 6L16 18" />
      <path d="M13.4 4.8l-2.8 14.4" />
    </>
  ),
  // Estilo: camiseta.
  estilo: (
    <>
      <path d="M9 4.5L4 8l2 3.4 2-1.2V20h8V10.2l2 1.2L20 8l-5-3.5a3.2 3.2 0 0 1-6 0z" />
    </>
  ),
  // Dinheiro: cédula.
  dinheiro: (
    <>
      <rect x="3" y="6.5" width="18" height="11" rx="1.8" />
      <circle cx="12" cy="12" r="3" />
      <path d="M6 9.5h.01M18 14.5h.01" strokeWidth="2.6" />
    </>
  ),
  // Recompensa: presente.
  recompensa: (
    <>
      <rect x="4.5" y="10" width="15" height="4" />
      <path d="M6 14v6.5h12V14M12 10v10.5" />
      <path d="M12 10c-2.6 0-4-1.2-4-2.8C8 5.6 9.4 4.8 10.6 5.4 12 6.1 12 8.4 12 10zm0 0c2.6 0 4-1.2 4-2.8 0-1.6-1.4-2.4-2.6-1.8C12 6.1 12 8.4 12 10z" />
    </>
  ),
  // Alerta: relógio despertador.
  alerta: (
    <>
      <circle cx="12" cy="13.5" r="7" />
      <path d="M12 9.8v3.7l2.6 1.6M5.6 5.2L3.8 3.4M18.4 5.2l1.8-1.8M6.8 19.6L5.2 21M17.2 19.6l1.6 1.4" />
    </>
  ),
  // Curiosidade: olho.
  curiosidade: (
    <>
      <path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12z" />
      <circle cx="12" cy="12" r="3.2" />
    </>
  ),
  // Colecionável (genérico): gema.
  colecionavel: (
    <>
      <path d="M7 4h10l3.5 5L12 20 3.5 9z" />
      <path d="M3.5 9h17M12 20L8.8 9l2-5M12 20l3.2-11-2-5" />
    </>
  ),
  // Carro.
  carro: (
    <>
      <path d="M4.5 15.5l1.6-5A2 2 0 0 1 8 9h8a2 2 0 0 1 1.9 1.5l1.6 5" />
      <path d="M3.5 15.5h17V19h-2.6M3.5 19h2.6M9.1 19h5.8" />
      <circle cx="7.4" cy="19" r="1.7" />
      <circle cx="16.6" cy="19" r="1.7" />
      <path d="M8.4 9L9.6 5.8h4.8L15.6 9" />
    </>
  ),
  // Pin genérico (outros).
  pin: (
    <>
      <path d="M12 21s-6.8-5.6-6.8-11A6.8 6.8 0 0 1 12 3.2 6.8 6.8 0 0 1 18.8 10c0 5.4-6.8 11-6.8 11z" />
      <circle cx="12" cy="10" r="2.6" />
    </>
  ),
};

export function TypeIcon({
  kind,
  className = "h-4 w-4",
  style,
}: {
  kind: TypeIconKind;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden
      focusable="false"
    >
      {GLYPHS[kind]}
    </svg>
  );
}

const COLLECTIBLE_ICON: Record<CollectibleType, TypeIconKind> = {
  cartas: "carta",
  flamingos: "flamingo",
  "stunt-jumps": "stunt",
  pontes: "ponte",
  knife: "knife",
  base: "base",
  subaq: "subaq",
  drones: "drone",
  meditacoes: "meditacao",
  kenton: "kenton",
  waink: "waink",
  tattoo: "tattoo",
  revistas: "revista",
  decks: "deck",
  caixas: "caixa",
};

export function iconForCollectible(type: CollectibleType): TypeIconKind {
  return COLLECTIBLE_ICON[type];
}

const LAYER_ICON: Record<CatalogLayer, TypeIconKind> = {
  operacoes: "operacao",
  bancos: "banco",
  vaults: "cofre",
  "armas-unicas": "arma-unica",
  "armas-padrao": "arma-padrao",
  "lojas-armas": "loja-armas",
  standouts: "standout",
  garagens: "garagem",
  corridas: "corrida",
  "race-challenges": "race-challenge",
  tiro: "tiro",
  sinuca: "sinuca",
  campos: "golfe",
  fliperamas: "fliperama",
  academias: "academia",
  pesca: "pesca",
  challenges: "desafio",
  animais: "animal",
  snapmatic: "snapmatic",
  strangers: "stranger",
  styles: "estilo",
  bonus: "bonus",
  trofeus: "trofeu",
  cheats: "cheat",
  randy: "carro",
  especiais: "carro",
  album: "waink",
};

export function iconForLayer(layer: CatalogLayer): TypeIconKind {
  return LAYER_ICON[layer];
}

const CATEGORY_ICON: Record<Category, TypeIconKind> = {
  "Easter egg": "segredo",
  Curiosidade: "curiosidade",
  Recompensa: "recompensa",
  Colecionável: "colecionavel",
  Carro: "carro",
  Alerta: "alerta",
};

export function iconForCategory(category: Category): TypeIconKind {
  return CATEGORY_ICON[category];
}
