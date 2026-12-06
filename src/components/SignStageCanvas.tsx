import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Video,
  Download,
  Volume2,
  Loader2,
  CheckCircle2,
  Split,
} from "lucide-react";
import { SignSenseOption, SignSequence } from "../types/sign";
import {
  buildTimelineFromSequence,
  computePoseAt,
  drawSignerScene,
  TimelineItem,
} from "../utils/signRenderer";

interface SignStageCanvasProps {
  sequence: SignSequence | null;
  onUpdateSequence?: (updated: SignSequence) => void;
  onSpeak?: (text: string) => void;
  isSpeaking?: boolean;
  onSendVideoToRecognizer?: (blob: Blob) => void;
}

export const SignStageCanvas: React.FC<SignStageCanvasProps> = ({
  sequence,
  onUpdateSequence,
  onSpeak,
  isSpeaking,
  onSendVideoToRecognizer,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [showMotionTrails, setShowMotionTrails] = useState(true);
  const [showCaptions, setShowCaptions] = useState(true);
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [exportedVideoUrl, setExportedVideoUrl] = useState<string | null>(null);
  const [exportedBlob, setExportedBlob] = useState<Blob | null>(null);

  const animRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const trailHistoryRef = useRef<Array<{ x: number; y: number }>>([]);
  const timeMsRef = useRef<number>(0);
  const jumpToTokenAfterRebuildRef = useRef<number | null>(null);

  const timeline = useMemo<TimelineItem[]>(() => {
    return buildTimelineFromSequence(sequence);
  }, [sequence]);

  const totalDurationMs = useMemo(() => {
    if (timeline.length === 0) return 0;
    return timeline[timeline.length - 1].endMs + 220;
  }, [timeline]);

  useEffect(() => {
    setExportedVideoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setExportedBlob(null);
    trailHistoryRef.current = [];

    if (jumpToTokenAfterRebuildRef.current !== null && timeline[jumpToTokenAfterRebuildRef.current]) {
      const target = timeline[jumpToTokenAfterRebuildRef.current];
      jumpToTokenAfterRebuildRef.current = null;
      timeMsRef.current = target.startMs;
      setCurrentTimeMs(target.startMs);
      setIsPlaying(true);
      return;
    }

    timeMsRef.current = 0;
    setCurrentTimeMs(0);
    if (timeline.length > 0) {
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  }, [timeline]);

  const drawFrame = useCallback(
    (ms: number, elapsedSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { pose, activeItem } = computePoseAt(timeline, sequence?.nonManualMarker, ms);
      drawSignerScene(ctx, canvas.width, canvas.height, pose, activeItem, {
        elapsedSec,
        showMotionTrails,
        showCaptions,
        isPlaying,
        trailHistory: trailHistoryRef.current,
        captionText: sequence?.english,
      });
    },
    [timeline, sequence, isPlaying, showCaptions, showMotionTrails]
  );

  useEffect(() => {
    let mounted = true;
    const loop = (now: number) => {
      if (!mounted) return;
      if (!lastFrameTimeRef.current) lastFrameTimeRef.current = now;
      const dt = Math.min(60, now - lastFrameTimeRef.current);
      lastFrameTimeRef.current = now;

      if (isPlaying && totalDurationMs > 0) {
        const nextMs = timeMsRef.current + dt * speed;
        if (nextMs >= totalDurationMs) {
          timeMsRef.current = totalDurationMs;
          setCurrentTimeMs(totalDurationMs);
          setIsPlaying(false);
        } else {
          timeMsRef.current = nextMs;
          setCurrentTimeMs(nextMs);
        }
      }

      drawFrame(timeMsRef.current, now / 1000);
      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);
    return () => {
      mounted = false;
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [drawFrame, isPlaying, speed, totalDurationMs]);

  const activeItem = useMemo(() => {
    if (timeline.length === 0) return null;
    return (
      timeline.find((item) => currentTimeMs >= item.startMs && currentTimeMs <= item.endMs) ||
      timeline[timeline.length - 1]
    );
  }, [timeline, currentTimeMs]);

  // Identify tokens that have 2+ meanings
  const dualMeaningTokens = useMemo(() => {
    if (!sequence) return [];
    return sequence.signs
      .map((token, idx) => ({ token, idx }))
      .filter(({ token }) => token.alternateMeanings && token.alternateMeanings.length > 0);
  }, [sequence]);

  const handleSelectMeaning = (tokenIdx: number, altIndex: number) => {
    if (!sequence || !onUpdateSequence) return;
    const targetToken = sequence.signs[tokenIdx];
    const alts = targetToken?.alternateMeanings;
    if (!targetToken || !alts || !alts[altIndex]) return;

    const chosen: SignSenseOption = alts[altIndex];
    const previousAsOption: SignSenseOption = {
      senseLabel: targetToken.senseLabel || targetToken.word,
      gloss: targetToken.gloss,
      poseKey: targetToken.poseKey,
      isFingerspelled: targetToken.isFingerspelled,
      description: targetToken.description,
      handshapeHint: targetToken.handshapeHint as SignSenseOption["handshapeHint"],
      locationHint: targetToken.locationHint as SignSenseOption["locationHint"],
      motionHint: targetToken.motionHint,
      twoHanded: targetToken.twoHanded,
    };

    const nextAlts = [...alts];
    nextAlts[altIndex] = previousAsOption;

    const updatedSigns = sequence.signs.map((s, i) =>
      i === tokenIdx
        ? {
            ...s,
            gloss: chosen.gloss,
            poseKey: chosen.poseKey,
            isFingerspelled: chosen.isFingerspelled,
            description: chosen.description,
            senseLabel: chosen.senseLabel,
            handshapeHint: chosen.handshapeHint,
            locationHint: chosen.locationHint,
            motionHint: chosen.motionHint,
            twoHanded: chosen.twoHanded,
            alternateMeanings: nextAlts,
          }
        : s
    );

    jumpToTokenAfterRebuildRef.current = tokenIdx;
    onUpdateSequence({
      ...sequence,
      glossSentence: updatedSigns.map((s) => s.gloss).join(" "),
      signs: updatedSigns,
    });
  };

  const handleReplay = () => {
    trailHistoryRef.current = [];
    timeMsRef.current = 0;
    setCurrentTimeMs(0);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (totalDurationMs === 0) return;
    if (timeMsRef.current >= totalDurationMs) {
      handleReplay();
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleJumpToToken = (idx: number) => {
    const item = timeline[idx];
    if (!item) return;
    trailHistoryRef.current = [];
    timeMsRef.current = item.startMs;
    setCurrentTimeMs(item.startMs);
    setIsPlaying(true);
  };

  const handleStep = (dir: -1 | 1) => {
    if (timeline.length === 0) return;
    const currIdx = activeItem ? activeItem.tokenIndex : 0;
    const nextIdx = Math.max(0, Math.min(timeline.length - 1, currIdx + dir));
    handleJumpToToken(nextIdx);
  };

  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || totalDurationMs === 0 || isExportingVideo) return;
    if (typeof MediaRecorder === "undefined" || !canvas.captureStream) return;

    setIsExportingVideo(true);
    setIsPlaying(false);
    trailHistoryRef.current = [];

    const stream = canvas.captureStream(30);
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks: BlobPart[] = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    const donePromise = new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: "video/webm" }));
      };
    });

    recorder.start(100);
    const frameStepMs = 33.33 * speed;
    let simMs = 0;
    while (simMs <= totalDurationMs) {
      timeMsRef.current = simMs;
      setCurrentTimeMs(simMs);
      drawFrame(simMs, simMs / 1000);
      await new Promise((r) => setTimeout(r, 28));
      simMs += frameStepMs;
    }
    recorder.stop();

    const blob = await donePromise;
    setExportedBlob(blob);
    setExportedVideoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(blob);
    });
    setIsExportingVideo(false);
  };

  return (
    <div className="flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Stage Canvas Viewport */}
      <div className="relative bg-slate-950 aspect-[4/3] w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          width={720}
          height={540}
          className="w-full h-full object-contain block"
        />

        {sequence && (
          <div className="absolute top-3 left-4 flex items-center gap-2 text-xs text-slate-300 font-mono">
            <span>{sequence.language === "ISL" ? "ISL" : "ASL"} Interpreter Stage</span>
            <span aria-hidden="true">·</span>
            <span className="text-blue-300">
              {sequence.nonManualMarker === "question-yesno"
                ? "Yes/No Question (Brows Raised)"
                : sequence.nonManualMarker === "question-wh"
                ? "WH-Question (Brows Furrowed)"
                : sequence.nonManualMarker === "warm"
                ? "Warm Expression"
                : sequence.nonManualMarker === "emphatic"
                ? "Emphatic Marker"
                : "Statement"}
            </span>
          </div>
        )}

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowMotionTrails((v) => !v)}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              showMotionTrails
                ? "bg-blue-600/90 text-white"
                : "bg-slate-800/85 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Motion Arc
          </button>
          <button
            type="button"
            onClick={() => setShowCaptions((v) => !v)}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              showCaptions
                ? "bg-blue-600/90 text-white"
                : "bg-slate-800/85 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Captions
          </button>
        </div>

        {!sequence && (
          <div className="absolute inset-x-0 bottom-4 text-center px-4 pointer-events-none">
            <p className="text-sm text-slate-300 font-medium">
              Type a message or speak into the microphone to animate the sign language interpreter.
            </p>
          </div>
        )}
      </div>

      {/* Playback Scrubber & Controls */}
      <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/70 space-y-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-500 tabular-nums w-10">
            {(currentTimeMs / 1000).toFixed(1)}s
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(100, totalDurationMs)}
            value={currentTimeMs}
            disabled={totalDurationMs === 0}
            onChange={(e) => {
              const val = Number(e.target.value);
              setIsPlaying(false);
              timeMsRef.current = val;
              setCurrentTimeMs(val);
            }}
            aria-label="Sign animation timeline"
            className="flex-1 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-700 disabled:opacity-40"
          />
          <span className="text-xs font-mono text-slate-500 tabular-nums w-10 text-right">
            {(totalDurationMs / 1000).toFixed(1)}s
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleTogglePlay}
              disabled={!sequence}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              onClick={handleReplay}
              disabled={!sequence}
              title="Replay sequence"
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(-1)}
              disabled={!sequence}
              title="Previous sign"
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              disabled={!sequence}
              title="Next sign"
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            {sequence && onSpeak && (
              <button
                type="button"
                onClick={() => onSpeak(sequence.english)}
                disabled={isSpeaking}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5 text-blue-700" />
                {isSpeaking ? "Speaking..." : "Speak"}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-200/70 p-0.5 rounded-lg">
              {[0.5, 1.0, 1.5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`px-2 py-1 text-xs font-mono tabular-nums rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    speed === s
                      ? "bg-white text-slate-900 font-semibold shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportVideo}
              disabled={!sequence || isExportingVideo}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              {isExportingVideo ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-700" />
                  Rendering Video...
                </>
              ) : (
                <>
                  <Video className="w-3.5 h-3.5 text-blue-700" />
                  Export Video
                </>
              )}
            </button>
          </div>
        </div>

        {/* Clickable Sign Gloss Sequence */}
        {timeline.length > 0 && (
          <div className="pt-2 border-t border-slate-200 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {timeline.map((item, idx) => {
                const isActive = activeItem?.tokenIndex === idx;
                const hasDual = Boolean(sequence?.signs[idx]?.alternateMeanings?.length);
                return (
                  <button
                    key={`${item.gloss}-${idx}`}
                    type="button"
                    onClick={() => handleJumpToToken(idx)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? "bg-blue-700 text-white border-blue-700 font-semibold"
                        : "bg-white text-slate-700 border-slate-200 hover:border-blue-400 hover:text-blue-800"
                    }`}
                  >
                    {item.gloss}
                    {hasDual ? " · 2 senses" : ""}
                  </button>
                );
              })}
            </div>
            {activeItem && (
              <p className="text-xs text-slate-600">
                <span className="font-semibold text-slate-800">{activeItem.word}</span>
                {sequence?.signs[activeItem.tokenIndex]?.senseLabel && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span className="text-blue-700 font-medium">
                      {sequence.signs[activeItem.tokenIndex].senseLabel}
                    </span>
                  </>
                )}
                <span aria-hidden="true"> · </span>
                <span>{activeItem.description}</span>
              </p>
            )}
          </div>
        )}

        {/* Dual-Meaning Sense Switcher */}
        {dualMeaningTokens.length > 0 && onUpdateSequence && (
          <div className="pt-2.5 border-t border-slate-200 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
              <Split className="w-3.5 h-3.5 text-blue-700" />
              <span>Dual-Meaning Word Senses Detected</span>
            </div>
            <div className="space-y-2">
              {dualMeaningTokens.map(({ token, idx }) => (
                <div
                  key={`${token.id}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs bg-white border border-slate-200 rounded-lg px-3 py-2"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-900">“{token.word}”</span>
                    <span aria-hidden="true"> · </span>
                    <span className="text-blue-700 font-medium">
                      Active: {token.senseLabel || token.gloss}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {token.alternateMeanings?.map((alt, altIdx) => (
                      <button
                        key={`${alt.gloss}-${altIdx}`}
                        type="button"
                        onClick={() => handleSelectMeaning(idx, altIdx)}
                        className="px-2.5 py-1 text-xs font-medium rounded-md border border-blue-200 bg-blue-50/70 text-blue-800 hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0"
                      >
                        Switch to: {alt.senseLabel}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Exported Sign Video Output Drawer */}
        {exportedVideoUrl && (
          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <video
                src={exportedVideoUrl}
                controls
                playsInline
                className="w-32 h-24 rounded-lg bg-slate-950 object-cover border border-slate-200 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Sign Video Ready (.webm)</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {sequence?.english}
                </p>
                {onSendVideoToRecognizer && exportedBlob && (
                  <button
                    type="button"
                    onClick={() => onSendVideoToRecognizer(exportedBlob)}
                    className="mt-1.5 text-xs font-medium text-blue-700 hover:underline"
                  >
                    Verify via Sign-to-Text &amp; Speech
                  </button>
                )}
              </div>
            </div>
            <a
              href={exportedVideoUrl}
              download={`signbridge-${Date.now()}.webm`}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Download .webm
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
