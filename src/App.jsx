import { useState } from 'react';
import HarmonyMap from './components/HarmonyMap';
import Sidebar from './components/Sidebar';
import KeySelector from './components/KeySelector';
import MoodLegend from './components/MoodLegend';
import { getChordDetails, getMoodDetails } from './engine/harmonyEngine';
import { transposeChordName } from './engine/transposeEngine';
import { initAudio } from './engine/audioEngine';

function App() {
  const [currentKey, setCurrentKey] = useState('C');
  const [progression, setProgression] = useState([]);
  const [previewChordId, setPreviewChordId] = useState(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const focusedChordId = previewChordId || (progression.length > 0 ? progression[progression.length - 1] : null);

  const chordData = focusedChordId ? getChordDetails(focusedChordId) : null;
  const moodData = chordData ? getMoodDetails(chordData.family) : null;
  
  const chordDetails = chordData ? {
    ...chordData,
    displayName: transposeChordName(chordData.baseName, currentKey)
  } : null;

  const handleStart = async () => {
    setIsLoading(true);
    await initAudio();
    setIsLoading(false);
    setHasStarted(true);
  };

  const handleResetProgression = () => {
    setProgression([]);
    setPreviewChordId(null);
  };

  return (
    <div className="w-screen h-screen overflow-hidden bg-background text-text relative font-sans">
      {!hasStarted ? (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-background/90 backdrop-blur-xl">
          <div className="text-center flex flex-col items-center">
            <h1 className="text-5xl font-extralight tracking-[0.3em] mb-4 text-white/90">HARMONIC MAP</h1>
            <p className="text-sm font-light text-white/40 tracking-widest mb-12">EMOTION-DRIVEN CHORD EXPLORATION</p>
            <button 
              onClick={handleStart}
              disabled={isLoading}
              className="px-10 py-4 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all tracking-[0.2em] text-sm text-white/80 font-light"
            >
              {isLoading ? 'LOADING AUDIO...' : 'ENTER EXPERIENCE'}
            </button>
          </div>
        </div>
      ) : null}

      <HarmonyMap 
        currentKey={currentKey} 
        progression={progression}
        setProgression={setProgression}
        previewChordId={previewChordId}
        setPreviewChordId={setPreviewChordId}
      />
      <Sidebar 
        focusedChord={focusedChordId}
        chordDetails={chordDetails}
        moodDetails={moodData}
        progression={progression}
        currentKey={currentKey}
        onReset={handleResetProgression}
      />
      <KeySelector 
        currentKey={currentKey}
        onKeyChange={setCurrentKey}
      />
      <MoodLegend />
    </div>
  );
}

export default App;
