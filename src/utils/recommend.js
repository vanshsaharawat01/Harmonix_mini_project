const GENRE_WEIGHT = 0.45;
const TEMPO_WEIGHT = 0.3;
const ARTIST_WEIGHT = 0.25;
const BPM_RANGE = 120;

export function recommendTracks(currentTrack, tracks, limit = 8) {
  if (!currentTrack) return [];
  const currentGenres = new Set(currentTrack.genres);
  return tracks
    .filter((track) => track.id !== currentTrack.id)
    .map((track) => {
      const overlap = track.genres.filter((genre) => currentGenres.has(genre)).length;
      const union = new Set([...currentGenres, ...track.genres]).size;
      const genre = union ? overlap / union : 0;
      const tempo = Math.max(0, 1 - Math.abs(track.tempo - currentTrack.tempo) / BPM_RANGE);
      const artist = track.artist === currentTrack.artist ? 1 : 0;
      const score = genre * GENRE_WEIGHT + tempo * TEMPO_WEIGHT + artist * ARTIST_WEIGHT;
      return { track, score, breakdown: { genre: genre * GENRE_WEIGHT, tempo: tempo * TEMPO_WEIGHT, artist: artist * ARTIST_WEIGHT } };
    })
    .sort((a, b) => b.score - a.score || a.track.title.localeCompare(b.track.title))
    .slice(0, limit);
}