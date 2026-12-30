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
    // Hangzhou Line 6 branches share track and repeat the same section keys.
    assert.deepEqual(sections, new Set(edges.map(e=>[e.line,e.u,e.v].join('\t'))));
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
    for (const [rule,entry] of Object.entries(app.cityExtremeResults[key])) {
        assert.equal(entry.topologyFingerprint,fingerprint,key);
        assert.equal(entry.total,t.nodes.length);
        assert(entry.result?.weight>0);
        const check = app.SolverContract.verifyResult({
            nodes:t.nodes, edges:t.edges, start_station:entry.result.path_stations[0], end_station:null,
            mode:rule.startsWith('loop')?'loop':'path', allow_station_reuse:rule.includes('reuse'),
            allow_line_reuse:true, max_transfers:null, max_lines:null, waypoints:[],
            optimize_metric:rule.includes('distance')?'distance':'edges'
        },entry.result);
        assert(check.ok, key+' '+rule+' '+JSON.stringify(check.errors));
    }
}
const {beijing,ningbo,qingdao} = app.subwayDataMap;
assert(!beijing.nodes.some(n=>n.name==='通州北关'));
assert(!beijing.edges.some(e=>e.line==='14号线' && [e.u,e.v].includes('大望路') && [e.u,e.v].includes('金台路')));
assert.equal(beijing.nodes.filter(n=>n.lines.includes('22号线')).length,20);
assert.equal(qingdao.nodes.filter(n=>n.lines.includes('2号线')).length,33);
assert(!ningbo.nodes.some(n=>n.name==='慈溪火车站'));
assert.deepEqual(ningbo.nodes.filter(n=>n.lines.includes('10号线') && n.lines.length>1).map(n=>n.name).sort(),['梅堰','孔浦','骆兴','永茂路'].sort());
const {guangzhou,hangzhou} = app.subwayDataMap;
assert.deepEqual(guangzhou.nodes.find(n=>n.name==='建设六马路').lines.slice().sort(),['12号线','13号线']);
assert.deepEqual(guangzhou.nodes.find(n=>n.name==='淘金').lines,['5号线']);
assert.deepEqual(guangzhou.nodes.find(n=>n.name==='官桥').lines,['4号线']);
assert(!guangzhou.edges.some(e=>e.line==='4号线' && [e.u,e.v].includes('新造') && [e.u,e.v].includes('石碁')));
const shapes = require('../../data/geometry/guangfo.json');
assert.deepEqual(shapes.segments['4号线\t新造\t官桥'].points.at(-1),shapes.positions['官桥']);
assert.deepEqual(shapes.segments['4号线\t官桥\t石碁'].points[0],shapes.positions['官桥']);
assert(!hangzhou.nodes.some(n=>['狮子山','八字桥','下渚湖','舞阳'].includes(n.name)));
assert(hangzhou.edges.some(e=>e.line==='10号线' && e.u==='启航路' && e.v==='地信小镇'));
for (const [city,line,count] of [[guangzhou,'12号线',25],[guangzhou,'13号线',34],[hangzhou,'10号线',22]]) {
    const edges = city.edges.filter(e=>e.line===line);
    assert.equal(edges.length,count-1);
    assert.equal(new Set(edges.map(e=>e.color)).size,1);
    const seen = new Set([edges[0].u]);
    for(let i=0;i<count;i++) for(const {u,v} of edges) if(seen.has(u)||seen.has(v)) seen.add(u).add(v);
    assert.equal(seen.size,count);
}
console.log('December network, geometry and precomputed topology checks passed');
