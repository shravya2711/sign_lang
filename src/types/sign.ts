export type PalmFacing = 'front' | 'back' | 'inward' | 'up' | 'down';

export interface HandPose {
  /** Normalized X (0..1), signer's right hand is on viewer's left (~0.35), signer's left on viewer's right (~0.65) */
  x: number;
  /** Normalized Y (0..1), forehead ~0.22, chin ~0.36, chest ~0.52, waist/rest ~0.72 */
  y: number;
  /** 2.5D depth scale (1.0 normal, >1.0 closer to viewer) */
  scale: number;
  /** Wrist angle in radians (0 = upright, positive = clockwise) */
  wristAngle: number;
  palmFacing: PalmFacing;
  /** Finger curl values [thumb, index, middle, ring, pinky] where 0 = extended, 1 = curled */
  fingers: [number, number, number, number, number];
  /** Finger spread 0..1 */
  spread: number;
  /** Whether thumb tucks across palm */
  thumbAcross?: boolean;
  /** Whether hand is actively engaged in this sign (vs resting) */
  active: boolean;
}

export interface ExpressionPose {
  eyebrows: number; // -1 furrowed .. 0 neutral .. +1 raised
  smile: number; // 0 .. 1
  mouthOpen: number; // 0 .. 1
  headTilt: number; // radians
  headOffsetX: number; // -0.04 .. 0.04
  headOffsetY: number; // -0.03 .. 0.03
}

export interface AvatarKeyframe {
  t: number; // 0..1 normalized progress within the sign
  rightHand: HandPose;
  leftHand: HandPose;
  expression: ExpressionPose;
}

export interface SignDefinition {
  id: string;
  gloss: string;
  label: string;
  category:
    | 'greeting'
    | 'courtesy'
    | 'question'
    | 'pronoun'
    | 'action'
    | 'emotion'
    | 'daily'
    | 'dual-meaning'
    | 'alphabet';
  description: string;
  dualMeaningPairId?: string;
  senseNote?: string;
  durationMs: number;
  keyframes: AvatarKeyframe[];
}

export type NonManualMarker = 'neutral' | 'question-yesno' | 'question-wh' | 'emphatic' | 'warm';

export interface SignSenseOption {
  senseLabel: string;
  gloss: string;
  poseKey: string;
  isFingerspelled: boolean;
  description: string;
  handshapeHint?: 'flat' | 'open' | 'point' | 'fist' | 'c-cup';
  locationHint?: 'forehead' | 'chin' | 'chest' | 'neutral';
  motionHint?: string;
  twoHanded?: boolean;
}

export interface SignToken {
  id: string;
  gloss: string;
  word: string;
  poseKey: string;
  isFingerspelled: boolean;
  durationMs: number;
  description: string;
  senseLabel?: string;
  alternateMeanings?: SignSenseOption[];
  handshapeHint?: string;
  locationHint?: string;
  motionHint?: string;
  twoHanded?: boolean;
}

export type SignLanguageCode = 'ASL' | 'ISL';

export interface SignSequence {
  language?: SignLanguageCode;
  english: string;
  glossSentence: string;
  nonManualMarker: NonManualMarker;
  signs: SignToken[];
}

export interface AlternateInterpretation {
  english: string;
  gloss: string;
  nuance: string;
  confidenceScore?: number;
}

export interface RecognitionResult {
  language?: SignLanguageCode;
  detected: boolean;
  english: string;
  glosses: string[];
  confidence: 'high' | 'medium' | 'low';
  confidenceScore?: number;
  frameQuality?: 'clear' | 'fast-motion' | 'low-light' | 'partial-occlusion' | 'ambiguous';
  observation: string;
  positioningTips?: string[];
  closestMatches?: AlternateInterpretation[];
  isFallbackMatch?: boolean;
  alternateInterpretations?: AlternateInterpretation[];
}

export type ParticipantRole = 'speaker' | 'signer';

export interface ConversationMessage {
  id: string;
  role: ParticipantRole;
  language?: SignLanguageCode;
  timestamp: string;
  english: string;
  glossSentence?: string;
  signs?: SignToken[];
  nonManualMarker?: NonManualMarker;
  observation?: string;
  confidence?: 'high' | 'medium' | 'low';
  alternateInterpretations?: AlternateInterpretation[];
  audioUrl?: string;
  sourceType: 'text' | 'speech' | 'webcam' | 'video-upload';
}
