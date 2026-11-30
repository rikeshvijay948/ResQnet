import { useState, useEffect } from "react";
import {
  FaTimes,
  FaBuilding,
  FaExclamationTriangle,
  FaCheckCircle,
  FaBan,
  FaCopy,
  FaCheck,
  FaRedo,
  FaHardHat,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface HazardCheckItem {
  id: string;
  label: string;
  severity: "high" | "moderate" | "minor";
  category: "Structural" | "Foundation" | "Environmental" | "Falling Hazard";
}

const CHECKLIST: HazardCheckItem[] = [
  {
    id: "collapse_leaning",
    label: "Structure is visibly leaning, racked, or exhibits partial story collapse",
    severity: "high",
    category: "Structural",
  },
  {
    id: "column_shear",
    label: "Severe diagonal 'X' shear cracks or spalling in primary load-bearing columns/beams",
    severity: "high",
    category: "Structural",
  },
  {
    id: "foundation_fracture",
    label: "Massive ground fault rupture, slope landslide, or sheared foundation slab",
    severity: "high",
    category: "Foundation",
  },
  {
    id: "roof_failure",
    label: "Roof truss separation, sagging joists, or partial floor collapse",
    severity: "high",
    category: "Structural",
  },
  {
    id: "falling_hazards",
    label: "Unstable parapets, loose exterior masonry, damaged chimney, or hanging glass",
    severity: "moderate",
    category: "Falling Hazard",
  },
  {
    id: "environmental_hazards",
    label: "Suspected natural gas leak, exposed live electrical wiring, or sewage inundation",
    severity: "high",
    category: "Environmental",
  },
  {
    id: "cosmetic_cracks",
    label: "Hairline drywall/plaster cracks or superficial exterior finish flaking",
    severity: "minor",
    category: "Structural",
  },
];

export default function StructuralDamageTriageModal({ isOpen, onClose }: Props) {
  const [buildingAddress, setBuildingAddress] = useState<string>("Building 4, Sector 7, MG Road");
  const [buildingType, setBuildingType] = useState<string>("Reinforced Concrete (RC)");
  const [inspectorName, setInspectorName] = useState<string>("Field SAR Specialist");
  const [selectedHazards, setSelectedHazards] = useState<string[]>([]);
  const [inspectorNotes, setInspectorNotes] = useState<string>("");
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

  const toggleHazard = (id: string) => {
    setSelectedHazards((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Determine ATC-20 Placard
  const highCount = selectedHazards.filter(
    (id) => CHECKLIST.find((c) => c.id === id)?.severity === "high"
  ).length;

  const moderateCount = selectedHazards.filter(
    (id) => CHECKLIST.find((c) => c.id === id)?.severity === "moderate"
  ).length;

  const placard = (() => {
    if (highCount > 0) {
      return {
        tag: "UNSAFE (RED PLACARD)",
        colorClass: "bg-red-600 text-white",
        borderClass: "border-red-600",
        bgLight: "bg-red-50",
        badge: "DO NOT ENTER",
        icon: FaBan,
        directive:
          "EXTREME COLLAPSE HAZARD. Lawful entry strictly prohibited under disaster ordinance. Evacuate 50-meter perimeter immediately.",
      };
    }
    if (moderateCount > 0) {
      return {
        tag: "RESTRICTED USE (YELLOW PLACARD)",
        colorClass: "bg-amber-500 text-white",
        borderClass: "border-amber-500",
        bgLight: "bg-amber-50",
        badge: "RESTRICTED ACCESS ONLY",
        icon: FaExclamationTriangle,
        directive:
          "SIGNIFICANT DAMAGE DETECTED. Authorized entry permitted ONLY for brief emergency retrieval of critical items. Mandatory hard hat required. No overnight occupancy.",
      };
    }
    return {
      tag: "INSPECTED (GREEN PLACARD)",
      colorClass: "bg-emerald-600 text-white",
      borderClass: "border-emerald-600",
      bgLight: "bg-emerald-50",
      badge: "HABITABLE / OCCUPANCY PERMITTED",
      icon: FaCheckCircle,
      directive:
        "NO APPARENT STRUCTURAL HAZARD. Lawful occupancy and continuous inhabitancy permitted. Report any progressive aftershock settlement immediately.",
    };
  })();

  const resetAssessment = () => {
    setSelectedHazards([]);
    setInspectorNotes("");
  };

  const copyPlacardReport = () => {
    const text = `🏢 RESQNET ATC-20 BUILDING DAMAGE TRIAGE PLACARD
Assessment Timestamp: ${new Date().toLocaleString()}
--------------------------------------------------
PLACARD STATUS: ${placard.tag}
MANDATORY DIRECTIVE: ${placard.directive}

STRUCTURE INFORMATION:
- Address: ${buildingAddress}
- Construction Type: ${buildingType}
- Lead Inspector: ${inspectorName}

OBSERVED HAZARDS DETECTED (${selectedHazards.length}):
${
  selectedHazards.length > 0
    ? selectedHazards
        .map((h) => {
          const item = CHECKLIST.find((c) => c.id === h);
          return `- [${item?.severity.toUpperCase()}] ${item?.label}`;
        })
        .join("\n")
    : "None observed. Structure structurally intact."
}

INSPECTOR FIELD NOTES:
${inspectorNotes.trim() || "No additional caveats reported."}
--------------------------------------------------
Official ResQNet Civil Engineering & SAR Field Assessment`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-amber-600 via-orange-600 to-red-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <FaHardHat className="text-2xl text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Post-Disaster Structural Damage Triage</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  ATC-20 Protocol
                </span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                Rapid building safety inspection & Red/Yellow/Green placard determination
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
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* STRUCTURE METADATA */}
          <div className="p-4 rounded-2xl bg-gray-50/80 border border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-gray-500 font-semibold uppercase mb-1">
                Building Address / ID
              </label>
              <input
                type="text"
                value={buildingAddress}
                onChange={(e) => setBuildingAddress(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 font-semibold uppercase mb-1">
                Construction Type
              </label>
              <select
                value={buildingType}
                onChange={(e) => setBuildingType(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="Reinforced Concrete (RC)">Reinforced Concrete (RC)</option>
                <option value="Unreinforced Masonry (URM)">Unreinforced Masonry (URM)</option>
                <option value="Structural Steel Frame">Structural Steel Frame</option>
                <option value="Timber / Wood Frame">Timber / Wood Frame</option>
                <option value="Informal / Adobe Structure">Informal / Adobe Structure</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-gray-500 font-semibold uppercase mb-1">
                SAR Inspector Name
              </label>
              <input
                type="text"
                value={inspectorName}
                onChange={(e) => setInspectorName(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* DYNAMIC PLACARD BANNER */}
          <div className={`p-5 rounded-2xl border-2 ${placard.borderClass} ${placard.bgLight} transition-all shadow-sm`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-2xl ${placard.colorClass} shadow-md`}>
                  <placard.icon className="text-2xl" />
                </div>
                <div>
                  <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wider ${placard.colorClass}`}>
                    {placard.badge}
                  </span>
                  <h3 className="text-lg font-black text-gray-900 mt-1">{placard.tag}</h3>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAssessment}
                className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition font-medium"
              >
                <FaRedo className="text-[10px]" /> Reset
              </button>
            </div>

            <p className="text-xs text-gray-700 mt-3 font-medium leading-relaxed bg-white/80 p-3 rounded-xl border border-black/5">
              {placard.directive}
            </p>
          </div>

          {/* ATC-20 DAMAGE CHECKLIST */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider flex items-center gap-1.5">
              <FaBuilding className="text-amber-600" />
              Structural & Safety Evaluation Checklist
            </h3>

            <div className="space-y-2">
              {CHECKLIST.map((item) => {
                const isSelected = selectedHazards.includes(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleHazard(item.id)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-3 ${
                      isSelected
                        ? item.severity === "high"
                          ? "bg-red-50/80 border-red-300 shadow-2xs"
                          : "bg-amber-50/80 border-amber-300 shadow-2xs"
                        : "bg-white border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}} // handled by parent onClick
                        className="mt-0.5 h-4 w-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-gray-900">{item.label}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                              item.severity === "high"
                                ? "bg-red-100 text-red-800"
                                : item.severity === "moderate"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {item.category} • {item.severity}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* INSPECTOR NOTES */}
          <div>
            <label className="block text-xs text-gray-600 font-semibold uppercase mb-1">
              Field Inspector Observations / Barricade Notes
            </label>
            <textarea
              rows={2}
              value={inspectorNotes}
              onChange={(e) => setInspectorNotes(e.target.value)}
              placeholder="e.g. Western facade unbraced. Cordone placed across sidewalk. Gas shutoff valve isolated..."
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <button
            type="button"
            onClick={copyPlacardReport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition active:scale-95"
          >
            {copied ? <FaCheck className="text-white" /> : <FaCopy />}
            <span>{copied ? "Placard Copied!" : "Copy Inspection Placard"}</span>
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
