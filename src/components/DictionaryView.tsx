import React, { useEffect, useMemo, useState } from "react";
import { Search, Play, Volume2 } from "lucide-react";
import { ASL_DICTIONARY } from "../data/aslDictionary";
import { ISL_DICTIONARY } from "../data/islDictionary";
import { SignDefinition, SignLanguageCode, SignSequence } from "../types/sign";
import { SignStageCanvas } from "./SignStageCanvas";

interface DictionaryViewProps {
  signLanguage: SignLanguageCode;
  onChangeSignLanguage: (lang: SignLanguageCode) => void;
  onSpeak: (text: string) => void;
  isSpeaking: boolean;
}

const CATEGORIES: Array<{ id: string; label: string }> = [
  { id: "all", label: "All Signs" },
  { id: "dual-meaning", label: "Dual Meaning (2 Senses)" },
  { id: "greeting", label: "Greetings" },
  { id: "courtesy", label: "Courtesy" },
  { id: "question", label: "Questions" },
  { id: "pronoun", label: "Pronouns" },
  { id: "action", label: "Actions" },
  { id: "emotion", label: "Emotions" },
  { id: "daily", label: "Everyday" },
];

export const DictionaryView: React.FC<DictionaryViewProps> = ({
  signLanguage,
  onChangeSignLanguage,
  onSpeak,
  isSpeaking,
}) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const activeDictionary = signLanguage === "ISL" ? ISL_DICTIONARY : ASL_DICTIONARY;
  const [selectedSign, setSelectedSign] = useState<SignDefinition>(() =>
    signLanguage === "ISL" ? ISL_DICTIONARY.NAMASTE : ASL_DICTIONARY.HELLO
  );

  useEffect(() => {
    setSelectedSign((prev) => {
      if (signLanguage === "ISL") {
        return ISL_DICTIONARY[prev.id] || ISL_DICTIONARY.NAMASTE;
      }
      return ASL_DICTIONARY[prev.id] || ASL_DICTIONARY.HELLO;
    });
  }, [signLanguage]);

  const signs = useMemo(() => {
    return Object.values(activeDictionary)
      .filter((s) => s.category !== "alphabet")
      .filter((s) => (category === "all" ? true : s.category === category))
      .filter((s) => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
          s.label.toLowerCase().includes(q) ||
          s.gloss.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          (s.senseNote || "").toLowerCase().includes(q)
        );
      });
  }, [activeDictionary, query, category]);

  const previewSequence: SignSequence = useMemo(
    () => ({
      language: signLanguage,
      english: selectedSign.label,
      glossSentence: selectedSign.gloss,
      nonManualMarker: selectedSign.category === "question" ? "question-wh" : "neutral",
      signs: [
        {
          id: `dict-${signLanguage}-${selectedSign.id}`,
          gloss: selectedSign.gloss,
          word: selectedSign.label,
          poseKey: selectedSign.id,
          isFingerspelled: false,
          durationMs: selectedSign.durationMs,
          description: selectedSign.description,
          senseLabel: selectedSign.senseNote,
        },
      ],
    }),
    [selectedSign, signLanguage]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Filterable Sign Directory */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {signLanguage} Conversational Dictionary
            </h2>
            <p className="text-xs text-slate-500">
              Select any sign (including words with 2 distinct {signLanguage} meanings) to inspect handshape and audio.
            </p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="flex items-center p-1 bg-slate-100 rounded-lg shrink-0">
              {(["ASL", "ISL"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onChangeSignLanguage(lang)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    signLanguage === lang
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search signs (e.g. Right, Light)..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Segmented Category Filter */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === cat.id
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {signs.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            No signs matched “{query}”. Try searching for Right, Light, Cold, Break, or Hello.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[540px] overflow-y-auto pr-1">
            {signs.map((sign) => {
              const active = selectedSign.id === sign.id;
              return (
                <button
                  key={sign.id}
                  type="button"
                  onClick={() => setSelectedSign(sign)}
                  className={`text-left p-3.5 rounded-xl border transition-colors ${
                    active
                      ? "border-blue-600 bg-blue-50/40"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{sign.label}</span>
                    <span className="text-xs font-mono text-blue-700">{sign.gloss}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                    {sign.senseNote || sign.description}
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                    <span className="capitalize">
                      {sign.category === "dual-meaning" ? "Dual Meaning" : sign.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{(sign.durationMs / 1000).toFixed(2)}s</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Interactive Preview Stage */}
      <div className="lg:col-span-5 space-y-4">
        <SignStageCanvas sequence={previewSequence} onSpeak={onSpeak} isSpeaking={isSpeaking} />

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-slate-900">{selectedSign.label}</div>
            {selectedSign.senseNote && (
              <p className="text-xs text-blue-700 font-medium mt-0.5">{selectedSign.senseNote}</p>
            )}
            <p className="text-xs text-slate-600 mt-0.5">{selectedSign.description}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSelectedSign({ ...selectedSign })}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 text-blue-700" />
              Replay
            </button>
            <button
              type="button"
              onClick={() => onSpeak(selectedSign.label)}
              disabled={isSpeaking}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5" />
              Speak
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
