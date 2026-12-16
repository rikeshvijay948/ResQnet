import { useState, useEffect, useMemo } from "react";
import {
  FaTimes,
  FaWater,
  FaCarCrash,
  FaExclamationTriangle,
  FaCheckCircle,
  FaBan,
  FaCopy,
  FaCheck,
  FaBolt,
  FaInfoCircle,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

type CrossingMode = "adult" | "child" | "sedan" | "suv" | "rescue_truck";
type FlowSpeed = "still" | "slow" | "moderate" | "rapid";

const MODE_LABELS: Record<CrossingMode, { label: string; criticalCm: number; cautionCm: number }> = {
  child: { label: "Child / Elderly on Foot", criticalCm: 10, cautionCm: 5 },
  adult: { label: "Adult on Foot", criticalCm: 25, cautionCm: 15 },
  sedan: { label: "Compact Car / Sedan", criticalCm: 30, cautionCm: 15 },
  suv: { label: "SUV / Pickup 4x4", criticalCm: 55, cautionCm: 30 },
  rescue_truck: { label: "High-Clearance SAR Truck", criticalCm: 95, cautionCm: 60 },
};

const FLOW_MULTIPLIERS: Record<FlowSpeed, { label: string; factor: number; note: string }> = {
  still: { label: "Standing / Still (0 m/s)", factor: 1.0, note: "Hydrostatic stall & contamination risk" },
  slow: { label: "Slow Creep (< 0.5 m/s)", factor: 1.25, note: "Mild lateral push" },
  moderate: { label: "Moderate Current (0.5–1.5 m/s)", factor: 1.75, note: "High knockdown & tire uplift force" },
  rapid: { label: "Flash Flood Torrent (> 1.5 m/s)", factor: 2.5, note: "Extreme debris & lethal sweep energy" },
};

export default function FloodRiskEstimatorModal({ isOpen, onClose }: Props) {
  const [depthCm, setDepthCm] = useState<number>(30);
  const [flowSpeed, setFlowSpeed] = useState<FlowSpeed>("moderate");
  const [mode, setMode] = useState<CrossingMode>("sedan");
  const [powerLinesNearby, setPowerLinesNearby] = useState<boolean>(false);
  const [openDrains, setOpenDrains] = useState<boolean>(true);
  const [zeroVisibility, setZeroVisibility] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const assessment = useMemo(() => {
    const profile = MODE_LABELS[mode];
    const flow = FLOW_MULTIPLIERS[flowSpeed];
    const effectiveDepthCm = Math.round(depthCm * flow.factor);

    if (powerLinesNearby) {
      return {
        tier: "LETHAL ELECTROCUTION ZONE — DO NOT ENTER",
        badgeBg: "bg-red-700 text-white",
        cardBg: "bg-red-50 border-red-400",
        icon: FaBolt,
        directive:
          "Live energized power lines or submerged transformers turn standing water into a silent fatal electrocution hazard. Stay back >= 15 meters and notify utility grid emergency.",
        effectiveDepthCm,
      };
    }

    if (effectiveDepthCm >= profile.criticalCm || flowSpeed === "rapid") {
      return {
        tier: "TURN AROUND, DON'T DROWN — LETHAL RISK",
        badgeBg: "bg-red-600 text-white",
        cardBg: "bg-red-50 border-red-400",
        icon: FaBan,
        directive: `At ${depthCm} cm (${Math.round(depthCm / 2.54)} in) under ${flow.label}, buoyancy & hydrodynamic drag exceed safe limits for ${profile.label}. Reroute to high ground immediately.`,
        effectiveDepthCm,
      };
    }

    if (effectiveDepthCm >= profile.cautionCm || openDrains || zeroVisibility) {
      return {
        tier: "HIGH CAUTION — STALL / SUBMERGED HAZARD",
        badgeBg: "bg-amber-500 text-white",
        cardBg: "bg-amber-50 border-amber-400",
        icon: FaExclamationTriangle,
        directive:
          "Engine hydro-lock, hidden open storm manholes, or pavement washouts likely. Do not enter unprobed murky water without safety tether or spotter.",
        effectiveDepthCm,
      };
    }

    return {
      tier: "PASSABLE WITH VIGILANCE",
      badgeBg: "bg-emerald-600 text-white",
      cardBg: "bg-emerald-50 border-emerald-400",
      icon: FaCheckCircle,
      directive:
        "Shallow standing water below critical stall/knockdown threshold. Proceed slowly avoiding wakes and monitor upstream rain runoff.",
      effectiveDepthCm,
    };
  }, [depthCm, flowSpeed, mode, powerLinesNearby, openDrains, zeroVisibility]);

  const copyFloodAdvisory = () => {
    const profile = MODE_LABELS[mode];
    const flow = FLOW_MULTIPLIERS[flowSpeed];
    const text = `🌊 RESQNET FLOODWATER HAZARD ADVISORY
Timestamp: ${new Date().toLocaleString()}
--------------------------------------------------
VERDICT: ${assessment.tier}
MEASURED DEPTH: ${depthCm} cm (${(depthCm / 2.54).toFixed(1)} in / ${(depthCm / 30.48).toFixed(1)} ft)
CURRENT VELOCITY: ${flow.label}
CROSSING PROFILE: ${profile.label}
EFFECTIVE FORCE INDEX: ${assessment.effectiveDepthCm} eq-cm
SECONDARY HAZARDS: ${[
      powerLinesNearby ? "⚡ Live Power Lines Nearby" : "",
      openDrains ? "🕳️ Open Manholes / Underpass" : "",
      zeroVisibility ? "🌫️ Zero Visibility / Night" : "",
    ]
      .filter(Boolean)
      .join(" | ") || "None flagged"}

RECOMMENDATION:
${assessment.directive}
--------------------------------------------------
ResQNet Hydrological Safety Sentinel (Turn Around Don't Drown)`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  const StatusIcon = assessment.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-cyan-700 via-blue-700 to-indigo-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <FaWater className="text-2xl text-cyan-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Floodwater Depth & Vehicle Risk</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  Hydro Sentinel
                </span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                Estimate pedestrian sweep risk, sedan buoyancy float thresholds & electrocution zones
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition"
            title="Close modal (Esc)"
          >
            <FaTimes className="text-lg" />
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* VERDICT BANNER */}
          <div className={`p-4 rounded-2xl border-2 ${assessment.cardBg} flex items-start gap-3`}>
            <div className={`p-2.5 rounded-xl ${assessment.badgeBg} shrink-0`}>
              <StatusIcon className="text-xl" />
            </div>
            <div>
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${assessment.badgeBg}`}>
                {assessment.tier}
              </span>
              <p className="text-xs text-gray-800 font-medium mt-2 leading-relaxed">
                {assessment.directive}
              </p>
            </div>
          </div>

          {/* DEPTH SLIDER & QUICK PRESETS */}
          <div className="p-4 rounded-2xl bg-cyan-50/70 border border-cyan-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-950 uppercase tracking-wider">
                Estimated Floodwater Depth
              </span>
              <span className="font-mono text-sm font-black text-blue-800">
                {depthCm} cm ({Math.round(depthCm / 2.54)} in)
              </span>
            </div>

            <input
              type="range"
              min="5"
              max="150"
              step="5"
              value={depthCm}
              onChange={(e) => setDepthCm(parseInt(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />

            <div className="flex flex-wrap gap-1.5">
              {[
                { cm: 15, label: "15cm (6in • Adult Knockdown)" },
                { cm: 30, label: "30cm (12in • Sedan Floats)" },
                { cm: 60, label: "60cm (24in • SUV Swept)" },
                { cm: 100, label: "100cm (Chest Deep)" },
              ].map((p) => (
                <button
                  key={p.cm}
                  type="button"
                  onClick={() => setDepthCm(p.cm)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                    depthCm === p.cm
                      ? "bg-blue-700 text-white border-blue-700"
                      : "bg-white text-gray-700 border-cyan-200 hover:bg-cyan-100/50"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* MODE & FLOW SELECTORS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-600 uppercase text-[10px]">
                Crossing Subject / Vehicle
              </label>
              <div className="space-y-1.5">
                {(Object.keys(MODE_LABELS) as CrossingMode[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setMode(k)}
                    className={`w-full px-3 py-2 rounded-xl border text-left font-bold flex items-center justify-between transition ${
                      mode === k
                        ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                        : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <span>{MODE_LABELS[k].label}</span>
                    <span className="text-[10px] opacity-80">Max ~{MODE_LABELS[k].criticalCm}cm</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="block font-bold text-gray-600 uppercase text-[10px]">
                  Water Flow Current Velocity
                </label>
                {(Object.keys(FLOW_MULTIPLIERS) as FlowSpeed[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFlowSpeed(f)}
                    className={`w-full px-3 py-2 rounded-xl border text-left transition ${
                      flowSpeed === f
                        ? "bg-cyan-700 text-white border-cyan-700 shadow-xs"
                        : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <span className="block font-bold">{FLOW_MULTIPLIERS[f].label}</span>
                    <span className="text-[10px] opacity-80">{FLOW_MULTIPLIERS[f].note}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SECONDARY HAZARD TOGGLES */}
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2 text-xs">
            <span className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
              Local Environmental Multipliers
            </span>
            <label className="flex items-center gap-2.5 cursor-pointer font-semibold text-gray-800">
              <input
                type="checkbox"
                checked={powerLinesNearby}
                onChange={(e) => setPowerLinesNearby(e.target.checked)}
                className="rounded text-red-600"
              />
              <span>⚡ Downed power lines, street-light poles, or submerged transformers visible</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer font-semibold text-gray-800">
              <input
                type="checkbox"
                checked={openDrains}
                onChange={(e) => setOpenDrains(e.target.checked)}
                className="rounded text-amber-600"
              />
              <span>🕳️ Unmarked storm drains / open manholes along street</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer font-semibold text-gray-800">
              <input
                type="checkbox"
                checked={zeroVisibility}
                onChange={(e) => setZeroVisibility(e.target.checked)}
                className="rounded text-blue-600"
              />
              <span>🌫️ Nighttime or opaque muddy runoff hiding road washouts</span>
            </label>
          </div>

          {/* BENCHMARK REMINDER */}
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-[11px] text-blue-900 flex items-center gap-2">
            <FaCarCrash className="text-blue-700 text-sm shrink-0" />
            <span>
              <strong>NWS Rule:</strong> Over half of all flood fatalities occur inside vehicles driven into flooded underpasses.
            </span>
          </div>
          <div className="p-3 rounded-xl bg-gray-100 text-[11px] text-gray-600 flex items-center gap-2">
            <FaInfoCircle className="text-gray-500 shrink-0" />
            <span>
              Never drive around barricades; wait for civil engineers to inspect bridge abutments after floodwaters recede.
            </span>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <button
            type="button"
            onClick={copyFloodAdvisory}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-xs transition active:scale-95"
          >
            {copied ? <FaCheck /> : <FaCopy />}
            <span>{copied ? "Advisory Copied!" : "Copy Crossing Hazard Advisory"}</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium text-xs transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
