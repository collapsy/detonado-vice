import { MISSING_PHOTOS_ID, FIRST_PHOTO_INDEX, PHOTO_GUIDE, PHOTO_STOPS } from "./missing-photos";

const MURALS = "https://www.powerpyx.com/gta-6-all-1010-mural-locations/";
const GROWLER = "https://www.powerpyx.com/gta-6-girlypop-standout-vehicle-locations/";
const YAGO = "https://www.powerpyx.com/gta-6-race-against-yago-walkthrough/";
const SNAPMATIC = "Leia o post 1010 no Snapmatic com a sequência do capítulo 3 ativa, antes de fotografar.";
export type ChapterThreeCheck = {
  itemId: string; placeIndex?: number; name: string; landmark: string;
  gate: string; confidence: string; source: string;
};
const mural = (itemId: string, name: string, landmark: string): ChapterThreeCheck => ({
  itemId, name, landmark, gate: SNAPMATIC, confidence: "Marco e ponto de foto descritos na fonte", source: MURALS,
});

export const CHAPTER_THREE_CHECKS: readonly ChapterThreeCheck[] = [
  { itemId: "vc-del-rio", name: "Growler rosa · garagem Del Rio",
    landmark: "La Perle, estacionamento atrás do Auntie’s Place, perto do Twa Ponya Tattoo. Procure o laço rosa junto ao teclado: 92665.",
    gate: "No capítulo 3, resolva a conversa do laptop da Vanessa no apê Bayside antes da mudança.",
    confidence: "Garagem e código conferidos em guia com imagens", source: GROWLER },
  { itemId: "c3-yago", name: "Corrida do Yago · encontro em Salton",
    landmark: "Siga o marcador rosa com ampulheta em Salton. Fale com Santiago e escolha Freeway Run, a segunda corrida.",
    gate: "Com Jason, termine Bumper to Bumper e aguarde a mensagem. Quando a ampulheta aparecer, priorize a corrida.",
    confidence: "Siga o marcador do jogo; não use o pin fixo de corrida em Crosstown para esta missão", source: YAGO },
  mural("vc-mural-rockridge", "1010 · Rockridge", "Suba de elevador pelos Parlor Apartments e fotografe o prédio redondo a oeste."),
  mural("vc-mural-piker", "1010 · Compliance Theater", "Suba pelo prédio do Compliance Theater. No telhado, procure a antena sul e fotografe o terraço abaixo."),
  mural("vc-mural-newquay", "1010 · Extraction Service", "Use o elevador do saguão. No canto noroeste do telhado, fotografe o prédio mais baixo a oeste."),
  mural("vc-mural-crosstown", "1010 · Crosstown", "Calçada ao sul da estação Mule City Line. Espere o trem pintado parar para fotografar."),
  mural("vc-mural-ocean", "1010 · Ocean Beach", "Calçada a noroeste do Effluvia Bar. Mire na pintura sob o estacionamento a sudeste."),
  ...PHOTO_STOPS.map((photo, i) => ({
    itemId: MISSING_PHOTOS_ID, placeIndex: FIRST_PHOTO_INDEX + i, name: photo.name,
    landmark: photo.where, gate: "As três fotos já estão na Galeria. Examine a pista e depois use Reportar corpo.",
    confidence: "Pin aproximado; use o marco", source: PHOTO_GUIDE,
  })),
];
