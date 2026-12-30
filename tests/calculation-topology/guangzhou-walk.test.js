const assert = require('node:assert/strict');
const fs = require('node:fs');
const w = {};
for (const f of ['topology-rules','route-rules','calculation-topology','subway_data']) {
    new Function('window',fs.readFileSync(f+'.js','utf8'))(w);
}
const city = w.subwayDataMap.guangzhou;
const t = w.CalculationTopology.create('guangzhou',city.nodes,city.edges);
const core = require('../../network-research-core.js');
for (const name of ['淘金','建设六马路']) {
    assert.equal(t.normalizeStation(name),name);
    assert.deepEqual(t.getMapStationNames(name),[name]);
    const other = name === '淘金' ? '建设六马路' : '淘金';
    const closed = w.CalculationTopology.create('guangzhou',city.nodes.filter(n=>n.name!==name),
        city.edges.filter(e=>e.u!==name && e.v!==name));
    assert(closed.nodes.some(n=>n.name===other));
    assert(closed.edges.some(e=>e.u===other || e.v===other));
}
const g = core.graph(t.nodes,t.edges,city.nodes);
assert.equal(t.nodes.length,397);
assert.equal(g.adj[g.names.get('淘金')].length,2);
assert.equal(g.adj[g.names.get('建设六马路')].length,4);
for (const weighted of [false,true]) {
    assert(core.path(g,'淘金','建设六马路',weighted).path_edges.length>1);
    assert(core.path(g,'小北','麓湖',weighted).path_edges.length>2);
    assert.deepEqual(core.path(g,'小北','区庄',weighted).path_stations,['小北','淘金','区庄']);
    assert.deepEqual(core.path(g,'麓湖','烈士陵园',weighted).path_stations,['麓湖','建设六马路','烈士陵园']);
}
console.log('Independent rail stations and closures verified');
