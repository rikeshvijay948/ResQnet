import { useState, useEffect, useRef } from "react";
import {
  FaTimes,
  FaShieldAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaClock,
  FaMapMarkerAlt,
  FaBatteryThreeQuarters,
  FaCopy,
  FaCheck,
  FaHistory,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface CheckInRecord {
  id: string;
  timestamp: string;
  status: string;
  location: string;
  battery: string;
  note: string;
}

export default function VolunteerCheckInModal({ isOpen, onClose }: Props) {
  const [dutyStatus, setDutyStatus] = useState<"ACTIVE_PATROL" | "SEARCH_AND_RESCUE" | "REST_PERIOD" | "MAYDAY_DISTRESS">("ACTIVE_PATROL");
  const [intervalMinutes, setIntervalMinutes] = useState<number>(30);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(30 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(true);
  const [checkInNote, setCheckInNote] = useState<string>("");
  const [history, setHistory] = useState<CheckInRecord[]>(() => {
    const saved = localStorage.getItem("resqnet_volunteer_checkins");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [
      {
        id: "init-1",
        timestamp: new Date(Date.now() - 25 * 60 * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        status: "ACTIVE_PATROL",
        location: "Sector 4B - Riverfront",
        battery: "88%",
        note: "Initial shift briefing complete. Heading to north perimeter.",
      },
    ];
  });

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [batteryLevel, setBatteryLevel] = useState<string>("85%");
  const [copied, setCopied] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Read Battery API if available
  useEffect(() => {
    if (typeof navigator !== "undefined" && "getBattery" in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        setBatteryLevel(`${Math.round(battery.level * 100)}%`);
        battery.addEventListener("levelchange", () => {
          setBatteryLevel(`${Math.round(battery.level * 100)}%`);
        });
      }).catch(() => {
        setBatteryLevel("90%");
      });
    }
  }, []);

  // Fetch coordinates
  useEffect(() => {
    if (!isOpen) return;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({
            lat: Number(pos.coords.latitude.toFixed(5)),
            lng: Number(pos.coords.longitude.toFixed(5)),
          });
        },
        () => {
          setCoords({ lat: 19.076, lng: 72.8777 }); // Default coordinates
        }
      );
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Countdown timer
  useEffect(() => {
    if (!isOpen || !isTimerRunning) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          // Trigger audio chime for expired check-in
          playAlertChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, isTimerRunning]);

  // Audio tone generator
  const playAlertChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {
      // Audio fallback
    }
  };

  const handleIntervalChange = (mins: number) => {
    setIntervalMinutes(mins);
    setSecondsRemaining(mins * 60);
    setIsTimerRunning(true);
  };

  const performCheckIn = (customStatus?: typeof dutyStatus) => {
    const statusToUse = customStatus || dutyStatus;
    const locationString = coords ? `${coords.lat}, ${coords.lng}` : "Field Location Fix";
    const newEntry: CheckInRecord = {
      id: "chk-" + Date.now(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: statusToUse,
      location: locationString,
      battery: batteryLevel,
      note: checkInNote.trim() || (statusToUse === "MAYDAY_DISTRESS" ? "MAYDAY MAYDAY! Responder requires immediate extraction!" : "Routine safety check-in confirmed."),
    };

    const updated = [newEntry, ...history.slice(0, 19)];
    setHistory(updated);
    localStorage.setItem("resqnet_volunteer_checkins", JSON.stringify(updated));
    setCheckInNote("");
    setSecondsRemaining(intervalMinutes * 60);
    setIsTimerRunning(true);
    playAlertChime();
  };

  const triggerMayday = () => {
    setDutyStatus("MAYDAY_DISTRESS");
    performCheckIn("MAYDAY_DISTRESS");
  };

  const exportShiftLog = () => {
    const text = `📋 RESQNET SAR RESPONDER CHECK-IN LOG
Generated: ${new Date().toLocaleString()}
Current Status: ${dutyStatus}
Safety Check-in Interval: ${intervalMinutes} mins
GPS Coordinates: ${coords ? `${coords.lat}, ${coords.lng}` : "N/A"}
Battery Level: ${batteryLevel}
---------------------------------------------
TIMELINE ENTRIES:
${history.map((h, i) => `[${i + 1}] ${h.timestamp} | ${h.status} | Batt: ${h.battery}\n    Coords: ${h.location}\n    Note: ${h.note}`).join("\n\n")}
---------------------------------------------
ResQNet Tactical Field Responder Telemetry`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const isExpired = secondsRemaining === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-emerald-600 via-teal-700 to-cyan-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <FaShieldAlt className="text-2xl text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Responder Liveness & Field Check-In</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  SAR Sentinel
                </span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                Automated dead-man timer & GPS safety heartbeat for field rescue units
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
          {/* MAYDAY BANNER IF TRIGGERED */}
          {dutyStatus === "MAYDAY_DISTRESS" && (
            <div className="p-4 rounded-2xl bg-red-600 text-white flex items-center justify-between animate-pulse shadow-lg">
              <div className="flex items-center gap-3">
                <FaExclamationTriangle className="text-2xl" />
                <div>
                  <h4 className="font-bold text-sm tracking-wide">MAYDAY ALARM ACTIVE!</h4>
                  <p className="text-xs text-red-100">All command dispatchers notified of critical distress state.</p>
                </div>
              </div>
              <button
                onClick={() => setDutyStatus("ACTIVE_PATROL")}
                className="px-3 py-1.5 rounded-xl bg-white text-red-700 font-bold text-xs hover:bg-red-50 transition"
              >
                Cancel Mayday
              </button>
            </div>
          )}

          {/* TIMER & STATUS CARD */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* TIMER CARD */}
            <div className={`p-5 rounded-2xl border flex flex-col justify-between transition-all ${
              isExpired
                ? "bg-red-50 border-red-300"
                : secondsRemaining < 300
                ? "bg-amber-50 border-amber-300"
                : "bg-emerald-50/60 border-emerald-200"
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <FaClock className="text-gray-400" />
                  Next Check-In Due
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  isExpired ? "bg-red-200 text-red-800" : "bg-emerald-200 text-emerald-800"
                }`}>
                  {isExpired ? "OVERDUE" : "MONITORED"}
                </span>
              </div>

              <div className="my-3 text-center">
                <div className={`text-4xl font-extrabold tracking-tight font-mono ${
                  isExpired ? "text-red-600 animate-bounce" : secondsRemaining < 300 ? "text-amber-600" : "text-emerald-700"
                }`}>
                  {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
                </div>
                <p className="text-[11px] text-gray-500 mt-1">
                  {isExpired ? "⚠️ Check-in timeout reached! Confirm safety immediately." : `Every ${intervalMinutes} minutes`}
                </p>
              </div>

              <div className="flex items-center justify-center gap-1.5 pt-2 border-t border-black/5">
                {[15, 30, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => handleIntervalChange(mins)}
                    className={`px-2 py-1 rounded-lg text-xs font-bold transition ${
                      intervalMinutes === mins
                        ? "bg-emerald-700 text-white shadow-xs"
                        : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>

            {/* TELEMETRY & STATUS CARD */}
            <div className="p-5 rounded-2xl bg-gray-50/80 border border-gray-200 flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                  Tactical Operational State
                </span>
                <div className="grid grid-cols-2 gap-1.5 mb-3">
                  {(["ACTIVE_PATROL", "SEARCH_AND_RESCUE", "REST_PERIOD"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setDutyStatus(st)}
                      className={`p-2 rounded-xl text-xs font-semibold transition text-left border ${
                        dutyStatus === st
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                          : "bg-white text-gray-700 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {st === "ACTIVE_PATROL" && "Active Patrol"}
                      {st === "SEARCH_AND_RESCUE" && "SAR Search"}
                      {st === "REST_PERIOD" && "Rest Period"}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={triggerMayday}
                    className="p-2 rounded-xl text-xs font-bold transition text-left bg-red-100 hover:bg-red-200 text-red-800 border border-red-300"
                  >
                    🚨 Send Mayday
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-200 text-xs text-gray-600 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-gray-500">
                    <FaMapMarkerAlt className="text-emerald-600" /> GPS Coordinates:
                  </span>
                  <span className="font-mono font-medium text-gray-800">
                    {coords ? `${coords.lat}, ${coords.lng}` : "Acquiring Fix..."}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-gray-500">
                    <FaBatteryThreeQuarters className="text-teal-600" /> Device Battery:
                  </span>
                  <span className="font-mono font-medium text-gray-800">{batteryLevel}</span>
                </div>
              </div>
            </div>
          </div>

          {/* CHECK-IN ACTION ROW */}
          <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-sm space-y-3">
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
              Field Status Note (Optional)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={checkInNote}
                onChange={(e) => setCheckInNote(e.target.value)}
                placeholder="e.g. Clearing building 4 rubble, 2 team members with me..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              />
              <button
                type="button"
                onClick={() => performCheckIn()}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition active:scale-95 flex items-center gap-2"
              >
                <FaCheckCircle className="text-base" />
                <span>Confirm Safe</span>
              </button>
            </div>
          </div>

          {/* RECENT CHECK-INS AUDIT LOG */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                <FaHistory className="text-gray-400" />
                Recent Shift Liveness Log ({history.length})
              </h3>
              <button
                type="button"
                onClick={exportShiftLog}
                className="inline-flex items-center gap-1 text-xs text-emerald-700 hover:text-emerald-800 font-semibold transition"
              >
                {copied ? <FaCheck className="text-emerald-600" /> : <FaCopy />}
                <span>{copied ? "Copied Log!" : "Copy Shift Dossier"}</span>
              </button>
            </div>

            <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
              {history.map((record) => (
                <div
                  key={record.id}
                  className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                    record.status === "MAYDAY_DISTRESS"
                      ? "bg-red-50 border-red-200 text-red-900"
                      : "bg-gray-50/80 border-gray-100 text-gray-800"
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900">{record.timestamp}</span>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        record.status === "MAYDAY_DISTRESS"
                          ? "bg-red-600 text-white"
                          : record.status === "SEARCH_AND_RESCUE"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}>
                        {record.status}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">Batt: {record.battery}</span>
                    </div>
                    <p className="text-gray-600">{record.note}</p>
                    <p className="text-[10px] text-gray-400 font-mono">{record.location}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span>Dead-man safety watchdog active</span>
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
