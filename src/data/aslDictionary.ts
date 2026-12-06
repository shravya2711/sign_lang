import type { AvatarKeyframe, ExpressionPose, HandPose, SignDefinition } from '../types/sign.ts';

export const NEUTRAL_EXPRESSION: ExpressionPose = {
  eyebrows: 0,
  smile: 0.15,
  mouthOpen: 0,
  headTilt: 0,
  headOffsetX: 0,
  headOffsetY: 0,
};

export const REST_RIGHT_HAND: HandPose = {
  x: 0.33,
  y: 0.78,
  scale: 0.96,
  wristAngle: -0.15,
  palmFacing: 'inward',
  fingers: [0.35, 0.45, 0.5, 0.55, 0.6],
  spread: 0.15,
  active: false,
};

export const REST_LEFT_HAND: HandPose = {
  x: 0.67,
  y: 0.78,
  scale: 0.96,
  wristAngle: 0.15,
  palmFacing: 'inward',
  fingers: [0.35, 0.45, 0.5, 0.55, 0.6],
  spread: 0.15,
  active: false,
};

// Reusable handshapes [thumb, index, middle, ring, pinky]
const HS_FLAT_B: [number, number, number, number, number] = [0.65, 0, 0, 0, 0];
const HS_OPEN_5: [number, number, number, number, number] = [0, 0, 0, 0, 0];
const HS_FIST_S: [number, number, number, number, number] = [0.85, 1, 1, 1, 1];
const HS_FIST_A: [number, number, number, number, number] = [0.15, 1, 1, 1, 1];
const HS_POINT_1: [number, number, number, number, number] = [0.8, 0, 1, 1, 1];
const HS_V_2: [number, number, number, number, number] = [0.8, 0, 0, 1, 1];
const HS_ILY: [number, number, number, number, number] = [0, 0, 1, 1, 0];
const HS_C_CUP: [number, number, number, number, number] = [0.35, 0.45, 0.48, 0.5, 0.52];
const HS_O_PINCH: [number, number, number, number, number] = [0.55, 0.68, 0.7, 0.72, 0.75];
const HS_Y_SHAKA: [number, number, number, number, number] = [0, 1, 1, 1, 0];
const HS_L_SHAPE: [number, number, number, number, number] = [0, 0, 1, 1, 1];
const HS_W_3: [number, number, number, number, number] = [0.8, 0, 0, 0, 1];
const HS_F_OK: [number, number, number, number, number] = [0.6, 0.75, 0, 0, 0];
const HS_H_2: [number, number, number, number, number] = [0.75, 0, 0, 1, 1];
const HS_BENT_5: [number, number, number, number, number] = [0.35, 0.42, 0.42, 0.42, 0.42];
const HS_PINCH_NO: [number, number, number, number, number] = [0.4, 0.35, 0.35, 0.95, 0.95];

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

