import { getMoods } from '../engine/harmonyEngine';

export default function MoodLegend() {
  const moods = getMoods();
  
  return (
    <div className="absolute bottom-8 right-8 bg-surface/60 backdrop-blur-xl p-6 rounded-2xl border border-white/5 shadow-2xl z-10 flex flex-col gap-4">
      <h3 className="text-xs uppercase tracking-widest text-text/40 font-medium">Harmonic Color</h3>
      <div className="flex flex-col gap-3">
        {moods.map(mood => (
          <div key={mood.id} className="flex items-center gap-4">
            <div 
              className="w-3 h-3 rounded-full shadow-lg" 
              style={{ backgroundColor: mood.color, boxShadow: `0 0 10px ${mood.color}80` }}
            ></div>
            <span className="text-sm text-text/80 font-light">{mood.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
