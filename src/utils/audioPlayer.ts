let currentAudio: HTMLAudioElement | null = null;
let lastBlobUrl: string | null = null;

export function stopActiveSpeech() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  if (lastBlobUrl) {
    URL.revokeObjectURL(lastBlobUrl);
  }
  lastBlobUrl = URL.createObjectURL(blob);
  return lastBlobUrl;
}

export async function synthesizeSpeechUrl(
  text: string,
  voiceName: string = "Kore"
): Promise<string | null> {
  const clean = text.trim();
  if (!clean) return null;

  const res = await fetch("/api/speech/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: clean, voiceName }),
  });

  if (!res.ok) {
    return null;
  }

  const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
  if (!data.audioBase64) return null;
  return base64ToBlobUrl(data.audioBase64, data.mimeType || "audio/wav");
}

export async function speakTextViaGemini(
  text: string,
  voiceName: string = "Kore",
  onStateChange?: (speaking: boolean) => void
): Promise<{ audioUrl?: string; blockedByAutoplay?: boolean }> {
  stopActiveSpeech();
  const clean = text.trim();
  if (!clean) return {};

  onStateChange?.(true);
  try {
    const audioUrl = await synthesizeSpeechUrl(clean, voiceName);
    if (!audioUrl) {
      throw new Error("No audio returned");
    }

    const audio = new Audio(audioUrl);
    currentAudio = audio;

    try {
      await audio.play();
      await new Promise<void>((resolve) => {
        audio.onended = () => {
          currentAudio = null;
          onStateChange?.(false);
          resolve();
        };
        audio.onerror = () => {
          currentAudio = null;
          onStateChange?.(false);
          resolve();
        };
      });
      return { audioUrl };
    } catch {
      // Autoplay may be blocked when triggered asynchronously after long video processing
      currentAudio = null;
      onStateChange?.(false);
      return { audioUrl, blockedByAutoplay: true };
    }
  } catch {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      await new Promise<void>((resolve) => {
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.rate = 0.96;
        utterance.onend = () => {
          onStateChange?.(false);
          resolve();
        };
        utterance.onerror = () => {
          onStateChange?.(false);
          resolve();
        };
        window.speechSynthesis.speak(utterance);
      });
    } else {
      onStateChange?.(false);
    }
    return {};
  }
}
