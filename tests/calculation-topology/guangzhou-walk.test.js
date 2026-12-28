const assert = require('node:assert/strict');
const fs = require('node:fs');
const w = {};
for (const f of ['topology-rules','route-rules','calculation-topology','subway_data']) {
    new Function('window',fs.readFileSync(f+'.js','utf8'))(w);
}
const city = w.subwayDataMap.guangzhou;
const t = w.CalculationTopology.create('guangzhou',city.nodes,city.edges);
const hub = t.normalizeStation('淘金');
assert.equal(hub,t.normalizeStation('建设六马路'));
assert(t.isWalk('淘金','建设六马路'));
assert(!city.edges.some(e=>t.isWalk(e.u,e.v)));
let result;
const worker = new Function('postMessage','let onmessage;'+fs.readFileSync('solver-worker.js','utf8')+'\nreturn onmessage;')(m=>{if(m.type==='result') result=m;});
for(const [a,b] of [['小北','麓湖'],['执信','区庄'],['麓湖','执信'],['小北','区庄']]){
    const edges = [a,b].map(name=>t.edges.find(e=>[e.u,e.v].includes(name)&&[e.u,e.v].includes(hub)));
    const changes = edges[0].line!==edges[1].line;
    assert.equal(w.SubwayRouteRules.countTransfers(edges),Number(changes));
    assert.equal(t.isThroughServiceTransition(...edges),false);
    assert.equal(t.isWalk(...edges.map(e=>t.platformName(hub,e))),edges.some(e=>e.line==='5号线')&&changes);
    for(const limit of [0,1]){
        result=null;
        worker({data:{start_station:a,end_station:b,mode:'path',allow_station_reuse:false,allow_line_reuse:true,max_transfers:limit,max_lines:null,waypoints:[],optimize_metric:'edges',nodes:[a,hub,b].map(name=>({name})),edges,timeout:1}});
        assert(result);
        assert.equal(result.weight,changes&&!limit?-1:2);
    }
}
console.log('Guangzhou walking transfers and zero-transfer restrictions passed');
