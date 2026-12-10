# JSON-Driven Personal Portfolio

**Author:** Gene Kerby B. Dionaldo (IT 110, Section AIBJ1)
**Repository:** https://github.com/genekerbydionaldo-creator/dionaldo-genekerby-portfolio
**Live site:** https://genekerbydionaldo-creator.github.io/dionaldo-genekerby-portfolio/

## Description
A personal portfolio whose content comes entirely from `data/portfolio.json`. JavaScript fetches the file and builds every section in the page.

## Technologies
HTML5, CSS3 (Flexbox, Grid, media query), vanilla JavaScript, JSON, GitHub Pages.

## Features
- Loads and renders content with `fetch()`, with loading and error states (retry button)
- Add a project, skill, education record, or social link by editing only the JSON
- Dark/light theme (remembers your choice)
- Mobile navigation menu
- Project search and technology filter
- Back-to-top button
- Active navigation highlighting
- Responsive from mobile to desktop, with keyboard focus styles

## Screenshots
![Desktop view](screenshots/desktop.png)
![Mobile view](screenshots/mobile.png)

## Run locally
`fetch()` needs a server: run `python -m http.server` in this folder and open http://localhost:8000.