export const ASL_DICTIONARY: Record<string, SignDefinition> = {
  HELLO: {
    id: 'HELLO',
    gloss: 'HELLO',
    label: 'Hello',
    category: 'greeting',
    description: 'Flat B-hand touches right temple and arcs outward in a crisp salute.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.41, y: 0.25, scale: 1.0, wristAngle: -0.25, palmFacing: 'front', fingers: HS_FLAT_B, spread: 0.1 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.75, eyebrows: 0.25 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.24, y: 0.22, scale: 1.12, wristAngle: -0.45, palmFacing: 'front', fingers: HS_OPEN_5, spread: 0.2 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.85, eyebrows: 0.3, headTilt: -0.05 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.26, y: 0.26, scale: 1.08, wristAngle: -0.35, palmFacing: 'front', fingers: HS_FLAT_B, spread: 0.15 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.7, eyebrows: 0.15 }),
      },
    ],
  },
  GOODBYE: {
    id: 'GOODBYE',
    gloss: 'GOODBYE',
    label: 'Goodbye',
    category: 'greeting',
    description: 'Open 5-hand held high waves side to side with fingers closing gently.',
    durationMs: 950,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.27, y: 0.32, scale: 1.05, wristAngle: -0.2, palmFacing: 'front', fingers: HS_OPEN_5, spread: 0.55 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.65 }),
      },
      {
        t: 0.35,
        rightHand: makeHand({ x: 0.23, y: 0.32, scale: 1.05, wristAngle: -0.38, palmFacing: 'front', fingers: HS_BENT_5, spread: 0.25 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.7 }),
      },
      {
        t: 0.7,
        rightHand: makeHand({ x: 0.30, y: 0.32, scale: 1.05, wristAngle: 0.1, palmFacing: 'front', fingers: HS_OPEN_5, spread: 0.55 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.7 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.26, y: 0.33, scale: 1.05, wristAngle: -0.2, palmFacing: 'front', fingers: HS_BENT_5, spread: 0.25 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.6 }),
      },
    ],
  },
  'THANK-YOU': {
    id: 'THANK-YOU',
    gloss: 'THANK-YOU',
    label: 'Thank You',
    category: 'courtesy',
    description: 'Flat B-hand starts with fingertips at the chin and extends forward toward the viewer.',
    durationMs: 950,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.48, y: 0.36, scale: 0.98, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.7, headOffsetY: -0.01 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.45, y: 0.47, scale: 1.24, wristAngle: -0.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.08 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.85, headOffsetY: 0.02 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.44, y: 0.50, scale: 1.20, wristAngle: -0.3, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.08 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.65 }),
      },
    ],
  },
  PLEASE: {
    id: 'PLEASE',
    gloss: 'PLEASE',
    label: 'Please',
    category: 'courtesy',
    description: 'Open flat palm rubs in a smooth clockwise circle over the center of the chest.',
    durationMs: 1000,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.49, y: 0.52, scale: 0.98, wristAngle: -0.5, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.08 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.55, eyebrows: 0.15 }),
      },
      {
        t: 0.33,
        rightHand: makeHand({ x: 0.54, y: 0.56, scale: 0.98, wristAngle: -0.45, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.08 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.6, eyebrows: 0.15 }),
      },
      {
        t: 0.66,
        rightHand: makeHand({ x: 0.46, y: 0.59, scale: 0.98, wristAngle: -0.55, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.08 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.6, eyebrows: 0.15 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.49, y: 0.52, scale: 0.98, wristAngle: -0.5, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.08 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.55 }),
      },
    ],
  },
  SORRY: {
    id: 'SORRY',
    gloss: 'SORRY',
    label: 'Sorry',
    category: 'courtesy',
    description: 'Closed A-fist makes a gentle circular motion over the heart.',
    durationMs: 1000,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.49, y: 0.53, scale: 0.98, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_FIST_A, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0, eyebrows: -0.45, headTilt: 0.06 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.53, y: 0.58, scale: 0.98, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_FIST_A, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0, eyebrows: -0.55, headTilt: 0.08 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.48, y: 0.54, scale: 0.98, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_FIST_A, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0, eyebrows: -0.4, headTilt: 0.04 }),
      },
    ],
  },
  YES: {
    id: 'YES',
    gloss: 'YES',
    label: 'Yes',
    category: 'courtesy',
    description: 'Closed S-fist nods up and down at the wrist like an affirmative head nod.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.36, y: 0.44, scale: 1.05, wristAngle: -0.1, palmFacing: 'front', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.4, headOffsetY: -0.015 }),
      },
      {
        t: 0.35,
        rightHand: makeHand({ x: 0.36, y: 0.50, scale: 1.12, wristAngle: 0.35, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.45, headOffsetY: 0.02 }),
      },
      {
        t: 0.68,
        rightHand: makeHand({ x: 0.36, y: 0.44, scale: 1.05, wristAngle: -0.1, palmFacing: 'front', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.45, headOffsetY: -0.01 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.36, y: 0.49, scale: 1.12, wristAngle: 0.32, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.45, headOffsetY: 0.02 }),
      },
    ],
  },
  NO: {
    id: 'NO',
    gloss: 'NO',
    label: 'No',
    category: 'courtesy',
    description: 'Index and middle fingers snap shut onto the thumb while shaking head slightly.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.36, y: 0.43, scale: 1.08, wristAngle: -0.2, palmFacing: 'front', fingers: HS_PINCH_NO, spread: 0.3 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0, eyebrows: -0.35, headOffsetX: -0.02 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.36, y: 0.43, scale: 1.10, wristAngle: -0.2, palmFacing: 'front', fingers: [0.65, 0.72, 0.72, 0.95, 0.95], spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0, eyebrows: -0.4, headOffsetX: 0.02 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.36, y: 0.43, scale: 1.10, wristAngle: -0.2, palmFacing: 'front', fingers: [0.65, 0.72, 0.72, 0.95, 0.95], spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0, eyebrows: -0.25, headOffsetX: 0 }),
      },
    ],
  },
  HELP: {
    id: 'HELP',
    gloss: 'HELP',
    label: 'Help',
    category: 'action',
    description: 'Thumbs-up A-hand rests on the flat open palm of the non-dominant hand and lifts upward.',
    durationMs: 950,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.47, y: 0.56, scale: 1.05, wristAngle: 0, palmFacing: 'inward', fingers: HS_FIST_A, spread: 0 }),
        leftHand: makeHand({ x: 0.53, y: 0.62, scale: 1.05, wristAngle: 1.45, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: 0.25, smile: 0.2 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.47, y: 0.45, scale: 1.10, wristAngle: 0, palmFacing: 'inward', fingers: HS_FIST_A, spread: 0 }),
        leftHand: makeHand({ x: 0.53, y: 0.51, scale: 1.10, wristAngle: 1.45, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: 0.35, smile: 0.25, headOffsetY: -0.015 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.47, y: 0.46, scale: 1.08, wristAngle: 0, palmFacing: 'inward', fingers: HS_FIST_A, spread: 0 }),
        leftHand: makeHand({ x: 0.53, y: 0.52, scale: 1.08, wristAngle: 1.45, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: 0.2 }),
      },
    ],
  },
  YOU: {
    id: 'YOU',
    gloss: 'YOU',
    label: 'You',
    category: 'pronoun',
    description: 'Index finger points directly forward toward the listener.',
    durationMs: 650,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.44, y: 0.53, scale: 1.05, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.25 }),
      },
      {
        t: 0.6,
        rightHand: makeHand({ x: 0.45, y: 0.51, scale: 1.26, wristAngle: 0, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.3 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.45, y: 0.52, scale: 1.22, wristAngle: 0, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.25 }),
      },
    ],
  },
  ME: {
    id: 'ME',
    gloss: 'ME',
    label: 'Me / I',
    category: 'pronoun',
    description: 'Index finger points inward to the center of the signer’s chest.',
    durationMs: 650,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.43, y: 0.55, scale: 1.0, wristAngle: -0.8, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.2 }),
      },
      {
        t: 0.6,
        rightHand: makeHand({ x: 0.49, y: 0.53, scale: 0.96, wristAngle: -1.1, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.25 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.48, y: 0.54, scale: 0.96, wristAngle: -1.0, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.2 }),
      },
    ],
  },
  WE: {
    id: 'WE',
    gloss: 'WE',
    label: 'We / Us',
    category: 'pronoun',
    description: 'Index finger taps right chest then arcs across to left chest.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.43, y: 0.53, scale: 0.98, wristAngle: -0.9, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.35 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.48, y: 0.56, scale: 1.12, wristAngle: -0.5, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.4 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.57, y: 0.53, scale: 0.98, wristAngle: -0.3, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.35 }),
      },
    ],
  },
  HOW: {
    id: 'HOW',
    gloss: 'HOW',
    label: 'How',
    category: 'question',
    description: 'Curved knuckles touch together in front of chest and roll outward palms-up.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.46, y: 0.56, scale: 1.05, wristAngle: 0.6, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.1 }),
        leftHand: makeHand({ x: 0.54, y: 0.56, scale: 1.05, wristAngle: -0.6, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.1 }, true),
        expression: makeExpr({ eyebrows: -0.5, headTilt: 0.05 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.42, y: 0.55, scale: 1.15, wristAngle: -0.3, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.2 }),
        leftHand: makeHand({ x: 0.58, y: 0.55, scale: 1.15, wristAngle: 0.3, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.2 }, true),
        expression: makeExpr({ eyebrows: -0.6, headTilt: 0.07 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.42, y: 0.56, scale: 1.12, wristAngle: -0.25, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.2 }),
        leftHand: makeHand({ x: 0.58, y: 0.56, scale: 1.12, wristAngle: 0.25, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.2 }, true),
        expression: makeExpr({ eyebrows: -0.45 }),
      },
    ],
  },
  WHAT: {
    id: 'WHAT',
    gloss: 'WHAT',
    label: 'What',
    category: 'question',
    description: 'Both open 5-hands held palms-up shake slightly side to side with furrowed brows.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.35, y: 0.54, scale: 1.06, wristAngle: -0.35, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.45 }),
        leftHand: makeHand({ x: 0.65, y: 0.54, scale: 1.06, wristAngle: 0.35, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.45 }, true),
        expression: makeExpr({ eyebrows: -0.6, headTilt: -0.06, smile: 0 }),
      },
      {
        t: 0.45,
        rightHand: makeHand({ x: 0.32, y: 0.53, scale: 1.08, wristAngle: -0.45, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.5 }),
        leftHand: makeHand({ x: 0.68, y: 0.53, scale: 1.08, wristAngle: 0.45, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.5 }, true),
        expression: makeExpr({ eyebrows: -0.65, headTilt: 0.06, smile: 0 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.36, y: 0.54, scale: 1.06, wristAngle: -0.3, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.45 }),
        leftHand: makeHand({ x: 0.64, y: 0.54, scale: 1.06, wristAngle: 0.3, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.45 }, true),
        expression: makeExpr({ eyebrows: -0.5, smile: 0 }),
      },
    ],
  },
  WHERE: {
    id: 'WHERE',
    gloss: 'WHERE',
    label: 'Where',
    category: 'question',
    description: 'Upright index finger waves back and forth with a WH-question brow furrow.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.34, y: 0.44, scale: 1.06, wristAngle: -0.2, palmFacing: 'front', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.55, smile: 0 }),
      },
      {
        t: 0.4,
        rightHand: makeHand({ x: 0.37, y: 0.44, scale: 1.06, wristAngle: 0.25, palmFacing: 'front', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.65, smile: 0 }),
      },
      {
        t: 0.75,
        rightHand: makeHand({ x: 0.32, y: 0.44, scale: 1.06, wristAngle: -0.25, palmFacing: 'front', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.55, smile: 0 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.35, y: 0.44, scale: 1.06, wristAngle: 0.15, palmFacing: 'front', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.45, smile: 0 }),
      },
    ],
  },
  WHO: {
    id: 'WHO',
    gloss: 'WHO',
    label: 'Who',
    category: 'question',
    description: 'Index finger traces a small circle right in front of the mouth.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.48, y: 0.35, scale: 1.05, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.55, mouthOpen: 0.3, smile: 0 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.52, y: 0.33, scale: 1.05, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.6, mouthOpen: 0.35, smile: 0 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.48, y: 0.36, scale: 1.05, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.5, mouthOpen: 0.25, smile: 0 }),
      },
    ],
  },
  WHEN: {
    id: 'WHEN',
    gloss: 'WHEN',
    label: 'When',
    category: 'question',
    description: 'Right index finger circles around the stationary left index finger and taps its tip.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.45, y: 0.47, scale: 1.06, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.52, y: 0.52, scale: 1.06, wristAngle: 0.1, palmFacing: 'front', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ eyebrows: -0.55, smile: 0 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.56, y: 0.46, scale: 1.12, wristAngle: 0.2, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.52, y: 0.52, scale: 1.06, wristAngle: 0.1, palmFacing: 'front', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ eyebrows: -0.6, smile: 0 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.51, y: 0.50, scale: 1.08, wristAngle: 0, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.52, y: 0.52, scale: 1.06, wristAngle: 0.1, palmFacing: 'front', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ eyebrows: -0.5, smile: 0 }),
      },
    ],
  },
  WHY: {
    id: 'WHY',
    gloss: 'WHY',
    label: 'Why',
    category: 'question',
    description: 'Fingertips touch forehead and pull outward into a Y-handshape.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.46, y: 0.22, scale: 1.0, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_OPEN_5, spread: 0.2 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.55, smile: 0 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.36, y: 0.27, scale: 1.14, wristAngle: -0.3, palmFacing: 'inward', fingers: HS_Y_SHAKA, spread: 0.5 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.65, headTilt: 0.05, smile: 0 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.35, y: 0.28, scale: 1.12, wristAngle: -0.3, palmFacing: 'inward', fingers: HS_Y_SHAKA, spread: 0.5 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.5, smile: 0 }),
      },
    ],
  },
  GOOD: {
    id: 'GOOD',
    gloss: 'GOOD',
    label: 'Good',
    category: 'emotion',
    description: 'Flat hand moves from chin down to rest palm-up on the opposite open hand.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.48, y: 0.36, scale: 1.0, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.58, scale: 1.04, wristAngle: 1.4, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.7 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.52, y: 0.55, scale: 1.12, wristAngle: -0.9, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.58, scale: 1.06, wristAngle: 1.4, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.8, headOffsetY: 0.015 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.52, y: 0.55, scale: 1.10, wristAngle: -0.9, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.58, scale: 1.06, wristAngle: 1.4, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.7 }),
      },
    ],
  },
  BAD: {
    id: 'BAD',
    gloss: 'BAD',
    label: 'Bad',
    category: 'emotion',
    description: 'Flat hand touches chin then flips downward decisively.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.48, y: 0.36, scale: 1.0, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0, eyebrows: -0.45 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.44, y: 0.53, scale: 1.15, wristAngle: 0.6, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0, eyebrows: -0.55, headOffsetX: 0.015 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.44, y: 0.54, scale: 1.12, wristAngle: 0.6, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0, eyebrows: -0.4 }),
      },
    ],
  },
  HAPPY: {
    id: 'HAPPY',
    gloss: 'HAPPY',
    label: 'Happy',
    category: 'emotion',
    description: 'Both flat palms brush upward repeatedly over the chest with a bright smile.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.45, y: 0.58, scale: 1.02, wristAngle: -0.7, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.1 }),
        leftHand: makeHand({ x: 0.55, y: 0.58, scale: 1.02, wristAngle: 0.7, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.1 }, true),
        expression: makeExpr({ smile: 0.85, eyebrows: 0.25 }),
      },
      {
        t: 0.45,
        rightHand: makeHand({ x: 0.44, y: 0.48, scale: 1.08, wristAngle: -0.45, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.1 }),
        leftHand: makeHand({ x: 0.56, y: 0.48, scale: 1.08, wristAngle: 0.45, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.1 }, true),
        expression: makeExpr({ smile: 0.95, eyebrows: 0.35 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.45, y: 0.50, scale: 1.06, wristAngle: -0.5, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.1 }),
        leftHand: makeHand({ x: 0.55, y: 0.50, scale: 1.06, wristAngle: 0.5, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.1 }, true),
        expression: makeExpr({ smile: 0.85 }),
      },
    ],
  },
  LOVE: {
    id: 'LOVE',
    gloss: 'LOVE',
    label: 'Love',
    category: 'emotion',
    description: 'Both fists cross over the heart in a warm embrace, or ILY handshape.',
    durationMs: 950,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.42, y: 0.56, scale: 1.0, wristAngle: 0.4, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.58, y: 0.56, scale: 1.0, wristAngle: -0.4, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr({ smile: 0.75 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.53, y: 0.51, scale: 1.02, wristAngle: 0.65, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.47, y: 0.53, scale: 0.98, wristAngle: -0.65, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr({ smile: 0.9, headTilt: -0.06 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.52, y: 0.52, scale: 1.02, wristAngle: 0.6, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.48, y: 0.53, scale: 0.98, wristAngle: -0.6, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr({ smile: 0.85 }),
      },
    ],
  },
  'I-LOVE-YOU': {
    id: 'I-LOVE-YOU',
    gloss: 'I-LOVE-YOU',
    label: 'I Love You',
    category: 'emotion',
    description: 'Classic ASL ILY handshape (thumb, index, and pinky extended) held forward.',
    durationMs: 950,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.36, y: 0.48, scale: 1.05, wristAngle: -0.1, palmFacing: 'front', fingers: HS_ILY, spread: 0.55 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.85 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.35, y: 0.43, scale: 1.18, wristAngle: -0.15, palmFacing: 'front', fingers: HS_ILY, spread: 0.65 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.95, headTilt: -0.05 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.35, y: 0.44, scale: 1.15, wristAngle: -0.12, palmFacing: 'front', fingers: HS_ILY, spread: 0.6 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.85 }),
      },
    ],
  },
  NAME: {
    id: 'NAME',
    gloss: 'NAME',
    label: 'Name',
    category: 'daily',
    description: 'Right H-hand (index & middle extended) taps gently on top of left H-hand twice.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.47, y: 0.49, scale: 1.08, wristAngle: 0.9, palmFacing: 'inward', fingers: HS_H_2, spread: 0.05 }),
        leftHand: makeHand({ x: 0.53, y: 0.54, scale: 1.06, wristAngle: -0.9, palmFacing: 'inward', fingers: HS_H_2, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.25 }),
      },
      {
        t: 0.45,
        rightHand: makeHand({ x: 0.50, y: 0.52, scale: 1.08, wristAngle: 1.05, palmFacing: 'inward', fingers: HS_H_2, spread: 0.05 }),
        leftHand: makeHand({ x: 0.53, y: 0.54, scale: 1.06, wristAngle: -0.9, palmFacing: 'inward', fingers: HS_H_2, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.25 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.49, y: 0.51, scale: 1.08, wristAngle: 1.0, palmFacing: 'inward', fingers: HS_H_2, spread: 0.05 }),
        leftHand: makeHand({ x: 0.53, y: 0.54, scale: 1.06, wristAngle: -0.9, palmFacing: 'inward', fingers: HS_H_2, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.25 }),
      },
    ],
  },
  UNDERSTAND: {
    id: 'UNDERSTAND',
    gloss: 'UNDERSTAND',
    label: 'Understand',
    category: 'action',
    description: 'Closed fist near forehead flicks the index finger straight up like a lightbulb.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.42, y: 0.23, scale: 1.02, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.15 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.41, y: 0.21, scale: 1.06, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.45, smile: 0.5, headOffsetY: 0.01 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.41, y: 0.21, scale: 1.05, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.3, smile: 0.45 }),
      },
    ],
  },
  LEARN: {
    id: 'LEARN',
    gloss: 'LEARN',
    label: 'Learn',
    category: 'action',
    description: 'Right hand lifts knowledge from open left palm into the forehead.',
    durationMs: 950,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.49, y: 0.53, scale: 1.06, wristAngle: 0.1, palmFacing: 'down', fingers: HS_OPEN_5, spread: 0.2 }),
        leftHand: makeHand({ x: 0.54, y: 0.58, scale: 1.06, wristAngle: 1.3, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: 0.2 }),
      },
      {
        t: 0.7,
        rightHand: makeHand({ x: 0.47, y: 0.23, scale: 1.02, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0.05 }),
        leftHand: makeHand({ x: 0.54, y: 0.58, scale: 1.04, wristAngle: 1.3, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: 0.3, smile: 0.35 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.47, y: 0.23, scale: 1.02, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.3 }),
      },
    ],
  },
  SIGN: {
    id: 'SIGN',
    gloss: 'SIGN',
    label: 'Sign / Sign Language',
    category: 'action',
    description: 'Both index fingers cycle alternately forward in small vertical circles.',
    durationMs: 950,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.44, y: 0.48, scale: 1.08, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.56, y: 0.54, scale: 1.04, wristAngle: 0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ smile: 0.35 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.44, y: 0.55, scale: 1.15, wristAngle: -0.25, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.56, y: 0.47, scale: 1.10, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ smile: 0.4 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.44, y: 0.48, scale: 1.08, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.56, y: 0.54, scale: 1.04, wristAngle: 0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ smile: 0.35 }),
      },
    ],
  },
  SPEAK: {
    id: 'SPEAK',
    gloss: 'SPEAK',
    label: 'Speak / Talk',
    category: 'action',
    description: 'Bent 4-hand fingers tap lightly forward from the chin.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.46, y: 0.35, scale: 1.02, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_W_3, spread: 0.25 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ mouthOpen: 0.35 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.45, y: 0.36, scale: 1.16, wristAngle: -0.25, palmFacing: 'inward', fingers: HS_W_3, spread: 0.25 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ mouthOpen: 0.2 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.46, y: 0.35, scale: 1.06, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_W_3, spread: 0.25 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ mouthOpen: 0.1 }),
      },
    ],
  },
  HEAR: {
    id: 'HEAR',
    gloss: 'HEAR',
    label: 'Hear / Listen',
    category: 'action',
    description: 'Cupped C-hand or index finger touches near the ear.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.39, y: 0.29, scale: 0.98, wristAngle: -0.15, palmFacing: 'front', fingers: HS_C_CUP, spread: 0.15 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ headTilt: -0.05 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.41, y: 0.28, scale: 0.98, wristAngle: -0.1, palmFacing: 'front', fingers: HS_C_CUP, spread: 0.15 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ headTilt: -0.08, eyebrows: 0.2 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.41, y: 0.28, scale: 0.98, wristAngle: -0.1, palmFacing: 'front', fingers: HS_C_CUP, spread: 0.15 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ headTilt: -0.04 }),
      },
    ],
  },
  WANT: {
    id: 'WANT',
    gloss: 'WANT',
    label: 'Want',
    category: 'action',
    description: 'Both open curved 5-hands pull inward toward the chest.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.38, y: 0.55, scale: 1.18, wristAngle: -0.2, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.4 }),
        leftHand: makeHand({ x: 0.62, y: 0.55, scale: 1.18, wristAngle: 0.2, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.4 }, true),
        expression: makeExpr({ eyebrows: 0.2 }),
      },
      {
        t: 0.7,
        rightHand: makeHand({ x: 0.43, y: 0.56, scale: 1.0, wristAngle: -0.3, palmFacing: 'up', fingers: HS_BENT_5, spread: 0.3 }),
        leftHand: makeHand({ x: 0.57, y: 0.56, scale: 1.0, wristAngle: 0.3, palmFacing: 'up', fingers: HS_BENT_5, spread: 0.3 }, true),
        expression: makeExpr({ eyebrows: 0.25, headOffsetY: 0.01 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.43, y: 0.56, scale: 1.0, wristAngle: -0.3, palmFacing: 'up', fingers: HS_BENT_5, spread: 0.3 }),
        leftHand: makeHand({ x: 0.57, y: 0.56, scale: 1.0, wristAngle: 0.3, palmFacing: 'up', fingers: HS_BENT_5, spread: 0.3 }, true),
        expression: makeExpr({ eyebrows: 0.15 }),
      },
    ],
  },
  NEED: {
    id: 'NEED',
    gloss: 'NEED',
    label: 'Need',
    category: 'action',
    description: 'Hooked X-index finger bends firmly downward in neutral space.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.39, y: 0.48, scale: 1.06, wristAngle: -0.1, palmFacing: 'front', fingers: [0.8, 0.55, 1, 1, 1], spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.25 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.39, y: 0.54, scale: 1.12, wristAngle: 0.45, palmFacing: 'down', fingers: [0.8, 0.65, 1, 1, 1], spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.3, headOffsetY: 0.015 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.39, y: 0.54, scale: 1.10, wristAngle: 0.4, palmFacing: 'down', fingers: [0.8, 0.65, 1, 1, 1], spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.2 }),
      },
    ],
  },
  REPEAT: {
    id: 'REPEAT',
    gloss: 'REPEAT',
    label: 'Repeat / Again',
    category: 'action',
    description: 'Bent right hand arcs over and lands on the open left palm.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.36, y: 0.46, scale: 1.05, wristAngle: -0.3, palmFacing: 'up', fingers: HS_BENT_5, spread: 0.1 }),
        leftHand: makeHand({ x: 0.55, y: 0.57, scale: 1.05, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: 0.3 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.52, y: 0.54, scale: 1.10, wristAngle: -1.1, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.1 }),
        leftHand: makeHand({ x: 0.55, y: 0.57, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: 0.35 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.52, y: 0.54, scale: 1.08, wristAngle: -1.1, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.1 }),
        leftHand: makeHand({ x: 0.55, y: 0.57, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: 0.2 }),
      },
    ],
  },
  SLOW: {
    id: 'SLOW',
    gloss: 'SLOW',
    label: 'Slow',
    category: 'action',
    description: 'Right flat hand glides smoothly up the back of the left forearm toward the wrist.',
    durationMs: 1100,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.58, y: 0.56, scale: 1.02, wristAngle: -0.7, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.53, y: 0.59, scale: 1.04, wristAngle: 1.25, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: 0.1 }),
      },
      {
        t: 0.85,
        rightHand: makeHand({ x: 0.48, y: 0.49, scale: 1.05, wristAngle: -0.7, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.53, y: 0.59, scale: 1.04, wristAngle: 1.25, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: 0.15 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.48, y: 0.49, scale: 1.05, wristAngle: -0.7, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.53, y: 0.59, scale: 1.04, wristAngle: 1.25, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr(),
      },
    ],
  },
  WAIT: {
    id: 'WAIT',
    gloss: 'WAIT',
    label: 'Wait',
    category: 'action',
    description: 'Both open 5-hands held palms-up wiggle fingers gently in place.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.37, y: 0.54, scale: 1.08, wristAngle: -0.25, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.5 }),
        leftHand: makeHand({ x: 0.63, y: 0.54, scale: 1.08, wristAngle: 0.25, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.5 }, true),
        expression: makeExpr({ eyebrows: 0.15 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.37, y: 0.53, scale: 1.10, wristAngle: -0.25, palmFacing: 'up', fingers: [0, 0.25, 0.1, 0.35, 0.15], spread: 0.45 }),
        leftHand: makeHand({ x: 0.63, y: 0.53, scale: 1.10, wristAngle: 0.25, palmFacing: 'up', fingers: [0, 0.15, 0.35, 0.1, 0.25], spread: 0.45 }, true),
        expression: makeExpr({ eyebrows: 0.15 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.37, y: 0.54, scale: 1.08, wristAngle: -0.25, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.5 }),
        leftHand: makeHand({ x: 0.63, y: 0.54, scale: 1.08, wristAngle: 0.25, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.5 }, true),
        expression: makeExpr(),
      },
    ],
  },
  STOP: {
    id: 'STOP',
    gloss: 'STOP',
    label: 'Stop',
    category: 'action',
    description: 'Edge of right flat hand chops firmly down onto the open left palm.',
    durationMs: 750,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.44, y: 0.42, scale: 1.06, wristAngle: -0.35, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.54, y: 0.57, scale: 1.06, wristAngle: 1.4, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: -0.2, smile: 0 }),
      },
      {
        t: 0.6,
        rightHand: makeHand({ x: 0.51, y: 0.53, scale: 1.10, wristAngle: -0.35, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.54, y: 0.57, scale: 1.06, wristAngle: 1.4, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: -0.3, smile: 0 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.51, y: 0.53, scale: 1.08, wristAngle: -0.35, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.54, y: 0.57, scale: 1.06, wristAngle: 1.4, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0 }),
      },
    ],
  },
  NICE: {
    id: 'NICE',
    gloss: 'NICE',
    label: 'Nice / Clean',
    category: 'courtesy',
    description: 'Right flat palm sweeps smoothly forward across the upturned left palm.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.53, y: 0.53, scale: 1.02, wristAngle: -1.1, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.52, y: 0.57, scale: 1.05, wristAngle: 1.4, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.65 }),
      },
      {
        t: 0.7,
        rightHand: makeHand({ x: 0.44, y: 0.53, scale: 1.18, wristAngle: -0.9, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.52, y: 0.57, scale: 1.05, wristAngle: 1.4, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.75 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.44, y: 0.53, scale: 1.15, wristAngle: -0.9, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.52, y: 0.57, scale: 1.05, wristAngle: 1.4, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.65 }),
      },
    ],
  },
  MEET: {
    id: 'MEET',
    gloss: 'MEET',
    label: 'Meet',
    category: 'action',
    description: 'Both upright index fingers move smoothly together to meet at the center.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.37, y: 0.50, scale: 1.08, wristAngle: 0, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.63, y: 0.50, scale: 1.08, wristAngle: 0, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ smile: 0.6 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.48, y: 0.50, scale: 1.12, wristAngle: 0, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.52, y: 0.50, scale: 1.12, wristAngle: 0, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ smile: 0.75 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.48, y: 0.50, scale: 1.10, wristAngle: 0, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.52, y: 0.50, scale: 1.10, wristAngle: 0, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ smile: 0.65 }),
      },
    ],
  },
  FRIEND: {
    id: 'FRIEND',
    gloss: 'FRIEND',
    label: 'Friend',
    category: 'daily',
    description: 'Hooked index fingers interlock first one way, then flip to interlock the other.',
    durationMs: 950,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.48, y: 0.51, scale: 1.08, wristAngle: -0.4, palmFacing: 'up', fingers: [0.8, 0.6, 1, 1, 1], spread: 0 }),
        leftHand: makeHand({ x: 0.52, y: 0.54, scale: 1.06, wristAngle: 0.4, palmFacing: 'down', fingers: [0.8, 0.6, 1, 1, 1], spread: 0 }, true),
        expression: makeExpr({ smile: 0.7 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.48, y: 0.54, scale: 1.06, wristAngle: 0.4, palmFacing: 'down', fingers: [0.8, 0.6, 1, 1, 1], spread: 0 }),
        leftHand: makeHand({ x: 0.52, y: 0.51, scale: 1.08, wristAngle: -0.4, palmFacing: 'up', fingers: [0.8, 0.6, 1, 1, 1], spread: 0 }, true),
        expression: makeExpr({ smile: 0.8 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.48, y: 0.54, scale: 1.06, wristAngle: 0.4, palmFacing: 'down', fingers: [0.8, 0.6, 1, 1, 1], spread: 0 }),
        leftHand: makeHand({ x: 0.52, y: 0.51, scale: 1.08, wristAngle: -0.4, palmFacing: 'up', fingers: [0.8, 0.6, 1, 1, 1], spread: 0 }, true),
        expression: makeExpr({ smile: 0.7 }),
      },
    ],
  },
  WATER: {
    id: 'WATER',
    gloss: 'WATER',
    label: 'Water',
    category: 'daily',
    description: 'W-handshape (three fingers up) taps the chin twice.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.44, y: 0.36, scale: 1.04, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_W_3, spread: 0.4 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr(),
      },
      {
        t: 0.45,
        rightHand: makeHand({ x: 0.48, y: 0.36, scale: 1.02, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_W_3, spread: 0.4 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr(),
      },
      {
        t: 0.75,
        rightHand: makeHand({ x: 0.45, y: 0.36, scale: 1.04, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_W_3, spread: 0.4 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr(),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.48, y: 0.36, scale: 1.02, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_W_3, spread: 0.4 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr(),
      },
    ],
  },
  FOOD: {
    id: 'FOOD',
    gloss: 'FOOD',
    label: 'Food / Eat',
    category: 'daily',
    description: 'Flat O-handshape taps gently toward the lips twice.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.45, y: 0.37, scale: 1.05, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ mouthOpen: 0.2 }),
      },
      {
        t: 0.45,
        rightHand: makeHand({ x: 0.48, y: 0.34, scale: 1.02, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ mouthOpen: 0.1 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.48, y: 0.34, scale: 1.02, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr(),
      },
    ],
  },
  HOME: {
    id: 'HOME',
    gloss: 'HOME',
    label: 'Home',
    category: 'daily',
    description: 'Flat O-hand touches the corner of the mouth and then moves to touch the upper cheek.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.47, y: 0.35, scale: 1.02, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.4 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.43, y: 0.30, scale: 1.0, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.5 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.43, y: 0.30, scale: 1.0, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.4 }),
      },
    ],
  },
  FINE: {
    id: 'FINE',
    gloss: 'FINE',
    label: 'Fine / Well',
    category: 'emotion',
    description: 'Open 5-hand thumb taps the center of the chest lightly.',
    durationMs: 750,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.44, y: 0.52, scale: 1.06, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_OPEN_5, spread: 0.5 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.6 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.49, y: 0.52, scale: 0.98, wristAngle: -0.05, palmFacing: 'inward', fingers: HS_OPEN_5, spread: 0.55 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.7, headOffsetY: -0.01 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.48, y: 0.52, scale: 1.0, wristAngle: -0.05, palmFacing: 'inward', fingers: HS_OPEN_5, spread: 0.5 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.6 }),
      },
    ],
  },
  MORNING: {
    id: 'MORNING',
    gloss: 'MORNING',
    label: 'Morning',
    category: 'daily',
    description: 'Right flat hand rises smoothly up from the crook of the left arm like the sunrise.',
    durationMs: 950,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.48, y: 0.59, scale: 1.05, wristAngle: 0.4, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.52, y: 0.61, scale: 1.04, wristAngle: 1.4, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.5 }),
      },
      {
        t: 0.75,
        rightHand: makeHand({ x: 0.48, y: 0.42, scale: 1.06, wristAngle: 0, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.52, y: 0.61, scale: 1.04, wristAngle: 1.4, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.65, eyebrows: 0.2 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.48, y: 0.42, scale: 1.06, wristAngle: 0, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.55 }),
      },
    ],
  },
  TODAY: {
    id: 'TODAY',
    gloss: 'TODAY',
    label: 'Today / Now',
    category: 'daily',
    description: 'Both Y-hands palms-up bounce down firmly in neutral space.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.40, y: 0.50, scale: 1.1, wristAngle: -0.2, palmFacing: 'up', fingers: HS_Y_SHAKA, spread: 0.4 }),
        leftHand: makeHand({ x: 0.60, y: 0.50, scale: 1.1, wristAngle: 0.2, palmFacing: 'up', fingers: HS_Y_SHAKA, spread: 0.4 }, true),
        expression: makeExpr({ eyebrows: 0.15 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.40, y: 0.56, scale: 1.12, wristAngle: -0.2, palmFacing: 'up', fingers: HS_Y_SHAKA, spread: 0.4 }),
        leftHand: makeHand({ x: 0.60, y: 0.56, scale: 1.12, wristAngle: 0.2, palmFacing: 'up', fingers: HS_Y_SHAKA, spread: 0.4 }, true),
        expression: makeExpr({ headOffsetY: 0.015 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.40, y: 0.56, scale: 1.1, wristAngle: -0.2, palmFacing: 'up', fingers: HS_Y_SHAKA, spread: 0.4 }),
        leftHand: makeHand({ x: 0.60, y: 0.56, scale: 1.1, wristAngle: 0.2, palmFacing: 'up', fingers: HS_Y_SHAKA, spread: 0.4 }, true),
        expression: makeExpr(),
      },
    ],
  },
  DEAF: {
    id: 'DEAF',
    gloss: 'DEAF',
    label: 'Deaf',
    category: 'daily',
    description: 'Index finger touches near the ear and arcs down to touch near the mouth.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.41, y: 0.27, scale: 1.0, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.3 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.45, y: 0.34, scale: 1.02, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.35 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.45, y: 0.34, scale: 1.02, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.3 }),
      },
    ],
  },
  TIME: {
    id: 'TIME',
    gloss: 'TIME',
    label: 'Time',
    category: 'daily',
    description: 'Right index finger taps the top of the left wrist like pointing to a watch.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.48, y: 0.50, scale: 1.06, wristAngle: 0.5, palmFacing: 'down', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.54, y: 0.57, scale: 1.06, wristAngle: 1.25, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr({ eyebrows: 0.15 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.52, y: 0.55, scale: 1.06, wristAngle: 0.6, palmFacing: 'down', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.54, y: 0.57, scale: 1.06, wristAngle: 1.25, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr({ eyebrows: 0.2 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.50, y: 0.52, scale: 1.06, wristAngle: 0.55, palmFacing: 'down', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.54, y: 0.57, scale: 1.06, wristAngle: 1.25, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr(),
      },
    ],
  },
  EMERGENCY: {
    id: 'EMERGENCY',
    gloss: 'EMERGENCY',
    label: 'Emergency',
    category: 'daily',
    description: 'E-handshape shakes firmly side-to-side with urgent facial expression.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.34, y: 0.44, scale: 1.12, wristAngle: -0.25, palmFacing: 'front', fingers: [0.8, 0.72, 0.72, 0.72, 0.72], spread: 0, thumbAcross: true }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.55, mouthOpen: 0.3, smile: 0 }),
      },
      {
        t: 0.45,
        rightHand: makeHand({ x: 0.39, y: 0.44, scale: 1.14, wristAngle: 0.25, palmFacing: 'front', fingers: [0.8, 0.72, 0.72, 0.72, 0.72], spread: 0, thumbAcross: true }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.65, mouthOpen: 0.35, smile: 0 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.35, y: 0.44, scale: 1.12, wristAngle: -0.15, palmFacing: 'front', fingers: [0.8, 0.72, 0.72, 0.72, 0.72], spread: 0, thumbAcross: true }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.5, smile: 0 }),
      },
    ],
  },
  THINK: {
    id: 'THINK',
    gloss: 'THINK',
    label: 'Think',
    category: 'action',
    description: 'Index finger taps lightly at the center-right temple.',
    durationMs: 750,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.39, y: 0.22, scale: 1.0, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.2, headTilt: -0.05 }),
      },
      {
        t: 0.6,
        rightHand: makeHand({ x: 0.43, y: 0.22, scale: 1.0, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.25, headTilt: -0.07 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.43, y: 0.22, scale: 1.0, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.15 }),
      },
    ],
  },
  KNOW: {
    id: 'KNOW',
    gloss: 'KNOW',
    label: 'Know',
    category: 'action',
    description: 'Curved flat fingertips tap the side of the forehead.',
    durationMs: 750,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.38, y: 0.22, scale: 1.0, wristAngle: -0.25, palmFacing: 'inward', fingers: HS_BENT_5, spread: 0.08 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.25 }),
      },
      {
        t: 0.6,
        rightHand: makeHand({ x: 0.42, y: 0.22, scale: 1.0, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_BENT_5, spread: 0.08 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.3, headOffsetY: 0.01 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.42, y: 0.22, scale: 1.0, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_BENT_5, spread: 0.08 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.25 }),
      },
    ],
  },
  WELCOME: {
    id: 'WELCOME',
    gloss: 'WELCOME',
    label: 'Welcome',
    category: 'greeting',
    description: 'Open flat palm sweeps smoothly inward toward the torso in a welcoming arc.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.31, y: 0.51, scale: 1.18, wristAngle: -0.3, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.1 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.8 }),
      },
      {
        t: 0.7,
        rightHand: makeHand({ x: 0.46, y: 0.56, scale: 0.98, wristAngle: -0.7, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.1 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.9, headOffsetY: 0.015 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.46, y: 0.56, scale: 0.98, wristAngle: -0.7, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.1 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.8 }),
      },
    ],
  },
  // Dual-Meaning ASL Signs (words with 2+ distinct ASL signs by meaning)
  'RIGHT-CORRECT': {
    id: 'RIGHT-CORRECT',
    gloss: 'RIGHT-CORRECT',
    label: 'Right (Correct / Accurate)',
    category: 'dual-meaning',
    dualMeaningPairId: 'RIGHT',
    senseNote: 'Meaning 1 of "Right": True, accurate, or correct answer.',
    description: 'Both index fingers point forward; right index strikes cleanly down onto the left index.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.43, y: 0.45, scale: 1.08, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.54, y: 0.55, scale: 1.06, wristAngle: 0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ smile: 0.4, headOffsetY: -0.01 }),
      },
      {
        t: 0.6,
        rightHand: makeHand({ x: 0.51, y: 0.53, scale: 1.10, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.54, y: 0.55, scale: 1.06, wristAngle: 0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ smile: 0.55, headOffsetY: 0.015 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.51, y: 0.53, scale: 1.08, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.54, y: 0.55, scale: 1.06, wristAngle: 0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ smile: 0.45 }),
      },
    ],
  },
  'RIGHT-DIRECTION': {
    id: 'RIGHT-DIRECTION',
    gloss: 'RIGHT-DIRECTION',
    label: 'Right (Turn / Side)',
    category: 'dual-meaning',
    dualMeaningPairId: 'RIGHT',
    senseNote: 'Meaning 2 of "Right": Spatial direction to the right side.',
    description: 'R-handshape sweeps briskly outward to the signer’s right side.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.45, y: 0.49, scale: 1.06, wristAngle: 0, palmFacing: 'front', fingers: [0.8, 0, 0.08, 1, 1], spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr(),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.25, y: 0.49, scale: 1.06, wristAngle: -0.25, palmFacing: 'front', fingers: [0.8, 0, 0.08, 1, 1], spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ headOffsetX: -0.02 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.26, y: 0.49, scale: 1.06, wristAngle: -0.2, palmFacing: 'front', fingers: [0.8, 0, 0.08, 1, 1], spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr(),
      },
    ],
  },
  'LIGHT-BRIGHT': {
    id: 'LIGHT-BRIGHT',
    gloss: 'LIGHT-BRIGHT',
    label: 'Light (Bright / Lamp)',
    category: 'dual-meaning',
    dualMeaningPairId: 'LIGHT',
    senseNote: 'Meaning 1 of "Light": Illumination, lamp, or brightness.',
    description: 'Pinched O-hand pops open into a wide 5-hand radiating upward like light beams.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.44, y: 0.37, scale: 1.04, wristAngle: -0.1, palmFacing: 'front', fingers: HS_O_PINCH, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.2 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.40, y: 0.33, scale: 1.14, wristAngle: -0.15, palmFacing: 'front', fingers: HS_OPEN_5, spread: 0.65 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.4, smile: 0.45 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.40, y: 0.34, scale: 1.12, wristAngle: -0.15, palmFacing: 'front', fingers: HS_OPEN_5, spread: 0.6 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.25, smile: 0.35 }),
      },
    ],
  },
  'LIGHT-WEIGHT': {
    id: 'LIGHT-WEIGHT',
    gloss: 'LIGHT-WEIGHT',
    label: 'Light (Not Heavy)',
    category: 'dual-meaning',
    dualMeaningPairId: 'LIGHT',
    senseNote: 'Meaning 2 of "Light": Low weight, easy to lift.',
    description: 'Both open palms-up hands float lightly upward together with effortless expression.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.38, y: 0.58, scale: 1.06, wristAngle: -0.2, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.25 }),
        leftHand: makeHand({ x: 0.62, y: 0.58, scale: 1.06, wristAngle: 0.2, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.25 }, true),
        expression: makeExpr({ eyebrows: 0.2, smile: 0.3 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.37, y: 0.44, scale: 1.10, wristAngle: -0.15, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.35 }),
        leftHand: makeHand({ x: 0.63, y: 0.44, scale: 1.10, wristAngle: 0.15, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.35 }, true),
        expression: makeExpr({ eyebrows: 0.35, smile: 0.5 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.37, y: 0.45, scale: 1.08, wristAngle: -0.15, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.3 }),
        leftHand: makeHand({ x: 0.63, y: 0.45, scale: 1.08, wristAngle: 0.15, palmFacing: 'up', fingers: HS_OPEN_5, spread: 0.3 }, true),
        expression: makeExpr({ smile: 0.35 }),
      },
    ],
  },
  'COLD-TEMP': {
    id: 'COLD-TEMP',
    gloss: 'COLD-TEMP',
    label: 'Cold (Chilly / Temperature)',
    category: 'dual-meaning',
    dualMeaningPairId: 'COLD',
    senseNote: 'Meaning 1 of "Cold": Freezing weather or cold temperature.',
    description: 'Both S-fists held near shoulders shiver briskly inward as if freezing.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.37, y: 0.48, scale: 1.06, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.63, y: 0.48, scale: 1.06, wristAngle: 0.2, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr({ eyebrows: -0.3, smile: 0 }),
      },
      {
        t: 0.35,
        rightHand: makeHand({ x: 0.40, y: 0.48, scale: 1.08, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.60, y: 0.48, scale: 1.08, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr({ eyebrows: -0.45, smile: 0 }),
      },
      {
        t: 0.7,
        rightHand: makeHand({ x: 0.36, y: 0.49, scale: 1.06, wristAngle: -0.25, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.64, y: 0.49, scale: 1.06, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr({ eyebrows: -0.4, smile: 0 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.39, y: 0.48, scale: 1.06, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.61, y: 0.48, scale: 1.06, wristAngle: 0.15, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr({ eyebrows: -0.3, smile: 0 }),
      },
    ],
  },
  'COLD-SICK': {
    id: 'COLD-SICK',
    gloss: 'COLD-SICK',
    label: 'Cold (Head Cold / Illness)',
    category: 'dual-meaning',
    dualMeaningPairId: 'COLD',
    senseNote: 'Meaning 2 of "Cold": Catching a cold or runny nose.',
    description: 'Curved fingers brush downward softly over the nose like wiping a tissue.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.47, y: 0.31, scale: 1.04, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_BENT_5, spread: 0.1 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.35, smile: 0 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.47, y: 0.39, scale: 1.06, wristAngle: 0.15, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.45, smile: 0, headOffsetY: 0.015 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.47, y: 0.39, scale: 1.04, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_O_PINCH, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.3, smile: 0 }),
      },
    ],
  },
  'BREAK-SNAP': {
    id: 'BREAK-SNAP',
    gloss: 'BREAK-SNAP',
    label: 'Break (Shatter / Damage)',
    category: 'dual-meaning',
    dualMeaningPairId: 'BREAK',
    senseNote: 'Meaning 1 of "Break": Physically snap or break an object.',
    description: 'Both S-fists touch together and twist sharply outward as if snapping a stick.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.47, y: 0.52, scale: 1.06, wristAngle: 0, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.53, y: 0.52, scale: 1.06, wristAngle: 0, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr({ eyebrows: -0.25, smile: 0 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.41, y: 0.53, scale: 1.08, wristAngle: -0.75, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.59, y: 0.53, scale: 1.08, wristAngle: 0.75, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr({ eyebrows: -0.45, smile: 0 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.41, y: 0.53, scale: 1.06, wristAngle: -0.7, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.59, y: 0.53, scale: 1.06, wristAngle: 0.7, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr({ smile: 0 }),
      },
    ],
  },
  'BREAK-PAUSE': {
    id: 'BREAK-PAUSE',
    gloss: 'BREAK-PAUSE',
    label: 'Break (Rest / Intermission)',
    category: 'dual-meaning',
    dualMeaningPairId: 'BREAK',
    senseNote: 'Meaning 2 of "Break": Taking a pause, recess, or short break.',
    description: 'Flat right hand slices downward between the middle and ring fingers (or wrists) in a clean pause gesture.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.46, y: 0.43, scale: 1.06, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.54, scale: 1.06, wristAngle: 1.35, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.1 }, true),
        expression: makeExpr({ smile: 0.35 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.51, y: 0.53, scale: 1.08, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.54, scale: 1.06, wristAngle: 1.35, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.1 }, true),
        expression: makeExpr({ smile: 0.4 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.51, y: 0.53, scale: 1.06, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.54, scale: 1.06, wristAngle: 1.35, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.1 }, true),
        expression: makeExpr({ smile: 0.35 }),
      },
    ],
  },
  'PLAY-GAME': {
    id: 'PLAY-GAME',
    gloss: 'PLAY-GAME',
    label: 'Play (Game / Fun)',
    category: 'dual-meaning',
    dualMeaningPairId: 'PLAY',
    senseNote: 'Meaning 1 of "Play": Playing a game, sport, or having fun.',
    description: 'Both Y-handshapes held in front of chest twist playfully back and forth.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.38, y: 0.51, scale: 1.08, wristAngle: -0.3, palmFacing: 'inward', fingers: HS_Y_SHAKA, spread: 0.5 }),
        leftHand: makeHand({ x: 0.62, y: 0.51, scale: 1.08, wristAngle: 0.3, palmFacing: 'inward', fingers: HS_Y_SHAKA, spread: 0.5 }, true),
        expression: makeExpr({ smile: 0.8 }),
      },
      {
        t: 0.45,
        rightHand: makeHand({ x: 0.36, y: 0.49, scale: 1.1, wristAngle: 0.25, palmFacing: 'front', fingers: HS_Y_SHAKA, spread: 0.55 }),
        leftHand: makeHand({ x: 0.64, y: 0.49, scale: 1.1, wristAngle: -0.25, palmFacing: 'front', fingers: HS_Y_SHAKA, spread: 0.55 }, true),
        expression: makeExpr({ smile: 0.9 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.38, y: 0.51, scale: 1.08, wristAngle: -0.25, palmFacing: 'inward', fingers: HS_Y_SHAKA, spread: 0.5 }),
        leftHand: makeHand({ x: 0.62, y: 0.51, scale: 1.08, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_Y_SHAKA, spread: 0.5 }, true),
        expression: makeExpr({ smile: 0.8 }),
      },
    ],
  },
  'PLAY-MUSIC': {
    id: 'PLAY-MUSIC',
    gloss: 'PLAY-MUSIC',
    label: 'Play (Music / Song)',
    category: 'dual-meaning',
    dualMeaningPairId: 'PLAY',
    senseNote: 'Meaning 2 of "Play": Playing music or singing.',
    description: 'Right flat hand waves rhythmically back and forth along the extended left forearm.',
    durationMs: 950,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.50, y: 0.47, scale: 1.06, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.08 }),
        leftHand: makeHand({ x: 0.56, y: 0.58, scale: 1.04, wristAngle: 1.25, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.75, headTilt: -0.05 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.55, y: 0.46, scale: 1.06, wristAngle: 0.2, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.08 }),
        leftHand: makeHand({ x: 0.56, y: 0.58, scale: 1.04, wristAngle: 1.25, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.8, headTilt: 0.05 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.49, y: 0.47, scale: 1.06, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.08 }),
        leftHand: makeHand({ x: 0.56, y: 0.58, scale: 1.04, wristAngle: 1.25, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.75 }),
      },
    ],
  },
  'MEAN-DEFINITION': {
    id: 'MEAN-DEFINITION',
    gloss: 'MEAN-DEFINITION',
    label: 'Mean (Meaning / Definition)',
    category: 'dual-meaning',
    dualMeaningPairId: 'MEAN',
    senseNote: 'Meaning 1 of "Mean": What a word or sign means.',
    description: 'Right V-fingers touch the open left palm, rotate 180 degrees, and tap down again.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.51, y: 0.52, scale: 1.08, wristAngle: 2.8, palmFacing: 'inward', fingers: HS_V_2, spread: 0.3 }),
        leftHand: makeHand({ x: 0.54, y: 0.58, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: 0.15 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.49, y: 0.46, scale: 1.08, wristAngle: 1.8, palmFacing: 'front', fingers: HS_V_2, spread: 0.3 }),
        leftHand: makeHand({ x: 0.54, y: 0.58, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: 0.2 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.51, y: 0.52, scale: 1.08, wristAngle: 2.9, palmFacing: 'front', fingers: HS_V_2, spread: 0.3 }),
        leftHand: makeHand({ x: 0.54, y: 0.58, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr(),
      },
    ],
  },
  'MEAN-CRUEL': {
    id: 'MEAN-CRUEL',
    gloss: 'MEAN-CRUEL',
    label: 'Mean (Unkind / Strict)',
    category: 'dual-meaning',
    dualMeaningPairId: 'MEAN',
    senseNote: 'Meaning 2 of "Mean": Unkind, rude, or cruel behavior.',
    description: 'Clawed 5-hand pulls firmly downward across the lower face with furrowed brows.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.46, y: 0.34, scale: 1.06, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_BENT_5, spread: 0.35 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.65, smile: 0 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.45, y: 0.46, scale: 1.08, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_BENT_5, spread: 0.3 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.75, smile: 0 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.45, y: 0.46, scale: 1.06, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_BENT_5, spread: 0.3 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.6, smile: 0 }),
      },
    ],
  },
  'WATCH-LOOK': {
    id: 'WATCH-LOOK',
    gloss: 'WATCH-LOOK',
    label: 'Watch (Observe / Look)',
    category: 'dual-meaning',
    dualMeaningPairId: 'WATCH',
    senseNote: 'Meaning 1 of "Watch": Looking at or observing something.',
    description: 'V-handshape points from the eyes forward toward what is being watched.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.45, y: 0.28, scale: 1.02, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_V_2, spread: 0.3 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.2 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.42, y: 0.32, scale: 1.24, wristAngle: 0.15, palmFacing: 'down', fingers: HS_V_2, spread: 0.3 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.25 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.42, y: 0.32, scale: 1.2, wristAngle: 0.15, palmFacing: 'down', fingers: HS_V_2, spread: 0.3 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr(),
      },
    ],
  },
  'WATCH-TIMEPIECE': {
    id: 'WATCH-TIMEPIECE',
    gloss: 'WATCH-TIMEPIECE',
    label: 'Watch (Wristwatch)',
    category: 'dual-meaning',
    dualMeaningPairId: 'WATCH',
    senseNote: 'Meaning 2 of "Watch": A wristwatch worn on the arm.',
    description: 'Thumb and index trace a small C-shape around the top of the opposite wrist.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.50, y: 0.50, scale: 1.06, wristAngle: 0.4, palmFacing: 'down', fingers: HS_F_OK, spread: 0.1 }),
        leftHand: makeHand({ x: 0.54, y: 0.57, scale: 1.06, wristAngle: 1.25, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr(),
      },
      {
        t: 0.6,
        rightHand: makeHand({ x: 0.53, y: 0.55, scale: 1.06, wristAngle: 0.5, palmFacing: 'down', fingers: HS_F_OK, spread: 0.1 }),
        leftHand: makeHand({ x: 0.54, y: 0.57, scale: 1.06, wristAngle: 1.25, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr(),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.52, y: 0.53, scale: 1.06, wristAngle: 0.45, palmFacing: 'down', fingers: HS_F_OK, spread: 0.1 }),
        leftHand: makeHand({ x: 0.54, y: 0.57, scale: 1.06, wristAngle: 1.25, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr(),
      },
    ],
  },
  'RUN-JOG': {
    id: 'RUN-JOG',
    gloss: 'RUN-JOG',
    label: 'Run (Jog / Sprint)',
    category: 'dual-meaning',
    dualMeaningPairId: 'RUN',
    senseNote: 'Meaning 1 of "Run": Running on foot or jogging.',
    description: 'L-hands hook index-to-thumb and pump briskly forward like running.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.43, y: 0.52, scale: 1.05, wristAngle: 0.2, palmFacing: 'inward', fingers: HS_L_SHAPE, spread: 0.35 }),
        leftHand: makeHand({ x: 0.57, y: 0.54, scale: 1.05, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_L_SHAPE, spread: 0.35 }, true),
        expression: makeExpr({ eyebrows: 0.15 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.45, y: 0.49, scale: 1.18, wristAngle: 0.35, palmFacing: 'inward', fingers: HS_L_SHAPE, spread: 0.35 }),
        leftHand: makeHand({ x: 0.55, y: 0.51, scale: 1.15, wristAngle: -0.35, palmFacing: 'inward', fingers: HS_L_SHAPE, spread: 0.35 }, true),
        expression: makeExpr({ eyebrows: 0.25 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.44, y: 0.51, scale: 1.12, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_L_SHAPE, spread: 0.35 }),
        leftHand: makeHand({ x: 0.56, y: 0.53, scale: 1.10, wristAngle: -0.25, palmFacing: 'inward', fingers: HS_L_SHAPE, spread: 0.35 }, true),
        expression: makeExpr(),
      },
    ],
  },
  'RUN-OPERATE': {
    id: 'RUN-OPERATE',
    gloss: 'RUN-OPERATE',
    label: 'Run (Operate / Manage)',
    category: 'dual-meaning',
    dualMeaningPairId: 'RUN',
    senseNote: 'Meaning 2 of "Run": Operating a system, business, or machine.',
    description: 'Both S-fists alternate gently like guiding reins or controls.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.42, y: 0.50, scale: 1.08, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.58, y: 0.54, scale: 1.06, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr(),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.42, y: 0.55, scale: 1.12, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.58, y: 0.48, scale: 1.10, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr(),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.42, y: 0.50, scale: 1.08, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.58, y: 0.54, scale: 1.06, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr(),
      },
    ],
  },
  'FLY-PLANE': {
    id: 'FLY-PLANE',
    gloss: 'FLY-PLANE',
    label: 'Fly (Airplane / Flight)',
    category: 'dual-meaning',
    dualMeaningPairId: 'FLY',
    senseNote: 'Meaning 1 of "Fly": Flying in an airplane.',
    description: 'ILY handshape glides smoothly upward and forward across neutral space.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.36, y: 0.54, scale: 1.04, wristAngle: -0.4, palmFacing: 'down', fingers: HS_ILY, spread: 0.55 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.3 }),
      },
      {
        t: 0.7,
        rightHand: makeHand({ x: 0.27, y: 0.36, scale: 1.16, wristAngle: -0.55, palmFacing: 'down', fingers: HS_ILY, spread: 0.6 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.4, eyebrows: 0.15 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.27, y: 0.37, scale: 1.14, wristAngle: -0.5, palmFacing: 'down', fingers: HS_ILY, spread: 0.6 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.3 }),
      },
    ],
  },
  'FLY-INSECT': {
    id: 'FLY-INSECT',
    gloss: 'FLY-INSECT',
    label: 'Fly (Insect)',
    category: 'dual-meaning',
    dualMeaningPairId: 'FLY',
    senseNote: 'Meaning 2 of "Fly": A buzzing fly insect.',
    description: 'Pinched F-hand zips in a quick zig-zag and snaps shut.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.38, y: 0.43, scale: 1.06, wristAngle: -0.2, palmFacing: 'front', fingers: HS_F_OK, spread: 0.2 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.2, smile: 0 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.33, y: 0.38, scale: 1.12, wristAngle: 0.2, palmFacing: 'front', fingers: HS_F_OK, spread: 0.2 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.3, smile: 0 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.35, y: 0.42, scale: 1.08, wristAngle: 0, palmFacing: 'front', fingers: HS_O_PINCH, spread: 0 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr(),
      },
    ],
  },
  'SIGN-SIGNATURE': {
    id: 'SIGN-SIGNATURE',
    gloss: 'SIGN-SIGNATURE',
    label: 'Sign (Write Signature)',
    category: 'dual-meaning',
    dualMeaningPairId: 'SIGN',
    senseNote: 'Meaning 2 of "Sign": Signing your name on a document.',
    description: 'Right flat hand stamps or writes cleanly across the open upturned left palm.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.45, y: 0.47, scale: 1.06, wristAngle: -0.3, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.57, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr(),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.53, y: 0.54, scale: 1.08, wristAngle: -0.6, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.57, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ headOffsetY: 0.01 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.53, y: 0.54, scale: 1.06, wristAngle: -0.55, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.57, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr(),
      },
    ],
  },
  'TIME-OCCASION': {
    id: 'TIME-OCCASION',
    gloss: 'TIME-OCCASION',
    label: 'Time (Occasion / Instance)',
    category: 'dual-meaning',
    dualMeaningPairId: 'TIME',
    senseNote: 'Meaning 2 of "Time": An occurrence or number of times.',
    description: 'Right bent index finger taps neatly into the center of the open left palm.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.46, y: 0.46, scale: 1.06, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.54, y: 0.56, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr(),
      },
      {
        t: 0.6,
        rightHand: makeHand({ x: 0.52, y: 0.54, scale: 1.08, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.54, y: 0.56, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr(),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.51, y: 0.53, scale: 1.06, wristAngle: 0, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.54, y: 0.56, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr(),
      },
    ],
  },
  'FINE-PENALTY': {
    id: 'FINE-PENALTY',
    gloss: 'FINE-PENALTY',
    label: 'Fine (Fee / Ticket)',
    category: 'dual-meaning',
    dualMeaningPairId: 'FINE',
    senseNote: 'Meaning 2 of "Fine": A monetary fine, penalty, or fee.',
    description: 'Open flat palm taps briskly down onto opposite palm with serious expression.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.44, y: 0.46, scale: 1.06, wristAngle: -0.2, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.56, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: -0.35, smile: 0 }),
      },
      {
        t: 0.6,
        rightHand: makeHand({ x: 0.53, y: 0.54, scale: 1.08, wristAngle: -0.7, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.56, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: -0.45, smile: 0 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.52, y: 0.53, scale: 1.06, wristAngle: -0.65, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.56, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: -0.3, smile: 0 }),
      },
    ],
  },
  // Expanded Standard Conversational ASL Vocabulary
  FAMILY: {
    id: 'FAMILY',
    gloss: 'FAMILY',
    label: 'Family',
    category: 'daily',
    description: 'Both F-hands begin touching in front and sweep outward into a full circle.',
    durationMs: 950,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.47, y: 0.50, scale: 1.08, wristAngle: -0.1, palmFacing: 'front', fingers: HS_F_OK, spread: 0.35 }),
        leftHand: makeHand({ x: 0.53, y: 0.50, scale: 1.08, wristAngle: 0.1, palmFacing: 'front', fingers: HS_F_OK, spread: 0.35 }, true),
        expression: makeExpr({ smile: 0.6 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.38, y: 0.52, scale: 1.14, wristAngle: -0.25, palmFacing: 'inward', fingers: HS_F_OK, spread: 0.35 }),
        leftHand: makeHand({ x: 0.62, y: 0.52, scale: 1.14, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_F_OK, spread: 0.35 }, true),
        expression: makeExpr({ smile: 0.7 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.46, y: 0.53, scale: 1.08, wristAngle: 0, palmFacing: 'inward', fingers: HS_F_OK, spread: 0.35 }),
        leftHand: makeHand({ x: 0.54, y: 0.53, scale: 1.08, wristAngle: 0, palmFacing: 'inward', fingers: HS_F_OK, spread: 0.35 }, true),
        expression: makeExpr({ smile: 0.65 }),
      },
    ],
  },
  WORK: {
    id: 'WORK',
    gloss: 'WORK',
    label: 'Work / Job',
    category: 'daily',
    description: 'Right S-fist taps twice gently on top of the back of the left S-fist.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.47, y: 0.48, scale: 1.06, wristAngle: 0.2, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.53, y: 0.56, scale: 1.06, wristAngle: -0.2, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr(),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.51, y: 0.53, scale: 1.06, wristAngle: 0.25, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.53, y: 0.56, scale: 1.06, wristAngle: -0.2, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr(),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.49, y: 0.51, scale: 1.06, wristAngle: 0.2, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }),
        leftHand: makeHand({ x: 0.53, y: 0.56, scale: 1.06, wristAngle: -0.2, palmFacing: 'down', fingers: HS_FIST_S, spread: 0, thumbAcross: true }, true),
        expression: makeExpr(),
      },
    ],
  },
  SCHOOL: {
    id: 'SCHOOL',
    gloss: 'SCHOOL',
    label: 'School',
    category: 'daily',
    description: 'Both flat open palms clap together gently twice in front of the chest.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.44, y: 0.51, scale: 1.06, wristAngle: -0.2, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.54, y: 0.57, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.3 }),
      },
      {
        t: 0.45,
        rightHand: makeHand({ x: 0.52, y: 0.54, scale: 1.08, wristAngle: -0.7, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.54, y: 0.57, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.35 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.51, y: 0.53, scale: 1.06, wristAngle: -0.65, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.54, y: 0.57, scale: 1.06, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.3 }),
      },
    ],
  },
  GO: {
    id: 'GO',
    gloss: 'GO',
    label: 'Go',
    category: 'action',
    description: 'Both upright index fingers tilt forward together toward the destination.',
    durationMs: 750,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.42, y: 0.51, scale: 1.04, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.58, y: 0.51, scale: 1.04, wristAngle: 0.1, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr(),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.42, y: 0.53, scale: 1.24, wristAngle: 0.3, palmFacing: 'down', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.58, y: 0.53, scale: 1.24, wristAngle: -0.3, palmFacing: 'down', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ headOffsetY: 0.01 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.42, y: 0.53, scale: 1.2, wristAngle: 0.25, palmFacing: 'down', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.58, y: 0.53, scale: 1.2, wristAngle: -0.25, palmFacing: 'down', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr(),
      },
    ],
  },
  COME: {
    id: 'COME',
    gloss: 'COME',
    label: 'Come',
    category: 'action',
    description: 'Both index fingers sweep smoothly inward toward the signer’s chest.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.41, y: 0.50, scale: 1.22, wristAngle: 0.2, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.59, y: 0.50, scale: 1.22, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ smile: 0.4 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.44, y: 0.52, scale: 0.98, wristAngle: -0.2, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.56, y: 0.52, scale: 0.98, wristAngle: 0.2, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ smile: 0.5 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.44, y: 0.52, scale: 0.98, wristAngle: -0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }),
        leftHand: makeHand({ x: 0.56, y: 0.52, scale: 0.98, wristAngle: 0.15, palmFacing: 'inward', fingers: HS_POINT_1, spread: 0 }, true),
        expression: makeExpr({ smile: 0.4 }),
      },
    ],
  },
  SEE: {
    id: 'SEE',
    gloss: 'SEE',
    label: 'See / Look',
    category: 'action',
    description: 'V-hand starts near the eyes and moves straight outward.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.46, y: 0.28, scale: 1.0, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_V_2, spread: 0.35 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.15 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.43, y: 0.30, scale: 1.24, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_V_2, spread: 0.35 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.2 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.43, y: 0.30, scale: 1.2, wristAngle: -0.1, palmFacing: 'inward', fingers: HS_V_2, spread: 0.35 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr(),
      },
    ],
  },
  FEEL: {
    id: 'FEEL',
    gloss: 'FEEL',
    label: 'Feel',
    category: 'emotion',
    description: 'Extended middle finger brushes upward over the center of the chest.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.49, y: 0.58, scale: 1.0, wristAngle: -0.4, palmFacing: 'inward', fingers: [0.2, 0.1, 0.35, 0.1, 0.1], spread: 0.2 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.25 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.49, y: 0.49, scale: 1.0, wristAngle: -0.3, palmFacing: 'inward', fingers: [0.2, 0.1, 0.35, 0.1, 0.1], spread: 0.2 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.35, eyebrows: 0.15 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.49, y: 0.49, scale: 1.0, wristAngle: -0.3, palmFacing: 'inward', fingers: [0.2, 0.1, 0.35, 0.1, 0.1], spread: 0.2 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.25 }),
      },
    ],
  },
  'EXCUSE-ME': {
    id: 'EXCUSE-ME',
    gloss: 'EXCUSE-ME',
    label: 'Excuse Me',
    category: 'courtesy',
    description: 'Curved right fingertips brush lightly outward twice across the open left palm.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.52, y: 0.52, scale: 1.04, wristAngle: -0.8, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.08 }),
        leftHand: makeHand({ x: 0.53, y: 0.57, scale: 1.05, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.35, eyebrows: 0.2 }),
      },
      {
        t: 0.55,
        rightHand: makeHand({ x: 0.45, y: 0.53, scale: 1.14, wristAngle: -0.7, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.08 }),
        leftHand: makeHand({ x: 0.53, y: 0.57, scale: 1.05, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.4, eyebrows: 0.2 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.46, y: 0.53, scale: 1.12, wristAngle: -0.7, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.08 }),
        leftHand: makeHand({ x: 0.53, y: 0.57, scale: 1.05, wristAngle: 1.35, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.35 }),
      },
    ],
  },
  DOCTOR: {
    id: 'DOCTOR',
    gloss: 'DOCTOR',
    label: 'Doctor',
    category: 'daily',
    description: 'Right curved fingertips tap twice on the inside of the left wrist (taking pulse).',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.48, y: 0.52, scale: 1.06, wristAngle: 0.4, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.05 }),
        leftHand: makeHand({ x: 0.54, y: 0.58, scale: 1.06, wristAngle: 1.25, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ eyebrows: 0.1 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.52, y: 0.57, scale: 1.06, wristAngle: 0.5, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.05 }),
        leftHand: makeHand({ x: 0.54, y: 0.58, scale: 1.06, wristAngle: 1.25, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr(),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.50, y: 0.54, scale: 1.06, wristAngle: 0.45, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.05 }),
        leftHand: makeHand({ x: 0.54, y: 0.58, scale: 1.06, wristAngle: 1.25, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr(),
      },
    ],
  },
  HOSPITAL: {
    id: 'HOSPITAL',
    gloss: 'HOSPITAL',
    label: 'Hospital',
    category: 'daily',
    description: 'H-handshape draws a cross on the upper left arm.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.61, y: 0.49, scale: 1.0, wristAngle: 0.6, palmFacing: 'inward', fingers: HS_H_2, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: 0.1 }),
      },
      {
        t: 0.5,
        rightHand: makeHand({ x: 0.61, y: 0.56, scale: 1.0, wristAngle: 0.6, palmFacing: 'inward', fingers: HS_H_2, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr(),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.64, y: 0.52, scale: 1.0, wristAngle: 0.7, palmFacing: 'inward', fingers: HS_H_2, spread: 0.05 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr(),
      },
    ],
  },
  BOOK: {
    id: 'BOOK',
    gloss: 'BOOK',
    label: 'Book',
    category: 'daily',
    description: 'Flat palms pressed together open smoothly outward like opening a book.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.48, y: 0.53, scale: 1.08, wristAngle: 0, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.52, y: 0.53, scale: 1.08, wristAngle: 0, palmFacing: 'inward', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.2 }),
      },
      {
        t: 0.65,
        rightHand: makeHand({ x: 0.45, y: 0.54, scale: 1.12, wristAngle: -0.55, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.54, scale: 1.12, wristAngle: 0.55, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.3 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.45, y: 0.54, scale: 1.1, wristAngle: -0.5, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }),
        leftHand: makeHand({ x: 0.55, y: 0.54, scale: 1.1, wristAngle: 0.5, palmFacing: 'up', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr({ smile: 0.2 }),
      },
    ],
  },
  PHONE: {
    id: 'PHONE',
    gloss: 'PHONE',
    label: 'Phone / Call',
    category: 'daily',
    description: 'Y-handshape held up beside the ear and cheek like a telephone handset.',
    durationMs: 800,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.40, y: 0.31, scale: 1.02, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_Y_SHAKA, spread: 0.45 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ headTilt: -0.05, smile: 0.3 }),
      },
      {
        t: 0.6,
        rightHand: makeHand({ x: 0.41, y: 0.30, scale: 1.02, wristAngle: 0.2, palmFacing: 'inward', fingers: HS_Y_SHAKA, spread: 0.45 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ headTilt: -0.07, smile: 0.35 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.40, y: 0.31, scale: 1.02, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_Y_SHAKA, spread: 0.45 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ headTilt: -0.04, smile: 0.3 }),
      },
    ],
  },
  TIRED: {
    id: 'TIRED',
    gloss: 'TIRED',
    label: 'Tired',
    category: 'emotion',
    description: 'Both bent hands rest on chest and drop downward slightly as posture exhales.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.44, y: 0.51, scale: 1.0, wristAngle: -0.4, palmFacing: 'inward', fingers: HS_BENT_5, spread: 0.15 }),
        leftHand: makeHand({ x: 0.56, y: 0.51, scale: 1.0, wristAngle: 0.4, palmFacing: 'inward', fingers: HS_BENT_5, spread: 0.15 }, true),
        expression: makeExpr({ eyebrows: -0.2, smile: 0 }),
      },
      {
        t: 0.7,
        rightHand: makeHand({ x: 0.45, y: 0.59, scale: 1.0, wristAngle: -0.1, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.15 }),
        leftHand: makeHand({ x: 0.55, y: 0.59, scale: 1.0, wristAngle: 0.1, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.15 }, true),
        expression: makeExpr({ eyebrows: -0.35, smile: 0, headOffsetY: 0.02 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.45, y: 0.59, scale: 1.0, wristAngle: -0.1, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.15 }),
        leftHand: makeHand({ x: 0.55, y: 0.59, scale: 1.0, wristAngle: 0.1, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.15 }, true),
        expression: makeExpr({ smile: 0 }),
      },
    ],
  },
  HUNGRY: {
    id: 'HUNGRY',
    gloss: 'HUNGRY',
    label: 'Hungry',
    category: 'emotion',
    description: 'C-handshape glides smoothly downward along the center of the chest.',
    durationMs: 850,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.49, y: 0.47, scale: 1.02, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_C_CUP, spread: 0.1 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.15, smile: 0 }),
      },
      {
        t: 0.7,
        rightHand: makeHand({ x: 0.49, y: 0.61, scale: 1.02, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_C_CUP, spread: 0.1 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ eyebrows: -0.2, smile: 0 }),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.49, y: 0.61, scale: 1.02, wristAngle: 0.25, palmFacing: 'inward', fingers: HS_C_CUP, spread: 0.1 }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0 }),
      },
    ],
  },
  NIGHT: {
    id: 'NIGHT',
    gloss: 'NIGHT',
    label: 'Night / Evening',
    category: 'daily',
    description: 'Curved right hand arcs smoothly downward over the left wrist like the setting sun.',
    durationMs: 900,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({ x: 0.46, y: 0.48, scale: 1.06, wristAngle: -0.2, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.08 }),
        leftHand: makeHand({ x: 0.54, y: 0.58, scale: 1.04, wristAngle: 1.35, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr(),
      },
      {
        t: 0.7,
        rightHand: makeHand({ x: 0.53, y: 0.56, scale: 1.08, wristAngle: 0.35, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.08 }),
        leftHand: makeHand({ x: 0.54, y: 0.58, scale: 1.04, wristAngle: 1.35, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr(),
      },
      {
        t: 1,
        rightHand: makeHand({ x: 0.53, y: 0.56, scale: 1.06, wristAngle: 0.3, palmFacing: 'down', fingers: HS_BENT_5, spread: 0.08 }),
        leftHand: makeHand({ x: 0.54, y: 0.58, scale: 1.04, wristAngle: 1.35, palmFacing: 'down', fingers: HS_FLAT_B, spread: 0.05 }, true),
        expression: makeExpr(),
      },
    ],
  },
};

// Canonical dual-meaning lookup for polysemous words & glosses across Text->Sign and Video->Text
export const DUAL_MEANING_REGISTRY: Record<
  string,
  Array<{ english: string; gloss: string; nuance: string }>
> = {
  RIGHT: [
    { english: 'That is right (correct).', gloss: 'RIGHT-CORRECT', nuance: 'Correct / Accurate (index strike)' },
    { english: 'Turn right.', gloss: 'RIGHT-DIRECTION', nuance: 'Direction / Right side (R-sweep)' },
  ],
  LIGHT: [
    { english: 'Light (bright / lamp).', gloss: 'LIGHT-BRIGHT', nuance: 'Illumination / Brightness (5-hand pop)' },
    { english: 'Light (not heavy).', gloss: 'LIGHT-WEIGHT', nuance: 'Lightweight (palms-up float)' },
  ],
  COLD: [
    { english: 'It is cold.', gloss: 'COLD-TEMP', nuance: 'Cold weather / temperature (shivering fists)' },
    { english: 'I have a cold.', gloss: 'COLD-SICK', nuance: 'Head cold / illness (nose brush)' },
  ],
  BREAK: [
    { english: 'Break (snap / damage).', gloss: 'BREAK-SNAP', nuance: 'Physical break (twisting fists)' },
    { english: 'Take a break.', gloss: 'BREAK-PAUSE', nuance: 'Rest / Pause / Intermission' },
  ],
  PLAY: [
    { english: 'Play a game.', gloss: 'PLAY-GAME', nuance: 'Game / Fun (twisting Y-hands)' },
    { english: 'Play music.', gloss: 'PLAY-MUSIC', nuance: 'Music / Instrument (waving along arm)' },
  ],
  MEAN: [
    { english: 'What does that mean?', gloss: 'MEAN-DEFINITION', nuance: 'Meaning / Definition (V-twist on palm)' },
    { english: 'That is mean.', gloss: 'MEAN-CRUEL', nuance: 'Unkind / Cruel (clawed 5 across face)' },
  ],
  WATCH: [
    { english: 'Watch / look closely.', gloss: 'WATCH-LOOK', nuance: 'Observe / Look (V from eyes)' },
    { english: 'Check your watch.', gloss: 'WATCH-TIMEPIECE', nuance: 'Wristwatch (C on wrist)' },
  ],
  RUN: [
    { english: 'Run / jog.', gloss: 'RUN-JOG', nuance: 'Physical running (pumping L-hands)' },
    { english: 'Run / operate it.', gloss: 'RUN-OPERATE', nuance: 'Operate / Manage (alternating S-fists)' },
  ],
  FLY: [
    { english: 'Fly by airplane.', gloss: 'FLY-PLANE', nuance: 'Flight / Airplane (gliding ILY)' },
    { english: 'A fly (insect).', gloss: 'FLY-INSECT', nuance: 'Insect (buzzing F-hand)' },
  ],
  SIGN: [
    { english: 'Sign language.', gloss: 'SIGN', nuance: 'Signing / ASL (cycling index fingers)' },
    { english: 'Sign your name.', gloss: 'SIGN-SIGNATURE', nuance: 'Written signature (hand stamp on palm)' },
  ],
  TIME: [
    { english: 'What time is it?', gloss: 'TIME', nuance: 'Clock time (tap wrist)' },
    { english: 'This time / occasion.', gloss: 'TIME-OCCASION', nuance: 'Occurrence / Instance (index into palm)' },
  ],
  FINE: [
    { english: 'I am fine.', gloss: 'FINE', nuance: 'Feeling well / OK (5-hand on chest)' },
    { english: 'Pay a fine.', gloss: 'FINE-PENALTY', nuance: 'Fee / Penalty (flat palm tap)' },
  ],
};

// Complete A-Z ASL Fingerspelling Alphabet
interface LetterSpec {
  fingers: [number, number, number, number, number];
  spread: number;
  wristAngle?: number;
  palmFacing?: HandPose['palmFacing'];
  thumbAcross?: boolean;
  note: string;
}

export const ASL_ALPHABET_SPECS: Record<string, LetterSpec> = {
  A: { fingers: [0.1, 1, 1, 1, 1], spread: 0, palmFacing: 'front', note: 'Closed fist with thumb resting upright beside index finger.' },
  B: { fingers: [0.85, 0, 0, 0, 0], spread: 0.05, palmFacing: 'front', thumbAcross: true, note: 'Four fingers extended straight together, thumb tucked across palm.' },
  C: { fingers: [0.35, 0.45, 0.48, 0.5, 0.52], spread: 0.05, wristAngle: -0.15, palmFacing: 'inward', note: 'Curved fingers and thumb form a clean C-arc.' },
  D: { fingers: [0.65, 0, 0.75, 0.75, 0.75], spread: 0.05, palmFacing: 'front', note: 'Index finger points up while thumb meets middle, ring, and pinky tips.' },
  E: { fingers: [0.85, 0.72, 0.72, 0.72, 0.72], spread: 0.05, palmFacing: 'front', thumbAcross: true, note: 'Fingertips curl down onto the thumb tucked across the palm.' },
  F: { fingers: [0.6, 0.75, 0, 0, 0], spread: 0.35, palmFacing: 'front', note: 'Thumb and index touch in a circle; middle, ring, and pinky fan upward.' },
  G: { fingers: [0.2, 0, 1, 1, 1], spread: 0.15, wristAngle: 1.35, palmFacing: 'inward', note: 'Index and thumb extend horizontally side-by-side pointing inward.' },
  H: { fingers: [0.75, 0, 0, 1, 1], spread: 0.05, wristAngle: 1.35, palmFacing: 'inward', note: 'Index and middle fingers extend together horizontally.' },
  I: { fingers: [0.8, 1, 1, 1, 0], spread: 0.05, palmFacing: 'front', thumbAcross: true, note: 'Pinky finger stands straight up; all other fingers curled.' },
  J: { fingers: [0.8, 1, 1, 1, 0], spread: 0.05, wristAngle: 0.45, palmFacing: 'front', thumbAcross: true, note: 'Pinky finger traces a sweeping J-curve downward and up.' },
  K: { fingers: [0.35, 0, 0.15, 1, 1], spread: 0.35, palmFacing: 'front', note: 'Index and middle form a V with thumb wedged cleanly between them.' },
  L: { fingers: [0, 0, 1, 1, 1], spread: 0.5, palmFacing: 'front', note: 'Thumb and index finger extend at a crisp 90-degree L angle.' },
  M: { fingers: [0.85, 0.78, 0.78, 0.78, 1], spread: 0, palmFacing: 'front', thumbAcross: true, note: 'Three fingers drape over the tucked thumb.' },
  N: { fingers: [0.85, 0.78, 0.78, 1, 1], spread: 0, palmFacing: 'front', thumbAcross: true, note: 'Index and middle fingers drape over the tucked thumb.' },
  O: { fingers: [0.55, 0.68, 0.7, 0.72, 0.75], spread: 0, palmFacing: 'inward', note: 'All fingertips meet the thumb tip to form an O.' },
  P: { fingers: [0.35, 0, 0.2, 1, 1], spread: 0.35, wristAngle: 2.3, palmFacing: 'down', note: 'K-handshape tilted downward.' },
  Q: { fingers: [0.2, 0, 1, 1, 1], spread: 0.15, wristAngle: 2.6, palmFacing: 'down', note: 'G-handshape pointing straight down.' },
  R: { fingers: [0.8, 0, 0.08, 1, 1], spread: 0, palmFacing: 'front', note: 'Index and middle fingers crossed tightly upright.' },
  S: { fingers: [0.85, 1, 1, 1, 1], spread: 0, palmFacing: 'front', thumbAcross: true, note: 'Closed fist with thumb locked across the front of the fingers.' },
  T: { fingers: [0.55, 0.82, 1, 1, 1], spread: 0, palmFacing: 'front', thumbAcross: true, note: 'Fist with thumb peeking between index and middle fingers.' },
  U: { fingers: [0.8, 0, 0, 1, 1], spread: 0, palmFacing: 'front', note: 'Index and middle fingers held straight and pressed together.' },
  V: { fingers: [0.8, 0, 0, 1, 1], spread: 0.45, palmFacing: 'front', note: 'Index and middle fingers spread in a crisp V.' },
  W: { fingers: [0.8, 0, 0, 0, 1], spread: 0.45, palmFacing: 'front', note: 'Index, middle, and ring fingers spread upward like a W.' },
  X: { fingers: [0.8, 0.52, 1, 1, 1], spread: 0, palmFacing: 'front', note: 'Index finger bent in a tight hook.' },
  Y: { fingers: [0, 1, 1, 1, 0], spread: 0.6, palmFacing: 'front', note: 'Thumb and pinky extended wide; middle three curled.' },
  Z: { fingers: [0.8, 0, 1, 1, 1], spread: 0, wristAngle: -0.25, palmFacing: 'front', note: 'Index finger traces a sharp Z in the air.' },
};

// Populate A-Z entries into ASL_DICTIONARY as well
Object.entries(ASL_ALPHABET_SPECS).forEach(([letter, spec]) => {
  const xOffset = letter === 'J' || letter === 'Z' ? 0.04 : 0;
  ASL_DICTIONARY[letter] = {
    id: letter,
    gloss: letter,
    label: `Letter ${letter}`,
    category: 'alphabet',
    description: spec.note,
    durationMs: 650,
    keyframes: [
      {
        t: 0,
        rightHand: makeHand({
          x: 0.34,
          y: 0.44,
          scale: 1.12,
          wristAngle: spec.wristAngle ?? -0.05,
          palmFacing: spec.palmFacing ?? 'front',
          fingers: spec.fingers,
          spread: spec.spread,
          thumbAcross: spec.thumbAcross,
        }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.15 }),
      },
      {
        t: 0.6,
        rightHand: makeHand({
          x: 0.34 + xOffset,
          y: 0.44 + (letter === 'J' ? 0.04 : 0),
          scale: 1.14,
          wristAngle: (spec.wristAngle ?? -0.05) + (letter === 'J' ? -0.3 : 0),
          palmFacing: spec.palmFacing ?? 'front',
          fingers: spec.fingers,
          spread: spec.spread,
          thumbAcross: spec.thumbAcross,
        }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.15 }),
      },
      {
        t: 1,
        rightHand: makeHand({
          x: 0.34,
          y: 0.44,
          scale: 1.12,
          wristAngle: spec.wristAngle ?? -0.05,
          palmFacing: spec.palmFacing ?? 'front',
          fingers: spec.fingers,
          spread: spec.spread,
          thumbAcross: spec.thumbAcross,
        }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.15 }),
      },
    ],
  };
});

