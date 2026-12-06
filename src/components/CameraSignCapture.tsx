import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  CameraOff,
  Circle,
  Square,
  Upload,
  Loader2,
  Volume2,
  Sparkles,
  AlertCircle,
  RefreshCw,
  Film,
  Split,
} from "lucide-react";
import { RecognitionResult, SignLanguageCode, SignSequence } from "../types/sign";
import { renderSignSequenceToVideo } from "../utils/signRenderer";
import { synthesizeSpeechUrl } from "../utils/audioPlayer";

interface CameraSignCaptureProps {
  signLanguage: SignLanguageCode;
  onRecognized: (
    result: RecognitionResult,
    sourceType: "webcam" | "video-upload",
    audioUrl?: string
  ) => void;
  contextHistory: string[];
  autoVoice: boolean;
  voiceName: string;
  externalVideoToAnalyze?: Blob | null;
  onClearExternalVideo?: () => void;
  onSpeakText?: (text: string) => void;
}

const SAMPLE_VIDEOS: Array<{ label: string; sequence: SignSequence }> = [
  {
    label: "Sample: Hello, Please Help",
    sequence: {
      english: "Hello, please help me.",
      glossSentence: "HELLO PLEASE HELP ME",
      nonManualMarker: "warm",
      signs: [
        {
          id: "sv-1",
          gloss: "HELLO",
          word: "Hello",
          poseKey: "HELLO",
          isFingerspelled: false,
          durationMs: 850,
          description: "Flat hand salutes outward from temple.",
        },
        {
          id: "sv-2",
          gloss: "PLEASE",
          word: "Please",
          poseKey: "PLEASE",
          isFingerspelled: false,
          durationMs: 900,
          description: "Flat hand circles over chest.",
        },
        {
          id: "sv-3",
          gloss: "HELP",
          word: "Help",
          poseKey: "HELP",
          isFingerspelled: false,
          durationMs: 850,
          description: "Fist lifts on open palm.",
        },
      ],
    },
  },
  {
    label: "Sample: Thank You, Friend",
    sequence: {
      english: "Thank you, friend!",
      glossSentence: "THANK-YOU FRIEND",
      nonManualMarker: "warm",
      signs: [
        {
          id: "sv-4",
          gloss: "THANK-YOU",
          word: "Thank you",
          poseKey: "THANK-YOU",
          isFingerspelled: false,
          durationMs: 900,
          description: "Flat hand moves forward from chin.",
        },
        {
          id: "sv-5",
          gloss: "FRIEND",
          word: "Friend",
          poseKey: "FRIEND",
          isFingerspelled: false,
          durationMs: 900,
          description: "Hooked index fingers interlock twice.",
        },
      ],
    },
  },
  {
    label: "Sample: Turn Right (Dual)",
    sequence: {
      english: "Turn right.",
      glossSentence: "RIGHT-DIRECTION",
      nonManualMarker: "neutral",
      signs: [
        {
          id: "sv-6",
          gloss: "RIGHT-DIRECTION",
          word: "Right",
          poseKey: "RIGHT-DIRECTION",
          isFingerspelled: false,
          durationMs: 900,
          description: "R-hand sweeps cleanly to the signer's right side.",
        },
      ],
    },
  },
  {
    label: "Sample (ISL): Namaste, Home",
    sequence: {
      language: "ISL",
      english: "Namaste, I am going home.",
      glossSentence: "NAMASTE HOME",
      nonManualMarker: "warm",
      signs: [
        {
          id: "sv-isl-1",
          gloss: "NAMASTE",
          word: "Namaste",
          poseKey: "NAMASTE",
          isFingerspelled: false,
          durationMs: 950,
          description: "Both flat palms pressed together at chest center in ISL greeting.",
        },
        {
          id: "sv-isl-2",
          gloss: "HOME",
          word: "Home",
          poseKey: "HOME",
          isFingerspelled: false,
          durationMs: 900,
          description: "Both flat hands meet diagonally overhead like a house roof.",
        },
      ],
    },
  },
];

