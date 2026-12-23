import { useState, useEffect, useMemo } from "react";
import {
  FaTimes,
  FaBaby,
  FaHeartbeat,
  FaStethoscope,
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

interface AgeBand {
  id: string;
  label: string;
  defaultWeightKg: number;
  approxAgeYears: number;
  hrMin: number;
  hrMax: number;
  rrMin: number;
  rrMax: number;
  minSystolicBp: number;
  broselowColor: string;
}

const AGE_BANDS: AgeBand[] = [
  { id: "neonate", label: "Neonate (<1 mo)", defaultWeightKg: 3.5, approxAgeYears: 0, hrMin: 100, hrMax: 165, rrMin: 30, rrMax: 60, minSystolicBp: 60, broselowColor: "bg-gray-200 text-gray-900" },
  { id: "infant", label: "Infant (1–12 mo)", defaultWeightKg: 7, approxAgeYears: 0.5, hrMin: 100, hrMax: 160, rrMin: 30, rrMax: 55, minSystolicBp: 70, broselowColor: "bg-pink-500 text-white" },
  { id: "toddler", label: "Toddler (1–3 yrs)", defaultWeightKg: 12, approxAgeYears: 2, hrMin: 90, hrMax: 150, rrMin: 24, rrMax: 40, minSystolicBp: 74, broselowColor: "bg-red-600 text-white" },
  { id: "preschool", label: "Preschool (4–5 yrs)", defaultWeightKg: 18, approxAgeYears: 4.5, hrMin: 80, hrMax: 135, rrMin: 22, rrMax: 34, minSystolicBp: 79, broselowColor: "bg-amber-400 text-gray-900" },
  { id: "school", label: "School Age (6–9 yrs)", defaultWeightKg: 25, approxAgeYears: 7.5, hrMin: 70, hrMax: 120, rrMin: 18, rrMax: 30, minSystolicBp: 85, broselowColor: "bg-blue-600 text-white" },
  { id: "adolescent", label: "Child (10–13 yrs)", defaultWeightKg: 36, approxAgeYears: 11, hrMin: 60, hrMax: 105, rrMin: 12, rrMax: 24, minSystolicBp: 90, broselowColor: "bg-emerald-600 text-white" },
];

export default function PediatricVitalsModal({ isOpen, onClose }: Props) {
  const [selectedBandId, setSelectedBandId] = useState<string>("toddler");
  const [weightKg, setWeightKg] = useState<number>(12);
  const [observedHr, setObservedHr] = useState<number>(125);
  const [observedRr, setObservedRr] = useState<number>(28);
  const [observedSpo2, setObservedSpo2] = useState<number>(98);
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

  const activeBand = AGE_BANDS.find((b) => b.id === selectedBandId) || AGE_BANDS[2];

  const handleSelectBand = (band: AgeBand) => {
    setSelectedBandId(band.id);
    setWeightKg(band.defaultWeightKg);
    setObservedHr(Math.round((band.hrMin + band.hrMax) / 2));
    setObservedRr(Math.round((band.rrMin + band.rrMax) / 2));
  };

  const calculations = useMemo(() => {
    // 20 mL/kg isotonic fluid bolus
    const bolusMl = Math.round(weightKg * 20);

    // Holliday-Segar 4-2-1 rule (mL/hr)
    let maintenanceMlHr = 0;
    if (weightKg <= 10) {
      maintenanceMlHr = weightKg * 4;
    } else if (weightKg <= 20) {
      maintenanceMlHr = 40 + (weightKg - 10) * 2;
    } else {
      maintenanceMlHr = 60 + (weightKg - 20) * 1;
    }

    // Epinephrine 1:10,000 (0.1 mg/mL): 0.01 mg/kg = 0.1 mL/kg
    const epiMg = Number((weightKg * 0.01).toFixed(2));
    const epiMl = Number((weightKg * 0.1).toFixed(1));

    // Paracetamol / Acetaminophen 15 mg/kg
    const paracetamolMg = Math.round(weightKg * 15);

    // Uncuffed ETT estimate: (age / 4) + 4, clamped 3.0 to 7.0
    const ettSize =
      activeBand.approxAgeYears < 1
        ? activeBand.id === "neonate"
          ? 3.0
          : 3.5
        : Number(Math.min(7.0, activeBand.approxAgeYears / 4 + 4).toFixed(1));

    // Vital alert flags
    const alerts: string[] = [];
    if (observedHr > activeBand.hrMax) alerts.push(`Tachycardia (${observedHr} > ${activeBand.hrMax} bpm)`);
    if (observedHr < activeBand.hrMin) alerts.push(`Bradycardia (${observedHr} < ${activeBand.hrMin} bpm — check airway!)`);
    if (observedRr > activeBand.rrMax) alerts.push(`Tachypnea (${observedRr} > ${activeBand.rrMax}/min)`);
    if (observedRr < activeBand.rrMin) alerts.push(`Bradypnea / Apnea Risk (${observedRr} < ${activeBand.rrMin}/min)`);
    if (observedSpo2 < 92) alerts.push(`Hypoxia (SpO2 ${observedSpo2}% < 92% — apply O2)`);

    return {
      bolusMl,
      maintenanceMlHr: Math.round(maintenanceMlHr),
      epiMg,
      epiMl,
      paracetamolMg,
      ettSize,
      alerts,
    };
  }, [weightKg, activeBand, observedHr, observedRr, observedSpo2]);

  const resetForm = () => {
    handleSelectBand(AGE_BANDS[2]);
    setObservedSpo2(98);
  };

  const copyClinicalSheet = () => {
    const text = `👶 RESQNET PEDIATRIC EMERGENCY CLINICAL SHEET
Age Band: ${activeBand.label} | Weight: ${weightKg} kg
Timestamp: ${new Date().toLocaleString()}
--------------------------------------------------
OBSERVED VITALS:
- HR: ${observedHr} bpm (Normal: ${activeBand.hrMin}-${activeBand.hrMax})
- RR: ${observedRr} /min (Normal: ${activeBand.rrMin}-${activeBand.rrMax})
- SpO2: ${observedSpo2}% | Min Safe SBP: >= ${activeBand.minSystolicBp} mmHg
- Status: ${calculations.alerts.length > 0 ? calculations.alerts.join(" | ") : "Within age-normal limits"}

WEIGHT-BASED EMERGENCY INTERVENTIONS:
- Normal Saline Bolus (20 mL/kg): ${calculations.bolusMl} mL IV/IO
- Maintenance IV (4-2-1 Rule): ${calculations.maintenanceMlHr} mL/hr
- Epinephrine 1:10,000 (0.01 mg/kg): ${calculations.epiMg} mg (${calculations.epiMl} mL IV/IO)
- Paracetamol Antipyretic (15 mg/kg): ${calculations.paracetamolMg} mg PO/PR
- Est. Uncuffed Airway ETT Size: ${calculations.ettSize} mm
--------------------------------------------------
ResQNet Pediatric Field Stabilization Reference`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-pink-600 via-rose-600 to-purple-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/15 backdrop-blur-md rounded-2xl border border-white/25">
              <FaBaby className="text-2xl text-pink-100" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Pediatric Vitals & Resuscitation Dosing</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  PALS / Broselow
                </span>
              </div>
              <p className="text-xs text-white/85 mt-0.5">
                Age-normal pediatric vitals, 20 mL/kg shock fluid bolus & weight-scaled medication guide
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
          {/* AGE BAND CHIPS + WEIGHT SLIDER */}
          <div className="p-4 rounded-2xl bg-pink-50/70 border border-pink-200 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-pink-950 uppercase tracking-wider">
                Select Age Group (Broselow Color Zone)
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${activeBand.broselowColor}`}>
                {activeBand.label}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {AGE_BANDS.map((band) => (
                <button
                  key={band.id}
                  type="button"
                  onClick={() => handleSelectBand(band)}
                  className={`px-3 py-2 rounded-xl border font-bold text-left transition ${
                    selectedBandId === band.id
                      ? "bg-rose-700 text-white border-rose-700 shadow-xs"
                      : "bg-white text-gray-700 border-pink-200 hover:bg-pink-100/50"
                  }`}
                >
                  <span className="block">{band.label}</span>
                  <span className="text-[10px] opacity-80">~{band.defaultWeightKg} kg est.</span>
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-pink-200 flex items-center justify-between gap-4">
              <label className="font-bold text-pink-950">Exact / Estimated Weight (kg):</label>
              <div className="flex items-center gap-3 flex-1 max-w-xs">
                <input
                  type="range"
                  min="2"
                  max="50"
                  step="0.5"
                  value={weightKg}
                  onChange={(e) => setWeightKg(parseFloat(e.target.value))}
                  className="flex-1 accent-rose-600 cursor-pointer"
                />
                <span className="font-mono font-black text-base text-rose-800 w-16 text-right">
                  {weightKg} kg
                </span>
              </div>
            </div>
          </div>

          {/* LIVE VITAL CHECKER */}
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3 text-xs">
            <h3 className="font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
              <FaStethoscope className="text-rose-600" />
              Bedside Vital Signs Assessment
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-gray-600 mb-1">
                  Heart Rate (Norm {activeBand.hrMin}–{activeBand.hrMax})
                </label>
                <input
                  type="number"
                  min="20"
                  max="250"
                  value={observedHr}
                  onChange={(e) => setObservedHr(Math.max(20, parseInt(e.target.value) || 20))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-mono font-bold text-center"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-600 mb-1">
                  Resp. Rate (Norm {activeBand.rrMin}–{activeBand.rrMax})
                </label>
                <input
                  type="number"
                  min="4"
                  max="90"
                  value={observedRr}
                  onChange={(e) => setObservedRr(Math.max(4, parseInt(e.target.value) || 4))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-mono font-bold text-center"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-600 mb-1">
                  SpO2 % (Target &ge; 94%)
                </label>
                <input
                  type="number"
                  min="40"
                  max="100"
                  value={observedSpo2}
                  onChange={(e) => setObservedSpo2(Math.min(100, Math.max(40, parseInt(e.target.value) || 95)))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-mono font-bold text-center"
                />
              </div>
            </div>

            {calculations.alerts.length > 0 ? (
              <div className="p-3 rounded-xl bg-red-600 text-white flex items-start gap-2">
                <FaExclamationTriangle className="text-yellow-300 text-base shrink-0 mt-0.5" />
                <div>
                  <strong className="uppercase">Clinical Vital Alert:</strong>{" "}
                  {calculations.alerts.join(" • ")}
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2 font-semibold">
                <FaCheckCircle className="text-emerald-600" />
                <span>
                  Observed vitals within normal range for {activeBand.label}. Hypotension floor: SBP &lt; {activeBand.minSystolicBp} mmHg.
                </span>
              </div>
            )}
          </div>

          {/* WEIGHT-CALCULATED DOSING GRID */}
          <div>
            <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <FaHeartbeat className="text-rose-600" />
              Weight-Calculated Resuscitation & Fluid Targets ({weightKg} kg)
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
                <span className="text-[10px] font-bold uppercase text-blue-800">NS Bolus (20mL/kg)</span>
                <p className="text-xl font-black text-blue-700 mt-1">{calculations.bolusMl} mL</p>
                <span className="text-[10px] text-blue-600">Shock / Dehydration</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-cyan-50 border border-cyan-200">
                <span className="text-[10px] font-bold uppercase text-cyan-800">4-2-1 Maint. Rate</span>
                <p className="text-xl font-black text-cyan-700 mt-1">{calculations.maintenanceMlHr} mL/hr</p>
                <span className="text-[10px] text-cyan-600">Hourly IV fluid</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200">
                <span className="text-[10px] font-bold uppercase text-red-800">Epi 1:10,000 IV/IO</span>
                <p className="text-xl font-black text-red-700 mt-1">{calculations.epiMl} mL</p>
                <span className="text-[10px] text-red-600">{calculations.epiMg} mg arrest dose</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200">
                <span className="text-[10px] font-bold uppercase text-purple-800">Airway / Fever</span>
                <p className="text-lg font-black text-purple-700 mt-1">ETT {calculations.ettSize}mm</p>
                <span className="text-[10px] text-purple-600">Paracetamol: {calculations.paracetamolMg}mg</span>
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyClinicalSheet}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition active:scale-95"
            >
              {copied ? <FaCheck /> : <FaCopy />}
              <span>{copied ? "Clinical Card Copied!" : "Copy Pediatric Handover Card"}</span>
            </button>
            <button
              type="button"
              onClick={resetForm}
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
