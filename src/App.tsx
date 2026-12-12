import { useEffect, useState } from 'react';
import { DEFAULT_CONFIG, type GameConfig } from './config';
import { EMPTY_INPUT, calcGold, calcXp, calcStardust, interpret, type RoamInput } from './calc';

interface Entry { id: string; date: string; input: RoamInput }
type NumKey = { [K in keyof RoamInput]: RoamInput[K] extends number ? K : never }[keyof RoamInput];

const load = <T,>(k: string, d: T): T => {
  try { const v = localStorage.getItem(k); return v ? { ...d, ...JSON.parse(v) } : d; } catch { return d; }
};
const loadList = (): Entry[] => { try { return JSON.parse(localStorage.getItem('asol-history') || '[]'); } catch { return []; } };
const store = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };
const sign = (v: number) => (v > 0 ? `+${v}` : `${v}`);
const cls = (v: number) => (v > 0 ? 'pos' : v < 0 ? 'neg' : '');

const SECTIONS: { title: string; fields: [NumKey, string][] }[] = [
  { title: 'Game', fields: [['minute', 'Game minute of roam']] },
  { title: 'Minions missed', fields: [
    ['wavesMissed', 'Full waves missed'],
    ['extraMelee', 'Extra melee (not in full waves)'],
    ['extraCaster', 'Extra casters (not in full waves)'],
    ['extraCannon', 'Extra cannons (not in full waves)'],
  ] },
  { title: 'Takedowns', fields: [
    ['kills', 'Kills'], ['assists', 'Assists'],
    ['assistSharers', 'Players sharing assist gold'],
    ['shutdownGold', 'Shutdown gold'], ['plateGold', 'Turret plate gold'],
  ] },
  { title: 'XP', fields: [
    ['laneXpSharers', 'Champions sharing lane XP (1 = solo)'],
    ['takedownXp', 'XP gained from takedowns'],
  ] },
  { title: 'Stardust', fields: [
    ['stardustBefore', 'Stardust before roam'],
    ['qBursts', 'Q: champion bursts'],
    ['eChampionKills', 'E: champions killed inside Singularity'],
    ['eMinionKills', 'E: melee/caster minions killed inside'],
    ['eCannonKills', 'E: cannon/super minions killed inside'],
    ['eMonsterKills', 'E: large monsters killed inside'],
    ['eChampionSeconds', 'E: seconds champions spent inside'],
    ['rChampionsHit', 'R: champions hit by Falling Star'],
    ['stardustManual', 'Manual correction (+/-)'],
    ['laneStardust', 'Stardust if stayed in lane (estimate)'],
  ] },
];

export default function App() {
  const [input, setInput] = useState<RoamInput>(() => load('asol-input', EMPTY_INPUT));
  const [config, setConfig] = useState<GameConfig>(() => load('asol-config', DEFAULT_CONFIG));
  const [history, setHistory] = useState<Entry[]>(loadList);
  const [editing, setEditing] = useState<string | null>(null);
  const [showCfg, setShowCfg] = useState(false);

  useEffect(() => store('asol-input', input), [input]);
  useEffect(() => store('asol-config', config), [config]);
  useEffect(() => store('asol-history', history), [history]);

  const g = calcGold(input, config), x = calcXp(input, config), s = calcStardust(input, config);

  const save = () => {
    if (editing) setHistory((h) => h.map((e) => (e.id === editing ? { ...e, input } : e)));
    else setHistory((h) => [{ id: Date.now().toString(), date: new Date().toLocaleString(), input }, ...h]);
    setEditing(null);
  };
  const reset = () => { setInput(EMPTY_INPUT); setEditing(null); };

  return (
    <div className="app">
      <h1>Aurelion Sol Roam Calculator</h1>
      <p className="muted">Roam result vs staying mid. Game values: {config.patch}. All values are editable under "Game values".</p>

      <div className="layout">
        <div className="inputs">
          {SECTIONS.map((sec) => (
            <fieldset key={sec.title}>
              <legend>{sec.title}</legend>
              {sec.fields.map(([k, label]) => (
                <label key={k}>
                  <span>{label}</span>
                  <input type="number" inputMode="decimal" value={input[k]}
                    onChange={(e) => setInput({ ...input, [k]: e.target.value === '' ? 0 : Number(e.target.value) })} />
                </label>
              ))}
            </fieldset>
          ))}
          <div className="row">
            <button onClick={save}>{editing ? 'Update entry' : 'Save to history'}</button>
            <button className="ghost" onClick={reset}>Reset</button>
          </div>
        </div>

        <div className="results">
          <Card title="Gold" rows={[['Lost from minions', -g.lost], ['Gained from takedowns', g.gained]]} net={g.net} />
          <Card title="XP" rows={[['Lost', -x.lost], ['Gained', x.gained]]} net={x.net} />
          <Card title="Stardust" rows={[['Gained in roam', s.gained], ['If stayed in lane', s.lane]]} net={s.net}>
            <p className="muted">Before {s.before} → after {s.after}</p>
            <div className="bar"><div style={{ width: `${(s.progress / s.threshold) * 100}%` }} /></div>
            <p className="muted">{s.progress}/{s.threshold} to next empowered R ({s.toNext} left){s.empoweredReady > 0 ? ` · thresholds passed: ${s.empoweredReady}` : ''}</p>
          </Card>
          <div className="card"><h3>Interpretation</h3><p>{interpret(g.net, x.net, s.net)}</p></div>

          <div className="card">
            <h3>History</h3>
            {history.length === 0 && <p className="muted">No saved roams.</p>}
            {history.map((e) => {
              const hg = calcGold(e.input, config), hx = calcXp(e.input, config), hs = calcStardust(e.input, config);
              return (
                <div key={e.id} className={`hist ${editing === e.id ? 'active' : ''}`}>
                  <div><b>Min {e.input.minute}</b> <span className="muted">{e.date}</span><br />
                    <span className={cls(hg.net)}>{sign(hg.net)}g</span> · <span className={cls(hx.net)}>{sign(hx.net)} XP</span> · <span className={cls(hs.net)}>{sign(hs.net)} SD</span></div>
                  <div className="row">
                    <button className="ghost" onClick={() => { setInput({ ...EMPTY_INPUT, ...e.input }); setEditing(e.id); }}>Edit</button>
                    <button className="ghost" onClick={() => setHistory((h) => h.filter((y) => y.id !== e.id))}>Delete</button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card">
            <h3 className="click" onClick={() => setShowCfg(!showCfg)}>Game values (unverified) {showCfg ? '▲' : '▼'}</h3>
            {showCfg && (
              <>
                {(Object.keys(config) as (keyof GameConfig)[]).filter((k) => typeof config[k] === 'number').map((k) => (
                  <label key={k}><span>{k}</span>
                    <input type="number" value={config[k] as number}
                      onChange={(e) => setConfig({ ...config, [k]: Number(e.target.value) })} /></label>
                ))}
                <button className="ghost" onClick={() => setConfig(DEFAULT_CONFIG)}>Restore defaults</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({ title, rows, net, children }: { title: string; rows: [string, number][]; net: number; children?: React.ReactNode }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {rows.map(([l, v]) => <div key={l} className="line"><span>{l}</span><span>{v}</span></div>)}
      <div className="line net"><span>Net</span><span className={cls(net)}>{sign(net)}</span></div>
      {children}
    </div>
  );
}
