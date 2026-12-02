// Kiko runtime: interprets data/kiko-states.json exactly as described in
// docs/03_MOTION_SPEC.md "Runtime semantics". No DOM, no React, no libraries,
// so it can be ported to C# line by line. Distances are in Kiko-height units,
// rotation in degrees (positive = counterclockwise), y positive = down.

// ---------- Types (mirror kiko-states.json) ----------

export type Key = [number, number, string?];
export type Tracks = Record<string, Key[]>;

export interface LoopDef {
  bob?: { amp: number; period: number };
  sway?: { deg: number; period: number };
  breathe?: { sy: number; period: number };
  glow?: { opacityMin: number; opacityMax: number; period: number };
}

export interface EyeSideDef { scaleX?: number; scaleY?: number; offset?: [number, number] }
export interface EyeSetDef extends EyeSideDef {
  shape: 'oval' | 'arcUp' | 'arcDown';
  strokeWidth?: number;
  arcWidth?: number;
  arcDepth?: number;
  left?: EyeSideDef;
  right?: EyeSideDef;
}

export interface StateEyes {
  set: string;
  blink: boolean;
  blinkIntervalScale?: number;
  moment?: { set: string; from: number; to: number };
  override?: { scaleY?: number };
  drift?: { amp: number; period: number };
}

export interface StateDef {
  id: string;
  label: string;
  type: 'loop' | 'oneShot' | 'entryThenLoop';
  duration?: number;
  trigger?: string;
  eyes: StateEyes;
  glyph: string | null;
  glyphAt?: number;
  glyphBurst?: number;
  glyphOptional?: boolean;
  bubble: boolean;
  bubbleOpenAt?: number;
  bubbleVariant?: string;
  bubbleTextDefault?: string;
  rest?: { scale?: number; opacity?: number; rot?: number; saturation?: number; x?: number; y?: number };
  hold?: Record<string, number>;
  tracks?: Tracks;
  loop?: LoopDef;
  previewSeconds: number;
  notes?: string;
  next: Record<string, string | number>;
}

export interface EasingDef {
  cubicBezier?: [number, number, number, number];
  spring?: { stiffness: number; damping: number; mass: number };
}

export interface GlyphDef { char: string; meaning: string; draw?: string; motion: Record<string, any> & { type: string } }

export interface KikoData {
  easings: Record<string, EasingDef>;
  defaults: {
    blink: { intervalMin: number; intervalMax: number; close: number; hold: number; open: number; doubleBlinkChance: number; eyeOffsetSeconds: number };
    hatFollowThrough: { loopPhaseLagSeconds: number; loopRotMultiplier: number; loopRotLagSeconds: number };
    shadow: { scaleWithHeight: number; opacityWithHeight: number };
    autoSleepSeconds: number;
  };
  eyeSets: Record<string, EyeSetDef>;
  glyphs: Record<string, GlyphDef>;
  states: StateDef[];
  transitions: {
    loopBlendSeconds: number;
    glyphExitSeconds: number;
    bubbleKeepsOpenBetween: string[];
    nonInterruptible: string[];
    safetyOverride: { state: string; mayInterrupt: string[] };
    allowed: Record<string, string[]>;
  };
}

export interface EyePose { set: string; shape: EyeSetDef['shape']; x: number; y: number; sx: number; sy: number }
export interface Pose {
  body: { x: number; y: number; rot: number; sx: number; sy: number; opacity: number; scale: number; saturation: number };
  hat: { y: number; rot: number };
  eyeL: EyePose;
  eyeR: EyePose;
  shadow: { sx: number; opacity: number };
  glow: { opacity: number };
  glyph: { id: string | null; t: number; opacity: number; burst: number };
  bubble: { open: boolean; t: number; variant?: string };
}

// ---------- Constants not (yet) in the JSON ----------

const ENTRY_LOOP_FADE = 0.3; // spec rule 5
const EYE_SWAP_TIME = 0.09; // eye set swaps at the midpoint of the 0.18 s blend (rule 9)
const EYE_SWAP_HALF = 0.06; // close 0.06 s, swap, reopen 0.06 s
const SPRING_SETTLE = 2.0; // seconds after which a spring segment counts as settled
const BUBBLE_CLOSE = 0.18; // docs/07 close duration

// ---------- Easing ----------

