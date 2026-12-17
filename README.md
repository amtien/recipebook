# My Recipe Book

A clean, modern, fully client-side recipe management website designed for personal use. Host it for free on GitHub Pages.

## Features

- **Add / Edit / Delete recipes** with full details
- **Photos** — upload and store images (stored as base64 in localStorage)
- **Categories & Tags** — flexible tagging with filter chips
- **Keyword search** across titles, ingredients, tags, and source
- **Calories** per serving
- **Source** notation (cookbook, website, family, etc.)
- **Ingredient substitutions** noted alongside main ingredients
- **Pantry mode** — list ingredients you have on hand and see matching recipes with percentage scores
- **Prep & cook times**, servings, notes
- **Export / Import** full data as JSON backup
- Modern, responsive, clean design
- All data stays in your browser (localStorage) — private and works offline

## How to Host on GitHub Pages

1. Create a new public (or private) repository on GitHub.
2. Upload these files to the repository root:
   - `index.html`
   - `styles.css`
   - `app.js`
   - `README.md` (optional)
3. Go to **Settings → Pages**.
4. Under **Source**, choose **Deploy from a branch**.
5. Select the `main` (or `master`) branch and `/ (root)` folder.
6. Click **Save**. Your site will be live at `https://yourusername.github.io/your-repo-name/` within a minute or two.

### Alternative: Use a custom domain
You can point a custom domain to the GitHub Pages site if desired.

## Loading the Full Recipe Collection

A collection of **204 recipes** parsed from the provided workbooks (Cooking, Baking, and Cake recipes) is included as `imported-recipes.json`.

After hosting the site on GitHub Pages:

1. Click the **Load Collection** button in the header.
2. Confirm the prompt.
3. All recipes will be loaded (replacing any current ones).

You can also manually import the JSON file using the **Import** button.

**Note**: Photos are not included (they weren't in the spreadsheets). You can add them individually via the edit form. Calorie info, servings, ingredients, and instructions are preserved where available. Some complex multi-section recipes may have simplified ingredient lists.

- **First visit**: Three sample recipes are loaded automatically.
- **Photos**: Keep images under ~2 MB for best performance. localStorage has size limits (typically 5–10 MB total).
- **Backups**: Use the **Export** button regularly to download a JSON backup. You can Import it later on any device/browser.
- **Pantry**: Add ingredients you currently have. Matching is based on partial name matching (case-insensitive).
- **Privacy**: Everything is stored locally in your browser. Clearing site data will delete your recipes unless you have an export backup.

## Customization

- Edit colors in the `:root` section of `styles.css`.
- Add more sample recipes by modifying the `sampleRecipes` array in `app.js`.
- The code is pure HTML/CSS/vanilla JavaScript — no build step or dependencies required.

## Data Storage

All recipes and pantry items are stored in the browser’s `localStorage`. This means:
- Data persists across sessions on the same browser
- Data is not shared between devices or browsers automatically
- Use Export/Import to move data between devices

Enjoy your personal recipe collection!
