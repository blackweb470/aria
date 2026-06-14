import { useState, useMemo, useRef, useEffect } from "react";
import {
  Hash, MessageCircle, PhoneCall, Wallet, Activity,
  Languages, Sparkles, Eye, Ear, Hand, Heart, BookOpen,
  Check, ArrowRight, ChevronRight,
} from "lucide-react";
import PhoneFrame from "@/components/PhoneFrame";
import USSDScreen from "@/components/simulators/USSD";
import WhatsAppScreen from "@/components/simulators/WhatsApp";
import VoiceScreen from "@/components/simulators/Voice";
import type { Channel, AccessMode } from "@/types";

const channels: { id: Channel; label: string; desc: string; icon: typeof Hash; accent: string; bg: string }[] = [
  { id: "ussd", label: "USSD · *000#", desc: "Basic 2G phone, no data", icon: Hash, accent: "#00E5A0", bg: "oklch(0.28 0.08 160)" },
  { id: "whatsapp", label: "WhatsApp", desc: "Smartphone interactive buttons", icon: MessageCircle, accent: "#4169E1", bg: "oklch(0.38 0.08 240)" },
  { id: "voice", label: "Voice IVR", desc: "Free callback, 5 languages", icon: PhoneCall, accent: "#00E5A0", bg: "oklch(0.28 0.08 300)" },
];

const accessOptions: { id: AccessMode; label: string; icon: typeof Sparkles; desc: string }[] = [
  { id: "standard", label: "Standard", icon: Sparkles, desc: "Default experience" },
  { id: "blind", label: "Blind", icon: Eye, desc: "Audio-first, voice auth" },
  { id: "deaf", label: "Deaf", icon: Ear, desc: "Text-only, vibration alerts" },
  { id: "motor", label: "Motor", icon: Hand, desc: "Hands-free, wristband" },
  { id: "elderly", label: "Elderly", icon: Heart, desc: "Large text, slow speech" },
  { id: "literacy", label: "Low literacy", icon: BookOpen, desc: "Icons + native voice" },
];

const banks = [
  { id: "gtb", name: "Salary Account", bank: "GTBank", balance: 284500, tint: "oklch(0.55 0.18 28)" },
  { id: "kuda", name: "Savings", bank: "Kuda", balance: 1240000, tint: "oklch(0.45 0.18 295)" },
  { id: "opay", name: "Mama's Bank", bank: "OPay", balance: 47200, tint: "oklch(0.6 0.18 150)" },
];

function formatNaira(n: number) {
  return "\u20A6" + n.toLocaleString("en-NG");
}

