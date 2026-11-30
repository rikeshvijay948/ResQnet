import { useState, useEffect } from "react";
import {
  FaTimes,
  FaUtensils,
  FaTint,
  FaBaby,
  FaUsers,
  FaCopy,
  FaCheck,
  FaSun,
  FaMedkit,
  FaRedo,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function DisasterRationCalculatorModal({ isOpen, onClose }: Props) {
  // Population inputs
  const [adults, setAdults] = useState<number>(3);
  const [children, setChildren] = useState<number>(1);
  const [infants, setInfants] = useState<number>(0);
  const [pregnantOrNursing, setPregnantOrNursing] = useState<number>(0);

  // Scenario parameters
  const [days, setDays] = useState<number>(7);
  const [isExtremeHeat, setIsExtremeHeat] = useState<boolean>(false);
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

  // Sphere Standard Humanitarian Computations
  // Adults & Nursing: 3.0L / day drinking, 2.0L / day hygiene/cooking
  // Children: 2.0L / day drinking, 1.5L / day hygiene
  // Infants: 1.5L / day drinking, 1.0L / day hygiene
  const heatMultiplier = isExtremeHeat ? 1.3 : 1.0;

  const totalPersons = adults + children + infants + pregnantOrNursing;

  const dailyDrinkingWaterLiters = Math.round(
    (adults * 3.0 + children * 2.0 + infants * 1.5 + pregnantOrNursing * 3.8) * heatMultiplier
  );
  const dailySanitationWaterLiters = Math.round(
    (adults * 2.0 + children * 1.5 + infants * 1.0 + pregnantOrNursing * 2.5)
  );
  const totalWaterLitersNeeded = (dailyDrinkingWaterLiters + dailySanitationWaterLiters) * days;

  // Caloric Requirements
  // Adult: 2,100 kcal/day | Child: 1,500 kcal/day | Infant: formula | Nursing: 2,500 kcal/day
  const dailyCaloriesKcal =
    adults * 2100 + children * 1500 + pregnantOrNursing * 2500;
  const totalCaloriesKcal = dailyCaloriesKcal * days;

  // Food Staples Equivalents (Assuming basic shelf-stable ration distribution)
  // Rice/Grains: 350g/person/day | Pulses/Lentils: 100g/person/day | Cooking Oil: 25g/person/day
  const nonInfantPersons = adults + children + pregnantOrNursing;
  const totalGrainsKg = Number(((nonInfantPersons * 0.35 * days)).toFixed(1));
  const totalPulsesKg = Number(((nonInfantPersons * 0.10 * days)).toFixed(1));
  const totalCookingOilLiters = Number(((nonInfantPersons * 0.025 * days)).toFixed(1));

  // Medical & Water Purification supplies
  const waterPurificationTabs = Math.ceil(totalWaterLitersNeeded / 20); // 1 tab per 20L
  const orsPacketsNeeded = Math.max(4, totalPersons * 2 * Math.ceil(days / 3)); // 2 packets per person per 3 days
  const infantFormulaKg = infants > 0 ? Number((infants * 0.15 * days).toFixed(1)) : 0;

  const resetForm = () => {
    setAdults(3);
    setChildren(1);
    setInfants(0);
    setPregnantOrNursing(0);
    setDays(7);
    setIsExtremeHeat(false);
  };

  const copyManifest = () => {
    const text = `📋 RESQNET DISASTER SURVIVAL RATION & WATER MANIFEST
Sphere Project Humanitarian Charter Guidelines
Calculated: ${new Date().toLocaleString()}
------------------------------------------------
SHELTER POPULATION:
- Total Persons: ${totalPersons}
- Adults: ${adults}
- Children: ${children}
- Infants: ${infants}
- Pregnant/Nursing: ${pregnantOrNursing}
- Isolation Duration: ${days} days
- Climate Condition: ${isExtremeHeat ? "Extreme Heatwave (+30% Hydration)" : "Moderate/Standard"}

💧 WATER AUDIT:
- Daily Drinking Water: ${dailyDrinkingWaterLiters} L/day
- Daily Hygiene/Sanitation: ${dailySanitationWaterLiters} L/day
- TOTAL WATER REQUIRED: ${totalWaterLitersNeeded} Liters (~${Math.round(totalWaterLitersNeeded / 20)} x 20L Canisters)
- Water Purification Tabs Needed: ${waterPurificationTabs} tabs (Aquatabs / Chlorine)

🍲 FOOD & CALORIC AUDIT:
- Daily Caloric Floor: ${dailyCaloriesKcal.toLocaleString()} kcal/day
- TOTAL CALORIES NEEDED: ${totalCaloriesKcal.toLocaleString()} kcal
- Rice/Wheat Staples: ${totalGrainsKg} kg
- Pulses / Lentils: ${totalPulsesKg} kg
- Cooking Oil: ${totalCookingOilLiters} L
${infants > 0 ? `- Infant Formula / Rations: ${infantFormulaKg} kg\n` : ""}- Oral Rehydration Salts (ORS): ${orsPacketsNeeded} packets
------------------------------------------------
ResQNet Community Relief Logistics Sentinel`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <FaTint className="text-2xl text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Disaster Water & Ration Survival Planner</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  Sphere Standard
                </span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                Humanitarian survival hydration & caloric inventory calculator for cut-off communities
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
          {/* POPULATION INPUTS */}
          <div className="p-5 rounded-2xl bg-gray-50/80 border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <FaUsers className="text-blue-600" />
                Shelter Household Composition
              </span>
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-[11px] text-gray-500 hover:text-gray-800 transition font-medium"
              >
                <FaRedo className="text-[10px]" /> Reset
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs text-gray-600 font-medium mb-1">Adults (18+)</label>
                <input
                  type="number"
                  min="0"
                  max="200"
                  value={adults}
                  onChange={(e) => setAdults(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-center font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-600 font-medium mb-1">Children (1-17)</label>
                <input
                  type="number"
                  min="0"
                  max="200"
                  value={children}
                  onChange={(e) => setChildren(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-center font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-600 font-medium mb-1 flex items-center gap-1">
                  <FaBaby className="text-pink-500" /> Infants (&lt;1y)
                </label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={infants}
                  onChange={(e) => setInfants(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-center font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-600 font-medium mb-1">Nursing / Pregnant</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={pregnantOrNursing}
                  onChange={(e) => setPregnantOrNursing(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-center font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* DURATION & CLIMATE ROW */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-3 border-t border-gray-200">
              <div>
                <label className="block text-xs text-gray-600 font-medium mb-1.5">
                  Survival Horizon: <span className="font-bold text-blue-600">{days} Days</span>
                </label>
                <div className="flex items-center gap-1.5">
                  {[3, 5, 7, 14, 21].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDays(d)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition ${
                        days === d
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                      }`}
                    >
                      {d}d
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-end">
                <button
                  type="button"
                  onClick={() => setIsExtremeHeat(!isExtremeHeat)}
                  className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition ${
                    isExtremeHeat
                      ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                      : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <FaSun className={isExtremeHeat ? "text-yellow-200" : "text-amber-500"} />
                    Extreme Tropical Heatwave
                  </span>
                  <span className="text-[10px] font-bold uppercase">{isExtremeHeat ? "+30% Water" : "Standard"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* RESULTS: WATER REQUIREMENTS */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-blue-800 uppercase tracking-wider flex items-center gap-1.5">
                <FaTint className="text-blue-600" />
                Total Water Reserve Needed
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-600 text-white">
                {totalWaterLitersNeeded} Liters
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-white/90 rounded-xl border border-blue-100">
                <span className="text-[10px] text-gray-500 font-semibold uppercase">Drinking Hydration</span>
                <p className="text-xl font-bold text-blue-700 mt-1">
                  {dailyDrinkingWaterLiters * days} <span className="text-xs font-normal">L</span>
                </p>
                <p className="text-[10px] text-gray-400">~{dailyDrinkingWaterLiters} L/day</p>
              </div>

              <div className="p-3 bg-white/90 rounded-xl border border-blue-100">
                <span className="text-[10px] text-gray-500 font-semibold uppercase">Sanitation & Cooking</span>
                <p className="text-xl font-bold text-cyan-700 mt-1">
                  {dailySanitationWaterLiters * days} <span className="text-xs font-normal">L</span>
                </p>
                <p className="text-[10px] text-gray-400">~{dailySanitationWaterLiters} L/day</p>
              </div>

              <div className="p-3 bg-white/90 rounded-xl border border-blue-100 col-span-2 sm:col-span-1">
                <span className="text-[10px] text-gray-500 font-semibold uppercase">20L Jerrycans / Jugs</span>
                <p className="text-xl font-bold text-indigo-700 mt-1">
                  ~{Math.ceil(totalWaterLitersNeeded / 20)} <span className="text-xs font-normal">Cans</span>
                </p>
                <p className="text-[10px] text-gray-400">standard 20L containers</p>
              </div>
            </div>
          </div>

          {/* RESULTS: FOOD & STAPLES */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                <FaUtensils className="text-amber-600" />
                Food & Caloric Subsistence
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-600 text-white">
                {totalCaloriesKcal.toLocaleString()} kcal
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-3 bg-white/90 rounded-xl border border-amber-100">
                <span className="text-[10px] text-gray-500 font-semibold uppercase">Rice / Wheat</span>
                <p className="text-lg font-bold text-amber-700 mt-0.5">
                  {totalGrainsKg} <span className="text-xs font-normal">kg</span>
                </p>
              </div>

              <div className="p-3 bg-white/90 rounded-xl border border-amber-100">
                <span className="text-[10px] text-gray-500 font-semibold uppercase">Lentils / Pulses</span>
                <p className="text-lg font-bold text-amber-700 mt-0.5">
                  {totalPulsesKg} <span className="text-xs font-normal">kg</span>
                </p>
              </div>

              <div className="p-3 bg-white/90 rounded-xl border border-amber-100">
                <span className="text-[10px] text-gray-500 font-semibold uppercase">Cooking Oil</span>
                <p className="text-lg font-bold text-amber-700 mt-0.5">
                  {totalCookingOilLiters} <span className="text-xs font-normal">L</span>
                </p>
              </div>

              <div className="p-3 bg-white/90 rounded-xl border border-amber-100">
                <span className="text-[10px] text-gray-500 font-semibold uppercase">Daily Calorie Target</span>
                <p className="text-lg font-bold text-amber-700 mt-0.5">
                  {Math.round(dailyCaloriesKcal / 1000)}k <span className="text-xs font-normal">kcal/d</span>
                </p>
              </div>
            </div>
          </div>

          {/* CRITICAL MEDICAL RATIONS */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-900">
            <div className="flex items-center gap-2">
              <FaMedkit className="text-emerald-600 text-base" />
              <div>
                <span className="font-bold">Sanitation & Dehydration Defense:</span>
                <span className="ml-1 text-emerald-800">
                  {waterPurificationTabs} Purification Tablets (Aquatabs) & {orsPacketsNeeded} ORS Packets recommended.
                </span>
              </div>
            </div>
            {infants > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-pink-100 text-pink-800 font-bold text-[10px]">
                {infantFormulaKg} kg Baby Formula
              </span>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <button
            type="button"
            onClick={copyManifest}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition active:scale-95"
          >
            {copied ? <FaCheck className="text-white" /> : <FaCopy />}
            <span>{copied ? "Manifest Copied!" : "Copy Shelter Ration Manifest"}</span>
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
