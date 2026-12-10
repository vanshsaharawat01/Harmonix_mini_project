const DATABASE_NAME = 'harmonix-local-audio';
const STORE_NAME = 'tracks';

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function readDuration(url) {
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => resolve(Number.isFinite(audio.duration) ? Math.round(audio.duration) : 0);
    audio.onerror = () => resolve(0);
    audio.src = url;
  });
}

function makeTrack(file, id, duration) {
  const name = file.name.replace(/\.[^.]+$/, '');
  const [possibleArtist, ...titleParts] = name.split(' - ');
  const hasArtist = titleParts.length > 0;
  return {
    id,
    title: hasArtist ? titleParts.join(' - ').trim() : name,
    artist: hasArtist ? possibleArtist.trim() : 'Local file',
    album: 'Local files',
    genres: ['local'],
    tempo: 100,
    duration,
    cover: 'linear-gradient(135deg,#d7ff57,#57d7ff)',
    audio: URL.createObjectURL(file),
    local: true,
  };
}

export async function saveLocalTracks(files) {
  const imported = await Promise.all(files.map(async (file) => {
    const id = `local-${crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
    const temporaryUrl = URL.createObjectURL(file);
    const duration = await readDuration(temporaryUrl);
    URL.revokeObjectURL(temporaryUrl);
    return makeTrack(file, id, duration);
  }));
  let persisted = true;
  try {
    const database = await openDatabase();
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      imported.forEach((track, index) => transaction.objectStore(STORE_NAME).put({ ...track, audio: undefined, blob: files[index] }));
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
    });
    database.close();
  } catch {
    persisted = false;
  }
  return { tracks: imported, persisted };
}

export async function readLocalTracks() {
  const database = await openDatabase();
  const records = await new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  database.close();
  return records.map(({ blob, ...track }) => ({ ...track, audio: URL.createObjectURL(blob) }));
}