export function cubicBezier(x1: number, y1: number, x2: number, y2: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  let t = x;
  for (let i = 0; i < 8; i++) {
    const err = sx(t) - x;
    if (Math.abs(err) < 1e-6) return ((ay * t + by) * t + cy) * t;
    const d = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(d) < 1e-6) break;
    t -= err / d;
  }
  let lo = 0, hi = 1;
  t = x;
  for (let i = 0; i < 30; i++) {
    if (sx(t) < x) lo = t; else hi = t;
    t = (lo + hi) / 2;
  }
  return ((ay * t + by) * t + cy) * t;
}

/** Damped spring from 0 to 1, evaluated in real seconds since the segment started. */
export function springValue(s: { stiffness: number; damping: number; mass: number }, t: number): number {
  if (t <= 0) return 0;
  if (t >= SPRING_SETTLE) return 1;
  const w0 = Math.sqrt(s.stiffness / s.mass);
  const zeta = s.damping / (2 * Math.sqrt(s.stiffness * s.mass));
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
  }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
}

/** Progress 0..1 (may overshoot) for an ease, given elapsed time in a segment of length dur. */
export function easeProgress(easings: Record<string, EasingDef>, name: string, elapsed: number, dur: number): number {
  const e = easings[name] ?? easings.linear;
  if (e?.spring) return springValue(e.spring, elapsed);
  const u = dur <= 0 ? 1 : Math.min(1, Math.max(0, elapsed / dur));
  const b = e?.cubicBezier ?? [0, 0, 1, 1];
  return cubicBezier(b[0], b[1], b[2], b[3], u);
}

/** Rule 1: ease on key i eases into key i. Hold first/last values outside the range. */
export function sampleTrack(easings: Record<string, EasingDef>, keys: Key[], t: number): number {
  if (t <= keys[0][0]) return keys[0][1];
  const last = keys.length - 1;
  for (let i = 1; i <= last; i++) {
    const [t1, v1, ease = 'linear'] = keys[i];
    const [t0, v0] = keys[i - 1];
    // A spring into the last key keeps settling after its key time (rule 2).
    if (t <= t1 || (i === last && easings[ease]?.spring)) {
      return v0 + (v1 - v0) * easeProgress(easings, ease, t - t0, t1 - t0);
    }
  }
  return keys[last][1];
}

export function lastKeyTime(tracks: Tracks | undefined): number {
  let m = 0;
  for (const k in tracks ?? {}) for (const key of tracks![k]) m = Math.max(m, key[0]);
  return m;
}

// ---------- Loops (rule 3) ----------

const TAU = Math.PI * 2;
export const bobAt = (l: LoopDef, t: number) => (l.bob ? l.bob.amp * Math.sin((TAU * t) / l.bob.period) : 0);
export const swayAt = (l: LoopDef, t: number) => (l.sway ? l.sway.deg * Math.sin((TAU * t) / l.sway.period + 0.7) : 0);
export const breatheAt = (l: LoopDef, t: number) => (l.breathe ? l.breathe.sy * Math.sin((TAU * t) / l.breathe.period) : 0);

// ---------- Glyph motion (docs/04) ----------

export type GlyphPartKind = 'dot' | 'exclaim' | 'question' | 'check' | 'sparkle' | 'z' | 'arc' | 'arrow';
export interface GlyphPart { kind: GlyphPartKind; x: number; y: number; rot: number; s: number; opacity: number; draw: number; index: number }

// shortcut: sparkle burst positions are not in the JSON yet (relative to the glyph anchor), add a schema field if the team wants to tune them.
const SPARKLE_BURST: [number, number][] = [[0, 0], [-0.78, 0.12], [0.2, 0.52], [-0.42, -0.1]];
const SPARKLE_STAGGER = 0.12;

function piecewise(easings: Record<string, EasingDef>, times: number[], values: number[], t: number, ease = 'out'): number {
  const keys: Key[] = times.map((tt, i) => [tt, values[i], i ? ease : undefined]);
  return sampleTrack(easings, keys, t);
}

