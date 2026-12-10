import { SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function GenreFilter({ genres }) {
  const { state, dispatch } = useApp();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-white/35"><SlidersHorizontal size={13} /> Mood</span>
      {['all', ...genres].map((genre) => <button key={genre} onClick={() => dispatch({ type: 'SET_GENRE', genre })} className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold capitalize transition ${state.genre === genre ? 'border-[#d7ff57]/50 bg-[#d7ff57] text-[#171910]' : 'border-white/10 text-white/55 hover:border-white/25 hover:text-white'}`}>{genre === 'all' ? 'All sounds' : genre}</button>)}
    </div>
  );
}