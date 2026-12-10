import { AudioLines, Circle, Disc3, Waves } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Visualizer from './Visualizer';

const modes = [
  { id: 'bars', label: 'Bars', Icon: AudioLines },
  { id: 'radial', label: 'Radial', Icon: Circle },
  { id: 'waveform', label: 'Waveform', Icon: Waves },
];

export default function NowPlaying({ analyserRef }) {
  const { state, dispatch, tracks } = useApp();
  const track = tracks.find((item) => item.id === state.currentTrackId);
  return (
    <aside className="border-l border-white/[.07] px-4 py-6 lg:sticky lg:top-0 lg:h-[calc(100vh-176px)] lg:min-h-0 lg:px-5">
      <div className="mb-4 flex items-center justify-between"><div><p className="mono text-[9px] uppercase tracking-[.16em] text-white/35">Sound in motion</p><h2 className="mt-1 text-sm font-extrabold">Now playing</h2></div><Disc3 size={17} className="text-white/25" /></div>
      {track ? <>
        <div className="relative aspect-[1.13/1] overflow-hidden rounded-xl border border-white/10 bg-white/[.025]">
          <div className="absolute inset-0 opacity-30 blur-2xl" style={{ background: track.cover }} />
          <div className="absolute inset-0"><Visualizer analyserRef={analyserRef} cover={track.cover} /></div>
          <div className="absolute inset-x-3 bottom-3 flex items-end justify-between"><span className="mono rounded-md border border-white/10 bg-black/30 px-2 py-1 text-[9px] uppercase tracking-wider text-white/65 backdrop-blur">{state.isPlaying ? 'Live signal' : 'On pause'}</span><span className="mono text-[9px] text-white/45">{track.tempo} BPM</span></div>
        </div>
        <div className="mt-4 flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-base font-extrabold">{track.title}</h3><p className="mt-1 truncate text-xs text-white/45">{track.artist} <span className="text-white/20">/</span> {track.album}</p></div><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#d7ff57] shadow-[0_0_10px_#d7ff57]" /></div>
        <div className="mt-4 flex rounded-lg border border-white/[.08] bg-white/[.025] p-1">{modes.map(({ id, label, Icon }) => <button key={id} onClick={() => dispatch({ type: 'SET_VISUAL_MODE', mode: id })} title={label} aria-label={`${label} visualizer`} className={`grid h-8 flex-1 place-items-center rounded-md transition ${state.visualMode === id ? 'bg-white/10 text-[#d7ff57]' : 'text-white/35 hover:text-white/80'}`}><Icon size={15} /></button>)}</div>
        <div className="mt-5 border-t border-white/[.07] pt-4"><p className="mono mb-2 text-[9px] uppercase tracking-[.14em] text-white/30">In this moment</p><div className="flex flex-wrap gap-1.5">{track.genres.map((genre) => <span key={genre} className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] capitalize text-white/55">{genre}</span>)}<span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-white/40">{Math.floor(track.duration / 60)} min</span></div></div>
      </> : <div className="glass flex min-h-64 flex-col items-center justify-center rounded-xl text-center"><Disc3 size={32} className="mb-3 text-white/20" /><p className="text-xs font-bold text-white/60">Your next favorite starts here</p><p className="mt-1 text-[10px] text-white/30">Choose a track from the collection.</p></div>}
    </aside>
  );
}