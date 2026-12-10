import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import tracks from '../data/tracks.json';
import { readLocalTracks } from '../utils/localAudioStore';

const STORAGE_KEY = 'harmonix-playlists-v1';
const AppContext = createContext(null);
const defaultState = {
  importedTracks: [],
  playlists: [{ id: 'liked', name: 'Late night drive', trackIds: ['t01', 't05', 't15'] }],
  activePlaylistId: 'liked',
  currentTrackId: null,
  playbackTrackIds: tracks.map((track) => track.id),
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.72,
  shuffle: false,
  repeat: 'all',
  visualMode: 'bars',
  activeView: 'browse',
  query: '',
  genre: 'all',
  sort: 'title',
  toast: '',
};

function readPersistedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved?.playlists)) {
      return { ...defaultState, playlists: saved.playlists, activePlaylistId: saved.activePlaylistId || saved.playlists[0]?.id || null };
    }
  } catch {
    // Invalid local data falls back to the starter playlist.
  }
  return defaultState;
}

function appReducer(state, action) {
  switch (action.type) {
    case 'ADD_TRACK': {
      const playlist = state.playlists.find((item) => item.id === (action.playlistId || state.activePlaylistId));
      if (!playlist || playlist.trackIds.includes(action.trackId)) return state;
      return { ...state, playlists: state.playlists.map((item) => item.id === playlist.id ? { ...item, trackIds: [...item.trackIds, action.trackId] } : item) };
    }
    case 'IMPORT_TRACKS':
      return { ...state, importedTracks: [...state.importedTracks.filter((track) => !action.tracks.some((added) => added.id === track.id)), ...action.tracks] };
    case 'REMOVE_TRACK':
      return { ...state, playlists: state.playlists.map((item) => item.id === action.playlistId ? { ...item, trackIds: item.trackIds.filter((id) => id !== action.trackId) } : item) };
    case 'REORDER_TRACK': {
      const playlist = state.playlists.find((item) => item.id === action.playlistId);
      if (!playlist) return state;
      const trackIds = [...playlist.trackIds];
      const [moved] = trackIds.splice(action.fromIndex, 1);
      if (!moved) return state;
      trackIds.splice(Math.max(0, Math.min(action.toIndex, trackIds.length)), 0, moved);
      return { ...state, playlists: state.playlists.map((item) => item.id === playlist.id ? { ...item, trackIds } : item) };
    }
    case 'CREATE_PLAYLIST': {
      const playlist = { id: action.id, name: action.name || 'New playlist', trackIds: [] };
      return { ...state, playlists: [...state.playlists, playlist], activePlaylistId: playlist.id };
    }
    case 'RENAME_PLAYLIST':
      return { ...state, playlists: state.playlists.map((item) => item.id === action.playlistId ? { ...item, name: action.name.trim() || item.name } : item) };
    case 'DELETE_PLAYLIST': {
      const playlists = state.playlists.filter((item) => item.id !== action.playlistId);
      return { ...state, playlists, activePlaylistId: state.activePlaylistId === action.playlistId ? playlists[0]?.id || null : state.activePlaylistId };
    }
    case 'SELECT_PLAYLIST':
      return { ...state, activePlaylistId: action.playlistId };
    case 'PLAY_TRACK': {
      const playlist = action.playlistId ? state.playlists.find((item) => item.id === action.playlistId) : null;
      return { ...state, currentTrackId: action.trackId, playbackTrackIds: playlist?.trackIds.length ? playlist.trackIds : action.catalogTrackIds, activePlaylistId: playlist?.id || state.activePlaylistId, isPlaying: true, currentTime: 0 };
    }
    case 'TOGGLE_PLAY':
      return { ...state, isPlaying: !state.isPlaying };
    case 'SET_PLAYING':
      return { ...state, isPlaying: action.value };
    case 'NEXT_TRACK':
    case 'PREVIOUS_TRACK': {
      if (!state.playbackTrackIds.length) return state;
      if (state.repeat === 'one' && action.type === 'NEXT_TRACK') return { ...state, currentTime: 0, isPlaying: true };
      const currentIndex = Math.max(0, state.playbackTrackIds.indexOf(state.currentTrackId));
      let nextIndex;
      if (state.shuffle && action.type === 'NEXT_TRACK' && state.playbackTrackIds.length > 1) {
        do { nextIndex = Math.floor(Math.random() * state.playbackTrackIds.length); } while (nextIndex === currentIndex);
      } else {
        const step = action.type === 'NEXT_TRACK' ? 1 : -1;
        nextIndex = (currentIndex + step + state.playbackTrackIds.length) % state.playbackTrackIds.length;
      }
      return { ...state, currentTrackId: state.playbackTrackIds[nextIndex], currentTime: 0, isPlaying: true };
    }
    case 'PLAYBACK_ENDED': {
      if (state.repeat === 'one') return { ...state, currentTime: 0, isPlaying: true };
      const currentIndex = state.playbackTrackIds.indexOf(state.currentTrackId);
      if (!state.shuffle && state.repeat !== 'all' && currentIndex === state.playbackTrackIds.length - 1) return { ...state, isPlaying: false, currentTime: 0 };
      return appReducer(state, { type: 'NEXT_TRACK' });
    }
    case 'SET_PROGRESS':
      return { ...state, currentTime: action.currentTime, duration: action.duration || state.duration };
    case 'SET_VOLUME':
      return { ...state, volume: action.volume };
    case 'TOGGLE_SHUFFLE':
      return { ...state, shuffle: !state.shuffle };
    case 'CYCLE_REPEAT':
      return { ...state, repeat: state.repeat === 'off' ? 'all' : state.repeat === 'all' ? 'one' : 'off' };
    case 'SET_VISUAL_MODE':
      return { ...state, visualMode: action.mode };
    case 'SET_VIEW':
      return { ...state, activeView: action.view };
    case 'SET_QUERY':
      return { ...state, query: action.query };
    case 'SET_GENRE':
      return { ...state, genre: action.genre };
    case 'SET_SORT':
      return { ...state, sort: action.sort };
    case 'SET_TOAST':
      return { ...state, toast: action.message };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, undefined, readPersistedState);

  useEffect(() => {
    let active = true;
    readLocalTracks().then((storedTracks) => {
      if (active && storedTracks.length) dispatch({ type: 'IMPORT_TRACKS', tracks: storedTracks });
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ playlists: state.playlists, activePlaylistId: state.activePlaylistId }));
  }, [state.playlists, state.activePlaylistId]);

  const allTracks = useMemo(() => [...tracks, ...state.importedTracks], [state.importedTracks]);
  const value = useMemo(() => ({ state, dispatch, tracks: allTracks }), [state, allTracks]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}