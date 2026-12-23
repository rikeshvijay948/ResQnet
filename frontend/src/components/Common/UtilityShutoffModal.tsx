import { useState, useEffect } from "react";
import {
  FaTimes,
  FaWrench,
  FaFire,
  FaPlug,
  FaTint,
  FaExclamationTriangle,
  FaCheckCircle,
  FaCopy,
  FaCheck,
  FaRedo,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface ShutoffTask {
  id: string;
  utility: "gas" | "electric" | "water";
  label: string;
}

const SHUTOFF_TASKS: ShutoffTask[] = [
  { id: "gas-smell", utility: "gas", label: "Checked for rotten-egg mercaptan odor or hissing line before entering" },
  { id: "gas-valve", utility: "gas", label: "Turned main PNG/LPG regulator valve 90° perpendicular to pipe (CLOSED)" },
  { id: "elec-branch", utility: "electric", label: "Switched off individual heavy appliance/branch breakers first" },
  { id: "elec-main", utility: "electric", label: "Shut off Main Isolator Breaker while standing on dry rubber/wood mat" },
  { id: "water-main", utility: "water", label: "Closed main street/house potable water valve to block flood contamination" },
  { id: "water-heater", utility: "water", label: "Turned off water heater power/gas to preserve 150L clean tank reserve" },
];

export default function UtilityShutoffModal({ isOpen, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<"gas" | "electric" | "water">("gas");
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("resqnet_utility_shutoff_v1");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });
  const [residenceTag, setResidenceTag] = useState("Apt 3B / Sector 4");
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

  const toggleTask = (id: string) => {
    const updated = completedIds.includes(id)
      ? completedIds.filter((item) => item !== id)
      : [...completedIds, id];
    setCompletedIds(updated);
    localStorage.setItem("resqnet_utility_shutoff_v1", JSON.stringify(updated));
  };

  const resetChecklist = () => {
    setCompletedIds([]);
    localStorage.setItem("resqnet_utility_shutoff_v1", JSON.stringify([]));
  };

  const copyLockoutBrief = () => {
    const doneLabels = SHUTOFF_TASKS.filter((t) => completedIds.includes(t.id))
      .map((t) => `[✓] (${t.utility.toUpperCase()}) ${t.label}`)
      .join("\n");

    const text = `🔧 RESQNET EMERGENCY UTILITY ISOLATION RECORD
Premises: ${residenceTag}
Timestamp: ${new Date().toLocaleString()}
Completion: ${completedIds.length}/${SHUTOFF_TASKS.length} checks verified
--------------------------------------------------
ISOLATED UTILITIES:
${doneLabels || "No utilities marked isolated yet."}

⚠️ MANDATORY RESTART SAFETY RULE:
Once natural gas is shut off at the meter, ONLY the gas utility or licensed technician may turn it back on and purge pilot lines.
--------------------------------------------------
ResQNet Post-Disaster Utility Lockout Sentinel`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-slate-800 via-gray-800 to-zinc-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <FaWrench className="text-2xl text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Emergency Utility Shutoff Guide</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-200 border border-amber-300/30">
                  Lockout Safety
                </span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                Step-by-step gas valve, electrical breaker & water main isolation to stop secondary fires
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

        {/* UTILITY TABS */}
        <div className="flex border-b border-gray-100 bg-gray-50/80 px-6 pt-3 gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("gas")}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition ${
              activeTab === "gas"
                ? "border-orange-600 text-orange-700"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            <FaFire /> Gas / LPG Line
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("electric")}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition ${
              activeTab === "electric"
                ? "border-amber-600 text-amber-700"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            <FaPlug /> Main Electrical
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("water")}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition ${
              activeTab === "water"
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            <FaTint /> Potable Water Main
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* TAB GUIDANCE */}
          {activeTab === "gas" && (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-red-50 border border-red-300 text-xs text-red-900 flex items-start gap-2.5">
                <FaExclamationTriangle className="text-red-600 text-base shrink-0 mt-0.5" />
                <div>
                  <strong className="uppercase">Zero Spark Rule:</strong> If you smell gas or hear hissing, do NOT flip light switches, unplug appliances, or ignite lighters. Even tiny relay arcs can detonate trapped gas. Open exterior doors and evacuate immediately.
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-center">
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200">
                  <div className="mx-auto w-24 h-6 rounded-full bg-gray-300 flex items-center justify-center relative my-2">
                    <div className="w-14 h-2.5 rounded bg-red-600" />
                  </div>
                  <span className="font-bold text-gray-900 block">Valve Parallel = OPEN</span>
                  <span className="text-[11px] text-gray-500">Gas flowing normally</span>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300">
                  <div className="mx-auto w-24 h-6 rounded-full bg-gray-300 flex items-center justify-center relative my-2">
                    <div className="w-2.5 h-10 rounded bg-emerald-600" />
                  </div>
                  <span className="font-bold text-emerald-900 block">Valve 90° Cross = CLOSED</span>
                  <span className="text-[11px] text-emerald-700">Quarter-turn with non-sparking wrench</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "electric" && (
            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 flex items-start gap-2.5">
                <FaExclamationTriangle className="text-amber-600 text-base shrink-0 mt-0.5" />
                <div>
                  <strong>Standing Water Ban:</strong> NEVER step into a flooded basement or wet utility room to reach an electrical breaker panel. Call the utility company to disconnect at the street pole.
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-1.5">
                <h4 className="font-bold text-gray-900">Safe Breaker Shutdown Order:</h4>
                <ol className="list-decimal pl-4 space-y-1 text-gray-700">
                  <li>Wear rubber-soled shoes and stand on a dry wooden board or rubber mat.</li>
                  <li>Turn off all individual branch circuit breakers (HVAC, geyser, kitchen) FIRST to prevent arc flash under heavy load.</li>
                  <li>Pull the large top <strong>MAIN</strong> breaker switch to OFF last using one dry hand.</li>
                </ol>
              </div>
            </div>
          )}

          {activeTab === "water" && (
            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-950 space-y-1.5">
                <h4 className="font-bold">Why Isolate Potable Water Immediately After a Quake?</h4>
                <p>
                  Cracked municipal sewage lines and floodwaters siphon back into depressed building plumbing. Shutting your home valve traps clean drinking water inside your pipes and water heater tank (~120–150 Liters).
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-1">
                <span className="font-bold text-gray-900 block">Locating the Shutoff Valve:</span>
                <p className="text-gray-700">
                  Turn gate valves clockwise (righty-tighty) until snug, or rotate ball valves 90° perpendicular to the pipe. Remember to turn off power/gas to your water heater so the heating element does not dry-fire if you drain the tank for drinking water.
                </p>
              </div>
            </div>
          )}

          {/* INTERACTIVE PRE-EVACUATION VERIFICATION CHECKLIST */}
          <div className="space-y-2.5 pt-2 border-t border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                Pre-Evacuation Isolation Log ({completedIds.length}/{SHUTOFF_TASKS.length})
              </h3>
              <input
                type="text"
                value={residenceTag}
                onChange={(e) => setResidenceTag(e.target.value)}
                placeholder="Building / Apt ID"
                className="px-3 py-1 rounded-xl border border-gray-200 text-xs font-semibold"
              />
            </div>

            <div className="space-y-2">
              {SHUTOFF_TASKS.map((task) => {
                const isDone = completedIds.includes(task.id);
                return (
                  <div
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className={`p-3 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-3 text-xs ${
                      isDone
                        ? "bg-emerald-50/70 border-emerald-300"
                        : "bg-white border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => {}}
                        className="h-4 w-4 rounded text-emerald-600 cursor-pointer"
                      />
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                          task.utility === "gas"
                            ? "bg-red-100 text-red-800"
                            : task.utility === "electric"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {task.utility}
                      </span>
                      <span className="font-semibold text-gray-800">{task.label}</span>
                    </div>
                    {isDone && <FaCheckCircle className="text-emerald-600 shrink-0" />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyLockoutBrief}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-xs shadow-xs transition active:scale-95"
            >
              {copied ? <FaCheck /> : <FaCopy />}
              <span>{copied ? "Lockout Record Copied!" : "Copy Utility Lockout Brief"}</span>
            </button>
            <button
              type="button"
              onClick={resetChecklist}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-gray-600 text-xs font-semibold transition"
            >
              <FaRedo className="text-[10px]" /> Reset
            </button>
          </div>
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
