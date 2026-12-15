# AI-Driven Vegetable Price Intelligence: TAF Evaluation Presentation

An interactive web presentation for the TAF evaluation of group **KND_CDAP_IT_9** (IT4010). The project helps Sri Lankan vegetable farmers see the harvest-time price before they plant, and warns them about gluts.

It is plain HTML, CSS and JavaScript. There is no build step and nothing to install.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
```

Then go to http://localhost:8000.

## Controls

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

- `terraces.jpg`: Dinkum, CC BY-SA 3.0
- `market.jpg`: Christopher, CC BY 2.0
- `carrot-field.jpg`: Yercaud-elango, CC BY-SA 4.0
- `roadside.jpg`: Omar AV, CC BY 3.0

## Files

```
index.html        all 17 slides
css/deck.css      slide design
css/web.css       player, toolbar, notes and interactive parts
js/app.js         navigation and interactions
js/notes.js       speaker script for each slide
assets/img/       photos
```
