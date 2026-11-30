import { useState, useEffect } from "react";
import {
  FaTimes,
  FaHeart,
  FaPhoneAlt,
  FaCheck,
  FaInfoCircle,
  FaChild,
  FaPlay,
  FaPause,
} from "react-icons/fa";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function PsychologicalFirstAidModal({ isOpen, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<"breathing" | "grounding" | "principles" | "helplines">("breathing");

  // Box Breathing State
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Hold" | "Exhale" | "Hold ">("Inhale");
  const [breathCount, setBreathCount] = useState<number>(4);
  const [isBreathingActive, setIsBreathingActive] = useState<boolean>(true);

  // Grounding 5-4-3-2-1 checked state
  const [groundingChecks, setGroundingChecks] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Box breathing pacing ticker
  useEffect(() => {
    if (!isOpen || !isBreathingActive || activeTab !== "breathing") return;

    const interval = setInterval(() => {
      setBreathCount((prev) => {
        if (prev <= 1) {
          setBreathPhase((currentPhase) => {
            if (currentPhase === "Inhale") return "Hold";
            if (currentPhase === "Hold") return "Exhale";
            if (currentPhase === "Exhale") return "Hold ";
            return "Inhale";
          });
          return 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, isBreathingActive, activeTab]);

  const toggleGrounding = (id: string) => {
    setGroundingChecks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetGrounding = () => {
    setGroundingChecks({});
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* HEADER */}
        <div className="p-6 bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <FaHeart className="text-2xl text-pink-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">Disaster Psychological First Aid (PFA)</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  WHO Standard
                </span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                Acute crisis de-escalation, sensory trauma grounding & survivor psychological stabilization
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
        <div className="flex border-b border-gray-100 bg-gray-50/80 px-6 pt-3 gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("breathing")}
            className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "breathing"
                ? "border-purple-600 text-purple-700"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            <span>🌬️</span>
            <span>Box Breathing</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("grounding")}
            className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "grounding"
                ? "border-purple-600 text-purple-700"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            <span>👁️</span>
            <span>5-4-3-2-1 Grounding</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("principles")}
            className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "principles"
                ? "border-purple-600 text-purple-700"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            <span>🤝</span>
            <span>Look, Listen, Link</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("helplines")}
            className={`pb-2.5 px-3 text-xs font-bold transition border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "helplines"
                ? "border-purple-600 text-purple-700"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            <span>📞</span>
            <span>24/7 Helplines</span>
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* TAB 1: BOX BREATHING */}
          {activeTab === "breathing" && (
            <div className="flex flex-col items-center justify-center py-4 space-y-6">
              <div className="text-center max-w-md">
                <h3 className="text-base font-bold text-gray-900">Navy SEAL & WHO Box Breathing Pacer</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Regulates the autonomic nervous system to halt panic attacks, hyperventilation, and catastrophic fight-or-flight shock.
                </p>
              </div>

              {/* RHYTHMIC BREATHING ORB */}
              <div className="relative flex items-center justify-center w-52 h-52">
                <div
                  className={`absolute inset-0 rounded-full transition-all duration-1000 ease-in-out ${
                    breathPhase === "Inhale"
                      ? "scale-105 bg-purple-100 border-4 border-purple-400"
                      : breathPhase === "Exhale"
                      ? "scale-75 bg-indigo-50 border-4 border-indigo-300"
                      : "scale-90 bg-blue-100 border-4 border-blue-400"
                  }`}
                />
                <div className="relative z-10 flex flex-col items-center">
                  <span className="text-xs font-bold uppercase tracking-widest text-purple-700">
                    {breathPhase.trim()}
                  </span>
                  <span className="text-5xl font-black text-gray-900 my-1 font-mono">
                    {breathCount}
                  </span>
                  <span className="text-[11px] text-gray-500">seconds</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsBreathingActive(!isBreathingActive)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    isBreathingActive
                      ? "bg-purple-100 text-purple-800 hover:bg-purple-200"
                      : "bg-purple-600 text-white hover:bg-purple-700"
                  }`}
                >
                  {isBreathingActive ? <FaPause /> : <FaPlay />}
                  <span>{isBreathingActive ? "Pause Pacer" : "Resume Pacer"}</span>
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 w-full max-w-md text-center text-xs">
                <div className={`p-2 rounded-xl border ${breathPhase === "Inhale" ? "bg-purple-50 border-purple-400 font-bold" : "bg-gray-50 border-gray-200"}`}>
                  1. Inhale (4s)
                </div>
                <div className={`p-2 rounded-xl border ${breathPhase === "Hold" ? "bg-purple-50 border-purple-400 font-bold" : "bg-gray-50 border-gray-200"}`}>
                  2. Hold (4s)
                </div>
                <div className={`p-2 rounded-xl border ${breathPhase === "Exhale" ? "bg-purple-50 border-purple-400 font-bold" : "bg-gray-50 border-gray-200"}`}>
                  3. Exhale (4s)
                </div>
                <div className={`p-2 rounded-xl border ${breathPhase === "Hold " ? "bg-purple-50 border-purple-400 font-bold" : "bg-gray-50 border-gray-200"}`}>
                  4. Hold (4s)
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 5-4-3-2-1 SENSORY GROUNDING */}
          {activeTab === "grounding" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">5-4-3-2-1 Sensory Grounding Technique</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Re-anchors dissociated trauma survivors to their physical environment.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetGrounding}
                  className="text-xs text-purple-600 hover:text-purple-800 font-semibold"
                >
                  Reset Checklist
                </button>
              </div>

              <div className="space-y-2.5">
                {[
                  { id: "g5", num: "5", title: "Things you can SEE around you", desc: "e.g. A rescue flashlight, water bottle, the shelter tarp, emergency signage, shoes" },
                  { id: "g4", num: "4", title: "Things you can physically TOUCH / FEEL", desc: "e.g. The texture of your clothing, solid ground under feet, cool air on skin, watch on wrist" },
                  { id: "g3", num: "3", title: "Things you can HEAR in the room", desc: "e.g. Generator hum, emergency personnel voices, rain on roof, your own steady breathing" },
                  { id: "g2", num: "2", title: "Things you can SMELL", desc: "e.g. Clean rain, soap, tea/coffee, disinfectant, alcohol wipe" },
                  { id: "g1", num: "1", title: "Thing you can TASTE or a positive affirmation", desc: "e.g. Sip of fresh water, mint, or saying: 'I survived. The worst has passed. I am safe right now.'" },
                ].map((step) => {
                  const isChecked = !!groundingChecks[step.id];
                  return (
                    <div
                      key={step.id}
                      onClick={() => toggleGrounding(step.id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition flex items-start gap-3.5 ${
                        isChecked
                          ? "bg-purple-50/80 border-purple-300 shadow-2xs"
                          : "bg-white border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                        isChecked ? "bg-purple-600 text-white" : "bg-purple-100 text-purple-800"
                      }`}>
                        {isChecked ? <FaCheck /> : step.num}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-900">{step.title}</h4>
                        <p className="text-[11px] text-gray-500 mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: LOOK, LISTEN, LINK CORE PRINCIPLES */}
          {activeTab === "principles" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 flex items-start gap-3">
                <FaInfoCircle className="text-indigo-600 text-base shrink-0 mt-0.5" />
                <p>
                  Psychological First Aid is <span className="font-bold">NOT psychiatric counseling</span>. It is humane, supportive, and practical assistance provided immediately following a disaster.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs">
                  <span className="text-xs font-bold text-purple-700 uppercase tracking-wider block mb-1">
                    1. LOOK
                  </span>
                  <ul className="text-xs text-gray-600 space-y-1 list-disc pl-3">
                    <li>Check for immediate physical safety.</li>
                    <li>Identify people with urgent basic needs (water, blankets, warmth).</li>
                    <li>Observe who is in deep shock or hysterical distress.</li>
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs">
                  <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider block mb-1">
                    2. LISTEN
                  </span>
                  <ul className="text-xs text-gray-600 space-y-1 list-disc pl-3">
                    <li>Approach respectfully; introduce yourself clearly.</li>
                    <li>Listen without pressuring them to recount horror details.</li>
                    <li>Validate their feelings ("It makes complete sense you are shaken").</li>
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs">
                  <span className="text-xs font-bold text-blue-700 uppercase tracking-wider block mb-1">
                    3. LINK
                  </span>
                  <ul className="text-xs text-gray-600 space-y-1 list-disc pl-3">
                    <li>Help connect with family & loved ones via ResQNet registry.</li>
                    <li>Provide clear, accurate updates on shelter food & medical help.</li>
                    <li>Never promise what you cannot deliver.</li>
                  </ul>
                </div>
              </div>

              {/* PEDIATRIC SPECIFIC GUIDELINE */}
              <div className="p-4 rounded-2xl bg-pink-50 border border-pink-200 text-xs">
                <div className="flex items-center gap-2 mb-1.5 text-pink-900 font-bold">
                  <FaChild className="text-pink-600 text-base" />
                  <span>Pediatric Care Protocol: Comforting Displaced Children</span>
                </div>
                <p className="text-pink-800 leading-relaxed">
                  Keep children physically close to siblings or caregivers. Maintain eye level when speaking. Never separate children from adults they trust for administrative convenience. Provide simple tactile tasks (e.g., holding a toy or blanket) to restore a feeling of agency.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: CRISIS HELPLINES */}
          {activeTab === "helplines" && (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                National 24/7 Mental Health & Trauma Response Helplines
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { name: "Tele-MANAS (Govt of India)", desc: "24/7 Comprehensive Mental Health & Crisis Tele-counselling", phone: "14416", altPhone: "1800-891-4416" },
                  { name: "KIRAN National Helpline", desc: "Mental Health Rehabilitation & Disaster Psycho-Social Support", phone: "1800-599-0019" },
                  { name: "Vandrevala Foundation", desc: "24x7 Multi-lingual Crisis Intervention & Suicide Prevention", phone: "+91 9999 666 555" },
                  { name: "Childline Emergency Support", desc: "Dedicated emergency response for separated or distressed children", phone: "1098" },
                ].map((item) => (
                  <div key={item.name} className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-gray-900">{item.name}</h4>
                      <p className="text-[11px] text-gray-500 mt-1">{item.desc}</p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between">
                      <span className="font-mono font-bold text-purple-700 text-sm">{item.phone}</span>
                      <a
                        href={`tel:${item.phone.replace(/[^0-9]/g, "")}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold transition"
                      >
                        <FaPhoneAlt className="text-[10px]" /> Call Now
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span>Psychological stabilization in field emergencies</span>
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
