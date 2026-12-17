import { GENERIC_PHOTOS, ITEM_PHOTOS } from "./photos";

// Entrada clássica separada: mantém acesso via file:// e só é carregada
// ao renderizar uma ficha ou miniatura. As URLs das imagens não mudam.
export const photoData = { GENERIC_PHOTOS, ITEM_PHOTOS };
(window as Window & { detonadoPhotoData?: typeof photoData }).detonadoPhotoData = photoData;
