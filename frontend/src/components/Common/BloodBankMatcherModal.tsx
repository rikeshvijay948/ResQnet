import { useState, useEffect, useMemo } from "react";
import {
  FaTimes,
  FaTint,
  FaHospital,
  FaPlus,
  FaMinus,
  FaCopy,
  FaCheck,
  FaRedo,
  FaExclamationTriangle,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

type BloodGroup = "O-" | "O+" | "A-" | "A+" | "B-" | "B+" | "AB-" | "AB+";

const BLOOD_GROUPS: BloodGroup[] = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];

// Packed Red Blood Cells (PRBC) safe donor compatibility map
const PRBC_COMPATIBILITY: Record<BloodGroup, BloodGroup[]> = {
  "O-": ["O-"],
  "O+": ["O-", "O+"],
  "A-": ["O-", "A-"],
  "A+": ["O-", "O+", "A-", "A+"],
  "B-": ["O-", "B-"],
  "B+": ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
};

// Fresh Frozen Plasma (FFP) safe donor compatibility map
const PLASMA_COMPATIBILITY: Record<BloodGroup, BloodGroup[]> = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  "O+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A-", "A+", "AB-", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B-", "B+", "AB-", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB-", "AB+"],
};

const DEFAULT_INVENTORY: Record<BloodGroup, number> = {
  "O-": 4,
  "O+": 18,
  "A-": 5,
  "A+": 14,
  "B-": 3,
  "B+": 16,
  "AB-": 2,
  "AB+": 9,
};

