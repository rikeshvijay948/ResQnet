import { useState, useEffect } from "react";
import {
  FaTimes,
  FaDraftingCompass,
  FaCheckSquare,
  FaExclamationTriangle,
  FaCopy,
  FaCheck,
  FaPlus,
  FaTrash,
  FaInfoCircle,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface SectorMarkingRecord {
  id: string;
  structureId: string;
  teamId: string;
  statusCode: "GO" | "NO-GO" | "ASSIST" | "COMPLETE";
  liveVictims: number;
  deceasedVictims: number;
  hazards: string;
  timestamp: string;
}

export default function InsaragMarkingModal({ isOpen, onClose }: Props) {
  const [structureId, setStructureId] = useState("Sector 4 / Apt Block C");
  const [teamId, setTeamId] = useState("NDRF-USAR-04");
  const [statusCode, setStatusCode] = useState<"GO" | "NO-GO" | "ASSIST" | "COMPLETE">("GO");
  const [hazards, setHazards] = useState("Gas shut off • Loose facade");
  const [liveCount, setLiveCount] = useState(2);
  const [deceasedCount, setDeceasedCount] = useState(0);
  const [voidNote, setVoidNote] = useState("Void 2B stairwell • K9 alert");

  const [records, setRecords] = useState<SectorMarkingRecord[]>(() => {
    const saved = localStorage.getItem("resqnet_insarag_sectors_v1");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [
      {
        id: "ins-1",
        structureId: "Sector 2 / Market Annex",
        teamId: "SAR-BRAVO",
        statusCode: "COMPLETE",
        liveVictims: 3,
        deceasedVictims: 0,
        hazards: "Isolated power",
        timestamp: "10:15 IST",
      },
    ];
  });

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

  const saveMarkingToLog = () => {
    if (!structureId.trim()) return;
    const entry: SectorMarkingRecord = {
      id: "ins-" + Date.now(),
      structureId: structureId.trim(),
      teamId: teamId.trim() || "USAR-1",
      statusCode,
      liveVictims: liveCount,
      deceasedVictims: deceasedCount,
      hazards: hazards.trim() || "None flagged",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    const updated = [entry, ...records];
    setRecords(updated);
    localStorage.setItem("resqnet_insarag_sectors_v1", JSON.stringify(updated));
  };

  const removeRecord = (id: string) => {
    const updated = records.filter((r) => r.id !== id);
    setRecords(updated);
    localStorage.setItem("resqnet_insarag_sectors_v1", JSON.stringify(updated));
  };

  const copyInsaragDossier = () => {
    const logLines = records
      .map(
        (r, i) =>
          `${i + 1}. [${r.statusCode}] ${r.structureId} (${r.teamId} @ ${r.timestamp}) — Live: ${r.liveVictims}, Deceased: ${r.deceasedVictims} | Hazards: ${r.hazards}`
      )
      .join("\n");

    const text = `🟠 RESQNET UN INSARAG COLLAPSE MARKING BRIEF
Generated: ${new Date().toLocaleString()}
--------------------------------------------------
ACTIVE STENCIL MARKING:
- Structure / Void: ${structureId}
- Team ID: ${teamId}
- Operational Code: ${statusCode}
- Hazards (Left Quad): ${hazards}
- Live Victims / K9 Alert (Right Quad): L-${liveCount} (${voidNote})
- Deceased (Bottom Quad): D-${deceasedCount}

SECTOR SEARCH HANDOVER LOG (${records.length} structures):
${logLines || "No sectors logged yet."}
--------------------------------------------------
UN INSARAG USAR Field Marking Standard`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-orange-600 via-amber-600 to-red-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <FaDraftingCompass className="text-2xl text-orange-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">INSARAG Structural Collapse Marking</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  UN USAR
                </span>
              </div>
              <p className="text-xs text-white/85 mt-0.5">
                Standardized rubble search spray-stencil builder, K9 void alert & sector clearance log
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/75 hover:text-white hover:bg-white/10 rounded-full transition"
            title="Close modal (Esc)"
          >
            <FaTimes className="text-lg" />
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200 text-xs text-orange-950 flex items-start gap-2.5">
            <FaInfoCircle className="text-orange-600 text-base shrink-0 mt-0.5" />
            <p>
              High-visibility orange markings on collapsed entrances prevent duplicate void breaches across incoming USAR shifts and alert rescue crews to K9/acoustic life signs or utility hazards.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {/* LIVE INSARAG STENCIL PREVIEW */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-700 flex flex-col items-center justify-center text-orange-400 font-mono">
              <span className="text-[10px] uppercase tracking-widest text-slate-400 mb-2">
                Wall Entrance Stencil Preview
              </span>
              <div
                className={`relative w-56 h-56 border-4 border-orange-500 p-3 flex flex-col justify-between transition-all ${
                  statusCode === "COMPLETE" ? "ring-4 ring-orange-400/50 rounded-full" : "rounded-lg"
                }`}
              >
                {/* Top Quadrant: Team & Status */}
                <div className="text-center border-b-2 border-orange-500/70 pb-1.5">
                  <div className="text-xs font-black tracking-wide text-orange-300">{teamId}</div>
                  <div className="text-[11px] font-bold">
                    {statusCode === "NO-GO"
                      ? "⊘ NO-GO"
                      : statusCode === "ASSIST"
                      ? "⚠ ASSIST REQ"
                      : statusCode === "COMPLETE"
                      ? "⊗ SEARCH DONE"
                      : "GO — ENTER"}
                  </div>
                </div>

                {/* Middle Row: Left (Hazards) & Right (Live Victims) */}
                <div className="flex items-center justify-between gap-2 my-2">
                  <div className="w-1/2 pr-2 border-r-2 border-orange-500/70 text-[10px] leading-tight">
                    <span className="block text-orange-500 font-bold uppercase">HAZ:</span>
                    <span className="text-orange-200 break-words">{hazards || "None"}</span>
                  </div>
                  <div className="w-1/2 pl-2 text-right text-[10px] leading-tight">
                    <span className="block text-orange-500 font-bold uppercase">LIVE:</span>
                    <span className="text-base font-black text-orange-300">L-{liveCount}</span>
                    <span className="block text-[9px] text-orange-200 truncate">{voidNote}</span>
                  </div>
                </div>

                {/* Bottom Quadrant: Deceased */}
                <div className="text-center border-t-2 border-orange-500/70 pt-1.5 text-xs font-bold">
                  D-{deceasedCount} • {structureId.slice(0, 18)}
                </div>
              </div>
              <span className="text-[10px] text-slate-400 mt-2">
                {statusCode === "COMPLETE" ? "Circle denotes 100% cleared void" : "Single Box = Search Active"}
              </span>
            </div>

            {/* INPUT CONTROLS */}
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                    Structure / Grid
                  </label>
                  <input
                    type="text"
                    value={structureId}
                    onChange={(e) => setStructureId(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                    Team Callsign
                  </label>
                  <input
                    type="text"
                    value={teamId}
                    onChange={(e) => setTeamId(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                  Triage / Entry Status
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(["GO", "NO-GO", "ASSIST", "COMPLETE"] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setStatusCode(code)}
                      className={`py-1.5 rounded-lg text-[11px] font-bold border transition ${
                        statusCode === code
                          ? "bg-orange-600 text-white border-orange-600"
                          : "bg-white text-gray-700 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                  Identified Hazards (Left Quad)
                </label>
                <input
                  type="text"
                  value={hazards}
                  onChange={(e) => setHazards(e.target.value)}
                  placeholder="e.g. Gas odor, pancake slab, live 11kV line"
                  className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-emerald-700 uppercase text-[10px] mb-1">
                    Live / Void Signals
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={liveCount}
                    onChange={(e) => setLiveCount(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-center font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                    Deceased Confirmed
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={deceasedCount}
                    onChange={(e) => setDeceasedCount(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-center font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                  K9 / Sonar Void Location Note
                </label>
                <input
                  type="text"
                  value={voidNote}
                  onChange={(e) => setVoidNote(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white"
                />
              </div>

              <button
                type="button"
                onClick={saveMarkingToLog}
                className="w-full py-2 rounded-xl bg-gray-900 hover:bg-black text-white font-bold flex items-center justify-center gap-1.5 transition"
              >
                <FaPlus className="text-[10px]" /> Log Marked Building to Sector Roster
              </button>
            </div>
          </div>

          {/* LOGGED STRUCTURES */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wider flex items-center gap-1.5">
              <FaCheckSquare className="text-orange-600" />
              Logged Sector Markings ({records.length})
            </h3>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {records.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3 rounded-xl border border-gray-200 bg-gray-50/70 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black ${
                          rec.statusCode === "NO-GO"
                            ? "bg-red-600 text-white"
                            : rec.statusCode === "COMPLETE"
                            ? "bg-emerald-600 text-white"
                            : rec.statusCode === "ASSIST"
                            ? "bg-amber-500 text-white"
                            : "bg-orange-600 text-white"
                        }`}
                      >
                        {rec.statusCode}
                      </span>
                      <span className="font-bold text-gray-900">{rec.structureId}</span>
                      <span className="font-mono text-[10px] text-gray-500">
                        {rec.teamId} • {rec.timestamp}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-600 mt-0.5 flex items-center gap-1.5">
                      <FaExclamationTriangle className="text-amber-500 text-[10px]" />
                      <span>Hazards: {rec.hazards} • Live: {rec.liveVictims}, Deceased: {rec.deceasedVictims}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRecord(rec.id)}
                    className="text-gray-400 hover:text-red-600 p-1 transition"
                    title="Delete record"
                  >
                    <FaTrash className="text-[11px]" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <button
            type="button"
            onClick={copyInsaragDossier}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-xs transition active:scale-95"
          >
            {copied ? <FaCheck /> : <FaCopy />}
            <span>{copied ? "Handover Copied!" : "Copy INSARAG Sector Brief"}</span>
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
