const fs=require('fs'),vm=require('vm'),assert=require('assert');
const sources=['data.js','regional.js','registry-data.js','source-links.js','expansion.js',...fs.readdirSync('.').filter(p=>/^egrz-q4-\d\d\.js$/.test(p)).sort(),'egrz-q4-import.js','radar-signals.js','counterparty-data.js','forecast.js','forecast-ui.js','quantity.js','quantity-ui.js','signals-ui.js','pilot-data.js','pilot-ui.js','app.js'];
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
const qr=run(`(()=>{const a=dqRows(records,"2026-12-29");return a.map(x=>({id:x.key,form:x.form?.map(y=>({volume:y.volume,days:y.days,vertical:y.vertical,deck:y.deck,support:y.support,net:y.netVertical})),cab:x.cab?.map(y=>({people:y.people,site:y.site,living:y.living,net:y.net})),formCalendar:x.formCalendar,cabCalendar:x.cabCalendar}))})()`);
console.log(JSON.stringify(qr,null,2));
assert.equal(qr.length,12);assert.equal(qr.filter(x=>x.formCalendar).length,1);assert.equal(qr.filter(x=>x.cabCalendar).length,0);
assert(run('Object.keys(DQ_PUBLIC).every(id=>records.some(r=>r.id===id))'));
assert(run('dqRows(records,"2026-12-29").every(x=>(!x.form||x.form.every(y=>y.netVertical===null&&y.tonnesVertical===null))&&(!x.cab||x.cab.every(y=>y.net===null)))'));
assert.equal(run('dqPark(1000,100,5,1,1)'),50);
assert.equal(run('dqPark(1000,100,5,1,1,150)'),150);
assert.equal(run('dqPark(1000,10,50,2,1.1)'),1100);
assert.equal(run('dqPark(1000,100,5,1,1,1100)'),null);
assert(run('(()=>{const p={...DQ_F_DEFAULT,value:1000,peak:1,reserve:1};const a=dqForm(p)[1],b=dqForm({...p,days:p.days*2})[1];return b.vertical<a.vertical&&b.deck<a.deck&&a.support>=a.deck})()'));
assert(run('(()=>{const p={...DQ_F_DEFAULT,value:1000};return dqForm({...p,vert:.8,slab:.5})===null&&dqForm({...p,days:0})===null})()'));
assert.equal(run('dqCab({...DQ_C_DEFAULT,basis:"peak",value:100,living:0})[1].living'),0);
assert(run('dqCab({...DQ_C_DEFAULT,basis:"peak",value:100,existing:1000})[1].net===0'));
assert(run('(()=>{const p={...DQ_F_DEFAULT,value:1000,days:10,start:"2027-01-01"},f=dqForm(p),r={formCalendar:true,form:f,p:{form:p},key:"a"},r2={...r,key:"b",p:{form:{...p,start:"2027-01-21"}}};const m=dqCalendar([r,r2],"2027-01-01",1)[0];return m.count===2&&m.peaks[1].vertical===f[1].vertical})()'));
assert(run('(()=>{const r=records.find(r=>r.id==="KK-S01"),c=records.find(r=>r.id==="EGRZ-23-2-1-2-065777-2026");r.quantityProfile={...DQ_PUBLIC[c.id],version:1,date:"2026-12-29"};c.quantityProfile={...r.quantityProfile};const rows=dqRows(records,"2026-12-29");delete r.quantityProfile;delete c.quantityProfile;return rows.filter(x=>x.key===c.id).length===1&&rows.find(x=>x.key===c.id).conflict&&!rows.find(x=>x.key===c.id).formCalendar})()'));
run('location.hash="#quantity";route()');assert(el('quantity').hidden===false);assert(el('dqRows').innerHTML.includes("4 681"));assert(el('dqCalendar').innerHTML.includes("2027-01"));
run('location.hash=objectHash("EGRZ-23-2-1-2-065777-2026","#quantity");route()');assert(el('detail').innerHTML.includes("Расчёт парка оборудования"));assert.equal(run('backHash'),"#quantity");
console.log("PASS: turnover, maximum simultaneous bay, scope, missing vs zero, no net demand hallucination, cabin components, concurrent monthly peak and exact alias");

assert.equal(run("DP_COHORT.length"),100);
assert.equal(run("new Set(DP_COHORT.map(x=>x.id)).size"),100);
assert.equal(run("new Set(dpRows().map(x=>x.r.region)).size"),17);
assert.equal(run("Object.keys(DP_RESEARCH).length"),28);
assert.equal(run('dqForm({...DQ_F_DEFAULT,basis:"area",value:6400,intensity:.65,placed:1700})[1].volume'),2460);
assert.equal(run('dqForm({...DQ_F_DEFAULT,basis:"area",value:6400,intensity:.65,placed:1700,remain:.9})'),null);
assert(run('dqCab({...DQ_C_DEFAULT,basis:"peak",value:100,siteShare:.5})[1].served===50'));
run('location.hash="#pilot";route()');assert(el('pilot').hidden===false);assert(el('dpRows').innerHTML.includes("Туапсе"));assert(el('dpCalendar').innerHTML.includes("2027-12"));
assert.equal(run("dpScenario(dpRows()).length"),6);
run('location.hash=objectHash("EXT-VG-001","#pilot");route()');assert(el('detail').innerHTML.includes("Пилот TOP-100"));assert.equal(run('backHash'),"#pilot");
console.log("PASS: cohort, evidence checks, subtract actual placed concrete, site share, conditional calendar, detail routing");

