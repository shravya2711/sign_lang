import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

import { DUAL_MEANING_REGISTRY, KNOWN_POSE_KEYS } from "./src/data/aslDictionary.ts";
import { KNOWN_ISL_POSE_KEYS } from "./src/data/islDictionary.ts";

const DEFAULT_FALLBACK_MATCHES = [
  {
    english: "Hello!",
    gloss: "HELLO",
    nuance: "Open flat-hand salute outward from temple",
    confidenceScore: 42,
  },
  {
    english: "Thank you.",
    gloss: "THANK-YOU",
    nuance: "Flat hand moves forward from chin",
    confidenceScore: 38,
  },
  {
    english: "Please help me.",
    gloss: "PLEASE HELP",
    nuance: "Chest circle followed by fist lifting on open palm",
    confidenceScore: 34,
  },
];

const DEFAULT_POSITIONING_TIPS = [
  "Keep your torso, shoulders, and face centered inside the frame with your hands above chest height.",
  "Use even front lighting and avoid bright windows or lamps directly behind you.",
  "Hold each sign peak for ~0.5 seconds and pause briefly between signs to reduce motion blur.",
];

type FrameQuality = "clear" | "fast-motion" | "low-light" | "partial-occlusion" | "ambiguous";

interface InterpretationCandidate {
  english: string;
  gloss: string;
  nuance: string;
  confidenceScore?: number;
}

function normalizeBase64Image(raw: string): { mimeType: string; data: string } | null {
  const match = raw.match(/^data:(image\/[\w.+-]+);base64,(.+)$/i);
  const mimeType = match ? match[1].toLowerCase() : "image/jpeg";
  const data = (match ? match[2] : raw).replace(/\s+/g, "");
  if (!data || data.length < 80) return null;
  return { mimeType, data };
}

function normalizeBase64Video(raw: string, fallbackMime?: string): { mimeType: string; data: string } | null {
  const match = raw.match(/^data:(video\/[\w.+-]+);base64,(.+)$/i);
  const mimeType = match ? match[1].toLowerCase() : fallbackMime || "video/webm";
  const data = (match ? match[2] : raw).replace(/\s+/g, "");
  if (!data || data.length < 120) return null;
  return { mimeType, data };
}

function parseModelJson(rawText: string | undefined): Record<string, unknown> | null {
  if (!rawText) return null;
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed) as Record<string, unknown>;
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function enrichDualMeaningInterpretations(
  english: string,
  glosses: string[],
  existing: InterpretationCandidate[],
  primaryScore: number
): InterpretationCandidate[] {
  const merged: InterpretationCandidate[] = [...existing];
  const seenKeys = new Set(
    merged.map((m) => `${m.gloss.toUpperCase()}::${m.english.toLowerCase()}`)
  );

  const candidateTokens = new Set<string>();
  for (const g of glosses) {
    const clean = g.toUpperCase().trim();
    if (!clean) continue;
    candidateTokens.add(clean);
    candidateTokens.add(clean.split("-")[0]);
  }
  for (const word of english.toUpperCase().replace(/[^A-Z\s-]/g, " ").split(/\s+/)) {
    if (word) {
      candidateTokens.add(word);
      candidateTokens.add(word.split("-")[0]);
    }
  }

  for (const token of candidateTokens) {
    const entries = DUAL_MEANING_REGISTRY[token];
    if (!entries) continue;
    entries.forEach((entry, idx) => {
      const key = `${entry.gloss.toUpperCase()}::${entry.english.toLowerCase()}`;
      const alreadyByGloss = merged.some(
        (m) => m.gloss.toUpperCase() === entry.gloss.toUpperCase()
      );
      if (!seenKeys.has(key) && !alreadyByGloss) {
        seenKeys.add(key);
        const matchesPrimary = glosses.some(
          (g) => g.toUpperCase() === entry.gloss.toUpperCase()
        );
        merged.push({
          english: entry.english,
          gloss: entry.gloss,
          nuance: entry.nuance,
          confidenceScore: matchesPrimary
            ? Math.max(55, primaryScore)
            : Math.max(35, Math.min(82, primaryScore - 14 - idx * 6)),
        });
      }
    });
  }

  return merged.slice(0, 4);
}