/** Parts to draw for a glyph, t seconds after it entered. Positions are relative to the glyph anchor. */
export function evalGlyph(easings: Record<string, EasingDef>, id: string, def: GlyphDef, t: number, burst = 1): GlyphPart[] {
  const m = def.motion;
  const part = (kind: GlyphPartKind, o: Partial<GlyphPart> = {}): GlyphPart => ({ kind, x: 0, y: 0, rot: 0, s: 1, opacity: 1, draw: 1, index: 0, ...o });
  const fadeIn = Math.min(1, t / 0.12);
  const cycle = (tt: number, period: number) => (((tt % period) + period) % period) / period;

  switch (m.type) {
    case 'staggerBounce': // ellipsis: draw spec "three dots, diameter 0.035, gap 0.018"
      return [0, 1, 2].map((i) => {
        const p = cycle(t - i * m.stagger, m.period);
        const up = p < 0.3 ? Math.sin((Math.PI * p) / 0.3) : 0;
        return part('dot', { index: i, x: (i - 1) * (0.035 + 0.018), y: -m.amp * up, opacity: fadeIn });
      });
    case 'popShake': {
      const popEnd = m.popTimes[m.popTimes.length - 1];
      let s = piecewise(easings, m.popTimes, m.popScale, t);
      let rot = 0;
      const u = (t - popEnd) / m.shakeDuration;
      if (u > 0 && u < 1) rot = m.shakeDeg * Math.sin(TAU * m.shakeCycles * u) * (1 - u);
      const tp = t - popEnd - m.shakeDuration;
      if (tp > 0) s *= 1 + (m.pulseScale - 1) * (0.5 - 0.5 * Math.cos((TAU * tp) / m.pulsePeriod));
      return [part('exclaim', { s, rot })];
    }
    case 'wobble':
      return [part('question', { rot: m.rotDeg * Math.sin((TAU * t) / m.period), y: m.bob * Math.sin((TAU * t) / m.period), opacity: fadeIn, s: 0.6 + 0.4 * fadeIn })];
    case 'drawOn': {
      const draw = easeProgress(easings, m.ease ?? 'out', t, m.duration);
      const fadeStart = m.duration + m.hold;
      const opacity = t < fadeStart ? 1 : Math.max(0, 1 - (t - fadeStart) / m.fadeOut);
      return [part('check', { draw, opacity })];
    }
    case 'twinkle': {
      const end = m.times[m.times.length - 1];
      const parts: GlyphPart[] = [];
      for (let i = 0; i < Math.min(burst, SPARKLE_BURST.length); i++) {
        const tt = t - i * SPARKLE_STAGGER;
        if (tt < 0 || tt > end) continue;
        parts.push(part('sparkle', { index: i, x: SPARKLE_BURST[i][0], y: SPARKLE_BURST[i][1], s: piecewise(easings, m.times, m.scale, tt), rot: (m.rotDeg * tt) / end }));
      }
      return parts;
    }
    case 'driftUp':
      return [0, 1, 2].flatMap((i) => {
        const tt = t - i * m.stagger;
        if (tt < 0) return [];
        const p = cycle(tt, m.period);
        return [part('z', { index: i, x: i * 0.035, y: -m.rise * p - i * 0.02, s: 0.7 + i * 0.2, opacity: m.fade ? Math.sin(Math.PI * p) : 1 })];
      });
    case 'pulseOut':
      return [0, 1, 2].map((i) => {
        const p = cycle(t - i * m.stagger, m.period);
        return part('arc', { index: i, s: 1 + 0.12 * p, opacity: fadeIn * (0.35 + 0.65 * (1 - p)) });
      });
    case 'nudge':
      return [part('arrow', { x: m.amp * (0.5 + 0.5 * Math.sin((TAU * t) / m.period)), opacity: fadeIn })];
    default:
      return [];
  }
}

// ---------- Body evaluation (rules 4 to 7) ----------

interface BodyEval {
  body: Pose['body'];
  hat: Pose['hat'];
  shadow: Pose['shadow'];
  glow: Pose['glow'];
  eyeMul: { x: number; y: number; sy: number };
}

const ADD = new Set(['x', 'y', 'rot']);

