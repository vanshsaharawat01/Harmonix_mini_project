import { useMemo } from 'react';
import { ArrowDownWideNarrow, Music2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createSearchIndex, searchTracks } from '../utils/searchIndex';
import GenreFilter from './GenreFilter';
import SearchBar from './SearchBar';
import TrackCard from './TrackCard';
import LocalTrackImport from './LocalTrackImport';

export default function Catalog({ playTrack }) {
  const { state, dispatch, tracks } = useApp();
  const searchIndex = useMemo(() => createSearchIndex(tracks), [tracks]);
  const genres = useMemo(() => [...new Set(tracks.flatMap((track) => track.genres))].sort(), [tracks]);
  const visibleTracks = useMemo(() => {
    const filtered = searchTracks(state.query, tracks, searchIndex).filter((track) => state.genre === 'all' || track.genres.includes(state.genre));
    return filtered.sort((a, b) => state.sort === 'tempo' ? a.tempo - b.tempo : state.sort === 'duration' ? a.duration - b.duration : a.title.localeCompare(b.title));
  }, [state.query, state.genre, state.sort, tracks, searchIndex]);

  if (state.activeView === 'library') return null;
  return (
    <section className="min-w-0 animate-rise" aria-label="Music catalog">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div><p className="mono mb-2 text-[10px] uppercase tracking-[.16em] text-[#d7ff57]/70">Your sound, sorted</p><h1 className="text-2xl font-extrabold tracking-tight sm:text-[30px]">Discover <span className="text-white/35">the collection</span></h1></div>
        <div className="flex items-center gap-2"><label className="hidden items-center gap-2 text-xs text-white/40 sm:flex"><ArrowDownWideNarrow size={14} /><select value={state.sort} onChange={(event) => dispatch({ type: 'SET_SORT', sort: event.target.value })} className="bg-transparent text-xs text-white/70 outline-none"><option className="bg-[#191a1d]" value="title">Title</option><option className="bg-[#191a1d]" value="tempo">Tempo</option><option className="bg-[#191a1d]" value="duration">Duration</option></select></label><LocalTrackImport /></div>
      </div>
      <div className="mb-4"><SearchBar /></div>
      <div className="mb-6"><GenreFilter genres={genres} /></div>
      <div className="mb-4 flex items-center justify-between"><span className="text-xs font-semibold text-white/60">All tracks <span className="mono ml-1 text-[10px] text-white/30">{String(visibleTracks.length).padStart(2, '0')}</span></span><label className="flex items-center gap-2 text-[11px] text-white/45 sm:hidden">Sort<select value={state.sort} onChange={(event) => dispatch({ type: 'SET_SORT', sort: event.target.value })} className="bg-transparent text-white/70 outline-none"><option className="bg-[#191a1d]" value="title">Title</option><option className="bg-[#191a1d]" value="tempo">Tempo</option><option className="bg-[#191a1d]" value="duration">Duration</option></select></label></div>
      {visibleTracks.length ? <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">{visibleTracks.map((track) => <TrackCard key={track.id} track={track} playTrack={playTrack} />)}</div> : <div className="glass flex min-h-52 flex-col items-center justify-center rounded-xl text-center"><Music2 size={25} className="mb-3 text-white/25" /><p className="text-sm font-bold text-white/65">No tracks found</p><p className="mt-1 text-xs text-white/35">Try another search or mood.</p></div>}
    </section>
  );
}