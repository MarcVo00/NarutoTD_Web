# Naruto: Village Defense

A standalone pixel-art tower defense game inspired by the Naruto universe. No frameworks, no build step — just open `index.html` in any browser.

## Play

Download or clone the repo, then open `index.html` directly in your browser (`file://` protocol works fine).

```bash
git clone https://github.com/YOUR_USERNAME/naruto-village-defense.git
cd naruto-village-defense
# Open index.html in your browser
```

Or play it online via **GitHub Pages** (see below).

## Features

- **4 Factions** — Hidden Leaf, Hidden Sand, Akatsuki, Hidden Mist, each with 5 unique towers
- **20 towers** with 3 upgrade levels each
- **8 enemy types** with special abilities (regeneration, stealth, stun, aura debuffs)
- **4 maps** — Hidden Leaf, Forest of Death, Desert of Suna, Hidden Mist
- **15 waves** with escalating difficulty and boss encounters (Pain & Kaguya)
- **3 difficulty modes** and persistent high scores via localStorage
- **Pixel art** rendered entirely with Canvas 2D API — no images or sprites
- **Synthesized audio** using Web Audio API

## Controls

| Key | Action |
|-----|--------|
| `1`–`5` | Select tower type |
| `Space` | Start wave |
| `P` | Pause |
| `M` | Mute |
| `S` | Toggle speed |
| `A` | Toggle auto-wave |
| `T` | Cycle targeting mode (when tower selected) |
| `Del` / `Backspace` | Sell selected tower |
| `Esc` | Deselect / return to menu |

## Project Structure

```
index.html          — entry point
css/style.css       — minimal styles
js/
  config.js         — all constants (towers, enemies, maps, layout)
  draw.js           — all rendering (Canvas 2D)
  game.js           — game state and logic
  audio.js          — Web Audio API (SFX + BGM)
  ui.js             — render pipeline, HUD, overlays
  menu.js           — main menu
  main.js           — event listeners, game loop
```

## Deploying to GitHub Pages

1. Go to your repository **Settings → Pages**
2. Set source to **Deploy from a branch**, select `main` / `root`
3. Your game will be live at `https://YOUR_USERNAME.github.io/naruto-village-defense/`

## License

MIT
