import type { AvatarKeyframe, ExpressionPose, HandPose, SignDefinition } from '../types/sign.ts';
import {
  ASL_DICTIONARY,
  NEUTRAL_EXPRESSION,
  REST_LEFT_HAND,
  REST_RIGHT_HAND,
} from './aslDictionary.ts';

const HS_FLAT_B: [number, number, number, number, number] = [0.65, 0, 0, 0, 0];
const HS_OPEN_5: [number, number, number, number, number] = [0, 0, 0, 0, 0];
const HS_FIST_S: [number, number, number, number, number] = [0.85, 1, 1, 1, 1];
const HS_POINT_1: [number, number, number, number, number] = [0.8, 0, 1, 1, 1];
const HS_V_2: [number, number, number, number, number] = [0.8, 0, 0, 1, 1];
const HS_W_3: [number, number, number, number, number] = [0.8, 0, 0, 0, 1];
const HS_C_CUP: [number, number, number, number, number] = [0.35, 0.45, 0.48, 0.5, 0.52];
const HS_O_PINCH: [number, number, number, number, number] = [0.55, 0.68, 0.7, 0.72, 0.75];
const HS_BENT_5: [number, number, number, number, number] = [0.35, 0.42, 0.42, 0.42, 0.42];
const HS_HOOK_X: [number, number, number, number, number] = [0.8, 0.52, 1, 1, 1];
const HS_PINKY_I: [number, number, number, number, number] = [0.8, 1, 1, 1, 0];

function makeHand(overrides: Partial<HandPose>, isLeft = false): HandPose {
  return {
    ...(isLeft ? REST_LEFT_HAND : REST_RIGHT_HAND),
    active: true,
    ...overrides,
  };
}

function makeExpr(overrides: Partial<ExpressionPose> = {}): ExpressionPose {
  return { ...NEUTRAL_EXPRESSION, ...overrides };
}

export interface TwoHandedLetterSpec {
  rightHand: Partial<HandPose>;
  leftHand: Partial<HandPose>;
  note: string;
}

