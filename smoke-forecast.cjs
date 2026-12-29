const fs=require('fs'),vm=require('vm'),assert=require('assert');
const sources=['data.js','regional.js','registry-data.js','source-links.js','expansion.js',...fs.readdirSync('.').filter(p=>/^egrz-q4-\d\d\.js$/.test(p)).sort(),'egrz-q4-import.js','forecast.js','forecast-ui.js','app.js'];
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
