const fs=require('fs'),vm=require('vm'),assert=require('assert');
const sources=['data.js','regional.js','registry-data.js','source-links.js','expansion.js',...fs.readdirSync('.').filter(p=>/^egrz-q4-\d\d\.js$/.test(p)).sort(),'egrz-q4-import.js','radar-signals.js','forecast.js','forecast-ui.js','signals-ui.js','app.js'];
let storage={};
function boot(){
 const els=new Map();const el=id=>{if(!els.has(id))els.set(id,{id,innerHTML:'',value:'',children:[],dataset:{},style:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){},removeAttribute(){},querySelectorAll(){return[]},scrollIntoView(){},reset(){},showModal(){},close(){}});return els.get(id)};
 const ctx=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[]},window:{addEventListener(){},scrollTo(){}},location:{hash:'#forecast',href:'https://example.test/'},history:{state:null,replaceState(s){this.state=s}},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},ResizeObserver:class{observe(){}},URL,URLSearchParams,console,clearTimeout(){},setTimeout(){return 1},requestAnimationFrame:()=>{}});
 for(const f of sources)vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
 return {ctx,el,run:s=>vm.runInContext(s,ctx)};
}
const {ctx,el,run}=boot();
assert.equal(run('records.length'),2224);assert(el('dfQueue').innerHTML.includes('df-row'));assert(el('dfMatrix').innerHTML.includes('Опалубка'));
const report=run(`(()=>{const a=dfAll(records,"2026-12-29");return {signals:a.length,objects:new Set(a.map(x=>x.id)).size,horizons:Object.fromEntries(DF_HORIZONS.map(h=>[h,a.filter(x=>x.horizon===h).length])),products:Object.fromEntries(DF_PRODUCTS.map(p=>[p,a.filter(x=>x.product===p).length])),companies:dfCompanyIndex(records).length,linked:new Set(dfCompanyIndex(records).flatMap(c=>c.ids)).size,confirmed:a.filter(x=>x.evidence==="Подтверждён срок"||x.evidence==="Получен запрос").length,nonNullQty:a.filter(x=>x.quantity!==null).length,unique:new Set(a.map(x=>x.id+"|"+x.product)).size}})()`);
console.log(JSON.stringify(report,null,2));assert.equal(report.signals,report.unique);assert.equal(report.nonNullQty,0);assert.equal(report.confirmed,0);assert.equal(Object.values(report.horizons).reduce((a,b)=>a+b),report.signals);
run('location.hash="#companies";route()');assert(el('dfCompanyRows').innerHTML.includes("ИНН"));assert(el('companies').hidden===false);
run('location.hash=objectHash(records[0].id,"#forecast");route()');assert(el('detail').innerHTML.includes("Прогноз потребности"));assert.equal(run('backHash'),"#forecast");
const test=`(()=>{let r={id:"test",name:"Тест",stage:"Проектирование / экспертиза",observed:"2026-12-29",registryType:"ЕГРЗ",products:["Аренда опалубки","Продажа опалубки","Аренда бытовок","Леса"]};const get=(p="Опалубка",d="2026-12-29")=>dfForecast(r,d).find(x=>x.product===p);const a=get();if(a.start!=="2027-02-27"||a.end!=="2027-08-26"||a.horizon!=="31–90 дней"||a.quantity!==null||a.evidence!=="Публичный документ")return "scenario";
if(dfForecast(r,"2026-12-29").length!==3)return "dedup";if(get("Опалубка","2026-12-28").horizon!=="Уточнить")return "future";if(get("Опалубка","2027-07-01").horizon!=="Уточнить")return "stale";
r.forecastEvents=[{kind:"stage",stage:"Земляные работы",date:"2026-12-29",note:"подтверждено"},{kind:"need",product:"Опалубка",date:"2026-12-29",status:"Срок подтверждён",note:"Тест",start:"2027-01-01",end:"2027-01-31",quantity:150,mode:"Аренда"},{kind:"need",product:"Бытовки",date:"2026-12-29",status:"Нет потребности",note:"Тест"}];
if(get().quantity!==150||get().evidence!=="Подтверждён срок"||get().horizon!=="0–30 дней")return "confirmed";if(get("Бытовки").horizon!=="Закрыто"||get("Леса").stage!=="Земляные работы")return "per-product";if(get("Опалубка","2027-02-01").quantity!==null||get("Опалубка","2027-02-01").horizon!=="Уточнить")return "expired";r.stage="На паузе";r.forecastEvents=[];if(get().horizon!=="Закрыто")return "paused";return "PASS"})()`;
assert.equal(run(test),"PASS");
const id=run("records[0].id");ctx.id=id;
run('dfTarget=id;$("dfEventDate").value="2026-12-29";$("dfEventKind").value="need";$("dfEventProduct").value="Бытовки";$("dfEventStatus").value="Срок подтверждён";$("dfStart").value="2027-01-10";$("dfEnd").value="2027-01-31";$("dfQty").value="12";$("dfEventMode").value="Аренда";$("dfEventNote").value="test local request";$("dfEventForm").onsubmit({preventDefault(){}})');
assert.equal(run('dfForecast(records[0],"2026-12-29").find(x=>x.product==="Бытовки").quantity'),12);
assert(JSON.parse(storage['daiya-radar-v1']).changes.some(x=>x.id===id&&x.forecastEvents?.[0]?.quantity===12));
let second=boot();assert.equal(second.run('dfForecast(records[0],"2026-12-29").find(x=>x.product==="Бытовки").quantity'),12);
console.log("PASS: scenarios, as-of, expiry, no synthetic quantities, per-product closure, company route, detail route and local event persistence");
const publicReport=run(`(()=>{const a=rpCases("2026-12-29"),school=rpForProject("EGRZ-23-2-1-3-067864-2026","2026-12-29")[0],f=dfAll(records,"2026-12-29");return {procedures:RADAR_PROC.length,cases:a.length,regions:new Set(a.flatMap(rpRegions)).size,byStatus:Object.fromEntries([...new Set(a.map(x=>x.status))].map(s=>[s,a.filter(x=>x.status===s).length])),schoolProcedures:school.procedures.length,schoolForecast:f.find(x=>x.id===school.projectId&&x.product==="Опалубка"),sochi:f.filter(x=>["KK-S01","EGRZ-23-2-1-2-065777-2026"].includes(x.id)).map(x=>[x.id,x.stage,x.anchor,x.product])}})()`);
console.log(JSON.stringify(publicReport,null,2));assert.equal(publicReport.procedures,25);assert.equal(publicReport.cases,24);assert.equal(publicReport.schoolProcedures,2);assert.equal(publicReport.schoolForecast.evidence,"Публичная закупка");assert.equal(publicReport.schoolForecast.horizon,"Уточнить");assert.equal(publicReport.schoolForecast.quantity,null);
assert.equal(publicReport.sochi.length,3);assert(publicReport.sochi.every(x=>x[0]==="EGRZ-23-2-1-2-065777-2026"&&x[1]==="Фундамент"&&x[2]==="2026-12-08"));
assert.equal(run('rpStatus(RADAR_PROC.find(x=>x.id==="GP-636979"),"2026-12-30")'),"Срок прошёл");
assert.equal(run('rpStatus(RADAR_PROC.find(x=>x.id==="KT-2478449694"),"2026-12-29")'),"Отменено");
assert.equal(run('rpStatus(RADAR_PROC.find(x=>x.id==="EIS-32616755297"),"2027-01-08")'),"Перепроверить статус");
assert.equal(run('rpStatus(RADAR_PROC.find(x=>x.id==="RT-97688427"),"2026-12-29")'),"Уточнить предмет");
assert.equal(run('rpCases("2026-12-29").find(x=>x.id==="B2B-4723513").quantity'),12);
assert.equal(run('rpCases("2026-12-29").find(x=>x.id==="B2B-4633350").quantity'),1760);
assert(run('RADAR_PROC.every(x=>!x.projectId||records.some(r=>r.id===x.projectId))'));
assert(run('RADAR_MILESTONES.every(x=>records.some(r=>r.id===x.projectId)&&(!x.aliasId||records.some(r=>r.id===x.aliasId)))'));
assert.equal(run('new Set(RADAR_PROC.map(x=>x.id)).size'),25);
run('location.hash="#signals";route()');assert(el('signals').hidden===false);assert(el('rpRows').innerHTML.includes("НСРЗ СРВ"));assert(el('rpRows').innerHTML.includes("1760")||el('rpRows').innerHTML.includes("1 760"));assert(el('rpRows').innerHTML.includes("История и источники (2)"));
run('location.hash=objectHash("EGRZ-23-2-1-3-067864-2026","#signals");route()');assert(el('detail').innerHTML.includes("Дополнительные публичные события"));assert(el('detail').innerHTML.includes("4704266"));assert.equal(run('backHash'),"#signals");
assert(run('(()=>{const a=records.find(r=>r.id==="KK-S01"),c=records.find(r=>r.id==="EGRZ-23-2-1-2-065777-2026");a.notes="Локальная работа";const result=dfAll(records,"2026-12-29");delete a.notes;return result.some(x=>x.id===a.id)&&!result.some(x=>x.id===c.id)})()'));
console.log("PASS: public evidence, temporal status, repeat procedures, project links, provenance, conservative deduplication");

assert.equal(publicReport.regions,14);
assert(run('RADAR_PROC.every(x=>rpRegions(x).every(r=>REGIONS.includes(r)))'));
assert.equal(run('rpCases("2026-12-29").filter(x=>x.caseId==="EIS-32616632399").length'),1);
for(const region of ["Республика Северная Осетия — Алания","Чеченская Республика"]){el("rpRegion").value=region;assert.equal(run('rpFiltered().filter(x=>x.caseId==="EIS-32616632399").length'),1);}
el("rpRegion").value="";
console.log("PASS: multiregional case filters and distinct count");