// Authentic ISL Two-Handed Manual Alphabet (A-Z)
export const ISL_ALPHABET_SPECS: Record<string, TwoHandedLetterSpec> = {
  A: {
    rightHand: { x: 0.46, y: 0.44, scale: 1.08, wristAngle: 0.4, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 },
    leftHand: { x: 0.55, y: 0.48, scale: 1.04, wristAngle: 0.15, palmFacing: 'inward', fingers: HS_OPEN_5, spread: 0.5 },
    note: 'ISL Letter A: Right index finger touches the tip of the extended left thumb.',
  },
  B: {
    rightHand: { x: 0.45, y: 0.45, scale: 1.08, wristAngle: 0.2, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0 },
    leftHand: { x: 0.55, y: 0.45, scale: 1.08, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0 },
    note: 'ISL Letter B: Both O-curved hands touch fingertip-to-fingertip forming a rounded B frame.',
  },
  C: {
    rightHand: { x: 0.42, y: 0.44, scale: 1.12, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_C_CUP, spread: 0.05 },
    leftHand: REST_LEFT_HAND,
    note: 'ISL Letter C: Right thumb and curved fingers form a clean C-arc in neutral space.',
  },
  D: {
    rightHand: { x: 0.45, y: 0.45, scale: 1.08, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_C_CUP, spread: 0.05 },
    leftHand: { x: 0.54, y: 0.46, scale: 1.06, wristAngle: 0.05, palmFacing: 'front', fingers: HS_POINT_1, spread: 0 },
    note: 'ISL Letter D: Right thumb and index curve to touch the top and base of the upright left index.',
  },
  E: {
    rightHand: { x: 0.46, y: 0.43, scale: 1.08, wristAngle: 0.45, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 },
    leftHand: { x: 0.55, y: 0.47, scale: 1.04, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_OPEN_5, spread: 0.45 },
    note: 'ISL Letter E: Right index finger touches the tip of the left index finger.',
  },
  F: {
    rightHand: { x: 0.47, y: 0.45, scale: 1.08, wristAngle: 1.15, palmFacing: 'down', fingers: HS_V_2, spread: 0.1 },
    leftHand: { x: 0.54, y: 0.49, scale: 1.04, wristAngle: -1.15, palmFacing: 'down', fingers: HS_V_2, spread: 0.1 },
    note: 'ISL Letter F: Right index and middle fingers rest horizontally across left index and middle fingers.',
  },
  G: {
    rightHand: { x: 0.50, y: 0.43, scale: 1.08, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true },
    leftHand: { x: 0.50, y: 0.52, scale: 1.04, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true },
    note: 'ISL Letter G: Closed right fist rests directly atop closed left fist.',
  },
  H: {
    rightHand: { x: 0.47, y: 0.46, scale: 1.08, wristAngle: 0.85, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 },
    leftHand: { x: 0.54, y: 0.50, scale: 1.04, wristAngle: -0.45, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 },
    note: 'ISL Letter H: Flat right palm sweeps smoothly forward across the open left palm.',
  },
  I: {
    rightHand: { x: 0.46, y: 0.44, scale: 1.08, wristAngle: 0.45, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 },
    leftHand: { x: 0.55, y: 0.47, scale: 1.04, wristAngle: 0.05, palmFacing: 'inward', fingers: HS_OPEN_5, spread: 0.5 },
    note: 'ISL Letter I: Right index finger touches the tip of the left middle finger.',
  },
  J: {
    rightHand: { x: 0.48, y: 0.47, scale: 1.08, wristAngle: 0.65, palmFacing: 'down', fingers: HS_POINT_1, spread: 0 },
    leftHand: { x: 0.55, y: 0.50, scale: 1.04, wristAngle: -0.35, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.25 },
    note: 'ISL Letter J: Right index traces from the left middle fingertip down onto the left palm.',
  },
  K: {
    rightHand: { x: 0.47, y: 0.45, scale: 1.08, wristAngle: 0.35, palmFacing: 'inward', fingers: HS_HOOK_X, spread: 0 },
    leftHand: { x: 0.54, y: 0.46, scale: 1.06, wristAngle: 0.05, palmFacing: 'front', fingers: HS_POINT_1, spread: 0 },
    note: 'ISL Letter K: Right bent index hooks cleanly onto the upright left index finger.',
  },
  L: {
    rightHand: { x: 0.48, y: 0.47, scale: 1.08, wristAngle: 0.85, palmFacing: 'down', fingers: HS_POINT_1, spread: 0 },
    leftHand: { x: 0.54, y: 0.50, scale: 1.04, wristAngle: -0.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.08 },
    note: 'ISL Letter L: Right index finger rests straight across the open left palm.',
  },
  M: {
    rightHand: { x: 0.48, y: 0.47, scale: 1.08, wristAngle: 0.85, palmFacing: 'down', fingers: HS_W_3, spread: 0.1 },
    leftHand: { x: 0.54, y: 0.50, scale: 1.04, wristAngle: -0.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.08 },
    note: 'ISL Letter M: Three extended right fingers rest squarely across the open left palm.',
  },
  N: {
    rightHand: { x: 0.48, y: 0.47, scale: 1.08, wristAngle: 0.85, palmFacing: 'down', fingers: HS_V_2, spread: 0.08 },
    leftHand: { x: 0.54, y: 0.50, scale: 1.04, wristAngle: -0.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.08 },
    note: 'ISL Letter N: Right index and middle fingers rest together on the open left palm.',
  },
  O: {
    rightHand: { x: 0.46, y: 0.44, scale: 1.08, wristAngle: 0.4, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 },
    leftHand: { x: 0.55, y: 0.47, scale: 1.04, wristAngle: -0.05, palmFacing: 'inward', fingers: HS_OPEN_5, spread: 0.5 },
    note: 'ISL Letter O: Right index finger touches the tip of the left ring finger.',
  },
  P: {
    rightHand: { x: 0.47, y: 0.43, scale: 1.08, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0 },
    leftHand: { x: 0.54, y: 0.47, scale: 1.06, wristAngle: 0.05, palmFacing: 'front', fingers: HS_POINT_1, spread: 0 },
    note: 'ISL Letter P: Right thumb and index form a small P-loop touching the top of the upright left index.',
  },
  Q: {
    rightHand: { x: 0.46, y: 0.47, scale: 1.08, wristAngle: 0.45, palmFacing: 'inward', fingers: HS_HOOK_X, spread: 0 },
    leftHand: { x: 0.54, y: 0.47, scale: 1.06, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0 },
    note: 'ISL Letter Q: Left hand forms an O-circle while the right index hooks at the base.',
  },
  R: {
    rightHand: { x: 0.48, y: 0.47, scale: 1.08, wristAngle: 0.75, palmFacing: 'down', fingers: HS_HOOK_X, spread: 0 },
    leftHand: { x: 0.54, y: 0.50, scale: 1.04, wristAngle: -0.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.08 },
    note: 'ISL Letter R: Right curved index finger rests across the open left palm.',
  },
  S: {
    rightHand: { x: 0.46, y: 0.46, scale: 1.08, wristAngle: 0.3, palmFacing: 'inward', fingers: HS_PINKY_I, spread: 0 },
    leftHand: { x: 0.54, y: 0.46, scale: 1.06, wristAngle: -0.3, palmFacing: 'inward', fingers: HS_PINKY_I, spread: 0 },
    note: 'ISL Letter S: Both pinky fingers interlock smoothly in front of the chest.',
  },
  T: {
    rightHand: { x: 0.46, y: 0.49, scale: 1.08, wristAngle: 0.65, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 },
    leftHand: { x: 0.55, y: 0.47, scale: 1.06, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 },
    note: 'ISL Letter T: Right index finger taps the bottom edge of the upright flat left hand.',
  },
  U: {
    rightHand: { x: 0.46, y: 0.45, scale: 1.08, wristAngle: 0.4, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 },
    leftHand: { x: 0.55, y: 0.47, scale: 1.04, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_OPEN_5, spread: 0.55 },
    note: 'ISL Letter U: Right index finger touches the tip of the left pinky finger.',
  },
  V: {
    rightHand: { x: 0.48, y: 0.47, scale: 1.08, wristAngle: 0.8, palmFacing: 'down', fingers: HS_V_2, spread: 0.45 },
    leftHand: { x: 0.54, y: 0.50, scale: 1.04, wristAngle: -0.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.08 },
    note: 'ISL Letter V: Spread right V-fingers rest cleanly on the open left palm.',
  },
  W: {
    rightHand: { x: 0.46, y: 0.46, scale: 1.08, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_OPEN_5, spread: 0.45 },
    leftHand: { x: 0.54, y: 0.46, scale: 1.06, wristAngle: -0.25, palmFacing: 'inward', fingers: HS_OPEN_5, spread: 0.45 },
    note: 'ISL Letter W: Fingers of both open hands interlock diagonally upward.',
  },
  X: {
    rightHand: { x: 0.48, y: 0.46, scale: 1.08, wristAngle: 0.55, palmFacing: 'front', fingers: HS_POINT_1, spread: 0 },
    leftHand: { x: 0.52, y: 0.46, scale: 1.06, wristAngle: -0.55, palmFacing: 'front', fingers: HS_POINT_1, spread: 0 },
    note: 'ISL Letter X: Both extended index fingers cross cleanly to form an X.',
  },
  Y: {
    rightHand: { x: 0.46, y: 0.47, scale: 1.08, wristAngle: 0.7, palmFacing: 'down', fingers: HS_POINT_1, spread: 0 },
    leftHand: { x: 0.55, y: 0.48, scale: 1.04, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_OPEN_5, spread: 0.55 },
    note: 'ISL Letter Y: Right index rests inside the crook between left thumb and index finger.',
  },
  Z: {
    rightHand: { x: 0.46, y: 0.46, scale: 1.08, wristAngle: 0.55, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 },
    leftHand: { x: 0.54, y: 0.47, scale: 1.06, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 },
    note: 'ISL Letter Z: Right flat palm meets the upright left palm at a diagonal angle.',
  },
};

