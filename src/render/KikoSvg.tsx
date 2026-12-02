import geo from '../../data/kiko-geometry.json';
import tokens from '../../data/kiko-tokens.json';
import { evalGlyph, type EyePose, type GlyphPart, type KikoData, type Pose } from '../runtime/kikoRuntime';

const H = geo.characterBounds.height; // 1.0 Kiko height in Figma units
export const VIEWBOX = { x: 250, y: 380, w: 2000, h: 1260 };

// Real art in assets/svg replaces placeholders when a file with the export name exists (docs/05).
const files = import.meta.glob('../../assets/svg/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const file = (name: string) => files[`../../assets/svg/${name}.svg`];
const GLYPH_FILE: Record<GlyphPart['kind'], string> = {
  dot: 'glyph_ellipsis_dot', exclaim: 'glyph_exclaim', question: 'glyph_question', check: 'glyph_check',
  sparkle: 'glyph_sparkle', z: 'glyph_z', arc: 'glyph_listen_arc', arrow: 'glyph_arrow',
};
// Placeholder sizes follow the "draw" notes in kiko-states.json glyphs, in Kiko heights.
const GLYPH_SIZE: Record<GlyphPart['kind'], number> = { dot: 0.035, exclaim: 0.13, question: 0.12, check: 0.1, sparkle: 0.11, z: 0.05, arc: 0.12, arrow: 0.09 };

const P = geo.parts;
const pivotXf = (px: number, py: number, x: number, y: number, rot: number, sx: number, sy: number) =>
  `translate(${px + x * H} ${py + y * H}) rotate(${-rot}) scale(${sx} ${sy}) translate(${-px} ${-py})`;

function Grad({ id, stops }: { id: string; stops: (string | number)[][] }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      {stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c as string} />)}
    </linearGradient>
  );
}

function Eye({ part, pose, data }: { part: typeof P.eyeL; pose: EyePose; data: KikoData }) {
  const [px, py] = part.pivot;
  const xf = pivotXf(px, py, pose.x, pose.y, 0, pose.sx, pose.sy);
  const url = file(`kiko_eye_${pose.set}`);
  if (pose.shape === 'oval') {
    return url
      ? <image href={url} x={part.offset[0]} y={part.offset[1]} width={part.size[0]} height={part.size[1]} transform={xf} />
      : <path d={part.path} transform={`${xf} translate(${part.offset[0]} ${part.offset[1]})`} fill="url(#g-eye)" />;
  }
  const def = data.eyeSets[pose.set];
  const w = (def.arcWidth ?? 0.11) * H, d = (def.arcDepth ?? 0.04) * H;
  const bend = pose.shape === 'arcUp' ? -2 * d : 2 * d;
  const ctr = pose.shape === 'arcUp' ? d / 2 : -d / 2; // keep the arc centered on the eye pivot
  if (url) return <image href={url} x={px - w / 2} y={py - w / 2} width={w} height={w} transform={xf} />;
  return (
    <path d={`M ${px - w / 2} ${py + ctr} Q ${px} ${py + ctr + bend} ${px + w / 2} ${py + ctr}`} transform={xf}
      fill="none" stroke="url(#g-eye)" strokeWidth={(def.strokeWidth ?? 0.022) * H} strokeLinecap="round" />
  );
}

function GlyphShape({ p }: { p: GlyphPart }) {
  const sz = GLYPH_SIZE[p.kind];
  const url = file(GLYPH_FILE[p.kind]);
  if (url) {
    const clip = p.kind === 'check' ? `inset(0 ${100 - p.draw * 100}% 0 0)` : undefined;
    return <image href={url} x={-sz / 2} y={-sz / 2} width={sz} height={sz} style={{ clipPath: clip }} />;
  }
  const st = { fill: 'none', stroke: tokens.color.glyph, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (p.kind) {
    case 'dot': return <circle r={sz / 2} fill={tokens.color.glyph} />;
    case 'exclaim': return <g fill={tokens.color.glyph}><rect x={-0.015} y={-0.065} width={0.03} height={0.085} rx={0.015} /><circle cy={0.05} r={0.017} /></g>;
    case 'question': return <g><path d="M -0.028 -0.03 A 0.03 0.03 0 1 1 0.012 -0.002 Q 0 0.006 0 0.022" {...st} strokeWidth={0.026} /><circle cy={0.055} r={0.015} fill={tokens.color.glyph} /></g>;
    case 'check': return <path d="M -0.05 0 L -0.015 0.035 L 0.05 -0.04" {...st} strokeWidth={0.03} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p.draw} />;
    case 'sparkle': {
      const r = sz / 2, i = r * 0.32;
      return <path d={`M 0 ${-r} L ${i} ${-i} L ${r} 0 L ${i} ${i} L 0 ${r} L ${-i} ${i} L ${-r} 0 L ${-i} ${-i} Z`} fill={tokens.color.glyph} strokeLinejoin="round" />;
    }
    case 'z': return <path d="M -0.02 -0.022 H 0.02 L -0.02 0.022 H 0.02" {...st} strokeWidth={0.011} />;
    case 'arc': {
      const r = 0.03 + 0.024 * p.index, a = 0.75;
      // Arcs share a center at the anchor so they stay concentric as each one scales out, drawn as ")))".
      return <path d={`M ${r * Math.cos(a)} ${-r * Math.sin(a)} A ${r} ${r} 0 0 1 ${r * Math.cos(a)} ${r * Math.sin(a)}`} {...st} strokeWidth={0.014} />;
    }
    case 'arrow': return <path d="M -0.04 0 H 0.04 M 0.015 -0.025 L 0.04 0 L 0.015 0.025" {...st} strokeWidth={0.022} />;
  }
}

