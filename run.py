"""Enumerate the prospectively fixed finite signed-graph census."""
from collections import deque, Counter
from itertools import product
from pathlib import Path
import hashlib
import json
import time

ROOT = Path(__file__).resolve().parent


def routes(edges, source, target, mode):
    queue = deque([(source, 1, [source])])
    seen = {(source, 1)}
    found = {}
    while queue:
        node, sign, path = queue.popleft()
        for neighbour, weight in edges[node]:
            if mode == 'simple' and neighbour in path:
                continue
            next_sign = sign * weight
            next_path = path + [neighbour]
            if neighbour == target and str(next_sign) not in found:
                found[str(next_sign)] = next_path
                if mode == 'shortest':
                    return found
            if mode == 'simple':
                queue.append((neighbour, next_sign, next_path))
            elif (neighbour, next_sign) not in seen:
                seen.add((neighbour, next_sign))
                queue.append((neighbour, next_sign, next_path))
    return found


def census():
    spec = json.loads((ROOT / 'inputs.json').read_text())
    graphs = []
    counts = Counter()
    lengths = []
    for graph_id, values in enumerate(product(spec['edge_values'], repeat=6), 1):
        edges = {node: [] for node in spec['nodes']}
        for (a, b), value in zip(spec['edges'], values):
            if value:
                edges[a].append((b, value))
        pairs = []
        for a, b in spec['endpoint_pairs']:
            baseline = routes(edges, a, b, 'shortest')
            simple = routes(edges, a, b, 'simple')
            walks = routes(edges, a, b, 'walk')
            ambiguous = len(walks) == 2
            missed = bool(set(walks) - set(simple))
            counts['pairs'] += 1
            counts['no_recorded_route' if not walks else 'both_signs' if ambiguous else 'single_sign'] += 1
            counts['baseline_hides_sign'] += int(ambiguous)
            counts['simple_paths_miss_sign'] += int(missed)
            lengths.extend(len(path) - 1 for path in walks.values())
            pairs.append(dict(source=a, target=b, baseline=baseline,
                              simple=simple, walks=walks, cycle_adds_sign=missed))
        counts['graphs_with_both_signs'] += int(any(len(p['walks']) == 2 for p in pairs))
        counts['graphs_with_cycle_added_sign'] += int(any(p['cycle_adds_sign'] for p in pairs))
        graphs.append(dict(id=graph_id, values=list(values), pairs=pairs))
    return dict(schema=1, scope='Complete authored three-node signed-graph census; not measured policy effects',
                input_sha256=hashlib.sha256((ROOT / 'inputs.json').read_bytes()).hexdigest(),
                spec=spec, summary=dict(counts, graphs=len(graphs), max_witness_edges=max(lengths)), graphs=graphs)


if __name__ == '__main__':
    started = time.time()
    (ROOT / 'analysis').mkdir(exist_ok=True)
    result = census()
    output = ROOT / 'results/study.json'
    output.write_text(json.dumps(result, separators=(',', ':')) + '\n')
    (ROOT / 'analysis/run.json').write_text(json.dumps(dict(
        command='python3 run.py', elapsed_seconds=time.time()-started,
        sha256=hashlib.sha256(output.read_bytes()).hexdigest()), indent=2)+'\n')
    print(json.dumps(result['summary'], indent=2))
