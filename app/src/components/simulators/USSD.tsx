import { useEffect, useState } from "react";
import { Signal } from "lucide-react";
import { useSpeech, vibrate } from "@/hooks/use-speech";
import type { AccessMode } from "@/types";

interface USSDStep {
  title: string;
  body: string;
  reply: string;
  options?: Record<string, number>;
}

export default function USSDScreen({ access }: { access: AccessMode }) {
  const [phase, setPhase] = useState<"dial" | "session">("dial");
  const [dialed, setDialed] = useState("");
  const [step, setStep] = useState(0);
  const [input, setInput] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const large = access === "elderly" || access === "blind" || access === "literacy";
  const speakOut = access === "blind" || access === "elderly" || access === "literacy";
  const haptic = access === "deaf" || access === "motor";
  const { speak, stop, listen, listening, cancelListen, supported } = useSpeech();

  const screens: USSDStep[] = [
    { title: "ARIA *000#", body: "Welcome to ARIA\nThe one code for every bank.\n\n1. Check Balance\n2. Send Money\n3. Buy Airtime\n4. Pay Bills\n5. Call Me (Free Voice)\n6. Language", reply: "Enter:", options: { "1": 6, "2": 1, "3": 7, "4": 7, "5": 7, "6": 7 } },
    { title: "Send Money", body: "Choose account:\n\n1. Salary Account (GTBank)\n   \u20A6284,500\n2. Savings (Kuda)\n   \u20A61,240,000\n3. Mama's Bank (OPay)\n   \u20A647,200\n\n0. Back", reply: "Choose:", options: { "1": 2, "2": 2, "3": 2, "0": 0 } },
    { title: "Beneficiary", body: "Send to:\n\n1. Mama (0803***412)\n2. Chinedu \u2014 Brother\n3. Landlord\n4. New recipient\n\nSmart routing finds\n   cheapest path", reply: "Choose:", options: { "1": 3, "2": 3, "3": 3, "4": 3 } },
    { title: "Amount", body: "Send to Mama\n\nEnter amount in \u20A6\n(e.g. 15000)", reply: "\u20A6" },
    { title: "Confirm", body: "Confirm transfer:\n\n\u20A615,000\nTo: Mama (Access Bank)\nFrom: Salary Account\nFee: \u20A610 (cheapest)\n\n1. Confirm\n2. Cancel", reply: "Choose:", options: { "1": 5, "2": 0 } },
    { title: "Success \u2713", body: "Sent \u20A615,000 to Mama\nRef: ARIA-8842X\nBalance: \u20A6269,490\n\nReply 1 for receipt\nReply 2 to send again\n0. Exit", reply: "Choose:", options: { "1": 5, "2": 0, "0": -1 } },
    { title: "Balance", body: "Your balances:\n\nGTBank  \u20A6284,500\nKuda    \u20A61,240,000\nOPay    \u20A647,200\n\nTotal   \u20A61,571,700\n\n0. Back", reply: "Choose:", options: { "0": 0 } },
    { title: "Coming soon", body: "This option is part of the\nfull demo.\n\n0. Back to menu", reply: "Choose:", options: { "0": 0 } },
  ];

  const s = phase === "session" ? screens[step] : null;

  useEffect(() => {
    if (phase !== "session" || !s) return;
    if (speakOut) {
      const clean = (s.title + ". " + s.body).replace(/[\u{1F4A1}\u2713\u20A6*#]/gu, "").replace(/\s+/g, " ");
      speak(clean, "English", access === "elderly" ? 0.8 : 1);
    }
    if (haptic) vibrate(60);
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, phase]);

  useEffect(() => {
    if (hint && speakOut) {
      speak(hint, "English");
    }
  }, [hint, speakOut, speak]);

  useEffect(() => {
    if (access === "blind") {
      speak("2G phone active. Tap screen and speak '*000#' to dial. Then tap to speak menu options.", "English");
    }
  }, [access, speak]);

  const tap = (k: string) => {
    setPressedKey(k);
    setTimeout(() => setPressedKey(null), 150);
    if (phase === "dial") {
      const next = (dialed + k).slice(0, 6);
      setDialed(next);
      if (haptic) vibrate(20);
    }
  };

  const callUSSD = () => {
    if (dialed === "*000#") {
      setPhase("session");
      setStep(0);
      setHint(null);
      if (haptic) vibrate([60, 40, 120]);
    } else {
      setHint("Dial *000# to reach ARIA");
      if (haptic) vibrate([200, 80, 200]);
    }
  };

  const processInput = (val: string) => {
    if (!s) return;
    if (step === 3) {
      if (val.trim().length === 0) { setHint("Enter an amount"); return; }
      setStep(4); setInput(""); setHint(null);
      if (haptic) vibrate(40);
      return;
    }
    const key = val.trim();
    const next = s.options?.[key];
    if (next === undefined) {
      setHint(`Reply with one of: ${Object.keys(s.options ?? {}).join(", ")}`);
      if (haptic) vibrate([180, 60, 180]);
      return;
    }
    if (next === -1) {
      setPhase("dial"); setDialed(""); setInput(""); setStep(0); setHint(null);
      return;
    }
    setStep(next); setInput(""); setHint(null);
    if (haptic) vibrate(40);
  };

  const submit = () => processInput(input);

  const handleMicClick = async () => {
    stop(); // Interrupt any ongoing speech
    if (listening) { cancelListen(); return; }
    if (!supported.stt) return;
    try {
      const heard = await listen("English");
      if (heard) {
        const parsed = heard.replace(/one/gi, "1").replace(/two/gi, "2").replace(/three/gi, "3").replace(/four/gi, "4").replace(/five/gi, "5").replace(/six/gi, "6").replace(/seven/gi, "7").replace(/eight/gi, "8").replace(/nine/gi, "9").replace(/zero/gi, "0").replace(/\s/g, "");
        if (phase === "dial") {
          if (parsed.includes("000")) {
            setDialed("*000#");
            setPhase("session");
            setStep(0);
            setHint(null);
            if (haptic) vibrate([60, 40, 120]);
          } else {
            setHint("Please say *000#");
          }
        } else {
          processInput(parsed);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const reset = () => { setPhase("dial"); setDialed(""); setInput(""); setStep(0); setHint(null); stop(); };

  const keys = ["1","2","3","4","5","6","7","8","9","*","0","#"];

  if (phase === "dial") {
    return (
      <div className="flex flex-col h-full" style={{ background: "linear-gradient(to bottom, oklch(0.2 0.02 160), oklch(0.14 0.02 160))" }}>
        <div className="px-5 pt-1 pb-1.5 flex justify-between items-center text-[9px] opacity-70" style={{ color: "oklch(0.92 0.03 160)" }}>
          <span>9:41</span>
          <span className="flex items-center gap-1"><Signal className="size-2.5" /> 2G</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-5 gap-4">
          <div className="text-[10px] opacity-50 uppercase tracking-[0.2em] font-medium" style={{ color: "oklch(0.92 0.03 160)" }}>Dial code</div>
          <div className={`font-bold tabular-nums tracking-widest min-h-[3rem] flex items-center transition-all ${large ? "text-[48px]" : "text-[2rem]"}`} style={{ color: "oklch(0.95 0.04 160)" }}>
            {dialed || <span className="opacity-20 font-light">*000#</span>}
          </div>
          <div className="text-[10px] opacity-60 text-center max-w-[220px] leading-relaxed" style={{ color: "oklch(0.92 0.03 160)" }}>
            Type <span className="font-bold" style={{ color: "oklch(0.75 0.18 140)" }}>*000#</span> and press the green call button to reach ARIA.
          </div>
          {hint && (
            <div className="text-[10px] px-3 py-1.5 rounded-lg animate-[fade-in-up_0.3s_ease]" style={{ color: "oklch(0.8 0.2 30)", background: "oklch(0.25 0.02 160)" }}>
              {hint}
            </div>
          )}
          <div className="grid grid-cols-3 gap-[10px] mt-1">
            {keys.map((k) => (
              <button key={k} onClick={() => tap(k)}
                className={`rounded-full grid place-items-center font-semibold transition-all shadow-lg shadow-black/20 ${large ? "size-[68px] text-[28px]" : "size-[54px] text-xl"} ${pressedKey === k ? "scale-90" : ""}`}
                style={{ background: pressedKey === k ? "oklch(0.4 0.04 160)" : "oklch(0.28 0.02 160)", color: "oklch(0.92 0.03 160)" }}>
                {k}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 mt-1">
            <button onClick={() => { setDialed(dialed.slice(0, -1)); if (haptic) vibrate(15); }}
              className="px-4 py-2.5 rounded-full text-[11px] font-medium transition shadow-lg shadow-black/20"
              style={{ background: "oklch(0.28 0.02 160)", color: "oklch(0.92 0.03 160)" }}>
              &#x232B; Del
            </button>
            <button onClick={callUSSD}
              className={`rounded-full text-white grid place-items-center transition-transform active:scale-95 ${large ? "size-16" : "size-14"}`}
              style={{ background: "linear-gradient(to bottom, oklch(0.6 0.22 140), oklch(0.48 0.2 140))" }}>
              <svg className={`drop-shadow ${large ? "size-7" : "size-6"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.05 2.05a10 10 0 017.95 7.95M14.05 6.15a6 6 0 013.8 3.8M22 12A10 10 0 1112 2" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 14.5L11 10l-4 4-2-2 6-6 6 6-2 2z" />
              </svg>
            </button>
            <button onClick={() => setDialed("*000#")}
              className="px-4 py-2.5 rounded-full text-[11px] font-medium transition shadow-lg shadow-black/20"
              style={{ background: "oklch(0.28 0.02 160)", color: "oklch(0.92 0.03 160)" }}>
              Auto-fill
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative overflow-hidden font-mono-data"
      style={{ background: "oklch(0.1 0.02 160)", color: "oklch(0.85 0.06 140)" }}>
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full blur-3xl pointer-events-none animate-[ussd-glow_3s_ease-in-out_infinite]"
        style={{ background: "oklch(0.65 0.25 140/0.08)" }} />
      <div className="px-5 pt-1 pb-1.5 flex justify-between items-center text-[9px] opacity-60 z-10">
        <span>{s!.title}</span>
        <span className="flex items-center gap-1"><Signal className="size-2.5" /> USSD</span>
      </div>
      <div className={`flex-1 p-5 whitespace-pre-line leading-relaxed overflow-y-auto z-10 ${large ? "text-xl" : "text-[11px]"}`}>
        <div style={{ color: "oklch(0.92 0.04 140)" }}>{s!.body}</div>
        {step === 5 && (
          <div className="mt-4 text-[10px] flex items-center gap-1.5" style={{ color: "oklch(0.65 0.18 140)" }}>
            <span className="size-1.5 rounded-full animate-pulse" style={{ background: "oklch(0.65 0.18 140)" }} />
            Audit logged · NDPR safe
          </div>
        )}
        {hint && (
          <div className="mt-4 text-[10px] px-3 py-2 rounded-lg animate-[fade-in-up_0.3s_ease]"
            style={{ color: "oklch(0.85 0.18 30)", background: "oklch(0.2 0.02 160)" }}>
            {hint}
          </div>
        )}
      </div>
      <div className={`border-t p-4 flex items-center gap-3 z-10 ${large ? "text-lg" : "text-xs"}`}
        style={{ borderColor: "oklch(0.22 0.02 160)", background: "oklch(0.1 0.02 160)" }}>
        <span className="opacity-50 font-bold" style={{ color: "oklch(0.65 0.18 140)" }}>{s!.reply}</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          inputMode={step === 3 ? "numeric" : "text"}
          className="flex-1 bg-transparent outline-none border-b border-dashed text-[oklch(0.92_0.04_140)] placeholder:text-[oklch(0.4_0.02_160)]"
          style={{ borderColor: "oklch(0.35 0.03 160)", caretColor: "oklch(0.65 0.18 140)" }}
          placeholder="type reply"
          autoFocus
        />
        <button onClick={submit}
          className="px-3 py-1.5 text-white rounded-lg text-[10px] font-bold shadow-lg transition-all active:scale-95"
          style={{ background: "linear-gradient(to bottom, oklch(0.6 0.2 140), oklch(0.48 0.18 140))" }}>
          SEND
        </button>
        <button onClick={reset}
          className="px-3 py-1.5 rounded-lg text-[10px] font-medium transition"
          style={{ background: "oklch(0.22 0.02 160)", color: "oklch(0.7 0.03 160)" }}>
          END
        </button>
      </div>

      {access === "blind" && (
        <div 
          onClick={listening ? cancelListen : handleMicClick}
          className="absolute inset-0 z-50 cursor-pointer"
          style={{ background: "#000000" }}
        />
      )}
    </div>
  );
}
