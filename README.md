# RPGme

Where every profile tells a tale: a playful character sheet for real life, in Swedish and English.

You write straight onto the paper: class, level (your age), special abilities, companions, inventory, and ability scores with the story behind each one. Quests that are done become adventures. There is a die for suggestions, four kinds of paper, and a sheet to fill in for a friend. No points, streaks or accounts. What you write stays in your browser, and the page works offline once it has been opened.

## Run it

There is no build step and nothing to install.

    npm start     # serves the folder at http://localhost:8000
    npm test      # needs Node 22 or newer

To publish it, turn on GitHub Pages for the main branch and the root folder.

## How it is put together

| File | What it does |
| --- | --- |
| `js/model.js` | What a sheet is made of, finishing a quest, columns, and cleaning of saved data. No page or storage, so it can be tested |
| `js/text.js` | Writes and reads sheets as plain text, in the shape of the first RPGme sheet |
| `js/sheet.js` | The paper. The same markup is written in, printed and made into a picture |
| `js/arms.js` | Coats of arms and the die |
| `js/picture.js` | Turns a sheet into a PNG |
| `js/app.js` | Writing, menus and files. State is saved in the browser under `rpgme.v1` |
| `js/i18n.js`, `js/about.js`, `data/ideas.js` | The texts, the questions and what the die can suggest |
| `sw.js` | Offline support. Raise `VERSION` whenever a file changes |

To add a kind of paper, add its name in `THEMES` and in the texts, and a `.p-name` block in `css/style.css`. To add a kind of box, add it in `BOXES`, with a heading and a question in both languages.

The first version, from January 2025, was a social platform built with SvelteKit and PostgreSQL. It is in the history of this repository.

## Licence

MIT, see `LICENSE`. The typefaces have their own open licence in `fonts/OFL.txt`.
