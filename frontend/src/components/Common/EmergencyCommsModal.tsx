import { useState, useEffect, useMemo } from "react";
import {
  FaTimes,
  FaBroadcastTower,
  FaSearch,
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

interface RadioChannel {
  id: string;
  service: string;
  frequency: string;
  mode: string;
  category: "HAM / EmComm" | "Marine & Air" | "PMR / Mesh" | "Weather";
  usage: string;
}

interface NetLogEntry {
  id: string;
  timestamp: string;
  callsign: string;
  freq: string;
  rst: string;
  notes: string;
}

const RADIO_CHANNELS: RadioChannel[] = [
  {
    id: "ham-2m-call",
    service: "Amateur 2m National Disaster Simplex",
    frequency: "145.500 MHz",
    mode: "FM (No Tone)",
    category: "HAM / EmComm",
    usage: "Primary VHF line-of-sight calling frequency for HAM volunteer disaster nets.",
  },
  {
    id: "ham-70cm-call",
    service: "Amateur 70cm Urban Rubble Simplex",
    frequency: "433.500 MHz",
    mode: "FM",
    category: "HAM / EmComm",
    usage: "High urban concrete penetration for close-range SAR teams inside structures.",
  },
  {
    id: "ham-40m-hf",
    service: "HF 40m Regional NVIS Emergency Net",
    frequency: "7.090 MHz",
    mode: "LSB",
    category: "HAM / EmComm",
    usage: "Near-Vertical Incidence Skywave (0–500 km) bridging collapsed mountain valleys.",
  },
  {
    id: "aprs-144",
    service: "APRS Telemetry & GPS Beacon",
    frequency: "144.800 MHz",
    mode: "AFSK 1200",
    category: "HAM / EmComm",
    usage: "Automated packet GPS coordinates and short emergency SMS telemetry.",
  },
  {
    id: "marine-ch16",
    service: "International Maritime Distress (Ch 16)",
    frequency: "156.800 MHz",
    mode: "FM",
    category: "Marine & Air",
    usage: "Coast Guard, flood rescue boats & coastal cyclone distress watch (Safety/Distress only).",
  },
  {
    id: "air-guard",
    service: "International Aeronautical Guard",
    frequency: "121.500 MHz",
    mode: "AM",
    category: "Marine & Air",
    usage: "Emergency ELT homing & distress relay with overflying MEDEVAC aircraft.",
  },
  {
    id: "pmr-ch1",
    service: "PMR446 License-Free SAR Ch 1 / Ch 8",
    frequency: "446.006 MHz",
    mode: "FM (CTCSS 88.5)",
    category: "PMR / Mesh",
    usage: "Citizen neighborhood watch & handheld FRS/PMR family evacuation radios.",
  },
  {
    id: "lora-mesh-in",
    service: "Meshtastic / LoRa Sub-GHz ISM Grid",
    frequency: "865.200 MHz",
    mode: "LoRa LongFast",
    category: "PMR / Mesh",
    usage: "Off-grid encrypted text mesh relay across solar repeater nodes (India 865-867 MHz).",
  },
  {
    id: "wx-cyclone",
    service: "Maritime / IMD Cyclone Warning Broadcast",
    frequency: "162.550 MHz",
    mode: "NFM / NAVTEX",
    category: "Weather",
    usage: "Continuous storm surge, wind shear, and barometric advisory telemetry.",
  },
];

const NATO_PHONETIC: Record<string, string> = {
  A: "Alfa", B: "Bravo", C: "Charlie", D: "Delta", E: "Echo", F: "Foxtrot",
  G: "Golf", H: "Hotel", I: "India", J: "Juliett", K: "Kilo", L: "Lima",
  M: "Mike", N: "November", O: "Oscar", P: "Papa", Q: "Quebec", R: "Romeo",
  S: "Sierra", T: "Tango", U: "Uniform", V: "Victor", W: "Whiskey", X: "X-ray",
  Y: "Yankee", Z: "Zulu",
  "0": "Zero", "1": "One", "2": "Two", "3": "Three", "4": "Four",
  "5": "Five", "6": "Six", "7": "Seven", "8": "Eight", "9": "Niner",
  "-": "Dash", ".": "Decimal", "/": "Stroke",
};

export default function EmergencyCommsModal({ isOpen, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<"frequencies" | "phonetic" | "netlog">("frequencies");
  const [bandFilter, setBandFilter] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [rawCallsign, setRawCallsign] = useState("RESQ-4B / 19.076N");
  const [copiedPhonetic, setCopiedPhonetic] = useState(false);

  // Net log state
  const [netLogs, setNetLogs] = useState<NetLogEntry[]>(() => {
    const saved = localStorage.getItem("resqnet_radio_net_log");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [
      {
        id: "net-1",
        timestamp: "14:20 IST",
        callsign: "VU2EMG-NC",
        freq: "145.500 MHz",
        rst: "59",
        notes: "Net Control operational on backup LiFePO4 battery. Sector 1-4 clear.",
      },
    ];
  });
  const [newCallsign, setNewCallsign] = useState("");
  const [newFreq, setNewFreq] = useState("145.500 MHz");
  const [newRst, setNewRst] = useState("59");
  const [newNotes, setNewNotes] = useState("");
  const [copiedNetLog, setCopiedNetLog] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const filteredChannels = useMemo(() => {
    return RADIO_CHANNELS.filter((ch) => {
      const matchesCat = bandFilter === "All" || ch.category === bandFilter;
      const q = searchTerm.toLowerCase().trim();
      const matchesQuery =
        !q ||
        ch.service.toLowerCase().includes(q) ||
        ch.frequency.toLowerCase().includes(q) ||
        ch.usage.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [bandFilter, searchTerm]);

  const phoneticOutput = useMemo(() => {
    return rawCallsign
      .toUpperCase()
      .split("")
      .map((char) => {
        if (char === " ") return "•";
        return NATO_PHONETIC[char] || char;
      })
      .join(" ");
  }, [rawCallsign]);

  const copyPhoneticScript = () => {
    const script = `CQ EMERGENCY RELAY — "${rawCallsign.toUpperCase()}"\nSpoken NATO Phonetics: ${phoneticOutput}`;
    navigator.clipboard.writeText(script);
    setCopiedPhonetic(true);
    setTimeout(() => setCopiedPhonetic(false), 2000);
  };

  const addNetLog = () => {
    if (!newCallsign.trim()) return;
    const entry: NetLogEntry = {
      id: "net-" + Date.now(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      callsign: newCallsign.trim().toUpperCase(),
      freq: newFreq.trim() || "145.500 MHz",
      rst: newRst.trim() || "59",
      notes: newNotes.trim() || "Station checked into disaster net.",
    };
    const updated = [entry, ...netLogs];
    setNetLogs(updated);
    localStorage.setItem("resqnet_radio_net_log", JSON.stringify(updated));
    setNewCallsign("");
    setNewNotes("");
  };

  const removeNetLog = (id: string) => {
    const updated = netLogs.filter((entry) => entry.id !== id);
    setNetLogs(updated);
    localStorage.setItem("resqnet_radio_net_log", JSON.stringify(updated));
  };

  const copyAllNetLogs = () => {
    const text = `📻 RESQNET EMERGENCY RADIO NET ROSTER
Exported: ${new Date().toLocaleString()}
--------------------------------------------------
${netLogs.map((n, idx) => `${idx + 1}. [${n.timestamp}] ${n.callsign} @ ${n.freq} (RST ${n.rst})\n   Note: ${n.notes}`).join("\n\n")}
--------------------------------------------------
ResQNet Off-Grid EmComm Relay`;
    navigator.clipboard.writeText(text);
    setCopiedNetLog(true);
    setTimeout(() => setCopiedNetLog(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-slate-800 via-indigo-900 to-blue-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <FaBroadcastTower className="text-2xl text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Emergency Radio & Mesh Comms</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyan-400/20 text-cyan-200 border border-cyan-300/30">
                  Off-Grid Net
                </span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                Blackout backup frequencies, NATO phonetic encoder & amateur radio net log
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

        {/* NAVIGATION TABS */}
        <div className="flex border-b border-gray-100 bg-gray-50/80 px-6 pt-3 gap-3 overflow-x-auto">
          {[
            { id: "frequencies", label: "📡 Band Plan & Frequencies" },
            { id: "phonetic", label: "🔤 NATO Phonetic Encoder" },
            { id: "netlog", label: `📋 Radio Net Log (${netLogs.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-indigo-700 text-indigo-800"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* BODY */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* TAB 1: FREQUENCIES */}
          {activeTab === "frequencies" && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <FaSearch className="absolute left-3.5 top-3 text-gray-400 text-xs" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter by frequency (e.g. 145.500, LoRa, Marine)..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {["All", "HAM / EmComm", "Marine & Air", "PMR / Mesh", "Weather"].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setBandFilter(cat)}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition ${
                        bandFilter === cat
                          ? "bg-indigo-700 text-white border-indigo-700"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredChannels.map((ch) => (
                  <div
                    key={ch.id}
                    className="p-4 rounded-2xl border border-gray-200 bg-white shadow-2xs flex flex-col justify-between space-y-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 text-[10px] font-bold">
                          {ch.category}
                        </span>
                        <span className="font-mono text-xs font-black text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                          {ch.frequency}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-gray-900 mt-2">{ch.service}</h4>
                      <p className="text-[11px] text-gray-600 mt-1 leading-relaxed">{ch.usage}</p>
                    </div>
                    <div className="pt-2 border-t border-gray-100 text-[10px] font-semibold text-gray-500 flex items-center justify-between">
                      <span>Modulation: {ch.mode}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setNewFreq(ch.frequency);
                          setActiveTab("netlog");
                        }}
                        className="text-indigo-700 hover:underline font-bold"
                      >
                        Log Net Check-In →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: NATO PHONETIC ENCODER */}
          {activeTab === "phonetic" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 flex items-start gap-2.5">
                <FaInfoCircle className="text-indigo-600 text-base shrink-0 mt-0.5" />
                <p>
                  Standard ITU / NATO phonetic spelling eliminates voice distortion over noisy HF/VHF radio static when transmitting coordinates, medical IDs, or callsigns.
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-700 uppercase">
                  Enter Callsign, Incident Code, or Grid Reference
                </label>
                <input
                  type="text"
                  value={rawCallsign}
                  onChange={(e) => setRawCallsign(e.target.value)}
                  placeholder="Type text to spell phonetically..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 font-mono text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="p-4 rounded-2xl bg-slate-900 text-cyan-300 font-mono text-xs leading-relaxed border border-slate-700">
                <span className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
                  Spoken Radio Transmission Readout:
                </span>
                <p className="text-sm font-semibold text-white">{phoneticOutput || "Enter text above..."}</p>
              </div>

              <button
                type="button"
                onClick={copyPhoneticScript}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition"
              >
                {copiedPhonetic ? <FaCheck /> : <FaCopy />}
                <span>{copiedPhonetic ? "Phonetic Script Copied!" : "Copy Spoken Script"}</span>
              </button>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
                {[
                  { term: "MAYDAY (x3)", meaning: "Imminent loss of life / vessel" },
                  { term: "PAN-PAN (x3)", meaning: "Urgent safety / medical urgency" },
                  { term: "SECURITE (x3)", meaning: "Weather / hazard advisory" },
                  { term: "BREAK-BREAK", meaning: "Interrupt net for emergency traffic" },
                  { term: "SAY AGAIN", meaning: "Repeat last transmission" },
                  { term: "WILCO / ROGER", meaning: "Understood & will comply" },
                ].map((p) => (
                  <div key={p.term} className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[11px]">
                    <span className="font-mono font-bold text-indigo-800 block">{p.term}</span>
                    <span className="text-gray-600">{p.meaning}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: RADIO NET LOG */}
          {activeTab === "netlog" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <input
                  type="text"
                  value={newCallsign}
                  onChange={(e) => setNewCallsign(e.target.value)}
                  placeholder="Callsign (e.g. VU3SAR)"
                  className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="text"
                  value={newFreq}
                  onChange={(e) => setNewFreq(e.target.value)}
                  placeholder="Freq (145.500 MHz)"
                  className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="text"
                  value={newRst}
                  onChange={(e) => setNewRst(e.target.value)}
                  placeholder="RST (59)"
                  className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={addNetLog}
                  className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <FaPlus /> Log Station
                </button>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Traffic note (e.g. Relaying Sector 3 shelter request)..."
                  className="sm:col-span-4 px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-600 uppercase">Active Net Control Roster</span>
                <button
                  type="button"
                  onClick={copyAllNetLogs}
                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:text-indigo-900"
                >
                  {copiedNetLog ? <FaCheck className="text-emerald-600" /> : <FaCopy />}
                  <span>{copiedNetLog ? "Net Roster Copied!" : "Copy Roster"}</span>
                </button>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {netLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-3 rounded-xl bg-white border border-gray-200 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-indigo-800">{entry.callsign}</span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px]">
                          {entry.freq}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono text-[10px] font-bold">
                          RST {entry.rst}
                        </span>
                        <span className="text-[10px] text-gray-400">{entry.timestamp}</span>
                      </div>
                      <p className="text-gray-700">{entry.notes}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeNetLog(entry.id)}
                      className="text-gray-400 hover:text-red-600 p-1 transition"
                      title="Delete entry"
                    >
                      <FaTrash className="text-[11px]" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span>Off-grid simplex & mesh fallback reference</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
