# Detonado Vice

Guia de fã de **GTA 6** em pt-BR: detonado completo com mapa interativo,
checklist e fichas com fotos — site 100% estático, progresso salvo no
navegador de cada jogador.

> **Projeto de fã, sem afiliação com a Rockstar Games ou a Take-Two
> Interactive.** Grand Theft Auto e GTA são marcas de seus respectivos
> donos. O nome do projeto é "Detonado Vice" justamente para não usar
> a marca no título; "guia de fã de GTA 6" é só a descrição.

## O que tem

- **Capítulos 1–5** com missões, itens perdíveis e prazos (capítulos 4–5
  e o final atrás de painéis de spoiler)
- **Mapa das 6 regiões** (Key Lento, Port Gellhorn, Vice City,
  Grassrivers, Ambrosia, Kalaga/Lummox) sobre o mapa do jogo, com pins,
  clusters, modo foco (só o pin selecionado, aproximado), camada
  **Tudo** (todos os pins da região, coloridos por grupo), camada
  **satélite** no zoom fundo, nomes de lugares com botão **Aa** e rota
  por proximidade ("próximo pendente")
- **1.311 colecionáveis mapeados** (cartas, flamingos, stunt jumps,
  voos sob pontes, knife flights, base jumps, subaquáticas, drones,
  meditações, Kenton, WAiNK, revistas, cartões do Bret)
- **Operações ilegais e fences, bancos e vaults, armas** (66 padrão +
  únicas), **Standouts e garagens**, **atividades**, **255 animais**,
  **Strangers & Freaks e Styles**, **personagem** (stats, bônus
  permanentes, Criminal Profile, Hot Together e tracker do Family
  Savings rumo a US$ 2 milhões), **55 troféus**, **61 cheats**,
  **métodos de dinheiro** e **checklist de 100%**
- **Fichas com foto do item e do local** quando a fonte tem screenshot
  (sem foto, a ficha simplesmente não reserva espaço)
- **Busca global** em tudo, com abertura direta na ficha/foco no mapa
- **Progresso local**: checklist (pendente/feito/perdi) e saldo do
  Family Savings ficam no `localStorage` do navegador — sem conta, sem
  servidor, sem coleta de dados. Limpar os dados do site apaga o
  progresso.

Onde os guias divergem (preço, código, janela de horário), a ficha
mostra os dois valores com ⚠️ em vez de escolher um em silêncio.

## Estrutura

```
index.html        página (meta tags, slot de anúncio desativado)
js/app.js         bundle compilado (não edite à mão)
js/photos-*.js    registro de fotos, carregado sob demanda (gerado)
css/app.css       CSS compilado (não edite à mão)
data/*.json       dados exportados (itens, pins, fichas, capítulos, 100%)
assets/           mapas, fatias do mapa/satélite e fotos (webp)
src/              código-fonte React + TypeScript (é aqui que se edita)
scripts/          build e exportação de dados
```

O site publicado é só `index.html` + `js/` + `css/` + `assets/`
(`data/` e `src/` são para quem contribui). As imagens não entram no
bundle: cada import vira a URL relativa `assets/...`, então o site
funciona em subpath (GitHub Pages de projeto) sem configuração.

## Rodar local

Qualquer servidor estático serve, por exemplo:

```bash
bunx serve . -l 4173
# ou: python3 -m http.server 4173
```

Abrir o `index.html` direto do disco (`file://`) também funciona na
maioria dos navegadores, mas o progresso pode não persistir em alguns —
prefira o servidor local.

## Publicar

### GitHub Pages

1. Suba o repositório para o GitHub.
2. **Settings → Pages → Build and deployment → Source: Deploy from a
   branch**, branch `main`, pasta `/ (root)`.
3. O site fica em `https://SEU-USUARIO.github.io/detonado-vice/`.

Não precisa de build no Pages: `js/app.js` e `css/app.css` já vão
compilados no repositório, junto com o registro de fotos em `js/`. (Não use Git LFS: o Pages não serve arquivos
LFS.)

### Vercel

Importe o repositório na Vercel como projeto estático — o
`vercel.json` já declara `framework: null` e sem comando de build, ou
seja, publica os arquivos como estão. Se preferir compilar no deploy,
troque para build command `bun run build` e output directory `.`.

## Desenvolver

Requer [Bun](https://bun.sh):

```bash
bun install
bun run build        # src/ -> js/app.js + css/app.css
bun run export-data  # src/*.ts -> data/*.json
```

Depois de editar `src/`, rode os dois e commite junto o resultado
(`js/`, `css/`, `data/`) — é isso que o Pages/Vercel servem. O build
também carimba no `index.html` a versão de cache-busting
(`?v=20261215-5-<hash do bundle>`): qualquer mudança no `app.js`/`app.css`
muda a URL, então o navegador não serve o bundle antigo em cache.
Nunca edite o `?v=` à mão nem publique `src/` sem regerar `js/`/`css/`.

### Corrigir um pin (pull request)

1. Ache o item: segredos em `src/data.ts`, colecionáveis em
   `src/collectibles.ts`, operações/armas/animais/etc. em
   `src/catalog.ts` e `src/expansion.ts`, nomes de lugares em
   `src/places.ts`.
2. `x`/`y` são **porcentagem da largura/altura do recorte da região**
   (0–100 dentro do recorte; fora disso o pin fica na borda com seta).
   Pins com coordenada publicada do jogo seguem a projeção dos tiles
   GTADB; pins só com bairro/cidade na fonte são aproximados de
   propósito e a ficha traz a referência exata — não "precise" um pin
   sem fonte.
3. No PR, diga **como você conferiu** (screenshot no jogo, coordenada,
   marco visual) e rode `bun run build && bun run export-data`.

## Créditos e fontes

- **Mapas e tiles** (mapa do jogo e satélite): [GTADB](https://map.gtadb.org)
- **Fotos das fichas** (arte/renders/screenshots de item e local, com
  crédito em cada foto): [mappulse.gg](https://mappulse.gg/gta-6/collectible-cards),
  [gamemapa.com](https://gamemapa.com/en/gta-6/tools/animals/),
  [gta6arabi.com](https://gta6arabi.com/wikis/gta-6/Stunt_Jumps),
  [gta6heists.com](https://www.gta6heists.com/robberies),
  [wikigtavi.com](https://www.wikigtavi.com/properties) e allgta6.org
- **Guias consultados** (capítulos, perdíveis, regiões, colecionáveis,
  100%): [GTA6Eggs](https://gta6eggs.com/guides/missables-points-of-no-return),
  [GTASide](https://gtaside.com/tips/gta6/missables/),
  [GTA6 Codebook](https://gta6codebook.com/mission-list/),
  [ScreenRant](https://screenrant.com/gta-6-chapter-3-missable-items-quests-weapons/),
  [OpLoot](https://oploot.com/blog/gta-6-easter-eggs),
  [Every Easter Egg](https://everyeasteregg.com/region/vice-city),
  [GTAScoop](https://gtascoop.com/guides/gta-6-collectibles/),
  [GTA Field Guide](https://gtafieldguide.com/guides/100-percent-completion/) e
  [Game Overdrive](https://gameoverdrive.com.br/easter-eggs-gta-6-onde-encontrar/)

Dados, imagens e nomes do jogo pertencem às suas respectivas fontes e
donos; este repositório só os compila com crédito, para uso de fã.

## Licença

Código sob licença MIT (ver `LICENSE`). A licença cobre **o código** —
não os dados, imagens ou marcas de terceiros citados acima.