export function KikoSvg({ pose, data }: { pose: Pose; data: KikoData }) {
  const b = pose.body;
  const [bpx, bpy] = P.body.pivot;
  const [hpx, hpy] = geo.groups.hat.pivot;
  const sh = geo.anchors.shadow, gl = geo.anchors.glow, ga = geo.anchors.glyph.point;
  // Glyph follows body position and scale, not squash or rotation (docs/04 rule 3).
  const gx = bpx + (ga[0] - bpx) * b.scale + b.x * H;
  const gy = bpy + (ga[1] - bpy) * b.scale + b.y * H;
  const glyphDef = pose.glyph.id ? data.glyphs[pose.glyph.id] : null;

  return (
    <svg viewBox={`${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.w} ${VIEWBOX.h}`} width="100%" height="100%" role="img" aria-label="Kiko">
      <defs>
        <Grad id="g-body" stops={geo.gradients.body.stops} />
        <Grad id="g-crown" stops={geo.gradients.crown.stops} />
        <Grad id="g-band" stops={geo.gradients.band.stops} />
        <Grad id="g-eye" stops={geo.gradients.eye.stops} />
        <radialGradient id="g-glow"><stop offset="0" stopColor={gl.color} stopOpacity="0.9" /><stop offset="1" stopColor={gl.color} stopOpacity="0" /></radialGradient>
        <filter id="f-shadow" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation={sh.blur} /></filter>
        <filter id="f-glyph" x="-100%" y="-100%" width="300%" height="300%">
          <feDropShadow dx="0" dy="0" stdDeviation={tokens.glow.blur * 0.8} floodColor={tokens.color.glyphOutline} floodOpacity={tokens.glow.opacity} />
        </filter>
      </defs>

      <ellipse cx={sh.center[0]} cy={sh.center[1]} rx={sh.rx} ry={sh.ry} fill={sh.color} filter="url(#f-shadow)"
        opacity={sh.opacity * pose.shadow.opacity} transform={`translate(${sh.center[0]} ${sh.center[1]}) scale(${pose.shadow.sx} 1) translate(${-sh.center[0]} ${-sh.center[1]})`} />
      <circle cx={gl.center[0] + b.x * H} cy={gl.center[1] + b.y * H} r={gl.radius} fill="url(#g-glow)" opacity={pose.glow.opacity} />

      <g transform={pivotXf(bpx, bpy, b.x, b.y, b.rot, b.sx * b.scale, b.sy * b.scale)} opacity={b.opacity}
        style={{ filter: b.saturation < 1 ? `saturate(${b.saturation})` : undefined }}>
        <path d={P.body.path} transform={`translate(${P.body.offset[0]} ${P.body.offset[1]})`} fill="url(#g-body)" />
        <g transform={pivotXf(hpx, hpy, 0, pose.hat.y, pose.hat.rot, 1, 1)}>
          <path d={P['hat.band'].path} transform={`translate(${P['hat.band'].offset[0]} ${P['hat.band'].offset[1]})`} fill="url(#g-band)" />
          <path d={P['hat.crown'].path} transform={`translate(${P['hat.crown'].offset[0]} ${P['hat.crown'].offset[1]})`} fill="url(#g-crown)" />
        </g>
        <Eye part={P.eyeL} pose={pose.eyeL} data={data} />
        <Eye part={P.eyeR} pose={pose.eyeR} data={data} />
      </g>

      {glyphDef && (
        <g transform={`translate(${gx} ${gy})`} opacity={pose.glyph.opacity} filter="url(#f-glyph)">
          <g transform={`scale(${H})`}>
            {evalGlyph(data.easings, pose.glyph.id!, glyphDef, pose.glyph.t, pose.glyph.burst).map((p) => (
              <g key={`${p.kind}${p.index}`} transform={`translate(${p.x} ${p.y}) rotate(${-p.rot}) scale(${p.s})`} opacity={p.opacity}>
                <GlyphShape p={p} />
              </g>
            ))}
          </g>
        </g>
      )}
    </svg>
  );
}
