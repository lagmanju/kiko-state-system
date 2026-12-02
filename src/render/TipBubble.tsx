import geo from '../../data/kiko-geometry.json';
import tokens from '../../data/kiko-tokens.json';
import { springValue, type KikoData, type Pose } from '../runtime/kikoRuntime';
import { VIEWBOX } from './KikoSvg';

// docs/07: sizes are px at a 1080 px tall reference, so 1 ref px = 100/1080 cqh of the stage.
const u = (px: number) => `${(px * 100) / 1080}cqh`;
const CLOSE = 0.18;
const CHIP: Record<string, string> = {
  tip: tokens.color.navy, warning: tokens.color.warning, question: tokens.color.lavender,
  progress: tokens.color.lavender, success: tokens.color.success,
};

export function TipBubble({ pose, data, text, chip }: { pose: Pose['bubble']; data: KikoData; text: string; chip: string }) {
  if (!pose.open && pose.t >= CLOSE) return null;
  const [tx, ty] = geo.anchors.bubbleTail.point;
  let scale = 1, opacity = 1, dx = 0, dy = 0;
  if (pose.open) {
    const sp = springValue(data.easings.spring.spring!, pose.t);
    scale = 0.4 + 0.6 * sp;
    opacity = Math.min(1, pose.t / 0.17);
    dx = -90 * (1 - sp);
    dy = 70 * (1 - sp) + 5 * Math.sin((2 * Math.PI * pose.t) / 2.6 + 1.2);
  } else {
    const k = pose.t / CLOSE;
    scale = 1 - 0.2 * k;
    opacity = 1 - k;
  }
  const shown = pose.open ? Math.floor(pose.t * tokens.motionTokens.typewriterCharsPerSecond) : text.length;

  return (
    <div
      className="bubble"
      style={{
        left: `${((tx - VIEWBOX.x) / VIEWBOX.w) * 100}%`,
        bottom: `${100 - ((ty - VIEWBOX.y) / VIEWBOX.h) * 100}%`,
        opacity,
        // Sit clear of the glyph anchor (top-right of the hat) so ! and ? stay readable.
        transform: `translate(${u(150 + dx)}, ${u(10 + dy)}) scale(${scale})`,
        maxWidth: u(520),
        padding: `${u(26)} ${u(40)} ${u(30)} ${u(34)}`,
        borderRadius: u(tokens.radius.bubble),
        background: tokens.glass.fill,
        border: `${tokens.glass.strokeWidth}px solid ${tokens.glass.stroke}`,
        boxShadow: tokens.glass.shadow,
        backdropFilter: `blur(${tokens.glass.blur}px)`,
        WebkitBackdropFilter: `blur(${tokens.glass.blur}px)`,
      }}
      aria-live="polite"
    >
      <span className="chip" style={{ background: CHIP[pose.variant ?? 'tip'] ?? tokens.color.navy, fontSize: u(tokens.type.chip.size), fontWeight: tokens.type.chip.weight, padding: `${u(6)} ${u(18)}`, borderRadius: u(tokens.radius.chip), marginBottom: u(10) }}>
        {chip}
      </span>
      <p style={{ fontSize: u(tokens.type.tipBody.size), lineHeight: u(tokens.type.tipBody.lineHeight), fontWeight: tokens.type.tipBody.weight, color: tokens.type.tipBody.color }}>
        {text.slice(0, shown)}
        <span style={{ visibility: 'hidden' }}>{text.slice(shown)}</span>
      </p>
      <span className="tail" style={{ width: u(26), height: u(26), background: tokens.glass.fill, borderRight: `${tokens.glass.strokeWidth}px solid ${tokens.glass.stroke}`, borderBottom: `${tokens.glass.strokeWidth}px solid ${tokens.glass.stroke}` }} />
    </div>
  );
}
