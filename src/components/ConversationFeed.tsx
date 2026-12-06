import React from "react";
import { Play, Volume2, ArrowLeftRight } from "lucide-react";
import { ConversationMessage } from "../types/sign";

interface ConversationFeedProps {
  messages: ConversationMessage[];
  onReplaySign: (message: ConversationMessage) => void;
  onSpeakMessage: (text: string) => void;
  onQuickSignerReply?: (english: string) => void;
  isBusy?: boolean;
}

const SIGNER_QUICK_REPLIES = [
  "Hello, I understand.",
  "Yes, please.",
  "No, thank you.",
  "Please repeat slowly.",
  "I need help.",
  "Nice to meet you!",
];

export const ConversationFeed: React.FC<ConversationFeedProps> = ({
  messages,
  onReplaySign,
  onSpeakMessage,
  onQuickSignerReply,
  isBusy,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
      <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Bidirectional Conversation Thread
          </h2>
          <p className="text-xs text-slate-500">
            Live dialogue between Text/Voice and Sign Language Video
          </p>
        </div>

        {onQuickSignerReply && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-500 mr-1">Signer Quick Sign:</span>
            {SIGNER_QUICK_REPLIES.slice(0, 3).map((reply) => (
              <button
                key={reply}
                type="button"
                disabled={isBusy}
                onClick={() => onQuickSignerReply(reply)}
                className="px-2.5 py-1 text-xs rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:text-blue-800 transition-colors whitespace-nowrap shrink-0 disabled:opacity-40"
              >
                {reply}
              </button>
            ))}
          </div>
        )}
      </div>

      {messages.length === 0 ? (
        <div className="px-6 py-10 text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-slate-800">
            No conversation turns yet
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Send text or speech on the left to animate sign language, or record/upload a sign video on the right to translate it into spoken English.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
          {messages.map((msg) => {
            const isSpeaker = msg.role === "speaker";
            const sourceLabel =
              msg.sourceType === "speech"
                ? "Voice Input"
                : msg.sourceType === "text"
                ? "Text Input"
                : msg.sourceType === "webcam"
                ? "Camera Sign"
                : "Sign Video";

            return (
              <div
                key={msg.id}
                className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  isSpeaker ? "bg-white" : "bg-slate-50/60"
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className={`font-semibold ${isSpeaker ? "text-blue-700" : "text-emerald-700"}`}>
                      {isSpeaker ? "Speaker (Text/Voice → Sign)" : "Signer (Video → Text/Voice)"}
                    </span>
                    {msg.language && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-slate-700">{msg.language}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{sourceLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{msg.timestamp}</span>
                    {msg.confidence && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Confidence: {msg.confidence}</span>
                      </>
                    )}
                  </div>

                  <p className="text-sm font-medium text-slate-900 leading-snug">
                    {msg.english}
                  </p>

                  {msg.glossSentence && (
                    <p className="text-xs font-mono text-slate-600">
                      ASL Gloss: {msg.glossSentence}
                    </p>
                  )}

                  {msg.observation && (
                    <p className="text-xs text-slate-500">
                      Visual cue: {msg.observation}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onReplaySign(msg)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3 h-3 text-blue-700" />
                    {msg.signs && msg.signs.length > 0 ? "Replay Sign" : "Perform Sign"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSpeakMessage(msg.english)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
                    Speak
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