export const ISL_DICTIONARY: Record<string, SignDefinition> = {
  ...ASL_DICTIONARY,
  NAMASTE: {
    id: 'NAMASTE',
    gloss: 'NAMASTE',
    label: 'Namaste / Hello',
    category: 'greeting',
    description: 'ISL Greeting: Both flat palms press warmly together at chest center with a gentle bow of the head.',
    durationMs: 950,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.44, y: 0.52, scale: 1.04, wristAngle: 0.15, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.56, y: 0.52, scale: 1.04, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.8, eyebrows: 0.15 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.48, y: 0.49, scale: 1.08, wristAngle: 0.08, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.52, y: 0.49, scale: 1.08, wristAngle: -0.08, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.9, headOffsetY: 0.02, eyebrows: 0.2 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.48, y: 0.51, scale: 1.06, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.52, y: 0.51, scale: 1.06, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.75 }),
      },
    ],
  },
  HELLO: {
    id: 'HELLO',
    gloss: 'HELLO',
    label: 'Hello / Namaste',
    category: 'greeting',
    description: 'ISL Hello: Both flat palms meet gently at chest center (Namaste) or wave warmly forward.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.45, y: 0.51, scale: 1.04, wristAngle: 0.12, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.51, scale: 1.04, wristAngle: -0.12, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.8, eyebrows: 0.2 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.48, y: 0.48, scale: 1.08, wristAngle: 0.06, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.52, y: 0.48, scale: 1.08, wristAngle: -0.06, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.88, headOffsetY: 0.015 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.48, y: 0.5, scale: 1.06, wristAngle: 0.08, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.52, y: 0.5, scale: 1.06, wristAngle: -0.08, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.75 }),
      },
    ],
  },
  INDIA: {
    id: 'INDIA',
    gloss: 'INDIA',
    label: 'India',
    category: 'daily',
    description: 'ISL India: Right index finger touches the center of the forehead and arcs gracefully outward.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.50, y: 0.21, scale: 1.04, wristAngle: 0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.55, eyebrows: 0.15 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.50, y: 0.20, scale: 1.08, wristAngle: 0.05, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.65 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.36, y: 0.27, scale: 1.12, wristAngle: -0.3, palmFacing: 'front', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.5 }),
      },
    ],
  },
  HOME: {
    id: 'HOME',
    gloss: 'HOME',
    label: 'Home / House',
    category: 'daily',
    description: 'ISL Home: Both flat hands meet diagonally overhead like a pitched house roof.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.42, y: 0.42, scale: 1.04, wristAngle: 0.4, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.58, y: 0.42, scale: 1.04, wristAngle: -0.4, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.35 }),
      },
      {
        t: 0.6,
        rightHand: makeHand({ x: 0.47, y: 0.34, scale: 1.08, wristAngle: 0.58, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.53, y: 0.34, scale: 1.08, wristAngle: -0.58, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.4 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.47, y: 0.35, scale: 1.06, wristAngle: 0.55, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.53, y: 0.35, scale: 1.06, wristAngle: -0.55, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.35 }),
      },
    ],
  },
  SCHOOL: {
    id: 'SCHOOL',
    gloss: 'SCHOOL',
    label: 'School',
    category: 'daily',
    description: 'ISL School: Both flat hands clap gently twice at chest level.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.43, y: 0.50, scale: 1.04, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.57, y: 0.50, scale: 1.04, wristAngle: -0.25, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.3 }),
      },
      {
        t: 0.35,
        rightHand: makeHand({ x: 0.48, y: 0.50, scale: 1.06, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.52, y: 0.50, scale: 1.06, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.35 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.43, y: 0.50, scale: 1.04, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.57, y: 0.50, scale: 1.04, wristAngle: -0.25, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.3 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.48, y: 0.50, scale: 1.06, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.52, y: 0.50, scale: 1.06, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.35 }),
      },
    ],
  },
  SORRY: {
    id: 'SORRY',
    gloss: 'SORRY',
    label: 'Sorry',
    category: 'courtesy',
    description: 'ISL Sorry: Open flat hand rubs circularly over heart/chest with an apologetic expression.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.48, y: 0.50, scale: 1.0, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.08 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.35, smile: 0, headTilt: 0.06 }),
      },
      {
        t: 0.45,
        rightHand: makeHand({ x: 0.53, y: 0.54, scale: 1.02, wristAngle: -0.35, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.08 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.45, smile: 0, headTilt: 0.08 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.47, y: 0.52, scale: 1.0, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.08 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.3, smile: 0.05, headTilt: 0.04 }),
      },
    ],
  },
  WATER: {
    id: 'WATER',
    gloss: 'WATER',
    label: 'Water',
    category: 'daily',
    description: 'ISL Water: Cupped C-hand tilts smoothly toward the mouth as if sipping water.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.42, y: 0.42, scale: 1.04, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_C_CUP, spread: 0.1 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.2 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.48, y: 0.34, scale: 1.08, wristAngle: -0.55, palmFacing: 'inward', fingers: HS_C_CUP, spread: 0.1 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ headTilt: -0.05, smile: 0.2 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.46, y: 0.37, scale: 1.04, wristAngle: -0.3, palmFacing: 'inward', fingers: HS_C_CUP, spread: 0.1 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.2 }),
      },
    ],
  },
};

