const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = {};
for (const file of ['subway_data','city_extremes_results','topology-rules','calculation-topology','solver-contract']) {
    new Function('window', fs.readFileSync(file+'.js','utf8'))(app);
}
const specs = require('../../data/december-network.json');
for (const [key,spec] of Object.entries(specs)) {
    const {nodes,edges} = app.subwayDataMap[key];
    const byName = new Map(nodes.map(n=>[n.name,n]));
    const geo = require('../../data/geometry/'+(key==='guangzhou'?'guangfo':key)+'.json');
    const sections = new Set([...Object.keys(geo.segments), ...geo.missing]);
    assert.equal(sections.size, edges.length);
    for (const edge of edges) assert(sections.has([edge.line,edge.u,edge.v].join('\t')));
    for (const [line,names] of Object.entries(spec.lines)) {
        names.forEach((name,i)=>{
            assert(byName.get(name).lines.includes(line));
            assert(geo.positions[name].every(Number.isFinite));
            if(i) assert.equal(edges.filter(e=>e.line===line && e.u===names[i-1] && e.v===name && e.straightLengthKm>0).length,1);
        });
    }
    const t = app.CalculationTopology.create(key,nodes,edges);
    const fingerprint = app.SolverContract.topologyFingerprint(t.nodes,t.edges);
    const results = Object.values(app.cityExtremeResults[key]);
    assert.equal(results.length,8);
    for (const entry of results) {
        assert.equal(entry.topologyFingerprint,fingerprint,key);
        assert.equal(entry.total,t.nodes.length);
        assert(entry.result?.weight>0);
    }
}
const {beijing,ningbo,qingdao} = app.subwayDataMap;
assert(!beijing.nodes.some(n=>n.name==='通州北关'));
assert(!beijing.edges.some(e=>e.line==='14号线' && [e.u,e.v].includes('大望路') && [e.u,e.v].includes('金台路')));
assert.equal(beijing.nodes.filter(n=>n.lines.includes('22号线')).length,20);
assert.equal(qingdao.nodes.filter(n=>n.lines.includes('2号线')).length,33);
assert(!ningbo.nodes.some(n=>n.name==='慈溪火车站'));
assert.deepEqual(ningbo.nodes.filter(n=>n.lines.includes('10号线') && n.lines.length>1).map(n=>n.name).sort(),['梅堰','孔浦','骆兴','永茂路'].sort());
console.log('December network, geometry and precomputed topology checks passed');
