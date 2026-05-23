import { keys } from '../engine/transposeEngine';

export default function KeySelector({ currentKey, onKeyChange }) {
  return (
    <div className="absolute top-8 right-8 z-10">
      <div className="bg-surface/60 backdrop-blur-xl px-5 py-3 rounded-2xl border border-white/5 flex items-center gap-4 shadow-xl">
        <span className="text-xs uppercase tracking-widest text-text/40 font-medium">Key</span>
        <select 
          value={currentKey} 
          onChange={(e) => onKeyChange(e.target.value)}
          className="bg-transparent text-white text-lg font-light outline-none cursor-pointer appearance-none"
        >
          {keys.map(k => (
            <option key={k} value={k} className="bg-surface text-white py-2">{k}</option>
          ))}
        </select>
        {/* Custom dropdown arrow */}
        <div className="pointer-events-none text-white/30 text-xs">▼</div>
      </div>
    </div>
  );
}