// Protection is an explicit, independent demand family; no stage-based demand or invented quantities.
assert(el('dfProduct').innerHTML.includes("Антидроновая защита"));
assert(el('rpProduct').innerHTML.includes("Антидроновая защита"));
assert(el('product').innerHTML.includes("Антидроновая защита"));
assert.equal(report.products["Антидроновая защита"],0);
assert(run(`(()=>{const p=DF_PROTECTION,r={id:"protection-test",name:"Тест",stage:"Введён / завершён",products:["Леса"],observed:"2026-12-29"};
const get=()=>dfForecast(r,"2026-12-30").find(x=>x.product===p);
if(get())return false;r.products.push(p);let x=get();if(x.horizon!=="Уточнить"||x.quantity!==null||x.start||x.evidence!=="Не подтверждено")return false;
r.forecastEvents=[{kind:"need",product:p,status:"Срок подтверждён",date:"2026-12-30",note:"Тестовый запрос",start:"2027-01-10",end:"2027-01-20",quantity:25,mode:"Покупка"}];x=get();if(x.quantity!==25||x.unit!=="м²"||x.horizon!=="0–30 дней"||x.evidence!=="Подтверждён срок")return false;
r.forecastEvents.push({kind:"need",product:p,status:"Нет потребности",date:"2026-12-30",note:"Тест"});return get().horizon==="Закрыто"})()`));
console.log("PASS: explicit protection category, filters and independent post-construction demand");

// Independent corporate records and one-click product/horizon routes.
const cpFixture={format:"daiya-counterparty-signals-v1",counterpartySignals:[{inn:"9999999999",name:"Тестовый контрагент",sector:"Гражданская промышленность",product:"Антидроновая защита",evidence:"Гипотеза",sourceId:"test-fixture",observed:"2026-12-29",checked:"2026-12-29",summary:"Тест, без доказанной потребности",region:"Федеральный уровень",regionBasis:"Корпоративный уровень",procedure:"",source:"https://example.test/"}]};
assert.equal(run('cpPublic().length'),17);
assert.equal(run('new Set(cpPublic().map(s=>s.inn)).size'),15);
assert.equal(run('cpCompanyIndex(records).length'),2219);
assert(run('(()=>{cpSave(cpPublic());const n=cpLoad().length===17&&cpCompanyIndex(records).length===2219;cpSave([]);return n})()'));
assert(el('dfCompanyRows').innerHTML.includes("Очаково")||run('cpCompanyIndex(records).some(c=>c.name.includes("Очаково"))'));
ctx.cpFixture=cpFixture;
assert(run('(()=>{const a=cpParse(cpFixture),m=cpMerge(a,a);return m.length===1&&cpCompanyIndex(records,m).filter(c=>c.inn==="9999999999").length===1&&cpCompanyIndex(records,m).find(c=>c.inn==="9999999999").ids.length===0})()'));
assert(run('(()=>{const a=cpParse(cpFixture);cpSave(a);return cpLocalLoad().length===1&&cpLoad().some(s=>s.sourceId==="test-fixture")})()'));
run('location.hash="#companies?product="+encodeURIComponent(DF_PROTECTION);route()');
assert(el('dfCompanyRows').innerHTML.includes("Тестовый контрагент"));
assert(el('dfCompanyRows').innerHTML.includes("Независимо от строительства"));
run('cpSave([]);location.hash=dfFocusHash("Леса","urgent");route()');
assert.equal(run('dfFocusMode'),"urgent");
assert.equal(el('dfProduct').value,"Леса");
assert(run('(()=>{const rows=dfFiltered(dfAll(records));return rows.length>0&&rows.every(x=>x.horizon==="0–30 дней"&&x.product==="Леса")})()'));
assert(el('dfQueue').innerHTML.includes("В работу"));
run('location.hash=dfFocusHash("Леса","closest");route()');
assert(run('(()=>{const rows=dfFiltered(dfAll(records)),t=dfDate(dfToday());return rows.length>0&&rows.every(x=>x.start&&x.end&&!["Уточнить","Закрыто"].includes(x.horizon))&&rows.every((x,i)=>!i||Math.max(t,dfDate(rows[i-1].start))<=Math.max(t,dfDate(x.start)))})()'));
run('location.hash="#overview";route()');assert(el('overviewFocusCards').innerHTML.includes("Срочно"));assert(el('overviewFocusCards').innerHTML.includes("Антидроновая защита"));
if(process.env.DAYA_PRIVATE_TEST_FILE){
 const data=JSON.parse(fs.readFileSync(process.env.DAYA_PRIVATE_TEST_FILE,"utf8"));ctx.privateData=data;
 console.log("PRIVATE_IMPORT_AUDIT",JSON.stringify(run('(()=>{const q=cpParse(privateData),existing=dfCompanyIndex(records),before=new Set(existing.map(x=>x.inn)),companies=new Set(q.map(x=>x.inn)),after=cpCompanyIndex(records,cpMerge(q,q));return {signals:q.length,unique:companies.size,already:[...companies].filter(x=>before.has(x)).length,new:[...companies].filter(x=>!before.has(x)).length,base:existing.length,after:after.length}})()')));
}
console.log("PASS: corporate signal import, deduplication, separate evidence, focus deep links and chronological ordering");
