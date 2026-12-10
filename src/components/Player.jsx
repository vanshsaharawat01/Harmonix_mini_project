import { useApp } from '../context/AppContext';
import { Circle, Heart, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

export default function Player({ togglePlay, playTrack, seek }) {
  const { state, dispatch, tracks } = useApp();
  const track = tracks.find((item) => item.id === state.currentTrackId);
  const duration = state.duration || track?.duration || 0;
  const progress = duration ? Math.min(100, (state.currentTime / duration) * 100) : 0;
  return (
    <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#151619]/95 px-3 backdrop-blur-2xl sm:px-6">
      <div className="mx-auto grid h-[78px] max-w-[1800px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 md:h-[88px] md:grid-cols-[1fr_1.2fr_1fr] md:gap-8">
        <div className="flex min-w-0 items-center gap-2.5">
          {track ? <span className="h-11 w-11 shrink-0 rounded-lg" style={{ background: track.cover }} /> : <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-white/[.06] text-white/25"><Circle size={19} /></span>}
          <div className="min-w-0"><p className="truncate text-xs font-bold">{track?.title || 'Choose a track'}</p><p className="mt-1 truncate text-[10px] text-white/40">{track?.artist || 'Your collection is ready'}</p></div>
          <button aria-label="Add current track to playlist" title="Add to playlist" disabled={!track} onClick={() => track && dispatch({ type: 'ADD_TRACK', trackId: track.id })} className="ml-1 hidden text-white/30 transition hover:text-[#d7ff57] sm:block disabled:opacity-30"><Heart size={16} /></button>
        </div>
        <div className="flex items-center justify-end gap-3 md:flex-col md:justify-center md:gap-1.5">
          <div className="flex items-center gap-3 md:gap-5">
            <button onClick={() => dispatch({ type: 'TOGGLE_SHUFFLE' })} title="Shuffle" aria-label="Toggle shuffle" className={`hidden transition md:block ${state.shuffle ? 'text-[#d7ff57]' : 'text-white/35 hover:text-white'}`}><Shuffle size={16} /></button>
            <button onClick={() => dispatch({ type: 'PREVIOUS_TRACK' })} title="Previous track" aria-label="Previous track" className="text-white/55 transition hover:text-white"><SkipBack size={18} fill="currentColor" /></button>
            <button onClick={togglePlay} aria-label={state.isPlaying ? 'Pause' : 'Play'} className="grid h-9 w-9 place-items-center rounded-full bg-[#d7ff57] text-[#171910] transition hover:scale-105"><span>{state.isPlaying ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" className="translate-x-[1px]" />}</span></button>
            <button onClick={() => dispatch({ type: 'NEXT_TRACK' })} title="Next track" aria-label="Next track" className="text-white/55 transition hover:text-white"><SkipForward size={18} fill="currentColor" /></button>
            <button onClick={() => dispatch({ type: 'CYCLE_REPEAT' })} title={`Repeat ${state.repeat}`} aria-label={`Repeat ${state.repeat}`} className={`hidden transition md:block ${state.repeat !== 'off' ? 'text-[#d7ff57]' : 'text-white/35 hover:text-white'}`}>{state.repeat === 'one' ? <Repeat1 size={17} /> : <Repeat size={17} />}</button>
          </div>
          <div className="hidden w-full max-w-[460px] items-center gap-2 md:flex"><span className="mono w-8 text-right text-[9px] text-white/35">{formatTime(state.currentTime)}</span><input aria-label="Seek track" type="range" min="0" max={duration || 1} step="1" value={Math.min(state.currentTime, duration || 0)} onChange={(event) => seek(Number(event.target.value))} className="range-control h-1 min-w-0 flex-1 cursor-pointer" style={{ background: `linear-gradient(to right,#d7ff57 ${progress}%,rgba(255,255,255,.15) ${progress}%)` }} /><span className="mono w-8 text-[9px] text-white/35">{formatTime(duration)}</span></div>
        </div>
        <div className="hidden items-center justify-end gap-3 md:flex"><button onClick={() => dispatch({ type: 'SET_VOLUME', volume: state.volume > 0 ? 0 : 0.72 })} aria-label={state.volume > 0 ? 'Mute' : 'Unmute'} className="text-white/40 hover:text-white">{state.volume > 0 ? <Volume2 size={17} /> : <VolumeX size={17} />}</button><input aria-label="Volume" type="range" min="0" max="1" step="0.01" value={state.volume} onChange={(event) => dispatch({ type: 'SET_VOLUME', volume: Number(event.target.value) })} className="range-control h-1 w-24 cursor-pointer" /></div>
      </div>
      <input aria-label="Seek track" type="range" min="0" max={duration || 1} step="1" value={Math.min(state.currentTime, duration || 0)} onChange={(event) => seek(Number(event.target.value))} className="range-control absolute inset-x-0 top-0 h-[2px] w-full cursor-pointer md:hidden" style={{ background: `linear-gradient(to right,#d7ff57 ${progress}%,rgba(255,255,255,.15) ${progress}%)` }} />
    </footer>
  );
}