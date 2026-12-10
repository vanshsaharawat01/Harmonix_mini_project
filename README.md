# Harmonix

Harmonix is a local-first music library and playlist studio. The React app keeps its catalog search, playlist editing, playback controls, and recommendation scoring in the browser. Playlist data is saved in LocalStorage; sample audio streams from SoundHelix..

## Features

- Browse 40 metadata-rich tracks, search instantly across title, artist, album, and genre, filter by genre, and sort by title, tempo, or duration.
- Import audio files from your device; imported audio is saved in browser IndexedDB and remains local to this browser profile.
- Create and manage playlists, drag catalog tracks into a playlist, and reorder playlist tracks with native HTML drag and drop.
- Play, pause, skip, seek, set volume, shuffle, and cycle repeat modes with a persistent bottom player.
- View an audio-reactive canvas visualizer in bars, radial, or waveform mode.
- Explore deterministic metadata recommendations with match scores and genre, tempo, and artist contribution details.
- Persist playlists in LocalStorage. No backend, account, API key, or data service is used.

## Run

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with `npm run build` and preview it with `npm run preview`.

## Recommendation formula

Each candidate (except the currently playing track) receives a weighted linear score:

`score = 0.45 × genreJaccard + 0.30 × (1 − |BPMcandidate − BPMcurrent| / 120) + 0.25 × sameArtist`

Genre Jaccard is the number of shared genres divided by the number of unique genres across both tracks. Tempo similarity is clamped at zero. Same-artist similarity is 1 for the same artist and 0 otherwise. Results are ordered by score, then title for a deterministic tie break, and capped at eight.

## Project structure

```text
src/
  components/       Catalog, playlist, recommendation, player, and visualizer UI
  context/          Reducer, actions, provider, and playlist persistence
  data/             Static track metadata
  hooks/            Lazily initialized Web Audio engine
  utils/            Pure recommendation scoring and in-memory search index
  App.jsx           Responsive application shell
  index.css         Tailwind directives and global visual tokens
  main.jsx          React entry point start
```

## Audio note

The AudioContext is created after a user starts playback. The media element uses anonymous cross-origin mode so the analyser can read frequency and time-domain data. Sample availability and cross-origin behavior depend on the SoundHelix host and browser connection; failed samples show a notice and are skipped.
