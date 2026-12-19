"use client";

import { useState, useRef, useEffect } from "react";
import { trackLead } from "@/lib/analytics";
import "./chatbot.css";

/* ── Animated Robot SVG Icon ── */
function RobotIcon({ size = 28 }: { size?: number }) {
  return (
    <svg
      className="cb-robot"
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <line x1="18" y1="2" x2="18" y2="7" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" />
      <circle className="cb-robot__antenna-dot" cx="18" cy="1.5" r="1.8" fill="#f97316" />
      <rect x="8" y="7" width="20" height="14" rx="4" fill="#1a1a1a" stroke="rgba(249,115,22,0.5)" strokeWidth="1" />
      <rect className="cb-robot__eye cb-robot__eye--l" x="11.5" y="11" width="4" height="4" rx="1.5" fill="#f97316" />
      <rect className="cb-robot__eye cb-robot__eye--r" x="20.5" y="11" width="4" height="4" rx="1.5" fill="#f97316" />
      <rect className="cb-robot__mouth-bar" x="12" y="17.5" width="1.5" height="2" rx=".5" fill="#f97316" />
      <rect className="cb-robot__mouth-bar" x="14.5" y="16.5" width="1.5" height="3" rx=".5" fill="#f97316" />
      <rect className="cb-robot__mouth-bar" x="17" y="15.5" width="1.5" height="4" rx=".5" fill="#f97316" />
      <rect className="cb-robot__mouth-bar" x="19.5" y="16.5" width="1.5" height="3" rx=".5" fill="#f97316" />
      <rect className="cb-robot__mouth-bar" x="22" y="17.5" width="1.5" height="2" rx=".5" fill="#f97316" />
      <rect x="16" y="21" width="4" height="3" rx="1" fill="#1a1a1a" stroke="rgba(249,115,22,0.3)" strokeWidth=".8" />
      <rect x="7" y="24" width="22" height="10" rx="3.5" fill="#1a1a1a" stroke="rgba(249,115,22,0.5)" strokeWidth="1" />
      <circle cx="18" cy="29" r="2.5" fill="none" stroke="rgba(249,115,22,0.4)" strokeWidth=".8" />
      <circle cx="18" cy="29" r="1" fill="#f97316" opacity=".7" />
      <rect x="2" y="25" width="5" height="8" rx="2.5" fill="#1a1a1a" stroke="rgba(249,115,22,0.4)" strokeWidth=".8" />
      <rect x="29" y="25" width="5" height="8" rx="2.5" fill="#1a1a1a" stroke="rgba(249,115,22,0.4)" strokeWidth=".8" />
    </svg>
  );
}

/* ── Small Robot Avatar (for messages) ── */
function RobotAvatar() {
  return (
    <div className="cb-avatar" aria-hidden>
      <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" width="28" height="28">
        <rect width="28" height="28" rx="14" fill="#141414" />
        <line x1="14" y1="3" x2="14" y2="6" stroke="#f97316" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="14" cy="2.5" r="1.2" fill="#f97316" />
        <rect x="7" y="6" width="14" height="10" rx="2.5" fill="#1a1a1a" stroke="rgba(249,115,22,0.5)" strokeWidth=".8" />
        <rect x="9.5" y="9" width="3" height="3" rx="1" fill="#f97316" />
        <rect x="15.5" y="9" width="3" height="3" rx="1" fill="#f97316" />
        <rect x="6" y="17" width="16" height="9" rx="2.5" fill="#1a1a1a" stroke="rgba(249,115,22,0.4)" strokeWidth=".8" />
        <circle cx="14" cy="21.5" r="1.8" fill="none" stroke="rgba(249,115,22,0.4)" strokeWidth=".6" />
        <circle cx="14" cy="21.5" r=".7" fill="#f97316" opacity=".8" />
      </svg>
    </div>
  );
}

/* ── Types ── */
type NavLink = {
  label: string;
  url: string;
  category: string;
  icon?: string;
  description?: string;
};