// Populate two-handed A-Z ISL alphabet entries into ISL_DICTIONARY
Object.entries(ISL_ALPHABET_SPECS).forEach(([letter, spec]) => {
  ISL_DICTIONARY[letter] = {
    id: letter,
    gloss: letter,
    label: `ISL Letter ${letter}`,
    category: 'alphabet',
    description: spec.note,
    durationMs: 700,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand(spec.rightHand),
        leftHand: spec.leftHand.active === false ? REST_LEFT_HAND : makeHand(spec.leftHand, true),
        expression: makeExpr({ smile: 0.18 }),
      },
      {
        t: 0.6,
        rightHand: makeHand({ ...spec.rightHand, scale: (spec.rightHand.scale ?? 1.08) + 0.03 }),
        leftHand:
          spec.leftHand.active === false
            ? REST_LEFT_HAND
            : makeHand({ ...spec.leftHand, scale: (spec.leftHand.scale ?? 1.05) + 0.02 }, true),
        expression: makeExpr({ smile: 0.22 }),
      },
      {
        t: 1,
        rightHand: makeHand(spec.rightHand),
        leftHand: spec.leftHand.active === false ? REST_LEFT_HAND : makeHand(spec.leftHand, true),
        expression: makeExpr({ smile: 0.18 }),
      },
    ],
  };
});

