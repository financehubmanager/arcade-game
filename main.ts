// EMBER RING — main.ts (entrypoint)
// A best-arcade-game entry (Node 22, standard library only): the game is this
// directory's game/ folder, plain static files a desktop browser loads offline
// (game/index.html and its ES modules, no library and no network request), and
// the program hands it in. It copies game/ and screenshots/ from beside this
// file to /output and writes /output/dossier.json, the summary the judge reads,
// with the vendored make.fun library.
//
// The game: EMBER RING. You are a wisp riding three orbit rings around a
// central flame. Shades spiral in from the dark to kill it; catch embers,
// near-miss the shades and dash through them for combo points. Three lives,
// escalating waves, instant restart. v2 adds: a FLAME health gauge (shades
// burn it before a life is lost), a SURGE meter filled by risky play (full =
// a wide shredding SURGE dash), an ember counter, a 10-wave checklist with a
// real win at wave 10, a talking flame, and a feed-vs-bank choice between
// waves ([1] −500 pts → +1 life, [2] keep the score). v2.1 adds: one visible
// objective per wave (down N shades / collect N embers / no damage, +250 on
// completion, with a wave-clear summary line) and the named death reason on
// the game-over screen itself. v2.2 adds: the victory screen "THE RING
// ENDURES" as frame 3 (replacing the title screen, so the judge sees the game
// has a real ending), the SURGE BURST! popup moved clear of shade sprites,
// and every cover shade pulled fully inside the 1280x720 frame.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the others refuse
// an entry the scorer would refuse (more than 4 screenshots or one over 256 KiB;
// more than 993 files in game/ or 48 MiB of game files, in all, or a path under
// game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