type Message = {
  role: string;
  text: string;
  navLinks?: NavLink[];
};

/* ── Render bot text with inline hyperlinks ── */
function BotText({ text }: { text: string }) {
  const combined = /\[([^\]]+)\]\((https?:\/\/[^\)]+)\)|(https?:\/\/[^\s<>"]+)/g;
  let last = 0;
  let i = 0;
  let match: RegExpExecArray | null;
  const nodes: React.ReactNode[] = [];

  while ((match = combined.exec(text)) !== null) {
    if (match.index > last) {
      nodes.push(<span key={`t${i++}`}>{text.slice(last, match.index)}</span>);
    }
    const label = match[1] || match[3];
    const url   = match[2] || match[3];
    nodes.push(
      <a
        key={`a${i++}`}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="cb-inline-link"
      >
        {label}
      </a>
    );
    last = match.index + match[0].length;
  }

  if (last < text.length) {
    nodes.push(<span key={`t${i++}`}>{text.slice(last)}</span>);
  }

  return <>{nodes}</>;
}

/* ── Nav link chips ── */
function NavChips({ links }: { links: NavLink[] }) {
  if (!links || links.length === 0) return null;
  return (
    <div className="cb-nav-chips">
      {links.map((link) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="cb-nav-chip"
          title={link.description}
        >
          {link.icon && <span className="cb-nav-chip__icon">{link.icon}</span>}
          <span className="cb-nav-chip__label">{link.label}</span>
          <svg className="cb-nav-chip__arrow" width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M2 8L8 2M8 2H3.5M8 2V6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </a>
      ))}
    </div>
  );
}

