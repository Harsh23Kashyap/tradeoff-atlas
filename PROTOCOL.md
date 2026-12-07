# Tradeoff Atlas: prospective finite representation audit

Frozen before evaluation on 7 December 2026. No graph census outcomes inspected.

Source: Berman, Cabrera, Jebari and Marrakchi, Patterns 2022, DOI
10.1016/j.patter.2021.100398. Full publisher-supplied PMC article read through
69 references; both original figures inspected. This is a qualitative framework,
not an empirical algorithm. The 2025 HDSR editorial is current context, also read
through references. Historical transportation statements are not current facts.

Question: in a declared transitive signed-walk model, what information can a
single-route display suppress? This model is our authored mathematical abstraction,
not a method or measured causal model from the paper. Multiplying signs along a
walk and permitting repeated nodes are explicit assumptions, not policy truths.

Cohort: all 3^6=729 directed, signed, three-labelled-node graphs with no self edges;
each edge is absent, +1 or -1, in the exact order in inputs.json. Evaluate all six
distinct ordered endpoint pairs, for 4374 pair cases. No seeds or sampling.
Absence means no recorded edge; it does not prove no real-world influence.

Baseline: breadth-first shortest route, breaking ties by alphabetical neighbour
order; show its sign, or no recorded route. Stronger control: retain every sign
attainable by node-simple paths. Extension: retain every sign attainable by finite
walks, using reachability over (node, accumulated sign) states. A pair may have no
recorded route, positive only, negative only, or both signs. Retain shortest
witnesses for each attainable sign. Never turn a both-sign result into a net score.

Primary endpoint: pair count with both walk signs, and count whose baseline hides
one sign. Secondary: pairs for which simple paths miss a walk sign (cycle-induced
ambiguity), graph counts with these cases, and shortest witness lengths. Support
for information loss means at least one pair exists; zero is reported as zero.
No causal, ethical, safety, statistical-population or novelty inference follows.

Independent checker uses separate Boolean reachability closure on a six-state
matrix, independently enumerates all simple paths, validates all stored witnesses
against original edges, checks exact cohort and all summaries. Plant a missing
pair, flipped outcome and invalid witness; each must be rejected. Deterministic
replay must match bytes in the same environment. This is independent code by the
same author, not external review or a fresh-environment replication.

Stop after the fixed census, independent check and deterministic replay. No
outcome-based cohort changes. Preserve failures. No confidence intervals are
appropriate for a complete finite census. Source examples are a separately
labelled reading aid with short factual paraphrases, not evaluation observations.

App design: plum ink, white worksheet, signed adjacency editor and a route ledger;
saved graph selection, comparison against both controls, shortest signed witnesses,
cycle explanation, source examples and JSON evidence export. Render saved results;
no live inference. Avoid a score or recommendation about public interest. Loading,
invalid graph, missing-data and retry states remain explicit.
