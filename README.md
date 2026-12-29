# Journey to the Rings

A 3D browser game in three stages: wake the planet, cross the sea, and fly to the rings.

**[Play the game](https://seethesystems.com/journey-to-the-rings/)**

## Controls

- WASD or arrow keys: move
- Space: jump or flutter
- Shift: dash
- Touch controls are available on phones.

## Build

Requires Node.js.

```sh
npm ci
npm run build
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000 in a browser. The build produces a single self-contained file, `dist/index.html`.

## Source

- `main.js` joins the three stages.
- `wake/`, `sea/`, and `rings/` contain the three stages.
- `assets/` contains the title images and fonts.
- [PROMPTS.txt](PROMPTS.txt) contains the prompts used to create and join the stages.

## License

All rights reserved, © 2026 Virgil Renfroe. See [LICENSE](LICENSE).
Three.js is used under the MIT License, and the fonts are used under the SIL Open Font License.