export default function BloodBankMatcherModal({ isOpen, onClose }: Props) {
  const [recipientType, setRecipientType] = useState<BloodGroup>("O-");
  const [componentMode, setComponentMode] = useState<"PRBC" | "PLASMA">("PRBC");
  const [hospitalUnit, setHospitalUnit] = useState("District Trauma Center — ER Bay 2");
  const [unitsRequested, setUnitsRequested] = useState(4);

  const [inventory, setInventory] = useState<Record<BloodGroup, number>>(() => {
    const saved = localStorage.getItem("resqnet_blood_bank_v1");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_INVENTORY;
      }
    }
    return DEFAULT_INVENTORY;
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

  const persistInventory = (next: Record<BloodGroup, number>) => {
    setInventory(next);
    localStorage.setItem("resqnet_blood_bank_v1", JSON.stringify(next));
  };

  const adjustUnit = (group: BloodGroup, delta: number) => {
    const nextVal = Math.max(0, (inventory[group] || 0) + delta);
    persistInventory({ ...inventory, [group]: nextVal });
  };

  const resetInventory = () => {
    persistInventory(DEFAULT_INVENTORY);
  };

  const compatibleDonors = useMemo(() => {
    return componentMode === "PRBC"
      ? PRBC_COMPATIBILITY[recipientType]
      : PLASMA_COMPATIBILITY[recipientType];
  }, [recipientType, componentMode]);

  const totalCompatibleUnits = useMemo(() => {
    return compatibleDonors.reduce((sum, grp) => sum + (inventory[grp] || 0), 0);
  }, [compatibleDonors, inventory]);

  const copyBloodRequisition = () => {
    const stockSummary = compatibleDonors
      .map((grp) => `${grp}: ${inventory[grp] || 0} units`)
      .join(" | ");

    const text = `🩸 RESQNET MASS-CASUALTY BLOOD REQUISITION
Timestamp: ${new Date().toLocaleString()}
--------------------------------------------------
RECEIVING FACILITY: ${hospitalUnit}
PATIENT BLOOD GROUP: ${recipientType}
TRANSFUSION COMPONENT: ${componentMode === "PRBC" ? "Packed Red Blood Cells (PRBC)" : "Fresh Frozen Plasma (FFP)"}
UNITS REQUESTED: ${unitsRequested} units

COMPATIBLE DONOR TYPES: ${compatibleDonors.join(", ")}
AVAILABLE COMPATIBLE STOCK (${totalCompatibleUnits} units total):
${stockSummary}

${
  totalCompatibleUnits < unitsRequested
    ? "🚨 CRITICAL SHORTAGE ALERT: Urgent donor mobilization required!"
    : "✅ Compatible stock confirmed ready for cold-chain dispatch."
}
--------------------------------------------------
ResQNet Trauma Blood Bank Coordinator`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  const isShortage = totalCompatibleUnits < unitsRequested;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-rose-700 via-red-700 to-crimson-800 bg-red-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/15 backdrop-blur-md rounded-2xl border border-white/25">
              <FaTint className="text-2xl text-rose-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Blood Bank & Donor Compatibility</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  Trauma Supply
                </span>
              </div>
              <p className="text-xs text-white/85 mt-0.5">
                Cross-match ABO/Rh emergency compatibility & manage cold-chain blood bank reserves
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
          {/* RECIPIENT & COMPONENT SELECTOR */}
          <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-3 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="block font-bold text-rose-900 uppercase text-[10px] mb-1.5">
                  Select Casualty Blood Group (Recipient)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {BLOOD_GROUPS.map((grp) => (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setRecipientType(grp)}
                      className={`px-3 py-1.5 rounded-xl font-mono font-black border transition ${
                        recipientType === grp
                          ? "bg-red-700 text-white border-red-700 shadow-xs"
                          : "bg-white text-gray-800 border-rose-200 hover:bg-rose-100/50"
                      }`}
                    >
                      {grp}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block font-bold text-rose-900 uppercase text-[10px] mb-1.5">
                  Blood Component
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setComponentMode("PRBC")}
                    className={`px-3 py-1.5 rounded-xl font-bold border transition ${
                      componentMode === "PRBC"
                        ? "bg-gray-900 text-white border-gray-900"
                        : "bg-white text-gray-700 border-rose-200"
                    }`}
                  >
                    Red Cells (PRBC)
                  </button>
                  <button
                    type="button"
                    onClick={() => setComponentMode("PLASMA")}
                    className={`px-3 py-1.5 rounded-xl font-bold border transition ${
                      componentMode === "PLASMA"
                        ? "bg-gray-900 text-white border-gray-900"
                        : "bg-white text-gray-700 border-rose-200"
                    }`}
                  >
                    Plasma (FFP)
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-rose-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold text-rose-900">Safe Compatible Donors: </span>
                <span className="font-mono font-black text-emerald-700">
                  {compatibleDonors.join(" • ")}
                </span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                  isShortage ? "bg-red-600 text-white" : "bg-emerald-600 text-white"
                }`}
              >
                {totalCompatibleUnits} Compatible Units Ready
              </span>
            </div>
          </div>

          {isShortage && (
            <div className="p-3.5 rounded-2xl bg-red-600 text-white text-xs flex items-center gap-2.5 shadow-sm">
              <FaExclamationTriangle className="text-yellow-300 text-base shrink-0" />
              <span>
                <strong>RESERVE DEFICIT:</strong> Compatible stock ({totalCompatibleUnits} units) is below the requested {unitsRequested} units for <strong>{recipientType}</strong>. Trigger walk-in donor mobilization.
              </span>
            </div>
          )}

          {/* REGIONAL BLOOD INVENTORY GRID */}
          <div>
            <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <FaHospital className="text-red-600" />
              Regional Cold-Chain Blood Bank Stock
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {BLOOD_GROUPS.map((grp) => {
                const count = inventory[grp] || 0;
                const isCompatible = compatibleDonors.includes(grp);
                const isLow = count <= 3;

                return (
                  <div
                    key={grp}
                    className={`p-3.5 rounded-2xl border transition flex flex-col justify-between ${
                      isCompatible
                        ? "bg-emerald-50/70 border-emerald-300 shadow-2xs"
                        : "bg-gray-50 border-gray-200 opacity-75"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-lg font-black text-gray-900">{grp}</span>
                      {isCompatible ? (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-black uppercase">
                          Match
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold text-gray-400 uppercase">Hold</span>
                      )}
                    </div>

                    <div className="my-2 text-center">
                      <span className={`text-2xl font-black ${isLow ? "text-red-600" : "text-gray-900"}`}>
                        {count}
                      </span>
                      <span className="text-[10px] text-gray-500 block">
                        {isLow ? "LOW STOCK" : "units avail."}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustUnit(grp, -1)}
                        disabled={count === 0}
                        className="flex-1 py-1 rounded-lg bg-white border border-gray-200 hover:bg-red-50 disabled:opacity-40 text-red-700 font-bold text-xs flex items-center justify-center"
                        title="Dispatch 1 unit"
                      >
                        <FaMinus className="text-[9px]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustUnit(grp, 1)}
                        className="flex-1 py-1 rounded-lg bg-white border border-gray-200 hover:bg-emerald-50 text-emerald-700 font-bold text-xs flex items-center justify-center"
                        title="Receive 1 unit"
                      >
                        <FaPlus className="text-[9px]" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* HOSPITAL REQUISITION DETAILS */}
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                Receiving Hospital / Trauma Bay
              </label>
              <input
                type="text"
                value={hospitalUnit}
                onChange={(e) => setHospitalUnit(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-semibold"
              />
            </div>
            <div>
              <label className="block font-bold text-gray-600 uppercase text-[10px] mb-1">
                Units Requested
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={unitsRequested}
                onChange={(e) => setUnitsRequested(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-center font-bold"
              />
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyBloodRequisition}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-xs shadow-xs transition active:scale-95"
            >
              {copied ? <FaCheck /> : <FaCopy />}
              <span>{copied ? "Requisition Copied!" : "Copy Blood Dispatch Requisition"}</span>
            </button>
            <button
              type="button"
              onClick={resetInventory}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-gray-600 text-xs font-semibold transition"
              title="Reset sample inventory"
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
