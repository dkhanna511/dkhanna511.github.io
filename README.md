# Dheeraj Khanna

A static portfolio for GitHub Pages. Open `index.html` directly or run a local preview with `python3 -m http.server 8181 --bind 127.0.0.1` and visit [localhost](http://localhost:8181/).

## Editing

- The introduction, projects, publications, experience and contact links are in `index.html`. Projects use space-separated categories in `data-types`. The first three appear by default.
- Project case studies use the existing `*-details.html` URLs. Include new pages in `sitemap.xml`.
- `assets/css/main.css` and `assets/js/main.js` provide the layout, theme, filters, navigation and interactive portrait. Icons come from the bundled [Bootstrap Icons](https://icons.getbootstrap.com/).
- The portrait uses hand-placed illustrative boxes and pose coordinates tied to the current photograph. Recalibrate them when changing it.
- Use a public résumé. Check contact details, document metadata and photo GPS tags before publishing. Keep transcripts, notebook keys and notes outside this repository.

## Vision Notebook

The homepage footer links to the locked reader at `/notebook/`. The cover and encrypted snapshot are public. The reader opens the snapshot in the browser using a separate key file. The study log is stored locally in that browser. The snapshot does not sync with Obsidian.

Keep the key, source notes, exports and session logs outside the site. For a content update, replace only the sealed payload in `notebook/sealed.js` after rebuilding privately.

The original site was based on [iPortfolio by BootstrapMade](https://bootstrapmade.com/iportfolio-bootstrap-portfolio-websites-template/).