const ISL_ALIAS_MAP: Record<string, string> = {
  HI: 'NAMASTE',
  NAMASKAR: 'NAMASTE',
  BYE: 'GOODBYE',
  THANKS: 'THANK-YOU',
  THANK: 'THANK-YOU',
  THANKYOU: 'THANK-YOU',
  I: 'ME',
  MY: 'ME',
  YOUR: 'YOU',
  US: 'WE',
  OUR: 'WE',
  TALK: 'SPEAK',
  SAY: 'SPEAK',
  LISTEN: 'HEAR',
  AGAIN: 'REPEAT',
  GREAT: 'GOOD',
  WELL: 'FINE',
  OK: 'FINE',
  OKAY: 'FINE',
  NOW: 'TODAY',
  EAT: 'FOOD',
  DRINK: 'WATER',
  HOUSE: 'HOME',
  STUDY: 'SCHOOL',
  RIGHT: 'RIGHT-CORRECT',
  CORRECT: 'RIGHT-CORRECT',
  LIGHT: 'LIGHT-BRIGHT',
  COLD: 'COLD-TEMP',
  BREAK: 'BREAK-SNAP',
  PLAY: 'PLAY-GAME',
  MEAN: 'MEAN-DEFINITION',
  WATCH: 'WATCH-LOOK',
  RUN: 'RUN-JOG',
  FLY: 'FLY-PLANE',
  JOB: 'WORK',
  LOOK: 'SEE',
  EVENING: 'NIGHT',
  CALL: 'PHONE',
  READ: 'BOOK',
  SIGNATURE: 'SIGN-SIGNATURE',
  OCCASION: 'TIME-OCCASION',
  PENALTY: 'FINE-PENALTY',
};

