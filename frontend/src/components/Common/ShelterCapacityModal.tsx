import { useState, useEffect, useMemo } from "react";
import {
  FaTimes,
  FaBed,
  FaSearch,
  FaPlus,
  FaMinus,
  FaCopy,
  FaCheck,
  FaWheelchair,
  FaBolt,
  FaTint,
  FaRedo,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface ShelterUnit {
  id: string;
  name: string;
  sector: string;
  totalBeds: number;
  occupiedBeds: number;
  accessibleCotsOpen: number;
  isolationBedsOpen: number;
  powerHours: number;
  waterDays: number;
  petsAllowed: boolean;
  updatedAt: string;
}

const DEFAULT_SHELTERS: ShelterUnit[] = [
  {
    id: "sh-1",
    name: "St. Xavier Relief Auditorium",
    sector: "Sector 2 (High Ground)",
    totalBeds: 180,
    occupiedBeds: 124,
    accessibleCotsOpen: 9,
    isolationBedsOpen: 4,
    powerHours: 48,
    waterDays: 5,
    petsAllowed: true,
    updatedAt: "Just now",
  },
  {
    id: "sh-2",
    name: "Municipal Sports Complex",
    sector: "Sector 5 (East Hub)",
    totalBeds: 320,
    occupiedBeds: 298,
    accessibleCotsOpen: 3,
    isolationBedsOpen: 2,
    powerHours: 22,
    waterDays: 3,
    petsAllowed: false,
    updatedAt: "12m ago",
  },
  {
    id: "sh-3",
    name: "North Hill Polytechnic Hostel",
    sector: "Sector 1 (Ridge Zone)",
    totalBeds: 140,
    occupiedBeds: 62,
    accessibleCotsOpen: 14,
    isolationBedsOpen: 6,
    powerHours: 72,
    waterDays: 7,
    petsAllowed: true,
    updatedAt: "5m ago",
  },
  {
    id: "sh-4",
    name: "Central Civic Medical Camp",
    sector: "Sector 4 (Hospital Annex)",
    totalBeds: 90,
    occupiedBeds: 90,
    accessibleCotsOpen: 0,
    isolationBedsOpen: 1,
    powerHours: 96,
    waterDays: 6,
    petsAllowed: false,
    updatedAt: "18m ago",
  },
];

export default function ShelterCapacityModal({ isOpen, onClose }: Props) {
  const [shelters, setShelters] = useState<ShelterUnit[]>(() => {
    const saved = localStorage.getItem("resqnet_shelter_capacity_v1");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_SHELTERS;
      }
    }
    return DEFAULT_SHELTERS;
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState<"all" | "open" | "full">("all");
  const [showAddForm, setShowAddForm] = useState(false);

  const [newName, setNewName] = useState("");
  const [newSector, setNewSector] = useState("");
  const [newTotalBeds, setNewTotalBeds] = useState(100);
  const [newOccupied, setNewOccupied] = useState(20);
  const [newAccessible, setNewAccessible] = useState(6);
  const [newPetsAllowed, setNewPetsAllowed] = useState(true);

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

  const persistShelters = (updated: ShelterUnit[]) => {
    setShelters(updated);
    localStorage.setItem("resqnet_shelter_capacity_v1", JSON.stringify(updated));
  };

  const adjustOccupancy = (id: string, delta: number) => {
    const updated = shelters.map((sh) => {
      if (sh.id !== id) return sh;
      const nextOccupied = Math.min(sh.totalBeds, Math.max(0, sh.occupiedBeds + delta));
      return {
        ...sh,
        occupiedBeds: nextOccupied,
        updatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
    });
    persistShelters(updated);
  };

  const handleAddShelter = () => {
    if (!newName.trim() || !newSector.trim()) return;
    const added: ShelterUnit = {
      id: "sh-" + Date.now(),
      name: newName.trim(),
      sector: newSector.trim(),
      totalBeds: Math.max(10, newTotalBeds),
      occupiedBeds: Math.min(newTotalBeds, Math.max(0, newOccupied)),
      accessibleCotsOpen: Math.max(0, newAccessible),
      isolationBedsOpen: 2,
      powerHours: 36,
      waterDays: 4,
      petsAllowed: newPetsAllowed,
      updatedAt: "Just added",
    };
    persistShelters([added, ...shelters]);
    setNewName("");
    setNewSector("");
    setShowAddForm(false);
  };

  const resetDefaults = () => {
    persistShelters(DEFAULT_SHELTERS);
  };

  const filteredShelters = useMemo(() => {
    return shelters.filter((sh) => {
      const openBeds = Math.max(0, sh.totalBeds - sh.occupiedBeds);
      const matchesAvail =
        availabilityFilter === "all" ||
        (availabilityFilter === "open" && openBeds > 0) ||
        (availabilityFilter === "full" && openBeds === 0);
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        sh.name.toLowerCase().includes(q) ||
        sh.sector.toLowerCase().includes(q);
      return matchesAvail && matchesQuery;
    });
  }, [shelters, availabilityFilter, searchQuery]);

  const summary = useMemo(() => {
    const totalCap = shelters.reduce((acc, s) => acc + s.totalBeds, 0);
    const totalOcc = shelters.reduce((acc, s) => acc + s.occupiedBeds, 0);
    const openGeneral = Math.max(0, totalCap - totalOcc);
    const openAccessible = shelters.reduce((acc, s) => acc + s.accessibleCotsOpen, 0);
    const openIsolation = shelters.reduce((acc, s) => acc + s.isolationBedsOpen, 0);
    return { totalCap, totalOcc, openGeneral, openAccessible, openIsolation };
  }, [shelters]);

  const copySitRep = () => {
    const lines = shelters.map((sh) => {
      const open = Math.max(0, sh.totalBeds - sh.occupiedBeds);
      return `- ${sh.name} (${sh.sector}): ${open}/${sh.totalBeds} open beds | Accessible Cots: ${sh.accessibleCotsOpen} | Power: ${sh.powerHours}h | Water: ${sh.waterDays}d`;
    });
    const text = `🏕️ RESQNET SHELTER BED CAPACITY SITREP
Updated: ${new Date().toLocaleString()}
--------------------------------------------------
NETWORK TOTALS:
- Open General Beds: ${summary.openGeneral} of ${summary.totalCap}
- Accessible / Elderly Cots Open: ${summary.openAccessible}
- Medical Isolation Slots Open: ${summary.openIsolation}

FACILITY BREAKDOWN:
${lines.join("\n")}
--------------------------------------------------
ResQNet Relief Shelter Logistics Sentinel`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <FaBed className="text-2xl text-emerald-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Shelter Bed Capacity & Intake</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  Live Roster
                </span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                Track open relief beds, accessible elderly cots, medical isolation & utility reserves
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
          {/* NETWORK SUMMARY METRICS */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
              <span className="text-[10px] font-bold uppercase text-emerald-700">Open Beds</span>
              <p className="text-2xl font-black text-emerald-800 mt-0.5">{summary.openGeneral}</p>
              <span className="text-[10px] text-emerald-600">of {summary.totalCap} total</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
              <span className="text-[10px] font-bold uppercase text-blue-700">Wheelchair / Elderly</span>
              <p className="text-2xl font-black text-blue-800 mt-0.5">{summary.openAccessible}</p>
              <span className="text-[10px] text-blue-600">accessible cots free</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200">
              <span className="text-[10px] font-bold uppercase text-purple-700">Med Isolation</span>
              <p className="text-2xl font-black text-purple-800 mt-0.5">{summary.openIsolation}</p>
              <span className="text-[10px] text-purple-600">quarantine slots</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
              <span className="text-[10px] font-bold uppercase text-gray-600">Network Load</span>
              <p className="text-2xl font-black text-gray-800 mt-0.5">
                {summary.totalCap > 0 ? Math.round((summary.totalOcc / summary.totalCap) * 100) : 0}%
              </p>
              <span className="text-[10px] text-gray-500">{summary.totalOcc} sheltered</span>
            </div>
          </div>

          {/* SEARCH, FILTERS & ACTIONS */}
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3.5 top-3 text-gray-400 text-xs" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shelter name or sector..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(["all", "open", "full"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setAvailabilityFilter(f)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize border transition ${
                    availabilityFilter === f
                      ? "bg-emerald-700 text-white border-emerald-700"
                      : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  {f === "all" ? "All Camps" : f === "open" ? "Open Beds" : "At Capacity"}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setShowAddForm(!showAddForm)}
                className="px-3 py-1.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1 transition"
              >
                <FaPlus className="text-[10px]" /> Add Camp
              </button>
            </div>
          </div>

          {/* ADD SHELTER FORM */}
          {showAddForm && (
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Camp / School Name"
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <input
                type="text"
                value={newSector}
                onChange={(e) => setNewSector(e.target.value)}
                placeholder="Sector / Elevation (e.g. Sector 6)"
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  min="10"
                  value={newTotalBeds}
                  onChange={(e) => setNewTotalBeds(Math.max(10, parseInt(e.target.value) || 10))}
                  placeholder="Total Beds"
                  className="w-1/2 px-2.5 py-2 rounded-xl border border-gray-200 bg-white text-center font-bold"
                  title="Total Bed Capacity"
                />
                <input
                  type="number"
                  min="0"
                  value={newOccupied}
                  onChange={(e) => setNewOccupied(Math.max(0, parseInt(e.target.value) || 0))}
                  placeholder="Occupied"
                  className="w-1/2 px-2.5 py-2 rounded-xl border border-gray-200 bg-white text-center font-bold"
                  title="Currently Occupied"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-[11px] font-semibold text-gray-700">Accessible Cots:</label>
                <input
                  type="number"
                  min="0"
                  value={newAccessible}
                  onChange={(e) => setNewAccessible(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-16 px-2 py-1 rounded-lg border border-gray-200 bg-white text-center font-bold"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newPetsAllowed}
                  onChange={(e) => setNewPetsAllowed(e.target.checked)}
                  className="rounded text-emerald-600"
                />
                <span>Pet-Friendly Intake</span>
              </label>
              <button
                type="button"
                onClick={handleAddShelter}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition"
              >
                Save Shelter Camp
              </button>
            </div>
          )}

          {/* SHELTER CARDS LIST */}
          <div className="space-y-3">
            {filteredShelters.map((sh) => {
              const openBeds = Math.max(0, sh.totalBeds - sh.occupiedBeds);
              const pct = Math.min(100, Math.round((sh.occupiedBeds / sh.totalBeds) * 100));
              const isFull = openBeds === 0;
              const isHigh = pct >= 85 && !isFull;

              return (
                <div
                  key={sh.id}
                  className="p-4 rounded-2xl border border-gray-200 bg-white shadow-2xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-bold text-gray-900">{sh.name}</h4>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            isFull
                              ? "bg-red-100 text-red-700"
                              : isHigh
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {isFull ? "FULL" : `${openBeds} BEDS OPEN`}
                        </span>
                        {sh.petsAllowed && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700">
                            🐾 Pets OK
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {sh.sector} • Updated {sh.updatedAt}
                      </p>
                    </div>

                    {/* QUICK INTAKE / DISCHARGE STEPPERS */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustOccupancy(sh.id, -1)}
                        className="px-2.5 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold flex items-center gap-1 transition"
                        title="Check out / release 1 bed"
                      >
                        <FaMinus className="text-[10px]" /> Checkout
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustOccupancy(sh.id, 1)}
                        disabled={isFull}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1 transition"
                        title="Admit 1 evacuee"
                      >
                        <FaPlus className="text-[10px]" /> Admit +1
                      </button>
                    </div>
                  </div>

                  {/* CAPACITY PROGRESS BAR */}
                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-gray-600 mb-1">
                      <span>Occupancy: {sh.occupiedBeds} / {sh.totalBeds} beds</span>
                      <span>{pct}% filled</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          isFull ? "bg-red-600" : isHigh ? "bg-amber-500" : "bg-emerald-600"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* UTILITY & ACCESSIBILITY TAGS */}
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-600 pt-1 border-t border-gray-100">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <FaWheelchair className="text-blue-600" />
                      Accessible Cots: <strong className="text-gray-900">{sh.accessibleCotsOpen}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium">
                      <FaBolt className="text-amber-500" />
                      Generator Backup: <strong className="text-gray-900">{sh.powerHours}h</strong>
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium">
                      <FaTint className="text-cyan-600" />
                      Potable Water: <strong className="text-gray-900">{sh.waterDays} days</strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copySitRep}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition active:scale-95"
            >
              {copied ? <FaCheck className="text-white" /> : <FaCopy />}
              <span>{copied ? "SitRep Copied!" : "Copy Shelter SitRep"}</span>
            </button>
            <button
              type="button"
              onClick={resetDefaults}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-gray-600 text-xs font-semibold transition"
              title="Reset sample camp roster"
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
