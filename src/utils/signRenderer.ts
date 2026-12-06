import {
  AvatarKeyframe,
  ExpressionPose,
  HandPose,
  NonManualMarker,
  SignSequence,
} from "../types/sign";
import {
  NEUTRAL_EXPRESSION,
  REST_LEFT_HAND,
  REST_RIGHT_HAND,
  resolveSignKeyframes,
} from "../data/aslDictionary";
import { resolveIslSignKeyframes } from "../data/islDictionary";

export interface TimelineItem {
  tokenIndex: number;
  gloss: string;
  word: string;
  description: string;
  isFingerspelled: boolean;
  startMs: number;
  endMs: number;
  keyframes: AvatarKeyframe[];
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function lerpHand(a: HandPose, b: HandPose, t: number): HandPose {
  const s = smoothstep(t);
  return {
    x: lerp(a.x, b.x, s),
    y: lerp(a.y, b.y, s),
    scale: lerp(a.scale, b.scale, s),
    wristAngle: lerp(a.wristAngle, b.wristAngle, s),
    palmFacing: s < 0.5 ? a.palmFacing : b.palmFacing,
    fingers: [
      lerp(a.fingers[0], b.fingers[0], s),
      lerp(a.fingers[1], b.fingers[1], s),
      lerp(a.fingers[2], b.fingers[2], s),
      lerp(a.fingers[3], b.fingers[3], s),
      lerp(a.fingers[4], b.fingers[4], s),
    ],
    spread: lerp(a.spread, b.spread, s),
    thumbAcross: s < 0.5 ? a.thumbAcross : b.thumbAcross,
    active: a.active || b.active,
  };
}

function lerpExpr(a: ExpressionPose, b: ExpressionPose, t: number): ExpressionPose {
  const s = smoothstep(t);
  return {
    eyebrows: lerp(a.eyebrows, b.eyebrows, s),
    smile: lerp(a.smile, b.smile, s),
    mouthOpen: lerp(a.mouthOpen, b.mouthOpen, s),
    headTilt: lerp(a.headTilt, b.headTilt, s),
    headOffsetX: lerp(a.headOffsetX, b.headOffsetX, s),
    headOffsetY: lerp(a.headOffsetY, b.headOffsetY, s),
  };
}

function sampleKeyframes(keyframes: AvatarKeyframe[], localT: number): AvatarKeyframe {
  if (keyframes.length === 0) {
    return { t: 0, rightHand: REST_RIGHT_HAND, leftHand: REST_LEFT_HAND, expression: NEUTRAL_EXPRESSION };
  }
  if (keyframes.length === 1 || localT <= keyframes[0].t) return keyframes[0];
  if (localT >= keyframes[keyframes.length - 1].t) return keyframes[keyframes.length - 1];

  for (let i = 0; i < keyframes.length - 1; i++) {
    const k0 = keyframes[i];
    const k1 = keyframes[i + 1];
    if (localT >= k0.t && localT <= k1.t) {
      const span = Math.max(0.0001, k1.t - k0.t);
      const frac = (localT - k0.t) / span;
      return {
        t: localT,
        rightHand: lerpHand(k0.rightHand, k1.rightHand, frac),
        leftHand: lerpHand(k0.leftHand, k1.leftHand, frac),
        expression: lerpExpr(k0.expression, k1.expression, frac),
      };
    }
  }
  return keyframes[keyframes.length - 1];
}

export function buildTimelineFromSequence(sequence: SignSequence | null): TimelineItem[] {
  if (!sequence || !sequence.signs.length) return [];
  let cursor = 0;
  const transitionGapMs = 160;
  const resolver = sequence.language === "ISL" ? resolveIslSignKeyframes : resolveSignKeyframes;
  return sequence.signs.map((token, idx) => {
    const resolved = resolver(token.poseKey, token.gloss, token.isFingerspelled, {
      handshapeHint: token.handshapeHint,
      locationHint: token.locationHint,
      motionHint: token.motionHint,
      twoHanded: token.twoHanded,
    });
    const baseDur = token.isFingerspelled
      ? Math.max(900, Math.min(3400, token.gloss.replace(/[^A-Z]/g, "").length * 420))
      : Math.max(650, Math.min(1400, token.durationMs || 850));

    const startMs = cursor;
    const endMs = cursor + baseDur;
    cursor = endMs + transitionGapMs;
    return {
      tokenIndex: idx,
      gloss: token.gloss,
      word: token.word,
      description: resolved.description || token.description,
      isFingerspelled: token.isFingerspelled,
      startMs,
      endMs,
      keyframes: resolved.keyframes,
    };
  });
}

export function computePoseAt(
  timeline: TimelineItem[],
  nonManualMarker: NonManualMarker | undefined,
  ms: number
): { pose: AvatarKeyframe; activeItem: TimelineItem | null } {
  const idlePose: AvatarKeyframe = {
    t: 0,
    rightHand: REST_RIGHT_HAND,
    leftHand: REST_LEFT_HAND,
    expression: {
      ...NEUTRAL_EXPRESSION,
      eyebrows:
        nonManualMarker === "question-yesno"
          ? 0.45
          : nonManualMarker === "question-wh"
          ? -0.45
          : 0,
      smile: nonManualMarker === "warm" ? 0.5 : 0.15,
    },
  };

  if (timeline.length === 0) {
    return { pose: idlePose, activeItem: null };
  }

  for (let i = 0; i < timeline.length; i++) {
    const item = timeline[i];
    if (ms >= item.startMs && ms <= item.endMs) {
      const localT = (ms - item.startMs) / Math.max(1, item.endMs - item.startMs);
      return { pose: sampleKeyframes(item.keyframes, localT), activeItem: item };
    }
    if (i < timeline.length - 1) {
      const nextItem = timeline[i + 1];
      if (ms > item.endMs && ms < nextItem.startMs) {
        const gapFrac = (ms - item.endMs) / Math.max(1, nextItem.startMs - item.endMs);
        const fromPose = item.keyframes[item.keyframes.length - 1];
        const toPose = nextItem.keyframes[0];
        return {
          pose: {
            t: gapFrac,
            rightHand: lerpHand(fromPose.rightHand, toPose.rightHand, gapFrac),
            leftHand: lerpHand(fromPose.leftHand, toPose.leftHand, gapFrac),
            expression: lerpExpr(fromPose.expression, toPose.expression, gapFrac),
          },
          activeItem: nextItem,
        };
      }
    }
  }

  const last = timeline[timeline.length - 1];
  if (ms > last.endMs) {
    const frac = Math.min(1, (ms - last.endMs) / 220);
    const lastPose = last.keyframes[last.keyframes.length - 1];
    return {
      pose: {
        t: frac,
        rightHand: lerpHand(lastPose.rightHand, REST_RIGHT_HAND, frac),
        leftHand: lerpHand(lastPose.leftHand, REST_LEFT_HAND, frac),
        expression: lerpExpr(lastPose.expression, NEUTRAL_EXPRESSION, frac),
      },
      activeItem: last,
    };
  }

  return { pose: idlePose, activeItem: timeline[0] };
}

function solveElbow(
  sx: number,
  sy: number,
  wx: number,
  wy: number,
  isRightArm: boolean,
  upperLen: number,
  lowerLen: number
): { ex: number; ey: number } {
  const dx = wx - sx;
  const dy = wy - sy;
  const dist = Math.hypot(dx, dy);
  const clamped = Math.max(20, Math.min(upperLen + lowerLen - 4, dist));
  const cosAngle =
    (upperLen * upperLen + clamped * clamped - lowerLen * lowerLen) / (2 * upperLen * clamped);
  const angleOffset = Math.acos(Math.max(-1, Math.min(1, cosAngle)));
  const baseAngle = Math.atan2(dy, dx);
  const elbowAngle = isRightArm ? baseAngle + angleOffset : baseAngle - angleOffset;
  return {
    ex: sx + Math.cos(elbowAngle) * upperLen,
    ey: sy + Math.sin(elbowAngle) * upperLen,
  };
}

function drawArticulatedHand(
  ctx: CanvasRenderingContext2D,
  hand: HandPose,
  wx: number,
  wy: number,
  isRightHand: boolean
) {
  ctx.save();
  ctx.translate(wx, wy);
  ctx.rotate(hand.wristAngle);
  const s = hand.scale * 1.04;
  ctx.scale(isRightHand ? s : -s, s);

  const isPalmBack = hand.palmFacing === "back" || hand.palmFacing === "down";
  const skinBase = isPalmBack ? "#E6B89C" : "#F3CBB0";
  const skinShadow = isPalmBack ? "#C99374" : "#DCA585";
  const fingerOutline = "#9A684C";

  ctx.beginPath();
  ctx.moveTo(-17, 4);
  ctx.quadraticCurveTo(-20, -18, -14, -28);
  ctx.lineTo(15, -28);
  ctx.quadraticCurveTo(21, -16, 17, 4);
  ctx.quadraticCurveTo(0, 11, -17, 4);
  ctx.closePath();
  ctx.fillStyle = skinBase;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = fingerOutline;
  ctx.stroke();

  if (!isPalmBack) {
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.quadraticCurveTo(0, -10, 11, -17);
    ctx.strokeStyle = "rgba(154, 104, 76, 0.32)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  const fingerMeta = [
    { idx: 1, baseX: 11, len: 34, width: 8.2, spreadSign: 1.0 },
    { idx: 2, baseX: 3.5, len: 37, width: 8.4, spreadSign: 0.35 },
    { idx: 3, baseX: -4, len: 34, width: 8.0, spreadSign: -0.35 },
    { idx: 4, baseX: -11.5, len: 27, width: 7.2, spreadSign: -1.0 },
  ];

  for (const fm of fingerMeta) {
    const curl = hand.fingers[fm.idx];
    const spreadAngle = fm.spreadSign * hand.spread * 0.28;
    const tipY = -28 - fm.len * (1 - curl * 0.86);
    const midY = -28 - fm.len * 0.52 * (1 - curl * 0.65);

    ctx.save();
    ctx.translate(fm.baseX, -27);
    ctx.rotate(spreadAngle);

    if (curl > 0.72) {
      ctx.beginPath();
      ctx.roundRect(-fm.width / 2, -5, fm.width, 16 - (curl - 0.72) * 14, 4);
      ctx.fillStyle = skinShadow;
      ctx.fill();
      ctx.strokeStyle = fingerOutline;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      const dy1 = midY + 27;
      const dy2 = tipY + 27;

      ctx.beginPath();
      ctx.roundRect(-fm.width / 2, dy2, fm.width, -dy2 + 2, fm.width / 2);
      ctx.fillStyle = skinBase;
      ctx.fill();
      ctx.strokeStyle = fingerOutline;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-fm.width * 0.32, dy1);
      ctx.lineTo(fm.width * 0.32, dy1);
      ctx.strokeStyle = "rgba(154, 104, 76, 0.35)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  const thumbCurl = hand.fingers[0];
  ctx.save();
  ctx.translate(15, -6);
  if (hand.thumbAcross || thumbCurl > 0.7) {
    ctx.rotate(-1.25);
    ctx.beginPath();
    ctx.roundRect(-4.5, -22, 9, 24, 4.5);
    ctx.fillStyle = skinShadow;
    ctx.fill();
    ctx.strokeStyle = fingerOutline;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else {
    const thumbAngle = 0.75 - thumbCurl * 0.9;
    ctx.rotate(thumbAngle);
    ctx.beginPath();
    ctx.roundRect(-4.5, -26 * (1 - thumbCurl * 0.35), 9, 26 * (1 - thumbCurl * 0.35) + 2, 4.5);
    ctx.fillStyle = skinBase;
    ctx.fill();
    ctx.strokeStyle = fingerOutline;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

export function drawSignerScene(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  pose: AvatarKeyframe,
  activeItem: TimelineItem | null,
  options: {
    elapsedSec: number;
    showMotionTrails: boolean;
    showCaptions: boolean;
    isPlaying: boolean;
    trailHistory: Array<{ x: number; y: number }>;
    captionText?: string;
  }
) {
  const breath = Math.sin(options.elapsedSec * 2.1) * 2.2;
  const blinkWave = Math.sin(options.elapsedSec * 0.9);
  const isBlinking = blinkWave > 0.985;

  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, "#0B1120");
  bgGrad.addColorStop(1, "#111A2E");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  const spot = ctx.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.45, W * 0.52);
  spot.addColorStop(0, "rgba(37, 99, 235, 0.16)");
  spot.addColorStop(0.6, "rgba(15, 23, 42, 0.08)");
  spot.addColorStop(1, "rgba(11, 17, 32, 0)");
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
  ctx.lineWidth = 1;
  for (let gx = 120; gx < W; gx += 120) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 108; gy < H; gy += 108) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }

  const headX = W * (0.5 + pose.expression.headOffsetX);
  const headY = H * (0.27 + pose.expression.headOffsetY) + breath * 0.4;
  const rightShoulderX = W * 0.355;
  const leftShoulderX = W * 0.645;
  const shoulderY = H * 0.495 + breath * 0.6;

  // Torso
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(W * 0.24, H);
  ctx.lineTo(W * 0.29, shoulderY + 30);
  ctx.quadraticCurveTo(rightShoulderX, shoulderY - 8, W * 0.44, shoulderY - 12);
  ctx.lineTo(W * 0.56, shoulderY - 12);
  ctx.quadraticCurveTo(leftShoulderX, shoulderY - 8, W * 0.71, shoulderY + 30);
  ctx.lineTo(W * 0.76, H);
  ctx.closePath();
  const shirtGrad = ctx.createLinearGradient(0, shoulderY, 0, H);
  shirtGrad.addColorStop(0, "#1E293B");
  shirtGrad.addColorStop(1, "#0F172A");
  ctx.fillStyle = shirtGrad;
  ctx.fill();
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(W * 0.435, shoulderY - 11);
  ctx.quadraticCurveTo(W * 0.5, shoulderY + 28, W * 0.565, shoulderY - 11);
  ctx.fillStyle = "#E8BA9E";
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#E0AE90";
  ctx.fillRect(W * 0.462, headY + 42, W * 0.076, 52);

  // Head & Face
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(pose.expression.headTilt);

  ctx.beginPath();
  ctx.ellipse(0, -14, 54, 62, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#1E1B2E";
  ctx.fill();

  ctx.fillStyle = "#E4B294";
  ctx.beginPath();
  ctx.ellipse(-49, 4, 8, 13, 0, 0, Math.PI * 2);
  ctx.ellipse(49, 4, 8, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(0, 0, 46, 56, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#F3CBB0";
  ctx.fill();
  ctx.strokeStyle = "#B88467";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-47, -10);
  ctx.quadraticCurveTo(-45, -62, 0, -64);
  ctx.quadraticCurveTo(45, -62, 47, -10);
  ctx.quadraticCurveTo(22, -34, -8, -28);
  ctx.quadraticCurveTo(-30, -24, -47, -10);
  ctx.closePath();
  ctx.fillStyle = "#1E1B2E";
  ctx.fill();

  const browLift = -pose.expression.eyebrows * 6;
  const browInnerTilt = pose.expression.eyebrows * 3;
  ctx.strokeStyle = "#1E1B2E";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-27, -13 + browLift);
  ctx.quadraticCurveTo(-18, -17 + browLift, -8, -13 + browLift + browInnerTilt);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -13 + browLift + browInnerTilt);
  ctx.quadraticCurveTo(18, -17 + browLift, 27, -13 + browLift);
  ctx.stroke();

  if (isBlinking) {
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-24, -2);
    ctx.lineTo(-10, -2);
    ctx.moveTo(10, -2);
    ctx.lineTo(24, -2);
    ctx.stroke();
  } else {
    for (const ex of [-17, 17]) {
      ctx.beginPath();
      ctx.ellipse(ex, -2, 6.5, 4.8, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex, -2, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "#1E293B";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex - 1, -3, 1.1, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
    }
  }

  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.lineTo(-3, 14);
  ctx.lineTo(3, 15);
  ctx.strokeStyle = "rgba(154, 104, 76, 0.45)";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  const smileCurve = pose.expression.smile * 8;
  const openAmt = pose.expression.mouthOpen * 9;
  ctx.beginPath();
  if (openAmt > 1.5) {
    ctx.ellipse(0, 29, 11, openAmt, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#7F3B3B";
    ctx.fill();
  } else {
    ctx.moveTo(-12, 27);
    ctx.quadraticCurveTo(0, 28 + smileCurve, 12, 27);
    ctx.strokeStyle = "#9C524B";
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
  ctx.restore();

  const drawArm = (hand: HandPose, sx: number, sy: number, isRight: boolean) => {
    const wx = W * hand.x;
    const wy = H * hand.y;
    const { ex, ey } = solveElbow(sx, sy, wx, wy, isRight, 138, 128);

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = "#243247";
    ctx.lineWidth = 30;
    ctx.stroke();

    const midX = lerp(ex, wx, 0.25);
    const midY = lerp(ey, wy, 0.25);
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(midX, midY);
    ctx.strokeStyle = "#243247";
    ctx.lineWidth = 26;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.lineTo(wx, wy);
    ctx.strokeStyle = "#E8BA9E";
    ctx.lineWidth = 19;
    ctx.stroke();
    ctx.restore();

    return { wx, wy };
  };

  const leftWrist = drawArm(pose.leftHand, leftShoulderX, shoulderY, false);
  const rightWrist = drawArm(pose.rightHand, rightShoulderX, shoulderY, true);

  if (options.showMotionTrails && options.isPlaying && pose.rightHand.active) {
    options.trailHistory.push({ x: rightWrist.wx, y: rightWrist.wy });
    if (options.trailHistory.length > 16) {
      options.trailHistory.shift();
    }
    if (options.trailHistory.length > 2) {
      ctx.save();
      for (let i = 1; i < options.trailHistory.length; i++) {
        const p0 = options.trailHistory[i - 1];
        const p1 = options.trailHistory[i];
        const alpha = (i / options.trailHistory.length) * 0.45;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = `rgba(96, 165, 250, ${alpha})`;
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (!options.isPlaying) {
    options.trailHistory.length = 0;
  }

  drawArticulatedHand(ctx, pose.leftHand, leftWrist.wx, leftWrist.wy, false);
  drawArticulatedHand(ctx, pose.rightHand, rightWrist.wx, rightWrist.wy, true);

  if (options.showCaptions && options.captionText) {
    const barH = 74;
    const grad = ctx.createLinearGradient(0, H - barH - 20, 0, H);
    grad.addColorStop(0, "rgba(11, 17, 32, 0)");
    grad.addColorStop(0.35, "rgba(11, 17, 32, 0.85)");
    grad.addColorStop(1, "rgba(11, 17, 32, 0.96)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, H - barH - 20, W, barH + 20);

    if (activeItem) {
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillStyle = "#93C5FD";
      ctx.textAlign = "center";
      ctx.fillText(
        activeItem.isFingerspelled
          ? `FINGERSPELLING: ${activeItem.gloss.split("").join("-")}`
          : `ASL GLOSS: ${activeItem.gloss}`,
        W / 2,
        H - 46
      );
    }

    ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = "#F8FAFC";
    ctx.textAlign = "center";
    const caption =
      options.captionText.length > 56
        ? `${options.captionText.slice(0, 53)}...`
        : options.captionText;
    ctx.fillText(caption, W / 2, H - 19);
  }
}

/**
 * Generates a real .webm sign video Blob (and sampled JPEG frames) on an offscreen canvas
 * for any SignSequence so users can test Video -> Text & Speech without a camera or file.
 */
export async function renderSignSequenceToVideo(
  sequence: SignSequence,
  includeCaptions = false
): Promise<{ blob: Blob; frames: string[] }> {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 540;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");

  const timeline = buildTimelineFromSequence(sequence);
  const totalMs = timeline.length ? timeline[timeline.length - 1].endMs + 180 : 1000;
  const trailHistory: Array<{ x: number; y: number }> = [];
  const sampledFrames: string[] = [];

  const stream = canvas.captureStream ? canvas.captureStream(30) : null;
  let recorder: MediaRecorder | null = null;
  const chunks: BlobPart[] = [];

  if (stream && typeof MediaRecorder !== "undefined") {
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";
    recorder = new MediaRecorder(stream, { mimeType });
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    recorder.start(100);
  }

  const stepMs = 45;
  const sampleEveryMs = Math.max(220, Math.floor(totalMs / 8));
  let nextSampleMs = 0;

  for (let ms = 0; ms <= totalMs; ms += stepMs) {
    const { pose, activeItem } = computePoseAt(timeline, sequence.nonManualMarker, ms);
    drawSignerScene(ctx, 720, 540, pose, activeItem, {
      elapsedSec: ms / 1000,
      showMotionTrails: true,
      showCaptions: includeCaptions,
      isPlaying: true,
      trailHistory,
      captionText: includeCaptions ? sequence.english : undefined,
    });

    if (ms >= nextSampleMs && sampledFrames.length < 9) {
      sampledFrames.push(canvas.toDataURL("image/jpeg", 0.78));
      nextSampleMs += sampleEveryMs;
    }

    if (recorder) {
      await new Promise((r) => setTimeout(r, 25));
    }
  }

  let blob = new Blob([], { type: "video/webm" });
  if (recorder) {
    blob = await new Promise<Blob>((resolve) => {
      recorder!.onstop = () => {
        resolve(new Blob(chunks, { type: "video/webm" }));
      };
      recorder!.stop();
    });
  }

  return { blob, frames: sampledFrames };
}
