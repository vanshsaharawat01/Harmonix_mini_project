import { GripVertical, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function PlaylistTrackRow({ track, playlist, index, playTrack, indicator, setIndicator }) {
  const { state, dispatch } = useApp();
  const playing = state.currentTrackId === track.id;
  return (
    <div className="relative" data-playlist-row data-index={index} onDragOver={(event) => {
      event.preventDefault();
      const bounds = event.currentTarget.getBoundingClientRect();
      const after = event.clientY > bounds.top + bounds.height / 2;
      setIndicator(after ? index + 1 : index);
    }}>
      {indicator === index && <div className="insert-line absolute -top-px left-2 right-2 z-10" />}
      <div draggable onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', track.id);
        event.dataTransfer.setData('application/x-harmonix-kind', 'playlist');
        event.dataTransfer.setData('application/x-harmonix-index', String(index));
        event.dataTransfer.effectAllowed = 'move';
      }} onDragEnd={() => setIndicator(null)} className={`group flex h-[54px] items-center gap-2 rounded-lg px-2 transition hover:bg-white/[.045] ${playing ? 'bg-white/[.055]' : ''}`}>
        <GripVertical size={14} className="shrink-0 cursor-grab text-white/20 group-hover:text-white/50" />
        <button onClick={() => playTrack(track.id, playlist.id)} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
          <span className="h-9 w-9 shrink-0 rounded-md" style={{ background: track.cover }} />
          <span className="min-w-0"><span className={`block truncate text-xs font-bold ${playing ? 'text-[#d7ff57]' : 'text-white/80'}`}>{track.title}</span><span className="mt-0.5 block truncate text-[10px] text-white/35">{track.artist}</span></span>
        </button>
        <button onClick={() => dispatch({ type: 'REMOVE_TRACK', playlistId: playlist.id, trackId: track.id })} className="grid h-7 w-7 shrink-0 place-items-center rounded text-white/20 opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100 focus:opacity-100" aria-label={`Remove ${track.title}`}><X size={14} /></button>
      </div>
      {indicator === index + 1 && <div className="insert-line absolute -bottom-px left-2 right-2 z-10" />}
    </div>
  );
}