function evalBody(data: KikoData, s: StateDef, t: number): BodyEval {
  const r = s.rest ?? {};
  const body = { x: r.x ?? 0, y: r.y ?? 0, rot: r.rot ?? 0, sx: 1, sy: 1, opacity: r.opacity ?? 1, scale: r.scale ?? 1, saturation: r.saturation ?? 1 };
  const hat = { y: 0, rot: 0 };
  const eyeMul = { x: 1, y: 1, sy: 1 };
  const over: Record<string, number> = {}; // shadow/glow tracks override the automatic values
  const tracks = s.tracks ?? {};

  const apply = (path: string, v: number) => {
    const [target, prop] = path.split('.');
    if (target === 'shadow' || target === 'glow') { over[path] = v; return; }
    // eyes.x / eyes.y scale the eye set offset (0 = centered, 1 = full look), eyes.sy multiplies height.
    if (target === 'eyes') { (eyeMul as any)[prop] *= v; return; }
    const obj: any = target === 'hat' ? hat : body;
    if (ADD.has(prop)) obj[prop] += v;
    else if (prop === 's') { obj.sx *= v; obj.sy *= v; }
    else obj[prop] *= v;
  };

  // A held value is where the entry track lands, so a track on the same property replaces it.
  for (const k in s.hold ?? {}) if (!tracks[k]) apply(k, s.hold![k]);
  for (const k in tracks) apply(k, sampleTrack(data.easings, tracks[k], t));

  let glowLoop = 0;
  if (s.loop && s.type !== 'oneShot') {
    const w = s.type === 'loop' ? 1 : Math.min(1, Math.max(0, (t - lastKeyTime(s.tracks)) / ENTRY_LOOP_FADE));
    const l = s.loop;
    const br = breatheAt(l, t) * w;
    body.y += bobAt(l, t) * w;
    body.rot += swayAt(l, t) * w;
    body.sy *= 1 + br;
    body.sx *= 1 - 0.5 * br;
    const hf = data.defaults.hatFollowThrough;
    hat.y += (bobAt(l, t - hf.loopPhaseLagSeconds) - bobAt(l, t)) * w;
    hat.rot += hf.loopRotMultiplier * swayAt(l, t - hf.loopRotLagSeconds) * w;
    if (l.glow) glowLoop = l.glow.opacityMin + (l.glow.opacityMax - l.glow.opacityMin) * (0.5 + 0.5 * Math.sin((TAU * t) / l.glow.period));
  }

  const h = -(body.y - (r.y ?? 0)); // height above rest, up is positive
  const sh = data.defaults.shadow;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const shadow = {
    sx: (over['shadow.sx'] ?? clamp(1 + sh.scaleWithHeight * h, 0, 2)) * body.scale,
    opacity: over['shadow.opacity'] ?? clamp(1 + sh.opacityWithHeight * h, 0, 1),
  };
  return { body, hat, shadow, glow: { opacity: over['glow.opacity'] ?? glowLoop }, eyeMul };
}

function lerpBody(a: BodyEval, b: BodyEval, k: number): BodyEval {
  const L = (x: number, y: number) => x + (y - x) * k;
  const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180; // never spin back a full turn
  const ab = a.body, bb = b.body;
  return {
    body: { x: L(ab.x, bb.x), y: L(ab.y, bb.y), rot: L(wrap(ab.rot), bb.rot), sx: L(ab.sx, bb.sx), sy: L(ab.sy, bb.sy), opacity: L(ab.opacity, bb.opacity), scale: L(ab.scale, bb.scale), saturation: L(ab.saturation, bb.saturation) },
    hat: { y: L(a.hat.y, b.hat.y), rot: L(a.hat.rot, b.hat.rot) },
    shadow: { sx: L(a.shadow.sx, b.shadow.sx), opacity: L(a.shadow.opacity, b.shadow.opacity) },
    glow: { opacity: L(a.glow.opacity, b.glow.opacity) },
    eyeMul: b.eyeMul,
  };
}

// ---------- Runtime ----------

export class KikoRuntime {
  timeScale = 1;
  /** When true, one-shots advance to next.default and idle auto-sleeps. The state viewer turns this off to hold poses. */
  autoAdvance: boolean;

  private now = 0;
  private state: StateDef;
  private enteredAt = 0;
  private prev: { state: StateDef; time: number } | null = null;
  private prevEyeSet: string | null = null;
  private pending: string | null = null;
  private finished = false;

  private glyphId: string | null = null;
  private glyphEnterAt = 0;
  private glyphExit: { id: string; t0: number; enteredAt: number } | null = null;

  private bubbleOpenAt: number | null = null;
  private bubbleClosedAt = -1e9;
  private bubbleVariant: string | undefined;

  private nextBlinkAt = 0;
  private blinkAt = -1e9;
  private doubleBlink = false;

  readonly data: KikoData;
  private rng: () => number;

  constructor(data: KikoData, opts: { initial?: string; autoAdvance?: boolean; rng?: () => number } = {}) {
    this.data = data;
    this.rng = opts.rng ?? Math.random;
    this.autoAdvance = opts.autoAdvance ?? true;
    this.state = this.get(opts.initial ?? data.states[0].id);
    this.enter(this.state.id, true);
  }

