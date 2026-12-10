import { Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function SearchBar() {
  const { state, dispatch } = useApp();
  return (
    <label className="flex h-11 min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-white/[.035] px-3.5 transition focus-within:border-[#d7ff57]/50 focus-within:bg-white/[.055]">
      <Search size={17} className="shrink-0 text-white/40" />
      <input value={state.query} onChange={(event) => dispatch({ type: 'SET_QUERY', query: event.target.value })} placeholder="Tracks, artists, albums..." className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/35" aria-label="Search tracks" />
      {state.query && <button onClick={() => dispatch({ type: 'SET_QUERY', query: '' })} aria-label="Clear search" className="text-white/35 hover:text-white"><X size={15} /></button>}
    </label>
  );
}