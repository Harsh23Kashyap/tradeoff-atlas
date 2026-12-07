# Tradeoff Atlas

An interactive representation audit inspired by Francine Berman, Emilia Cabrera,
Ali Jebari and Wassim Marrakchi’s impact universe framework (Patterns, 2022).

The framework is qualitative and contextual. This project supplies its own finite
signed-graph abstraction to inspect what a one-route display can hide. It does
not turn public interest into an objective score or estimate real policy effects.

Open a saved graph, change any of its six edge signs, compare one shortest route
against all simple paths and all finite walks, and export the exact case with its
source and evidence hashes. The census view filters all729 saved graphs.

## Result

The complete cohort contains729 graphs and4374 distinct ordered endpoint pairs.
Under the declared sign-composition and repeated-node assumptions:

- 2532 pairs admit both signs; a one-route display hides one.
- 1884 pairs have a walk sign absent from all simple paths.
- 810 pairs have no recorded route;1032 admit one sign.
- 494 graphs have a both-sign pair;442 have a cycle-added sign.

These are finite census counts, not real-world prevalence estimates. All inputs
are authored and all outcomes are saved replay, with no live model or inference.
The controls and extension are standard graph operations; no novelty is claimed.

## Reproduce

Python 3.12+ standard library. No install, dataset download or GPU needed.

```sh
python3 check.py
python3 run.py
python3 check.py
python3 build.py
python3 -m http.server 8000 --directory website
```

`check.py` verifies the existing saved census first. `run.py` deterministically
regenerates it and creates a local analysis/run.json execution record. The
independent checker uses six-state Boolean closure and minimum-distance closure,
separate simple-path enumeration, exact witness validation and three planted
corruptions. Original same-environment replay was byte-identical. A new local
run is distinct from the original execution; no fresh-environment result is claimed.

The graph numbering, tie-breaking, endpoints and stopping rule are fixed in
PROTOCOL.md and inputs.json. Results are in results/study.json. Its whole-file
SHA-256 includes the trailing newline and is distinct from the input file hash.

## Boundaries

Signs multiply along walks in this authored model. Real effects may be nonlinear,
contextual, unknown or unsuitable for sign composition. Repeated-node walks may
be inappropriate in a real application. No recorded route means no route in this
graph, not absence of a real effect. Both signs do not imply net-zero effect.

Original paper figures/full text are not redistributed. No faculty/university
endorsement or verified student opening is implied. Read SOURCES.md and QUALITY.md.
