// Who pushed each patch to main and exactly when, for the patch notes on the title screen. GitHub's own record, not the commit dates.
//   node tools/pushes.mjs                writes public/data/pushes.json
//   node tools/pushes.mjs --print <sha>  prints it instead, waiting a moment for that commit to turn up (publish.sh does this, so the site is always up to date)
// Names only: no email addresses, the site is public.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const WHO = { cvree: 'cv', jrossguy: 'Justin', Kurbofps: 'Kurbo' }; // whose GitHub account pushed or merged it
// what a push did, in plain words. Without a line here it is the first line of the commit
const WORDS = {
  e24b3ed: 'RuckUs is playable', '0219109': 'Eight new games', b6baa2d: 'Joystick controls, no robots with company, Main Character gone', '8b3037a': 'Sharper drawing judge', '41fa5bc': 'Finders Keepers, simpler games, quicker starts',
  '1326a31': 'Panic Room fix', '76d0179': 'Pianos and bananas for people who are out', a6d05cf: 'Don’t Flinch: everybody at once', d39d1e8: 'cv’s own sounds', '25302cc': 'Five weak games cut', '69ac2be': 'Draw and guess, sledgehammers in Property Damage',
  '1262269': 'Two more goodbyes for Val', b462871: 'Factory makeover, gore switch, party energy', '508c99b': 'New game: Face Value', db3729b: 'Face Value update', '204d1db': 'Harder tire, easier Face Value, more Fetch! colors, volume slider',
  '0708b6f': 'Fewer stutters, more drawing colors, new portraits', '6de9617': 'Eight new games, 18 now', '6a1c03f': 'Pick a game, practice rounds, demos', '9eb80bc': 'Patch notes',
  dc3c6d4: 'Patch notes say who and when', a82e5da: 'New main screen, sharp and easy to read', '98a14be': 'Fits every phone now', '9bec65b': 'Nobody moves until GO', '25db862': 'Turn the sound up: 58 new sounds', '9a62b00': 'Tidying up', '87cf404': 'New character: Ella',
  cf0c24d: 'Your playtest notes, fixed', '770f89e': 'Six new games and Hubert', '86665a4': 'Up to 12 players, maps that fit',
  b10949f: 'Voice lines are extremely rare', '0f62b04': 'Only Lefty, the battery and the sock can talk', '1644461': 'Everybody is a household item: new Crumbs and Bob', e55a795: 'You pick the bots', '7b7eaa9': 'Simpler joining, one person in charge',
};
// which pushes a sheet is about, when that is not simply the push that added the sheet
const SHEETS = { '2026-12-27': ['6de9617', '6a1c03f'], '2026-12-25': ['b6baa2d', '41fa5bc'] };
const root = path.join(import.meta.dirname, '../..'), run = (c, ...a) => execFileSync(c, a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(), quiet = f => { try { return f(); } catch { return ''; } };
const print = process.argv[2] === '--print', want = process.argv[3]; let raw;
for (let i = 0; i < 6; i++) { raw = JSON.parse(run('curl', '-sfL', 'https://api.github.com/repos/cvree/ruckus-party-games/activity?ref=refs/heads/main&per_page=100')); if (!want || raw.some(a => a.after === want)) break; if (i < 5) await new Promise(r => setTimeout(r, 2000)); }
if (want && !raw.some(a => a.after === want)) console.error('Careful: this commit is not on main yet, so the patch notes will not list it. Push main first, then publish.');
const pushes = raw.filter(a => a.activity_type !== 'branch_creation').map(a => { const id = a.after.slice(0, 7), s = quiet(() => run('git', 'log', '-1', '--format=%s', a.after)), merged = /^Merge /.test(s) && quiet(() => run('git', 'log', '-1', '--format=%s', a.after + '^2')); return { id, at: a.timestamp, who: WHO[a.actor.login] || a.actor.login, what: WORDS[id] || merged || s || 'Update' }; });
const sheets = {}; for (const f of fs.readdirSync(path.join(root, 'game/public/img/notes'))) { const id = path.parse(f).name, added = !SHEETS[id] && quiet(() => run('git', 'log', '--diff-filter=A', '--format=%H', '-1', '--', 'game/public/img/notes/' + f)); const p = added && [...raw].reverse().find(a => quiet(() => { run('git', 'merge-base', '--is-ancestor', added, a.after); return 1; })); sheets[id] = SHEETS[id] || (p ? [p.after.slice(0, 7)] : []); }
const out = JSON.stringify({ pushes, sheets }, null, 1) + '\n'; if (print) process.stdout.write(out); else { fs.writeFileSync(path.join(root, 'game/public/data/pushes.json'), out); console.log(pushes.length + ' pushes'); }
