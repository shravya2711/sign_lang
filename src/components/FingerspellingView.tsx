import React, { useEffect, useMemo, useState } from "react";
import { Play, Volume2 } from "lucide-react";
import { ASL_ALPHABET_SPECS } from "../data/aslDictionary";
import { ISL_ALPHABET_SPECS } from "../data/islDictionary";
import { SignLanguageCode, SignSequence } from "../types/sign";
import { SignStageCanvas } from "./SignStageCanvas";

interface FingerspellingViewProps {
  signLanguage: SignLanguageCode;
  onChangeSignLanguage: (lang: SignLanguageCode) => void;
  onSpeak: (text: string) => void;
  isSpeaking: boolean;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export const FingerspellingView: React.FC<FingerspellingViewProps> = ({
  signLanguage,
  onChangeSignLanguage,
  onSpeak,
  isSpeaking,
}) => {
  const [selectedLetter, setSelectedLetter] = useState("A");
  const [customWord, setCustomWord] = useState("");
  const [activeSequence, setActiveSequence] = useState<SignSequence>(() => ({
    language: signLanguage,
    english: "Letter A",
    glossSentence: "A",
    nonManualMarker: "neutral",
    signs: [
      {
        id: "alpha-A",
        gloss: "A",
        word: "Letter A",
        poseKey: "A",
        isFingerspelled: false,
        durationMs: 750,
        description:
          signLanguage === "ISL" ? ISL_ALPHABET_SPECS.A.note : ASL_ALPHABET_SPECS.A.note,
      },
    ],
  }));

  useEffect(() => {
    const specNote =
      signLanguage === "ISL"
        ? ISL_ALPHABET_SPECS[selectedLetter]?.note
        : ASL_ALPHABET_SPECS[selectedLetter]?.note;
    setActiveSequence({
      language: signLanguage,
      english: `Letter ${selectedLetter}`,
      glossSentence: selectedLetter,
      nonManualMarker: "neutral",
      signs: [
        {
          id: `alpha-${signLanguage}-${selectedLetter}-${Date.now()}`,
          gloss: selectedLetter,
          word: `Letter ${selectedLetter}`,
          poseKey: selectedLetter,
          isFingerspelled: false,
          durationMs: 750,
          description: specNote || `Fingerspell letter ${selectedLetter}`,
        },
      ],
    });
  }, [signLanguage, selectedLetter]);

  const handleSelectLetter = (letter: string) => {
    setSelectedLetter(letter);
    const spec =
      signLanguage === "ISL" ? ISL_ALPHABET_SPECS[letter] : ASL_ALPHABET_SPECS[letter];
    setActiveSequence({
      language: signLanguage,
      english: `Letter ${letter}`,
      glossSentence: letter,
      nonManualMarker: "neutral",
      signs: [
        {
          id: `alpha-${signLanguage}-${letter}-${Date.now()}`,
          gloss: letter,
          word: `Letter ${letter}`,
          poseKey: letter,
          isFingerspelled: false,
          durationMs: 750,
          description: spec?.note || `Fingerspell letter ${letter}`,
        },
      ],
    });
  };

  const handleSpellWord = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customWord.trim().toUpperCase().replace(/[^A-Z ]/g, "");
    if (!cleaned) return;
    const words = cleaned.split(/\s+/).filter(Boolean);
    setActiveSequence({
      language: signLanguage,
      english: customWord.trim(),
      glossSentence: words.map((w) => w.split("").join("-")).join("  "),
      nonManualMarker: "neutral",
      signs: words.map((w, idx) => ({
        id: `fs-${signLanguage}-${w}-${idx}-${Date.now()}`,
        gloss: w,
        word: w,
        poseKey: w,
        isFingerspelled: true,
        durationMs: Math.max(900, w.length * 460),
        description: `${signLanguage} Fingerspelling ${w.split("").join("-")}`,
      })),
    });
  };

  const activeNote = useMemo(() => {
    return (
      (signLanguage === "ISL"
        ? ISL_ALPHABET_SPECS[selectedLetter]?.note
        : ASL_ALPHABET_SPECS[selectedLetter]?.note) || ""
    );
  }, [selectedLetter, signLanguage]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {signLanguage} Fingerspelling Trainer (A–Z)
            </h2>
            <p className="text-xs text-slate-500">
              {signLanguage === "ISL"
                ? "Two-handed Indian Sign Language manual alphabet. Click any letter or spell out a name."
                : "One-handed American Sign Language manual alphabet. Click any letter or spell out a name."}
            </p>
          </div>
          <div className="flex items-center p-1 bg-slate-100 rounded-lg shrink-0">
            {(
              [
                { id: "ASL", label: "ASL (1-Hand)" },
                { id: "ISL", label: "ISL (2-Hand)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeSignLanguage(opt.id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  signLanguage === opt.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Word / Name Speller */}
        <form onSubmit={handleSpellWord} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={customWord}
            onChange={(e) => setCustomWord(e.target.value)}
            placeholder={
              signLanguage === "ISL"
                ? "Enter a name or word to fingerspell (e.g. Aarav, India)..."
                : "Enter a name or word to fingerspell (e.g. Jordan)..."
            }
            className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={!customWord.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            Fingerspell Word
          </button>
        </form>

        {/* A-Z Interactive Grid */}
        <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
          {ALPHABET.map((letter) => {
            const active = selectedLetter === letter && activeSequence.glossSentence === letter;
            return (
              <button
                key={letter}
                type="button"
                onClick={() => handleSelectLetter(letter)}
                className={`h-12 rounded-lg border font-mono text-base font-semibold transition-colors ${
                  active
                    ? "bg-blue-700 text-white border-blue-700"
                    : "bg-slate-50 text-slate-800 border-slate-200 hover:border-blue-400 hover:bg-blue-50/60"
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-mono text-blue-700 font-semibold">
              Selected Letter: {selectedLetter}
            </span>
            <p className="text-sm text-slate-700 mt-0.5">{activeNote}</p>
          </div>
          <button
            type="button"
            onClick={() => onSpeak(selectedLetter)}
            disabled={isSpeaking}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Volume2 className="w-3.5 h-3.5 text-blue-700" />
            Pronounce
          </button>
        </div>
      </div>

      <div className="lg:col-span-5">
        <SignStageCanvas sequence={activeSequence} onSpeak={onSpeak} isSpeaking={isSpeaking} />
      </div>
    </div>
  );
};