export function resolveIslSignKeyframes(
  poseKey: string,
  gloss: string,
  isFingerspelled: boolean,
  hint?: { handshapeHint?: string; locationHint?: string; motionHint?: string; twoHanded?: boolean }
): { keyframes: AvatarKeyframe[]; description: string } {
  const cleanKey = poseKey.toUpperCase().trim();
  const cleanGloss = gloss.toUpperCase().trim().replace(/[^A-Z-]/g, '');

  const direct =
    ISL_DICTIONARY[cleanKey] ||
    ISL_DICTIONARY[ISL_ALIAS_MAP[cleanKey]] ||
    ISL_DICTIONARY[cleanGloss] ||
    ISL_DICTIONARY[ISL_ALIAS_MAP[cleanGloss]];
  if (direct && !isFingerspelled) {
    return { keyframes: direct.keyframes, description: direct.description };
  }

  // Two-handed ISL fingerspelling sequence for letters A-Z
  const letters = cleanGloss.replace(/[^A-Z]/g, '').split('').filter((ch) => ISL_ALPHABET_SPECS[ch]);
  if (letters.length > 0 && isFingerspelled) {
    const keyframes: AvatarKeyframe[] = [];
    const total = letters.length;
    letters.forEach((ch, idx) => {
      const spec = ISL_ALPHABET_SPECS[ch];
      const t = total === 1 ? 0 : idx / (total - 1);
      keyframes.push({
        t,
        rightHand: makeHand(spec.rightHand),
        leftHand: spec.leftHand.active === false ? REST_LEFT_HAND : makeHand(spec.leftHand, true),
        expression: makeExpr({ smile: 0.18 }),
      });
    });
    if (keyframes.length === 1) {
      keyframes.push({ ...keyframes[0], t: 1 });
    }
    return {
      keyframes,
      description: `ISL Two-Handed Fingerspelling ${letters.join('-')}`,
    };
  }

  // Dynamic trajectory synthesis for open-vocabulary ISL signs
  if (hint?.handshapeHint || hint?.locationHint || hint?.motionHint) {
    const locY =
      hint.locationHint === 'forehead'
        ? 0.22
        : hint.locationHint === 'chin'
        ? 0.36
        : hint.locationHint === 'chest'
        ? 0.52
        : 0.48;
    const locX = hint.locationHint === 'forehead' || hint.locationHint === 'chin' ? 0.45 : 0.41;

    const fingers =
      hint.handshapeHint === 'point'
        ? HS_POINT_1
        : hint.handshapeHint === 'fist'
        ? HS_FIST_S
        : hint.handshapeHint === 'open'
        ? HS_OPEN_5
        : hint.handshapeHint === 'c-cup'
        ? HS_C_CUP
        : HS_FLAT_B;

    const motionLower = (hint.motionHint || '').toLowerCase();
    const isCircle = motionLower.includes('circle') || motionLower.includes('rub');
    const isOutward = motionLower.includes('forward') || motionLower.includes('out');
    const midX = isCircle ? locX + 0.05 : isOutward ? locX - 0.05 : locX;
    const midY = isCircle ? locY + 0.05 : isOutward ? locY + 0.02 : locY - 0.03;

    return {
      keyframes: [
        {
          t: 0,
          rightHand: makeHand({ x: locX, y: locY, scale: 1.04, wristAngle: -0.15, palmFacing: 'front', fingers, spread: 0.2 }),
          leftHand: hint.twoHanded
            ? makeHand({ x: 1 - locX, y: locY, scale: 1.04, wristAngle: 0.15, palmFacing: 'front', fingers, spread: 0.2 }, true)
            : REST_LEFT_HAND,
          expression: makeExpr({ smile: 0.2 }),
        },
        {
          t: 0.55,
          rightHand: makeHand({ x: midX, y: midY, scale: 1.1, wristAngle: 0.12, palmFacing: 'front', fingers, spread: 0.25 }),
          leftHand: hint.twoHanded
            ? makeHand({ x: 1 - midX, y: midY, scale: 1.1, wristAngle: -0.12, palmFacing: 'front', fingers, spread: 0.25 }, true)
            : REST_LEFT_HAND,
          expression: makeExpr({ smile: 0.25 }),
        },
        {
          t: 1,
          rightHand: makeHand({ x: locX, y: locY, scale: 1.06, wristAngle: -0.12, palmFacing: 'front', fingers, spread: 0.2 }),
          leftHand: hint.twoHanded
            ? makeHand({ x: 1 - locX, y: locY, scale: 1.06, wristAngle: 0.12, palmFacing: 'front', fingers, spread: 0.2 }, true)
            : REST_LEFT_HAND,
          expression: makeExpr({ smile: 0.2 }),
        },
      ],
      description: hint.motionHint || `Signing ISL ${gloss}`,
    };
  }

  if (letters.length > 0 && letters.length <= 12) {
    const keyframes: AvatarKeyframe[] = letters.map((ch, idx) => {
      const spec = ISL_ALPHABET_SPECS[ch];
      return {
        t: letters.length === 1 ? 0 : idx / (letters.length - 1),
        rightHand: makeHand(spec.rightHand),
        leftHand: spec.leftHand.active === false ? REST_LEFT_HAND : makeHand(spec.leftHand, true),
        expression: makeExpr({ smile: 0.18 }),
      };
    });
    if (keyframes.length === 1) keyframes.push({ ...keyframes[0], t: 1 });
    return { keyframes, description: `ISL Two-Handed Fingerspelling ${letters.join('-')}` };
  }

  return {
    keyframes: [
      { t: 0, rightHand: makeHand({ x: 0.45, y: 0.5, palmFacing: 'inward', fingers: HS_FLAT_B }), leftHand: makeHand({ x: 0.55, y: 0.5, palmFacing: 'inward', fingers: HS_FLAT_B }, true), expression: NEUTRAL_EXPRESSION },
      { t: 1, rightHand: makeHand({ x: 0.45, y: 0.5, palmFacing: 'inward', fingers: HS_FLAT_B }), leftHand: makeHand({ x: 0.55, y: 0.5, palmFacing: 'inward', fingers: HS_FLAT_B }, true), expression: NEUTRAL_EXPRESSION },
    ],
    description: `Signing ISL ${gloss}`,
  };
}

export const KNOWN_ISL_POSE_KEYS = Object.keys(ISL_DICTIONARY).filter((k) => k.length > 1);
