// src/store/useDashboardStore.js
import { create } from 'zustand';

const useDashboardStore = create((set, get) => ({
  // ── Real-time backend state (written by useWebSocket hook) ────────────────
  systemStatus:   'GREEN',   // GREEN | YELLOW | RED | CRITICAL
  signageMessage: 'Trains running on time. Have a safe journey.',
  personCount:    0,
  variance:       0,
  compression:    0,
  wsConnected:    false,

  // ── Legacy metrics (kept for MetricsGrid cards) ──────────────────────────
  metrics: {
    totalPersonnel: 14208,
    flowRate:       242,
    riskLevel:      0,       // Now driven by personCount from WS
    avgWaitTime:    '02:45',
    incidentRatio:  '0.04%',
    peakLoad:       '16.8K',
  },

  // ── Camera feeds ─────────────────────────────────────────────────────────
  cameras: [
    { id: 'CAM_01', name: 'SOUTH_GATE',   density: 'LIVE',       status: 'LIVE',    risk: 85 },
    { id: 'CAM_02', name: 'CENTRAL_HUB',  density: 'NORMAL',     status: 'LIVE',    risk: 45 },
    { id: 'CAM_03', name: 'ESCALATOR_7',  density: 'SIGNAL_LOSS',status: 'OFFLINE', risk: 0  },
    { id: 'CAM_04', name: 'NORTH_EXIT',   density: 'CRITICAL',   status: 'LIVE',    risk: 92 },
  ],

  // ── Live alert timeline (grows as WS events come in) ─────────────────────
  alerts: [
    {
      id: 1, type: 'WARNING', title: 'SYSTEM ONLINE',
      location: 'Control Plane', priority: 'P3',
      message: 'Lok-Rakshak v2.0 connected. All nodes nominal.',
      time: new Date().toLocaleTimeString(),
    },
  ],

  // ── UI State ──────────────────────────────────────────────────────────────
  activeDrawer: null,
  criticalAlert: null,

  // ── Actions: WebSocket writes ─────────────────────────────────────────────
  setSystemStatus: (status) => set((state) => {
    const riskMap = { GREEN: 12, YELLOW: 48, RED: 78, CRITICAL: 97 };
    return {
      systemStatus: status,
      criticalAlert: (status === 'RED' || status === 'CRITICAL')
        ? { message: status === 'CRITICAL'
              ? '⚠️ CRITICAL — NDMA PROTOCOLS ACTIVE. EVACUATE PLATFORM 4.'
              : '🚨 RED ALERT — HITL VERIFICATION REQUIRED. 15s TO AUTO-ESCALATE.' }
        : null,
      metrics: {
        ...state.metrics,
        riskLevel: riskMap[status] ?? state.metrics.riskLevel,
      },
    };
  }),

  setSignageMessage: (msg)   => set({ signageMessage: msg }),
  setPersonCount:    (count) => set((state) => ({
    personCount: count,
    metrics: {
      ...state.metrics,
      totalPersonnel: 14000 + count * 8,   // Scale for "stadium effect"
      flowRate: Math.max(0, 242 - count),  // More people = slower flow
    },
  })),
  setVariance:       (v)     => set({ variance: v }),
  setCompression:    (c)     => set({ compression: c }),

  setWsConnected: (val) => set({ wsConnected: val }),

  addLiveAlert: (alert) => set((state) => ({
    alerts: [alert, ...state.alerts].slice(0, 20), // Keep last 20
  })),

  // ── Actions: UI ────────────────────────────────────────────────────────────
  setActiveDrawer:  (drawer) => set({ activeDrawer: drawer }),
  setCriticalAlert: (alert)  => set({ criticalAlert: alert }),
  updateMetrics:    (m)      => set((state) => ({ metrics: { ...state.metrics, ...m } })),

  // Legacy — still used by MetricsGrid. Can remove after demo.
  triggerDataUpdate: () => {},
}));

export default useDashboardStore;