async function extractVideoFrames(videoUrl: string, count = 8): Promise<string[]> {
  const tempVideo = document.createElement("video");
  tempVideo.src = videoUrl;
  tempVideo.muted = true;
  tempVideo.playsInline = true;
  tempVideo.preload = "auto";
  tempVideo.crossOrigin = "anonymous";

  await new Promise<void>((resolve) => {
    const onReady = () => resolve();
    tempVideo.addEventListener("loadeddata", onReady, { once: true });
    tempVideo.addEventListener("error", onReady, { once: true });
    setTimeout(resolve, 2500);
  });

  if (tempVideo.readyState < 2 || !tempVideo.videoWidth) {
    return [];
  }

  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];

  const duration = Number.isFinite(tempVideo.duration) && tempVideo.duration > 0.2 ? tempVideo.duration : 2.5;
  const frames: string[] = [];

  for (let i = 0; i < count; i++) {
    const targetTime = Math.min(duration - 0.05, Math.max(0, (duration * i) / Math.max(1, count - 1)));
    tempVideo.currentTime = targetTime;
    await new Promise<void>((resolve) => {
      const done = () => resolve();
      tempVideo.addEventListener("seeked", done, { once: true });
      setTimeout(done, 450);
    });
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    ctx.drawImage(tempVideo, 0, 0, canvas.width, canvas.height);
    frames.push(canvas.toDataURL("image/jpeg", 0.78));
  }

  return frames;
}

