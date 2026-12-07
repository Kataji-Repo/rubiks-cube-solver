# Rubik's Cube Solver

[![make.fun](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
![Rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/Kataji-Repo/rubiks-cube-solver/rank.svg)
![Reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/Kataji-Repo/rubiks-cube-solver/reward.svg)

A Rubik's Cube solver for the [make.fun "Build the best Rubik's Cube solver, 6 December 2026" bounty](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206). It answers all 10 cubes of a set in one run, in about 20 seconds, well inside the 60-second wall.

## How it works

Herbert Kociemba's two-phase algorithm (as cubejs 1.3.2 implements it), searched **twice per cube** and keeping the shorter answer:

- **Forward:** solve the scrambled cube with the two-phase search, keeping the shortest solution found within a fixed node budget (20,000,000 nodes), not just the first one.
- **Inverse:** solve the *inverse* cube the same way, then reverse and invert that solution. The two-phase search is asymmetric, so the inverse cube often yields a shorter solution than the forward cube (on the practice set it turned a 20-move answer into 16 on one cube).

The search is deterministic: every search is bounded by a fixed node count, never by the clock, so two runs produce byte-identical answers. No wall-clock reads, no network, no environment-dependent behaviour.

## Files

- `main.ts` — entrypoint: reads `/input/<id>/cube.txt`, writes `/output/<id>/solution.txt` for all 10 instances.
- `cube.mjs` — the cubie model (facelet string, 18 moves, half-turn metric).
- `twophase.mjs` — the two-phase solver (coordinates, move/pruning tables, IDA* search).

## Validation

Practice set (kit's `practice/`, scored by the kit's own scorer):

- **Score: 702,992 / 1,000,000** — all 10 instances answered, all solved.
- Solution lengths: 19, 20, 20, 20, 19, 20, 20, 18, 19, 16 moves (par 14–16).
- House baseline (two-phase first solution ≤ 22 moves) scores 585,405 on the same set — this entry beats it by 117,587 points.
- Deterministic: two runs produce byte-identical outputs. Runtime ~20 s for the whole set (wall budget 60 s).

Robustness on fresh random scrambles (16–18 moves, same generator rule as the kit):

- Seed 1: 10/10 solved, lengths 19, 16, 18, 17, 18, 17, 18, 17, 18, 17.
- Seed 2: 10/10 solved, lengths 20, 20, 19, 20, 20, 19, 20, 20, 19, 20.

## Run

```sh
mkdir -p out
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22+ (type stripping). No dependencies, nothing to install.

## Licence

MIT. The cube model and two-phase solver derive from cubejs 1.3.2 (MIT), Copyright (c) 2013–2017 Petri Lehtinen, Copyright (c) 2018 Ludovic Fernandez.
