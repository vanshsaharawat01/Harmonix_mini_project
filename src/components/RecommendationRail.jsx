import { useMemo } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { recommendTracks } from '../utils/recommend';

export default function RecommendationRail({ playTrack }) {
  const { state, tracks } = useApp();
  const currentTrack = tracks.find((track) => track.id === state.currentTrackId);
  const recommendations = useMemo(() => recommendTracks(currentTrack, tracks, 8), [currentTrack, tracks]);
  if (!currentTrack || !recommendations.length) return null;
  return (
    <section className="mt-12 min-w-0 border-t border-white/[.07] pt-7" aria-label="Recommended tracks">
      <div className="mb-4 flex items-end justify-between"><div><p className="mono mb-1 flex items-center gap-1.5 text-[9px] uppercase tracking-[.15em] text-[#d7ff57]/65"><Sparkles size={11} /> Curated from your metadata</p><h2 className="text-[17px] font-extrabold">Because you’re listening to <span className="text-white/45">{currentTrack.title}</span></h2></div><span className="hidden items-center gap-1 text-[10px] text-white/30 sm:flex">Score breakdown on hover <ArrowUpRight size={12} /></span></div>
      <div className="thin-scrollbar flex gap-3 overflow-x-auto pb-2">
        {recommendations.map(({ track, score, breakdown }) => <button key={track.id} onClick={() => playTrack(track.id)} title={`Genre ${Math.round(breakdown.genre * 100)}% · Tempo ${Math.round(breakdown.tempo * 100)}% · Artist ${Math.round(breakdown.artist * 100)}%`} className="group flex w-[220px] shrink-0 items-center gap-3 rounded-xl border border-white/[.07] bg-white/[.025] p-2.5 text-left transition hover:border-white/20 hover:bg-white/[.055]">
          <span className="h-12 w-12 shrink-0 rounded-lg" style={{ background: track.cover }} />
          <span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold">{track.title}</span><span className="mt-1 block truncate text-[10px] text-white/40">{track.artist}</span><span className="mt-1.5 block text-[9px] text-white/30">{track.genres.join(' · ')}</span></span>
          <span className="mono shrink-0 self-start rounded-md border border-[#d7ff57]/20 bg-[#d7ff57]/[.07] px-1.5 py-1 text-[9px] text-[#d7ff57]">{Math.round(score * 100)}%</span>
        </button>)}
      </div>
    </section>
  );
}