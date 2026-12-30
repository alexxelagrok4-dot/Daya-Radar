const fs=require('fs'),vm=require('vm'),assert=require('assert');
const sources=['data.js','regional.js','registry-data.js','source-links.js','expansion.js',...fs.readdirSync('.').filter(p=>/^egrz-q4-\d\d\.js$/.test(p)).sort(),'egrz-q4-import.js','radar-signals.js','counterparty-data.js','forecast.js','forecast-ui.js','quantity.js','quantity-ui.js','signals-ui.js','pilot-data.js','pilot-ui.js','app.js'];
const audit=JSON.parse(fs.readFileSync('egrz-q4-audit.json'));
const old=JSON.parse(fs.readFileSync('baseline-radar.json')), oldById=new Map(old.map(r=>[r.id,r]));
let storage={};
function boot(){
 const els=new Map();const el=id=>{if(!els.has(id))els.set(id,{id,innerHTML:'',value:'',children:[],dataset:{},style:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){},removeAttribute(){},querySelectorAll(){return[]},clientWidth:390,clientHeight:650,scrollIntoView(){}});return els.get(id)};
 const ctx=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[]},window:{addEventListener(){},scrollTo(){}},location:{hash:'#overview',href:'https://example.test/'},history:{state:null,replaceState(s){this.state=s}},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},ResizeObserver:class{observe(){}},URL,URLSearchParams,console,requestAnimationFrame:()=>{}});
 for(const f of sources)vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
 return {ctx,el,run:s=>vm.runInContext(s,ctx)};
}
let {ctx,el,run}=boot();
assert.equal(run('records.length'),audit.summary.totalCards);
assert.equal(run('new Set(records.map(r=>r.id)).size'),audit.summary.totalCards);
assert.equal(run('records.filter(r=>r.priority==="A").length'),172+audit.summary.newPriorityA);
assert.equal(run('records.filter(r=>sourceGroups(r).includes("ЕГРЗ")).length'),244+audit.summary.newCards);
const numbers=run('records.flatMap(r=>(r.registryEntries||[]).map(e=>e.number))');
assert.equal(numbers.length,373+audit.summary.accepted);
assert.equal(new Set(numbers).size,numbers.length);
assert.equal(run('REGIONS.length'),17);assert.equal((el('region').innerHTML.match(/<optgroup/g)||[]).length,4);
assert(el('metrics').innerHTML.includes(String(audit.summary.totalCards)));const counts=run('Object.fromEntries(REGIONS.map(region=>[region,records.filter(r=>r.region===region).length]))');console.log('region counts',JSON.stringify(counts));
assert(run('records.every(r=>TYPES.includes(r.type)&&STAGES.includes(r.stage)&&r.products.every(p=>PRODUCTS.includes(p)))'));
assert(run('EGRZ_Q4_GROUPS.every(g=>{const r=records.find(r=>r.id===g[0]);return r&&r.registryEntries.length===g[6].length&&sourceStatus(r.source)==="exported"&&r.registryEntries.every(e=>[e.inn,e.technicalInn,e.designerInn].every(x=>!x||/^\\d{10}$/.test(x)))} )'));
for(const reg of run('REGIONS')){ctx.reg=reg;assert(run('filters.region=reg;selections().length')>0,reg);}
run('filters.region=""');run('renderBrowseMeta(selections())');assert(el('coverage').textContent.includes('17 из 17'));
for(const w of [390,1400]){
 el('map').clientWidth=w;run('fitSelection()');
 assert(run('(()=>{const el=$("map");const c=world(center.lat,center.lon,zoom);return selections().filter(hasCoord).every(r=>{const p=world(r.lat,r.lon,zoom);const x=p.x-c.x+el.clientWidth/2,y=p.y-c.y+el.clientHeight/2;return x>=0&&x<=el.clientWidth&&y>=0&&y<=el.clientHeight})})()')); console.log('map fit OK',w,run('zoom'));
}
const rows=run('records');for(const r of old)assert(rows.some(x=>x.id===r.id)); 
const newId=run('EGRZ_Q4_GROUPS[0][0]');ctx.target=newId;
run('records.find(r=>r.id===target).notes="тестовая заметка";records.find(r=>r.id===target).status="Квалификация";save()');
const snapshot=JSON.parse(storage['daiya-radar-v1']);assert.equal(snapshot.version,2);assert(snapshot.changes.some(x=>x.id===newId&&x.notes==='тестовая заметка'));assert(storage['daiya-radar-v1'].length<100000);console.log('compact storage size',storage['daiya-radar-v1'].length);
let second=boot();second.ctx.target=newId;assert.equal(second.run('records.find(r=>r.id===target).notes'),'тестовая заметка');assert.equal(second.run('records.length'),audit.summary.totalCards);
storage={'daiya-radar-v1':JSON.stringify({records:[{...old[0],notes:'legacy note',status:'Квалификация'}],base:{lat:45.1,lon:39.1,label:'legacy base'}})};
let third=boot();third.ctx.oldId=old[0].id;assert.equal(third.run('records.find(r=>r.id===oldId).notes'),'legacy note');assert.equal(third.run('records.length'),audit.summary.totalCards);third.run('save()');assert(JSON.parse(storage['daiya-radar-v1']).version===2);
console.log('PASS',audit.summary.totalCards,'cards',numbers.length,'unique conclusion IDs, source statuses, all filters, map fit, compact storage, legacy migration and existing IDs');