/**
 * Generates an articulated SignDefinition for any word or fingerspelled token.
 * If the gloss matches our curated dictionary (or an alias), returns that exact sign.
 * If fingerspelled or unknown, builds a smooth multi-letter fingerspelling sequence OR dynamic trajectory!
 */
const ALIAS_MAP: Record<string, string> = {
  HI: 'HELLO',
  HEY: 'HELLO',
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
  ILY: 'I-LOVE-YOU',
  'I-LOVE-YOU': 'I-LOVE-YOU',
  'THANK-YOU': 'THANK-YOU',
  'HOW-ARE-YOU': 'HOW',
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

export function resolveSignKeyframes(
  poseKey: string,
  gloss: string,
  isFingerspelled: boolean,
  hint?: { handshapeHint?: string; locationHint?: string; motionHint?: string; twoHanded?: boolean }
): { keyframes: AvatarKeyframe[]; description: string } {
  const cleanKey = poseKey.toUpperCase().trim();
  const cleanGloss = gloss.toUpperCase().trim().replace(/[^A-Z-]/g, '');

  const direct =
    ASL_DICTIONARY[cleanKey] ||
    ASL_DICTIONARY[ALIAS_MAP[cleanKey]] ||
    ASL_DICTIONARY[cleanGloss] ||
    ASL_DICTIONARY[ALIAS_MAP[cleanGloss]];
  if (direct && !isFingerspelled) {
    return { keyframes: direct.keyframes, description: direct.description };
  }

  // Build smooth fingerspelling keyframes for letters A-Z
  const letters = cleanGloss.replace(/[^A-Z]/g, '').split('').filter((ch) => ASL_ALPHABET_SPECS[ch]);
  if (letters.length > 0 && isFingerspelled) {
    const keyframes: AvatarKeyframe[] = [];
    const total = letters.length;
    letters.forEach((ch, idx) => {
      const spec = ASL_ALPHABET_SPECS[ch];
      const t = total === 1 ? 0.5 : idx / (total - 1);
      const lateralShift = Math.min(0.08, idx * 0.012);
      keyframes.push({
        t: total === 1 ? 0 : t,
        rightHand: makeHand({
          x: 0.34 - lateralShift * 0.4,
          y: 0.44 + (idx % 2 === 1 && letters[idx - 1] === ch ? 0.02 : 0),
          scale: 1.14,
          wristAngle: spec.wristAngle ?? -0.05,
          palmFacing: spec.palmFacing ?? 'front',
          fingers: spec.fingers,
          spread: spec.spread,
          thumbAcross: spec.thumbAcross,
        }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.15 }),
      });
    });
    if (keyframes.length === 1) {
      keyframes.push({ ...keyframes[0], t: 1 });
    }
    return {
      keyframes,
      description: `Fingerspelling ${letters.join('-')}`,
    };
  }

  // Dynamic trajectory & handshape synthesis for expanded vocabulary words
  if (hint?.handshapeHint || hint?.locationHint || hint?.motionHint) {
    const locY =
      hint.locationHint === 'forehead'
        ? 0.22
        : hint.locationHint === 'chin'
        ? 0.36
        : hint.locationHint === 'chest'
        ? 0.53
        : 0.48;
    const locX =
      hint.locationHint === 'forehead' || hint.locationHint === 'chin' ? 0.44 : 0.39;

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
    const isWave = motionLower.includes('wave') || motionLower.includes('shake');

    const midX = isCircle ? locX + 0.05 : isOutward ? locX - 0.05 : isWave ? locX - 0.04 : locX;
    const midY = isCircle ? locY + 0.05 : isOutward ? locY + 0.02 : locY - 0.03;
    const midScale = isOutward ? 1.2 : 1.08;
    const midAngle = isWave ? 0.22 : -0.2;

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
          rightHand: makeHand({ x: midX, y: midY, scale: midScale, wristAngle: midAngle, palmFacing: 'front', fingers, spread: 0.25 }),
          leftHand: hint.twoHanded
            ? makeHand({ x: 1 - midX, y: midY, scale: midScale, wristAngle: -midAngle, palmFacing: 'front', fingers, spread: 0.25 }, true)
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
      description: hint.motionHint || `Signing ${gloss}`,
    };
  }

  // Default fallback to smooth fingerspelling when no curated pose or kinematic hint exists
  if (letters.length > 0 && letters.length <= 12) {
    const keyframes: AvatarKeyframe[] = letters.map((ch, idx) => {
      const spec = ASL_ALPHABET_SPECS[ch];
      return {
        t: letters.length === 1 ? 0 : idx / (letters.length - 1),
        rightHand: makeHand({
          x: 0.34 - Math.min(0.08, idx * 0.012) * 0.4,
          y: 0.44,
          scale: 1.14,
          wristAngle: spec.wristAngle ?? -0.05,
          palmFacing: spec.palmFacing ?? 'front',
          fingers: spec.fingers,
          spread: spec.spread,
          thumbAcross: spec.thumbAcross,
        }),
        leftHand: REST_LEFT_HAND,
        expression: makeExpr({ smile: 0.15 }),
      };
    });
    if (keyframes.length === 1) keyframes.push({ ...keyframes[0], t: 1 });
    return { keyframes, description: `Fingerspelling ${letters.join('-')}` };
  }

  return {
    keyframes: [
      { t: 0, rightHand: REST_RIGHT_HAND, leftHand: REST_LEFT_HAND, expression: NEUTRAL_EXPRESSION },
      { t: 1, rightHand: REST_RIGHT_HAND, leftHand: REST_LEFT_HAND, expression: NEUTRAL_EXPRESSION },
    ],
    description: `Signing ${gloss}`,
  };
}

export const KNOWN_POSE_KEYS = Object.keys(ASL_DICTIONARY).filter((k) => k.length > 1);

