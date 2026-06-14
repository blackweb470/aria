import { useEffect, useRef, useState } from "react";
import { PhoneCall, Check, Volume2, VolumeX, Mic, Send } from "lucide-react";
import { useSpeech, vibrate } from "@/hooks/use-speech";
import type { AccessMode } from "@/types";

type Msg = { from: "bot" | "user"; text: string; buttons?: string[] };

export default function WhatsAppScreen({ access }: { access: AccessMode }) {
  const large = access === "elderly";
  const iconOnly = access === "literacy";
  const speakOut = access === "blind" || access === "elderly" || access === "literacy";
  const { speak, stop, speaking, listen, supported, listening, cancelListen } = useSpeech();
  const initial: Msg[] = [];
  const [msgs, setMsgs] = useState<Msg[]>(initial);
  const [isTyping, setIsTyping] = useState(false);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [msgs, isTyping]);

  useEffect(() => {
    const last = msgs[msgs.length - 1];
    if (!last || last.from !== "bot") return;
    if (speakOut) speak(last.text.replace(/[\u{1F4B0}\u{1F4E4}\u{1F4F1}\u{1F4FE}\u{2705}\u{274C}\u{1F399}\u{1F475}\u{1F468}\u{1F3E0}\u{2795}\u{1F4BC}\u{1F3E6}\u{26A1}\u{1F4FA}\u{1F4A7}]/gu, ""), "English", access === "elderly" ? 0.85 : 1);
    if (last.text.startsWith("\u2705 Sent")) vibrate([120, 60, 120, 60, 240]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [msgs]);

  useEffect(() => {
    if (access === "blind") {
      speak("WhatsApp active. Tap screen to record voice note.", "English");
    }
  }, [access, speak]);

  useEffect(() => () => stop(), [stop]);
  const push = (m: Msg | Msg[]) => setMsgs((p) => [...p, ...(Array.isArray(m) ? m : [m])]);

  const handle = (btn: string) => {
    const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
    const isPinPrompt = lastMsg && lastMsg.from === "bot" && lastMsg.text.includes("4-digit PIN");
    const displayBtn = isPinPrompt && /^\d+$/.test(btn.trim()) ? "\u2022".repeat(btn.trim().length) : btn;
    
    push({ from: "user", text: displayBtn });
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const lower = btn.toLowerCase();
      const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;

      if (lastMsg && lastMsg.from === "bot" && lastMsg.text.includes("4-digit PIN")) {
        const spokenPin = lower.replace(/one/g, "1").replace(/two/g, "2").replace(/three/g, "3").replace(/four/g, "4").replace(/five/g, "5").replace(/six/g, "6").replace(/seven/g, "7").replace(/eight/g, "8").replace(/nine/g, "9").replace(/zero/g, "0").replace(/\s/g, "");
        if (spokenPin === "1234") {
          push({ from: "bot", text: "\u2705 Sent! Ref ARIA-8842X.\nTransaction successful. New balance: \u20A6269,490.", buttons: ["Send again", "Done"] });
        } else if (lower.includes("cancel")) {
          push({ from: "bot", text: "Transaction cancelled. What else can I do for you?", buttons: ["\u{1F4B0} Balance", "\u{1F4E4} Send Money"] });
        } else {
          push({ from: "bot", text: "\u274C Incorrect PIN. Please try again (Hint: 1234)." });
        }
        return;
      }

      if (lower.includes("hi") || lower.includes("hello") || lower.includes("hey") || lower.includes("menu")) {
        push({ from: "bot", text: "Sannu! Welcome to ARIA \u{1F44B}\nI see your accounts at GTBank, Kuda & OPay. What would you like to do?", buttons: ["\u{1F4B0} Balance", "\u{1F4E4} Send Money", "\u{1F4F1} Airtime", "\u{1F4FE} Pay Bill"] });
      } else if (lower.includes("balance")) {
        push({ from: "bot", text: "Here's your total across all banks:\n\n\u{1F4BC} Salary (GTBank)  \u20A6284,500\n\u{1F3E6} Savings (Kuda)  \u20A61,240,000\n\u{1F475} Mama's (OPay)   \u20A647,200\n\nTotal: \u20A61,571,700", buttons: ["Send Money", "Back"] });
      } else if (lower.includes("send") || lower.includes("transfer")) {
        const amountMatch = lower.match(/\d{3,}/);
        const recipientMatch = lower.match(/mama|chinedu|\b\d{10}\b/);
        
        if (amountMatch && recipientMatch) {
          const amt = amountMatch[0];
          const rec = recipientMatch[0];
          const displayRec = rec === "mama" ? "Mama" : rec === "chinedu" ? "Chinedu" : `account ${rec}`;
          push({ from: "bot", text: `Confirm \u20A6${Number(amt).toLocaleString()} to ${displayRec}?\nUsing Salary Account (cheapest route, \u20A610 fee).`, buttons: ["\u2705 Confirm", "\u274C Cancel"] });
        } else {
          push({ from: "bot", text: "Who are you sending to? You can type the account number or pick a saved contact.", buttons: ["Mama \u{1F475}", "Chinedu \u{1F468}"] });
        }
      } else if (lower.includes("mama")) {
        push({ from: "bot", text: "How much to send Mama?\nPlease type the amount or tap mic to say it \u{1F399}" });
      } else if (lower.includes("chinedu")) {
        push({ from: "bot", text: "How much to send Chinedu?\nPlease type the amount." });
      } else if (/^\d{10}$/.test(lower.replace(/[\s-]/g, ""))) {
        const acc = lower.replace(/[\s-]/g, "");
        push({ from: "bot", text: `I found account ${acc} (Adebayo T. at Access Bank).\nHow much do you want to send them? Please type the amount.` });
      } else if (/^0\d{10}$/.test(lower.replace(/[\s-]/g, ""))) {
        push({ from: "bot", text: `How much airtime for ${lower}? Please type the amount.` });
      } else if (/^\d+$/.test(lower.replace(/[,.]/g, "")) || lower.startsWith("\u20A6")) {
        const amount = lower.replace(/\D/g, "");
        let recipient = "the recipient";
        let isAirtime = false;
        for (let i = msgs.length - 1; i >= 0; i--) {
          const txt = msgs[i].text.toLowerCase();
          if (txt.includes("airtime for")) {
            isAirtime = true;
            const phoneMatch = txt.match(/0\d{10}/);
            if (phoneMatch) recipient = phoneMatch[0];
            break;
          }
          const accMatch = txt.match(/\b\d{10}\b/);
          if (accMatch) {
            recipient = `account ${accMatch[0]}`;
            break;
          } else if (txt.includes("mama")) {
            recipient = "Mama";
            break;
          } else if (txt.includes("chinedu")) {
            recipient = "Chinedu";
            break;
          }
        }
        if (isAirtime) {
          push({ from: "bot", text: `Confirm \u20A6${Number(amount).toLocaleString()} airtime for ${recipient}?\nUsing Salary Account.`, buttons: ["\u2705 Confirm", "\u274C Cancel"] });
        } else {
          push({ from: "bot", text: `Confirm \u20A6${Number(amount).toLocaleString()} to ${recipient}?\nUsing Salary Account (cheapest route, \u20A610 fee).`, buttons: ["\u2705 Confirm", "\u274C Cancel"] });
        }
      } else if (lower.includes("confirm") || lower.includes("yes") || lower.includes("\u2705 confirm")) {
        push({ from: "bot", text: "\u{1F512} Please enter your 4-digit PIN (Hint: 1234) to authorize this transaction." });
      } else if (lower.includes("airtime")) {
        push({ from: "bot", text: "\u{1F4F1} Buy airtime for which number? Type the phone number." });
      } else if (lower.includes("bill")) {
        push({ from: "bot", text: "\u{1F4FE} Which bill?", buttons: ["\u26A1 Electricity", "\u{1F4FA} DStv", "\u{1F4A7} Water"] });
      } else {
        push({ from: "bot", text: "Anything else?", buttons: ["\u{1F4B0} Balance", "\u{1F4E4} Send Money", "\u{1F4F1} Airtime"] });
      }
    }, 1500);
  };

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    handle(input.trim());
    setInput("");
  };

  const handleMicClick = async () => {
    stop();
    if (listening) {
      cancelListen();
      return;
    }
    if (!supported.stt) {
      alert("Speech recognition not supported in this browser. Try Chrome.");
      return;
    }
    try {
      const heard = await listen("English");
      if (heard) {
        handle(heard);
      }
    } catch (e) {
      console.error("Mic error:", e);
    }
  };

  return (
    <div className="flex flex-col h-full relative" style={{ background: "linear-gradient(to bottom, oklch(0.9 0.015 100), oklch(0.88 0.015 100))" }}>
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle, oklch(0.4 0.02 160) 1px, transparent 1px)", backgroundSize: "16px 16px" }} />
      <div className="px-4 py-2.5 text-white flex items-center gap-3 relative z-10 shadow-md" style={{ background: "oklch(0.38 0.08 160)" }}>
        <div className="size-9 rounded-full grid place-items-center text-sm font-bold shadow-lg" style={{ background: "linear-gradient(to bottom right, oklch(0.7 0.16 150), oklch(0.55 0.14 150))" }}>A</div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold truncate">ARIA Banking</div>
          <div className="text-[10px] opacity-80 flex items-center gap-1.5">
            <span className="size-1.5 rounded-full animate-pulse" style={{ background: "oklch(0.75 0.18 140)" }} />
            online · end-to-end encrypted
          </div>
        </div>
        <PhoneCall className="size-5 opacity-80 hover:opacity-100 cursor-pointer transition" />
      </div>
      <div className={`flex-1 overflow-y-auto p-3 space-y-2.5 relative z-10 ${large && "text-base"}`}>
        {msgs.map((m, i) => (
          <div key={i} className={`flex animate-[fade-in-up_0.3s_ease] ${m.from === "user" ? "justify-end" : "justify-start"}`} style={{ animationDelay: `${i * 0.05}s` }}>
            <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[11px] whitespace-pre-line shadow-sm leading-relaxed ${m.from === "user" ? "rounded-br-sm" : "rounded-bl-sm border"} ${large && "text-xl p-4"}`}
              style={m.from === "user"
                ? { background: "linear-gradient(to bottom right, oklch(0.82 0.1 150), oklch(0.78 0.1 150))", color: "oklch(0.18 0.04 160)" }
                : { background: "white", color: "oklch(0.2 0.04 160)", borderColor: "oklch(0.9 0.01 100)" }}>
              {iconOnly && m.from === "bot" ? m.text.split("\n")[0] : m.text}
              <div className={`text-[8px] mt-1 flex justify-end gap-1 ${m.from === "user" ? "" : "text-muted-gray"} ${large && "text-xs"}`}
                style={m.from === "user" ? { color: "oklch(0.45 0.08 160)" } : {}}>
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                {m.from === "user" && <Check className="size-2.5" />}
              </div>
              {m.buttons && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {m.buttons.map((b) => (
                    <button key={b} onClick={() => handle(b)}
                      className={`px-3 py-1.5 border rounded-full text-[10px] font-medium transition shadow-sm active:scale-95 ${large && "text-base py-2.5 px-4"}`}
                      style={{ background: "oklch(0.96 0.02 150)", borderColor: "oklch(0.85 0.05 150)", color: "oklch(0.35 0.1 160)" }}>
                      {b}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start animate-[fade-in-up_0.3s_ease]">
            <div className={`rounded-2xl rounded-bl-sm border px-3.5 py-3 shadow-sm`}
              style={{ background: "white", borderColor: "oklch(0.9 0.01 100)" }}>
              <div className="flex gap-1 items-center h-4">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-1.5 rounded-full bg-[#888888]/50"
                    style={{ animation: `typing-dot 1s ease-in-out ${i * 0.15}s infinite` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>
      <form onSubmit={handleInputSubmit} className="p-2.5 flex items-center gap-2 relative z-10 border-t" style={{ background: "rgba(255,255,255,0.8)", backdropFilter: "blur(8px)", borderColor: "oklch(0.88 0.01 100)" }}>
        <button type="button"
          onClick={() => (speaking ? stop() : speak(msgs[msgs.length - 1]?.text ?? "", "English"))}
          aria-label={speaking ? "Stop speaking" : "Read message aloud"}
          className={`size-10 shrink-0 rounded-full grid place-items-center transition-all shadow-sm ${speaking ? "bg-red-500 text-white" : "text-foreground"}`}
          style={speaking ? {} : { background: "oklch(0.95 0.01 100)" }}>
          {speaking ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        </button>
        <div className={`flex-1 rounded-full px-4 py-2 text-[13px] flex items-center bg-white border shadow-sm transition-all focus-within:border-[#00E5A0]/50 focus-within:ring-2 focus-within:ring-[#00E5A0]/20 ${large && "text-lg py-3"}`} style={{ borderColor: "oklch(0.9 0.01 100)" }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={speaking ? "Reading aloud..." : "Message"}
            className="w-full bg-transparent outline-none text-gray-900 placeholder-gray-400"
            disabled={speaking}
          />
        </div>
        {input.trim() ? (
          <button type="submit" className="size-10 shrink-0 rounded-full grid place-items-center text-white shadow-md hover:shadow-lg transition-all active:scale-95"
            style={{ background: "#00E5A0" }}>
            <Send className="size-4 -ml-0.5" />
          </button>
        ) : (
          <button type="button" onClick={handleMicClick} aria-label={listening ? "Stop listening" : "Record voice note"} className={`size-10 shrink-0 rounded-full grid place-items-center text-white shadow-md hover:shadow-lg transition-all active:scale-95 ${listening ? "bg-red-500 animate-pulse" : ""}`}
            style={listening ? {} : { background: "linear-gradient(to bottom right, oklch(0.45 0.13 162), oklch(0.38 0.12 162))" }}>
            <Mic className="size-4" />
          </button>
        )}
      </form>
      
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
