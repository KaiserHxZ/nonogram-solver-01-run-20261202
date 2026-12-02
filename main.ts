// Entry for nonogram-solver-01-run-20261202: line solving, then probing, then a depth-first
// search over line solving, all budgeted by work (line solves), never the clock, so the two
// required executions agree byte for byte. Built on the kit's solver module (baselines/line-guess,
// MIT/Apache-2.0, see NOTICE-solver.md): only the strategy around it is ours.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { search } from './nonogram.mjs';
import { gridText, readPuzzle } from './puzzle.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The whole set gets one wall of 60 s on the grading machine; we budget it by work, never the
// clock. The rules fix the size mix (2 of 15-25 a side, 2 of 20-30, 2 of 40-50, 4 of 60-70), so
// the caps are set per size class from the practice set's measurements (~40-55 us of wall per
// work unit at the large sizes, probe stalls at ~22-113k work there, mediums complete at <=76k):
// worst case over the mix is ~35 s, leaving margin against a slower grading CPU.
function budgetFor(puzzle) {
  const side = Math.max(puzzle.width, puzzle.height);
  if (side <= 30) return 20000;   // small: practice completes at <=76k work worst? no: <=1k
  if (side <= 52) return 150000;  // medium: practice completes at 8.7k and 76k
  return 100000;                  // large: bounded shot, stalls far above any affordable budget
}

for (const id of readdirSync(I).sort()) {
  const puzzle = readPuzzle(readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
  const r = search(puzzle, { limit: 1, budget: budgetFor(puzzle), probing: true });
  const grid = r.solutions.length > 0 ? r.solutions[0] : null;
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), grid ? gridText(puzzle, grid) : emptyText(puzzle));
}

function emptyText(puzzle) {
  return Array.from({ length: puzzle.height }, () => '.'.repeat(puzzle.width)).join('\n') + '\n';
}
