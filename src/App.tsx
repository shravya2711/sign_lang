import React, { useCallback, useMemo, useState } from "react";
import { Volume2, VolumeX, Copy, Check, AlertCircle } from "lucide-react";
import {
  ConversationMessage,
  RecognitionResult,
  SignLanguageCode,
  SignSequence,
} from "./types/sign";
import { SignStageCanvas } from "./components/SignStageCanvas";
import { CameraSignCapture } from "./components/CameraSignCapture";
import { SpeakerInputPanel } from "./components/SpeakerInputPanel";
import { ConversationFeed } from "./components/ConversationFeed";
import { DictionaryView } from "./components/DictionaryView";
import { FingerspellingView } from "./components/FingerspellingView";
import { speakTextViaGemini, stopActiveSpeech } from "./utils/audioPlayer";

type NavTab = "studio" | "dictionary" | "fingerspelling" | "transcript";
type StudioLayout = "split" | "to-sign" | "to-speech";

const INITIAL_ASL_SEQUENCE: SignSequence = {
  language: "ASL",
  english: "Hello, welcome!",
  glossSentence: "HELLO WELCOME",
  nonManualMarker: "warm",
  signs: [
    {
      id: "init-hello",
      gloss: "HELLO",
      word: "Hello",
      poseKey: "HELLO",
      isFingerspelled: false,
      durationMs: 900,
      description: "Flat B-hand touches right temple and arcs outward in a crisp salute.",
    },
    {
      id: "init-welcome",
      gloss: "WELCOME",
      word: "Welcome",
      poseKey: "WELCOME",
      isFingerspelled: false,
      durationMs: 900,
      description: "Open flat palm sweeps smoothly inward toward the torso in a welcoming arc.",
    },
  ],
};

const INITIAL_ISL_SEQUENCE: SignSequence = {
  language: "ISL",
  english: "Namaste, welcome!",
  glossSentence: "NAMASTE WELCOME",
  nonManualMarker: "warm",
  signs: [
    {
      id: "init-isl-namaste",
      gloss: "NAMASTE",
      word: "Namaste",
      poseKey: "NAMASTE",
      isFingerspelled: false,
      durationMs: 950,
      description: "Both flat palms press warmly together at chest center with a gentle bow.",
    },
    {
      id: "init-isl-welcome",
      gloss: "WELCOME",
      word: "Welcome",
      poseKey: "WELCOME",
      isFingerspelled: false,
      durationMs: 900,
      description: "Open flat palm sweeps smoothly inward toward the torso in a welcoming arc.",
    },
  ],
};

