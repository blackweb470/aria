import { useRef, useEffect, useState } from "react";
import {
  Hash, MessageCircle, PhoneCall, Eye, Ear, Hand,
  Heart, BookOpen, Signal,
} from "lucide-react";

const features = [
  { i: Hash, t: "Universal *000#", d: "One code for every Nigerian bank. No more remembering *737, *966, *901." },
  { i: MessageCircle, t: "WhatsApp buttons", d: "Replace 'Press 1, Press 2' with real interactive buttons in the app 90% of Nigerians already use." },
  { i: PhoneCall, t: "Free voice callback", d: "Dial, hang up. ARIA calls back free. Full transaction by speaking — server-side processing." },
  { i: Eye, t: "Blind & low-vision", d: "Audio-first mode, voice-print auth, triple confirmation on large amounts, adjustable verbosity." },
  { i: Ear, t: "Deaf & hard of hearing", d: "Pure text flows, screen flash, strong vibration confirmations, optimised for reading." },
  { i: Hand, t: "Motor disabilities", d: "Bluetooth wristband proximity, necklace mic, extended timeouts, one-tap quick actions, emergency phrase." },
  { i: Heart, t: "Elderly mode", d: "Two-option menus, slow speech, large text, save & resume sessions, family guardian alerts." },
  { i: BookOpen, t: "Low literacy", d: "Icon-only menus, natural-speech voice in local language. 'The green bank' = GTBank." },
  { i: Signal, t: "Automatic fallback", d: "WhatsApp drops? Continues on USSD seamlessly. Transaction queuing reconciles on reconnect." },
];

function FeatureCard({ icon: Icon, title, desc }: { icon: typeof Hash; title: string; desc: string }) {
  return (
    <div
      className="p-6 rounded-2xl border transition-all duration-300 group hover:-translate-y-1"
      style={{ background: "#111111", borderColor: "#222" }}
    >
      <div className="size-12 rounded-xl grid place-items-center mb-4 transition-all"
        style={{ background: "rgba(0,229,160,0.1)", color: "#00E5A0" }}>
        <Icon className="size-6" />
      </div>
      <h3 className="font-display font-semibold text-base mb-2 text-white">{title}</h3>
      <p className="text-sm leading-relaxed" style={{ color: "#888" }}>{desc}</p>
    </div>
  );
}

export default function Features() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!sectionRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); observer.disconnect(); } },
      { threshold: 0.1 }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="features"
      ref={sectionRef}
      className="relative w-full py-24 border-t"
      style={{ background: "#050505", borderColor: "#1A1A1A" }}
    >
      {/* Header */}
      <div className={`max-w-7xl mx-auto px-6 mb-16 text-center transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
        <h2 className="font-display font-normal text-white text-balance" style={{ fontSize: "clamp(32px, 5vw, 56px)", letterSpacing: "-1.6px" }}>
          Built for the people<br />fintech forgot.
        </h2>
        <p className="mt-4 text-base max-w-xl mx-auto" style={{ color: "#888" }}>
          Nine powerful features designed entirely for inclusion and accessibility, not as an afterthought.
        </p>
      </div>

      {/* Grid layout instead of marquee */}
      <div className={`max-w-7xl mx-auto px-6 transition-all duration-700 delay-200 ${inView ? "opacity-100" : "opacity-0"}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <FeatureCard key={i} icon={f.i} title={f.t} desc={f.d} />
          ))}
        </div>
      </div>
    </section>
  );
}
