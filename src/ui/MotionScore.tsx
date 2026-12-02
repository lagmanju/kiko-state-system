import { bobAt, breatheAt, lastKeyTime, sampleTrack, swayAt, type KikoData, type StateDef } from '../runtime/kikoRuntime';

const N = 120;

/** Every channel of a state drawn as a curve over time, with keyframe ticks and a playhead. */
export function MotionScore({ data, state, t }: { data: KikoData; state: StateDef; t: number }) {
  const D = state.type === 'oneShot' ? state.duration ?? state.previewSeconds : state.previewSeconds;
  const rows: { label: string; detail: string; f: (t: number) => number; keys: number[] }[] = [];

  for (const [name, keys] of Object.entries(state.tracks ?? {})) {
    rows.push({ label: name, detail: `${keys.length} keys`, f: (x) => sampleTrack(data.easings, keys, x), keys: keys.map((k) => k[0]) });
  }
  const l = state.loop;
  if (l && state.type !== 'oneShot') {
    const start = state.type === 'loop' ? 0 : lastKeyTime(state.tracks);
    const w = (x: number) => (state.type === 'loop' ? 1 : Math.min(1, Math.max(0, (x - start) / 0.3)));
    if (l.bob) rows.push({ label: 'loop.bob', detail: `${l.bob.amp} / ${l.bob.period}s`, f: (x) => bobAt(l, x) * w(x), keys: [] });
    if (l.sway) rows.push({ label: 'loop.sway', detail: `${l.sway.deg}° / ${l.sway.period}s`, f: (x) => swayAt(l, x) * w(x), keys: [] });
    if (l.breathe) rows.push({ label: 'loop.breathe', detail: `${l.breathe.sy} / ${l.breathe.period}s`, f: (x) => breatheAt(l, x) * w(x), keys: [] });
  }

  const marks: { at: number; label: string }[] = [];
  if (state.glyph) marks.push({ at: state.glyphAt ?? 0, label: `${data.glyphs[state.glyph]?.char ?? state.glyph} enters` });
  if (state.bubble) marks.push({ at: state.bubbleOpenAt ?? 0, label: 'bubble opens' });
  if (state.eyes.moment) marks.push({ at: state.eyes.moment.from, label: `eyes ${state.eyes.moment.set}` });

  const head = Math.min(t, D) / D;
  return (
    <section className="score" aria-label="Motion score">
      <div className="score-head">
        <span>Motion score</span>
        <span className="muted">{D.toFixed(2)} s · {state.type === 'oneShot' ? 'plays once' : state.type === 'loop' ? 'loops' : 'entry, then loops'}</span>
      </div>
      <div className="score-grid">
        <div />
        <div className="score-lane marks" style={{ height: 6 + marks.length * 14 }}>
          {marks.map((m, i) => <span key={m.label} className="mark" style={{ left: `${(m.at / D) * 100}%`, top: 2 + i * 14 }}>{m.label}</span>)}
        </div>
        {rows.map((r) => {
          const ys = Array.from({ length: N + 1 }, (_, i) => r.f((i / N) * D));
          const lo = Math.min(...ys), hi = Math.max(...ys), span = hi - lo || 1;
          const pts = ys.map((y, i) => `${(i / N) * 1000},${20 - ((y - lo) / span) * 16}`).join(' ');
          return [
            <div key={r.label + 'l'} className="score-label"><code>{r.label}</code><span className="muted">{r.detail}</span></div>,
            <div key={r.label + 'c'} className="score-lane">
              <svg viewBox="0 0 1000 24" preserveAspectRatio="none">
                <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                {r.keys.map((k, i) => <line key={i} x1={(k / D) * 1000} x2={(k / D) * 1000} y1="2" y2="22" className="key" vectorEffect="non-scaling-stroke" />)}
              </svg>
            </div>,
          ];
        })}
        {rows.length === 0 && <><div /><div className="score-lane muted small">No body motion. Eyes and glyph only.</div></>}
        <div className="playhead-wrap"><div className="playhead" style={{ left: `${head * 100}%` }} /></div>
      </div>
    </section>
  );
}
