"""Update only the listed networks and retain verified paths for unchanged sections."""
import json
import sys
from pathlib import Path
from build_city_geometry import gcj_to_wgs, dist

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
import compile_subways as compiler

target = str(root / 'subway_data.js')
cities = compiler.load_existing_compiled_data(target)
for key, spec in json.loads((root / 'data/december-network.json').read_text()).items():
    city = cities[key]
    city['city'] = next(c['name'] for c in json.loads((root / 'data/cities.json').read_text()) if c['key'] == key)
    nodes = {node['name']: node for node in city['nodes']}
    compiler.apply_december_network(key, nodes, city['edges'])
    compiler.attach_station_ids(key, nodes)
    city['nodes'] = list(nodes.values())
    filename = 'guangfo' if key == 'guangzhou' else key
    path = root / f'data/geometry/{filename}.json'
    raw = path.read_text()
    for old, new in spec['rename'].items():
        if old in json.loads(raw)['positions']:
            raw = raw.replace(old, new)
    geo = json.loads(raw)
    for station in spec.get('skipped', []):
        geo['positions'].pop(station, None)
        if station in geo['osmStations']:
            geo['osmStations'].remove(station)
    for name, node in nodes.items():
        geo['positions'].setdefault(name, [round(v, 6) for v in gcj_to_wgs(node['lng'], node['lat'])])
    if spec.get('osm'):
        geo['osmStations'] = sorted(set(geo['osmStations']) | spec['osm'].keys())
        geo['meta']['matchedStations'] = len(geo['osmStations'])
    # Preserve the reviewed Line 4 track on both sides of the new stop.
    if key == 'guangzhou':
        original = geo['segments'].pop('4号线\t新造\t石碁', None)
        if original:
            points = original['points']
            stop = geo['positions']['官桥']
            i = min(range(1, len(points)), key=lambda i: dist(points[i-1], stop)
                    + dist(stop, points[i]) - dist(points[i-1], points[i]))
            for a, b, path_points in [('新造','官桥', points[:i]+[stop]), ('官桥','石碁',[stop]+points[i:])]:
                length = sum(dist(a1, b1) for a1, b1 in zip(path_points, path_points[1:]))
                geo['segments'][f'4号线\t{a}\t{b}'] = dict(original, u=a, v=b, points=path_points, osmLengthM=round(length))
    keys = {f"{e['line']}\t{e['u']}\t{e['v']}" for e in city['edges']}
    geo['segments'] = {k: v for k, v in geo['segments'].items() if k in keys}
    geo['missing'] = sorted(keys - geo['segments'].keys())
    geo['meta'].update(totalStations=len(nodes), totalSegments=len(keys), matchedSegments=len(geo['segments']))
    path.write_text(json.dumps(geo, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(key, len(nodes), len(keys), len(geo['segments']))
compiler.validate_compiled_data(cities, set(cities))
compiler.write_compiled_data(cities, target)
