# X32 Virtual Mixer Mastery Studio

A digital mixing console and live sound trainer that runs in the browser. Laid out after the Behringer X32, with a real audio engine behind every control. No accounts, servers or paid services.

This is an independent training project. It is not affiliated with or endorsed by Behringer or Music Tribe, and it is separate from the agency website in the folder above.

## Run it

Needs [Node.js](https://nodejs.org) 20.19 or newer, and a current Chrome, Edge, Firefox or Safari.

```bash
cd x32-studio
npm install
npm run dev
```

Your browser opens at http://localhost:5173. Press play to start the built-in demo band. Use headphones if you try talkback.

`npm run build` writes a static site to `dist/`. Serve it over `https` or from `localhost`: browsers turn off the audio engine on plain `http` addresses and on files opened by double-click.

## Using the desk

| Action | How |
| --- | --- |
| Turn a knob, move a fader | Drag up or down, scroll, or use the arrow keys |
| Fine control | Hold Shift |
| Reset to default | Double-click |
| Play / stop | Space bar |
| Load your own tracks | **Load audio**, or drop files on the page. Stereo files take two linked channels |
| Replace one input | Drop a file on that strip |
| Learn what something does | **Explain**, then point at it |
| Bigger screen | The arrow in the corner of the LCD |

Mixes, scenes, presets and training progress are kept in the browser. Audio files are not: load them again after a reload. Export a scene to keep it as a file.

## How it is built

| Folder | What is in it |
| --- | --- |
| `src/model` | State, control laws, defaults, scenes. Plain data and pure functions |
| `src/dsp` | The mixer itself: filters, gate, compressor, effects, buses. No browser code |
| `src/audio` | AudioWorklet wrapper, file loading, recording, the synthesised demo band |
| `src/ui` | Knob, fader, key and meter |
| `src/console`, `src/lcd` | The desk surface and its screen |
| `src/training` | Lessons, exercises, live shows, quizzes, progress |

The whole mixer runs in one AudioWorklet. The interface sends it only the strips that changed; it sends back meter levels.

Signal path: source, preamp gain and 48 V, phase, low cut, gate, EQ, compressor, fader with DCA, pan, LR. Sends tap after low cut, before the fader, after it, or as a subgroup. 16 buses, 6 matrices and M/C have their own EQ and compressor. FX 1 to 4 are fed by buses and come back on the FX return strips.

## Differences from the hardware

- Four EQ bands everywhere (the X32 has six on buses). No vintage EQ curve.
- Four send effects. The X32's insert effects, FX 5 to 8, are not modelled.
- Gate only, without ducking or expansion. Compressor only, without expander mode or side-chain filter.
- No scene safes, user locks, network control or multitrack recording. The recorder captures the LR mix.
- Talk A goes to buses 1 to 12, Talk B to LR.

## Tests

```bash
npm test
```

Feeds real signal through the mixer core and checks levels, filters, dynamics, routing and effects.

`npm run test:browser` operates every control in a real browser and solves every lesson and exercise. It needs Playwright, which is not installed by default: `npm install --no-save playwright && npx playwright install chromium`.
