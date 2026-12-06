# K: drawings and paintings

Portfolio and enquiry site for an artist working in pencil, charcoal and acrylic.
Built with React and Vite; it compiles to a static site that can be hosted anywhere.

## Run it

```bash
npm install
npm run dev      # local preview at http://localhost:5173
npm run build    # production files in dist/
```

## Where things live

| What | Where |
| --- | --- |
| All text: artworks, prices, reviews, journal, FAQ, contact details | `src/data.js` |
| Artwork images (`name.webp` large, `name-s.webp` small) | `public/art/` |
| Colour palettes measured from each image | `src/palettes.json` (regenerate with `node scripts/palettes.mjs`, needs ffmpeg) |
| Pages and components | `src/App.jsx` |
| Design (colours, type, layout) | `src/index.css` |

Pages use hash links (`#work`, `#art-two-heads`, `#contact` and so on), so the site works from any folder or host.

## Before going public

- Replace every image in `public/art/` with photographs of the real artworks. The current ones are public-domain stand-ins from the Art Institute of Chicago (CC0), listed on the site's Image credits page.
- Replace the sample prices, reviews, exhibitions and contact details in `src/data.js`, then remove the preview banner in `src/App.jsx`.
- Forms prepare a message for WhatsApp, email or copying; connect a form or mailing service if messages should arrive automatically.
