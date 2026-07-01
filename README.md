# AI Travel Planner

A GitHub Pages-ready travel planner that generates:

- Flight estimates
- Hotel picks
- Daily activities
- Budget breakdown
- Weather forecast
- Map shortcuts

This project is a dependency-free static website. You can open it directly in a browser or host it with GitHub Pages.

## Files

```text
index.html   Main app markup
styles.css   Responsive app styling
app.js       Trip generation, weather lookup, export, save, and print logic
```

## Run Locally

Open `index.html` in your browser.

For a local server, you can also run:

```bash
python3 -m http.server 8000
```

Then visit:

```text
http://localhost:8000
```

## Deploy To GitHub Pages

1. Create a new GitHub repository.
2. Upload `index.html`, `styles.css`, `app.js`, and `README.md`.
3. Go to repository `Settings` > `Pages`.
4. Set source to `Deploy from a branch`.
5. Choose the `main` branch and `/root`.
6. Save, then open the published GitHub Pages URL.

## Weather

The app tries to load forecast data from the free Open-Meteo API in the browser. If the request fails or the destination cannot be found, it automatically shows estimated weather so the planner still works.

## Notes

Flight and hotel results are generated estimates, not live booking inventory. The search links open Google Travel and map services so users can verify prices and availability.