function buildFallbackRecognitionResult(
  reason: string,
  frameQuality: FrameQuality = "ambiguous",
  contextHistory: string[] = [],
  signLanguage: "ASL" | "ISL" = "ASL"
) {
  const baseMatches =
    signLanguage === "ISL"
      ? [
          {
            english: "Namaste! Hello!",
            gloss: "NAMASTE",
            nuance: "Both flat palms pressed together at chest center",
            confidenceScore: 44,
          },
          ...DEFAULT_FALLBACK_MATCHES.slice(1),
        ]
      : [...DEFAULT_FALLBACK_MATCHES];
  const contextualMatches = [...baseMatches];
  if (contextHistory.length > 0) {
    const lastTurn = contextHistory[contextHistory.length - 1].toLowerCase();
    if (lastTurn.includes("?") || lastTurn.includes("how") || lastTurn.includes("right")) {
      contextualMatches.unshift({
        english: "That is right (correct).",
        gloss: "RIGHT-CORRECT",
        nuance: "Contextual confirmation reply",
        confidenceScore: 46,
      });
    } else if (lastTurn.includes("cold") || lastTurn.includes("feel")) {
      contextualMatches.unshift({
        english: "I am fine.",
        gloss: "FINE",
        nuance: "Contextual status reply",
        confidenceScore: 45,
      });
    }
  }

  return {
    language: signLanguage,
    detected: false,
    english: contextualMatches[0]?.english || "Unclear signing sequence",
    glosses: contextualMatches[0] ? contextualMatches[0].gloss.split(/\s+/) : [],
    confidence: "low" as const,
    confidenceScore: 24,
    frameQuality,
    observation: reason,
    positioningTips: DEFAULT_POSITIONING_TIPS,
    closestMatches: contextualMatches.slice(0, 3),
    isFallbackMatch: true,
    alternateInterpretations: [],
  };
}

function extractErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("API_KEY_INVALID") || raw.includes("403") || raw.includes("PERMISSION_DENIED")) {
    return {
      status: 403,
      message: "Gemini API key permission issue. Please verify your API key in Settings > Secrets.",
    };
  }
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "Rate limit reached. Please wait a moment and try again.",
    };
  }
  return {
    status: 500,
    message: raw || "Unexpected server error while processing request.",
  };
}

