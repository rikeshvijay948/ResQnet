import { useState, useEffect } from "react";
import {
  FaTimes,
  FaHelicopter,
  FaCheckCircle,
  FaExclamationTriangle,
  FaCrosshairs,
  FaCopy,
  FaCheck,
  FaWind,
  FaRedo,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface LzCheckItem {
  id: string;
  label: string;
  critical: boolean;
}

const HLZ_CHECKS: LzCheckItem[] = [
  {
    id: "size_clear",
    label: "Minimum 30m x 30m (100ft) flat obstacle-free touchdown zone verified",
    critical: true,
  },
  {
    id: "overhead_wires",
    label: "Approach & departure glide paths free of high-voltage wires, towers, or cranes",
    critical: true,
  },
  {
    id: "surface_slope",
    label: "Ground slope < 7 degrees with firm surface (no deep water, sinkholes, or loose scree)",
    critical: true,
  },
  {
    id: "fod_cleared",
    label: "All loose debris / FOD (tarps, tents, plastic sheets, trash) secured within 50m",
    critical: false,
  },
  {
    id: "wind_marked",
    label: "Surface wind direction marked cleanly for pilot into-wind approach",
    critical: false,
  },
  {
    id: "crowd_cordon",
    label: "Civilians & ground vehicles cordoned outside 45m rotor danger perimeter",
    critical: true,
  },
];

export default function MedevacLzModal({ isOpen, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<"hlz" | "nineline">("hlz");
  const [checkedItems, setCheckedItems] = useState<string[]>(["crowd_cordon"]);

  // 9-Line state
  const [line1Gps, setLine1Gps] = useState("19.0760 N, 72.8777 E (Sector 4 Pad)");
  const [line2Callsign, setLine2Callsign] = useState("121.500 MHz / RESQ-GROUND-1");
  const [urgentCount, setUrgentCount] = useState(1);
  const [priorityCount, setPriorityCount] = useState(0);
  const [routineCount, setRoutineCount] = useState(0);
  const [line4Equip, setLine4Equip] = useState("A - None Required");
  const [litterCount, setLitterCount] = useState(1);
  const [ambulatoryCount, setAmbulatoryCount] = useState(0);
  const [line6Security, setLine6Security] = useState("N - Clear / No Hazards on Pad");
  const [line7Marking, setLine7Marking] = useState("C - Colored Signal Panel / Strobe");
  const [line8Status, setLine8Status] = useState("Civilian Disaster Casualties");
  const [line9Terrain, setLine9Terrain] = useState("Flat Concrete Hardstand / Approach North");

  const [locating, setLocating] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const toggleCheck = (id: string) => {
    setCheckedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const criticalItems = HLZ_CHECKS.filter((c) => c.critical);
  const criticalPassed = criticalItems.every((c) => checkedItems.includes(c.id));
  const allPassed = HLZ_CHECKS.every((c) => checkedItems.includes(c.id));

  const hlzStatus = allPassed
    ? {
        badge: "HLZ GREEN — CLEARED FOR SKIDS DOWN",
        bg: "bg-emerald-50 border-emerald-400",
        pill: "bg-emerald-600 text-white",
        desc: "All critical obstacle, wire, surface, and FOD rotor-wash checks verified.",
      }
    : criticalPassed
    ? {
        badge: "HLZ AMBER — CAUTION ON FINAL",
        bg: "bg-amber-50 border-amber-400",
        pill: "bg-amber-500 text-white",
        desc: "Critical structural checks passed; complete remaining FOD/wind markers before approach.",
      }
    : {
        badge: "HLZ RED — DO NOT LAND (HOIST ONLY)",
        bg: "bg-red-50 border-red-400",
        pill: "bg-red-600 text-white",
        desc: "Unverified critical wire/slope/perimeter hazards. Advise pilot for hover-hoist extraction.",
      };

  const acquireGpsFix = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLine1Gps(
          `${pos.coords.latitude.toFixed(5)} N, ${pos.coords.longitude.toFixed(5)} E (±${Math.round(
            pos.coords.accuracy
          )}m)`
        );
        setLocating(false);
      },
      () => {
        setLocating(false);
      }
    );
  };

  const resetAll = () => {
    setCheckedItems([]);
    setUrgentCount(1);
    setPriorityCount(0);
    setRoutineCount(0);
    setLitterCount(1);
    setAmbulatoryCount(0);
  };

  const copyNineLine = () => {
    const transmission = `🚁 RESQNET 9-LINE AIR MEDEVAC & HLZ BRIEF
HLZ READINESS: ${hlzStatus.badge}
Timestamp: ${new Date().toLocaleString()}
--------------------------------------------------
LINE 1 (LZ Coordinates): ${line1Gps}
LINE 2 (Freq / Callsign): ${line2Callsign}
LINE 3 (Precedence): Urgent(A): ${urgentCount} | Priority(B): ${priorityCount} | Routine(C): ${routineCount}
LINE 4 (Special Gear): ${line4Equip}
LINE 5 (Mobility): Litter(L): ${litterCount} | Ambulatory(A): ${ambulatoryCount}
LINE 6 (LZ Security/Hazards): ${line6Security}
LINE 7 (HLZ Marking): ${line7Marking}
LINE 8 (Patient Category): ${line8Status}
LINE 9 (Terrain / Wind): ${line9Terrain}
--------------------------------------------------
ResQNet Air Rescue & Field Medevac Coordinator`;

    navigator.clipboard.writeText(transmission);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-sky-700 via-blue-800 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <FaHelicopter className="text-2xl text-sky-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Medevac HLZ & 9-Line Dispatch</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  Air Extraction
                </span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                Helicopter landing zone safety clearance audit & standardized 9-Line air ambulance request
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

        {/* TABS */}
        <div className="flex border-b border-gray-100 bg-gray-50/80 px-6 pt-3 gap-4">
          <button
            type="button"
            onClick={() => setActiveTab("hlz")}
            className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 ${
              activeTab === "hlz"
                ? "border-sky-700 text-sky-800"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            🛬 HLZ Safety & Rotor Audit ({checkedItems.length}/{HLZ_CHECKS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("nineline")}
            className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 ${
              activeTab === "nineline"
                ? "border-sky-700 text-sky-800"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            📋 9-Line Medevac Builder
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* READINESS BANNER */}
          <div className={`p-4 rounded-2xl border-2 ${hlzStatus.bg} flex items-center justify-between gap-3`}>
            <div>
              <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${hlzStatus.pill}`}>
                {hlzStatus.badge}
              </span>
              <p className="text-xs text-gray-700 mt-1.5 font-medium">{hlzStatus.desc}</p>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 font-semibold shrink-0"
            >
              <FaRedo className="text-[10px]" /> Reset
            </button>
          </div>

          {activeTab === "hlz" && (
            <div className="space-y-2.5">
              {HLZ_CHECKS.map((item) => {
                const isDone = checkedItems.includes(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleCheck(item.id)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-3 ${
                      isDone
                        ? "bg-emerald-50/70 border-emerald-300"
                        : "bg-white border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => {}}
                        className="mt-0.5 h-4 w-4 rounded text-sky-600 focus:ring-sky-500 cursor-pointer"
                      />
                      <div>
                        <span className="text-xs font-bold text-gray-900">{item.label}</span>
                        {item.critical && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[9px] font-black uppercase">
                            Critical
                          </span>
                        )}
                      </div>
                    </div>
                    {isDone ? (
                      <FaCheckCircle className="text-emerald-600 shrink-0" />
                    ) : (
                      <FaExclamationTriangle className="text-amber-400 shrink-0" />
                    )}
                  </div>
                );
              })}

              <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-sky-900 flex items-center gap-2.5 mt-3">
                <FaWind className="text-sky-600 text-base shrink-0" />
                <span>
                  Stand with your <span className="font-bold">back to the wind</span> and arms stretched forward to guide approaching helicopter into the wind.
                </span>
              </div>
            </div>
          )}

          {activeTab === "nineline" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                  Line 1 — Extraction Grid / GPS Coordinates
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={line1Gps}
                    onChange={(e) => setLine1Gps(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-gray-200 font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <button
                    type="button"
                    onClick={acquireGpsFix}
                    disabled={locating}
                    className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold flex items-center gap-1.5 transition"
                  >
                    <FaCrosshairs className={locating ? "animate-spin" : ""} />
                    <span>{locating ? "Fixing..." : "GPS Fix"}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                  Line 2 — Radio Freq & Ground Callsign
                </label>
                <input
                  type="text"
                  value={line2Callsign}
                  onChange={(e) => setLine2Callsign(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                  Line 4 — Special Extraction Equipment
                </label>
                <select
                  value={line4Equip}
                  onChange={(e) => setLine4Equip(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <option value="A - None Required">A - None Required</option>
                  <option value="B - Hoist / Winch Mandatory">B - Hoist / Winch Mandatory</option>
                  <option value="C - Extrication Rig / Basket">C - Extrication Rig / Basket</option>
                  <option value="D - ALS Ventilator / Oxygen">D - ALS Ventilator / Oxygen</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                <span className="block font-bold text-gray-600 uppercase text-[10px] mb-2">
                  Line 3 — Patient Precedence Count
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-red-700 font-bold mb-0.5">Urgent (A)</label>
                    <input
                      type="number"
                      min="0"
                      value={urgentCount}
                      onChange={(e) => setUrgentCount(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-2 py-1 rounded-lg border border-gray-200 text-center font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-amber-700 font-bold mb-0.5">Priority (B)</label>
                    <input
                      type="number"
                      min="0"
                      value={priorityCount}
                      onChange={(e) => setPriorityCount(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-2 py-1 rounded-lg border border-gray-200 text-center font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-emerald-700 font-bold mb-0.5">Routine (C)</label>
                    <input
                      type="number"
                      min="0"
                      value={routineCount}
                      onChange={(e) => setRoutineCount(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-2 py-1 rounded-lg border border-gray-200 text-center font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                <span className="block font-bold text-gray-600 uppercase text-[10px] mb-2">
                  Line 5 — Patient Mobility Type
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-gray-700 font-bold mb-0.5">Litter (Stretcher)</label>
                    <input
                      type="number"
                      min="0"
                      value={litterCount}
                      onChange={(e) => setLitterCount(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-2 py-1 rounded-lg border border-gray-200 text-center font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-700 font-bold mb-0.5">Ambulatory (Walking)</label>
                    <input
                      type="number"
                      min="0"
                      value={ambulatoryCount}
                      onChange={(e) => setAmbulatoryCount(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full px-2 py-1 rounded-lg border border-gray-200 text-center font-bold"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                  Line 6 — LZ Obstacles / Security
                </label>
                <input
                  type="text"
                  value={line6Security}
                  onChange={(e) => setLine6Security(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                  Line 7 — HLZ Marking Signal
                </label>
                <input
                  type="text"
                  value={line7Marking}
                  onChange={(e) => setLine7Marking(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                  Line 8 — Patient Status
                </label>
                <input
                  type="text"
                  value={line8Status}
                  onChange={(e) => setLine8Status(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                  Line 9 — Terrain & Wind Heading
                </label>
                <input
                  type="text"
                  value={line9Terrain}
                  onChange={(e) => setLine9Terrain(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <button
            type="button"
            onClick={copyNineLine}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs shadow-xs transition active:scale-95"
          >
            {copied ? <FaCheck className="text-white" /> : <FaCopy />}
            <span>{copied ? "9-Line Medevac Copied!" : "Copy 9-Line Air Medevac Brief"}</span>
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
