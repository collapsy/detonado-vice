// Build do site estático: src/ (React + TypeScript) -> js/app.js + css/app.css
//
// As imagens NÃO entram no bundle: cada import de .webp vira a URL
// relativa "assets/..." do arquivo já presente em assets/ (mapas,
// fatias do mapa/satélite e fotos). Assim o repositório guarda cada
// imagem uma única vez e o GitHub Pages/Vercel servem tudo estático.
//
// Uso: bun install && bun run build
import tailwind from "bun-plugin-tailwind";
import { createHash } from "node:crypto";
import { rename, mkdir, readFile, writeFile } from "node:fs/promises";

const assetUrlPlugin = {
  name: "asset-urls",
  setup(build) {
    build.onResolve({ filter: /\.(webp|png|jpe?g|gif)$/ }, (args) => ({
      path: args.path,
      namespace: "asset-url",
    }));
    build.onLoad({ filter: /.*/, namespace: "asset-url" }, (args) => {
      const idx = args.path.indexOf("assets/");
      const url = idx >= 0 ? args.path.slice(idx) : args.path;
      return {
        contents: `export default ${JSON.stringify(url)};`,
        loader: "js",
      };
    });
  },
};

await mkdir("js", { recursive: true });
await mkdir("css", { recursive: true });

// O registro de fotos pode ficar fora da abertura. O nome contém o hash
// do próprio arquivo, e a referência ao nome entra no hash do app.
const photoResult = await Bun.build({
  entrypoints: ["src/photo-data.ts"],
  target: "browser",
  format: "iife",
  minify: true,
  plugins: [assetUrlPlugin],
});
if (!photoResult.success || photoResult.outputs.length !== 1) {
  for (const log of photoResult.logs) console.error(log);
  throw new Error("build: não consegui gerar o catálogo de fotos");
}
const photoBytes = new Uint8Array(await photoResult.outputs[0].arrayBuffer());
const photoHash = createHash("sha256").update(photoBytes).digest("hex").slice(0, 16);
const photoPath = `js/photos-${photoHash}.js`;
await writeFile(photoPath, photoBytes);

const result = await Bun.build({
  entrypoints: ["src/main.tsx"],
  outdir: "js",
  naming: "[name].[ext]",
  minify: true,
  target: "browser",
  define: { "process.env.NODE_ENV": '"production"', __PHOTO_SCRIPT__: JSON.stringify(photoPath) },
  plugins: [assetUrlPlugin, tailwind],
});

if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

// O plugin do Tailwind emite o CSS ao lado do JS (js/app.css);
// o site espera css/app.css.
for (const output of result.outputs) {
  if (output.path.endsWith(".css")) {
    await rename(output.path, "css/app.css");
  } else if (output.path.endsWith(".js")) {
    await rename(output.path, "js/app.js");
  }
}

// Cache-busting derivado do conteúdo: a versão no index.html é
// "20261215-5-<hash>" do js/app.js + css/app.css recém-gerados. Qualquer
// mudança no bundle muda a URL, então o navegador nunca serve o app.js
// antigo em cache depois de uma publicação (foi o que aconteceu quando
// dois commits seguidos mantiveram o mesmo ?v= e o bundle nem foi
// regerado). Não edite o ?v= à mão: rode o build.
const [jsBytes, cssBytes] = await Promise.all([
  readFile("js/app.js"),
  readFile("css/app.css"),
]);
const bundleHash = createHash("sha256")
  .update(jsBytes)
  .update(cssBytes)
  .digest("hex")
  .slice(0, 8);
const version = `20261215-5-${bundleHash}`;
const indexHtml = await readFile("index.html", "utf8");
const stamped = indexHtml.replace(
  /(css\/app\.css|js\/app\.js)\?v=[^"']+/g,
  `$1?v=${version}`,
);
if (stamped === indexHtml && !indexHtml.includes(`?v=${version}`)) {
  console.error("build: não achei css/app.css?v=… nem js/app.js?v=… no index.html");
  process.exit(1);
}
await writeFile("index.html", stamped);

console.log(
  "build ok:",
  result.outputs.map((o) => `${o.path} (${(o.size / 1024).toFixed(0)} KB)`).join(", "),
  `· fotos sob demanda: ${photoPath} · versão ${version}`,
);