/* ── Voice types (browser Speech APIs aren't in default TS DOM lib) ── */
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}
interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}
interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [history, setHistory] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [showHello, setShowHello] = useState(false);
  const [detectedLanguage, setDetectedLanguage] = useState("en");
  const chatRef = useRef<HTMLDivElement>(null);

  /* ── Voice assistant state ── */
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState(true);
  const [micError, setMicError] = useState<string | null>(null);
  const [sttSupported, setSttSupported] = useState(true);
  const [ttsSupported, setTtsSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const manualStopRef = useRef(false);
  const finalTranscriptRef = useRef("");

  // Detect browser support once on mount (client-only — SSR has no window).
  useEffect(() => {
    const SR =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
    setSttSupported(!!SR);
    setTtsSupported(typeof window !== "undefined" && "speechSynthesis" in window);

    // Stop any in-flight mic/speech when the widget unmounts (e.g. route change).
    return () => {
      recognitionRef.current?.abort();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (!open) {
      const show = setTimeout(() => setShowHello(true), 2000);
      const hide = setTimeout(() => setShowHello(false), 7500);
      return () => { clearTimeout(show); clearTimeout(hide); };
    } else {
      setShowHello(false);
    }
  }, [open]);

  // Accepts an optional override so voice input (which lands in `message`
  // via state, async) can be sent immediately without waiting on a
  // re-render — same request/response handling as the existing text flow.
  const sendMessage = async (overrideText?: string, spokenReply = false) => {
    const userText = (overrideText ?? message).trim();
    if (!userText) return;
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          history,
          detectedLanguage,
        }),
      });
      const data = await res.json();
      // The API returns a non-null `lead` only on the reply where the visitor's
      // contact details were captured.
      if (data.lead) trackLead('chatbot');
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: data.reply, navLinks: data.navLinks ?? [] },
      ]);
      setHistory((prev) => [
        ...prev,
        { role: "user",      content: userText   },
        { role: "assistant", content: data.reply },
      ]);
      if (data.detectedLanguage) setDetectedLanguage(data.detectedLanguage);
      if (spokenReply && voiceReplyEnabled && data.reply) speak(data.reply);
    } catch {
      const fallback = "Something went wrong. Please try again.";
      setMessages((prev) => [...prev, { role: "bot", text: fallback }]);
      if (spokenReply && voiceReplyEnabled) speak(fallback);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") sendMessage();
  };

  const clearChat = () => {
    setMessages([]);
    setHistory([]);
    setDetectedLanguage("en");
    stopSpeaking();
  };

  /* ── Text-to-Speech (browser-native) ── */
  const speak = (text: string) => {
    if (!ttsSupported) return;
    try {
      window.speechSynthesis.cancel(); // don't overlap with any prior utterance
      // Strip markdown links / bare URLs so TTS doesn't read out raw syntax.
      const clean = text
        .replace(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g, "$1")
        .replace(/https?:\/\/[^\s<>"]+/g, "")
        .trim();
      if (!clean) return;
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if (ttsSupported) window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  /* ── Speech-to-Text (browser-native) ── */
  const startListening = () => {
    if (!sttSupported) {
      setMicError("Voice input isn't supported in this browser. Try Chrome or Edge, or type your message instead.");
      return;
    }
    setMicError(null);
    stopSpeaking(); // don't listen while the assistant is talking

    const SR =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
    if (!SR) {
      setMicError("Voice input isn't supported in this browser.");
      return;
    }

    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = detectedLanguage && detectedLanguage !== "en" ? detectedLanguage : "en-US";

    manualStopRef.current = false;
    finalTranscriptRef.current = "";

    recognition.onstart = () => setListening(true);

    recognition.onresult = (e: SpeechRecognitionEventLike) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        if (result.isFinal) {
          finalTranscriptRef.current += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }
      setMessage((finalTranscriptRef.current + interim).trim());
    };

    recognition.onerror = (e: SpeechRecognitionErrorEventLike) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setMicError("Microphone access was denied. Please allow microphone permission in your browser settings and try again.");
      } else if (e.error === "no-speech") {
        setMicError("Didn't catch that — please try again.");
      } else if (e.error !== "aborted") {
        setMicError("Voice input hit a snag. Please try again or type your message.");
      }
      manualStopRef.current = true; // suppress auto-send on the onend that follows
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      const finalText = finalTranscriptRef.current.trim();
      // Natural end (user stopped talking) → auto-submit, per the voice
      // flow. Manual "Stop" click → keep the text in the input, don't send.
      if (!manualStopRef.current && finalText) {
        sendMessage(finalText, true);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setMicError("Couldn't start the microphone. Please try again.");
    }
  };

  const stopListening = () => {
    manualStopRef.current = true;
    recognitionRef.current?.stop();
    setListening(false);
  };

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  return (
    <>

      <div className="cb-fab">

        {open && (
          <div className="cb-window">

            <div className="cb-header">
              <div className="cb-header__left">
                <div className="cb-header__robot-wrap">
                  <RobotIcon size={26} />
                </div>
                <div>
                  <div className="cb-header__title">99 Visual Help Desk</div>
                  <div className="cb-header__status">
                    <span className="cb-header__status-dot" />
                    Online · Ready to help
                  </div>
                </div>
              </div>
              <div className="cb-header__actions">
                {ttsSupported && (
                  <button
                    onClick={() => {
                      if (speaking) stopSpeaking();
                      setVoiceReplyEnabled((v) => !v);
                    }}
                    className="cb-header__btn cb-header__btn--icon"
                    aria-label={voiceReplyEnabled ? "Turn off spoken replies" : "Turn on spoken replies"}
                    title={voiceReplyEnabled ? "Spoken replies: on" : "Spoken replies: off"}
                  >
                    {voiceReplyEnabled ? "🔊" : "🔇"}
                  </button>
                )}
                <button onClick={clearChat} className="cb-header__btn">Clear</button>
                <button onClick={() => setOpen(false)} className="cb-header__close" aria-label="Close">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            </div>

            <div ref={chatRef} className="cb-messages">

              {messages.length === 0 && !loading && (
                <div className="cb-empty">
                  <div className="cb-empty__robot">
                    <RobotIcon size={52} />
                  </div>
                  <p className="cb-empty__text">
                    Namaste 🙏 I&apos;m Nova, your assistant from 99 Visual.<br />
                    Ask me anything about our services.
                  </p>
                </div>
              )}

              {messages.map((msg, index) => (
                <div key={index}>
                  {msg.role === "bot" && (
                    <>
                      <div className="cb-msg-row--bot">
                        <RobotAvatar />
                        <div className="cb-bubble--bot">
                          <BotText text={msg.text} />
                        </div>
                      </div>
                      {msg.navLinks && msg.navLinks.length > 0 && (
                        <NavChips links={msg.navLinks} />
                      )}
                    </>
                  )}
                  {msg.role === "user" && (
                    <div className="cb-msg-row--user">
                      <div className="cb-bubble--user">{msg.text}</div>
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="cb-typing">
                  <RobotAvatar />
                  <div className="cb-typing__dots">
                    <span className="cb-typing__dot" />
                    <span className="cb-typing__dot" />
                    <span className="cb-typing__dot" />
                  </div>
                </div>
              )}
            </div>

            {/* ── Voice status bar: only shown while listening/speaking/erroring ── */}
            {(listening || speaking || micError) && (
              <div className={`cb-voice-bar ${micError ? "cb-voice-bar--error" : ""}`}>
                {listening && (
                  <>
                    <span className="cb-voice-wave" aria-hidden>
                      <span /><span /><span /><span /><span />
                    </span>
                    <span className="cb-voice-bar__text">Listening…</span>
                    <button onClick={stopListening} className="cb-voice-bar__action">Stop</button>
                  </>
                )}
                {!listening && speaking && (
                  <>
                    <span className="cb-voice-speaking-dot" aria-hidden />
                    <span className="cb-voice-bar__text">Speaking…</span>
                    <button onClick={stopSpeaking} className="cb-voice-bar__action">Stop speaking</button>
                  </>
                )}
                {!listening && !speaking && micError && (
                  <>
                    <span className="cb-voice-bar__text">⚠️ {micError}</span>
                    <button onClick={() => setMicError(null)} className="cb-voice-bar__action">Dismiss</button>
                  </>
                )}
              </div>
            )}

            <div className="cb-input-wrap">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder={listening ? "Listening…" : "Ask the AI..."}
                className="cb-input"
                disabled={listening}
              />
              {sttSupported && (
                <button
                  onClick={listening ? stopListening : startListening}
                  className={`cb-mic ${listening ? "cb-mic--listening" : ""}`}
                  aria-label={listening ? "Stop recording" : "Start voice input"}
                  title={listening ? "Stop recording" : "Speak your message"}
                  type="button"
                >
                  {listening ? (
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <rect x="1" y="1" width="11" height="11" rx="2" fill="currentColor" />
                    </svg>
                  ) : (
                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                      <rect x="5" y="1" width="5" height="8" rx="2.5" fill="currentColor" />
                      <path d="M2.5 7v.5a5 5 0 0 0 10 0V7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                      <line x1="7.5" y1="12.5" x2="7.5" y2="14.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                  )}
                </button>
              )}
              <button onClick={() => sendMessage()} className="cb-send" aria-label="Send" disabled={listening}>
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                  <path d="M13 7.5H2M8.5 3l4.5 4.5L8.5 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

          </div>
        )}

        {showHello && !open && (
          <div className="cb-hello">
            <div className="cb-hello__inner">
              <span className="cb-hello__typed">Hello 👋</span>
            </div>
            <div className="cb-hello__sub">How can I assist you today?</div>
          </div>
        )}

        <button
          onClick={() => setOpen(!open)}
          className="cb-trigger"
          aria-label="Open AI chat"
        >
          <RobotIcon size={28} />
          {!open && <span className="cb-trigger__dot" aria-hidden />}
        </button>

      </div>
    </>
  );
}