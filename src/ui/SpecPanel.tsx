import { useState } from 'react';
import type { KikoData, StateDef } from '../runtime/kikoRuntime';

const fmt = (o: object) => Object.entries(o).map(([k, v]) => `${k} ${v}`).join(', ');

export function SpecPanel({ data, state }: { data: KikoData; state: StateDef }) {
  const [copied, setCopied] = useState(false);
  const g = state.glyph ? data.glyphs[state.glyph] : null;
  const e = state.eyes;
  const rows: [string, string][] = [
    ['Trigger', state.trigger ?? ''],
    ['Eyes', `${e.set}${e.blink ? ', blinks' : ', no blinks'}${e.moment ? `, ${e.moment.set} ${e.moment.from} to ${e.moment.to} s` : ''}`],
    ['Glyph', g ? `${g.char}  ${g.meaning}${state.glyphAt ? ` at ${state.glyphAt} s` : ''}${state.glyphOptional ? ' (optional)' : ''}` : 'none'],
    ['Bubble', state.bubble ? `${state.bubbleVariant ?? 'tip'}${state.bubbleOpenAt ? `, opens at ${state.bubbleOpenAt} s` : ''}` : 'no'],
  ];
  if (state.rest) rows.push(['Rest', fmt(state.rest)]);
  if (state.hold) rows.push(['Hold', fmt(state.hold)]);
  rows.push(['Next', fmt(state.next)]);
  rows.push(['Can go to', (data.transitions.allowed[state.id] ?? []).join(', ')]);
  if (state.notes) rows.push(['Notes', state.notes]);

  const copy = async () => {
    await navigator.clipboard.writeText(JSON.stringify(state, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <aside className="spec glass">
      <div className="spec-title">
        <h2>{state.label}</h2>
        <code>{state.id}</code>
      </div>
      <dl>
        {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <button className="btn" onClick={copy}>{copied ? 'Copied' : 'Copy state JSON'}</button>
    </aside>
  );
}
