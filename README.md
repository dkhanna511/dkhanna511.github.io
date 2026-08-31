# dkhanna511.github.io

Personal portfolio site for Dheeraj Khanna — Computer Vision & ML Engineer.

Live at **https://dkhanna511.github.io**

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | Single-page site: about, updates, publications, skills, experience, projects, contact |
| `*-details.html` | Individual project pages |
| `assets/css/main.css` | All styles (based on the iPortfolio template, heavily customised) |
| `assets/js/main.js` | Nav, AOS, typed text, isotope filtering, lightbox |
| `assets/img/` | Images — keep these optimised, see below |
| `assets/vendor/` | Third-party CSS/JS (Bootstrap, AOS, Swiper, Isotope, GLightbox) |

## Local development

No build step. Serve the folder over HTTP:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly via `file://` mostly works but some paths behave differently — prefer the server.

## Deploying

Push to `master`. GitHub Pages serves the repo root.

## Adding images

Images are the main performance risk on this site. Before committing anything to
`assets/img/`, resize and recompress it:

```bash
# cap width at 1400px and recompress
sips -Z 1400 -s format jpeg -s formatOptions 80 input.png --out assets/img/portfolio/name.jpg
```

Aim to keep any single image under ~250 KB and the whole `assets/img/` directory
under a few MB. Add `loading="lazy"` to images below the fold.

## Credits

Built on the [iPortfolio](https://bootstrapmade.com/iportfolio-bootstrap-portfolio-websites-template/) template by BootstrapMade.
