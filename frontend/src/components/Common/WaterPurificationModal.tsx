import { useState, useEffect, useMemo } from "react";
import {
  FaTimes,
  FaFaucet,
  FaFlask,
  FaFire,
  FaSun,
  FaCopy,
  FaCheck,
  FaExclamationTriangle,
  FaInfoCircle,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

type Turbidity = "clear" | "cloudy" | "flood";
type Method = "bleach" | "aquatabs" | "boiling" | "sodis";

export default function WaterPurificationModal({ isOpen, onClose }: Props) {
  const [liters, setLiters] = useState<number>(20);
  const [turbidity, setTurbidity] = useState<Turbidity>("clear");
  const [method, setMethod] = useState<Method>("bleach");
  const [highAltitude, setHighAltitude] = useState<boolean>(false);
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

  const calculation = useMemo(() => {
    const multiplier = turbidity === "clear" ? 1 : 2; // WHO/CDC: double chlorine for cloudy/silty water

    // Unscented Household Bleach (~5.25% - 6% Sodium Hypochlorite): ~0.1 mL (2 drops) per Liter clear, double if cloudy
    const bleachMl = Number((liters * 0.1 * multiplier).toFixed(1));
    const bleachDrops = Math.ceil(liters * 2 * multiplier);

    // Aquatabs (67 mg NaDCC for 20L clear or 10L cloudy)
    const aquatabs67mg = Math.ceil((liters / 20) * multiplier);
    const aquatabs17mg = Math.ceil((liters / 5) * multiplier);

    // Boiling duration
    const boilMinutes = highAltitude ? 3 : 1;

    // ORS Emergency Formula (WHO 1 Liter standard)
    const orsSugartsp = liters * 6;
    const orsSalttsp = liters * 0.5;

    return {
      multiplier,
      bleachMl,
      bleachDrops,
      aquatabs67mg,
      aquatabs17mg,
      boilMinutes,
      orsSugartsp,
      orsSalttsp,
    };
  }, [liters, turbidity, highAltitude]);

  const copyProtocol = () => {
    const methodDetail =
      method === "bleach"
        ? `Unscented Bleach (5.25% NaOCl): ${calculation.bleachMl} mL (${calculation.bleachDrops} drops) -> Wait 30 mins`
        : method === "aquatabs"
        ? `NaDCC Chlorine Tablets: ${calculation.aquatabs67mg} x 67mg tabs (or ${calculation.aquatabs17mg} x 17mg tabs) -> Wait 30 mins`
        : method === "boiling"
        ? `Rolling Boil: ${calculation.boilMinutes} min(s) (${highAltitude ? "High Altitude >2000m" : "Standard Elevation"})`
        : `SODIS Solar UV: Clear PET bottles <= 2L in direct sun for 6 hrs (48 hrs if overcast)`;

    const text = `🚰 RESQNET EMERGENCY WATER DISINFECTION PROTOCOL
Generated: ${new Date().toLocaleString()}
--------------------------------------------------
BATCH VOLUME: ${liters} Liters
SOURCE TURBIDITY: ${turbidity.toUpperCase()} (${turbidity !== "clear" ? "Pre-filter through clean cloth + 2x Chlorine" : "Standard 1x Dose"})

TREATMENT SPEC (${method.toUpperCase()}):
- ${methodDetail}

ORAL REHYDRATION SOLUTION (IF NEEDED):
- Dissolve ${calculation.orsSalttsp} level tsp salt + ${calculation.orsSugartsp} level tsp sugar into ${liters}L safe water.
--------------------------------------------------
ResQNet Field WASH & Cholera Defense`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-cyan-600 via-sky-700 to-blue-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/15 backdrop-blur-md rounded-2xl border border-white/25">
              <FaFaucet className="text-2xl text-cyan-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Emergency Water Purification & WASH</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  WHO / CDC
                </span>
              </div>
              <p className="text-xs text-white/85 mt-0.5">
                Chlorine dosing, boiling hold times, SODIS solar UV & cholera-prevention ORS calculator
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
          {/* VOLUME & TURBIDITY */}
          <div className="p-4 rounded-2xl bg-cyan-50/70 border border-cyan-200 space-y-3 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="font-bold text-cyan-950 uppercase tracking-wider">
                Water Container Volume (Liters)
              </label>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[1, 5, 20, 200, 1000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setLiters(v)}
                    className={`px-2.5 py-1 rounded-lg font-bold border transition ${
                      liters === v
                        ? "bg-blue-700 text-white border-blue-700"
                        : "bg-white text-gray-700 border-cyan-200 hover:bg-cyan-100/60"
                    }`}
                  >
                    {v}L
                  </button>
                ))}
                <input
                  type="number"
                  min="1"
                  max="50000"
                  value={liters}
                  onChange={(e) => setLiters(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-20 px-2.5 py-1 rounded-lg border border-cyan-300 bg-white text-center font-bold"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-cyan-200">
              <span className="block font-bold text-cyan-950 uppercase text-[10px] mb-1.5">
                Raw Source Turbidity / Clarity
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "clear", label: "Clear Tap / Borewell" },
                    { id: "cloudy", label: "Cloudy / Silty (2x)" },
                    { id: "flood", label: "Flood / River (Filter + 2x)" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTurbidity(t.id)}
                    className={`py-2 px-2.5 rounded-xl font-bold border transition text-center ${
                      turbidity === t.id
                        ? "bg-cyan-800 text-white border-cyan-800"
                        : "bg-white text-gray-700 border-cyan-200 hover:bg-cyan-100/40"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {turbidity !== "clear" && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-start gap-2.5">
              <FaExclamationTriangle className="text-amber-600 text-base shrink-0 mt-0.5" />
              <span>
                <strong>Pre-Filtration Mandatory:</strong> Let sediment settle 30 minutes and strain through folded clean cotton cloth or coffee filter before adding chlorine. Organic silt neutralizes disinfectant.
              </span>
            </div>
          )}

          {/* METHOD TABS */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {[
              { id: "bleach", label: "Household Bleach", icon: FaFlask },
              { id: "aquatabs", label: "Aquatabs (NaDCC)", icon: FaFlask },
              { id: "boiling", label: "Rolling Boil", icon: FaFire },
              { id: "sodis", label: "SODIS Solar UV", icon: FaSun },
            ].map((m) => {
              const IconComp = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id as Method)}
                  className={`p-3 rounded-2xl border font-bold flex flex-col items-center gap-1.5 transition ${
                    method === m.id
                      ? "bg-blue-700 text-white border-blue-700 shadow-sm"
                      : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  <IconComp className="text-base" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* RESULT CARD */}
          <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-3">
            {method === "bleach" && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Unscented Liquid Chlorine (5.25% – 6% NaOCl)
                  </span>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-200 text-[11px] font-bold">
                    Wait 30 Mins
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-white/10">
                    <span className="text-[10px] text-slate-300 uppercase">Syringe / Spoon Measure</span>
                    <p className="text-2xl font-black text-cyan-300 mt-1">{calculation.bleachMl} mL</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/10">
                    <span className="text-[10px] text-slate-300 uppercase">Dropper Count</span>
                    <p className="text-2xl font-black text-white mt-1">{calculation.bleachDrops} drops</p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-300">
                  Stir well and wait 30 minutes. Water must carry a faint chlorine odor; if absent, repeat once and wait another 15 minutes. Never use scented, gel, or color-safe bleach.
                </p>
              </>
            )}

            {method === "aquatabs" && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Effervescent NaDCC Disinfection Tablets
                  </span>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-200 text-[11px] font-bold">
                    Wait 30 Mins
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-white/10">
                    <span className="text-[10px] text-slate-300 uppercase">67 mg Tablets (20L std)</span>
                    <p className="text-2xl font-black text-cyan-300 mt-1">{calculation.aquatabs67mg} tabs</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/10">
                    <span className="text-[10px] text-slate-300 uppercase">17 mg Tablets (5L std)</span>
                    <p className="text-2xl font-black text-white mt-1">{calculation.aquatabs17mg} tabs</p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-300">
                  Drop tablets into filtered water, agitate 30 seconds until dissolved, cap loosely, and hold 30 minutes prior to consumption.
                </p>
              </>
            )}

            {method === "boiling" && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-orange-300">
                    Thermal Pasteurization (100% Pathogen Kill)
                  </span>
                  <label className="flex items-center gap-1.5 text-[11px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={highAltitude}
                      onChange={(e) => setHighAltitude(e.target.checked)}
                      className="rounded text-orange-500"
                    />
                    <span>Altitude &gt; 2,000m</span>
                  </label>
                </div>
                <div className="p-4 rounded-xl bg-white/10 text-center">
                  <span className="text-[10px] text-slate-300 uppercase">Mandatory Vigorous Rolling Boil</span>
                  <p className="text-3xl font-black text-orange-300 mt-1">
                    {calculation.boilMinutes} Minute{calculation.boilMinutes > 1 ? "s" : ""}
                  </p>
                </div>
                <p className="text-[11px] text-slate-300">
                  Cool covered naturally. Pour back and forth between two clean containers to re-aerate flat taste.
                </p>
              </>
            )}

            {method === "sodis" && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-yellow-300">
                    Solar UV-A + Thermal Disinfection (No Fuel / No Bleach)
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-white/10 text-center">
                  <p className="text-xl font-black text-yellow-300">6 Hours Direct Sunlight</p>
                  <span className="text-xs text-slate-300 block mt-1">
                    (Or 48 hours continuous exposure under &gt; 50% cloud cover)
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Requires clear, scratch-free PET plastic bottles (&le; 2L) laid horizontally on reflective corrugated metal or dark roofing. Does NOT work on green/brown glass or very muddy water.
                </p>
              </>
            )}
          </div>

          {/* EMERGENCY ORS BOX */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2.5">
            <FaInfoCircle className="text-emerald-600 text-base shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Emergency Homemade ORS Formula for {liters}L Safe Water: </span>
              <span>
                Dissolve <strong>{calculation.orsSalttsp} level tsp salt</strong> +{" "}
                <strong>{calculation.orsSugartsp} level tsp sugar</strong> completely. Discard unused ORS after 24 hours.
              </span>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <button
            type="button"
            onClick={copyProtocol}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-xs transition active:scale-95"
          >
            {copied ? <FaCheck /> : <FaCopy />}
            <span>{copied ? "Protocol Copied!" : "Copy Disinfection Protocol"}</span>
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