export default function Simulator() {
  const [channel, setChannel] = useState<Channel>("whatsapp");
  const [access, setAccess] = useState<AccessMode>("standard");
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!sectionRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const Screen = useMemo(() => {
    if (channel === "ussd") return <USSDScreen access={access} />;
    if (channel === "whatsapp") return <WhatsAppScreen access={access} />;
    return <VoiceScreen access={access} />;
  }, [channel, access]);

  const channelLabel = channel === "ussd" ? "Basic phone" : channel === "whatsapp" ? "Smartphone" : "Voice call";

  return (
    <section
      id="simulator"
      ref={sectionRef}
      className="relative w-full py-24"
      style={{ background: "#0A0A0A" }}
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className={`text-center mb-14 transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#00E5A0" }}>
            <Activity className="size-4" /> Live prototype
          </div>
          <h2 className="font-display font-normal text-off-white text-balance"
            style={{ fontSize: "clamp(32px, 5vw, 64px)", letterSpacing: "-1.6px" }}>
            Try ARIA on any channel
          </h2>
          <p className="mt-3 max-w-xl mx-auto" style={{ color: "#888888" }}>
            Switch the channel, switch the accessibility mode. Every flow is wired up.
          </p>
        </div>

        {/* Three column layout */}
        <div className="grid lg:grid-cols-[1fr_auto_1fr] gap-8 items-start">
          {/* Left: channel + access */}
          <div className={`space-y-6 transition-all duration-700 delay-100 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            {/* Channel selector */}
            <div className="rounded-2xl border p-5" style={{ background: "#1E1E1E", borderColor: "#333" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-sm text-off-white">Channel</h3>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: "#2a2a2a", color: "#888" }}>Auto-detected</span>
              </div>
              <div className="grid gap-2">
                {channels.map((c) => {
                  const active = channel === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setChannel(c.id)}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left group ${active ? "shadow-sm" : "hover:border-border/50"}`}
                      style={active ? { borderColor: c.accent, background: `${c.accent}10` } : { borderColor: "transparent", background: "#2a2a2a" }}
                    >
                      <div className="size-10 rounded-lg grid place-items-center text-white shadow-sm transition-transform group-hover:scale-105" style={{ background: c.bg }}>
                        <c.icon className="size-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm text-off-white truncate">{c.label}</div>
                        <div className="text-xs" style={{ color: "#888" }}>{c.desc}</div>
                      </div>
                      {active && <Check className="size-4 shrink-0" style={{ color: "#00E5A0" }} />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Accessibility mode */}
            <div className="rounded-2xl border p-5" style={{ background: "#1E1E1E", borderColor: "#333" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-sm text-off-white flex items-center gap-2">
                  <Sparkles className="size-4" style={{ color: "#00E5A0" }} /> Accessibility mode
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {accessOptions.map((a) => {
                  const active = access === a.id;
                  return (
                    <button
                      key={a.id}
                      onClick={() => setAccess(a.id)}
                      className={`p-3 rounded-xl border-2 text-left transition-all hover:shadow-sm ${active ? "" : "hover:bg-muted"}`}
                      style={active ? { borderColor: "#00E5A0", background: "#00E5A010" } : { borderColor: "transparent", background: "#2a2a2a" }}
                    >
                      <a.icon className={`size-4 mb-2 ${active ? "" : ""}`} style={{ color: active ? "#00E5A0" : "#888" }} />
                      <div className="font-semibold text-xs text-off-white">{a.label}</div>
                      <div className="text-[10px] leading-tight mt-0.5" style={{ color: "#888" }}>{a.desc}</div>
                    </button>
                  );
                })}
              </div>
              {access === "motor" && (
                <div className="mt-3 p-3 rounded-lg text-[11px] flex items-center gap-2 border"
                  style={{ background: "#00E5A010", borderColor: "#00E5A020", color: "#00E5A0" }}>
                  <Hand className="size-3.5" /> Wristband detected · Hands-free mode armed
                </div>
              )}
              {access === "blind" && (
                <div className="mt-3 p-3 rounded-lg text-[11px] flex items-center gap-2 border"
                  style={{ background: "#00E5A010", borderColor: "#00E5A020", color: "#00E5A0" }}>
                  <Ear className="size-3.5" /> Audio-first · Voice-print auth · 3x confirm
                </div>
              )}
            </div>

            {/* Demo Instructions */}
            <div className="rounded-2xl border p-5 transition-all" style={{ background: access === "blind" || access === "deaf" || access === "elderly" ? "#FF3B3010" : "#00E5A010", borderColor: access === "blind" || access === "deaf" || access === "elderly" ? "#FF3B3030" : "#00E5A030" }}>
              <div className="flex items-center gap-2 mb-2">
                <div className={`size-5 rounded-full grid place-items-center text-black ${access === "blind" || access === "deaf" || access === "elderly" ? "bg-[#FF3B30]" : "bg-[#00E5A0]"}`}>
                  <Sparkles className="size-3" />
                </div>
                <h3 className={`font-display font-semibold text-sm ${access === "blind" || access === "deaf" || access === "elderly" ? "text-[#FF3B30]" : "text-[#00E5A0]"}`}>
                  {access === "blind" ? "Blind Mode Active" : access === "elderly" ? "Elderly Mode Active" : access === "deaf" ? "Deaf Mode Active" : "Demo Instructions"}
                </h3>
              </div>
              <div className="text-xs text-off-white/80 leading-relaxed">
                {access === "blind" ? (
                  <div className="space-y-2">
                    <p>The screen is <strong>completely black</strong>, just like a real phone with a screen curtain. You must navigate using only audio and touch.</p>
                    <ul className="list-disc pl-4 space-y-1">
                      <li><strong>WhatsApp/Voice:</strong> Tap the black screen to talk.</li>
                      <li><strong>USSD:</strong> Tap the black screen and speak the menu numbers (e.g., say "2" for Send Money).</li>
                    </ul>
                  </div>
                ) : access === "elderly" ? (
                  <div className="space-y-2">
                    <p><strong>Vision Simulation:</strong> The screen is intentionally blurred and tinted yellow to simulate Presbyopia and Cataracts.</p>
                    <ul className="list-disc pl-4 space-y-1">
                      <li><strong>Large UI:</strong> The text and buttons scale up significantly to remain legible despite the blur.</li>
                      <li><strong>Pacing:</strong> ARIA speaks 15% slower to accommodate cognitive processing time.</li>
                    </ul>
                  </div>
                ) : access === "deaf" ? (
                  <div className="space-y-2">
                    <p><strong>Hearing Simulation:</strong> Voice audio is muted. The edges of the phone pulse green to simulate LED/Flash accessibility alerts.</p>
                    <ul className="list-disc pl-4 space-y-1">
                      <li><strong>Voice IVR:</strong> The call is silent. You must rely entirely on the visual live-transcript to understand the AI.</li>
                    </ul>
                  </div>
                ) : (
                  <p>
                    Test the interactive flow! When the bot asks for authorization, use PIN <strong className="text-[#00E5A0]">1234</strong> to see a successful transfer. Try any other number to see the system reject an incorrect PIN.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Center: Phone */}
          <div className={`flex justify-center transition-all duration-700 delay-200 ${inView ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}>
            <style>{`
              @keyframes deaf-flash {
                0%, 100% { box-shadow: inset 0 0 0px rgba(0,229,160,0); }
                5%, 20% { box-shadow: inset 0 0 30px rgba(0,229,160,0.6); }
              }
            `}</style>
            <PhoneFrame label={channelLabel}>
              <div className="relative w-full h-full overflow-hidden rounded-[inherit]">
                {Screen}
                
                {/* Elderly Vision Simulation Overlay */}
                {access === "elderly" && (
                  <div className="absolute inset-0 z-40 pointer-events-none backdrop-blur-[0.8px] bg-[#5c4b37]/10 mix-blend-multiply" />
                )}

                {/* Deaf Visual Alert Simulation */}
                {access === "deaf" && (
                  <div className="absolute inset-0 z-40 pointer-events-none animate-[deaf-flash_4s_infinite]" />
                )}
              </div>
            </PhoneFrame>
          </div>

          {/* Right: feature cards */}
          <div className={`space-y-6 transition-all duration-700 delay-300 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            {/* Multi-bank profile */}
            <div className="rounded-2xl border p-5 hover:shadow-card-hover transition-shadow" style={{ background: "#1E1E1E", borderColor: "#333" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-sm text-off-white flex items-center gap-2">
                  <Wallet className="size-4" style={{ color: "#00E5A0" }} /> Multi-bank profile
                </h3>
                <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: "#2a2a2a", color: "#888" }}>Zero-storage</span>
              </div>
              <div className="space-y-2">
                {banks.map((b) => (
                  <div key={b.id} className="flex items-center gap-3 p-3 rounded-xl transition-colors group" style={{ background: "#2a2a2a" }}>
                    <div className="size-10 rounded-lg grid place-items-center text-white font-bold text-sm shadow-sm shrink-0" style={{ background: b.tint }}>{b.bank[0]}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-off-white truncate">{b.name}</div>
                      <div className="text-[10px]" style={{ color: "#888" }}>{b.bank}</div>
                    </div>
                    <div className="text-xs font-bold tabular-nums text-off-white shrink-0">{formatNaira(b.balance)}</div>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-3 border-t mt-2" style={{ borderColor: "#333" }}>
                  <span className="text-xs" style={{ color: "#888" }}>Total across banks</span>
                  <span className="font-display font-bold tabular-nums text-sm text-off-white">{formatNaira(banks.reduce((a, b) => a + b.balance, 0))}</span>
                </div>
              </div>
              <button className="mt-4 w-full py-2.5 text-xs font-semibold rounded-xl text-off-white flex items-center justify-center gap-1.5 shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
                style={{ background: "linear-gradient(to right, #4169E1, oklch(0.45 0.14 162))" }}>
                <ArrowRight className="size-3.5" /> Cross-bank sweep
              </button>
            </div>

            {/* Smart routing */}
            <div className="rounded-2xl border p-5 hover:shadow-card-hover transition-shadow" style={{ background: "#1E1E1E", borderColor: "#333" }}>
              <h3 className="font-display font-semibold text-sm text-off-white flex items-center gap-2 mb-4">
                <Activity className="size-4" style={{ color: "#00E5A0" }} /> Smart routing live
              </h3>
              <div className="space-y-2 text-xs">
                {[
                  { from: "Kuda", to: "Access", fee: "\u20A610", win: true },
                  { from: "GTBank", to: "Access", fee: "\u20A626", win: false },
                  { from: "OPay", to: "Access", fee: "\u20A615", win: false },
                ].map((r) => (
                  <div key={r.from} className="flex items-center gap-2 p-2.5 rounded-lg transition-colors"
                    style={r.win ? { background: "#00E5A010", border: "1px solid #00E5A030" } : { background: "#2a2a2a" }}>
                    <span className="font-medium text-off-white">{r.from}</span>
                    <ChevronRight className="size-3" style={{ color: "#888" }} />
                    <span className="font-medium text-off-white">{r.to}</span>
                    <span className="ml-auto tabular-nums font-semibold text-off-white">{r.fee}</span>
                    {r.win && <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full" style={{ color: "#00E5A0", background: "#00E5A020" }}>cheapest</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Languages */}
            <div className="rounded-2xl p-5 relative overflow-hidden" style={{ background: "#F5F5F5" }}>
              <div className="absolute top-0 right-0 w-24 h-24 rounded-full -translate-y-1/2 translate-x-1/2" style={{ background: "rgba(0,0,0,0.05)" }} />
              <Languages className="size-5 mb-3 relative z-10" style={{ color: "#0A0A0A" }} />
              <div className="font-display font-semibold text-sm mb-1 relative z-10" style={{ color: "#0A0A0A" }}>5 languages + dialects</div>
              <div className="text-xs opacity-80 relative z-10 leading-relaxed" style={{ color: "#0A0A0A" }}>
                English · Pidgin · Hausa · Yorùbá · Igbo — including Oyo Yorùbá, Kano Hausa, Owerri Igbo.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
