"""Independent Boolean-closure checker; does not import the census algorithm."""
from copy import deepcopy
from itertools import product, permutations
from pathlib import Path
from collections import Counter
import hashlib
import json

ROOT = Path(__file__).resolve().parent


def validate(data):
    spec = json.loads((ROOT / 'inputs.json').read_text())
    assert data['spec'] == spec
    assert data['input_sha256'] == hashlib.sha256((ROOT / 'inputs.json').read_bytes()).hexdigest()
    assert len(data['graphs']) == 729
    tally = Counter()
    maximum = 0
    for number, (values, row) in enumerate(zip(product([0, 1, -1], repeat=6), data['graphs']), 1):
        assert row['id'] == number and row['values'] == list(values)
        weights = dict(zip(map(tuple, spec['edges']), values))
        states = list(product('ABC', [1, -1]))
        reach = [[False] * 6 for _ in states]
        for i, (node, sign) in enumerate(states):
            for j, (other, other_sign) in enumerate(states):
                reach[i][j] = bool(weights.get((node, other), 0) and
                                   sign * weights[(node, other)] == other_sign)
        distance = [[0 if i == j else 1 if reach[i][j] else 100 for j in range(6)] for i in range(6)]
        for k in range(6):
            for i in range(6):
                for j in range(6):
                    reach[i][j] |= reach[i][k] and reach[k][j]
                    distance[i][j] = min(distance[i][j], distance[i][k] + distance[k][j])
        assert len(row['pairs']) == 6
        graph_both = graph_cycle = False
        for expected_pair, pair in zip(spec['endpoint_pairs'], row['pairs']):
            a, b = expected_pair
            assert [pair['source'], pair['target']] == expected_pair
            simple_paths = []
            remaining = [n for n in 'ABC' if n not in (a, b)]
            for count in range(len(remaining)+1):
                for middle in permutations(remaining, count):
                    path = [a, *middle, b]
                    sign = 1
                    for x, y in zip(path, path[1:]):
                        sign *= weights[(x, y)]
                    if sign:
                        simple_paths.append((path, sign))
            simple_paths.sort(key=lambda p: (len(p[0]), p[0]))
            baseline_signs = set() if not simple_paths else {str(simple_paths[0][1])}
            simple_signs = {str(sign) for _, sign in simple_paths}
            walk_signs = {str(s) for s in (1, -1) if reach[states.index((a, 1))][states.index((b, s))]}
            assert set(pair['baseline']) == baseline_signs
            assert set(pair['simple']) == simple_signs
            assert set(pair['walks']) == walk_signs
            if baseline_signs:
                assert next(iter(pair['baseline'].values())) == simple_paths[0][0]
            for field in ('baseline', 'simple', 'walks'):
                for s, path in pair[field].items():
                    assert path[0] == a and path[-1] == b and len(path) <= 7
                    actual = 1
                    for x, y in zip(path, path[1:]):
                        actual *= weights.get((x, y), 0)
                    assert actual == int(s)
                    if field == 'simple':
                        assert len(set(path)) == len(path)
                    if field == 'walks':
                        assert len(path)-1 == distance[states.index((a, 1))][states.index((b, int(s)))]
                        maximum = max(maximum, len(path)-1)
            both = len(walk_signs) == 2
            cycle = bool(walk_signs - simple_signs)
            assert pair['cycle_adds_sign'] == cycle
            tally['pairs'] += 1
            tally['no_recorded_route' if not walk_signs else 'both_signs' if both else 'single_sign'] += 1
            tally['baseline_hides_sign'] += int(both)
            tally['simple_paths_miss_sign'] += int(cycle)
            graph_both |= both
            graph_cycle |= cycle
        tally['graphs_with_both_signs'] += int(graph_both)
        tally['graphs_with_cycle_added_sign'] += int(graph_cycle)
    assert data['summary'] == dict(tally, graphs=729, max_witness_edges=maximum)
    return data['summary']


if __name__ == '__main__':
    original = json.loads((ROOT / 'results/study.json').read_text())
    summary = validate(original)
    rejected = []
    for name in ('missing_pair', 'flipped_outcome', 'invalid_witness'):
        changed = deepcopy(original)
        if name == 'missing_pair':
            changed['graphs'][0]['pairs'].pop()
        elif name == 'flipped_outcome':
            changed['graphs'][414]['pairs'][1]['walks'] = {}
        else:
            changed['graphs'][414]['pairs'][1]['walks']['1'] = ['A', 'A', 'C']
        try:
            validate(changed)
        except (AssertionError, KeyError):
            rejected.append(name)
        else:
            raise AssertionError('Checker accepted '+name)
    out = dict(summary=summary, corruptions_rejected=rejected,
               source_sha256=hashlib.sha256((ROOT / 'results/study.json').read_bytes()).hexdigest(),
               scope='Separately implemented same-author numerical check; no external review')
    (ROOT / 'results/independent-check.json').write_text(json.dumps(out, indent=2)+'\n')
    print(json.dumps(out, indent=2))
