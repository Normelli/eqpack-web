# EQpack – Hugo-webbplats

Statisk webbplats byggd med [Hugo](https://gohugo.io/), på svenska och engelska. Designen kommer från mockupen och innehållet från eqpack.se (hämtat december 2026). Den engelska texten är översatt från den svenska.

## Kom igång

```bash
bash scripts/hamta-media.sh   # hämtar bilder, filmer och PDF från gamla sajten (första gången)
hugo server                   # utveckling på http://localhost:1313
hugo --minify                 # bygg till mappen public/
```

Kräver Hugo 0.140 eller nyare (testat med 0.152.2).

Tills bilderna är hämtade visas grå platshållare. Skriptet lägger dem i `static/media/` och hoppar över filer som redan finns.

## Struktur

| Sökväg | Innehåll |
|---|---|
| `hugo.toml` | Inställningar, språk, menyer för båda språken och engelska adresser (till exempel `/en/industries/`) |
| `content/sv/` och `content/en/` | Allt innehåll, en mapp per språk. En sida och dess översättning har samma filnamn i båda mapparna |
| `content/sv/_index.md` | Texterna på startsidan (motsvarande fil finns i `en/`) |
| `i18n/sv.toml`, `i18n/en.toml` | Små texter i gränssnittet, till exempel knappar och rubriker |
| `branscher/` | En fil per bransch. `tone` styr färgen, `weight` ordningen och `products` vilka produkter som visas |
| `produkter-och-material/` | En fil per produkt. `category` (Material, Produkter eller Kundanpassat) styr filtret, `gallery` visar fler bilder |
| `nyheter/` | En fil per nyhet. `image` är huvudbilden, `summary` texten i listan |
| `kontakt.md` | Kontaktpersonerna ligger under `people` |
| `referenser.md` | Kundcasen ligger under `cases` |
| `data/kontakt.toml` | Adress, telefon, e-post, VAT och sociala länkar |
| `layouts/` | HTML-mallar |
| `assets/css/main.css` | All CSS |
| `assets/js/main.js` | Nyhetsbandet, scrolleffekten och produktfiltret |
| `static/media/` | Bilder och filmer (fylls av skriptet) |

## Skriva innehåll

- **Ny nyhet:** skapa `content/sv/nyheter/min-nyhet.md` och samma filnamn i `content/en/nyheter/`. Fyll i `title`, `date`, `image` och texten. På engelska styr `slug` adressen.
- **Sida bara på ett språk:** går bra, men då länkar språkväljaren inte till någon översättning för just den sidan.
- **Lokal film:** `{{< video src="/media/2020/06/film.mp4" caption="Text" >}}`
- **YouTube:** `{{< yt id="ZtMcsmJ0Dk0" title="Film om EQpack" >}}` (laddas från youtube-nocookie.com)
- **Bildgalleri i text:** `{{< gallery >}}` med en bildsökväg per rad och `{{< /gallery >}}`

## Gamla adresser

Varje sida på båda språken har `aliases` med sin gamla adress (till exempel `/sv_se/produkter/elektronik/`), så gamla länkar skickas vidare till de nya. Hugo gör det med en enkel omdirigeringssida. För riktiga 301-omdirigeringar kan samma lista läggas i värdens inställningar (till exempel `_redirects` på Netlify eller Cloudflare Pages).

## Publicera

Byggkommando `hugo --minify`, publiceringsmapp `public`. Fungerar på Cloudflare Pages, Netlify eller ett vanligt webbhotell (ladda upp innehållet i `public/`).

## Kvar att göra

- Kontaktformulär finns inte, eftersom en statisk sajt behöver en formulärtjänst för det.
- Lägg in Instagram-adressen i `data/kontakt.toml`.
- Typsnittet Outfit laddas från Google Fonts. Överväg att lägga filerna i projektet av GDPR-skäl.

## GitHub Pages

Arbetsflödet `.github/workflows/hugo.yml` bygger och publicerar sajten vid varje push till `main`.

1. Skapa ett repo på GitHub och pusha projektet till grenen `main`.
2. Gå till **Settings › Pages** och välj **GitHub Actions** under **Source**.
3. Vänta på körningen under fliken **Actions**. Adressen till sajten står i steget *Publicera*.
4. Egen domän: fyll i `eqpack.se` under **Settings › Pages › Custom domain** och peka DNS mot GitHub (se nedan). Bygget anpassar adresserna automatiskt.

DNS för egen domän: A-poster för `eqpack.se` till `185.199.108.153`, `185.199.109.153`, `185.199.110.153` och `185.199.111.153`, och en CNAME-post för `www` till `<användarnamn>.github.io`.

Bilder och filmer: lägg helst in `static/media/` i repot efter att ha kört `scripts/hamta-media.sh`. Annars försöker arbetsflödet hämta dem från gamla sajten vid varje bygge, vilket slutar fungera när den stängs.
