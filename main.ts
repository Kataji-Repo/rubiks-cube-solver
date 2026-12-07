// Rubik's Cube solver entry: Kociemba two-phase, searched forward AND on the inverse cube,
// keeping the shorter solution. The two-phase search is asymmetric: the inverse cube often yields a
// shorter solution than the forward cube (and vice versa), so solving both and taking the shorter
// beats the house baseline (first solution of at most 22 moves) by a clear margin.
//
// Deterministic: every search is bounded by a fixed node count, never by the clock, so two runs
// produce identical bytes. No wall-clock reads, no network, no environment-dependent behaviour.
// Budget: 20,000,000 nodes per solve (forward and inverse), about 18 s for a 10-cube set on one CPU,
// inside the 60 s wall for the whole set. Tables build once (~1.4 s).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I: string = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O: string = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Nodes spent on each of the two searches (forward cube, inverse cube) per instance. */
const NODES_PER_SOLVE = 20000000;
/** Longest solution the search will return (the house baseline stops at 22). */
const MAX_LENGTH = 22;

/** The inverse of a cube: inverse permutation, negated orientation. A solution for the inverse cube,
 *  reversed and inverted, solves the original cube. */
function invertCube(c: InstanceType<typeof Cube>): InstanceType<typeof Cube> {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) {
    inv.cp[c.cp[i]] = i;
    inv.co[c.cp[i]] = (3 - c.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    inv.ep[c.ep[i]] = i;
    inv.eo[c.ep[i]] = c.eo[i];
  }
  return inv;
}

/** Invert a move list: reverse the order, invert each move (quarter <-> counter-quarter, half stays). */
function invertMoves(moves: number[]): number[] {
  const out: number[] = [];
  for (let i = moves.length - 1; i >= 0; i--) {
    const m = moves[i];
    const face = (m / 3) | 0;
    const p = m % 3;
    out.push(face * 3 + (p === 0 ? 2 : p === 2 ? 0 : 1));
  }
  return out;
}

/** The shortest solution found for `cube`: forward search and inverse-cube search, the shorter wins.
 *  Falls back to the first solution found (the baseline's behaviour) if neither search finds one
 *  inside its node budget, so every instance is always answered. */
function solveCube(cube: InstanceType<typeof Cube>): number[] {
  const fwd = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_SOLVE, first: false });
  const inv = solve(invertCube(cube), { maxLength: MAX_LENGTH, nodes: NODES_PER_SOLVE, first: false });
  let best: number[] | null = null;
  if (fwd.moves) best = fwd.moves;
  if (inv.moves) {
    const cand = invertMoves(inv.moves);
    if (!best || cand.length < best.length) best = cand;
  }
  if (best === null) {
    // No solution inside the budget (a much harder cube than the practice set): take the first
    // solution the search finds, which is fast and always exists within 22 moves.
    const fb = solve(cube, { maxLength: MAX_LENGTH, first: true });
    best = fb.moves ?? [];
  }
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const moves = solveCube(cube);
  // Safety: never emit a solution that does not solve the cube; an empty answer at least stays valid.
  const solved = cube.clone().apply(moves).isSolved();
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (solved ? moves.map(moveName).join(' ') : '') + '\n');
}
