import { motion, AnimatePresence } from 'framer-motion';
import { transposeChordName } from '../engine/transposeEngine';
import { getChordDetails } from '../engine/harmonyEngine';

export default function Sidebar({ focusedChord, chordDetails, moodDetails, progression, currentKey, onReset }) {
  
  const renderProgression = () => {
    if (!progression || progression.length === 0) return null;
    
    return (
      <div className="mb-12">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] uppercase tracking-[0.2em] text-text/40 block">Active Progression</span>
          <button onClick={onReset} className="text-[10px] uppercase tracking-widest text-white/30 hover:text-white/80 transition-colors bg-white/5 hover:bg-white/10 px-3 py-1 rounded-full cursor-pointer">
            Reset
          </button>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          {progression.map((chordId, idx) => {
            const details = getChordDetails(chordId);
            const name = transposeChordName(details.baseName, currentKey);
            return (
              <div key={`${chordId}-${idx}`} className="flex items-center gap-2">
                <span className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${idx === progression.length - 1 ? 'border-white/40 bg-white/10 text-white shadow-lg' : 'border-white/10 bg-transparent text-white/60'}`}>
                  {name}
                </span>
                {idx < progression.length - 1 && <span className="text-white/20 text-xs">→</span>}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="absolute top-0 left-0 h-full w-[400px] bg-surface/40 backdrop-blur-2xl border-r border-white/5 p-10 z-10 flex flex-col shadow-2xl overflow-y-auto">
      <div className="mb-12 mt-4 flex-shrink-0">
        <h1 className="text-3xl font-extralight tracking-[0.2em] mb-3 text-white/90">HARMONIC<br/>MAP</h1>
        <p className="text-[10px] text-text/40 uppercase tracking-[0.3em]">Free exploration instrument</p>
      </div>

      {renderProgression()}

      <AnimatePresence mode="wait">
        {focusedChord ? (
          <motion.div
            key={focusedChord}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex-1"
          >
            <div className="mb-10">
              <span className="text-[10px] uppercase tracking-[0.2em] text-text/40 mb-3 block">
                {progression.includes(focusedChord) && focusedChord === progression[progression.length - 1] ? 'Current Chord' : 'Preview'}
              </span>
              <h2 
                className="text-7xl font-extralight tracking-tighter"
                style={{ color: moodDetails?.color || '#FFF', textShadow: `0 0 40px ${moodDetails?.color}40` }}
              >
                {chordDetails?.displayName || focusedChord}
              </h2>
              <span className="text-sm text-white/30 mt-4 block font-mono tracking-widest">{chordDetails?.id}</span>
              {chordDetails?.ring && (
                <span className="text-xs uppercase tracking-widest text-white/40 mt-2 block">
                  Ring {chordDetails.ring} • {chordDetails.ring === 1 ? 'Diatonic (Safe)' : chordDetails.ring === 2 ? 'Color (Emotion)' : 'Tension (Experimental)'}
                </span>
              )}
            </div>

            <div className="mb-8 p-6 rounded-2xl bg-white/5 border border-white/5">
              <span className="text-[10px] uppercase tracking-[0.2em] text-text/40 mb-4 block">Emotion</span>
              <div className="flex flex-col gap-2">
                <span className="text-2xl font-light text-white/90">{moodDetails?.name}</span>
                <span className="text-sm text-white/50 leading-relaxed font-light">{moodDetails?.description}</span>
              </div>
            </div>
            
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-start opacity-40 mt-2"
          >
            <div className="w-12 h-px bg-white/30 mb-6"></div>
            <p className="text-sm font-light leading-loose tracking-wide">
              Welcome to the Hybrid Harmonic Wheel. 
              <br/><br/>
              • Ring 1 (Center) = Safe & Diatonic<br/>
              • Ring 2 = Color & Emotion<br/>
              • Ring 3 (Outer) = Tension & Spice
              <br/><br/>
              Click any chord to explore.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
