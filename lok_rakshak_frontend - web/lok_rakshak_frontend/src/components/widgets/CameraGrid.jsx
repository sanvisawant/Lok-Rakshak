import React, { useState, useEffect } from 'react';
import { Maximize2, Activity, WifiOff, Wifi, Video, UploadCloud } from 'lucide-react';
import { motion } from 'framer-motion';
import useDashboardStore from '../../store/useDashboardStore';
import { VIDEO_FEED } from '../../config';

// ── Single Camera Card ────────────────────────────────────────────────────────
const CameraFeed = ({ id, name, density, status, risk, isLiveFeed }) => {
  const { systemStatus, personCount } = useDashboardStore();
  const [timestamp, setTimestamp] = useState(
    new Date().toISOString().replace('T', ' ').substring(0, 19)
  );

  useEffect(() => {
    const t = setInterval(
      () => setTimestamp(new Date().toISOString().replace('T', ' ').substring(0, 19)),
      1000
    );
    return () => clearInterval(t);
  }, []);

  // Risk border colour driven by live WS state for the primary cam
  const borderColor =
    isLiveFeed && systemStatus === 'CRITICAL' ? 'border-[#FF1744] shadow-[0_0_20px_rgba(255,23,68,0.5)]' :
    isLiveFeed && systemStatus === 'RED'      ? 'border-[#FF1744]' :
    isLiveFeed && systemStatus === 'YELLOW'   ? 'border-[#F9A825]' :
    'border-[#1B3F63]';

  const displayDensity = isLiveFeed
    ? (personCount > 0 ? `${personCount} PERSONS` : density)
    : density;

  return (
    <div className={`relative aspect-video bg-[#071622] border group overflow-hidden rounded transition-all duration-500 ${borderColor}`}>
      <div className={`w-full h-full relative cctv-grain ${status === 'OFFLINE' ? 'bg-[#0B1E2D]' : ''}`}>
        {status === 'LIVE' ? (
          isLiveFeed ? (
            // PRIMARY CAMERA: Live MJPEG stream from Laptop C's webcam + YOLO overlay
            <img
              src={VIDEO_FEED}
              alt="Live CCTV Feed"
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback to static image if backend not reachable
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : (
            <div
              className="w-full h-full bg-cover bg-center cctv-feed"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=40&w=400')" }}
            />
          )
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-[#78909C]">
            <WifiOff size={48} className="mb-2 opacity-20" />
            <span className="text-[10px] tracking-widest font-mono">SIGNAL LOST // RETRYING</span>
          </div>
        )}

        {/* Fallback div (shown if MJPEG fails) */}
        {isLiveFeed && (
          <div
            className="hidden flex-col items-center justify-center w-full h-full text-[#78909C]"
            style={{ display: 'none' }}
          >
            <Wifi size={32} className="mb-2 opacity-40 text-[#4FC3F7]" />
            <span className="text-[9px] tracking-widest font-mono">CONNECTING TO CAM...</span>
            <span className="text-[8px] font-mono mt-1 opacity-50">{VIDEO_FEED}</span>
          </div>
        )}
      </div>

      {/* Status Overlay */}
      <div className="absolute inset-0 p-3 flex flex-col justify-between pointer-events-none z-10">
        <div className="flex justify-between items-start">
          <div className="bg-black/70 px-2 py-1 flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${status === 'LIVE' ? 'bg-[#388E3C] animate-pulse' : 'bg-[#D32F2F]'}`} />
            <span className="text-[10px] font-mono tracking-tighter">{status} // {id}</span>
          </div>
          <span className="text-[9px] font-mono bg-black/70 px-2 py-1">
            {name}{isLiveFeed ? ' ★' : ''}
          </span>
        </div>
        <div className="flex justify-between items-end">
          <div className="text-[9px] font-mono bg-black/70 px-2 py-1">{timestamp}</div>
          <div className="text-[9px] font-mono bg-black/70 px-2 py-1 flex gap-2">
            <span className="text-[#78909C]">DENSITY:</span>
            <span className={risk > 80 || (isLiveFeed && systemStatus === 'CRITICAL') ? 'text-[#FF1744] font-bold' : 'text-[#4FC3F7]'}>
              {displayDensity}
            </span>
          </div>
        </div>
      </div>

      {/* Hover expand button */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
        <button className="bg-[#132F4C] p-2 rounded-full border border-[#4FC3F7] text-[#4FC3F7] hover:bg-[#4FC3F7] hover:text-[#132F4C] transition-all">
          <Maximize2 size={16} />
        </button>
      </div>
    </div>
  );
};

// ── Camera Grid ────────────────────────────────────────────────────────────────
const CameraGrid = () => {
  const { cameras, personCount } = useDashboardStore();

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      // In production, use relative URL or env var
      await fetch('http://localhost:8000/api/upload_video', { method: 'POST', body: formData });
    } catch (err) {
      console.error('Upload failed:', err);
    }
  };

  const handleLiveCamera = async () => {
    try {
      await fetch('http://localhost:8000/api/set_camera', { method: 'POST' });
    } catch (err) {
      console.error('Set camera failed:', err);
    }
  };

  return (
    <div className="flex flex-col h-full gap-2">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-bold tracking-widest text-[#B0BEC5] flex items-center gap-2">
          <Activity size={14} className="text-[#4FC3F7]" />
          LIVE INTELLIGENCE FEED
        </h3>
        <div className="flex items-center gap-2">
          <button onClick={handleLiveCamera} className="text-[9px] bg-[#132F4C] px-2 py-1 flex items-center gap-1 rounded text-[#4FC3F7] border border-[#1B3F63] hover:bg-[#4FC3F7] hover:text-[#132F4C] transition-colors">
            <Video size={10} /> LIVE CAM
          </button>
          <label className="text-[9px] bg-[#132F4C] px-2 py-1 flex items-center gap-1 rounded text-[#4FC3F7] border border-[#1B3F63] hover:bg-[#4FC3F7] hover:text-[#132F4C] transition-colors cursor-pointer">
            <UploadCloud size={10} /> UPLOAD REC
            <input type="file" accept="video/mp4" className="hidden" onChange={handleUpload} />
          </label>
          <span className="text-[9px] font-mono text-[#78909C] ml-2">CHANNELS: 04/12</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 flex-1">
        {cameras.map((cam, i) => (
          <CameraFeed
            key={cam.id}
            {...cam}
            isLiveFeed={i === 0}   // CAM_01 = live MJPEG from Laptop C
          />
        ))}
      </div>

      {/* Anomaly index bar */}
      <div className="h-24 bg-[#132F4C] border border-[#1B3F63] rounded p-3 flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px]">
          <span className="text-[#78909C]">GLOBAL ANOMALY INDEX</span>
          <span className="text-[#4FC3F7] font-mono">{personCount > 0 ? `${Math.min(personCount, 99)}.${personCount % 10}%` : '0.0%'}</span>
        </div>
        <div className="w-full h-1 bg-[#0B1E2D] rounded-full overflow-hidden">
          <motion.div
            animate={{ width: `${Math.min(personCount, 100)}%` }}
            transition={{ type: 'spring', stiffness: 60, damping: 20 }}
            className="h-full bg-gradient-to-r from-[#388E3C] to-[#4FC3F7]"
          />
        </div>
        <p className="text-[9px] text-[#78909C] leading-tight">
          Monitoring active in Sector-7. AI processing 4 streams concurrently.{' '}
          {personCount > 0 ? `${personCount} persons detected via YOLO.` : 'No persons in frame.'}
        </p>
      </div>
    </div>
  );
};

export default CameraGrid;
