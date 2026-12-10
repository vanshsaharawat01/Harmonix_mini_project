import { Check, Music2, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function TrackCard({ track, playTrack }) {
  const { state, dispatch } = useApp();
  const active = state.currentTrackId === track.id;
  const playlist = state.playlists.find((item) => item.id === state.activePlaylistId);
  const added = playlist?.trackIds.includes(track.id);
  return (
    <article draggable onDragStart={(event) => { event.dataTransfer.setData('text/plain', track.id); event.dataTransfer.setData('application/x-harmonix-kind', 'catalog'); event.dataTransfer.effectAllowed = 'copy'; }} className={`group min-w-0 cursor-grab active:cursor-grabbing ${active ? 'track-active' : ''}`}>
      <div role="button" tabIndex={0} onClick={() => playTrack(track.id)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') playTrack(track.id); }} aria-label={`Play ${track.title} by ${track.artist}`} className="relative aspect-square overflow-hidden rounded-xl border border-white/10 transition duration-300 hover:-translate-y-1 hover:border-white/25">
        <div className="absolute inset-0 transition duration-500 group-hover:scale-105" style={{ background: track.cover }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/5" />
        <div className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/20 text-white/80 backdrop-blur-md"><Music2 size={15} /></div>
        {active && state.isPlaying && <div className="absolute right-3 top-3 flex h-8 items-end gap-[3px] rounded-full border border-white/20 bg-black/25 px-2.5 py-2"><i className="h-2 w-[2px] origin-bottom animate-equalize rounded bg-[#d7ff57]" /><i className="h-3 w-[2px] origin-bottom animate-equalize rounded bg-[#d7ff57] [animation-delay:.15s]" /><i className="h-2.5 w-[2px] origin-bottom animate-equalize rounded bg-[#d7ff57] [animation-delay:.3s]" /></div>}
        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <div className="mono flex items-center gap-1.5 text-[10px] text-white/85"><span className="h-1 w-1 rounded-full bg-[#d7ff57]" />{track.tempo} BPM</div>
          <button onClick={(event) => { event.stopPropagation(); dispatch({ type: 'ADD_TRACK', trackId: track.id }); }} aria-label={`${added ? 'Already in' : 'Add to'} ${playlist?.name || 'playlist'}`} title={added ? 'Already in playlist' : 'Add to playlist'} className={`grid h-8 w-8 place-items-center rounded-full border backdrop-blur-md transition ${added ? 'border-[#d7ff57]/50 bg-[#d7ff57] text-[#151710]' : 'border-white/25 bg-black/25 text-white hover:bg-[#d7ff57] hover:text-[#151710]'}`}>{added ? <Check size={15} /> : <Plus size={16} />}</button>
        </div>
      </div>
      <div className="pt-3">
        <div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate text-[13px] font-bold text-white/90">{track.title}</h3><p className="mt-1 truncate text-xs text-white/45">{track.artist}</p></div><span className="mono shrink-0 pt-0.5 text-[9px] text-white/30">{Math.floor(track.duration / 60)}:{String(track.duration % 60).padStart(2, '0')}</span></div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">{track.genres.map((genre) => <span key={genre} className="rounded border border-white/[.08] px-1.5 py-[3px] text-[9px] capitalize text-white/45">{genre}</span>)}</div>
      </div>
    </article>
  );
}