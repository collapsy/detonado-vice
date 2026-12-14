// Build do site estático: src/ (React + TypeScript) -> js/app.js + css/app.css
//
// As imagens NÃO entram no bundle: cada import de .webp vira a URL
// relativa "assets/..." do arquivo já presente em assets/ (mapas,
// fatias do mapa/satélite e fotos). Assim o repositório guarda cada
// imagem uma única vez e o GitHub Pages/Vercel servem tudo estático.
//
// Uso: bun install && bun run build
import tailwind from "bun-plugin-tailwind";
import { rename, mkdir } from "node:fs/promises";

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

const result = await Bun.build({
  entrypoints: ["src/main.tsx"],
  outdir: "js",
  naming: "[name].[ext]",
  minify: true,
  target: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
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

console.log(
  "build ok:",
  result.outputs.map((o) => `${o.path} (${(o.size / 1024).toFixed(0)} KB)`).join(", "),
);
