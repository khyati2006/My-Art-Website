# K: drawings and paintings by Khyati

Portfolio and enquiry site for an artist working in pencil, charcoal, acrylic and mandala ink.
Built with React and Vite; it compiles to a static site that can be hosted anywhere.

## Run it

```bash
npm install
npm run dev      # local preview at http://localhost:5173
npm run build    # production files in dist/
```

## Live site

https://khyati2006.github.io/My-Art-Website/

Every push to `main` rebuilds and publishes it automatically (`.github/workflows/pages.yml`).

## Where things live

| What | Where |
| --- | --- |
| All text: artworks, prices, sizes, reviews, journal, FAQ, contact details | `src/data.js` |
| Artwork images (`name.webp` large, `name-s.webp` small) | `public/art/` |
| Which original photo becomes which image | `scripts/images.txt` |
| Pixel size of each image (keeps the layout steady while images load) | `src/dims.json` |
| Colour palettes shown on each artwork page | `src/palettes.json` (regenerate with `node scripts/palettes.mjs`, needs ffmpeg) |
| How much of each colour every artwork has (drives "search by colour") | `src/colours.json` (regenerate with `python3 scripts/colours.py` after adding images) |
| Behind the art: dated progress photos and the time-lapse video | `public/process/`, listed in `src/process.json` |
| Reviews, framing options, acrylic sections, visitor-count code | `src/data.js` (`REVIEWS`, `FRAMING`, `ACRYLIC_CATS`, `ARTIST.goatcounter`) |
| Pages and components | `src/App.jsx` |
| Design (colours, type, layout) | `src/index.css` |

Pages use hash links (`#work`, `#art-grey-wolf`, `#contact` and so on), so the site works from any folder or host.

## The look

A warm limewashed gallery wall: each work hangs on a white mat with a soft shadow, and the artwork of the month sits in an arched niche. The accent is deep bronze.

## Adding an artwork

1. Add the photo, then a line `name photoNumber` to `scripts/images.txt` and regenerate the images, `src/dims.json` and `src/palettes.json`.
2. Add an entry to `ART` in `src/data.js`. `views` lists the photographs: the first is the main image, the rest show other angles, the frame, or a halfway stage. Each has an `img` name and a `label`.
3. Set `cat` for acrylic works (animals, scenery, still-life, people), `framed: true` if it is already framed, and a few search words in `k`.
4. Fill in `w` and `h` (cm) and `p` (price in rupees) when known. Until every work has a size, the true-scale view stays hidden; until any work has a price, the price sorts stay hidden and works show "Price on request".

## Visitor counts

The site counts visits with [GoatCounter](https://www.goatcounter.com) (free, no cookies). Each artwork page is counted separately, so the dashboard shows how often every piece was opened. Put your GoatCounter code in `ARTIST.goatcounter` in `src/data.js` to turn it on.

## Before going public

- Confirm the titles, dates, sizes and prices in `src/data.js`.
- Replace the sample reviews, exhibitions, About text, journal drafts and contact details (Instagram, email, WhatsApp), then remove the preview banner in `src/App.jsx`.
- Swap the About photo for a photograph of the artist.
- Forms prepare a message for WhatsApp, email or copying; connect a form or mailing service if messages should arrive automatically.