  get(id: string): StateDef {
    const s = this.data.states.find((x) => x.id === id);
    if (!s) throw new Error(`Unknown Kiko state: ${id}`);
    return s;
  }
  get stateId() { return this.state.id; }
  get stateTime() { return this.now - this.enteredAt; }
  get queued() { return this.pending; }

  /** Jump to a state immediately (viewer controls). */
  setState(id: string) { this.pending = null; this.enter(id, false); }

  /** Ask for a state the way the app would: one-shots finish first, except the safety override. */
  request(id: string): 'entered' | 'queued' | 'rejected' {
    const tr = this.data.transitions;
    const cur = this.state.id;
    if (id === tr.safetyOverride.state && cur === 'dismiss') return 'rejected';
    const locked = tr.nonInterruptible.includes(cur) && !this.finished;
    if (locked && !(id === tr.safetyOverride.state && tr.safetyOverride.mayInterrupt.includes(cur))) {
      this.pending = id;
      return 'queued';
    }
    this.pending = null;
    this.enter(id, false);
    return 'entered';
  }

  private enter(id: string, first: boolean) {
    const next = this.get(id);
    const t = this.stateTime;
    this.prevEyeSet = first ? null : this.eyeSetAt(this.state, t);
    this.prev = first || next.type === 'oneShot' ? null : { state: this.state, time: t };

    // Glyph: the old one exits before the new one enters (docs/04 rule 2).
    const exitS = this.data.transitions.glyphExitSeconds;
    const showing = this.currentGlyph();
    const keepGlyph = showing && showing.id === next.glyph && next.type !== 'oneShot';
    this.glyphExit = showing && !keepGlyph ? { id: showing.id, t0: this.now, enteredAt: this.now - showing.t } : null;
    if (!keepGlyph) {
      this.glyphId = next.glyph;
      this.glyphEnterAt = this.now + Math.max(next.glyphAt ?? 0, this.glyphExit ? exitS : 0);
    }

    // Bubble stays open between tip, lookAt, careful, unsure; only its content changes.
    const keep = this.data.transitions.bubbleKeepsOpenBetween;
    const wasOpen = this.bubbleOpenAt !== null && this.now >= this.bubbleOpenAt;
    if (next.bubble) {
      if (!(wasOpen && keep.includes(this.state.id) && keep.includes(next.id))) this.bubbleOpenAt = this.now + (next.bubbleOpenAt ?? 0);
      this.bubbleVariant = next.bubbleVariant ?? 'tip';
    } else {
      if (wasOpen) this.bubbleClosedAt = this.now;
      this.bubbleOpenAt = null;
    }

    this.state = next;
    this.enteredAt = this.now;
    this.finished = false;
    this.scheduleBlink();
  }

  private currentGlyph(): { id: string; t: number } | null {
    if (this.glyphExit && this.now - this.glyphExit.t0 < this.data.transitions.glyphExitSeconds) return { id: this.glyphExit.id, t: this.now - this.glyphExit.enteredAt };
    if (this.glyphId && this.now >= this.glyphEnterAt) return { id: this.glyphId, t: this.now - this.glyphEnterAt };
    return null;
  }

  private scheduleBlink() {
    const b = this.data.defaults.blink;
    const scale = this.state.eyes.blinkIntervalScale ?? 1;
    this.nextBlinkAt = this.now + (b.intervalMin + this.rng() * (b.intervalMax - b.intervalMin)) * scale;
  }

  update(dt: number): Pose {
    this.now += Math.max(0, dt) * this.timeScale;
    const s = this.state;
    const t = this.stateTime;

    if (s.type === 'oneShot' && t >= (s.duration ?? 0) && !this.finished) {
      this.finished = true;
      const to = this.pending ?? (this.autoAdvance ? (s.next.default as string) : null);
      this.pending = null;
      if (to) this.enter(to, false);
    } else if (this.autoAdvance && s.id === 'idle' && t >= Number(s.next.afterIdleSeconds ?? this.data.defaults.autoSleepSeconds)) {
      this.enter(String(s.next.to ?? 'dismiss'), false);
    }

    if (this.now >= this.nextBlinkAt) {
      if (this.canBlink()) {
        this.blinkAt = this.now;
        this.doubleBlink = this.rng() < this.data.defaults.blink.doubleBlinkChance;
      }
      this.scheduleBlink();
    }
    return this.pose();
  }

