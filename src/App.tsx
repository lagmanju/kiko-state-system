import { useEffect, useRef, useState } from 'react';
import statesJson from '../data/kiko-states.json';
import tipsJson from '../data/tips.json';
import { KikoRuntime, type KikoData, type Pose } from './runtime/kikoRuntime';
import { KikoSvg } from './render/KikoSvg';
import { TipBubble } from './render/TipBubble';
import { MotionScore } from './ui/MotionScore';
import { SpecPanel } from './ui/SpecPanel';

const data = statesJson as unknown as KikoData;
const steps = tipsJson.steps;
const STATES = data.states;
const SPEEDS = [0.25, 0.5, 1, 2];
const BGS = ['lavender', 'kitchen', 'night'] as const;
type Bg = (typeof BGS)[number];
type Tab = 'states' | 'recipe';
const typeTag = { loop: 'loop', oneShot: 'once', entryThenLoop: 'entry + loop' };
const pad = (n: number) => String(n).padStart(2, '0');

function tipFor(stateId: string) {
  const s = steps.find((x) => x.state === stateId) ?? steps[0];
  return { text: s.tip, chip: s.chip };
}

export default function App() {
  const rt = useRef<KikoRuntime>(null as unknown as KikoRuntime);
  if (!rt.current) rt.current = new KikoRuntime(data, { initial: STATES[0].id, autoAdvance: false });
  const [frame, setFrame] = useState<{ pose: Pose; id: string; t: number }>(() => ({ pose: rt.current.pose(), id: rt.current.stateId, t: 0 }));
  const [tab, setTab] = useState<Tab>('states');
  const [bg, setBg] = useState<Bg>('lavender');
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const [loopOne, setLoopOne] = useState(false);
  const [stepIdx, setStepIdx] = useState(-1);
  const [hazard, setHazard] = useState(false);
  const ctl = useRef({ paused, loopOne, tab });
  ctl.current = { paused, loopOne, tab };

  rt.current.timeScale = speed;

  const step = (dt: number) => {
    const r = rt.current;
    const pose = r.update(dt);
    const s = r.get(r.stateId);
    if (ctl.current.tab === 'states' && r.stateTime >= s.previewSeconds) {
      if (!ctl.current.loopOne) r.setState(STATES[(STATES.indexOf(s) + 1) % STATES.length].id);
      else if (s.type !== 'loop') r.setState(s.id);
    }
    setFrame({ pose, id: r.stateId, t: r.stateTime });
  };

  useEffect(() => {
    let last = performance.now(), raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); // clamp so a background tab does not jump
      last = now;
      if (!ctl.current.paused) step(dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const go = (id: string) => { rt.current.setState(id); step(0); };
  const move = (d: number) => go(STATES[(STATES.findIndex((s) => s.id === frame.id) + d + STATES.length) % STATES.length].id);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea')) return;
      if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p); }
      else if (e.key === '.' || e.key === ',') step(1 / 60);
      else if (ctl.current.tab !== 'states') return;
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    };
    // Space is our pause key, so stop it from also pressing whichever button has focus.
    const onUp = (e: KeyboardEvent) => { if (e.key === ' ' && (e.target as HTMLElement).closest('button')) e.preventDefault(); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onUp);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onUp); };
  });

  const switchTab = (t: Tab) => {
    setTab(t);
    setHazard(false);
    setStepIdx(-1);
    rt.current.autoAdvance = t === 'recipe';
    go(t === 'recipe' ? 'dormant' : STATES[0].id);
  };

  // Recipe run: the app-side logic the headset would run, driven through runtime.request().
  const locked = data.transitions.nonInterruptible.includes(frame.id) && frame.t < (rt.current.get(frame.id).duration ?? 0);
  const activate = () => { rt.current.request('activate'); rt.current.request(steps[0].state); setStepIdx(0); };
  const done = () => {
    const next = steps[stepIdx + 1];
    rt.current.request('stepDone');
    if (next) { rt.current.request(next.state); setStepIdx(stepIdx + 1); }
    setHazard(false);
  };
  const toggleHazard = () => {
    if (!hazard) rt.current.request('careful');
    else rt.current.request(steps[stepIdx]?.state === 'careful' ? 'tip' : steps[stepIdx]?.state ?? 'idle');
    setHazard(!hazard);
  };

  const state = rt.current.get(frame.id);
  let bubble = tipFor(frame.id);
  if (tab === 'recipe' && steps[stepIdx]) {
    bubble = hazard && steps[stepIdx].state !== 'careful' ? tipFor('careful') : { text: steps[stepIdx].tip, chip: steps[stepIdx].chip };
  }
  const idx = STATES.indexOf(state);

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="wordmark">Kiko</span>
          <span className="muted">State field guide · v{(statesJson as { version: string }).version}</span>
        </div>
        <div className="seg" role="tablist">
          {(['states', 'recipe'] as Tab[]).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => switchTab(t)}>
              {t === 'states' ? 'States' : 'Recipe run'}
            </button>
          ))}
        </div>
      </header>

      <main className="layout">
        <nav className="index" aria-label={tab === 'states' ? 'States' : 'Recipe steps'}>
          {tab === 'states' ? (
            <ol>
              {STATES.map((s, i) => {
                const active = s.id === frame.id;
                const p = active ? Math.min(1, frame.t / s.previewSeconds) : 0;
                const g = s.glyph ? data.glyphs[s.glyph]?.char : '';
                return (
                  <li key={s.id}>
                    <button className={`row ${active ? 'active' : ''}`} aria-current={active} onClick={() => go(s.id)} style={{ ['--p' as string]: p }}>
                      <span className="num">{pad(i + 1)}</span>
                      <span className="name">{s.label}</span>
                      <span className="glyphchar" aria-hidden>{g}</span>
                      <span className="tag">{typeTag[s.type]}</span>
                      {active && <span className="trigger">{s.trigger}</span>}
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : (
            <ol>
              {steps.map((s, i) => (
                <li key={s.id}>
                  <div className={`row ${i === stepIdx ? 'active' : ''} ${i < stepIdx ? 'done' : ''}`}>
                    <span className="num">{i < stepIdx ? '✓' : pad(s.step)}</span>
                    <span className="name">{s.title}</span>
                    <span className="tag">{s.state}</span>
                    {i === stepIdx && <span className="trigger">{s.completion}</span>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </nav>

        <section className="center">
          <div className={`stage bg-${bg}`}>
            <div className="stage-box">
              <KikoSvg pose={frame.pose} data={data} />
              <TipBubble pose={frame.pose.bubble} data={data} text={bubble.text} chip={bubble.chip} />
            </div>
            <div className="stage-caption">
              <span className="big">{pad(idx + 1)}</span>
              <span>{state.label}<br /><span className="muted">{frame.t.toFixed(2)} s{rt.current.queued ? ` · next: ${rt.current.queued}` : ''}</span></span>
            </div>
            <div className="seg small stage-bg" aria-label="Background">
              {BGS.map((b) => <button key={b} className={bg === b ? 'on' : ''} onClick={() => setBg(b)}>{b}</button>)}
            </div>
          </div>

          <div className="controls glass">
            <button className="btn icon" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play' : 'Pause'}>{paused ? '▶' : '❚❚'}</button>
            <button className="btn" onClick={() => step(1 / 60)} title="Step one frame (period key)">+1 frame</button>
            <div className="seg small" aria-label="Speed">
              {SPEEDS.map((s) => <button key={s} className={speed === s ? 'on' : ''} onClick={() => setSpeed(s)}>{s}x</button>)}
            </div>
            {tab === 'states' ? (
              <>
                <label className="toggle"><input type="checkbox" checked={loopOne} onChange={(e) => setLoopOne(e.target.checked)} /> Loop this state</label>
                <button className="btn warn" onClick={() => { rt.current.request('careful'); step(0); }}>Hazard!</button>
              </>
            ) : (
              <>
                {frame.id === 'dormant' && stepIdx < 0 && <button className="btn primary" onClick={activate}>Activate Kiko</button>}
                {stepIdx >= 0 && stepIdx < steps.length - 1 && <button className="btn primary" onClick={done} disabled={locked}>Done, next step</button>}
                {stepIdx === steps.length - 1 && <button className="btn" onClick={() => switchTab('recipe')}>Run again</button>}
                {stepIdx >= 0 && <button className={`btn warn ${hazard ? 'on' : ''}`} onClick={toggleHazard}>{hazard ? 'All clear' : 'Hazard!'}</button>}
              </>
            )}
          </div>

          {tab === 'states' && <MotionScore data={data} state={state} t={frame.t} />}
        </section>

        <SpecPanel data={data} state={state} />
      </main>
    </div>
  );
}
