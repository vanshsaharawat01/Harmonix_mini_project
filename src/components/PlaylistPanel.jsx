import { useMemo, useState } from 'react';
import { ListMusic, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import PlaylistTrackRow from './PlaylistTrackRow';

export default function PlaylistPanel({ playTrack }) {
  const { state, dispatch, tracks } = useApp();
  const [dropActive, setDropActive] = useState(false);
  const [indicator, setIndicator] = useState(null);
  const active = state.playlists.find((playlist) => playlist.id === state.activePlaylistId) || state.playlists[0];
  const playlistTracks = useMemo(() => active?.trackIds.map((id) => tracks.find((track) => track.id === id)).filter(Boolean) || [], [active, tracks]);

  const createPlaylist = () => {
    const name = window.prompt('Name your playlist', 'New playlist');
    if (name?.trim()) dispatch({ type: 'CREATE_PLAYLIST', name: name.trim(), id: `playlist-${Date.now()}` });
  };
  const handleDrop = (event) => {
    event.preventDefault();
    setDropActive(false);
    const trackId = event.dataTransfer.getData('text/plain');
    const kind = event.dataTransfer.getData('application/x-harmonix-kind');
    if (!active || !trackId) return;
    if (kind === 'playlist') {
      const fromIndex = Number(event.dataTransfer.getData('application/x-harmonix-index'));
      const destination = indicator === null ? playlistTracks.length : indicator;
      dispatch({ type: 'REORDER_TRACK', playlistId: active.id, fromIndex, toIndex: destination });
    } else dispatch({ type: 'ADD_TRACK', playlistId: active.id, trackId });
    setIndicator(null);
  };

  return (
    <aside className="flex min-h-[430px] flex-col border-r border-white/[.07] px-4 py-6 lg:sticky lg:top-0 lg:h-[calc(100vh-176px)] lg:min-h-0 lg:px-5">
      <div className="mb-5 flex items-center justify-between"><div><p className="mono text-[9px] uppercase tracking-[.17em] text-white/35">Made by you</p><h2 className="mt-1 text-sm font-extrabold">Playlists</h2></div><button onClick={createPlaylist} aria-label="Create playlist" title="Create playlist" className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-white/60 transition hover:border-[#d7ff57]/40 hover:text-[#d7ff57]"><Plus size={16} /></button></div>
      <div className="thin-scrollbar mb-5 flex gap-2 overflow-x-auto lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden">
        {state.playlists.map((playlist) => <div key={playlist.id} className={`group flex min-w-max items-center gap-2 rounded-lg px-2.5 py-2 transition lg:min-w-0 ${playlist.id === active?.id ? 'bg-white/[.07]' : 'hover:bg-white/[.035]'}`}>
          <button onClick={() => dispatch({ type: 'SELECT_PLAYLIST', playlistId: playlist.id })} className="flex min-w-0 flex-1 items-center gap-2.5 text-left"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${playlist.id === active?.id ? 'bg-[#d7ff57]/15 text-[#d7ff57]' : 'bg-white/[.06] text-white/45'}`}><ListMusic size={15} /></span><span className="min-w-0"><span className="block max-w-[150px] truncate text-xs font-bold">{playlist.name}</span><span className="mono mt-0.5 block text-[9px] text-white/35">{playlist.trackIds.length} tracks</span></span></button>
          <button title="Rename playlist" aria-label={`Rename ${playlist.name}`} onClick={() => { const name = window.prompt('Rename playlist', playlist.name); if (name?.trim()) dispatch({ type: 'RENAME_PLAYLIST', playlistId: playlist.id, name }); }} className="hidden h-7 w-7 place-items-center text-white/25 hover:text-white group-hover:grid"><Pencil size={12} /></button>
          <button title="Delete playlist" aria-label={`Delete ${playlist.name}`} onClick={() => dispatch({ type: 'DELETE_PLAYLIST', playlistId: playlist.id })} className="hidden h-7 w-7 place-items-center text-white/25 hover:text-rose-300 group-hover:grid"><Trash2 size={12} /></button>
        </div>)}
        {!state.playlists.length && <p className="px-2 py-4 text-xs text-white/35">Create a playlist to get started.</p>}
      </div>
      {active && <div className="flex min-h-0 flex-1 flex-col">
        <div className="mb-3 flex items-center justify-between border-t border-white/[.07] pt-4"><div className="min-w-0"><h3 className="truncate text-xs font-bold">{active.name}</h3><span className="mono text-[9px] text-white/35">{playlistTracks.length} tracks</span></div><button onClick={() => { const name = window.prompt('Rename playlist', active.name); if (name?.trim()) dispatch({ type: 'RENAME_PLAYLIST', playlistId: active.id, name }); }} className="text-white/25 hover:text-white" aria-label="Rename active playlist"><MoreHorizontal size={17} /></button></div>
        <div onDragEnter={(event) => { if (event.dataTransfer.types.includes('text/plain')) setDropActive(true); }} onDragOver={(event) => { event.preventDefault(); setDropActive(true); }} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) { setDropActive(false); setIndicator(null); } }} onDrop={handleDrop} className={`thin-scrollbar relative min-h-[150px] flex-1 overflow-y-auto rounded-xl border border-dashed border-white/10 p-1.5 transition ${dropActive ? 'drop-active' : ''}`}>
          {playlistTracks.length ? playlistTracks.map((track, index) => <PlaylistTrackRow key={`${active.id}-${track.id}`} track={track} playlist={active} index={index} playTrack={playTrack} indicator={indicator} setIndicator={setIndicator} />) : <div className="flex h-full min-h-[145px] flex-col items-center justify-center px-4 text-center"><span className="mb-2 grid h-9 w-9 place-items-center rounded-full bg-white/[.05] text-white/35"><Plus size={16} /></span><p className="text-xs font-semibold text-white/60">Drop tracks here</p><p className="mt-1 text-[10px] text-white/30">Or add them from the catalog</p></div>}
        </div>
      </div>}
    </aside>
  );
}