  private canBlink() {
    const set = this.data.eyeSets[this.eyeSetAt(this.state, this.stateTime)];
    return this.state.eyes.blink && this.state.type !== 'oneShot' && set?.shape === 'oval';
  }

  private eyeSetAt(s: StateDef, t: number): string {
    if (s === this.state && this.prevEyeSet && this.prevEyeSet !== s.eyes.set && t < EYE_SWAP_TIME) return this.prevEyeSet;
    const m = s.eyes.moment;
    return m && t >= m.from && t < m.to ? m.set : s.eyes.set;
  }

  /** Eye scaleY factor: quick close around each eye set swap (rule 9). */
  private swapDip(t: number): number {
    const s = this.state;
    const swaps: number[] = [];
    if (this.prevEyeSet && this.prevEyeSet !== s.eyes.set) swaps.push(EYE_SWAP_TIME);
    if (s.eyes.moment) swaps.push(s.eyes.moment.from, s.eyes.moment.to);
    let f = 1;
    for (const ts of swaps) {
      const d = Math.abs(t - ts);
      if (d < EYE_SWAP_HALF) f = Math.min(f, 0.1 + 0.9 * (d / EYE_SWAP_HALF));
    }
    return f;
  }

  /** Blink curve for one eye, tau seconds after the blink started (rule 8). */
  private blinkFactor(tau: number): number {
    const b = this.data.defaults.blink;
    const one = (x: number) => {
      if (x < 0) return 1;
      if (x < b.close) return 1 - 0.9 * (x / b.close);
      if (x < b.close + b.hold) return 0.1;
      if (x < b.close + b.hold + b.open) return 0.1 + 0.9 * ((x - b.close - b.hold) / b.open);
      return 1;
    };
    const len = b.close + b.hold + b.open;
    return Math.min(one(tau), this.doubleBlink ? one(tau - len) : 1);
  }

  pose(): Pose {
    const s = this.state;
    const t = this.stateTime;
    let ev = evalBody(this.data, s, t);
    const blend = this.data.transitions.loopBlendSeconds;
    if (this.prev && t < blend) ev = lerpBody(evalBody(this.data, this.prev.state, this.prev.time + t), ev, t / blend);

    // Eyes
    const setId = this.eyeSetAt(s, t);
    const set = this.data.eyeSets[setId] ?? this.data.eyeSets.open;
    const dip = this.swapDip(t);
    const blinkOn = s.eyes.blink && set.shape === 'oval';
    const tau = this.now - this.blinkAt;
    const eye = (side: 'left' | 'right'): EyePose => {
      const sub = set[side] ?? {};
      const off = sub.offset ?? set.offset ?? [0, 0];
      let sy = sub.scaleY ?? set.scaleY ?? 1;
      if (set.shape === 'oval' && s.eyes.override?.scaleY !== undefined) sy = s.eyes.override.scaleY;
      const drift = s.eyes.drift ? s.eyes.drift.amp * Math.sin((TAU * t) / s.eyes.drift.period) : 0;
      const blink = blinkOn ? this.blinkFactor(side === 'left' ? tau : tau - this.data.defaults.blink.eyeOffsetSeconds) : 1;
      return { set: setId, shape: set.shape, x: off[0] * ev.eyeMul.x + drift, y: off[1] * ev.eyeMul.y, sx: sub.scaleX ?? set.scaleX ?? 1, sy: sy * ev.eyeMul.sy * dip * blink };
    };

    const g = this.currentGlyph();
    const exiting = this.glyphExit && g?.id === this.glyphExit.id && this.now - this.glyphExit.t0 < this.data.transitions.glyphExitSeconds;
    const glyph = g
      ? { id: g.id, t: g.t, opacity: exiting ? 1 - (this.now - this.glyphExit!.t0) / this.data.transitions.glyphExitSeconds : 1, burst: exiting ? 1 : s.glyphBurst ?? 1 }
      : { id: null, t: 0, opacity: 0, burst: 1 };

    const open = this.bubbleOpenAt !== null && this.now >= this.bubbleOpenAt;
    const bubble = open
      ? { open: true, t: this.now - this.bubbleOpenAt!, variant: this.bubbleVariant }
      : { open: false, t: Math.min(this.now - this.bubbleClosedAt, BUBBLE_CLOSE + 1), variant: this.bubbleVariant };

    return { body: ev.body, hat: ev.hat, eyeL: eye('left'), eyeR: eye('right'), shadow: ev.shadow, glow: ev.glow, glyph, bubble };
  }
}
