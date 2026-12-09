import { useState, useEffect, useMemo } from "react";
import {
  FaTimes,
  FaBiohazard,
  FaSearch,
  FaExclamationTriangle,
  FaWind,
  FaFire,
  FaCopy,
  FaCheck,
  FaShieldAlt,
  FaBan,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface HazmatMaterial {
  unNumber: string;
  name: string;
  hazardClass: string;
  ergGuide: string;
  placardBg: string;
  placardText: string;
  waterReactive: boolean;
  smallIsolationM: number;
  smallDayKm: number;
  smallNightKm: number;
  largeIsolationM: number;
  largeDayKm: number;
  largeNightKm: number;
  ppeRequired: string;
  immediateAction: string;
}

const HAZMAT_CATALOG: HazmatMaterial[] = [
  {
    unNumber: "UN1075",
    name: "Liquefied Petroleum Gas (LPG / Propane)",
    hazardClass: "Class 2.1 - Flammable Gas",
    ergGuide: "Guide 115",
    placardBg: "bg-red-600",
    placardText: "text-white",
    waterReactive: false,
    smallIsolationM: 100,
    smallDayKm: 0.2,
    smallNightKm: 0.3,
    largeIsolationM: 800,
    largeDayKm: 1.6,
    largeNightKm: 1.6,
    ppeRequired: "Positive-pressure SCBA & thermal flash-protection turnout gear",
    immediateAction: "BLEVE explosion risk if tank impinged by flame. Cool tanks from maximum hose distance with unmanned monitors.",
  },
  {
    unNumber: "UN1017",
    name: "Chlorine (Liquefied Toxic Gas)",
    hazardClass: "Class 2.3 - Toxic Gas / Oxidizer",
    ergGuide: "Guide 124",
    placardBg: "bg-gray-100 border-2 border-black",
    placardText: "text-gray-900",
    waterReactive: false,
    smallIsolationM: 60,
    smallDayKm: 0.4,
    smallNightKm: 1.5,
    largeIsolationM: 500,
    largeDayKm: 3.1,
    largeNightKm: 6.8,
    ppeRequired: "Level A Vapor-Tight Encapsulated Chemical Suit + SCBA",
    immediateAction: "Heavier than air; gas hugs low ground and basements. NEVER apply water directly to leaking chlorine cylinder.",
  },
  {
    unNumber: "UN1005",
    name: "Anhydrous Ammonia",
    hazardClass: "Class 2.3 / 2.2 - Toxic & Corrosive Gas",
    ergGuide: "Guide 125",
    placardBg: "bg-emerald-600",
    placardText: "text-white",
    waterReactive: false,
    smallIsolationM: 30,
    smallDayKm: 0.1,
    smallNightKm: 0.2,
    largeIsolationM: 150,
    largeDayKm: 0.8,
    largeNightKm: 2.2,
    ppeRequired: "Level A Chemical Protective Suit + Positive-pressure SCBA",
    immediateAction: "Use water spray/fog downwind to knock down vapor cloud, avoiding direct contact with liquid pools.",
  },
  {
    unNumber: "UN1203",
    name: "Gasoline / Motor Spirit / Petrol",
    hazardClass: "Class 3 - Flammable Liquid",
    ergGuide: "Guide 128",
    placardBg: "bg-red-600",
    placardText: "text-white",
    waterReactive: false,
    smallIsolationM: 50,
    smallDayKm: 0.1,
    smallNightKm: 0.2,
    largeIsolationM: 300,
    largeDayKm: 0.8,
    largeNightKm: 0.8,
    ppeRequired: "SCBA + Structural firefighting gear + Alcohol-resistant AFFF foam",
    immediateAction: "Vapors travel along ground to ignition sources and flash back. Eliminate sparks; dike runoff from storm drains.",
  },
  {
    unNumber: "UN1830",
    name: "Sulfuric Acid (Concentrated)",
    hazardClass: "Class 8 - Corrosive",
    ergGuide: "Guide 137",
    placardBg: "bg-gray-900",
    placardText: "text-white",
    waterReactive: true,
    smallIsolationM: 30,
    smallDayKm: 0.1,
    smallNightKm: 0.2,
    largeIsolationM: 100,
    largeDayKm: 0.4,
    largeNightKm: 0.6,
    ppeRequired: "Acid-resistant chemical suit (Butyl/Viton) + SCBA",
    immediateAction: "VIOLENT EXOTHERMIC REACTION WITH WATER. Do NOT get water inside acid container; cover spill with dry earth or sand.",
  },
  {
    unNumber: "UN1428",
    name: "Sodium Metal (Alkali Water-Reactive)",
    hazardClass: "Class 4.3 - Dangerous When Wet",
    ergGuide: "Guide 138",
    placardBg: "bg-blue-600",
    placardText: "text-white",
    waterReactive: true,
    smallIsolationM: 50,
    smallDayKm: 0.2,
    smallNightKm: 0.3,
    largeIsolationM: 250,
    largeDayKm: 0.6,
    largeNightKm: 1.1,
    ppeRequired: "Flame-resistant aluminized suit + SCBA (Zero moisture contact)",
    immediateAction: "IGNITES EXPLOSIVELY ON CONTACT WITH WATER OR FOAM. Smother strictly with Class D dry powder or dry soda ash.",
  },
  {
    unNumber: "UN1230",
    name: "Methanol (Methyl Alcohol)",
    hazardClass: "Class 3 / 6.1 - Flammable & Toxic",
    ergGuide: "Guide 131",
    placardBg: "bg-red-600",
    placardText: "text-white",
    waterReactive: false,
    smallIsolationM: 50,
    smallDayKm: 0.1,
    smallNightKm: 0.2,
    largeIsolationM: 300,
    largeDayKm: 0.8,
    largeNightKm: 1.0,
    ppeRequired: "SCBA + Polar-solvent alcohol-resistant foam (AR-AFFF)",
    immediateAction: "Burns with nearly invisible pale blue flame in daylight! Use thermal imaging camera to detect fire perimeter.",
  },
  {
    unNumber: "UN1977",
    name: "Liquid Nitrogen (Cryogenic Refrigerated)",
    hazardClass: "Class 2.2 - Non-Flammable Asphyxiant Gas",
    ergGuide: "Guide 120",
    placardBg: "bg-emerald-600",
    placardText: "text-white",
    waterReactive: false,
    smallIsolationM: 30,
    smallDayKm: 0.1,
    smallNightKm: 0.1,
    largeIsolationM: 100,
    largeDayKm: 0.3,
    largeNightKm: 0.5,
    ppeRequired: "SCBA + Cryogenic insulated gloves & face shield (O2 meter mandatory)",
    immediateAction: "Rapid oxygen displacement causes silent asphyxiation in enclosed rooms/basements. Extreme cryogenic frostbite hazard.",
  },
];

const WIND_OPPOSITES: Record<string, string> = {
  N: "South (Upwind)",
  NE: "Southwest (Upwind)",
  E: "West (Upwind)",
  SE: "Northwest (Upwind)",
  S: "North (Upwind)",
  SW: "Northeast (Upwind)",
  W: "East (Upwind)",
  NW: "Southeast (Upwind)",
};

export default function HazmatPlacardModal({ isOpen, onClose }: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUn, setSelectedUn] = useState<string>("UN1017");
  const [spillScale, setSpillScale] = useState<"small" | "large">("small");
  const [timeOfDay, setTimeOfDay] = useState<"day" | "night">("day");
  const [windBlowingToward, setWindBlowingToward] = useState<string>("E");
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

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return HAZMAT_CATALOG;
    return HAZMAT_CATALOG.filter(
      (m) =>
        m.unNumber.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.hazardClass.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeMaterial =
    HAZMAT_CATALOG.find((m) => m.unNumber === selectedUn) || HAZMAT_CATALOG[0];

  const isolationMeters =
    spillScale === "small"
      ? activeMaterial.smallIsolationM
      : activeMaterial.largeIsolationM;

  const protectiveKm =
    spillScale === "small"
      ? timeOfDay === "day"
        ? activeMaterial.smallDayKm
        : activeMaterial.smallNightKm
      : timeOfDay === "day"
      ? activeMaterial.largeDayKm
      : activeMaterial.largeNightKm;

  const safeEvacHeading = WIND_OPPOSITES[windBlowingToward] || "Upwind";

  const copyDispatchBrief = () => {
    const brief = `☣️ RESQNET ERG HAZMAT INCIDENT DOSSIER
Generated: ${new Date().toLocaleString()}
--------------------------------------------------
IDENTIFIED SUBSTANCE: ${activeMaterial.unNumber} - ${activeMaterial.name}
HAZARD CLASS: ${activeMaterial.hazardClass} (${activeMaterial.ergGuide})
SPILL PROFILE: ${spillScale.toUpperCase()} RELEASE | ${timeOfDay.toUpperCase()} ATMOSPHERE

🚨 PERIMETER ISOLATION & EVACUATION:
- Initial 360° Isolation Radius: ${isolationMeters} meters
- Downwind Protective Action Zone: ${protectiveKm} km (${Math.round(protectiveKm * 1000)} m) toward ${windBlowingToward}
- Safe Approach / Evac Vector: ${safeEvacHeading}

🛡️ MANDATORY RESPONDER PPE:
${activeMaterial.ppeRequired}

⚠️ CRITICAL TACTICAL DIRECTIVE:
${activeMaterial.waterReactive ? "⛔ WATER REACTIVE HAZARD - DO NOT APPLY WATER!\n" : ""}${activeMaterial.immediateAction}
--------------------------------------------------
ResQNet Field HazMat Sentinel (ERG Reference)`;

    navigator.clipboard.writeText(brief);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-amber-600 via-red-600 to-rose-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <FaBiohazard className="text-2xl text-yellow-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">ERG HazMat Placard Decoder</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  UN/NA Guide
                </span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                Chemical tank placard identification, isolation radius & downwind evacuation planner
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
          {/* SEARCH & QUICK SELECT */}
          <div className="space-y-3">
            <div className="relative">
              <FaSearch className="absolute left-3.5 top-3 text-gray-400 text-xs" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 4-digit UN Placard Number (e.g. 1017, 1075, 1428) or Chemical Name..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {filteredMaterials.map((item) => {
                const isActive = item.unNumber === activeMaterial.unNumber;
                return (
                  <button
                    key={item.unNumber}
                    type="button"
                    onClick={() => setSelectedUn(item.unNumber)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition border flex items-center gap-1.5 ${
                      isActive
                        ? "bg-gray-900 text-white border-gray-900 shadow-xs"
                        : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    <span className="font-mono">{item.unNumber}</span>
                    <span className="font-normal opacity-80 truncate max-w-[140px]">
                      {item.name.split(" (")[0]}
                    </span>
                  </button>
                );
              })}
              {filteredMaterials.length === 0 && (
                <p className="text-xs text-gray-400 py-1">No matching UN placard in local quick-index.</p>
              )}
            </div>
          </div>

          {/* ACTIVE SUBSTANCE PLACARD & CONTROLS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {/* VISUAL DIAMOND PLACARD */}
            <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col items-center justify-center text-center">
              <div
                className={`w-28 h-28 rotate-45 rounded-xl shadow-md flex items-center justify-center ${activeMaterial.placardBg} ${activeMaterial.placardText} my-3`}
              >
                <div className="-rotate-45 flex flex-col items-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-85">
                    {activeMaterial.ergGuide}
                  </span>
                  <span className="text-lg font-black font-mono tracking-tight">
                    {activeMaterial.unNumber.replace("UN", "")}
                  </span>
                  <span className="text-[9px] font-bold uppercase">
                    {activeMaterial.hazardClass.split(" - ")[0]}
                  </span>
                </div>
              </div>
              <h3 className="text-xs font-extrabold text-gray-900 mt-2">{activeMaterial.name}</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">{activeMaterial.hazardClass}</p>
            </div>

            {/* SCENARIO PARAMETERS */}
            <div className="md:col-span-2 p-4 rounded-2xl bg-gray-50/80 border border-gray-200 flex flex-col justify-between space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                    Release Scale
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSpillScale("small")}
                      className={`py-1.5 rounded-lg text-xs font-bold border transition ${
                        spillScale === "small"
                          ? "bg-red-600 text-white border-red-600"
                          : "bg-white text-gray-700 border-gray-200"
                      }`}
                    >
                      Small
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpillScale("large")}
                      className={`py-1.5 rounded-lg text-xs font-bold border transition ${
                        spillScale === "large"
                          ? "bg-red-600 text-white border-red-600"
                          : "bg-white text-gray-700 border-gray-200"
                      }`}
                    >
                      Large
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                    Atmospheric Inversion
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTimeOfDay("day")}
                      className={`py-1.5 rounded-lg text-xs font-bold border transition ${
                        timeOfDay === "day"
                          ? "bg-amber-500 text-white border-amber-500"
                          : "bg-white text-gray-700 border-gray-200"
                      }`}
                    >
                      ☀️ Day
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimeOfDay("night")}
                      className={`py-1.5 rounded-lg text-xs font-bold border transition ${
                        timeOfDay === "night"
                          ? "bg-indigo-700 text-white border-indigo-700"
                          : "bg-white text-gray-700 border-gray-200"
                      }`}
                    >
                      🌙 Night
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1 flex items-center gap-1">
                    <FaWind className="text-cyan-600" /> Plume Blowing To
                  </label>
                  <select
                    value={windBlowingToward}
                    onChange={(e) => setWindBlowingToward(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    {Object.keys(WIND_OPPOSITES).map((dir) => (
                      <option key={dir} value={dir}>
                        Toward {dir}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* PERIMETER METRICS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-gray-200">
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-center">
                  <span className="text-[10px] font-bold text-red-700 uppercase">360° Isolation</span>
                  <p className="text-xl font-black text-red-700 mt-0.5">{isolationMeters} m</p>
                  <span className="text-[10px] text-red-600">Hot Zone Exclusion</span>
                </div>

                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center">
                  <span className="text-[10px] font-bold text-amber-800 uppercase">Downwind Evac</span>
                  <p className="text-xl font-black text-amber-700 mt-0.5">{protectiveKm} km</p>
                  <span className="text-[10px] text-amber-700">Sector {windBlowingToward} Plume</span>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase">Safe Approach</span>
                  <p className="text-sm font-black text-emerald-700 mt-1.5">{safeEvacHeading}</p>
                  <span className="text-[10px] text-emerald-600">Staging Bearing</span>
                </div>
              </div>
            </div>
          </div>

          {/* WATER REACTIVE ALERT */}
          {activeMaterial.waterReactive && (
            <div className="p-3.5 rounded-2xl bg-blue-600 text-white flex items-center gap-3 shadow-sm">
              <FaBan className="text-xl text-yellow-300 shrink-0" />
              <div className="text-xs">
                <span className="font-black uppercase tracking-wide">NO WATER (W) RESTRICTION:</span>
                <span className="ml-1.5">
                  Substance reacts violently or generates toxic/explosive gases with water. Use dry chemical, sand, or Class D agent only.
                </span>
              </div>
            </div>
          )}

          {/* PPE & TACTICAL DIRECTIVE */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <FaShieldAlt className="text-indigo-600" />
                Mandatory Responder PPE
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                {activeMaterial.ppeRequired}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200 space-y-1.5">
              <h4 className="text-xs font-bold text-orange-900 uppercase tracking-wider flex items-center gap-1.5">
                <FaFire className="text-orange-600" />
                Immediate Tactical Action
              </h4>
              <p className="text-xs text-orange-900 leading-relaxed font-medium">
                {activeMaterial.immediateAction}
              </p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-gray-100 text-[11px] text-gray-600 flex items-center gap-2">
            <FaExclamationTriangle className="text-amber-600 shrink-0" />
            <span>
              Approach strictly uphill & upwind using binoculars. Verify 4-digit UN placard before committing rescue crews.
            </span>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <button
            type="button"
            onClick={copyDispatchBrief}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition active:scale-95"
          >
            {copied ? <FaCheck className="text-white" /> : <FaCopy />}
            <span>{copied ? "HazMat Brief Copied!" : "Copy HazMat Dispatch Brief"}</span>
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
