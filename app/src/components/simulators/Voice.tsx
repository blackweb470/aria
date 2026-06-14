import { useEffect, useState, useRef } from "react";
import { PhoneCall, Phone, Mic, MicOff, ShieldCheck, AlertCircle, Send } from "lucide-react";
import { useSpeech, vibrate } from "@/hooks/use-speech";
import type { AccessMode } from "@/types";

type VoiceState = "idle" | "calling" | "listen" | "thinking" | "speaking" | "auth" | "done";
const langs = ["English", "Pidgin", "Hausa", "Yoruba", "Igbo"];

export default function VoiceScreen({ access }: { access: AccessMode }) {
  const [state, setState] = useState<VoiceState>("idle");
  const [lang, setLang] = useState("English");
  const [transcript, setTranscript] = useState<{ who: "aria" | "you"; text: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { supported, speaking, listening, speak, stop, listen, cancelListen } = useSpeech();
  const elderly = access === "elderly";
  const rate = elderly ? 0.85 : 1;

  const add = (who: "aria" | "you", text: string) => setTranscript((p) => [...p, { who, text }]);



  const ariaSay = async (text: string) => {
    add("aria", text);
    setState("speaking");
    if (access !== "deaf") {
      if (supported.tts) await speak(text, lang, rate);
    } else {
      vibrate([50, 50, 50]);
      await new Promise((r) => setTimeout(r, Math.max(text.length * 40, 1500)));
    }
  };

  const [textInput, setTextInput] = useState("");
  const [stepState, setStepState] = useState<"menu" | "ask_recipient" | "ask_amount" | "ask_airtime_num" | "ask_airtime_amt" | "auth" | "done">("menu");
  const stepRef = useRef(stepState);
  const setStep = (s: any) => { stepRef.current = s; setStepState(s); };

  const [txState, setTxState] = useState({ intent: "", amount: 0, recipient: "" });
  const txRef = useRef(txState);
  const setTx = (t: any) => { txRef.current = t; setTxState(t); };

  const processQuery = async (heard: string) => {
    add("you", heard);
    setState("thinking");
    const t = heard.toLowerCase();
    const currentStep = stepRef.current;
    const currentTx = txRef.current;

    if (currentStep === "menu") {
      if (/1|one|send|transfer/.test(t)) {
        setTx({ ...currentTx, intent: "send" });
        setStep("ask_recipient");
        await ariaSay("Who do you want to send money to? (e.g. Mama)");
        startListening();
      } else if (/2|two|airtime|airtel/.test(t)) {
        setTx({ ...currentTx, intent: "airtime" });
        setStep("ask_airtime_num");
        await ariaSay("Which number are you buying airtime for?");
        startListening();
      } else if (/3|three|balance/.test(t)) {
        await ariaSay("Your balance across all banks is one million, five hundred and seventy-one thousand, seven hundred naira. Say 1 to send money, 2 for airtime.");
        setStep("menu");
        startListening();
      } else {
        await ariaSay("Sorry, please say 1 to send money, 2 for airtime, or 3 for balance.");
        startListening();
      }
      setState("done");
      return;
    }

    if (currentStep === "ask_recipient") {
      const recipient = /mama/.test(t) ? "Mama" : /chinedu|brother/.test(t) ? "Chinedu" : t;
      setTx({ ...currentTx, recipient });
      setStep("ask_amount");
      await ariaSay(`Sending to ${recipient}. How much are you sending?`);
      setState("done");
      startListening();
      return;
    }

    if (currentStep === "ask_airtime_num") {
      setTx({ ...currentTx, recipient: t });
      setStep("ask_airtime_amt");
      await ariaSay("And how much airtime?");
      setState("done");
      startListening();
      return;
    }

    if (currentStep === "ask_amount" || currentStep === "ask_airtime_amt") {
      let amount = 0;
      const amountMatch = t.match(/(\d{1,3}(?:[,.]?\d{3})*)\s*(k|thousand|naira)?/);
      if (amountMatch) {
        amount = parseInt(amountMatch[1].replace(/[,.]/g, ""), 10);
        if (/k|thousand/.test(amountMatch[2] ?? "")) amount *= 1000;
      } else if (/fifteen/.test(t)) {
        amount = 15000;
      } else if (/ten/.test(t)) {
        amount = 10000;
      } else if (/five/.test(t)) {
        amount = 5000;
      } else if (/one/.test(t)) {
        amount = 1000;
      }
      
      if (amount === 0) {
        await ariaSay("I didn't catch the amount. Please say a number, like fifteen thousand.");
        setState("done");
        startListening();
        return;
      }
      setTx({ ...currentTx, amount });
      setStep("auth");
      if (currentTx.intent === "send") {
        await ariaSay(`Send ${amount.toLocaleString()} naira to ${currentTx.recipient}. To prevent fraud, please say your 4-digit PIN or type it below to authorise.`);
      } else {
        await ariaSay(`Buy ${amount.toLocaleString()} naira airtime for ${currentTx.recipient}. To prevent fraud, please say your 4-digit PIN or type it below to authorise.`);
      }
      setState("auth");
      startListening();
      return;
    }

    if (state === "auth" || currentStep === "auth") {
      if (/\d/.test(t) || /pin|confirm|yes|ok|send|do it|1|one/.test(t)) {
        await ariaSay("Authenticating... Voice print and PIN matched. Transaction processing.");
        vibrate([120, 60, 240]);
        await ariaSay(`Done. ${currentTx.intent === "send" ? "Money sent" : "Airtime bought"}. Receipt sent.`);
        setStep("menu");
        setState("done");
      } else {
        await ariaSay("Transaction cancelled.");
        setStep("menu");
        setState("done");
      }
      return;
    }
  };

  const startListening = async () => {
    stop(); // Allow barge-in interruption
    if (!supported.stt) {
      setError("Speech recognition not supported here. Please type below.");
      return;
    }
    setError(null);
    setState("listen");
    try {
      const heard = await listen(lang);
      if (heard) {
        await processQuery(heard);
      } else {
        setState("done");
      }
    } catch (e: any) {
      setError(e?.message ?? "Microphone error. Try typing below.");
      setState("done");
    }
  };

  const confirmAuth = startListening;

  const startCall = async () => {
    setError(null);
    setTranscript([]);
    setState("done");
    setStep("menu");
    setTx({ intent: "", amount: 0, recipient: "" });
    
    const greeting = lang === "Pidgin"
      ? "Welcome back. Say 1 to send money, 2 to buy airtime, 3 for balance."
      : "Welcome to ARIA. Say 1 to send money, 2 to buy airtime, or 3 for balance.";
    await ariaSay(greeting);
    startListening();
  };

  const endCall = () => {
    cancelListen();
    stop();
    setState("idle");
    setTranscript([]);
    setError(null);
  };

  useEffect(() => {
    if (access === "blind") {
      speak("Voice call active. Tap screen to receive call.", "English");
    }
  }, [access, speak]);

  useEffect(() => () => { stop(); cancelListen(); }, [stop, cancelListen]);

  const statusText = listening ? "Listening\u2026" : speaking ? "ARIA speaking\u2026" : state === "thinking" ? "Thinking\u2026" : state === "auth" ? "Awaiting confirmation" : "Connected";
  const statusColor = listening ? "bg-[oklch(0.7_0.22_25)]" : speaking ? "bg-[oklch(0.75_0.2_140)]" : "bg-white/40";

  return (
    <div className="flex flex-col h-full relative overflow-hidden font-mono-data"
      style={{ background: "oklch(0.1 0.02 160)", color: "oklch(0.85 0.06 140)" }}>
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full blur-3xl pointer-events-none animate-[ussd-glow_3s_ease-in-out_infinite]"
        style={{ background: "oklch(0.65 0.25 140/0.08)" }} />
      <div className="px-5 pt-1 pb-1.5 flex justify-between items-center text-[9px] opacity-60 z-10">
        <span className="flex items-center gap-1.5">
          <PhoneCall className="size-2.5" /> NETWORK CALL
        </span>
        <span className="uppercase tracking-wider">{lang}</span>
      </div>

      {state === "idle" && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-5 z-10">
          <div className="relative">
            <div className="size-24 rounded-full grid place-items-center border"
              style={{ background: "oklch(0.15 0.03 160)", borderColor: "oklch(0.25 0.04 160)" }}>
              <Phone className="size-10 opacity-80" />
            </div>
          </div>
          <div>
            <div className="text-sm font-semibold uppercase tracking-widest">Free Callback</div>
            <p className="text-[10px] opacity-60 mt-1 max-w-[240px] mx-auto leading-relaxed">Speak to ARIA in your language. Connect mic to start.</p>
          </div>
          <div className="flex gap-2 flex-wrap justify-center">
            {langs.map((l) => (
              <button key={l} onClick={() => setLang(l)}
                className="px-3 py-1.5 rounded-sm text-[10px] border transition-all"
                style={lang === l ? { background: "oklch(0.3 0.05 160)", borderColor: "oklch(0.5 0.1 160)", color: "oklch(0.95 0.05 140)" } : { borderColor: "oklch(0.2 0.03 160)", color: "oklch(0.6 0.05 140)" }}>
                {l}
              </button>
            ))}
          </div>
          {!supported.stt && (
            <div className="text-[10px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
              style={{ color: "oklch(0.85 0.15 60)", background: "oklch(0.2 0.03 160)", border: "1px solid oklch(0.3 0.05 160)" }}>
              <AlertCircle className="size-3" /> Speech recognition needs Chrome/Edge
            </div>
          )}
          <button onClick={startCall}
            className="mt-1 px-6 py-3 rounded-full text-xs font-bold flex items-center gap-2 transition-all active:scale-95 text-white shadow-lg"
            style={{ background: "linear-gradient(to bottom, oklch(0.6 0.22 140), oklch(0.48 0.2 140))" }}>
            <PhoneCall className="size-4" /> Receive call
          </button>
        </div>
      )}

      {state === "calling" && (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 z-10">
          <div className="relative">
            <div className="size-28 rounded-full grid place-items-center animate-pulse border"
              style={{ background: "oklch(0.15 0.03 160)", borderColor: "oklch(0.25 0.04 160)" }}>
              <PhoneCall className="size-12 opacity-80" />
            </div>
          </div>
          <div className="text-sm font-medium uppercase tracking-widest">Calling...</div>
          <div className="text-[10px] opacity-60">+234 700 000 ARIA</div>
          <div className="flex gap-1 mt-1">
            {[0,1,2].map((i) => (
              <span key={i} className="size-1.5 rounded-full bg-white/60" style={{ animation: `typing-dot 1s ease-in-out ${i * 0.15}s infinite` }} />
            ))}
          </div>
        </div>
      )}

      {state !== "idle" && state !== "calling" && (
        <div className="flex-1 flex flex-col z-10">
          <div className="px-5 pt-2 pb-2 flex items-center gap-2.5 text-[10px]">
            <div className={`size-2 rounded-full ${(listening || speaking) && "animate-pulse"} ${statusColor}`} />
            <span className="opacity-80">{statusText}</span>
            <div className="ml-auto flex items-end gap-[3px] h-5">
              {[0,1,2,3,4].map((i) => (
                <span key={i} className={`w-[3px] rounded-full transition-all ${(listening || speaking) ? "" : "opacity-30"}`}
                  style={{ background: "oklch(0.7 0.2 140)", animationDelay: `${i*0.1}s`, height: `${30 + i * 18}%`, animation: (listening || speaking) ? `wave-bar 0.8s ease-in-out ${i*0.1}s infinite alternate` : "none" }} />
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3">
            {transcript.map((t, i) => (
              <div key={i} className={`animate-[fade-in-up_0.3s_ease] ${t.who === "aria" ? "flex justify-start" : "flex justify-end"}`}>
                <div className={`max-w-[90%] px-3.5 py-2 text-[11px] leading-relaxed border-l-2 ${elderly && "text-lg p-4"}`}
                  style={t.who === "aria"
                    ? { borderColor: "oklch(0.3 0.05 160)", background: "transparent", color: "oklch(0.85 0.06 140)" }
                    : { borderColor: "oklch(0.6 0.2 140)", background: "transparent", color: "oklch(0.95 0.08 140)" }}>
                  <span className={`opacity-50 text-[9px] font-bold uppercase tracking-widest block mb-0.5 ${elderly && "text-xs"}`}>{t.who === "aria" ? "ARIA:" : "YOU:"}</span>
                  {t.text}
                </div>
              </div>
            ))}
            {state === "auth" && (
              <div className="mt-4 p-3 rounded-xl text-[10px] flex items-center gap-2.5 animate-[fade-in-up_0.3s_ease]"
                style={{ background: "linear-gradient(to right, rgba(255,255,255,0.1), rgba(255,255,255,0.05))", border: "1px solid oklch(0.7 0.18 140/0.3)" }}>
                <ShieldCheck className="size-4" style={{ color: "oklch(0.7 0.18 140)" }} />
                <span>Say <span className="font-bold" style={{ color: "oklch(0.75 0.2 140)" }}>&quot;confirm&quot;</span> to authorise</span>
              </div>
            )}
            {error && (
              <div className="mt-4 p-3 rounded-xl text-[10px] flex items-center gap-2 animate-[fade-in-up_0.3s_ease]"
                style={{ background: "oklch(0.55 0.22 25/0.2)", border: "1px solid oklch(0.7 0.22 25/0.4)" }}>
                <AlertCircle className="size-3.5" style={{ color: "oklch(0.85 0.15 60)" }} /> {error}
              </div>
            )}
          </div>
          <div className="p-4 flex flex-col gap-3 border-t z-10" style={{ borderColor: "oklch(0.2 0.03 160)", background: "oklch(0.1 0.02 160)" }}>
            <form onSubmit={async (e) => { 
              e.preventDefault(); 
              if (textInput.trim() && !speaking && state !== "thinking") { 
                const t = textInput.trim(); 
                setTextInput(""); 
                stop(); 
                await processQuery(t); 
              } 
            }} className="flex items-center gap-2">
              <input 
                type="text" 
                value={textInput} 
                onChange={(e) => setTextInput(e.target.value)} 
                placeholder="type response..." 
                className={`flex-1 bg-transparent px-2 py-1 outline-none ${elderly ? "text-sm" : "text-xs"} border-b border-dashed transition-colors`}
                style={{ borderColor: "oklch(0.35 0.03 160)", caretColor: "oklch(0.65 0.18 140)", color: "oklch(0.95 0.06 140)" }}
                disabled={speaking || state === "thinking"}
              />
              {textInput.trim() && (
                <button type="submit" className="px-3 py-1.5 shrink-0 rounded-sm grid place-items-center shadow-lg transition-colors"
                  style={{ background: "oklch(0.3 0.05 160)", color: "oklch(0.85 0.06 140)" }}>
                  <Send className="size-3.5" />
                </button>
              )}
            </form>
            <div className="flex items-center gap-3">
              {state === "auth" ? (
                <button onClick={confirmAuth} disabled={listening || speaking}
                  className="flex-1 py-3 rounded-full text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg transition-all active:scale-95 text-white"
                  style={{ background: "linear-gradient(to right, oklch(0.6 0.22 140), oklch(0.48 0.2 140))" }}>
                  <Mic className="size-4" /> Speak to confirm
                </button>
              ) : (
                <button
                  onClick={listening ? cancelListen : startListening}
                  disabled={speaking || state === "thinking"}
                  className={`flex-1 py-3 rounded-full text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-all active:scale-95 ${listening ? "text-white shadow-lg" : ""}`}
                  style={listening ? { background: "linear-gradient(to bottom, oklch(0.6 0.22 140), oklch(0.48 0.2 140))" } : { background: "oklch(0.2 0.03 160)", color: "oklch(0.85 0.06 140)", border: "1px solid oklch(0.3 0.05 160)" }}>
                  {listening ? <><MicOff className="size-4" /> Stop listening</> : <><Mic className="size-4" /> Tap & speak</>}
                </button>
              )}
              <button onClick={endCall} aria-label="End call"
                className="size-12 rounded-full grid place-items-center shadow-lg transition-all active:scale-95 shrink-0 border"
                style={{ background: "oklch(0.15 0.03 160)", borderColor: "oklch(0.25 0.04 160)", color: "oklch(0.7 0.04 160)" }}>
                <Phone className="size-5 rotate-[135deg]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {access === "blind" && (
        <div 
          onClick={state === "idle" ? startCall : (state === "auth" ? confirmAuth : (listening ? cancelListen : startListening))}
          className="absolute inset-0 z-50 cursor-pointer"
          style={{ background: "#000000" }}
        />
      )}
    </div>
  );
}
