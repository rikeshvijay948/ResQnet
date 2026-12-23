import { useState, useEffect, useMemo } from "react";
import {
  FaTimes,
  FaTruck,
  FaGasPump,
  FaRoute,
  FaPlus,
  FaTrash,
  FaCopy,
  FaCheck,
  FaExclamationTriangle,
  FaRedo,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface ConvoyVehicle {
  id: string;
  callsign: string;
  role: string;
  cargoTons: number;
}

const DEFAULT_FLEET: ConvoyVehicle[] = [
  { id: "cv-1", callsign: "SCOUT-01", role: "Lead Recon & Chainsaw Clearance 4x4", cargoTons: 0.8 },
  { id: "cv-2", callsign: "MED-02", role: "Mobile Trauma & Ambulance Unit", cargoTons: 1.5 },
  { id: "cv-3", callsign: "WATER-03", role: "Potable Water Bowser (6,000L)", cargoTons: 6.0 },
  { id: "cv-4", callsign: "LOG-04", role: "Dry Rations & Solar Kits (10T Truck)", cargoTons: 8.5 },
  { id: "cv-5", callsign: "TOW-05", role: "Rear Heavy Recovery & Winch Escort", cargoTons: 2.0 },
];

export default function ConvoyPlannerModal({ isOpen, onClose }: Props) {
  const [distanceKm, setDistanceKm] = useState<number>(85);
  const [roundTrip, setRoundTrip] = useState<boolean>(true);
  const [terrainMode, setTerrainMode] = useState<"highway" | "flood_detour" | "mountain">("flood_detour");
  const [avgSpeedKmh, setAvgSpeedKmh] = useState<number>(35);
  const [fuelEconomyKmL, setFuelEconomyKmL] = useState<number>(4.5);
  const [tankCapacityL, setTankCapacityL] = useState<number>(120);

  const [fleet, setFleet] = useState<ConvoyVehicle[]>(() => {
    const saved = localStorage.getItem("resqnet_convoy_roster_v1");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_FLEET;
      }
    }
    return DEFAULT_FLEET;
  });

  const [newCallsign, setNewCallsign] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newCargo, setNewCargo] = useState(2.5);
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

  const persistFleet = (next: ConvoyVehicle[]) => {
    setFleet(next);
    localStorage.setItem("resqnet_convoy_roster_v1", JSON.stringify(next));
  };

  const addVehicle = () => {
    if (!newCallsign.trim() || !newRole.trim()) return;
    const item: ConvoyVehicle = {
      id: "cv-" + Date.now(),
      callsign: newCallsign.trim().toUpperCase(),
      role: newRole.trim(),
      cargoTons: Math.max(0, newCargo),
    };
    persistFleet([...fleet, item]);
    setNewCallsign("");
    setNewRole("");
  };

  const removeVehicle = (id: string) => {
    persistFleet(fleet.filter((v) => v.id !== id));
  };

  const resetDefaults = () => {
    persistFleet(DEFAULT_FLEET);
  };

  const metrics = useMemo(() => {
    const terrainFactor =
      terrainMode === "highway" ? 1.0 : terrainMode === "flood_detour" ? 1.35 : 1.6;
    const totalMissionKm = distanceKm * (roundTrip ? 2 : 1);
    const transitHoursOneWay = distanceKm / Math.max(10, avgSpeedKmh);
    const fuelBurnPerVehicleL = Number(((totalMissionKm / Math.max(1, fuelEconomyKmL)) * terrainFactor).toFixed(1));
    const fuelWithReserveL = Math.ceil(fuelBurnPerVehicleL * 1.3); // 30% emergency idling/detour reserve
    const tankDeficitL = Math.max(0, fuelWithReserveL - tankCapacityL);
    const extraJerrycans = Math.ceil(tankDeficitL / 20);
    const totalCargoTons = Number(fleet.reduce((acc, v) => acc + v.cargoTons, 0).toFixed(1));
    const recommendedSpacingM = terrainMode === "highway" ? 50 : 100;

    return {
      totalMissionKm,
      transitHoursOneWay: transitHoursOneWay.toFixed(1),
      fuelBurnPerVehicleL,
      fuelWithReserveL,
      tankDeficitL,
      extraJerrycans,
      totalCargoTons,
      recommendedSpacingM,
    };
  }, [distanceKm, roundTrip, terrainMode, avgSpeedKmh, fuelEconomyKmL, tankCapacityL, fleet]);

  const copyMovementOrder = () => {
    const rosterLines = fleet
      .map((v, idx) => `#${idx + 1} [${v.callsign}] ${v.role} (${v.cargoTons} T)`)
      .join("\n");

    const text = `🚛 RESQNET RELIEF CONVOY MOVEMENT ORDER
Issued: ${new Date().toLocaleString()}
--------------------------------------------------
ROUTE & AUTONOMY TELEMETRY:
- One-Way Distance: ${distanceKm} km (Total Planned: ${metrics.totalMissionKm} km)
- Terrain Factor: ${terrainMode.toUpperCase()} | Est. Transit: ${metrics.transitHoursOneWay} hrs one-way
- Recommended Convoy Spacing: ${metrics.recommendedSpacingM} meters between vehicles
- Fuel Required w/ 30% Reserve: ${metrics.fuelWithReserveL} L / vehicle
- Extra 20L Jerrycans Needed per Vehicle: ${metrics.extraJerrycans} cans

CONVOY ORDER OF MARCH (${fleet.length} Vehicles | ${metrics.totalCargoTons} Tons Total):
${rosterLines}
--------------------------------------------------
ResQNet Disaster Supply Convoy Logistics`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-emerald-700 via-green-700 to-teal-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/15 backdrop-blur-md rounded-2xl border border-white/25">
              <FaTruck className="text-2xl text-emerald-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Relief Convoy & Fuel Range Planner</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  Fleet Ops
                </span>
              </div>
              <p className="text-xs text-white/85 mt-0.5">
                Calculate diesel reserve margins, blackout convoy spacing & vehicle order of march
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
          {/* ROUTE PARAMETERS */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block font-bold text-emerald-950 uppercase text-[10px] mb-1">
                One-Way Dist (km)
              </label>
              <input
                type="number"
                min="5"
                max="1500"
                value={distanceKm}
                onChange={(e) => setDistanceKm(Math.max(5, parseInt(e.target.value) || 5))}
                className="w-full px-3 py-1.5 rounded-xl border border-emerald-200 bg-white font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-emerald-950 uppercase text-[10px] mb-1">
                Convoy Speed (km/h)
              </label>
              <input
                type="number"
                min="10"
                max="90"
                value={avgSpeedKmh}
                onChange={(e) => setAvgSpeedKmh(Math.max(10, parseInt(e.target.value) || 10))}
                className="w-full px-3 py-1.5 rounded-xl border border-emerald-200 bg-white font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-emerald-950 uppercase text-[10px] mb-1">
                Mileage (km/L)
              </label>
              <input
                type="number"
                min="1"
                max="20"
                step="0.5"
                value={fuelEconomyKmL}
                onChange={(e) => setFuelEconomyKmL(Math.max(1, parseFloat(e.target.value) || 1))}
                className="w-full px-3 py-1.5 rounded-xl border border-emerald-200 bg-white font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-emerald-950 uppercase text-[10px] mb-1">
                Tank Capacity (L)
              </label>
              <input
                type="number"
                min="30"
                max="600"
                step="10"
                value={tankCapacityL}
                onChange={(e) => setTankCapacityL(Math.max(30, parseInt(e.target.value) || 30))}
                className="w-full px-3 py-1.5 rounded-xl border border-emerald-200 bg-white font-bold"
              />
            </div>

            <div className="col-span-2 sm:col-span-3 flex flex-wrap gap-1.5 items-center pt-1">
              {(
                [
                  { id: "highway", label: "Paved Highway (1.0x)" },
                  { id: "flood_detour", label: "Flood Detour / Mud (+35%)" },
                  { id: "mountain", label: "Mountain Landslide (+60%)" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTerrainMode(t.id)}
                  className={`px-3 py-1.5 rounded-xl font-bold border transition ${
                    terrainMode === t.id
                      ? "bg-emerald-700 text-white border-emerald-700"
                      : "bg-white text-gray-700 border-emerald-200 hover:bg-emerald-100/50"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 font-bold text-emerald-950 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={roundTrip}
                onChange={(e) => setRoundTrip(e.target.checked)}
                className="rounded text-emerald-600"
              />
              <span>Round-Trip Fuel</span>
            </label>
          </div>

          {/* METRICS ROW */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
              <span className="text-[10px] font-bold uppercase text-gray-500 flex items-center justify-center gap-1">
                <FaRoute className="text-emerald-600" /> Transit ETA
              </span>
              <p className="text-xl font-black text-gray-900 mt-1">{metrics.transitHoursOneWay} hrs</p>
              <span className="text-[10px] text-gray-500">{metrics.totalMissionKm} km mission</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
              <span className="text-[10px] font-bold uppercase text-amber-800 flex items-center justify-center gap-1">
                <FaGasPump className="text-amber-600" /> Fuel + 30% Res
              </span>
              <p className="text-xl font-black text-amber-800 mt-1">{metrics.fuelWithReserveL} L</p>
              <span className="text-[10px] text-amber-700">per truck ({metrics.fuelBurnPerVehicleL}L base)</span>
            </div>

            <div className={`p-3.5 rounded-2xl border ${metrics.extraJerrycans > 0 ? "bg-red-50 border-red-300" : "bg-emerald-50 border-emerald-200"}`}>
              <span className="text-[10px] font-bold uppercase text-gray-700">Extra 20L Cans</span>
              <p className={`text-xl font-black mt-1 ${metrics.extraJerrycans > 0 ? "text-red-700" : "text-emerald-700"}`}>
                {metrics.extraJerrycans} cans
              </p>
              <span className="text-[10px] text-gray-500">
                {metrics.extraJerrycans > 0 ? `+${metrics.tankDeficitL}L deficit` : "Fits main tank"}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
              <span className="text-[10px] font-bold uppercase text-blue-800">Safe Spacing</span>
              <p className="text-xl font-black text-blue-800 mt-1">{metrics.recommendedSpacingM} m</p>
              <span className="text-[10px] text-blue-600">Total Cargo: {metrics.totalCargoTons} T</span>
            </div>
          </div>

          {metrics.extraJerrycans > 0 && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-center gap-2.5">
              <FaExclamationTriangle className="text-amber-600 text-base shrink-0" />
              <span>
                <strong>Refuel Warning:</strong> Total round-trip + 30% safety reserve ({metrics.fuelWithReserveL} L) exceeds main tank ({tankCapacityL} L). Load <strong>{metrics.extraJerrycans} x 20L diesel jerrycans</strong> per vehicle before departure.
              </span>
            </div>
          )}

          {/* VEHICLE MARCH ROSTER */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wider">
              Order of March ({fleet.length} Units)
            </h3>

            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {fleet.map((veh, idx) => (
                <div
                  key={veh.id}
                  className="p-3 rounded-xl border border-gray-200 bg-white flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 font-black flex items-center justify-center text-[11px]">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-gray-900">{veh.callsign}</span>
                        <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-bold text-[10px]">
                          {veh.cargoTons} T
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-600">{veh.role}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeVehicle(veh.id)}
                    className="text-gray-400 hover:text-red-600 p-1 transition"
                    title="Remove vehicle"
                  >
                    <FaTrash className="text-[11px]" />
                  </button>
                </div>
              ))}
            </div>

            {/* ADD VEHICLE */}
            <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col sm:flex-row gap-2 text-xs">
              <input
                type="text"
                value={newCallsign}
                onChange={(e) => setNewCallsign(e.target.value)}
                placeholder="Callsign (e.g. FUEL-06)"
                className="sm:w-36 px-3 py-1.5 rounded-xl border border-gray-200 bg-white font-mono font-bold"
              />
              <input
                type="text"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                placeholder="Role / Cargo Description"
                className="flex-1 px-3 py-1.5 rounded-xl border border-gray-200 bg-white"
              />
              <input
                type="number"
                min="0"
                step="0.5"
                value={newCargo}
                onChange={(e) => setNewCargo(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-20 px-2.5 py-1.5 rounded-xl border border-gray-200 bg-white text-center font-bold"
                title="Cargo Tons"
              />
              <button
                type="button"
                onClick={addVehicle}
                className="px-4 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold flex items-center justify-center gap-1 transition"
              >
                <FaPlus className="text-[10px]" /> Add Unit
              </button>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyMovementOrder}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition active:scale-95"
            >
              {copied ? <FaCheck /> : <FaCopy />}
              <span>{copied ? "Movement Order Copied!" : "Copy Convoy Movement Order"}</span>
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
