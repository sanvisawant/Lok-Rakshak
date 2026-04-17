import React from 'react';
import useDashboardStore from '../../store/useDashboardStore';
import { motion } from 'framer-motion';

// Status → display config
const STATUS_CONFIG = {
  GREEN:    { color: 'var(--status-safe)',     label: 'SAFE_ZONE',      pct: 12  },
  YELLOW:   { color: 'var(--status-warning)',  label: 'ELEVATED_RISK',  pct: 48  },
  RED:      { color: 'var(--status-danger)',   label: 'THREAT_ACTIVE',  pct: 78  },
  CRITICAL: { color: 'var(--status-critical)', label: 'CRITICAL_LEVEL', pct: 97  },
};

const RiskMeter = () => {
  const { systemStatus, personCount, metrics } = useDashboardStore();
  const config = STATUS_CONFIG[systemStatus] || STATUS_CONFIG.GREEN;

  const radius           = 80;
  const stroke           = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference    = normalizedRadius * 2 * Math.PI;
  const offset           = circumference - (config.pct / 100) * circumference;

  const isCritical = systemStatus === 'CRITICAL';
  const isRed      = systemStatus === 'RED';

  return (
    <div
      className={`w-full h-full bg-[#132F4C] border rounded p-6 flex flex-col items-center justify-center relative transition-all duration-700 ${
        isCritical ? 'border-[#FF1744] animate-pulse shadow-[0_0_40px_rgba(211,47,47,0.5)]' :
        isRed      ? 'border-[#FF1744] shadow-[0_0_20px_rgba(255,23,68,0.3)]' :
        'border-[#1B3F63]'
      }`}
    >
      <h3 className="text-[10px] font-bold tracking-[0.2em] text-[#B0BEC5] absolute top-4 left-6">
        AI RISK INDEX
      </h3>

      {/* Circular meter */}
      <div className="relative flex items-center justify-center scale-110">
        <svg height={radius * 2} width={radius * 2} className="rotate-[-90deg]">
          {/* Background track */}
          <circle stroke="#1B3F63" strokeWidth={stroke} fill="transparent"
            r={normalizedRadius} cx={radius} cy={radius} />
          {/* Animated progress */}
          <motion.circle
            stroke={config.color}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeWidth={stroke}
            strokeLinecap="round"
            fill="transparent"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            animate={{ strokeDashoffset: offset }}
            transition={{ type: 'spring', stiffness: 60, damping: 15 }}
          />
        </svg>

        {/* Centre readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-mono font-bold">{config.pct}%</span>
          <span className={`text-[9px] font-bold tracking-widest mt-1 ${
            isCritical || isRed ? 'text-[#FF1744]' : 'text-[#78909C]'
          }`}>
            {config.label}
          </span>
        </div>
      </div>

      {/* Person count + state label */}
      <div className="w-full mt-4 space-y-2">
        <div className="flex justify-between items-center text-[10px]">
          <span className="text-[#78909C]">STATE MACHINE</span>
          <span className={`font-mono font-bold text-[11px] px-2 py-0.5 rounded ${
            systemStatus === 'GREEN'    ? 'bg-[#1B5E20]/40 text-[#388E3C]' :
            systemStatus === 'YELLOW'   ? 'bg-[#F57F17]/20 text-[#F9A825]' :
            systemStatus === 'RED'      ? 'bg-[#B71C1C]/30 text-[#FF1744]' :
            'bg-[#B71C1C]/50 text-[#FF1744] animate-pulse'
          }`}>
            {systemStatus}
          </span>
        </div>
        <div className="h-1 w-full bg-[#0B1E2D] rounded-full overflow-hidden">
          <motion.div
            animate={{ width: `${config.pct}%` }}
            transition={{ type: 'spring', stiffness: 60, damping: 15 }}
            className="h-full"
            style={{ backgroundColor: config.color }}
          />
        </div>
        <div className="flex justify-between items-center text-[9px] text-[#78909C]">
          <span>YOLO DETECT</span>
          <span className="font-mono text-[#4FC3F7]">{personCount} persons</span>
        </div>
      </div>
    </div>
  );
};

export default RiskMeter;
