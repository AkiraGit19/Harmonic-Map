import { useCallback, useEffect, useRef } from 'react';
import {
  ReactFlow,
  useNodesState,
  useEdgesState,
  Background
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import ChordNode from './ChordNode';
import { getChords, getMoodColor } from '../engine/harmonyEngine';
import { transposeChordName, transposeNotes } from '../engine/transposeEngine';
import { playChord } from '../engine/audioEngine';

const nodeTypes = {
  chord: ChordNode,
};

// Calculate positions in concentric circles based on rings
const calculatePositions = (chords) => {
  const ringRadius = { 1: 200, 2: 400, 3: 600 };
  
  // Group chords by ring
  const rings = { 1: [], 2: [], 3: [] };
  chords.forEach(c => {
    if (rings[c.ring]) rings[c.ring].push(c);
  });
  
  const positions = {};
  
  [1, 2, 3].forEach(ringLevel => {
    const ringChords = rings[ringLevel];
    const count = ringChords.length;
    // Start at -90 deg (top) and go clockwise
    const startAngle = -Math.PI / 2;
    const angleStep = (2 * Math.PI) / count;
    
    ringChords.forEach((chord, idx) => {
      const angle = startAngle + idx * angleStep;
      const radius = ringRadius[ringLevel];
      
      positions[chord.id] = {
        x: Math.round(Math.cos(angle) * radius),
        y: Math.round(Math.sin(angle) * radius)
      };
    });
  });
  
  return positions;
};

export default function HarmonyMap({ currentKey, progression, setProgression, previewChordId, setPreviewChordId }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  
  const hoverTimeout = useRef(null);

  useEffect(() => {
    const chordsData = getChords();
    const positions = calculatePositions(chordsData);
    
    const initialNodes = [
      // Central Home Node (Visual only)
      {
        id: 'center-home',
        type: 'default',
        position: { x: 0, y: 0 },
        data: { label: `${currentKey} Major` },
        style: {
          background: 'transparent',
          border: 'none',
          color: 'rgba(255, 255, 255, 0.2)',
          fontSize: '32px',
          fontWeight: 200,
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          width: 200,
          height: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none'
        },
        draggable: false,
        selectable: false
      },
      ...chordsData.map(chord => ({
        id: chord.id,
        type: 'chord',
        position: positions[chord.id],
        data: {
          id: chord.id,
          label: transposeChordName(chord.baseName, currentKey),
          color: getMoodColor(chord.family),
          isHome: false,
          isInProgression: false,
          isSuggested: true,
          isPreview: false,
          isCurrent: false,
          isResolution: false,
          isPatternNext: false
        }
      }))
    ];
    
    setNodes(initialNodes);
    setEdges([]); // No predefined edges in V6
  }, [currentKey, setNodes, setEdges]);

  useEffect(() => {
    if (nodes.length === 0) return;
    const chordsData = getChords();
    
    const currentChordId = progression.length > 0 ? progression[progression.length - 1] : null;
    const homeChordId = progression.length > 0 ? progression[0] : null;
    
    setNodes(nds => nds.map(n => {
      if (n.id === 'center-home') return n;
      
      const chord = chordsData.find(c => c.id === n.id);

      return {
        ...n,
        data: {
          ...n.data,
          label: transposeChordName(chord.baseName, currentKey),
          isHome: n.id === homeChordId,
          isInProgression: progression.includes(n.id),
          isSuggested: true, // Always suggested in V6 free exploration
          isResolution: false,
          isPatternNext: false,
          isPreview: n.id === previewChordId,
          isCurrent: n.id === currentChordId
        }
      };
    }));
    
    // Draw dynamic edges ONLY for the current progression path
    const pathEdges = [];
    for(let i=0; i<progression.length - 1; i++) {
      const src = progression[i];
      const tgt = progression[i+1];
      const tgtColor = getMoodColor(chordsData.find(c => c.id === tgt)?.family);
      
      pathEdges.push({
        id: `e-${src}-${tgt}-${i}`,
        source: src,
        target: tgt,
        animated: true,
        style: { stroke: tgtColor, strokeWidth: 3, opacity: 1 },
        zIndex: 10
      });
    }

    // Add preview edges based on visual proximity to fulfill "closeness = harmonic connection"
    const previewEdges = [];
    if (previewChordId) {
      const previewNode = nodes.find(n => n.id === previewChordId);
      if (previewNode) {
        const previewColor = getMoodColor(chordsData.find(c => c.id === previewChordId)?.family);
        nodes.forEach(n => {
          if (n.id !== 'center-home' && n.id !== previewChordId) {
            const dx = n.position.x - previewNode.position.x;
            const dy = n.position.y - previewNode.position.y;
            const distance = Math.sqrt(dx*dx + dy*dy);
            
            if (distance < 300) { 
              previewEdges.push({
                id: `preview-e-${previewChordId}-${n.id}`,
                source: previewChordId,
                target: n.id,
                animated: true,
                style: { stroke: previewColor, strokeWidth: 1.5, opacity: 0.3 },
                zIndex: 0
              });
            }
          }
        });
      }
    }

    setEdges([...pathEdges, ...previewEdges]);
    
  }, [currentKey, progression, previewChordId, setNodes, setEdges]);

  const handleNodeMouseEnter = useCallback((event, node) => {
    if (node.id === 'center-home') return;
    
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    hoverTimeout.current = setTimeout(() => {
      setPreviewChordId(node.id);
      const chord = getChords().find(c => c.id === node.id);
      if (chord) playChord(transposeNotes(chord.notes, currentKey));
    }, 300);
  }, [currentKey, setPreviewChordId]);

  const handleNodeMouseLeave = useCallback((event, node) => {
    if (node.id === 'center-home') return;
    
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setPreviewChordId(null);
  }, [setPreviewChordId]);

  const onNodeClick = useCallback((event, node) => {
    if (node.id === 'center-home') return;
    
    setProgression(prev => [...prev, node.id]);
    const chord = getChords().find(c => c.id === node.id);
    if (chord) playChord(transposeNotes(chord.notes, currentKey));
    setPreviewChordId(null);
  }, [progression, currentKey, setProgression, setPreviewChordId]);
  
  const onPaneClick = useCallback(() => {
    setPreviewChordId(null);
  }, [setPreviewChordId]);

  return (
    <div className="w-full h-full absolute inset-0 bg-background">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onNodeMouseEnter={handleNodeMouseEnter}
        onNodeMouseLeave={handleNodeMouseLeave}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.3}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
        defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
      >
        <Background color="#ffffff" gap={100} size={1} opacity={0.03} />
      </ReactFlow>
    </div>
  );
}
