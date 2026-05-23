import chordsData from '../data/chords.json';
import moodsData from '../data/moods.json';

export const getChords = () => chordsData;
export const getMoods = () => moodsData;

export const getMoodColor = (moodId) => {
  const mood = moodsData.find(m => m.id === moodId);
  return mood ? mood.color : '#FFFFFF';
};

export const getMoodDetails = (moodId) => {
  return moodsData.find(m => m.id === moodId);
};

export const getChordDetails = (chordId) => {
  return chordsData.find(c => c.id === chordId);
};

export const getChordStatus = (chordId, progression) => {
  return {
    isSuggested: true,
    isResolution: false,
    isPatternNext: false,
    isStartChord: progression.length === 0
  };
};
