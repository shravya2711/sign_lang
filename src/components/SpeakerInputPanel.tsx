import React, { useRef, useState } from "react";
import { Mic, MicOff, Send, Loader2, Volume2 } from "lucide-react";

import { SignLanguageCode } from "../types/sign";

interface SpeakerInputPanelProps {
  signLanguage: SignLanguageCode;
  onTranslateToSign: (text: string, sourceType: "text" | "speech", alsoSpeak: boolean) => Promise<void>;
  isTranslating: boolean;
}

const ASL_QUICK_PHRASES = [
  "Hello, nice to meet you!",
  "You are right, turn right at the light.",
  "Take a short break, I have a cold.",
  "How are you today?",
  "Please speak slowly, I am learning.",
  "What does that sign mean?",
];

const ISL_QUICK_PHRASES = [
  "Namaste, welcome to India!",
  "You are right, turn right at the light.",
  "Take a short break, I have a cold.",
  "I am going home from school.",
  "Please speak slowly, I am learning.",
  "What does that sign mean?",
];

export const SpeakerInputPanel: React.FC<SpeakerInputPanelProps> = ({
  signLanguage,
  onTranslateToSign,
  isTranslating,
}) => {
  const quickPhrases = signLanguage === "ISL" ? ISL_QUICK_PHRASES : ASL_QUICK_PHRASES;
  const [text, setText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [alsoSpeak, setAlsoSpeak] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = text.trim();
    if (!clean || isTranslating) return;
    setText("");
    await onTranslateToSign(clean, "text", alsoSpeak);
  };

  const stopMic = () => {
    if (speechRecRef.current) {
      speechRecRef.current.stop();
      speechRecRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsListening(false);
  };

  const startMic = async () => {
    setMicError(null);

    // Prefer native live Web Speech API when available for instant transcript, paired with Gemini Transcribe fallback
    const SpeechRecCtor =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (SpeechRecCtor) {
      try {
        const rec = new SpeechRecCtor() as {
          lang: string;
          interimResults: boolean;
          continuous: boolean;
          onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
          stop: () => void;
        };
        rec.lang = "en-US";
        rec.interimResults = true;
        rec.continuous = false;
        let finalTranscript = "";

        rec.onresult = (event) => {
          let interim = "";
          for (let i = 0; i < event.results.length; i++) {
            const res = event.results[i];
            if (res.isFinal) {
              finalTranscript += res[0].transcript + " ";
            } else {
              interim += res[0].transcript;
            }
          }
          setText((finalTranscript + interim).trim());
        };

        rec.onerror = () => {
          setIsListening(false);
        };

        rec.onend = () => {
          setIsListening(false);
          speechRecRef.current = null;
          const clean = finalTranscript.trim();
          if (clean) {
            setText("");
            onTranslateToSign(clean, "speech", false);
          }
        };

        speechRecRef.current = rec;
        setIsListening(true);
        rec.start();
        return;
      } catch {
        // Fall through to MediaRecorder + Gemini 3.5 Transcribe
      }
    }

    // Universal fallback: Record audio and transcribe via /api/speech/transcribe (gemini-3.5-transcribe)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size < 400) return;

        setIsTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(String(reader.result || "").split(",")[1] || "");
            reader.readAsDataURL(blob);
          });

          const res = await fetch("/api/speech/transcribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audioBase64: base64, mimeType }),
          });
          const data = (await res.json()) as { text?: string; error?: string };
          if (!res.ok) throw new Error(data.error || "Transcription failed");
          if (data.text) {
            await onTranslateToSign(data.text, "speech", false);
          }
        } catch (err) {
          setMicError(err instanceof Error ? err.message : "Could not transcribe microphone audio.");
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsListening(true);
    } catch {
      setMicError("Microphone permission denied or unavailable.");
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Text &amp; Speech to Sign Language
          </h2>
          <p className="text-xs text-slate-500">
            Type or speak a sentence to animate the sign interpreter and generate sign video.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAlsoSpeak((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
            alsoSpeak
              ? "bg-blue-50 text-blue-800 border-blue-200"
              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          {alsoSpeak ? "Voice Output On" : "Silent Sign"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div className="relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            rows={2}
            placeholder={
              isListening
                ? "Listening... speak naturally now"
                : `Type English text to translate into ${signLanguage} video & gloss...`
            }
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={isListening ? stopMic : startMic}
            disabled={isTranslating || isTranscribing}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              isListening
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200"
            }`}
          >
            {isTranscribing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Transcribing...
              </>
            ) : isListening ? (
              <>
                <MicOff className="w-3.5 h-3.5" />
                Stop Listening
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5 text-blue-700" />
                Speak to Sign
              </>
            )}
          </button>

          <button
            type="submit"
            disabled={!text.trim() || isTranslating}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            {isTranslating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Translating...
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                Convert to Sign
              </>
            )}
          </button>
        </div>
      </form>

      {micError && <p className="text-xs text-red-600">{micError}</p>}

      {/* Quick Conversational Phrases */}
      <div className="pt-2 border-t border-slate-100 space-y-1.5">
        <span className="text-xs font-medium text-slate-500 block">Quick Phrases</span>
        <div className="flex flex-wrap gap-1.5">
          {quickPhrases.map((phrase) => (
            <button
              key={phrase}
              type="button"
              disabled={isTranslating}
              onClick={() => onTranslateToSign(phrase, "text", alsoSpeak)}
              className="px-2.5 py-1 text-xs rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-800 transition-colors whitespace-nowrap shrink-0 disabled:opacity-40"
            >
              {phrase}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