function formatTime(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("studio");
  const [studioLayout, setStudioLayout] = useState<StudioLayout>("split");
  const [signLanguage, setSignLanguage] = useState<SignLanguageCode>("ASL");

  const [activeSequence, setActiveSequence] = useState<SignSequence | null>(
    INITIAL_ASL_SEQUENCE
  );
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoVoice, setAutoVoice] = useState(true);
  const [voiceName, setVoiceName] = useState<"Kore" | "Puck" | "Zephyr" | "Fenrir">("Kore");
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [externalVideoToAnalyze, setExternalVideoToAnalyze] = useState<Blob | null>(null);
  const [copiedTranscript, setCopiedTranscript] = useState(false);

  const handleChangeSignLanguage = useCallback((lang: SignLanguageCode) => {
    setSignLanguage(lang);
    setActiveSequence((prev) => {
      if (
        !prev ||
        prev === INITIAL_ASL_SEQUENCE ||
        prev === INITIAL_ISL_SEQUENCE ||
        prev.glossSentence === "HELLO WELCOME" ||
        prev.glossSentence === "NAMASTE WELCOME"
      ) {
        return lang === "ISL" ? INITIAL_ISL_SEQUENCE : INITIAL_ASL_SEQUENCE;
      }
      return prev;
    });
  }, []);

  const handleSpeak = useCallback(
    async (text: string) => {
      await speakTextViaGemini(text, voiceName, setIsSpeaking);
    },
    [voiceName]
  );

  const translateAndAnimate = useCallback(
    async (
      text: string,
      role: "speaker" | "signer",
      sourceType: "text" | "speech" | "webcam" | "video-upload",
      alsoSpeak: boolean
    ) => {
      setIsTranslating(true);
      setGlobalError(null);
      try {
        const res = await fetch("/api/sign/translate-to-sign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, signLanguage }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Sign translation failed.");
        }

        const seq = { language: signLanguage, ...(data as SignSequence) };
        setActiveSequence(seq);

        const newMsg: ConversationMessage = {
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role,
          language: seq.language || signLanguage,
          timestamp: formatTime(),
          english: seq.english,
          glossSentence: seq.glossSentence,
          signs: seq.signs,
          nonManualMarker: seq.nonManualMarker,
          sourceType,
        };
        setMessages((prev) => [newMsg, ...prev]);

        if (alsoSpeak) {
          handleSpeak(seq.english);
        }
      } catch (err) {
        setGlobalError(err instanceof Error ? err.message : "Could not translate to sign language.");
      } finally {
        setIsTranslating(false);
      }
    },
    [handleSpeak, signLanguage]
  );

  const handleSpeakerSubmit = useCallback(
    async (text: string, sourceType: "text" | "speech", alsoSpeak: boolean) => {
      await translateAndAnimate(text, "speaker", sourceType, alsoSpeak);
    },
    [translateAndAnimate]
  );

  const handleQuickSignerReply = useCallback(
    async (english: string) => {
      await translateAndAnimate(english, "signer", "webcam", autoVoice);
    },
    [translateAndAnimate, autoVoice]
  );

  const handleCameraRecognized = useCallback(
    (result: RecognitionResult, sourceType: "webcam" | "video-upload", audioUrl?: string) => {
      const msg: ConversationMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "signer",
        language: result.language || signLanguage,
        timestamp: formatTime(),
        english: result.english,
        glossSentence: result.glosses.join(" "),
        observation: result.observation,
        confidence: result.confidence,
        alternateInterpretations: result.alternateInterpretations,
        audioUrl,
        sourceType,
      };
      setMessages((prev) => [msg, ...prev]);

      // If inline audioUrl wasn't synthesized yet and autoVoice is on, fall back to direct speak
      if (!audioUrl && autoVoice && result.english) {
        handleSpeak(result.english);
      }
    },
    [autoVoice, handleSpeak, signLanguage]
  );

  const handleUpdateActiveSequence = useCallback((updated: SignSequence) => {
    setActiveSequence(updated);
    setMessages((prev) => {
      if (prev.length === 0) return prev;
      const [latest, ...rest] = prev;
      if (latest.english === updated.english) {
        return [{ ...latest, glossSentence: updated.glossSentence, signs: updated.signs }, ...rest];
      }
      return prev;
    });
  }, []);

  const handleReplayMessageSign = useCallback(
    async (msg: ConversationMessage) => {
      const targetLang = msg.language || signLanguage;
      if (msg.signs && msg.signs.length > 0) {
        setActiveSequence({
          language: targetLang,
          english: msg.english,
          glossSentence: msg.glossSentence || msg.english.toUpperCase(),
          nonManualMarker: msg.nonManualMarker || "neutral",
          signs: msg.signs,
        });
        return;
      }
      // If message came from camera recognition without keyframes yet, synthesize its sign sequence
      setIsTranslating(true);
      setGlobalError(null);
      try {
        const res = await fetch("/api/sign/translate-to-sign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: msg.english, signLanguage: targetLang }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not animate sign.");
        const seq = { language: targetLang, ...(data as SignSequence) };
        setActiveSequence(seq);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msg.id
              ? { ...m, language: targetLang, signs: seq.signs, nonManualMarker: seq.nonManualMarker }
              : m
          )
        );
      } catch (err) {
        setGlobalError(err instanceof Error ? err.message : "Could not replay sign.");
      } finally {
        setIsTranslating(false);
      }
    },
    [signLanguage]
  );

  const handleResetSession = () => {
    stopActiveSpeech();
    setMessages([]);
    setActiveSequence(signLanguage === "ISL" ? INITIAL_ISL_SEQUENCE : INITIAL_ASL_SEQUENCE);
    setGlobalError(null);
  };

  const contextHistory = useMemo(
    () => messages.slice(0, 5).map((m) => `${m.role}: ${m.english}`).reverse(),
    [messages]
  );

  const handleCopyTranscript = () => {
    const text = [...messages]
      .reverse()
      .map(
        (m) =>
          `[${m.timestamp}] ${m.role === "speaker" ? "Speaker" : "Signer"}: ${m.english}${
            m.glossSentence ? ` (Gloss: ${m.glossSentence})` : ""
          }`
      )
      .join("\n");
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedTranscript(true);
      setTimeout(() => setCopiedTranscript(false), 2000);
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8">
          {/* Zone 1: Single-element wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab("studio");
            }}
            className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0"
          >
            SignBridge
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="flex items-center gap-6 overflow-x-auto">
            {(
              [
                { id: "studio", label: "Live Studio" },
                { id: "dictionary", label: "Dictionary" },
                { id: "fingerspelling", label: "Fingerspelling" },
                { id: "transcript", label: "Transcript" },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`text-sm font-medium pb-0.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "text-blue-700 border-blue-700"
                      : "text-slate-600 border-transparent hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={handleResetSession}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            New Session
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {activeTab === "studio" && (
          <>
            {/* Workspace Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
              <div className="space-y-0.5">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 font-display">
                  Bidirectional Sign Language Communication
                </h1>
                <p className="text-sm text-slate-600">
                  Convert text and speech into animated sign language video, and translate camera or video signing back into spoken English.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {/* Sign Language Selector (ASL / ISL) */}
                <div
                  role="group"
                  aria-label="Sign language standard"
                  className="flex items-center p-1 bg-slate-200/70 rounded-lg"
                >
                  {(
                    [
                      { id: "ASL", label: "ASL" },
                      { id: "ISL", label: "ISL" },
                    ] as const
                  ).map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => handleChangeSignLanguage(lang.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        signLanguage === lang.id
                          ? "bg-blue-700 text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>

                {/* Layout Mode Segmented Control */}
                <div className="flex items-center p-1 bg-slate-200/70 rounded-lg">
                  {(
                    [
                      { id: "split", label: "Split View" },
                      { id: "to-sign", label: "Text/Speech → Sign" },
                      { id: "to-speech", label: "Sign → Text/Speech" },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setStudioLayout(mode.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        studioLayout === mode.id
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                {/* Voice Settings */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (autoVoice) stopActiveSpeech();
                      setAutoVoice((v) => !v);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      autoVoice
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {autoVoice ? (
                      <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    {autoVoice ? "Auto-Voice On" : "Auto-Voice Off"}
                  </button>

                  <select
                    aria-label="Interpreter voice"
                    value={voiceName}
                    onChange={(e) =>
                      setVoiceName(e.target.value as "Kore" | "Puck" | "Zephyr" | "Fenrir")
                    }
                    className="px-2.5 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  >
                    <option value="Kore">Voice: Kore</option>
                    <option value="Puck">Voice: Puck</option>
                    <option value="Zephyr">Voice: Zephyr</option>
                    <option value="Fenrir">Voice: Fenrir</option>
                  </select>
                </div>
              </div>
            </div>

            {globalError && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900">
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <span>{globalError}</span>
              </div>
            )}

            {/* Main Interactive Bidirectional Stage */}
            <div
              className={`grid gap-6 items-start ${
                studioLayout === "split" ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1 max-w-3xl mx-auto"
              }`}
            >
              {/* Channel A: Text & Speech -> Sign Language Video */}
              {(studioLayout === "split" || studioLayout === "to-sign") && (
                <section
                  aria-label="Text and Speech to Sign Language"
                  className={`${studioLayout === "split" ? "lg:col-span-6" : ""} space-y-4`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-800">
                      Channel 1 · Text &amp; Speech → Sign Video
                    </span>
                    <span>{signLanguage} Interpreter Avatar</span>
                  </div>

                  <SignStageCanvas
                    sequence={activeSequence}
                    onUpdateSequence={handleUpdateActiveSequence}
                    onSpeak={handleSpeak}
                    isSpeaking={isSpeaking}
                    onSendVideoToRecognizer={(blob) => {
                      setExternalVideoToAnalyze(blob);
                      if (studioLayout === "to-sign") setStudioLayout("split");
                    }}
                  />

                  <SpeakerInputPanel
                    signLanguage={signLanguage}
                    onTranslateToSign={handleSpeakerSubmit}
                    isTranslating={isTranslating}
                  />
                </section>
              )}

              {/* Channel B: Sign Language Video / Camera -> Text & Speech */}
              {(studioLayout === "split" || studioLayout === "to-speech") && (
                <section
                  aria-label="Sign Language Video to Text and Speech"
                  className={`${studioLayout === "split" ? "lg:col-span-6" : ""} space-y-4`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-800">
                      Channel 2 · Sign Camera &amp; Video → Text &amp; Speech
                    </span>
                    <span>Visual {signLanguage} Recognition</span>
                  </div>

                  <CameraSignCapture
                    signLanguage={signLanguage}
                    onRecognized={handleCameraRecognized}
                    contextHistory={contextHistory}
                    autoVoice={autoVoice}
                    voiceName={voiceName}
                    onSpeakText={handleSpeak}
                    externalVideoToAnalyze={externalVideoToAnalyze}
                    onClearExternalVideo={() => setExternalVideoToAnalyze(null)}
                  />
                </section>
              )}
            </div>

            {/* Live Bidirectional Conversation Thread */}
            <ConversationFeed
              messages={messages}
              onReplaySign={handleReplayMessageSign}
              onSpeakMessage={handleSpeak}
              onQuickSignerReply={handleQuickSignerReply}
              isBusy={isTranslating}
            />
          </>
        )}

        {activeTab === "dictionary" && (
          <DictionaryView
            signLanguage={signLanguage}
            onChangeSignLanguage={handleChangeSignLanguage}
            onSpeak={handleSpeak}
            isSpeaking={isSpeaking}
          />
        )}

        {activeTab === "fingerspelling" && (
          <FingerspellingView
            signLanguage={signLanguage}
            onChangeSignLanguage={handleChangeSignLanguage}
            onSpeak={handleSpeak}
            isSpeaking={isSpeaking}
          />
        )}

        {activeTab === "transcript" && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Conversation Transcript
                </h2>
                <p className="text-xs text-slate-500">
                  {messages.length} recorded {messages.length === 1 ? "turn" : "turns"} in this session
                </p>
              </div>
              <button
                type="button"
                disabled={messages.length === 0}
                onClick={handleCopyTranscript}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                {copiedTranscript ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Transcript
                  </>
                )}
              </button>
            </div>

            {messages.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                Start a conversation in Live Studio to record dialogue turns here.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {[...messages].reverse().map((msg) => (
                  <div key={msg.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-slate-800">
                          {msg.role === "speaker" ? "Speaker" : "Signer"}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{msg.timestamp}</span>
                      </div>
                      <p className="text-sm text-slate-900">{msg.english}</p>
                      {msg.glossSentence && (
                        <p className="text-xs font-mono text-slate-500">
                          Gloss: {msg.glossSentence}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSpeak(msg.english)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-blue-700" />
                      Speak
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
