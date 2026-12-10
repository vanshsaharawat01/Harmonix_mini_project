const tokenize = (value) => value.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];

export function createSearchIndex(tracks) {
  const index = new Map();
  tracks.forEach((track) => {
    const text = [track.title, track.artist, track.album, ...track.genres].join(' ');
    new Set(tokenize(text)).forEach((token) => {
      if (!index.has(token)) index.set(token, new Set());
      index.get(token).add(track.id);
    });
  });
  return index;
}

export function searchTracks(query, tracks, index) {
  const tokens = tokenize(query);
  if (!tokens.length) return tracks;
  const matches = tokens.map((token) => {
    const ids = new Set();
    index.forEach((trackIds, indexedToken) => {
      if (indexedToken.startsWith(token)) trackIds.forEach((id) => ids.add(id));
    });
    return ids;
  });
  const result = matches.slice(1).reduce((common, current) => new Set([...common].filter((id) => current.has(id))), matches[0]);
  return tracks.filter((track) => result.has(track.id));
}