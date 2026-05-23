import * as Tone from 'tone';

export const keys = [
  "C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"
];

export const getIntervalFromC = (key) => {
  const cIndex = 0;
  const keyIndex = keys.indexOf(key);
  return keyIndex === -1 ? 0 : keyIndex;
};

export const transposeNotes = (notes, targetKey) => {
  const interval = getIntervalFromC(targetKey);
  if (interval === 0) return notes;
  
  return notes.map(note => {
    return Tone.Frequency(note).transpose(interval).toNote();
  });
};

export const transposeChordName = (baseName, targetKey) => {
  const interval = getIntervalFromC(targetKey);
  if (interval === 0) return baseName;
  
  const match = baseName.match(/^([CDEFGAB][b#]?)(.*)$/);
  if (!match) return baseName;
  
  const root = match[1];
  const quality = match[2];
  
  let rootFreq = Tone.Frequency(root + "3");
  // toNote() returns something like "D#3", we remove the number
  let newRoot = rootFreq.transpose(interval).toNote().replace(/\d/g, "");
  
  return newRoot + quality;
};
