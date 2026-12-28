# AI-Driven Vegetable Price Intelligence: Project Site

The website of research group **KND_CDAP_IT_9** (IT4010). The project helps Sri Lankan vegetable farmers see the harvest-time price before they plant, and warns them about gluts.

It is plain HTML, CSS and JavaScript. There is no build step and nothing to install.

| Page | What it shows |
|---|---|
| `index.html` | Home: loading screen, price hills (real WFP prices), four small demos, languages, milestones, team |
| `roadmap.html` | Five milestones as a growing crop, with each member's tasks as its roots, and the first six weeks |
| `data.html` | Data map: datasets flowing through the four components to the farmer, with parameters, backups, languages and years |
| `taf.html` | The 17 TAF slides. Old links such as `/#10` still open the right slide |

## Update the site

Almost everything on the home, roadmap and data map pages comes from **`js/project.js`**. Change it there and every page follows.

| To do this | Edit |
|---|---|
| Set a milestone date | `milestones` → `date` (now `null`, shown as "Date to be confirmed") |
| Move to the next milestone | `milestones` → `state`: `done`, `now` or `next` |
| Add the panel result | `milestones` → `topic` → `result` |
| Add slides or a report to a milestone | `milestones` → `materials`: `["Title", "file or link"]` |
| Add or change a dataset, its parameters or languages | `datasets` |
| Change what one member gives another | `handoffs` |
| Close an open decision | remove its line from `open` |

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
```

Then go to http://localhost:8000.

## Slide controls

| Key | Action |
|---|---|
| → / Space / Enter, or click the right half of the screen | Next slide |
| ←, or click the left half of the screen | Previous slide |
| N | Speaker notes (the script for each slide) |
| O | Overview of all slides |
| F | Full screen |
| Home / End | First / last slide |

The slides fill the whole window and there are no on-screen buttons. Use the keys above, or click: the right half of the screen goes forward, the left half goes back. Clicks on a chart, button, slider or table row work that part instead. On a touch screen, tap or swipe.

## Interactive slides

| Slide | What you can do |
|---|---|
| 3 · The problem | Hover the **real WFP price chart** to read monthly prices; switch crops on and off |
| 6 · The system | Point at a component to see what it does |
| 7 · Data and backups | Click a row to switch off its main source and see the backup take over |
| 9 · Component 1 | Show or hide our band and the ACI band; replay the animation |
| 11 · Component 2 | Watch the event being pulled out of a Sinhala headline |
| 13 · Component 3 | Move the cost slider and choose α to see when a crop is advised |
| 15 · Component 4 | Watch the unsupported price get caught and replaced |

## Presenting tips

- Press **N** to open the script for the current slide. Each member reads only their own part.
- Points on a slide appear one after another by themselves. Press → once to show them all at once, and again to move on.
- Open slide 3, 13 or 15 a few seconds early so the animation is ready when you start talking.
- Press **F** for full screen before the panel starts.

## Team

| | Member | Component |
|---|---|---|
| C1 | N.M. Ariyathilake (leader) | Shock-aware probabilistic price forecasting |
| C2 | R.M.P.P. Madawela | Bilingual (Sinhala–English) supply-event extraction |
| C3 | A.A.P. Diwyanjalee Amarasinghe | Glut early warning and crop recommendation |
| C4 | T.G.C.N. Karunathilaka | Claim-verified bilingual advisory agent |

Supervisor: Ms. Dinusha Premasiri · Co-Supervisor: Ms. Sonali Jayarathne

## Notes on the content

- The price chart on slide 3 is **real data**: WFP Sri Lanka Food Prices (HDX, CC BY-IGO), the median retail price across 31–36 district markets each month.
- All other charts are **illustrations of the expected pattern, not results**.

## Photo credits

All photos are from Wikimedia Commons:

- `terraces.jpg` (and the cropped `terraces-site.webp`): Dinkum, CC BY-SA 3.0
- `market.jpg`: Christopher, CC BY 2.0
- `carrot-field.jpg`: Yercaud-elango, CC BY-SA 4.0
- `roadside.jpg`: Omar AV, CC BY 3.0

## Files

```
index.html, roadmap.html, data.html   project pages
taf.html          all 17 slides
css/site.css      design of the project pages
js/project.js     all project facts (edit this one)
js/site.js        navbar and shared helpers
js/data.js        data map page
css/data.css      design of the data map page
js/roadmap.js     roadmap page
css/roadmap.css   design of the roadmap page
js/home.js        home page: loading screen, price hills and demos
css/home.css      design of the home page
js/prices.js      WFP price data for the charts
css/deck.css      slide design
css/web.css       player, toolbar, notes and interactive parts
js/app.js         navigation and interactions
js/notes.js       speaker script for each slide
assets/img/       photos
```
