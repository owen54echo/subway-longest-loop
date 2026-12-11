import copy
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
import compile_subways as compiler

data = compiler.load_existing_compiled_data(str(ROOT / 'subway_data.js'))
city = data['tianjin']
spec = json.loads((ROOT / 'data/tianjin-line-8.json').read_text())
names = [station['name'] for station in spec['stations']]
nodes = {node['name']: node for node in city['nodes']}
assert len(names) == 30 and names[0] == '中北' and names[-1] == '咸水沽西'
line8 = [edge for edge in city['edges'] if edge['line'] == '8号线']
assert [(e['u'], e['v']) for e in line8] == list(zip(names, names[1:]))
assert all('8号线' in nodes[name]['lines'] for name in names)
assert '6号线' in nodes['渌水道']['lines']
assert all('6号线' not in nodes[name]['lines'] for name in names[22:])
assert '出站换乘' in nodes['天津大学六里台']['transferNote']
assert not any(e['line'] == '6号线' and e['u'] in names[21:] and e['v'] in names[21:] for e in city['edges'])
geometry = json.loads((ROOT / 'data/geometry/tianjin.json').read_text())
assert all(name in geometry['positions'] for name in names)
before = copy.deepcopy((nodes, city['edges']))
compiler.apply_tianjin_line8(nodes, city['edges'])
assert (nodes, city['edges']) == before
print('Tianjin Line 8 topology, geometry, transfer note and rebuild contract ok')
