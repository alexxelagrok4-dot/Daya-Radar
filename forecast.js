"use strict";
// DAYA Radar: transparent rule-based scenario forecast, not an order forecast.
// All scenario offsets are uncalibrated assumptions, measured from dated evidence.
const DF_PROTECTION="Антидроновая защита";
const DF_PRODUCTS=["Опалубка","Бытовки","Леса",DF_PROTECTION];
const DF_UNITS={"Опалубка":"м²","Бытовки":"шт.","Леса":"м²",[DF_PROTECTION]:"м²"};
const DF_HORIZONS=["0–30 дней","31–90 дней","91–180 дней","181+ дней","Уточнить","Закрыто"];
const DF_EVIDENCE=["Подтверждён срок","Получен запрос","Этап уточнён","Публичная закупка","Факт строительства","Публичный документ","Открытый сигнал","Не подтверждено","Закрыто"];
const DF_RULES={
 "Проектирование / экспертиза":{age:120,windows:[[60,240],[45,150],[150,360]]},
 "Торги / выбор подрядчика":{age:60,windows:[[45,150],[15,90],[120,300]]},
 "Контракт заключён":{age:60,windows:[[15,75],[0,45],[90,240]]},
 "Подготовка площадки":{age:45,windows:[[0,60],[0,30],[90,240]]},
 "Земляные работы":{age:45,windows:[[0,60],[0,30],[90,240]]},
 "Фундамент":{age:45,windows:[[0,45],null,[60,180]]},
 "Монолит":{age:45,windows:[[0,30],null,[30,120]]},
 "Фасад / отделка":{age:45,windows:[null,null,[0,30]]}
};
const DF_CLOSED=["Введён / завершён","На паузе"];
const DF_DAY=86400000;
function dfDate(s){if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;const t=Date.parse(s+"T00:00:00Z");return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s?t:null}
function dfISO(t){return new Date(t).toISOString().slice(0,10)}
function dfToday(){const now=new Date(),date=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");return date<"2026-12-29"?"2026-12-29":date}
function dfEvents(r,asOf){return (Array.isArray(r.forecastEvents)?r.forecastEvents:[]).filter(e=>e&&dfDate(e.date)!==null&&e.date<=asOf&&typeof e.note==="string"&&e.note.trim()).slice().sort((a,b)=>a.date.localeCompare(b.date))}
function dfFamilies(r,events){return DF_PRODUCTS.filter(p=>(r.products||[]).some(x=>typeof x==="string"&&x.toLowerCase().includes(p==="Опалубка"?"опалуб":p==="Бытовки"?"бытов":p==="Леса"?"леса":DF_PROTECTION.toLowerCase()))||events.some(e=>e.kind==="need"&&e.product===p))}
function dfHorizon(start,asOf){const d=Math.max(0,(dfDate(start)-dfDate(asOf))/DF_DAY);return DF_HORIZONS[d<=30?0:d<=90?1:d<=180?2:3]}
function dfAction(product,stage){
 if(product===DF_PROTECTION)return "Уточнить наличие явного запроса на гражданскую защитную конструкцию, согласованный объём в м², сроки и формат сделки; инженерное решение — отдельное проектирование.";
 const ask=product==="Опалубка"?"Уточнить конструктив, дату первой заливки, захватки, объём и поставщика.":product==="Бытовки"?"Уточнить дату мобилизации, численность, число модулей и срок размещения.":"Уточнить фасадные/монтажные работы, высоту, площадь, дату и поставщика.";
 return stage==="Проектирование / экспертиза"?"Проверить разрешение, финансирование, выход генподрядчика. "+ask:stage==="Торги / выбор подрядчика"?"Уточнить победителя, срок контракта и мобилизации. "+ask:stage==="Монолит"||stage==="Фундамент"?"Проверить действующего поставщика и дополнительную вперёд идущую потребность. "+ask:ask;
}
function dfForecast(r,asOf=dfToday()){
 if(dfDate(asOf)===null)throw new Error("Invalid as-of date");
 const events=dfEvents(r,asOf),publicStage=rpMilestones(r.id,asOf).filter(m=>m.stage&&m.scope==="Объект").sort((a,b)=>a.date.localeCompare(b.date)).at(-1);
 // A later expert opinion is not evidence that physical construction has regressed.
 const physical=publicStage&&(!dfDate(r.observed)||r.stage==="Проектирование / экспертиза"||publicStage.date>=r.observed||(r.stage==="Строится · этап не уточнён"&&dfDate(r.observed)-dfDate(publicStage.date)<=14*DF_DAY))?publicStage:null;
 const stageAnchor=physical?.date||r.observed||"",stageEvent=events.filter(e=>e.kind==="stage"&&typeof e.stage==="string"&&e.date>=(dfDate(stageAnchor)===null?"":stageAnchor)).at(-1);
 const stage=stageEvent?.stage||physical?.stage||r.stage||"Не уточнён",anchor=stageEvent?.date||stageAnchor,rule=DF_RULES[stage],age=dfDate(anchor)===null?null:(dfDate(asOf)-dfDate(anchor))/DF_DAY;
 const document=!!(r.registryEntries?.length||r.tenderEntries?.length||r.housingIds?.length||["ЕГРЗ","ЕИС · закупки","ЕИСЖС · жильё"].includes(r.registryType));
 const result=[];
 for(const product of dfFamilies(r,events)){
  const e=events.filter(e=>e.kind==="need"&&e.product===product&&["Срок подтверждён","Запрос получен","Нет потребности","Потребность закрыта"].includes(e.status)).at(-1);
  const x={id:r.id,name:r.name,region:r.region||"Не уточнён",municipality:r.municipality||"",stage,product,anchor,source:r.source||"",priority:r.priority||"C",mode:"Не определено",quantity:null,unit:DF_UNITS[product],start:"",end:"",horizon:"Уточнить",evidence:"Не подтверждено",reason:"",action:dfAction(product,stage),method:"",eventDate:"",rank:5};
  if(e){
   x.eventDate=e.date;x.anchor=e.date;x.method="Локальная квалификация";x.mode=["Аренда","Покупка"].includes(e.mode)?e.mode:"Не определено";
   if(["Нет потребности","Потребность закрыта"].includes(e.status)){x.horizon="Закрыто";x.evidence="Закрыто";x.reason=e.status+" · "+e.date;x.action="Наблюдать при появлении новой потребности.";x.rank=8;result.push(x);continue}
   const dated=dfDate(e.start)!==null&&dfDate(e.end)!==null&&e.start<=e.end&&e.status==="Срок подтверждён";
   if(dated){x.start=e.start;x.end=e.end}
   if(product!==DF_PROTECTION&&DF_CLOSED.includes(stage)&&(!stageEvent||stageEvent.date>e.date)){x.reason="Запрос конфликтует с закрытой/приостановленной стадией — перепроверить.";x.action="Уточнить актуальность запроса и стадии.";x.rank=2;result.push(x);continue}
   if((dated&&e.end<asOf)||(!dated&&(dfDate(asOf)-dfDate(e.date))/DF_DAY>30)||(dated&&(dfDate(asOf)-dfDate(e.date))/DF_DAY>90)){x.reason="Локальное подтверждение устарело или срок прошёл.";x.action="Повторно согласовать потребность, срок и объём.";x.rank=2;result.push(x);continue}
   x.evidence=dated?"Подтверждён срок":"Получен запрос";x.horizon=dated?dfHorizon(e.start,asOf):"Уточнить";x.reason=dated?"Срок указан менеджером, не означает заключённого договора.":"Получен запрос, дата поставки ещё не подтверждена.";x.action=dated?"Согласовать спецификацию, наличие, логистику, условия оплаты и КП.":"Связаться с заказчиком: уточнить срок, количество, тип сделки и условия оплаты.";
   if(typeof e.quantity==="number"&&Number.isFinite(e.quantity)&&e.quantity>0&&(product!=="Бытовки"||Number.isInteger(e.quantity)))x.quantity=e.quantity;
   x.rank=dated?(x.horizon===DF_HORIZONS[0]?0:1):0;result.push(x);continue;
  }
  if(product!==DF_PROTECTION&&(DF_CLOSED.includes(stage)||stage==="Завершающая стадия"||["Нет потребности","Оплачено","Договор"].includes(r.status))){x.horizon="Закрыто";x.evidence="Закрыто";x.reason="Нет основания предполагать новую потребность без уточнения.";x.action="Возобновить только при новом сигнале.";x.rank=8;result.push(x);continue}
  const procurement=rpForProject(r.id,asOf).filter(p=>p.product===product&&!p.broad&&p.sourceStatus!=="cancelled"&&(dfDate(asOf)-dfDate(p.published))/DF_DAY<=90).sort((a,b)=>a.published.localeCompare(b.published)).at(-1);
  if(procurement&&(!stageEvent||stageEvent.date<=procurement.published)){
   x.method="Публичная закупка";x.evidence="Публичная закупка";x.source=procurement.source;x.anchor=procurement.published;x.mode=procurement.mode;x.horizon="Уточнить";
   // The historic specification is not a still-open order or a new forecast.
   x.reason="Опубликована профильная закупка "+procurement.sourceName+"; "+procurement.status.toLowerCase()+". Срок новой поставки и результат не установлены.";
   x.action=procurement.status==="Срок не истёк"||procurement.status==="Дедлайн сегодня"?"Проверить оригинал извещения, спецификацию и срок подачи; уточнить возможность участия.":"Уточнить результат закупки, действующего поставщика и дополнительную потребность; не считать архивную процедуру открытой.";
   x.rank=procurement.status==="Срок не истёк"||procurement.status==="Дедлайн сегодня"?1:2;result.push(x);continue;
  }
  if(product===DF_PROTECTION){x.method="Отдельная квалификация";x.reason="Нужен явный запрос или профильная закупка. Стадия и площадь строительства не доказывают потребность; объём и окно не установлены.";result.push(x);continue}
  x.method="Сценарий по стадии";x.evidence=stageEvent?"Этап уточнён":physical?"Факт строительства":document?"Публичный документ":"Открытый сигнал";if(physical&&!stageEvent)x.source=physical.source;
  const win=rule?.windows[DF_PRODUCTS.indexOf(product)];
  if(!win){x.reason=rule?"На этой стадии новый спрос не предполагается без проверки.":"Нет достаточной детализации стадии для расчёта окна.";x.action=rule?dfAction(product,stage):"Проверить фактическую стадию, срок начала работ и закупщика. "+dfAction(product,stage);x.rank=5;result.push(x);continue}
  if(age===null||age<0||age>rule.age){x.reason=age===null?"Дата источника не установлена с точностью до дня.":age<0?"Дата источника позже даты расчёта.":"Сведения старше порога свежести ("+rule.age+" дней).";x.evidence="Не подтверждено";x.action="Найти более свежий источник или подтвердить стадию. "+x.action;x.rank=4;result.push(x);continue}
  x.start=dfISO(dfDate(anchor)+win[0]*DF_DAY);x.end=dfISO(dfDate(anchor)+win[1]*DF_DAY);
  if(x.end<asOf){x.reason="Модельное окно истекло; переносить его вперёд без нового сигнала нельзя.";x.evidence="Не подтверждено";x.action="Перепроверить этап и потребность.";x.rank=3;result.push(x);continue}
  x.horizon=dfHorizon(x.start,asOf);x.reason=(stageEvent?"Локально указан этап":physical?"Публичное сообщение о ходе работ":stage==="Проектирование / экспертиза"?"Документ о проектировании не подтверждает выход на стройку":"Стадия по источнику")+"; интервал +"+win[0]+"–"+win[1]+" дней — гипотеза.";
  // Early design evidence should not outrank a confirmed field-stage opportunity.
  x.rank=stage==="Проектирование / экспертиза"?(x.horizon===DF_HORIZONS[0]?4:5):x.horizon===DF_HORIZONS[0]?(stageEvent?1:2):x.horizon===DF_HORIZONS[1]?3:x.horizon===DF_HORIZONS[2]?4:5;
  result.push(x)
 }
 return result
}
function dfSort(a,b){return a.rank-b.rank||DF_HORIZONS.indexOf(a.horizon)-DF_HORIZONS.indexOf(b.horizon)||(a.start||"9999").localeCompare(b.start||"9999")||a.priority.localeCompare(b.priority)||String(a.name).localeCompare(String(b.name),"ru")||a.product.localeCompare(b.product,"ru")}
function dfHasWork(r){return !!(r.forecastEvents?.length||r.quantityProfile||r.manager||r.notes||r.followup||r.contact||(r.status&&r.status!=="Не обработан"))}
function dfAll(rows,asOf=dfToday()){
 const byId=new Map(rows.map(r=>[r.id,r])),skip=new Set();
 for(const [alias,canonical] of Object.entries(RADAR_FORECAST_ALIASES)){
  const a=byId.get(alias),c=byId.get(canonical);if(!a||!c)continue;
  if(!rpMilestones(canonical,asOf).some(m=>m.aliasId===alias))continue;
  if(!dfHasWork(a))skip.add(alias);else if(!dfHasWork(c))skip.add(canonical);
  // If both have local work, do not discard either; details show the known relation.
 }
 return rows.filter(r=>!skip.has(r.id)).flatMap(r=>dfForecast(r,asOf)).sort(dfSort)
}
function dfCompanyIndex(rows){
 const map=new Map();
 function add(r,entity,innField,nameField,role){const inn=String(entity[innField]||"").trim(),name=String(entity[nameField]||"").trim();if(!/^\d{10}$/.test(inn))return;let c=map.get(inn);if(!c){c={inn,name:name||"Организация "+inn,roles:new Set(),regions:new Set(),ids:new Set(),active:new Set(),names:new Set()};map.set(inn,c)}if(name)c.names.add(name);c.roles.add(role);c.regions.add(r.region||"Не уточнён");c.ids.add(r.id);if(!DF_CLOSED.includes(r.stage)&&r.stage!=="Завершающая стадия")c.active.add(r.id)}
 for(const r of rows){for(const e of [r,...(r.registryEntries||[])]){add(r,e,"inn","developer","Заказчик / инвестор");add(r,e,"technicalInn","technicalCustomer","Техзаказчик");add(r,e,"designerInn","designer","Проектировщик");add(r,e,"contractorInn","contractor","Подрядчик")}for(const e of r.tenderEntries||[]){add(r,e,"contractInn","contractor","Подрядчик")}}
 return [...map.values()].map(c=>({...c,name:[...c.names].sort((a,b)=>b.length-a.length)[0]||c.name,roles:[...c.roles],regions:[...c.regions],ids:[...c.ids],active:[...c.active]})).sort((a,b)=>b.active.length-a.active.length||b.ids.length-a.ids.length||a.name.localeCompare(b.name,"ru"))
}

// Measure the first qualified event against the prior *saved* model window only.
function dfCalibration(rows,asOf=dfToday()){
 const out=DF_PRODUCTS.map(product=>({product,checked:0,overlap:0,outside:0,noNeed:0}));
 for(const r of rows)for(const stat of out){const events=dfEvents(r,asOf).filter(e=>e.kind==="need"&&e.product===stat.product);
  const event=events.find(e=>e.baseline&&e.baseline.version===1&&dfDate(e.baseline.start)!==null&&dfDate(e.baseline.end)!==null&&["Срок подтверждён","Нет потребности"].includes(e.status));
  if(!event)continue;
  if(event.status==="Нет потребности"){stat.noNeed++;continue}
  if(dfDate(event.start)===null||dfDate(event.end)===null)continue;
  stat.checked++;if(event.start<=event.baseline.end&&event.end>=event.baseline.start)stat.overlap++;else stat.outside++;
 }
 return out;
}


// Independent company-level evidence. Never create a construction card from such a signal.
const CP_KEY="daiya-radar-counterparties-v1",CP_FORMAT="daiya-counterparty-signals-v1";
const CP_EVIDENCE=["Профильная закупка","Изучение рынка","Смежная закупка","Гипотеза"];
const CP_REGIONS_EXTRA=["Федеральный уровень","За пределами охвата"];
function cpParse(data,asOf=dfToday()){
 if(!data||data.format!==CP_FORMAT||!Array.isArray(data.counterpartySignals)||data.counterpartySignals.length>5000)throw Error("Некорректный формат файла контрагентов.");
 const arr=data.counterpartySignals.map(x=>{
  const str=(k,n=500,required=true)=>{const v=x?.[k];if(v==null&&!required)return "";if(typeof v!=="string"||v.length>n||(required&&!v.trim()))throw Error("Некорректное поле: "+k);return v.trim()};
  const inn=str("inn",10),name=str("name",300),sector=str("sector",150),product=str("product",100),evidence=str("evidence",100),sourceId=str("sourceId",160),observed=str("observed",10),checked=str("checked",10),summary=str("summary",800),region=str("region",100),regionBasis=str("regionBasis",300),procedure=str("procedure",180,false),source=str("source",1000);
  if(!/^\d{10}$/.test(inn)||!DF_PRODUCTS.includes(product)||!CP_EVIDENCE.includes(evidence)||dfDate(observed)===null||dfDate(checked)===null||observed>checked||checked>asOf||![...REGIONS,...CP_REGIONS_EXTRA].includes(region)||!safeUrl(source))throw Error("Некорректный сигнал: "+name);
  return {inn,name,sector,product,evidence,sourceId,observed,checked,summary,region,regionBasis,procedure,source};
 });
 return arr
}
function cpPublic(){
 if(typeof DAYA_PUBLIC_COUNTERPARTIES==="undefined")return [];
 const data=DAYA_PUBLIC_COUNTERPARTIES,asOf=dfDate(data.asOf)!==null&&data.asOf>dfToday()?data.asOf:dfToday();
 if(data.format!==CP_FORMAT||!Array.isArray(data.counterpartySignals))return [];
 // A bad row or a client clock behind the published snapshot must not erase the entire shared dataset.
 return data.counterpartySignals.flatMap(s=>{try{return cpParse(cpFile([s]),asOf)}catch{return []}});
}
function cpLocalLoad(){try{const raw=localStorage.getItem(CP_KEY);return raw?cpParse(JSON.parse(raw)):[]}catch{return []}}
function cpLoad(){return cpMerge(cpLocalLoad(),cpPublic())} // shared record wins on equal checked date
function cpFile(rows){return {format:CP_FORMAT,counterpartySignals:rows}}
function cpMerge(old,added){
 const map=new Map();for(const x of [...old,...added]){const k=[x.inn,x.product,x.sourceId].join("|"),prev=map.get(k);if(!prev||x.checked>=prev.checked)map.set(k,x)}
 return [...map.values()]
}
function cpSave(rows){localStorage.setItem(CP_KEY,JSON.stringify(cpFile(rows)))}
function cpCompanyIndex(rows,signals=cpLoad()){
 const map=new Map(dfCompanyIndex(rows).map(c=>[c.inn,{...c,signals:[]}]));
 for(const s of signals){
  let c=map.get(s.inn);if(!c){c={inn:s.inn,name:s.name,roles:[],regions:[],ids:[],active:[],names:[],signals:[]};map.set(s.inn,c)}
  if(!c.names.includes(s.name))c.names.push(s.name);
  const role=s.evidence==="Профильная закупка"||s.evidence==="Изучение рынка"?"Закупщик (сигнал)":"Потенциальный покупатель";
  if(!c.roles.includes(role))c.roles.push(role);if(!c.regions.includes(s.region))c.regions.push(s.region);
  c.signals.push(s);
 }
 const rank=c=>c.signals.length?Math.min(...c.signals.map(s=>CP_EVIDENCE.indexOf(s.evidence))):99;
 return [...map.values()].sort((a,b)=>rank(a)-rank(b)||b.active.length-a.active.length||b.signals.length-a.signals.length||b.ids.length-a.ids.length||a.name.localeCompare(b.name,"ru"))
}


// Chronological management queue: verified requests and modelled windows are always labelled.
const DF_FOCUS={urgent:"0–30 дней",next:"31–90 дней",later:"91–180 дней",closest:"По сроку",verify:"Уточнить"};
function dfFocusMatch(x,mode){
 if(!mode)return true;
 if(mode==="closest")return !!(x.start&&x.end)&&!["Уточнить","Закрыто"].includes(x.horizon);
 return x.horizon===DF_FOCUS[mode]
}
function dfFocusSort(rows,mode,asOf=dfToday()){
 if(!mode||mode==="verify")return rows.slice().sort(dfSort);
 const as=dfDate(asOf),day=x=>Math.max(as,dfDate(x.start)??Number.MAX_SAFE_INTEGER);
 return rows.slice().sort((a,b)=>day(a)-day(b)||a.rank-b.rank||String(a.start).localeCompare(String(b.start))||a.priority.localeCompare(b.priority)||String(a.name).localeCompare(String(b.name),"ru"))
}
function dfFocusSummary(rows){
 return DF_PRODUCTS.map(p=>{const a=rows.filter(x=>x.product===p);return {p,urgent:a.filter(x=>dfFocusMatch(x,"urgent")).length,next:a.filter(x=>dfFocusMatch(x,"next")).length,later:a.filter(x=>dfFocusMatch(x,"later")).length,closest:a.filter(x=>dfFocusMatch(x,"closest")).length,verify:a.filter(x=>dfFocusMatch(x,"verify")).length,confirmed:a.filter(x=>dfFocusMatch(x,"urgent")&&x.evidence==="Подтверждён срок").length}})
}
