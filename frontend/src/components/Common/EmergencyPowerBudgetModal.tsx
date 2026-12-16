import { useState, useEffect, useMemo } from "react";
import {
  FaTimes,
  FaSolarPanel,
  FaBolt,
  FaBatteryFull,
  FaPlus,
  FaTrash,
  FaCopy,
  FaCheck,
  FaRedo,
  FaExclamationTriangle,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface PowerLoadItem {
  id: string;
  name: string;
  watts: number;
  hoursPerDay: number;
  priority: "Critical" | "Essential" | "Comfort";
  enabled: boolean;
}

const DEFAULT_LOADS: PowerLoadItem[] = [
  { id: "ld-o2", name: "Medical Oxygen Concentrator (5L)", watts: 350, hoursPerDay: 12, priority: "Critical", enabled: true },
  { id: "ld-vax", name: "Insulin / Vaccine 12V Compressor Cooler", watts: 55, hoursPerDay: 16, priority: "Critical", enabled: true },
  { id: "ld-cpap", name: "CPAP / Portable Trauma Suction", watts: 65, hoursPerDay: 8, priority: "Critical", enabled: false },
  { id: "ld-radio", name: "VHF/UHF Base Radio & Mesh Repeater", watts: 45, hoursPerDay: 18, priority: "Critical", enabled: true },
  { id: "ld-router", name: "Satellite / 4G Emergency Hotspot", watts: 35, hoursPerDay: 14, priority: "Essential", enabled: true },
  { id: "ld-light", name: "LED Shelter Work Floodlights (x4)", watts: 40, hoursPerDay: 10, priority: "Essential", enabled: true },
  { id: "ld-phones", name: "Multi-Port USB Phone Charging Hub", watts: 60, hoursPerDay: 6, priority: "Essential", enabled: true },
  { id: "ld-pump", name: "Submersible Dewatering / Water Pump", watts: 750, hoursPerDay: 2, priority: "Comfort", enabled: false },
];

export default function EmergencyPowerBudgetModal({ isOpen, onClose }: Props) {
  const [loads, setLoads] = useState<PowerLoadItem[]>(() => {
    const saved = localStorage.getItem("resqnet_power_budget_v1");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_LOADS;
      }
    }
    return DEFAULT_LOADS;
  });

  const [batteryWh, setBatteryWh] = useState<number>(2048);
  const [inverterMaxWatts, setInverterMaxWatts] = useState<number>(2000);
  const [solarInputWatts, setSolarInputWatts] = useState<number>(400);
  const [sunHours, setSunHours] = useState<number>(4);

  const [customName, setCustomName] = useState("");
  const [customWatts, setCustomWatts] = useState(100);
  const [customHours, setCustomHours] = useState(4);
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

  const persistLoads = (updated: PowerLoadItem[]) => {
    setLoads(updated);
    localStorage.setItem("resqnet_power_budget_v1", JSON.stringify(updated));
  };

  const toggleLoad = (id: string) => {
    persistLoads(loads.map((l) => (l.id === id ? { ...l, enabled: !l.enabled } : l)));
  };

  const updateHours = (id: string, hours: number) => {
    const clamped = Math.min(24, Math.max(0.5, hours));
    persistLoads(loads.map((l) => (l.id === id ? { ...l, hoursPerDay: clamped } : l)));
  };

  const addCustomLoad = () => {
    if (!customName.trim()) return;
    const item: PowerLoadItem = {
      id: "ld-" + Date.now(),
      name: customName.trim(),
      watts: Math.max(5, customWatts),
      hoursPerDay: Math.min(24, Math.max(1, customHours)),
      priority: "Essential",
      enabled: true,
    };
    persistLoads([...loads, item]);
    setCustomName("");
  };

  const removeLoad = (id: string) => {
    persistLoads(loads.filter((l) => l.id !== id));
  };

  const shedNonCritical = () => {
    persistLoads(loads.map((l) => (l.priority === "Critical" ? l : { ...l, enabled: false })));
  };

  const resetDefaults = () => {
    persistLoads(DEFAULT_LOADS);
    setBatteryWh(2048);
    setInverterMaxWatts(2000);
    setSolarInputWatts(400);
    setSunHours(4);
  };

  const metrics = useMemo(() => {
    const active = loads.filter((l) => l.enabled);
    const peakWatts = active.reduce((sum, l) => sum + l.watts, 0);
    const dailyWhDemand = Math.round(
      active.reduce((sum, l) => sum + l.watts * l.hoursPerDay, 0) * 1.15 // 15% inverter efficiency loss
    );
    const solarDailyWh = Math.round(solarInputWatts * sunHours * 0.85); // 85% MPPT capture factor
    const netDailyDrainWh = Math.max(0, dailyWhDemand - solarDailyWh);
    const usableBatteryWh = Math.round(batteryWh * 0.9); // 90% LiFePO4 depth of discharge

    const runtimeDays =
      netDailyDrainWh === 0
        ? "Indefinite (Solar Surplus)"
        : `${(usableBatteryWh / netDailyDrainWh).toFixed(1)} Days`;
    const isOverloaded = peakWatts > inverterMaxWatts;

    return {
      activeCount: active.length,
      peakWatts,
      dailyWhDemand,
      solarDailyWh,
      netDailyDrainWh,
      usableBatteryWh,
      runtimeDays,
      isOverloaded,
    };
  }, [loads, batteryWh, inverterMaxWatts, solarInputWatts, sunHours]);

  const copyPowerManifest = () => {
    const activeLines = loads
      .filter((l) => l.enabled)
      .map((l) => `- [${l.priority}] ${l.name}: ${l.watts}W x ${l.hoursPerDay}h = ${Math.round(l.watts * l.hoursPerDay)} Wh`)
      .join("\n");

    const text = `⚡ RESQNET OFF-GRID BLACKOUT POWER BUDGET
Generated: ${new Date().toLocaleString()}
--------------------------------------------------
SOURCE & STORAGE:
- Battery Bank: ${batteryWh} Wh (${metrics.usableBatteryWh} Wh usable)
- Inverter Ceiling: ${inverterMaxWatts} W
- Solar Recharge: ${solarInputWatts} W (${sunHours}h sun -> +${metrics.solarDailyWh} Wh/day)

DEMAND & AUTONOMY:
- Peak Concurrent Load: ${metrics.peakWatts} W ${metrics.isOverloaded ? "[⚠️ OVERLOAD]" : "[OK]"}
- Daily Demand (incl. 15% loss): ${metrics.dailyWhDemand} Wh/day
- Net Daily Deficit: ${metrics.netDailyDrainWh} Wh/day
- Estimated Runtime: ${metrics.runtimeDays}

ACTIVE APPLIANCES (${metrics.activeCount}):
${activeLines || "None selected"}
--------------------------------------------------
ResQNet Field Microgrid & Relief Logistics`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-amber-500 via-orange-600 to-yellow-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/15 backdrop-blur-md rounded-2xl border border-white/25">
              <FaSolarPanel className="text-2xl text-yellow-100" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Emergency Power & Solar Budget</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  Blackout Microgrid
                </span>
              </div>
              <p className="text-xs text-white/85 mt-0.5">
                Calculate battery bank autonomy, solar recharge yield & medical load shedding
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
          {/* POWER BANK & SOLAR INPUTS */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs">
            <div>
              <label className="block font-bold text-amber-900 uppercase text-[10px] mb-1">
                Battery Bank (Wh)
              </label>
              <input
                type="number"
                min="100"
                step="100"
                value={batteryWh}
                onChange={(e) => setBatteryWh(Math.max(100, parseInt(e.target.value) || 100))}
                className="w-full px-3 py-1.5 rounded-xl border border-amber-200 bg-white font-bold text-gray-900"
              />
            </div>
            <div>
              <label className="block font-bold text-amber-900 uppercase text-[10px] mb-1">
                Inverter Limit (W)
              </label>
              <input
                type="number"
                min="200"
                step="100"
                value={inverterMaxWatts}
                onChange={(e) => setInverterMaxWatts(Math.max(200, parseInt(e.target.value) || 200))}
                className="w-full px-3 py-1.5 rounded-xl border border-amber-200 bg-white font-bold text-gray-900"
              />
            </div>
            <div>
              <label className="block font-bold text-amber-900 uppercase text-[10px] mb-1">
                Solar Array (W)
              </label>
              <input
                type="number"
                min="0"
                step="50"
                value={solarInputWatts}
                onChange={(e) => setSolarInputWatts(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full px-3 py-1.5 rounded-xl border border-amber-200 bg-white font-bold text-gray-900"
              />
            </div>
            <div>
              <label className="block font-bold text-amber-900 uppercase text-[10px] mb-1">
                Peak Sun Hours/Day
              </label>
              <input
                type="number"
                min="0"
                max="12"
                value={sunHours}
                onChange={(e) => setSunHours(Math.min(12, Math.max(0, parseFloat(e.target.value) || 0)))}
                className="w-full px-3 py-1.5 rounded-xl border border-amber-200 bg-white font-bold text-gray-900"
              />
            </div>
          </div>

          {/* AUTONOMY TELEMETRY CARDS */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className={`p-3.5 rounded-2xl border ${metrics.isOverloaded ? "bg-red-50 border-red-300" : "bg-gray-50 border-gray-200"}`}>
              <span className="text-[10px] font-bold uppercase text-gray-500 flex items-center justify-center gap-1">
                <FaBolt className={metrics.isOverloaded ? "text-red-600" : "text-amber-500"} /> Peak Draw
              </span>
              <p className={`text-xl font-black mt-1 ${metrics.isOverloaded ? "text-red-700" : "text-gray-900"}`}>
                {metrics.peakWatts} W
              </p>
              <span className="text-[10px] text-gray-500">Limit: {inverterMaxWatts} W</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200">
              <span className="text-[10px] font-bold uppercase text-orange-800">Daily Demand</span>
              <p className="text-xl font-black text-orange-700 mt-1">{metrics.dailyWhDemand} Wh</p>
              <span className="text-[10px] text-orange-600">Incl. 15% loss</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
              <span className="text-[10px] font-bold uppercase text-emerald-800">Solar Harvest</span>
              <p className="text-xl font-black text-emerald-700 mt-1">+{metrics.solarDailyWh} Wh</p>
              <span className="text-[10px] text-emerald-600">Daily yield</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
              <span className="text-[10px] font-bold uppercase text-blue-800 flex items-center justify-center gap-1">
                <FaBatteryFull className="text-blue-600" /> Autonomy
              </span>
              <p className="text-sm font-black text-blue-800 mt-1.5">{metrics.runtimeDays}</p>
              <span className="text-[10px] text-blue-600">{metrics.usableBatteryWh} Wh usable</span>
            </div>
          </div>

          {metrics.isOverloaded && (
            <div className="p-3.5 rounded-2xl bg-red-600 text-white text-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FaExclamationTriangle className="text-yellow-300 text-base shrink-0" />
                <span>
                  <strong className="uppercase">Inverter Overload:</strong> Concurrent watts ({metrics.peakWatts}W) exceed inverter rating ({inverterMaxWatts}W).
                </span>
              </div>
              <button
                type="button"
                onClick={shedNonCritical}
                className="px-3 py-1 rounded-xl bg-white text-red-700 font-bold hover:bg-red-50 shrink-0 transition"
              >
                Shed Non-Critical
              </button>
            </div>
          )}

          {/* APPLIANCE LOAD LIST */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wider">
                Appliance & Medical Equipment Allocation
              </h3>
              <button
                type="button"
                onClick={shedNonCritical}
                className="text-xs font-bold text-amber-700 hover:text-amber-900 transition"
              >
                Life-Safety Only (Shed Non-Critical)
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {loads.map((item) => (
                <div
                  key={item.id}
                  className={`p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs transition ${
                    item.enabled ? "bg-white border-amber-300 shadow-2xs" : "bg-gray-50 border-gray-200 opacity-70"
                  }`}
                >
                  <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={item.enabled}
                      onChange={() => toggleLoad(item.id)}
                      className="h-4 w-4 rounded text-amber-600 focus:ring-amber-500"
                    />
                    <div>
                      <span className="font-bold text-gray-900">{item.name}</span>
                      <span
                        className={`ml-2 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                          item.priority === "Critical"
                            ? "bg-red-100 text-red-800"
                            : item.priority === "Essential"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {item.priority}
                      </span>
                    </div>
                  </label>

                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-bold text-gray-700">{item.watts}W</span>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0.5"
                        max="24"
                        step="0.5"
                        value={item.hoursPerDay}
                        onChange={(e) => updateHours(item.id, parseFloat(e.target.value) || 1)}
                        className="w-14 px-2 py-1 rounded-lg border border-gray-200 text-center font-bold"
                      />
                      <span className="text-[11px] text-gray-500">h/d</span>
                    </div>
                    <span className="font-mono font-bold text-amber-700 w-16 text-right">
                      {Math.round(item.watts * item.hoursPerDay)} Wh
                    </span>
                    <button
                      type="button"
                      onClick={() => removeLoad(item.id)}
                      className="text-gray-400 hover:text-red-600 p-1 transition"
                      title="Remove load"
                    >
                      <FaTrash className="text-[11px]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ADD CUSTOM LOAD */}
          <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col sm:flex-row gap-2 text-xs">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Custom appliance (e.g. Blood Fridge)"
              className="flex-1 px-3 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min="5"
                value={customWatts}
                onChange={(e) => setCustomWatts(Math.max(5, parseInt(e.target.value) || 5))}
                className="w-20 px-2.5 py-2 rounded-xl border border-gray-200 bg-white text-center font-bold"
                title="Watts"
              />
              <input
                type="number"
                min="1"
                max="24"
                value={customHours}
                onChange={(e) => setCustomHours(Math.min(24, Math.max(1, parseInt(e.target.value) || 1)))}
                className="w-16 px-2.5 py-2 rounded-xl border border-gray-200 bg-white text-center font-bold"
                title="Hours per day"
              />
              <button
                type="button"
                onClick={addCustomLoad}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center gap-1 transition"
              >
                <FaPlus /> Add
              </button>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyPowerManifest}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition active:scale-95"
            >
              {copied ? <FaCheck /> : <FaCopy />}
              <span>{copied ? "Power Budget Copied!" : "Copy Power Budget"}</span>
            </button>
            <button
              type="button"
              onClick={resetDefaults}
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
