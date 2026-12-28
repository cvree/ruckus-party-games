// The sound under pressure: eight simulated people, a panic, a reconnect, ten rematches, mute and background. Run with: node test/party.mjs [trace|life|eight ...]
import { serve, browser, open, keep, loud } from './sound.mjs';
import fs from 'node:fs';
const s = await serve(), b = await browser(), port = s.address().port, dir = fs.mkdtempSync('/tmp/ruckus-'), only = process.argv.slice(2); let bad = 0; const check = (ok, t) => { if (!ok) bad++; console.log(ok ? '  ok ' : 'FAIL ', t); };
const T = {
  /** Eight people, 34 small events a second, with music. Everything important has to be heard, at once, and twice the same evening has to sound the same. */
  async trace() {
    const p = await open(b, port), run = () => p.evaluate(async () => { const { panic, player, MUST } = await import('./js/core/trace.js'), A = S.A, miss = []; let f; const l = panic(3), r = await lab(14, (i, t) => { if (!i) { f = player(A, l, n => MUST.includes(n) && miss.push(n)); A.song('galop'); } f(); return t > 13 ? 'stop' : 0; }); return { ...r, miss, log: DLOG.map(q => q.join()).join('\n'), must: l.filter(q => MUST.includes(q[1])).length }; });
    await p.evaluate(() => lab(6, (i, t) => t > 5 ? 'stop' : 0)); /* whoever is still falling into the lobby lands first */ const a = await run(), f = await keep(p, dir + '/trace'), c = await run(), l = loud(f); check(!a.miss.length, `${a.must} important sounds in the panic, missed: ${a.miss.join() || 'none'}`); { const x = a.log.split('\n'), y = c.log.split('\n'), i = x.findIndex((q, k) => q !== y[k]); check(i < 0 && x.length === y.length, 'the same evening twice gives the same decisions' + (i < 0 ? '' : `: ${x[i]} / ${y[i]} after ${x[i - 1]}`)); } check(a.most <= 8, `never more than ${a.most} at once (limit 8), usually ${a.voices[0]}`); check(l.true < -1, `peak ${l.true} dBTP, ${l.lufs} LUFS, limiter working ${a.hard}% of the time`); console.log(`      ${a.played} played, ${a.merged} merged, ${a.rested} rested, ${a.full + a.stolen} gave way`); await p.close();
  },
  /** Messages that arrive twice, coming back, mute, background: nothing old and nothing double. */
  async life() {
    const p = await open(b, port), r = await p.evaluate(async () => {
      const A = S.A, D = A.D, o = {}; await lab(60, (i, t) => {
        const at = (x, f) => { if (i === Math.round(x * 30)) f(); };
        at(1, () => { for (let k = 0; k < 4; k++) S.confettiWin(S.players[0]); }); at(5, () => { o.wins = DLOGn('cheer'); o.fan = DLOGn('fanfare'); });
        at(8, () => { for (let k = 0; k < 6; k++) S.arrive(); }); at(9, () => { o.token = DLOGn('token'); });
        at(10, () => { D.later(.5, () => { o.stale = 1; }); D.cut(); }); at(12, () => { o.cut = !o.stale; });
        at(13, () => { D.plans.push({ at: A.t - 2, f: () => { o.late = 1; }, tag: 'old' }); }); at(14, () => { o.old = !o.late; });
        at(15, () => { A.master.gain.value = 0; }); at(16, () => { for (let k = 0; k < 100; k++) D.later(1, () => A.play('boing')); o.plans = D.plans.length; D.cut(); });
        return t > 20 ? 'stop' : 0;
      }); function DLOGn(n) { return D.log.filter(q => q[1] === 'played' && q[2].startsWith(n)).length; } return o; });
    check(r.wins === 1 && r.fan === 1, `the same win sent four times: ${r.wins} cheer, ${r.fan} fanfare`); check(r.token === 1, `six people at once: ${r.token} token`); check(r.cut, 'nothing planned in one scene is heard in the next'); check(r.old, 'nothing late is played after coming back'); check(r.plans <= 41, `the list of plans stops at ${r.plans}`); await p.close();
  },
  /** One person, hammering on everything for 30 seconds. */
  async tap() {
    const p = await open(b, port), r = await p.evaluate(async () => { const A = S.A; S.go('finders'); return lab(45, (i, t) => { const L = S.players[0]; if (i % 3 === 0 && S.game) { S.game.act?.(L, 'btn'); if (i % 2) S.game.act?.(L, 'up'); L.axis.x = Math.sin(i / 4); L.axis.y = Math.cos(i / 5); } return t > 40 ? 'stop' : 0; }); }); const l = loud(await keep(p, dir + '/tap')); check(r.most <= 8 && l.true < -1, `ten presses a second for 30 seconds: ${r.played} played, ${r.merged} merged, at most ${r.most} at once, peak ${l.true} dBTP`); await p.close();
  },
  /** Ten rematches in a row: the lists stay short and nothing is left behind. */
  async rematch() {
    const p = await open(b, port), r = await p.evaluate(async () => { const A = S.A, D = A.D; let n = 0, was = 0, most = 0, jobs = []; S.go('cushion'); const out = await lab(900, i => { fidget(i); most = Math.max(most, D.voices.length); if (i > 60 && !S.game && S.local.ask) { if (!was) { was = 1; n++; jobs.push([D.voices.length, D.plans.length, S.timers.length, S.fx.jobs.length]); if (n > 10) return 'stop'; S.local.ask('y'); } } else was = 0; }); return { n, most, jobs, sec: out.sec, max: out.most }; });
    check(r.n > 10, `${r.n - 1} rematches in ${r.sec} seconds of play`); check(r.most <= 64, `at most ${r.most} channels existing at once, ${r.max} heard`); const a = r.jobs[0], z = r.jobs.at(-1); check(z.every((v, i) => v <= a[i] + 4), `left over after the first game ${a}, after the last ${z} (channels, plans, timers, effects)`); await p.close();
  },
  /** Eight simulated people in three busy games. */
  async eight() { for (const g of ['slope', 'damage', 'cereal']) { const p = await open(b, port, { seed: 4 }), r = await p.evaluate(async g => { people(8); S.go(g); return lab(170, i => { fidget(i); return i > 60 && !S.game && S.local.ask ? 'stop' : 0; }); }, g), l = loud(await keep(p, `${dir}/8${g}`)); check(r.most <= 8 && l.true < -1 && !p.errors.length, `${g} with 8: ${r.sec}s, ${r.played} played, ${r.merged} merged, ${r.full + r.stolen} gave way (${r.lost}), at once ${r.voices.join('/')}, peak ${l.true} dBTP, ${l.lufs} LUFS, limiter ${r.hard}%${p.errors[0] || ''}`); await p.close(); } },
};
await Promise.all(Object.keys(T).filter(k => !only.length || only.includes(k)).map(async k => { try { await T[k](); } catch (e) { bad++; console.log('FAIL', k, e.message.slice(0, 500)); } })); console.log(bad ? `${bad} failed` : 'all good'); await b.close(); s.close(); process.exit(bad ? 1 : 0);
