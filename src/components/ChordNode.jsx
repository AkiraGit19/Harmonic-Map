import { Handle, Position } from '@xyflow/react';
import { motion } from 'framer-motion';

export default function ChordNode({ data }) {
  const { label, color, isHome, isInProgression, isSuggested, isPreview, isCurrent, isResolution, isPatternNext } = data;
  
  let opacity = 0.3;
  let scale = 1;
  let boxShadow = 'none';
  let borderColor = '#ffffff10';
  let backgroundColor = `${color}15`;

  const RESOLUTION_COLOR = '#8FA276';
  const PATTERN_COLOR = '#D4B872';

  if (isCurrent) {
    opacity = 1;
    scale = 1.1;
    boxShadow = `0 0 40px ${color}80`;
    borderColor = `${color}`;
    backgroundColor = `${color}40`;
  } else if (isInProgression) {
    opacity = 0.9;
    scale = 1;
    boxShadow = `0 0 20px ${color}40`;
    borderColor = `${color}80`;
  } else if (isResolution && isSuggested) {
    opacity = 1;
    scale = 1.05;
    boxShadow = `0 0 30px ${RESOLUTION_COLOR}90`;
    borderColor = RESOLUTION_COLOR;
    backgroundColor = `${RESOLUTION_COLOR}20`;
  } else if (isPatternNext && isSuggested) {
    opacity = 0.9;
    scale = 1.05;
    boxShadow = `0 0 20px ${PATTERN_COLOR}60`;
    borderColor = PATTERN_COLOR;
    backgroundColor = `${PATTERN_COLOR}20`;
  } else if (isPreview) {
    opacity = 0.8;
    scale = 1.05;
    boxShadow = `0 0 20px ${color}50`;
    borderColor = `${color}60`;
  } else if (isSuggested) {
    opacity = 0.6;
    borderColor = `${color}30`;
  }

  return (
    <motion.div
      animate={{ opacity, scale, boxShadow, borderColor, backgroundColor }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`px-6 py-4 rounded-xl border backdrop-blur-md ${isSuggested ? 'cursor-pointer' : 'cursor-default'} flex flex-col items-center justify-center min-w-[120px] relative`}
      style={{ borderWidth: '1px', borderStyle: 'solid' }}
    >
      {isHome && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white/20 text-[9px] uppercase tracking-widest px-2 py-1 rounded-full text-white/90 backdrop-blur-xl border border-white/30 shadow-lg">
          Home
        </div>
      )}
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <span className="text-2xl font-light tracking-wide drop-shadow-md" style={{ color: color }}>
        {label}
      </span>
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </motion.div>
  );
}
