import { Disc3, Headphones, Library, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Header() {
  const { state, dispatch } = useApp();
  return (
    <header className="flex h-[76px] items-center justify-between border-b border-white/[.07] px-4 sm:px-7 lg:px-9">
      <button onClick={() => dispatch({ type: 'SET_VIEW', view: 'browse' })} className="flex items-center gap-3" aria-label="Harmonix home">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#d7ff57] text-[#151710]"><Disc3 size={23} strokeWidth={2.2} /></span>
        <span className="text-[19px] font-extrabold tracking-tight">harmonix<span className="text-[#d7ff57]">.</span></span>
      </button>
      <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[.035] p-1 md:flex">
        <button onClick={() => dispatch({ type: 'SET_VIEW', view: 'browse' })} className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${state.activeView === 'browse' ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white'}`}><Search size={14} /> Discover</button>
        <button onClick={() => dispatch({ type: 'SET_VIEW', view: 'library' })} className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${state.activeView === 'library' ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white'}`}><Library size={14} /> Your library</button>
      </div>
      <div className="hidden items-center gap-2 text-right sm:flex">
        <span className="text-[10px] font-bold uppercase tracking-[.13em] text-white/35">Local listening</span>
        <span className="h-2 w-2 rounded-full bg-[#d7ff57] shadow-[0_0_10px_#d7ff57]" />
      </div>
      <button className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-white/55 md:hidden" onClick={() => dispatch({ type: 'SET_VIEW', view: state.activeView === 'browse' ? 'library' : 'browse' })} aria-label="Switch library view"><Headphones size={18} /></button>
    </header>
  );
}