async function generateContentResilient(
  params: Omit<Parameters<typeof ai.models.generateContent>[0], "model">
) {
  const models = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
  let lastError: unknown;
  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    try {
      return await ai.models.generateContent({
        ...params,
        model,
      });
    } catch (err) {
      lastError = err;
      const raw = err instanceof Error ? err.message : String(err);
      const isTransient = raw.includes("503") || raw.includes("UNAVAILABLE");
      if (!isTransient || i === models.length - 1) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "35mb" }));

  // 1. Convert English text to ASL or ISL Gloss & kinetic sign tokens (with dynamic vocabulary & dual-meaning detection)
  app.post("/api/sign/translate-to-sign", async (req, res) => {
    try {
      const { text, signLanguage } = req.body as {
        text?: string;
        signLanguage?: "ASL" | "ISL";
      };
      if (!text || !text.trim()) {
        res.status(400).json({ error: "Text input is required." });
        return;
      }

      const selectedLanguage: "ASL" | "ISL" = signLanguage === "ISL" ? "ISL" : "ASL";
      const poseList = selectedLanguage === "ISL" ? KNOWN_ISL_POSE_KEYS : KNOWN_POSE_KEYS;
      const cleanText = text.trim();
      const dualMeaningExamples = Object.entries(DUAL_MEANING_REGISTRY)
        .map(
          ([word, senses]) =>
            `- "${word.toLowerCase()}" -> ${senses
              .map((s) => `${s.gloss} (${s.nuance})`)
              .join(" vs ")}`
        )
        .join("\n");

      const languageSpecificRules =
        selectedLanguage === "ISL"
          ? `Target Sign Language: Indian Sign Language (ISL)
- Follow authentic ISL SOV (Subject-Object-Verb) word order and place WH-question words at the end (e.g. "YOUR NAME WHAT", "YOU HOME GO").
- Prefer ISL greeting pose keys when applicable ("hello"/"hi"/"namaste" -> "NAMASTE", "India" -> "INDIA", "school" -> "SCHOOL", "home" -> "HOME").
- For proper names or concepts without a curated pose key, provide semantic handshape/location/motion hints (with twoHanded: true when two-handed in ISL) or set isFingerspelled to true for two-handed ISL manual alphabet fingerspelling.`
          : `Target Sign Language: American Sign Language (ASL)
- Follow natural ASL grammar (drop unnecessary English articles/copulas like "is", "are", "the", "a"; place WH-question words at the end when natural, e.g. "YOUR NAME WHAT").
- If a word maps cleanly to a curated pose key (e.g. "hi" -> "HELLO", "thanks" -> "THANK-YOU", "I" -> "ME", "talking" -> "SPEAK"), set poseKey to that curated key and isFingerspelled to false.
- For concepts outside the curated pose list, provide semantic handshapeHint, locationHint, motionHint, and twoHanded for dynamic trajectory synthesis, or set isFingerspelled to true for proper names/acronyms.`;

      const response = await generateContentResilient({
        contents: `Translate the following English sentence into ${selectedLanguage} (${
          selectedLanguage === "ISL" ? "Indian Sign Language" : "American Sign Language"
        }) Gloss sequence and sign-by-sign animation plan.

Available curated pose keys from the expanded ${selectedLanguage} dictionary (use exact uppercase key whenever the concept matches or closely aligns):
${poseList.join(", ")}

Single letters A-Z are also available for ${
          selectedLanguage === "ISL" ? "two-handed ISL" : "one-handed ASL"
        } fingerspelling of proper nouns, names, or words without a curated pose key.

CRITICAL — Dual-Meaning / Polysemous Word Handling:
In ${selectedLanguage}, a single English word with 2+ meanings requires distinct signs depending on context!
Known polysemous mappings:
${dualMeaningExamples}
- Any other polysemous English word in the sentence (e.g. "bat", "park", "date", "match", "fall", "rock", "wave", "well"):
  1. Choose the primary context-appropriate sense as the main sign token and set senseLabel (e.g. "Correct / Accurate").
  2. Populate alternateMeanings with the other distinct ${selectedLanguage} meaning(s) of that word (with senseLabel, gloss, poseKey, isFingerspelled, description, handshapeHint, locationHint, motionHint, twoHanded) so the user can switch meanings interactively!
  3. If a word has only 1 clear meaning (like "hello" or "you"), leave alternateMeanings as an empty array [].

${languageSpecificRules}
- Keep durations natural (650-1100ms for signs, or ~550ms per letter when fingerspelling).

Input English: "${cleanText}"`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              english: { type: Type.STRING },
              glossSentence: { type: Type.STRING },
              nonManualMarker: {
                type: Type.STRING,
                enum: ["neutral", "question-yesno", "question-wh", "emphatic", "warm"],
              },
              signs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    gloss: { type: Type.STRING },
                    word: { type: Type.STRING },
                    poseKey: { type: Type.STRING },
                    isFingerspelled: { type: Type.BOOLEAN },
                    durationMs: { type: Type.INTEGER },
                    description: { type: Type.STRING },
                    senseLabel: { type: Type.STRING },
                    handshapeHint: {
                      type: Type.STRING,
                      enum: ["flat", "open", "point", "fist", "c-cup"],
                    },
                    locationHint: {
                      type: Type.STRING,
                      enum: ["forehead", "chin", "chest", "neutral"],
                    },
                    motionHint: { type: Type.STRING },
                    twoHanded: { type: Type.BOOLEAN },
                    alternateMeanings: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          senseLabel: { type: Type.STRING },
                          gloss: { type: Type.STRING },
                          poseKey: { type: Type.STRING },
                          isFingerspelled: { type: Type.BOOLEAN },
                          description: { type: Type.STRING },
                          handshapeHint: {
                            type: Type.STRING,
                            enum: ["flat", "open", "point", "fist", "c-cup"],
                          },
                          locationHint: {
                            type: Type.STRING,
                            enum: ["forehead", "chin", "chest", "neutral"],
                          },
                          motionHint: { type: Type.STRING },
                          twoHanded: { type: Type.BOOLEAN },
                        },
                        required: ["senseLabel", "gloss", "poseKey", "isFingerspelled", "description"],
                      },
                    },
                  },
                  required: ["gloss", "word", "poseKey", "isFingerspelled", "durationMs", "description"],
                },
              },
            },
            required: ["english", "glossSentence", "nonManualMarker", "signs"],
          },
        },
      });

      const parsed = parseModelJson(response.text) ?? {};
      const rawSigns = Array.isArray(parsed.signs) ? (parsed.signs as Array<Record<string, unknown>>) : [];

      const signsWithIds = rawSigns.map((s, idx) => {
        const wordKey = String(s.word || "").toUpperCase().replace(/[^A-Z]/g, "");
        const glossRoot = String(s.gloss || "").toUpperCase().split("-")[0];
        const registryEntries = DUAL_MEANING_REGISTRY[wordKey] || DUAL_MEANING_REGISTRY[glossRoot];
        const existingAlternates = Array.isArray(s.alternateMeanings)
          ? (s.alternateMeanings as Array<Record<string, unknown>>)
          : [];

        let mergedAlternates = existingAlternates;
        if (registryEntries) {
          const currentPose = String(s.poseKey || s.gloss || "").toUpperCase();
          const seen = new Set(
            existingAlternates.map((a) => String(a.poseKey || a.gloss || "").toUpperCase())
          );
          seen.add(currentPose);

          for (const entry of registryEntries) {
            if (!seen.has(entry.gloss.toUpperCase())) {
              seen.add(entry.gloss.toUpperCase());
              mergedAlternates = [
                ...mergedAlternates,
                {
                  senseLabel: entry.nuance.split("(")[0].trim(),
                  gloss: entry.gloss,
                  poseKey: entry.gloss,
                  isFingerspelled: false,
                  description: entry.nuance,
                },
              ];
            }
          }
        }

        return {
          ...s,
          id: `sign-${Date.now()}-${idx}`,
          alternateMeanings: mergedAlternates,
        };
      });

      res.json({
        language: selectedLanguage,
        english: (parsed.english as string) || cleanText,
        glossSentence: (parsed.glossSentence as string) || cleanText.toUpperCase(),
        nonManualMarker: (parsed.nonManualMarker as string) || "neutral",
        signs: signsWithIds,
      });
    } catch (err) {
      const { status, message } = extractErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 2. Recognize Sign Language (ASL or ISL) from Video or Multi-Frame Webcam Sequence -> English Text + Speech
  // Self-correcting pipeline with open ASL/ISL vocabulary, dual-meaning resolution, and strict error/frame fallback
  app.post("/api/sign/recognize", async (req, res) => {
    const {
      mediaBase64,
      mimeType,
      framesBase64,
      contextHistory,
      captureNote,
      signLanguage,
    } = (req.body || {}) as {
      mediaBase64?: string;
      mimeType?: string;
      framesBase64?: string[];
      contextHistory?: string[];
      captureNote?: string;
      signLanguage?: "ASL" | "ISL";
    };

    const selectedLanguage: "ASL" | "ISL" = signLanguage === "ISL" ? "ISL" : "ASL";
    const safeHistory = Array.isArray(contextHistory) ? contextHistory.slice(-4) : [];

    try {
      const parts: Array<
        | { inlineData: { mimeType: string; data: string } }
        | { text: string }
      > = [];

      if (mediaBase64) {
        const cleanVideo = normalizeBase64Video(mediaBase64, mimeType);
        if (cleanVideo) {
          parts.push({
            inlineData: {
              mimeType: cleanVideo.mimeType,
              data: cleanVideo.data,
            },
          });
        }
      }

      let validFrameCount = 0;
      if (Array.isArray(framesBase64) && framesBase64.length > 0) {
        for (const frame of framesBase64.slice(0, 12)) {
          if (typeof frame !== "string") continue;
          const cleanFrame = normalizeBase64Image(frame);
          if (cleanFrame) {
            validFrameCount += 1;
            parts.push({
              inlineData: {
                mimeType: cleanFrame.mimeType,
                data: cleanFrame.data,
              },
            });
          }
        }
      }

      // Graceful frame-alignment fallback when no valid frames/video could be extracted
      if (parts.length === 0) {
        res.json(
          buildFallbackRecognitionResult(
            captureNote ||
              "Frame extraction returned no clear image frames. Try steady lighting and re-recording or uploading an MP4/WebM clip.",
            "ambiguous",
            safeHistory,
            selectedLanguage
          )
        );
        return;
      }

      const historyNote =
        safeHistory.length > 0
          ? `Recent conversation context for disambiguation:\n${safeHistory.join("\n")}\n`
          : "";

      const dualMeaningGuidance = Object.entries(DUAL_MEANING_REGISTRY)
        .map(
          ([word, senses]) =>
            `- ${word}: ${senses.map((s) => `${s.gloss} ("${s.english}") [${s.nuance}]`).join(" OR ")}`
        )
        .join("\n");

      const activePoseKeys = selectedLanguage === "ISL" ? KNOWN_ISL_POSE_KEYS : KNOWN_POSE_KEYS;
      const languageLabel =
        selectedLanguage === "ISL" ? "Indian Sign Language (ISL)" : "American Sign Language (ASL)";

      parts.push({
        text: `You are an expert ${languageLabel} visual interpreter with full open-vocabulary recognition.
Analyze the provided video and/or ${validFrameCount} chronological keyframes of a signer (either a real person on camera/video or a sign interpreter avatar).

1. DYNAMIC VOCABULARY & KINEMATIC DECODING (DO NOT RESTRICT TO DEFAULTS):
- You must recognize ANY standard ${selectedLanguage} sign, compound phrase, or ${
          selectedLanguage === "ISL" ? "two-handed ISL" : "one-handed ASL"
        } A-Z fingerspelling sequence — never restrict yourself to a small hardcoded list.
- Carefully inspect across chronological frames:
  * Handshapes (flat B, open 5, S/A fist, index 1, V/2, C-cup, O-pinch, Y-shaka, L, W, F, ILY, X-hook, and ${
    selectedLanguage === "ISL"
      ? "two-handed ISL fingerspelling pairings between right and left hands (A-Z), plus iconic ISL signs like NAMASTE, HOME (roof), SCHOOL (clap), INDIA (forehead bindi tap)"
      : "one-handed ASL fingerspelled letters A-Z"
  }).
  * Palm orientation & spatial contact/location relative to forehead, temple, eyes, nose, chin, chest, wrist, or neutral signing space.
  * Trajectory arcs & motion paths across frames (sweeps, circles, repeated taps, outward thrusts, alternating pumps, crossing/interlocking).
  * Facial non-manual markers (raised brows for yes/no questions, furrowed brows for WH-questions, head nod/shake, mouth morphemes, affective expression).
- Reference ${selectedLanguage} dictionary gloss examples (non-exhaustive; use any valid ${selectedLanguage} gloss as needed):
  ${activePoseKeys.join(", ")}

2. DUAL-MEANING CONTEXT RESOLUTION:
- Examine surrounding motion trajectory AND conversation context to disambiguate polysemous signs:
${dualMeaningGuidance}
- Also detect any other polysemous ${selectedLanguage} signs (e.g., GOOD vs WELL, PARK, BAT, MATCH, DATE).
- Return the best context-supported interpretation as primary "english" + "glosses", AND populate "alternateInterpretations" with BOTH/ALL plausible senses (including the alternative meaning with its distinct gloss, nuance, and confidenceScore 0-100) so the user can switch interpretations cleanly.

3. FRAME ALIGNMENT, CONFIDENCE SCORING & SELF-CORRECTION:
- Score your recognition accuracy honestly from 0 to 100 in "confidenceScore" and map to "confidence": "high" (>=78), "medium" (50-77), or "low" (<50).
- Classify "frameQuality" as one of: "clear", "fast-motion", "low-light", "partial-occlusion", "ambiguous".
- If lighting is dim, hands clip out of frame, motion is blurred, or keypoint alignment is ambiguous:
  * Do NOT fail with an empty answer if a plausible semantic match exists — provide your best semantic interpretation plus up to 3 "closestMatches" (each with english, gloss, nuance, confidenceScore) and set "isFallbackMatch": true when confidenceScore < 55 or detected is false.
  * Provide 1-3 concise, actionable "positioningTips" (e.g., lighting, centering hands between chest and brow, pausing slightly between signs). If frameQuality is "clear" and confidence is high, return positioningTips: [].

${historyNote}${captureNote ? `Capture hint: ${captureNote}\n` : ""}`,
      });

      const response = await generateContentResilient({
        contents: { parts },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detected: { type: Type.BOOLEAN },
              english: { type: Type.STRING },
              glosses: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              confidence: {
                type: Type.STRING,
                enum: ["high", "medium", "low"],
              },
              confidenceScore: { type: Type.INTEGER },
              frameQuality: {
                type: Type.STRING,
                enum: ["clear", "fast-motion", "low-light", "partial-occlusion", "ambiguous"],
              },
              observation: { type: Type.STRING },
              positioningTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              isFallbackMatch: { type: Type.BOOLEAN },
              closestMatches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    english: { type: Type.STRING },
                    gloss: { type: Type.STRING },
                    nuance: { type: Type.STRING },
                    confidenceScore: { type: Type.INTEGER },
                  },
                  required: ["english", "gloss", "nuance"],
                },
              },
              alternateInterpretations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    english: { type: Type.STRING },
                    gloss: { type: Type.STRING },
                    nuance: { type: Type.STRING },
                    confidenceScore: { type: Type.INTEGER },
                  },
                  required: ["english", "gloss", "nuance"],
                },
              },
            },
            required: [
              "detected",
              "english",
              "glosses",
              "confidence",
              "confidenceScore",
              "frameQuality",
              "observation",
            ],
          },
        },
      });

      const parsed = parseModelJson(response.text);
      if (!parsed) {
        res.json(
          buildFallbackRecognitionResult(
            "Keypoint decoding returned an ambiguous structure. Showing closest semantic matches instead.",
            "ambiguous",
            safeHistory,
            selectedLanguage
          )
        );
        return;
      }

      const rawScore = Number(parsed.confidenceScore);
      const confidenceScore = Number.isFinite(rawScore)
        ? Math.max(0, Math.min(100, Math.round(rawScore)))
        : parsed.confidence === "high"
        ? 86
        : parsed.confidence === "medium"
        ? 64
        : 35;

      const confidence: "high" | "medium" | "low" =
        confidenceScore >= 78 ? "high" : confidenceScore >= 50 ? "medium" : "low";

      const frameQuality = (
        ["clear", "fast-motion", "low-light", "partial-occlusion", "ambiguous"].includes(
          String(parsed.frameQuality || "")
        )
          ? parsed.frameQuality
          : confidenceScore >= 70
          ? "clear"
          : "ambiguous"
      ) as FrameQuality;

      const detected = Boolean(parsed.detected);
      const english = String(parsed.english || "").trim();
      const glosses = Array.isArray(parsed.glosses)
        ? parsed.glosses.map((g) => String(g).trim()).filter(Boolean)
        : [];
      const existingAlternates = Array.isArray(parsed.alternateInterpretations)
        ? (parsed.alternateInterpretations as InterpretationCandidate[])
        : [];
      const existingClosest = Array.isArray(parsed.closestMatches)
        ? (parsed.closestMatches as InterpretationCandidate[])
        : [];
      const positioningTips = Array.isArray(parsed.positioningTips)
        ? parsed.positioningTips.map((t) => String(t).trim()).filter(Boolean)
        : [];

      const alternateInterpretations = enrichDualMeaningInterpretations(
        english,
        glosses,
        existingAlternates,
        confidenceScore
      );

      const isFallbackMatch =
        Boolean(parsed.isFallbackMatch) || !detected || confidenceScore < 50;

      const closestMatches =
        existingClosest.length > 0
          ? existingClosest
          : isFallbackMatch
          ? DEFAULT_FALLBACK_MATCHES
          : [];

      const finalTips =
        positioningTips.length > 0
          ? positioningTips
          : frameQuality !== "clear" || isFallbackMatch
          ? DEFAULT_POSITIONING_TIPS
          : [];

      res.json({
        language: selectedLanguage,
        detected: detected || closestMatches.length > 0,
        english: english || closestMatches[0]?.english || (selectedLanguage === "ISL" ? "Namaste!" : "Hello!"),
        glosses:
          glosses.length > 0
            ? glosses
            : closestMatches[0]?.gloss
            ? closestMatches[0].gloss.split(/\s+/)
            : [],
        confidence,
        confidenceScore,
        frameQuality,
        observation:
          String(parsed.observation || "").trim() ||
          "Analyzed handshapes, trajectory arcs, and facial cues across frames.",
        positioningTips: finalTips,
        closestMatches,
        isFallbackMatch,
        alternateInterpretations,
      });
    } catch (err) {
      const { status, message } = extractErrorMessage(err);
      if (status === 403 || status === 429) {
        res.status(status).json({ error: message });
        return;
      }
      // Strict non-throwing fallback for ambiguous/corrupt frame processing errors
      res.json(
        buildFallbackRecognitionResult(
          `Video frame alignment fell back to closest semantic matches (${message}).`,
          "ambiguous",
          safeHistory,
          selectedLanguage
        )
      );
    }
  });

  // 3. Text-to-Speech via Gemini 3.8 Flash Lite TTS (returns WAV base64)
  app.post("/api/speech/tts", async (req, res) => {
    try {
      const { text, voiceName = "Kore", style } = req.body as {
        text?: string;
        voiceName?: string;
        style?: string;
      };
      if (!text || !text.trim()) {
        res.status(400).json({ error: "Text is required for speech synthesis." });
        return;
      }

      const validVoices = ["Puck", "Charon", "Kore", "Fenrir", "Zephyr"];
      const selectedVoice = validVoices.includes(voiceName) ? voiceName : "Kore";

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: text.trim(),
                speechMetadata: {
                  style: style || "Clear, natural, warm conversational interpreter voice",
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: selectedVoice },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: "Audio generation returned no data." });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: "audio/wav",
      });
    } catch (err) {
      const { status, message } = extractErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 4. Speech-to-Text via Gemini 3.5 Transcribe
  app.post("/api/speech/transcribe", async (req, res) => {
    try {
      const { audioBase64, mimeType } = req.body as {
        audioBase64?: string;
        mimeType?: string;
      };
      if (!audioBase64 || !mimeType) {
        res.status(400).json({ error: "Audio payload and mimeType are required." });
        return;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: audioBase64,
              },
            },
            {
              text: "Transcribe the spoken English accurately. Return only the clean transcribed text without extra commentary.",
            },
          ],
        },
      });

      res.json({
        text: (response.text ?? "").trim(),
      });
    } catch (err) {
      const { status, message } = extractErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    app.use(express.static(path.join(__dirname, "public")));
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SignBridge server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