export const CameraSignCapture: React.FC<CameraSignCaptureProps> = ({
  signLanguage,
  onRecognized,
  contextHistory,
  autoVoice,
  voiceName,
  externalVideoToAnalyze,
  onClearExternalVideo,
  onSpeakText,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const uploadedVideoRef = useRef<HTMLVideoElement | null>(null);
  const samplerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [autoWatch, setAutoWatch] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingSpeech, setIsGeneratingSpeech] = useState(false);
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string | null>(null);
  const [uploadedFileRef, setUploadedFileRef] = useState<File | null>(null);
  const [capturedThumbnails, setCapturedThumbnails] = useState<string[]>([]);
  const [lastResult, setLastResult] = useState<RecognitionResult | null>(null);
  const [speechAudioUrl, setSpeechAudioUrl] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const capturedFramesRef = useRef<string[]>([]);
  const frameIntervalRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const prevPixelDataRef = useRef<Uint8ClampedArray | null>(null);
  const autoBufferRef = useRef<string[]>([]);
  const isAnalyzingRef = useRef(false);
  const speechAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    isAnalyzingRef.current = isAnalyzing;
  }, [isAnalyzing]);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(() => {});
    }
  }, [stream]);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
      if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [stream]);

  const captureSnapshot = useCallback((videoEl: HTMLVideoElement | null, mirror = true): string | null => {
    if (!videoEl || videoEl.readyState < 2) return null;
    const canvas = samplerCanvasRef.current;
    if (!canvas) return null;
    const w = 480;
    const h = 360;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.save();
    if (mirror) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(videoEl, 0, 0, w, h);
    ctx.restore();
    return canvas.toDataURL("image/jpeg", 0.78);
  }, []);

  const generateAndPlaySpeech = useCallback(
    async (text: string): Promise<string | undefined> => {
      const clean = text.trim();
      if (!clean) return undefined;
      setIsGeneratingSpeech(true);
      try {
        const audioUrl = await synthesizeSpeechUrl(clean, voiceName);
        if (audioUrl) {
          setSpeechAudioUrl(audioUrl);
          if (autoVoice) {
            setTimeout(() => {
              if (speechAudioRef.current) {
                speechAudioRef.current.currentTime = 0;
                speechAudioRef.current.play().catch(() => {});
              }
            }, 60);
          }
          return audioUrl;
        }
      } catch {
        // Fallback to parent TTS handler
        if (autoVoice) onSpeakText?.(clean);
      } finally {
        setIsGeneratingSpeech(false);
      }
      return undefined;
    },
    [autoVoice, voiceName, onSpeakText]
  );

  const analyzeFramesOrVideo = useCallback(
    async (
      payload: {
        framesBase64?: string[];
        mediaBase64?: string;
        mimeType?: string;
        captureNote?: string;
        signLanguageOverride?: SignLanguageCode;
      },
      sourceType: "webcam" | "video-upload"
    ) => {
      if (isAnalyzingRef.current) return;
      setIsAnalyzing(true);
      setStatusError(null);

      if (payload.framesBase64 && payload.framesBase64.length > 0) {
        setCapturedThumbnails(payload.framesBase64.slice(0, 6));
      }

      try {
        const res = await fetch("/api/sign/recognize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            signLanguage: payload.signLanguageOverride || signLanguage,
            contextHistory,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Sign recognition failed.");
        }

        const result = data as RecognitionResult;
        setLastResult(result);

        if (result.detected && !result.isFallbackMatch && result.english) {
          const audioUrl = await generateAndPlaySpeech(result.english);
          onRecognized(result, sourceType, audioUrl);
        }
      } catch (err) {
        setStatusError(err instanceof Error ? err.message : "Could not analyze sign video.");
      } finally {
        setIsAnalyzing(false);
      }
    },
    [contextHistory, onRecognized, generateAndPlaySpeech, signLanguage]
  );

  // Handle external exported video sent from SignStageCanvas
  useEffect(() => {
    if (!externalVideoToAnalyze) return;
    const url = URL.createObjectURL(externalVideoToAnalyze);
    setUploadedVideoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    setUploadedFileRef(null);

    (async () => {
      const frames = await extractVideoFrames(url, 8);
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result || "").split(",")[1] || "");
        reader.readAsDataURL(externalVideoToAnalyze);
      });
      await analyzeFramesOrVideo(
        {
          mediaBase64: base64 || undefined,
          mimeType: externalVideoToAnalyze.type || "video/webm",
          framesBase64: frames.length > 0 ? frames : undefined,
        },
        "video-upload"
      );
      onClearExternalVideo?.();
    })();
  }, [externalVideoToAnalyze, analyzeFramesOrVideo, onClearExternalVideo]);

  const startCamera = async () => {
    setCameraError(null);
    setStatusError(null);
    setUploadedVideoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setUploadedFileRef(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError("Camera access is not supported in this browser. Upload or test a sign video below.");
      return;
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      setStream(mediaStream);
    } catch {
      setCameraError(
        "Camera permission was blocked or no camera was found. Grant camera access or upload a sign language video."
      );
    }
  };

  const stopCamera = () => {
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setIsRecording(false);
    setAutoWatch(false);
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      setStream(null);
    }
  };

  const stopAndTranslateRecording = useCallback(() => {
    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setIsRecording(false);
    setRecordSeconds(0);

    const frames = capturedFramesRef.current;
    capturedFramesRef.current = [];
    if (frames.length > 0) {
      analyzeFramesOrVideo({ framesBase64: frames }, "webcam");
    }
  }, [analyzeFramesOrVideo]);

  const startRecording = () => {
    if (!stream || isRecording || isAnalyzing) return;
    setStatusError(null);
    capturedFramesRef.current = [];
    setIsRecording(true);
    setRecordSeconds(0);

    const first = captureSnapshot(videoRef.current, true);
    if (first) capturedFramesRef.current.push(first);

    frameIntervalRef.current = window.setInterval(() => {
      const snap = captureSnapshot(videoRef.current, true);
      if (snap && capturedFramesRef.current.length < 10) {
        capturedFramesRef.current.push(snap);
      }
    }, 380);

    let sec = 0;
    timerIntervalRef.current = window.setInterval(() => {
      sec += 1;
      setRecordSeconds(sec);
      if (sec >= 5) {
        stopAndTranslateRecording();
      }
    }, 1000);
  };

  useEffect(() => {
    if (!autoWatch || !stream || isRecording) return;

    const motionCanvas = document.createElement("canvas");
    motionCanvas.width = 64;
    motionCanvas.height = 48;
    const mCtx = motionCanvas.getContext("2d", { willReadFrequently: true });

    let activeMotionTicks = 0;
    const interval = window.setInterval(() => {
      if (!videoRef.current || videoRef.current.readyState < 2 || !mCtx || isAnalyzingRef.current) return;

      mCtx.drawImage(videoRef.current, 0, 0, 64, 48);
      const data = mCtx.getImageData(0, 0, 64, 48).data;

      let diff = 0;
      if (prevPixelDataRef.current) {
        for (let i = 0; i < data.length; i += 16) {
          diff += Math.abs(data[i] - prevPixelDataRef.current[i]);
        }
      }
      prevPixelDataRef.current = new Uint8ClampedArray(data);

      const avgDiff = diff / (data.length / 16);
      if (avgDiff > 14) {
        activeMotionTicks += 1;
        const frame = captureSnapshot(videoRef.current, true);
        if (frame) {
          autoBufferRef.current.push(frame);
          if (autoBufferRef.current.length > 8) autoBufferRef.current.shift();
        }
      } else if (activeMotionTicks >= 3 && autoBufferRef.current.length >= 4) {
        const batch = [...autoBufferRef.current];
        autoBufferRef.current = [];
        activeMotionTicks = 0;
        analyzeFramesOrVideo({ framesBase64: batch }, "webcam");
      }

      if (autoBufferRef.current.length >= 8 && activeMotionTicks >= 6) {
        const batch = [...autoBufferRef.current];
        autoBufferRef.current = [];
        activeMotionTicks = 0;
        analyzeFramesOrVideo({ framesBase64: batch }, "webcam");
      }
    }, 420);

    return () => {
      clearInterval(interval);
      autoBufferRef.current = [];
      prevPixelDataRef.current = null;
    };
  }, [autoWatch, stream, isRecording, captureSnapshot, analyzeFramesOrVideo]);

  const handleVideoFileUpload = async (file: File) => {
    setStatusError(null);
    stopCamera();
    setUploadedFileRef(file);

    const url = URL.createObjectURL(file);
    setUploadedVideoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });

    // Always extract reliable chronological keyframes for crisp handshape visibility
    const frames = await extractVideoFrames(url, 8);

    // Also include raw video binary when <= 9MB and standard web video mime
    let mediaBase64: string | undefined;
    let mimeType: string | undefined;
    if (file.size <= 9 * 1024 * 1024 && (file.type === "video/mp4" || file.type === "video/webm")) {
      mediaBase64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result || "").split(",")[1] || "");
        reader.readAsDataURL(file);
      });
      mimeType = file.type;
    }

    await analyzeFramesOrVideo(
      {
        mediaBase64,
        mimeType,
        framesBase64: frames.length > 0 ? frames : undefined,
        captureNote:
          frames.length === 0 && !mediaBase64
            ? "Uploaded video format could not be decoded locally into keyframes. Provide closest matches and positioning guidance."
            : undefined,
      },
      "video-upload"
    );
  };

  const handleReanalyzeUploaded = async () => {
    if (!uploadedVideoUrl || isAnalyzing) return;
    if (uploadedFileRef) {
      await handleVideoFileUpload(uploadedFileRef);
      return;
    }
    const frames = await extractVideoFrames(uploadedVideoUrl, 8);
    await analyzeFramesOrVideo(
      {
        framesBase64: frames.length > 0 ? frames : undefined,
        captureNote:
          frames.length === 0
            ? "Could not extract keyframes during re-analysis; returning closest semantic matches and tips."
            : undefined,
      },
      "video-upload"
    );
  };

  const handleRunSampleVideo = async (sampleIdx: number) => {
    const sample = SAMPLE_VIDEOS[sampleIdx];
    if (!sample || isAnalyzing) return;
    setStatusError(null);
    stopCamera();
    setIsAnalyzing(true);
    try {
      const { blob, frames } = await renderSignSequenceToVideo(sample.sequence, false);
      if (blob.size > 0) {
        const url = URL.createObjectURL(blob);
        setUploadedVideoUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      }
      setUploadedFileRef(null);
      setIsAnalyzing(false);
      await analyzeFramesOrVideo(
        {
          framesBase64: frames,
          signLanguageOverride: sample.sequence.language,
        },
        "video-upload"
      );
    } catch (err) {
      setIsAnalyzing(false);
      setStatusError(err instanceof Error ? err.message : "Could not generate sample sign video.");
    }
  };

  const handleSelectAlternateMeaning = async (altEnglish: string, altGloss: string) => {
    if (!lastResult) return;
    const updated: RecognitionResult = {
      ...lastResult,
      detected: true,
      isFallbackMatch: false,
      english: altEnglish,
      glosses: altGloss ? altGloss.split(/\s+/) : lastResult.glosses,
    };
    setLastResult(updated);
    const audioUrl = await generateAndPlaySpeech(altEnglish);
    onRecognized(updated, uploadedVideoUrl ? "video-upload" : "webcam", audioUrl);
  };

  return (
    <div className="flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden">
      <canvas ref={samplerCanvasRef} className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime,video/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleVideoFileUpload(f);
          e.target.value = "";
        }}
      />

      {/* Video / Webcam Viewport with Drag & Drop */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f && f.type.startsWith("video/")) {
            handleVideoFileUpload(f);
          }
        }}
        className={`relative bg-slate-950 aspect-[4/3] w-full overflow-hidden flex items-center justify-center transition-colors ${
          isDragging ? "ring-2 ring-inset ring-blue-500 bg-slate-900" : ""
        }`}
      >
        {stream ? (
          <video
            ref={videoRef}
            muted
            playsInline
            autoPlay
            className="w-full h-full object-cover scale-x-[-1]"
          />
        ) : uploadedVideoUrl ? (
          <video
            ref={uploadedVideoRef}
            src={uploadedVideoUrl}
            controls
            playsInline
            autoPlay
            className="w-full h-full object-contain bg-slate-950"
          />
        ) : (
          <div className="text-center px-6 max-w-md space-y-3">
            <div className="w-12 h-12 rounded-xl bg-slate-800/90 border border-slate-700 flex items-center justify-center mx-auto text-slate-300">
              <Camera className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-white">
                Sign Video &amp; Camera → Text &amp; Speech
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Start your webcam, drag &amp; drop a sign language video (.mp4/.webm/.mov), or test a sample sign clip below.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Camera className="w-3.5 h-3.5" />
                Start Camera
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Sign Video
              </button>
            </div>
          </div>
        )}

        {isRecording && (
          <div className="absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-md bg-red-600 text-white text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" aria-hidden="true" />
            <span>Recording Sign</span>
            <span className="font-mono tabular-nums">{recordSeconds}s / 5s</span>
          </div>
        )}

        {stream && autoWatch && !isRecording && (
          <div className="absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-md bg-emerald-700/95 text-white text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-200 animate-pulse" aria-hidden="true" />
            <span>Auto-Watch Active</span>
          </div>
        )}

        {isAnalyzing && (
          <div className="absolute inset-0 bg-slate-950/65 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 text-white">
            <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
            <span className="text-xs font-medium">
              Extracting handshapes &amp; translating video to text &amp; speech...
            </span>
          </div>
        )}
      </div>

      {/* Camera & Video Recognition Control Bar */}
      <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/70 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {stream ? (
              <>
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Circle className="w-3 h-3 fill-current" />
                    Record Sign (5s)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopAndTranslateRecording}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Square className="w-3 h-3 fill-current" />
                    Translate Now
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setAutoWatch((v) => !v)}
                  disabled={isRecording}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    autoWatch
                      ? "bg-emerald-700 text-white border-emerald-700"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {autoWatch ? "Auto-Watch: On" : "Auto-Watch"}
                </button>

                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  <CameraOff className="w-3.5 h-3.5" />
                  Stop
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={startCamera}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Start Camera
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isAnalyzing}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Video
                </button>
                {uploadedVideoUrl && (
                  <button
                    type="button"
                    onClick={handleReanalyzeUploaded}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-blue-700" />
                    Re-Analyze
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Volume2 className="w-3.5 h-3.5 text-slate-400" />
            <span>{autoVoice ? "Auto-Speech On" : "Speech Ready"}</span>
          </div>
        </div>

        {/* Sample Sign Video Clips (for instant Video -> Text & Speech testing without webcam) */}
        <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
            <Film className="w-3.5 h-3.5" />
            Test Video-to-Speech:
          </span>
          {SAMPLE_VIDEOS.map((sv, idx) => (
            <button
              key={sv.label}
              type="button"
              disabled={isAnalyzing}
              onClick={() => handleRunSampleVideo(idx)}
              className="px-2.5 py-1 text-xs rounded-md border border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-800 transition-colors whitespace-nowrap shrink-0 disabled:opacity-40"
            >
              {sv.label}
            </button>
          ))}
        </div>

        {/* Sampled Frame Strip */}
        {capturedThumbnails.length > 0 && (
          <div className="pt-2 border-t border-slate-200 space-y-1.5">
            <span className="text-xs text-slate-500 block">
              Analyzed Video Frames ({capturedThumbnails.length})
            </span>
            <div className="grid grid-cols-6 gap-1.5">
              {capturedThumbnails.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`Sign frame ${i + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover rounded border border-slate-200 bg-slate-900"
                />
              ))}
            </div>
          </div>
        )}

        {(cameraError || statusError) && (
          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>{cameraError || statusError}</span>
          </div>
        )}

        {/* Latest Recognition + Spoken Audio Output */}
        {lastResult && (
          <div className="pt-2.5 border-t border-slate-200 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-sm font-semibold text-slate-900 block">
                  {lastResult.isFallbackMatch ? "Closest Semantic Guess: " : ""}“{lastResult.english}”
                </span>
                <p className="text-xs text-slate-600 mt-0.5">
                  <span className="font-mono text-blue-700">
                    {lastResult.glosses.join(" · ") || "UNALIGNED"}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{lastResult.observation}</span>
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0 text-right">
                {typeof lastResult.confidenceScore === "number"
                  ? `${lastResult.confidenceScore}% · `
                  : ""}
                {lastResult.confidence}
                {lastResult.frameQuality && lastResult.frameQuality !== "clear"
                  ? ` · ${lastResult.frameQuality}`
                  : ""}
              </span>
            </div>

            {/* Inline Spoken Audio Player */}
            {lastResult.english && (
              <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-lg p-2">
                {isGeneratingSpeech ? (
                  <div className="flex items-center gap-2 text-xs text-slate-600 px-2 py-1">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-700" />
                    <span>Synthesizing spoken voice...</span>
                  </div>
                ) : speechAudioUrl ? (
                  <audio
                    ref={speechAudioRef}
                    src={speechAudioUrl}
                    controls
                    className="h-8 flex-1 min-w-[200px]"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => generateAndPlaySpeech(lastResult.english)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-emerald-700 text-white hover:bg-emerald-800 whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Speak Translation
                  </button>
                )}
              </div>
            )}

            {/* Alternate Meanings if Detected Sign Has 2 Meanings */}
            {lastResult.alternateInterpretations &&
              lastResult.alternateInterpretations.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <Split className="w-3.5 h-3.5 text-blue-700" />
                    <span>Possible Dual Meanings (click to switch &amp; speak):</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {lastResult.alternateInterpretations.map((alt, i) => (
                      <button
                        key={`${alt.english}-${i}`}
                        type="button"
                        onClick={() => handleSelectAlternateMeaning(alt.english, alt.gloss)}
                        className="px-2.5 py-1 text-xs rounded-md border border-blue-200 bg-blue-50/70 text-blue-900 hover:bg-blue-100 transition-colors text-left"
                      >
                        <span className="font-semibold">{alt.english}</span>
                        <span className="text-blue-700"> · {alt.nuance}</span>
                        {typeof alt.confidenceScore === "number" && (
                          <span className="font-mono tabular-nums text-blue-600">
                            {" "}
                            ({alt.confidenceScore}%)
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

            {/* Closest Semantic Matches when tracking is ambiguous */}
            {lastResult.closestMatches && lastResult.closestMatches.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <span className="text-xs font-medium text-slate-700 block">
                  Closest Semantic Matches (click to confirm &amp; speak):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {lastResult.closestMatches.map((match, i) => (
                    <button
                      key={`${match.gloss}-${i}`}
                      type="button"
                      onClick={() => handleSelectAlternateMeaning(match.english, match.gloss)}
                      className="px-2.5 py-1 text-xs rounded-md border border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50/40 transition-colors text-left"
                    >
                      <span className="font-semibold">{match.english}</span>
                      <span className="text-slate-500"> · {match.gloss}</span>
                      {typeof match.confidenceScore === "number" && (
                        <span className="font-mono tabular-nums text-slate-500">
                          {" "}
                          ({match.confidenceScore}%)
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Corrective Positioning Tips when frame quality is suboptimal */}
            {lastResult.positioningTips && lastResult.positioningTips.length > 0 && (
              <div className="p-2.5 rounded-lg bg-amber-50/80 border border-amber-200/80 space-y-1">
                <span className="text-xs font-semibold text-amber-900 block">
                  Positioning &amp; Lighting Tips
                </span>
                <ul className="text-xs text-amber-900/90 space-y-0.5 list-disc pl-4">
                  {lastResult.positioningTips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
