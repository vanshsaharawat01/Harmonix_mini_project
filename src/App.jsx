import { useEffect } from 'react';
import { Disc3, ListMusic, Search, Sparkles } from 'lucide-react';
import { useApp } from './context/AppContext';
import { useAudioEngine } from './hooks/useAudioEngine';
import Header from './components/Header';
import Catalog from './components/Catalog';
import NowPlaying from './components/NowPlaying';
import PlaylistPanel from './components/PlaylistPanel';
import Player from './components/Player';
import RecommendationRail from './components/RecommendationRail';

function LibraryOverview({ playTrack }) {
  const { state, dispatch, tracks } = useApp();
  return <section className="animate-rise"><p className="mono mb-2 text-[10px] uppercase tracking-[.16em] text-[#d7ff57]/70">Your collection</p><h1 className="mb-6 text-3xl font-extrabold">Your library</h1><div className="space-y-3">{state.playlists.map((playlist) => <button key={playlist.id} onClick={() => dispatch({ type: 'SELECT_PLAYLIST', playlistId: playlist.id })} className="glass flex w-full items-center gap-4 rounded-xl p-4 text-left transition hover:border-white/20"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-[#d7ff57]/10 text-[#d7ff57]"><ListMusic size={19} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{playlist.name}</span><span className="mt-1 block text-xs text-white/40">{playlist.trackIds.length} tracks · click a track in the sidebar to play</span></span><span className="hidden gap-1 sm:flex">{playlist.trackIds.slice(0, 3).map((id) => { const track = tracks.find((item) => item.id === id); return track && <span key={id} className="h-9 w-9 rounded-md" style={{ background: track.cover }} />; })}</span></button>)}</div>{!state.playlists.length && <div className="glass flex min-h-48 flex-col items-center justify-center rounded-xl"><Sparkles size={24} className="mb-3 text-white/25" /><p className="text-sm font-bold">A playlist starts with a feeling</p><p className="mt-1 text-xs text-white/35">Create one from the left panel.</p></div>}<button onClick={() => dispatch({ type: 'SET_VIEW', view: 'browse' })} className="mt-6 flex items-center gap-2 text-xs font-bold text-[#d7ff57]"><Search size={14} /> Explore the catalog</button><span className="sr-only">Play a track using the sidebar playlist list.</span><span className="sr-only">{playTrack ? 'Audio player ready' : ''}</span></section>;
}

export default function App() {
  const { state, dispatch, tracks } = useApp();
  const audio = useAudioEngine();
  const currentTrack = tracks.find((track) => track.id === state.currentTrackId);
  const accent = currentTrack?.cover.match(/#[\da-fA-F]{6}/)?.[0] || '#d7ff57';

  useEffect(() => {
    if (!state.toast) return undefined;
    const timer = window.setTimeout(() => dispatch({ type: 'SET_TOAST', message: '' }), 3600);
    return () => window.clearTimeout(timer);
  }, [state.toast, dispatch]);

  return (
    <div className="app-shell min-h-screen pb-[172px] text-white" style={{ '--accent': accent }}>
      <Header />
      <div className="mx-auto grid max-w-[1800px] lg:grid-cols-[245px_minmax(0,1fr)_300px]">
        <div className="hidden lg:block"><PlaylistPanel playTrack={audio.playTrack} /></div>
        <main className="min-w-0 px-4 py-6 sm:px-7 lg:px-8 lg:py-8">
          {state.activeView === 'browse' && <><Catalog playTrack={audio.playTrack} /><RecommendationRail playTrack={audio.playTrack} /></>}
          {state.activeView === 'library' && <><div className="lg:hidden"><PlaylistPanel playTrack={audio.playTrack} /></div><div className="hidden lg:block"><LibraryOverview playTrack={audio.playTrack} /></div></>}
          {state.activeView === 'now' && <div className="lg:hidden"><NowPlaying analyserRef={audio.analyserRef} /></div>}
        </main>
        <div className="hidden lg:block"><NowPlaying analyserRef={audio.analyserRef} /></div>
      </div>
      <nav className="fixed inset-x-0 bottom-[78px] z-20 grid h-11 grid-cols-3 border-t border-white/[.07] bg-[#151619]/95 backdrop-blur-xl md:hidden" aria-label="Main navigation">
        {[['browse', Search, 'Browse'], ['library', ListMusic, 'Playlists'], ['now', Disc3, 'Now playing']].map(([view, Icon, label]) => <button key={view} onClick={() => dispatch({ type: 'SET_VIEW', view })} className={`flex items-center justify-center gap-2 text-[10px] font-bold ${state.activeView === view ? 'text-[#d7ff57]' : 'text-white/40'}`}><Icon size={15} />{label}</button>)}
      </nav>
      {state.toast && <div role="status" className="fixed bottom-[142px] left-1/2 z-50 -translate-x-1/2 rounded-lg border border-white/10 bg-[#242528] px-4 py-2.5 text-xs font-semibold shadow-xl">{state.toast}</div>}
      <Player togglePlay={audio.togglePlay} playTrack={audio.playTrack} seek={audio.seek} />
    </div>
  );
}