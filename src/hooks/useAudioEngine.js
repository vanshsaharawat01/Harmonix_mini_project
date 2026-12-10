import { useCallback, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export function useAudioEngine() {
  const { state, dispatch, tracks } = useApp();
  const audioRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const stateRef = useRef(state);
  const failedSourceRef = useRef('');
  stateRef.current = state;

  if (!audioRef.current) {
    audioRef.current = new Audio();
    audioRef.current.crossOrigin = 'anonymous';
    audioRef.current.preload = 'metadata';
  }

  const ensureGraph = useCallback(() => {
    if (!audioContextRef.current) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error('Web Audio is not supported in this browser.');
      const context = new AudioContextClass();
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;
      const source = context.createMediaElementSource(audioRef.current);
      source.connect(analyser);
      analyser.connect(context.destination);
      audioContextRef.current = context;
      analyserRef.current = analyser;
      sourceRef.current = source;
    }
    if (audioContextRef.current.state === 'suspended') audioContextRef.current.resume();
  }, []);

  const playTrack = useCallback((trackId, playlistId) => {
    const track = tracks.find((item) => item.id === trackId);
    if (!track) return;
    try {
      ensureGraph();
      const audio = audioRef.current;
      if (audio.src !== track.audio) {
        failedSourceRef.current = '';
        audio.src = track.audio;
        audio.load();
      }
      dispatch({ type: 'PLAY_TRACK', trackId, playlistId, catalogTrackIds: tracks.map((item) => item.id) });
      audio.play().catch(() => {
        dispatch({ type: 'SET_TOAST', message: 'Playback could not start. Tap play to try again.' });
        dispatch({ type: 'SET_PLAYING', value: false });
      });
    } catch (error) {
      dispatch({ type: 'SET_TOAST', message: error.message || 'Audio is unavailable in this browser.' });
    }
  }, [dispatch, ensureGraph, tracks]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (stateRef.current.isPlaying) {
      audio.pause();
      dispatch({ type: 'SET_PLAYING', value: false });
      return;
    }
    if (!stateRef.current.currentTrackId) {
      playTrack(tracks[0].id);
      return;
    }
    try {
      ensureGraph();
      audio.play().catch(() => dispatch({ type: 'SET_TOAST', message: 'Playback could not start. Try again.' }));
      dispatch({ type: 'SET_PLAYING', value: true });
    } catch (error) {
      dispatch({ type: 'SET_TOAST', message: error.message || 'Audio is unavailable in this browser.' });
    }
  }, [dispatch, ensureGraph, playTrack, tracks]);

  useEffect(() => {
    const audio = audioRef.current;
    const onTime = () => dispatch({ type: 'SET_PROGRESS', currentTime: audio.currentTime || 0, duration: Number.isFinite(audio.duration) ? audio.duration : 0 });
    const onEnded = () => {
      if (stateRef.current.repeat === 'one') {
        audio.currentTime = 0;
        audio.play().catch(() => dispatch({ type: 'SET_PLAYING', value: false }));
      } else dispatch({ type: 'PLAYBACK_ENDED' });
    };
    const onError = () => {
      if (!audio.src || failedSourceRef.current === audio.src) return;
      failedSourceRef.current = audio.src;
      dispatch({ type: 'SET_TOAST', message: 'This sample could not be loaded. Skipping to the next track.' });
      dispatch({ type: 'NEXT_TRACK' });
    };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onTime);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onTime);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, [dispatch]);

  const currentTrack = tracks.find((track) => track.id === state.currentTrackId) || null;
  useEffect(() => {
    if (!currentTrack) return;
    const audio = audioRef.current;
    if (audio.src !== currentTrack.audio) {
      failedSourceRef.current = '';
      audio.src = currentTrack.audio;
      audio.load();
    }
    if (state.isPlaying) {
      try {
        ensureGraph();
        audio.play().catch(() => dispatch({ type: 'SET_PLAYING', value: false }));
      } catch {
        dispatch({ type: 'SET_PLAYING', value: false });
      }
    }
  }, [currentTrack, state.isPlaying, ensureGraph, dispatch]);

  useEffect(() => {
    audioRef.current.volume = state.volume;
  }, [state.volume]);

  const seek = useCallback((time) => {
    audioRef.current.currentTime = time;
    dispatch({ type: 'SET_PROGRESS', currentTime: time, duration: audioRef.current.duration || stateRef.current.duration });
  }, [dispatch]);

  return { audioRef, analyserRef, playTrack, togglePlay, seek, currentTrack };
}