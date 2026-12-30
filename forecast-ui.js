"use strict";
let dfPage=1,dfCompanyPage=1,dfTarget=null,dfFocusMode="",dfLastDay="";
const dfNum=n=>Number(n).toLocaleString("ru-RU");
const dfFmt=s=>dfDate(s)===null?"—":s.split("-").reverse().join(".");
function dfRange(x){return x.start&&x.end?dfFmt(x.start)+" — "+dfFmt(x.end):"Срок не установлен"}
function dfOpts(values,placeholder){return '<option value="">'+esc(placeholder)+'</option>'+values.map(v=>'<option>'+esc(v)+'</option>').join("")}
function dfMetric(label,n,sub){return '<article class="df-kpi"><small>'+esc(label)+'</small><strong>'+esc(dfNum(n))+'</strong><span>'+esc(sub)+'</span></article>'}
function dfTag(x){const k=x.evidence==="Подтверждён срок"||x.evidence==="Получен запрос"?"confirmed":x.horizon==="Закрыто"?"closed":x.horizon==="Уточнить"?"verify":"scenario";return '<span class="df-tag '+k+'">'+esc(x.evidence)+'</span>'}
function dfFiltered(all){const q=$("dfQuery").value.toLowerCase().trim();return dfFocusSort(all.filter(x=>dfFocusMatch(x,dfFocusMode)&&(!$("dfRegion").value||x.region===$("dfRegion").value)&&(!$("dfProduct").value||x.product===$("dfProduct").value)&&(!$("dfHorizon").value?x.horizon!=="Закрыто":$("dfHorizon").value==="Все, включая закрытые"||x.horizon===$("dfHorizon").value)&&(!$("dfEvidence").value||x.evidence===$("dfEvidence").value)&&(!q||[x.name,x.id,x.municipality,x.region].join(" ").toLowerCase().includes(q))),dfFocusMode)}
function dfFocusHash(product,mode,region=""){
 return "#forecast?"+new URLSearchParams({product,focus:mode,...(region?{region}:{})})
}
function dfApplyFocusRoute(params){
 const m=params.get("focus"),p=params.get("product"),r=params.get("region");
 dfFocusMode=Object.hasOwn(DF_FOCUS,m)?m:(params.get("view")==="market"?"":"urgent");
 $("dfProduct").value=DF_PRODUCTS.includes(p)?p:"";
 $("dfHorizon").value=dfFocusMode==="closest"?"":(DF_FOCUS[dfFocusMode]||"");
 $("dfRegion").value=REGIONS.includes(r)?r:"";$("dfEvidence").value="";$("dfQuery").value="";dfPage=1
}
// Corporate market observations are a separate layer: never convert historical evidence into dated need.
function cpMarketRows(product="",region="",query=""){
 const q=String(query||"").trim().toLowerCase();
 return cpLoad().filter(s=>(!product||s.product===product)&&(!region||s.region===region)&&(!q||[s.name,s.inn,s.sector,s.summary,s.procedure].join(" ").toLowerCase().includes(q))).sort((a,b)=>CP_EVIDENCE.indexOf(a.evidence)-CP_EVIDENCE.indexOf(b.evidence)||b.observed.localeCompare(a.observed));
}
function cpMarketHash(product="",region="",evidence=""){
 return "#companies?"+new URLSearchParams({...(product?{product}:{}),...(region?{region}:{}),...(evidence?{evidence}:{})});
}
function cpMarketForecastHash(product,region=""){
 return "#forecast?"+new URLSearchParams({product,view:"market",...(region?{region}:{})});
}
function cpMarketPanel(el,product,region="",query="",showAll=false){
 const all=cpMarketRows(product,region,query),n=all.length,companies=new Set(all.map(s=>s.inn)).size;
 el.hidden=!n;
 if(!n){el.innerHTML="";return}
 const counts=CP_EVIDENCE.map(e=>({e,n:all.filter(s=>s.evidence===e).length}));
 el.innerHTML='<div class="df-head"><div><h2 class="cp-market-title">Рыночные сигналы · '+dfNum(n)+'</h2><p>'+dfNum(companies)+' организаций · без подтверждённого срока</p></div><a class="secondary" href="'+esc(cpMarketHash(product,region))+'">Открыть компании</a></div><div class="cp-market-counts">'+counts.map(c=>'<a href="'+esc(cpMarketHash(product,region,c.e))+'"><small>'+esc(c.e)+'</small><b>'+dfNum(c.n)+'</b></a>').join("")+'</div><p class="df-footnote">Не действующие заявки.</p>'+(showAll?'<div class="cp-market-list">'+CP_EVIDENCE.map(e=>{const group=all.filter(s=>s.evidence===e);return group.length?'<details '+(e!=="Гипотеза"?"open":"")+'><summary>'+esc(e)+' · '+dfNum(group.length)+'</summary>'+group.map(s=>'<div class="df-event"><b>'+esc(s.name)+'</b><small>'+esc(s.product+' · '+s.sector)+'</small><p>'+esc(s.summary)+'</p><small>Дата сигнала: '+dfFmt(s.observed)+'</small> <a class="source-direct" href="'+esc(safeUrl(s.source))+'" target="_blank" rel="noopener noreferrer">Источник ↗</a></div>').join("")+'</details>':""}).join("")+'</div>':'');
}
function dfRenderFocus(el,all,scope=""){
 const cards=dfFocusSummary(scope?all.filter(x=>x.region===scope):all);
 const selected=$("dfProduct").value,marketView=location.hash.includes("view=market");
 if(el.id==="dfFocusCards"){
  const product=label=>esc(dfFocusHash(label,dfFocusMode||"urgent",scope));
  const buttons=[{p:"",label:"Все"},...DF_PRODUCTS.map(p=>({p,label:p}))];
  const curr=cards.filter(c=>!selected||c.p===selected);
  const sum=k=>curr.reduce((v,c)=>v+c[k],0);
  const market=selected?cpMarketRows(selected,scope):[];
  const modes=[["urgent","Сейчас",sum("urgent")],["next","31–90",sum("next")],["later","91–180",sum("later")],["verify","Уточнить",sum("verify")]];
  el.innerHTML='<div class="quick-tabs product-tabs">'+buttons.map(x=>'<a class="'+(selected===x.p?"selected":"")+'" href="'+product(x.p)+'">'+esc(x.label)+'</a>').join("")+'</div><div class="quick-tabs period-tabs">'+modes.map(([m,label,count])=>'<a class="'+(dfFocusMode===m?"selected":"")+'" href="'+esc(dfFocusHash(selected,m,scope))+'">'+esc(label)+' <b>'+dfNum(count)+'</b></a>').join("")+(market.length?'<a class="market-tab" href="'+esc(cpMarketHash(selected,scope))+'">Рынок <b>'+dfNum(market.length)+'</b></a>':'')+'</div>';
  return
 }
 el.innerHTML=cards.map(c=>{
  const market=cpMarketRows(c.p,scope),n=new Set(market.map(s=>s.inn)).size;
  if(c.p===DF_PROTECTION&&market.length){
   return '<article class="focus-card today-card"><h3>'+esc(c.p)+'</h3><a class="today-main" href="'+esc(cpMarketHash(c.p,scope))+'"><strong>'+dfNum(market.length)+'</strong><span>Проверить рынок · '+dfNum(n)+' компаний</span></a><a class="today-secondary" href="'+esc(dfFocusHash(c.p,"urgent",scope))+'">Срочно, по сроку <b>'+dfNum(c.urgent)+'</b></a></article>'
  }
  return '<article class="focus-card today-card"><h3>'+esc(c.p)+'</h3><a class="today-main" href="'+esc(dfFocusHash(c.p,"urgent",scope))+'"><strong>'+dfNum(c.urgent)+'</strong><span>Срочно · 0–30 дн.</span><small>'+dfNum(c.confirmed)+' подтверждено</small></a><a class="today-secondary" href="'+esc(dfFocusHash(c.p,"next",scope))+'">Позже <b>'+dfNum(c.next)+'</b></a></article>'
 }).join("");
}
function dfDayRefresh(){const now=dfToday();if(now!==dfLastDay){dfLastDay=now;if(tab==="overview"||tab==="forecast")refresh()}}
function renderForecast(){
 const today=dfToday(),all=dfAll(records,today),rows=dfFiltered(all),dated=rows.filter(x=>x.horizon!=="Уточнить"&&x.horizon!=="Закрыто"),near=dated.filter(x=>x.horizon===DF_HORIZONS[0]),confirmed=rows.filter(x=>["Подтверждён срок","Получен запрос"].includes(x.evidence)),need=rows.filter(x=>x.horizon==="Уточнить");
 dfLastDay=today;dfRenderFocus($("dfFocusCards"),all,$("dfRegion").value);
 const marketProduct=$("dfProduct").value,marketRegion=$("dfRegion").value,marketQuery=$("dfQuery").value;
 if(marketProduct&&cpMarketRows(marketProduct,marketRegion,marketQuery).length){cpMarketPanel($("dfMarketPanel"),marketProduct,marketRegion,marketQuery,location.hash.includes("view=market"))}else{$("dfMarketPanel").hidden=true;$("dfMarketPanel").innerHTML=""}
 $("dfQueueTitle").textContent=dfFocusMode?(dfFocusMode==="urgent"?"Сейчас · 0–30 дней":DF_FOCUS[dfFocusMode]):"Все сроки";
 $("dfQueueHint").textContent="";$("dfQueueHint").hidden=true;
 const proc=rpCases(today),specific=proc.filter(x=>["Дедлайн сегодня","Срок не истёк"].includes(x.status)),matching=proc.filter(x=>x.projectId);
 $("rpForecastSummary").textContent=dfNum(specific.length)+" открытых кейсов · "+dfNum(proc.length)+" всего";
 $("dfAsOf").textContent=dfFmt(today);
 $("dfMetrics").innerHTML=dfMetric("Объекты в выборке",new Set(rows.map(x=>x.id)).size,"Уникальные карточки")+dfMetric("0–30 дней",near.length,"Сигналы по категориям")+dfMetric("Запросы / подтверждения",confirmed.length,"Внесены менеджером")+dfMetric("Требуют уточнения",need.length,"Срок, стадия или актуальность");
 // Counts in each row are mutually exclusive. Different product rows may share one project.
 const matrixBase=tab==="method"?all:all.filter(x=>(!$("dfRegion").value||x.region===$("dfRegion").value)&&(!$("dfProduct").value||x.product===$("dfProduct").value)&&(!$("dfEvidence").value||x.evidence===$("dfEvidence").value)&&(!$("dfQuery").value.trim()||[x.name,x.id,x.municipality,x.region].join(" ").toLowerCase().includes($("dfQuery").value.toLowerCase().trim())));
 $("dfMatrix").innerHTML='<div class="df-table-scroll"><table class="df-matrix"><thead><tr><th>Оборудование</th>'+DF_HORIZONS.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+DF_PRODUCTS.map(p=>'<tr><th>'+esc(p)+'</th>'+DF_HORIZONS.map(h=>{const n=matrixBase.filter(x=>x.product===p&&x.horizon===h).length;return '<td><button class="df-cell'+(n?" has":"")+'" type="button" data-product="'+esc(p)+'" data-horizon="'+esc(h)+'" '+(!n?"disabled":"")+'>'+dfNum(n)+'</button></td>'}).join("")+'</tr>').join("")+'</tbody></table></div>';
 $("dfMatrix").querySelectorAll("button[data-product]").forEach(b=>b.onclick=()=>{const mode=Object.keys(DF_FOCUS).find(k=>DF_FOCUS[k]===b.dataset.horizon)||"closest";location.hash=dfFocusHash(b.dataset.product,mode,$("dfRegion").value)});
 // Only numbers supplied in a live, locally qualified request; no derived quantities.
 const volumes=DF_PRODUCTS.flatMap(p=>["Аренда","Покупка","Не определено"].map(mode=>({p,mode,items:confirmed.filter(x=>x.product===p&&x.mode===mode&&x.quantity!==null)}))).filter(v=>v.items.length);
 $("dfVolumes").innerHTML=volumes.length?'<div class="df-volumes">'+volumes.map(v=>'<div><small>'+esc(v.p+" · "+v.mode)+'</small><strong>'+dfNum(v.items.reduce((s,x)=>s+x.quantity,0))+' '+esc(DF_UNITS[v.p])+'</strong><span>'+v.items.length+' записей с объёмом</span></div>').join("")+'</div>':'<p class="df-no-volume">Нет актуальных запросов с зафиксированным объёмом в этой выборке. Объём не рассчитывается из площади проекта и не заменяется нулём.</p>';
 const cal=dfCalibration(records.filter(r=>(!$("dfRegion").value||r.region===$("dfRegion").value)));
 $("dfCalibration").innerHTML=cal.some(c=>c.checked||c.noNeed)?'<div class="df-table-scroll"><table class="df-matrix"><thead><tr><th>Оборудование</th><th>Срок проверен</th><th>Окна пересеклись</th><th>Не пересеклись</th><th>Нет потребности</th></tr></thead><tbody>'+cal.map(c=>'<tr><th>'+esc(c.product)+'</th><td>'+c.checked+'</td><td>'+c.overlap+'</td><td>'+c.outside+'</td><td>'+c.noNeed+'</td></tr>').join("")+'</tbody></table></div>':'<p class="df-no-volume">Пока нет первых проверенных модельных окон. При записи первого подтверждения срока или отсутствия потребности система сохраняет предыдущее окно для последующего сравнения.</p>';
 const size=20,pages=Math.max(1,Math.ceil(rows.length/size));dfPage=Math.min(dfPage,pages);
 $("dfQueueCount").textContent=dfNum(rows.length)+" сигналов · "+dfNum(confirmed.length)+" подтверждено"+(marketProduct&&cpMarketRows(marketProduct,marketRegion,marketQuery).length?" · рынок "+dfNum(cpMarketRows(marketProduct,marketRegion,marketQuery).length):"");
 $("dfQueue").innerHTML=rows.slice((dfPage-1)*size,dfPage*size).map(x=>{
  const confirmed=["Подтверждён срок","Получен запрос"].includes(x.evidence),record=records.find(r=>r.id===x.id),inWork=record&&record.status!=="Не обработан";
  return '<article class="df-row simple-row"><div class="df-project"><a class="object-link" href="'+esc(objectHash(x.id,location.hash.startsWith("#forecast")?location.hash:"#forecast"))+'">'+esc(x.name)+'</a><small>'+esc(x.region+(x.municipality?" · "+x.municipality:""))+'</small></div><div class="df-when"><b>'+esc(x.product)+'</b><span class="df-tag '+(confirmed?"confirmed":"scenario")+'">'+(confirmed?esc(x.evidence):x.horizon==="Уточнить"?"Проверить":"Прогноз")+'</span><strong>'+esc(x.start?dfFmt(x.start):"Уточнить срок")+'</strong>'+(x.quantity!==null?'<b>'+dfNum(x.quantity)+' '+esc(x.unit)+'</b>':'')+'</div><div class="df-why"><button type="button" class="primary focus-task" data-task="'+esc(x.id)+'" data-task-product="'+esc(x.product)+'">'+(inWork?"В работе":"В работу")+'</button></div></article>'
 }).join("")||'<div class="empty">Нет сигналов с таким сроком.</div>';
 $("dfQueue").querySelectorAll("[data-task]").forEach(b=>b.onclick=()=>{const r=records.find(x=>x.id===b.dataset.task),x=rows.find(x=>x.id===b.dataset.task&&x.product===b.dataset.taskProduct);if(!r)return;if(r.status!=="Не обработан"){openEditor(r,"task");return}r.status="Квалификация";if(x)r.action=x.product+": "+x.action;if(!r.followup)r.followup=dfToday();const ok=save();renderForecast();if(ok)toast("В работе")});
 $("dfPagination").innerHTML='<span>Страница '+dfPage+' из '+pages+'</span><div><button class="secondary" id="dfPrev" '+(dfPage===1?"disabled":"")+'>Назад</button><button class="secondary" id="dfNext" '+(dfPage===pages?"disabled":"")+'>Далее</button></div>';
 $("dfPrev").onclick=()=>{dfPage--;renderForecast();$("dfQueueTitle").scrollIntoView({block:"start"})};$("dfNext").onclick=()=>{dfPage++;renderForecast();$("dfQueueTitle").scrollIntoView({block:"start"})};
}
function dfCSV(){const rows=dfFiltered(dfAll(records)),fields=["ID","Объект","Регион","Стадия","Оборудование","Горизонт","Начало окна","Конец окна","Доказательность","Основание","Дата данных","Количество (если известно)","Ед.","Тип сделки","Следующий шаг","Источник"];const q=x=>'"'+String(x??"").replace(/^\s*[=+@-]/,"'$&").replace(/"/g,'""')+'"';const lines=[fields,...rows.map(x=>[x.id,x.name,x.region,x.stage,x.product,x.horizon,x.start,x.end,x.evidence,x.reason,x.anchor,x.quantity,x.unit,x.mode,x.action,x.source])];download("daiya-demand-"+dfToday()+".csv","\uFEFF"+lines.map(r=>r.map(q).join(";")).join("\r\n"),"text/csv;charset=utf-8")}
const CP_TASK_KEY="daiya-radar-company-tasks-v1";
function cpTaskLoad(){try{const a=JSON.parse(localStorage.getItem(CP_TASK_KEY)||"[]");return Array.isArray(a)?a.filter(t=>t&&/^\d{10}$/.test(t.inn)&&typeof t.name==="string"):[]}catch{return []}}
function cpTaskAdd(c){const a=cpTaskLoad();if(!a.some(t=>t.inn===c.inn)){a.push({inn:c.inn,name:c.name,product:c.signals[0]?.product||"",created:dfToday()});localStorage.setItem(CP_TASK_KEY,JSON.stringify(a))}}
function cpTaskRemove(inn){localStorage.setItem(CP_TASK_KEY,JSON.stringify(cpTaskLoad().filter(t=>t.inn!==inn)));renderCompanyTasks();if(tab==="work")renderBoard()}
function renderCompanyTasks(){const el=$("companyTaskBoard"),a=cpTaskLoad();el.hidden=!a.length;el.innerHTML=a.length?'<h2>Компании в работе · '+dfNum(a.length)+'</h2>'+a.map(t=>'<div class="company-task-line"><a class="object-link" href="#companies?'+esc(new URLSearchParams({product:t.product,q:t.inn}))+'">'+esc(t.name)+'</a><small>'+esc(t.product)+'</small><button class="secondary" data-remove-company="'+esc(t.inn)+'">Снять</button></div>').join(""):"";el.querySelectorAll("[data-remove-company]").forEach(b=>b.onclick=()=>cpTaskRemove(b.dataset.removeCompany))}
function renderCompanies(){
 const all=cpCompanyIndex(records),q=$("dfCompanyQuery").value.toLowerCase().trim(),region=$("dfCompanyRegion").value,role=$("dfCompanyRole").value,product=$("dfCompanyProduct").value,evidence=$("dfCompanyEvidence").value;
 const matchSignal=s=>(!product||s.product===product)&&(!evidence||s.evidence===evidence)&&(!region||s.region===region);
 const rows=all.filter(c=>(!region||c.regions.includes(region))&&(!role||c.roles.includes(role))&&(!(product||evidence)||c.signals.some(matchSignal))&&(!q||[c.inn,c.name,...c.names,...c.signals.map(s=>s.sector)].join(" ").toLowerCase().includes(q)));
 const n=all.filter(c=>c.signals.length).length,independent=all.filter(c=>c.signals.length&&!c.ids.length).length;
 $("dfCompanyMetrics").innerHTML=dfMetric("Компании",rows.length,"")+dfMetric("Рыночные сигналы",rows.reduce((sum,c)=>sum+c.signals.filter(matchSignal).length,0),"");
 const pages=Math.max(1,Math.ceil(rows.length/20));dfCompanyPage=Math.min(dfCompanyPage,pages);
 $("dfCompanyRows").innerHTML=rows.slice((dfCompanyPage-1)*20,dfCompanyPage*20).map(c=>{
 const relevant=c.signals.filter(matchSignal),state=cpTaskLoad().some(t=>t.inn===c.inn),market=relevant.length>0;
 return '<article class="df-row simple-company"><div class="df-project"><strong>'+esc(c.name)+'</strong><small>ИНН '+esc(c.inn)+' · '+esc(c.regions.join(" · "))+'</small><small>'+esc(c.roles.join(" · "))+'</small></div><div>'+(market?'<b>'+dfNum(relevant.length)+' сигн.</b><span class="df-tag scenario">'+esc(relevant.some(s=>s.evidence==="Профильная закупка")?"История закупок":relevant[0].evidence)+'</span>':c.ids.length?'<b>'+dfNum(c.ids.length)+' объектов</b>':'')+(c.ids.length?'<a class="secondary" href="'+esc(browseHash("list",{query:c.inn}))+'">Объекты</a>':'')+'</div><div>'+(market?'<button class="primary cp-task" data-inn="'+esc(c.inn)+'">'+(state?"В задачах":"В работу")+'</button><details class="evidence-detail"><summary>Источники ('+relevant.length+')</summary>'+relevant.map(s=>'<div class="df-event"><b>'+esc(s.evidence+' · '+dfFmt(s.observed))+'</b><p>'+esc(s.summary)+'</p><a class="source-direct" href="'+esc(safeUrl(s.source))+'" target="_blank" rel="noopener noreferrer">Источник ↗</a></div>').join("")+'</details>':'')+'</div></article>'
 }).join("")||'<div class="empty">Нет компаний.</div>';
 $("dfCompanyRows").querySelectorAll(".cp-task").forEach(b=>b.onclick=()=>{const c=rows.find(x=>x.inn===b.dataset.inn);if(!c)return;if(cpTaskLoad().some(t=>t.inn===c.inn)){location.hash="#work";return}cpTaskAdd(c);renderCompanies()});
 $("dfCompanyPagination").innerHTML='<span>Страница '+dfCompanyPage+' из '+pages+'</span><div><button class="secondary" id="dfCompanyPrev" '+(dfCompanyPage===1?"disabled":"")+'>Назад</button><button class="secondary" id="dfCompanyNext" '+(dfCompanyPage===pages?"disabled":"")+'>Далее</button></div>';
 $("dfCompanyPrev").onclick=()=>{dfCompanyPage--;renderCompanies()};$("dfCompanyNext").onclick=()=>{dfCompanyPage++;renderCompanies()};
}
function cpInitUI(){
 $("dfCompanyProduct").innerHTML=dfOpts(DF_PRODUCTS,"Все компании");
 $("dfCompanyEvidence").innerHTML=dfOpts(CP_EVIDENCE,"Любое основание");
 $("dfCompanyImport").onclick=()=>$("dfCompanyFile").click();
 $("dfCompanyFile").onchange=async()=>{const f=$("dfCompanyFile").files?.[0];if(!f)return;try{
  if(f.size>8000000)throw Error("Слишком большой файл.");
  const added=cpParse(JSON.parse(await f.text())),old=cpLoad(),merged=cpMerge(old,added);cpSave(cpMerge(cpLocalLoad(),added));
  $("dfCompanyProduct").value=added.length&&added.every(x=>x.product===added[0].product)?added[0].product:"";
  $("dfCompanyEvidence").value="";$("dfCompanyRegion").value="";$("dfCompanyRole").value="";$("dfCompanyQuery").value="";dfCompanyPage=1;renderCompanies();toast("Доступно всего: "+new Set(merged.map(s=>s.inn)).size+" компаний, "+merged.length+" сигналов.");
 }catch(e){toast("Не удалось импортировать: "+e.message)}finally{$("dfCompanyFile").value=""}};
 $("dfCompanyExport").onclick=()=>download("daiya-counterparties-backup.json",JSON.stringify(cpFile(cpLoad()),null,2),"application/json");
}
function renderDemandDetail(r){
 const forecasts=dfForecast(r),events=dfEvents(r,dfToday()).slice().reverse();
 return '<div class="detail-block df-detail"><div class="df-head"><h3>Прогноз потребности</h3><button class="primary" id="dfAddEvent">Уточнить потребность</button></div>'+forecasts.map(x=>'<div class="df-item"><div><b>'+esc(x.product)+'</b> '+dfTag(x)+'</div><strong>'+esc(x.horizon)+" · "+esc(dfRange(x))+'</strong>'+(x.quantity!==null?'<p>'+dfNum(x.quantity)+' '+esc(x.unit)+'</p>':'')+'<details class="evidence-detail"><summary>Основание</summary><p>'+esc(x.reason)+'</p><p>'+esc(x.action)+'</p></details></div>').join("")+(events.length?'<details class="evidence-detail"><summary>История ('+events.length+')</summary>'+events.map(e=>'<div class="df-event"><b>'+dfFmt(e.date)+' · '+esc(e.kind==="stage"?e.stage:e.product+": "+e.status)+'</b><p>'+esc(e.note)+'</p></div>').join("")+'</details>':'')+'</div>';
}
function initDemandDetail(r){$("dfAddEvent").onclick=()=>{dfTarget=r.id;$("dfEventForm").reset();$("dfEventDate").value=dfToday();$("dfEventStage").value=STAGES.includes(r.stage)?r.stage:STAGES[0];dfEventFields();$("dfDialog").showModal()}}
function dfEventFields(){
 const need=$("dfEventKind").value==="need",status=$("dfEventStatus").value,closed=["Нет потребности","Потребность закрыта"].includes(status),dates=need&&status==="Срок подтверждён";
 $("dfStageFields").hidden=need;$("dfNeedFields").hidden=!need;$("dfDateFields").hidden=!dates;$("dfQuantityFields").hidden=!need||closed;$("dfStart").required=dates;$("dfEnd").required=dates;$("dfQtyUnit").textContent=DF_UNITS[$("dfEventProduct").value];$("dfQty").step=$("dfEventProduct").value==="Бытовки"?"1":"any";$("dfQty").disabled=!need||closed;$("dfStart").disabled=!dates;$("dfEnd").disabled=!dates;
}
function initForecastUI(){
 $("dfRegion").innerHTML=dfOpts(REGIONS,"Все регионы");$("dfProduct").innerHTML=dfOpts(DF_PRODUCTS,"Всё оборудование");$("dfHorizon").innerHTML=dfOpts([...DF_HORIZONS,"Все, включая закрытые"],"Активные сигналы");$("dfEvidence").innerHTML=dfOpts(DF_EVIDENCE,"Любое основание");$("dfCompanyRegion").innerHTML=dfOpts([...REGIONS,...CP_REGIONS_EXTRA],"Все регионы");$("dfCompanyRole").innerHTML=dfOpts(["Заказчик / инвестор","Техзаказчик","Подрядчик","Проектировщик","Закупщик (сигнал)","Потенциальный покупатель"],"Все роли");cpInitUI();
 for(const id of ["dfRegion","dfProduct","dfHorizon","dfEvidence","dfQuery"])$(id).addEventListener(id==="dfQuery"?"input":"change",()=>{if(id==="dfHorizon")dfFocusMode=Object.keys(DF_FOCUS).find(k=>DF_FOCUS[k]===$("dfHorizon").value)||"";dfPage=1;renderForecast()});
 for(const id of ["dfCompanyRegion","dfCompanyRole","dfCompanyProduct","dfCompanyEvidence","dfCompanyQuery"])$(id).addEventListener(id==="dfCompanyQuery"?"input":"change",()=>{dfCompanyPage=1;renderCompanies()});
 $("dfFocusBack").onclick=()=>$("dfFocusCards").scrollIntoView({block:"start"});$("dfReset").onclick=()=>{location.hash=dfFocusHash("","urgent");dfApplyFocusRoute(new URLSearchParams({focus:"urgent"}));renderForecast()};$("dfExport").onclick=dfCSV;
 $("dfEventStage").innerHTML=STAGES.map(x=>'<option>'+esc(x)+'</option>').join("");$("dfEventProduct").innerHTML=DF_PRODUCTS.map(p=>'<option>'+esc(p)+'</option>').join("");
 for(const id of ["dfEventKind","dfEventStatus","dfEventProduct"])$(id).onchange=dfEventFields;
 $("dfCancel").onclick=()=> $("dfDialog").close();
 $("dfEventForm").onsubmit=e=>{
  e.preventDefault();const r=records.find(x=>x.id===dfTarget);if(!r)return;const date=$("dfEventDate").value,note=$("dfEventNote").value.trim(),kind=$("dfEventKind").value;
  if(dfDate(date)===null||date>dfToday()||!note){toast("Укажите фактическую дату (не в будущем) и основание.");return}
  let entry={kind,date,note};
  if(kind==="stage"){entry.stage=$("dfEventStage").value;if(!STAGES.includes(entry.stage))return}
  else{
   entry.product=$("dfEventProduct").value;entry.status=$("dfEventStatus").value;entry.mode=$("dfEventMode").value;
   if(!DF_PRODUCTS.includes(entry.product)||!["Срок подтверждён","Запрос получен","Нет потребности","Потребность закрыта"].includes(entry.status))return;
   if(entry.status==="Срок подтверждён"){entry.start=$("dfStart").value;entry.end=$("dfEnd").value;if(dfDate(entry.start)===null||dfDate(entry.end)===null||entry.start>entry.end||entry.end<date){toast("Проверьте границы окна: конец не раньше начала и даты события.");return}}
   if(!["Нет потребности","Потребность закрыта"].includes(entry.status)&&$("dfQty").value!==""){entry.quantity=Number($("dfQty").value);if(!Number.isFinite(entry.quantity)||entry.quantity<=0||(entry.product==="Бытовки"&&!Number.isInteger(entry.quantity))){toast("Введите корректное положительное количество.");return}}
  }
  if(kind==="need"){
   const prior=dfForecast(r,date).find(x=>x.product===entry.product);
   // Save immutable as-of scenario before first outcome, not a recalculation after outcome.
   if(prior?.method==="Сценарий по стадии"&&prior.source&&prior.horizon!=="Уточнить"&&prior.horizon!=="Закрыто"&&prior.start&&prior.end)entry.baseline={version:1,asOf:date,start:prior.start,end:prior.end,stage:prior.stage,anchor:prior.anchor};
   else if(prior?.method==="Локальная квалификация"){const earlier=dfEvents(r,date).filter(x=>x.kind==="need"&&x.product===entry.product).find(x=>x.baseline);if(earlier?.baseline)entry.baseline={...earlier.baseline}}
  }
  if(kind==="need"&&entry.product===DF_PROTECTION&&!r.products?.includes(DF_PROTECTION))r.products=[...(r.products||[]),DF_PROTECTION];
  r.forecastEvents=[...(Array.isArray(r.forecastEvents)?r.forecastEvents:[]),entry];$("dfDialog").close();const ok=save();refresh();if(ok)toast("Событие сохранено локально; прогноз пересчитан")
 }
}
