const assert = require('node:assert/strict');
const fs = require('node:fs');
const contract = require('../../solver-contract.js');
const w = {};
for (const file of ['topology-rules.js', 'calculation-topology.js', 'subway_data.js', 'city_extremes_results.js']) {
    new Function('window', fs.readFileSync(file, 'utf8'))(w);
}
const city = w.subwayDataMap.beijing;
const topology = w.CalculationTopology.create('beijing', city.nodes, city.edges);
const entries = w.cityExtremeResults.beijing;
const expected = ['path-reuse', 'loop-reuse', 'path-simple', 'loop-simple',
    'path-reuse-distance', 'loop-reuse-distance', 'path-simple-distance', 'loop-simple-distance'];
assert.deepEqual(Object.keys(entries).sort(), expected.sort());
for (const [key, entry] of Object.entries(entries)) {
    assert.equal(entry.total, topology.nodes.length, key);
    assert.equal(entry.topologyFingerprint, contract.topologyFingerprint(topology.nodes, topology.edges), key);
    assert.ok(entry.result, `${key}: missing route`);
    assert.ok(Number.isInteger(entry.timedOutStarts) && entry.timedOutStarts >= 0 && entry.timedOutStarts <= entry.total, key);
    const result = entry.result;
    const validation = contract.verifyResult({
        nodes: topology.nodes, edges: topology.edges,
        start_station: result.path_stations[0], end_station: null,
        mode: key.startsWith('loop') ? 'loop' : 'path',
        allow_station_reuse: key.includes('reuse'), allow_line_reuse: true,
        max_transfers: null, max_lines: null, waypoints: [],
        optimize_metric: key.includes('distance') ? 'distance' : 'edges'
    }, result);
    assert.ok(validation.ok, `${key}: ${JSON.stringify(validation.errors)}`);
}
console.log('Beijing precomputed routes match the current topology and route rules');
