// Self-check for the runtime. Run: npm test
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KikoRuntime, cubicBezier, sampleTrack, type KikoData, type Pose } from './kikoRuntime.ts';

const data = JSON.parse(readFileSync(new URL('../../data/kiko-states.json', import.meta.url), 'utf8')) as KikoData;
const finite = (p: Pose) => JSON.stringify(p, (_k, v) => {
  if (typeof v === 'number') assert.ok(Number.isFinite(v), 'non-finite pose value');
  return v;
});

// Easing basics
assert.equal(cubicBezier(0.22, 1, 0.36, 1, 0), 0);
assert.equal(cubicBezier(0.22, 1, 0.36, 1, 1), 1);
assert.ok(Math.abs(cubicBezier(0, 0, 1, 1, 0.37) - 0.37) < 1e-4);
const keys: [number, number, string?][] = [[0.5, 2], [1, 4, 'linear']];
assert.equal(sampleTrack(data.easings, keys, 0), 2); // hold first
assert.equal(sampleTrack(data.easings, keys, 0.75), 3);
assert.equal(sampleTrack(data.easings, keys, 9), 4); // hold last

// Every state plays for its preview length without bad numbers
for (const s of data.states) {
  const rt = new KikoRuntime(data, { initial: 'idle', autoAdvance: false, rng: () => 0.5 });
  rt.setState(s.id);
  for (let f = 0; f < s.previewSeconds * 60; f++) finite(rt.update(1 / 60));
}

// activate lands at rest
{
  const rt = new KikoRuntime(data, { initial: 'activate', autoAdvance: false });
  const p = rt.update(1.5);
  assert.ok(Math.abs(p.body.y) < 1e-6 && Math.abs(p.body.sx - 1) < 1e-6);
}

// One-shots finish first; careful may interrupt stepDone; nothing interrupts dismiss
{
  const rt = new KikoRuntime(data, { initial: 'stepDone' });
  assert.equal(rt.request('tip'), 'queued');
  rt.update(2);
  assert.equal(rt.stateId, 'tip');
  rt.setState('stepDone');
  assert.equal(rt.request('careful'), 'entered');
  rt.setState('dismiss');
  assert.equal(rt.request('careful'), 'rejected');
}

// Glyph exits before the next enters, and no blinks in closed eye sets
{
  const rt = new KikoRuntime(data, { initial: 'thinking', rng: () => 0 });
  rt.update(1);
  rt.setState('unsure');
  let p = rt.update(0.05);
  assert.equal(p.glyph.id, 'ellipsis');
  p = rt.update(0.2);
  assert.equal(p.glyph.id, 'question');
  rt.setState('dormant');
  for (let f = 0; f < 600; f++) {
    p = rt.update(1 / 60);
    if (rt.stateTime > 0.2) assert.equal(p.eyeL.sy, 1);
  }
}

// Celebrate spin does not unwind on the way back to idle
{
  const rt = new KikoRuntime(data, { initial: 'celebrate', rng: () => 0.5 });
  rt.update(2.39);
  const p = rt.update(0.05);
  assert.equal(rt.stateId, 'idle');
  assert.ok(Math.abs(p.body.rot) < 5, `rot ${p.body.rot}`);
}

console.log(`ok: ${data.states.length} states`);
