import React from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { MousePointer2, ZoomIn, ZoomOut, RotateCcw, Map as MapIcon } from 'lucide-react';
import useDashboardStore from '../../store/useDashboardStore';

const SpatialAwareness = () => {
  const { personCount, variance, compression, systemStatus } = useDashboardStore();

  // Dynamic sizing based on backend YOLO/ML metrics
  const baseIntensity = systemStatus === 'CRITICAL' || systemStatus === 'RED' ? 0.8 : systemStatus === 'YELLOW' ? 0.6 : 0.3;
  const hotspotColor = systemStatus === 'CRITICAL' || systemStatus === 'RED' ? '#D32F2F' : systemStatus === 'YELLOW' ? '#F9A825' : '#4FC3F7';
  
  // Map density & compression to cluster radius
  const mainBlobR = Math.max(40, Math.min(200, 40 + (personCount * 1.5) + (compression * 40)));
  const vectorMultiplier = Math.max(30, 20 + variance * 40);

  const hotspots = [
    { x: 400, y: 350, r: mainBlobR, opacity: baseIntensity, color: hotspotColor },
    { x: 700, y: 250, r: Math.max(30, mainBlobR * 0.5), opacity: baseIntensity * 0.7, color: hotspotColor },
  ];

  // Rotate arrows based on optical flow variance
  const dx = Math.cos(variance * Math.PI) * vectorMultiplier;
  const dy = Math.sin(variance * Math.PI) * vectorMultiplier;

  const vectors = [
    { x1: 400, y1: 350, x2: 400 + dx, y2: 350 + dy },
    { x1: 700, y1: 250, x2: 700 - dy, y2: 250 + dx },
  ];

  return (
    <div className="w-full h-full relative cursor-crosshair">
      <div className="absolute top-4 left-4 z-20 flex gap-2">
         <div className="bg-[#0B1E2D]/80 backdrop-blur border border-[#1B3F63] px-3 py-1.5 rounded flex items-center gap-2">
            <MapIcon size={14} className="text-[#4FC3F7]" />
            <span className="text-[10px] font-bold tracking-widest">SECTOR-7 PLATFORM VIEW</span>
         </div>
      </div>

      <TransformWrapper
        initialScale={1}
        initialPositionX={0}
        initialPositionY={0}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
              <button onClick={() => zoomIn()} className="p-2 bg-[#132F4C]/80 border border-[#1B3F63] hover:bg-[#4FC3F7] hover:text-[#132F4C] transition-all rounded shadow-lg">
                <ZoomIn size={16} />
              </button>
              <button onClick={() => zoomOut()} className="p-2 bg-[#132F4C]/80 border border-[#1B3F63] hover:bg-[#4FC3F7] hover:text-[#132F4C] transition-all rounded shadow-lg">
                <ZoomOut size={16} />
              </button>
              <button onClick={() => resetTransform()} className="p-2 bg-[#132F4C]/80 border border-[#1B3F63] hover:bg-[#4FC3F7] hover:text-[#132F4C] transition-all rounded shadow-lg">
                <RotateCcw size={16} />
              </button>
            </div>

            <TransformComponent wrapperClassName="!w-full !h-full" contentClassName="!w-full !h-full">
              <div className="w-[1000px] h-[700px] bg-[#071622] relative">
                {/* Simulated Map Grid/Floorplan */}
                <div 
                  className="absolute inset-0 opacity-20"
                  style={{ 
                    backgroundImage: 'linear-gradient(#1B3F63 1px, transparent 1px), linear-gradient(90deg, #1B3F63 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                  }}
                />
                
                {/* Spatial Elements */}
                <svg width="1000" height="700" className="absolute inset-0">
                  <defs>
                    <radialGradient id="hotspotGrad">
                      <stop offset="0%" stopColor="currentColor" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                    </radialGradient>
                    
                    <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
                    </marker>
                  </defs>

                  {/* Heatmap Blobs */}
                  {hotspots.map((h, i) => (
                    <circle 
                      key={i} 
                      cx={h.x} 
                      cy={h.y} 
                      r={h.r} 
                      fill={h.color} 
                      fillOpacity={h.opacity}
                      className="animate-pulse"
                      style={{ filter: 'blur(8px)' }}
                    />
                  ))}

                  {/* Flow Vectors */}
                  {vectors.map((v, i) => (
                    <g key={i} className="text-[#4FC3F7] opacity-60">
                      <line x1={v.x1} y1={v.y1} x2={v.x2} y2={v.y2} stroke="currentColor" strokeWidth="2" markerEnd="url(#arrow)" />
                      <circle cx={v.x1} cy={v.y1} r="2" fill="currentColor" />
                    </g>
                  ))}
                </svg>

                {/* Annotation Labels */}
                <div className="absolute top-[120px] left-[160px] text-[10px] font-mono text-[#FF1744] bg-black/40 px-1">ZONE_A // CONGESTION</div>
                <div className="absolute top-[300px] left-[410px] text-[10px] font-mono text-[#F9A825] bg-black/40 px-1">ZONE_B // STEADY</div>
              </div>
            </TransformComponent>
          </>
        )}
      </TransformWrapper>

      <div className="absolute bottom-4 left-4 right-4 h-12 bg-[#0B1E2D]/80 backdrop-blur border border-[#1B3F63] flex items-center justify-between px-4 z-20">
         <div className="flex gap-4 items-center">
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-[#D32F2F]" />
               <span className="text-[9px] text-[#78909C]">CRITICAL</span>
            </div>
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-[#F9A825]" />
               <span className="text-[9px] text-[#78909C]">MODERATE</span>
            </div>
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-[#4FC3F7]" />
               <span className="text-[9px] text-[#78909C]">OPTIMAL</span>
            </div>
         </div>
         <div className="text-[10px] font-mono text-[#4FC3F7]">
            LATENCY: 12ms // PACKET_LOSS: 0.00%
         </div>
      </div>
    </div>
  );
};

export default SpatialAwareness;
