import { useRef, useState } from 'react';
import { Check, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { saveLocalTracks } from '../utils/localAudioStore';

export default function LocalTrackImport() {
  const { dispatch } = useApp();
  const inputRef = useRef(null);
  const [importing, setImporting] = useState(false);

  const handleFiles = async (event) => {
    const files = [...event.target.files].filter((file) => file.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac|opus)$/i.test(file.name));
    event.target.value = '';
    if (!files.length) {
      dispatch({ type: 'SET_TOAST', message: 'Choose audio files such as MP3, WAV, FLAC, M4A, or OGG.' });
      return;
    }
    setImporting(true);
    try {
      const { tracks, persisted } = await saveLocalTracks(files);
      dispatch({ type: 'IMPORT_TRACKS', tracks });
      dispatch({ type: 'SET_TOAST', message: `${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'} added${persisted ? ' and saved on this device.' : ' for this session. Browser storage is unavailable.'}` });
    } catch {
      dispatch({ type: 'SET_TOAST', message: 'Those files could not be opened. Try another audio format.' });
    } finally {
      setImporting(false);
    }
  };

  return <>
    <input ref={inputRef} type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.opus" multiple onChange={handleFiles} className="hidden" aria-label="Choose local music files" />
    <button onClick={() => inputRef.current?.click()} disabled={importing} className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-[#d7ff57]/25 bg-[#d7ff57]/[.07] px-3 text-xs font-bold text-[#d7ff57] transition hover:border-[#d7ff57]/50 hover:bg-[#d7ff57]/[.13] disabled:opacity-50" title="Import audio from this device">
      {importing ? <Check size={15} /> : <Upload size={15} />}<span className="hidden sm:inline">{importing ? 'Adding files' : 'Import music'}</span>
    </button>
  </>;
}