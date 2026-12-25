# Bloomfall — The Fractured Veil

A shared desktop and touch browser fighting game built with HTML, CSS, JavaScript, and the locally bundled Phaser 3.90 engine.

## Play

Open `index.html` in a modern browser. The engine and artwork are bundled locally, so gameplay needs no installation, internet connection, or backend.

For a consistent save origin and easier testing, serve the folder as a static site. If Node.js is already available, run

```powershell
node tools/serve.cjs
```

Open [http://127.0.0.1:8080](http://127.0.0.1:8080). Any static hosting service can also serve the folder. To preview on another device on the same local network, start the preview with `HOST` set to `0.0.0.0` and open the computer’s local address on port 8080 from that device. Hosted HTTPS is recommended for distributing the game.

## Controls

| Action | Default keyboard |
| --- | --- |
| Move | A / D |
| Jump / crouch | W / S |
| Punch / kick | J / K |
| Heavy | J + K |
| Weapon attack | L |
| Block | I |
| Dodge | Space |
| Special | U |
| Pause | Escape |

Keys can be rebound in Settings. Touch combat works in portrait and landscape. Landscape gives a wider view. Use the left joystick and right action buttons together. Pull down on the joystick to crouch. Punch and kick together trigger a heavy attack.

Select New Game to play the four-video opening on the first visit, then choose a fighter. Skip introduction opens selection immediately. Replay introduction on the home screen plays it again at any time. A short showcase leads into the first encounter and can be skipped. Full illustrated introductions remain available from the selection screen. The story archive contains the longer story sequences. The unselected lead supplies the first rival. Three major victories unlock the final encounter. Challenges, equipment, spells, settings, and progress are saved in local storage on the current browser and origin. A new journey or reset requires confirmation when replacing an existing save.

## Opening videos

The opening plays Afifa, Maliha, Tanha, then Priya. The order follows the existing lead and rival roster. The supplied files are preserved in `assets/intros/source`. Playback copies and posters are in `assets/intros`, with the manifest in `data/intro-videos.js` and the player in `src/intro.js`. Nameplates cover incorrect or generic titles baked into the supplied footage. The player keeps one video element, preloads only the next clip, and offers retry or continuation if playback fails.

The Maliha clip contains one AAC audio track. Its original audio is preserved and uses the existing music level. The game soundtrack is suppressed during that clip to avoid duplicate music. The other clips use the game soundtrack. The embedded track has no separate voice or effects stems, so those parts cannot be adjusted independently. Its audible content has not been independently classified. Intro mute is temporary and does not change saved settings. Settings can be opened during playback, and the opening preference is saved with the existing settings.

During playback, select **Show controls** or tap the video to reveal the secondary controls. Skip remains available. If a browser blocks playback, use Resume. For hosting, include the `assets/intros` playback files, posters, `data/intro-videos.js`, `src/intro.js`, and `styles/intro.css` along with the rest of the project. The source folder is optional for deployment.

Run `node tools/browser-test.cjs --intro-check` with Chrome installed to test playback order, touch emulation, rotation, throttled loading, recovery, settings and save behavior. Set `CHROME_PATH` if Chrome is installed elsewhere. Chrome headless may deny fullscreen, in which case the test verifies the fallback. Physical Android Chrome and iPhone Safari testing remains necessary before a mobile release.

## Project layout

| File | Purpose |
| --- | --- |
| `data/game-data.js` | Character profiles, story, encounters, equipment, spells, arenas, and default controls |
| `data/reveals.js` | Character introduction scenes and subtitles |
| `src/core.js` | Versioned saves, settings, and icons |
| `src/audio.js` | Layered Web Audio effects, music transitions, mixing, and recorded narration |
| `data/intro-videos.js` and `src/intro.js` | Opening video manifest and shared playback controls |
| `src/art.js` | Layered procedural arena artwork |
| `src/combat.js` | Phaser scene, movement, hit timing, AI, combat effects, input, and sprite animation |
| `src/rig.js` | Articulated character drawings, pose interpolation, and separate showcase effects |
| `src/app.js` | Menus, cinematics, campaign, inventory, touch controls, and HUD |
| `styles/main.css` | Responsive interface and landscape touch layout |
| `assets/characters` | Reference sheets, cutouts, and optimized WebP files |
| `assets/animations` | Individual transparent rig frames, atlases, and frame maps |
| `data/voice-assets.json` | Optional recorded narration manifest |
| `vendor` | Phaser engine and its MIT license |

## Character art and animation

The supplied sheets are preserved in `assets/characters/references`. Afifa and Maliha use distinct code-drawn articulated rigs with interpolated poses, independently drawn clothing and props, and separate effects. Each lead has 17 exported transparent frames and an atlas in `assets/animations`. Tanha and Priya use cutouts of the supplied turnaround in the archives and entrances, with separate code-drawn combat rigs. The final villain still uses an abstract marker until artwork is supplied.

Tanha and Priya remain rivals. Their campaign and challenge keys stay unchanged. The names of their abilities and relics in `data/game-data.js` are working labels based on the brief. The sheet gives conflicting weapon labels for Tanha, so the rig follows the requested crescent visual. The supplied sheet does not specify animation frame dimensions, timing, or an atlas layout. No sprite atlas is assumed. Optional verified atlases can be registered under `tanha` or `priya`, or under a specific variant key, using the configuration described below.

Run `tools/prepare-rivals.ps1` to regenerate the traced rival cutouts from the preserved 1344 × 756 sheet, then run `node tools/bundle-art.cjs`. Optional recorded entrance narration uses `tanha-0` and `priya-0` in `data/voice-assets.json`. The corresponding lines are in `data/reveals.js`.

To export the current rigs again, run `node tools/browser-test.cjs --export-rigs` with Chrome installed. The exported key poses are idle, wind-up, cast, skill, and recovery.

### Recorded character narration

Professional voice recordings are not included. Character introductions use subtitles until recordings are installed. The voice toggle in Settings enables recorded playback, and music ducks while a recording plays. The short showcase uses take 2 for the chosen fighter.

Record one natural, controlled delivery per line below. Afifa should sound composed and elegant. Maliha should sound calm and precise. Keep takes short, with minimal silence.

| Key | Line |
| --- | --- |
| `afifa-0` | Afifa watches closely before she makes her move. |
| `afifa-1` | A composed mage with a talent for reading the field. |
| `afifa-2` | Her fan directs a sweep of petal energy. |
| `afifa-3` | Moonlit Shield gives her room to reset. |
| `maliha-0` | Maliha waits for a clear opening. |
| `maliha-1` | A precise duelist who keeps her distance under control. |
| `maliha-2` | Shadow Step lets her change position in an instant. |
| `maliha-3` | Moon Bloom commits her full energy to the strike. |

Place the recordings in `assets/audio/recordings` and add entries to `data/voice-assets.json`, for example `{"afifa-2":"assets/audio/recordings/afifa-2.mp3"}`. WAV, MP3, OGG, and M4A are supported. Run `node tools/bundle-art.cjs` to embed them for offline play. Use recordings you have permission to distribute. The optional Windows `tools/render-voices.ps1` utility writes synthetic previews to a separate folder and manifest. The game does not use those previews.

Audio starts after a user interaction. Settings provide separate music, combat, ability, interface, and voice levels. Browser speech for the optional story read-aloud setting uses the device voice.

To regenerate the reference cutouts on Windows, run

```powershell
& .\tools\prepare-art.ps1
node tools/browser-test.cjs --optimize-art
node tools/bundle-art.cjs
```

The optimization command uses an installed Chrome to encode transparent WebP files. Without Chrome, the bundler can use PNG files. Delete stale WebP files before bundling if you intentionally want the PNG versions.

### Add animation sheets

Put a transparent, uniform-grid PNG or WebP sheet in `assets/characters`. Add an entry to `data/sprite-animations.json`, then run `node tools/bundle-art.cjs`. For example

```json
{
  "afifa": {
    "image": "assets/characters/afifa-atlas.webp",
    "frameWidth": 128,
    "frameHeight": 256,
    "fps": 12,
    "animations": {
      "idle": [0, 1, 2, 1],
      "walk": [3, 4, 5, 6],
      "punch": [7, 8, 9],
      "kick": [10, 11, 12],
      "focus": [13, 14, 15],
      "special": [16, 17, 18]
    }
  }
}
```

Frame indices run left to right, then top to bottom. Optional animations include `heavy`, `block`, `dodge`, `jump`, `crouch`, and `hit`. Missing states use idle. Optional `margin` and `spacing` support padded sheets. Supported model keys include `afifa`, `maliha`, `afifa-echo`, `maliha-echo`, `tanha`, `priya`, `villain`, `glassEcho`, `tanhaAsh`, and `priyaNight`. An `echo` entry can supply a shared primary-rival sheet. Cinematic portraits can be replaced through the art bundle pipeline.

## Verification

Run `node tools/browser-test.cjs` with Google Chrome installed. Set `CHROME_PATH` to its executable if needed. The test starts a local static server and a headless Chrome instance, plays through the campaign, checks unlocks and save reload, exercises multi-touch controls and orientation changes, and tests optional sprite-sheet loading. Screenshots are written to `test-results`.

The browser test uses device emulation and real browser-dispatched touch events. It covers selection, introductions, both fighters, simultaneous input, portrait and landscape resizing, audio playback, knockout, and campaign progression. Physical iOS and Android devices, Safari, and Firefox remain unverified.
