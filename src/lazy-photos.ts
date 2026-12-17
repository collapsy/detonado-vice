import { useEffect, useState } from "react";

type PhotoData = typeof import("./photo-data").photoData;
declare const __PHOTO_SCRIPT__: string;

let loaded: PhotoData | undefined;
let request: Promise<PhotoData | undefined> | undefined;

function loadPhotoData() {
  if (request) return request;
  request = new Promise((resolve) => {
    const script = document.createElement("script");
    const finish = () => {
      loaded = (window as Window & { detonadoPhotoData?: PhotoData }).detonadoPhotoData;
      if (!loaded) {
        script.remove();
        request = undefined; // uma próxima ficha pode tentar de novo
      }
      resolve(loaded);
    };
    script.onload = finish;
    script.onerror = finish;
    script.src = __PHOTO_SCRIPT__;
    document.head.append(script);
  });
  return request;
}

export function usePhotoData(enabled = true) {
  const [data, setData] = useState(() => loaded);
  useEffect(() => {
    if (!enabled || data) return;
    let active = true;
    void loadPhotoData().then((photos) => {
      if (active && photos) setData(photos);
    });
    return () => { active = false; };
  }, [enabled, data]);
  return data;
}
