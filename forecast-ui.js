"use strict";
let dfPage=1,dfCompanyPage=1,dfTarget=null;
const dfNum=n=>Number(n).toLocaleString("ru-RU");
const dfFmt=s=>dfDate(s)===null?"—":s.split("-").reverse().join(".");
function dfRange(x){return x.start&&x.end?dfFmt(x.start)+" — "+dfFmt(x.end):"Срок не установлен"}
function dfOpts(values,placeholder){return '<option value="">'+esc(placeholder)+'</option>'+values.map(v=>'<option>'+esc(v)+'</option>').join("")}
function dfMetric(label,n,sub){return '<article class="df-kpi"><small>'+esc(label)+'</small><strong>'+esc(dfNum(n))+'</strong><span>'+esc(sub)+'</span></article>'}
function dfTag(x){const k=x.evidence==="Подтверждён срок"||x.evidence==="Получен запрос"?"confirmed":x.horizon==="Закрыто"?"closed":x.horizon==="Уточнить"?"verify":"scenario";return '<span class="df-tag '+k+'">'+esc(x.evidence)+'</span>'}
function dfFiltered(all){const q=$("dfQuery").value.toLowerCase().trim();return all.filter(x=>(!$("dfRegion").value||x.region===$("dfRegion").value)&&(!$("dfProduct").value||x.product===$("dfProduct").value)&&(!$("dfHorizon").value?x.horizon!=="Закрыто":$("dfHorizon").value==="Все, включая закрытые"||x.horizon===$("dfHorizon").value)&&(!$("dfEvidence").value||x.evidence===$("dfEvidence").value)&&(!q||[x.name,x.id,x.municipality,x.region].join(" ").toLowerCase().includes(q)))}
function renderForecast(){
 const today=dfToday(),all=dfAll(records,today),rows=dfFiltered(all),dated=rows.filter(x=>x.horizon!=="Уточнить"&&x.horizon!=="Закрыто"),near=dated.filter(x=>x.horizon===DF_HORIZONS[0]),confirmed=rows.filter(x=>["Подтверждён срок","Получен запрос"].includes(x.evidence)),need=rows.filter(x=>x.horizon==="Уточнить");
 const proc=rpCases(today),specific=proc.filter(x=>["Дедлайн сегодня","Срок не истёк"].includes(x.status)),matching=proc.filter(x=>x.projectId);
 $("rpForecastSummary").textContent=dfNum(proc.length)+" кейсов из "+dfNum(RADAR_PROC.length)+" процедур в "+new Set(proc.flatMap(rpRegions)).size+" регионах; "+dfNum(specific.length)+" с ещё не истёкшим или сегодняшним дедлайном. "+dfNum(matching.length)+" кейс связан с объектом Radar.";
 $("dfAsOf").textContent="Расчёт на "+dfFmt(today)+" · база от 29.12.2026";
 $("dfMetrics").innerHTML=dfMetric("Объекты в выборке",new Set(rows.map(x=>x.id)).size,"Уникальные карточки")+dfMetric("0–30 дней",near.length,"Сигналы по категориям")+dfMetric("Запросы / подтверждения",confirmed.length,"Внесены менеджером")+dfMetric("Требуют уточнения",need.length,"Срок, стадия или актуальность");
 // Counts in each row are mutually exclusive. Different product rows may share one project.
 const matrixBase=all.filter(x=>(!$("dfRegion").value||x.region===$("dfRegion").value)&&(!$("dfProduct").value||x.product===$("dfProduct").value)&&(!$("dfEvidence").value||x.evidence===$("dfEvidence").value)&&(!$("dfQuery").value.trim()||[x.name,x.id,x.municipality,x.region].join(" ").toLowerCase().includes($("dfQuery").value.toLowerCase().trim())));
 $("dfMatrix").innerHTML='<div class="df-table-scroll"><table class="df-matrix"><thead><tr><th>Оборудование</th>'+DF_HORIZONS.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+DF_PRODUCTS.map(p=>'<tr><th>'+esc(p)+'</th>'+DF_HORIZONS.map(h=>{const n=matrixBase.filter(x=>x.product===p&&x.horizon===h).length;return '<td><button class="df-cell'+(n?" has":"")+'" type="button" data-product="'+esc(p)+'" data-horizon="'+esc(h)+'" '+(!n?"disabled":"")+'>'+dfNum(n)+'</button></td>'}).join("")+'</tr>').join("")+'</tbody></table></div>';
 $("dfMatrix").querySelectorAll("button[data-product]").forEach(b=>b.onclick=()=>{$("dfProduct").value=b.dataset.product;$("dfHorizon").value=b.dataset.horizon;dfPage=1;renderForecast();$("dfQueueTitle").scrollIntoView({block:"start"})});
 // Only numbers supplied in a live, locally qualified request; no derived quantities.
 const volumes=DF_PRODUCTS.flatMap(p=>["Аренда","Покупка","Не определено"].map(mode=>({p,mode,items:confirmed.filter(x=>x.product===p&&x.mode===mode&&x.quantity!==null)}))).filter(v=>v.items.length);
 $("dfVolumes").innerHTML=volumes.length?'<div class="df-volumes">'+volumes.map(v=>'<div><small>'+esc(v.p+" · "+v.mode)+'</small><strong>'+dfNum(v.items.reduce((s,x)=>s+x.quantity,0))+' '+esc(DF_UNITS[v.p])+'</strong><span>'+v.items.length+' записей с объёмом</span></div>').join("")+'</div>':'<p class="df-no-volume">Нет актуальных запросов с зафиксированным объёмом в этой выборке. Объём не рассчитывается из площади проекта и не заменяется нулём.</p>';
 const cal=dfCalibration(records.filter(r=>(!$("dfRegion").value||r.region===$("dfRegion").value)));
 $("dfCalibration").innerHTML=cal.some(c=>c.checked||c.noNeed)?'<div class="df-table-scroll"><table class="df-matrix"><thead><tr><th>Оборудование</th><th>Срок проверен</th><th>Окна пересеклись</th><th>Не пересеклись</th><th>Нет потребности</th></tr></thead><tbody>'+cal.map(c=>'<tr><th>'+esc(c.product)+'</th><td>'+c.checked+'</td><td>'+c.overlap+'</td><td>'+c.outside+'</td><td>'+c.noNeed+'</td></tr>').join("")+'</tbody></table></div>':'<p class="df-no-volume">Пока нет первых проверенных модельных окон. При записи первого подтверждения срока или отсутствия потребности система сохраняет предыдущее окно для последующего сравнения.</p>';
 const size=20,pages=Math.max(1,Math.ceil(rows.length/size));dfPage=Math.min(dfPage,pages);
 $("dfQueueCount").textContent=dfNum(rows.length)+" сигналов · "+dfNum(new Set(rows.map(x=>x.id)).size)+" карточек";
 $("dfQueue").innerHTML=rows.slice((dfPage-1)*size,dfPage*size).map(x=>'<article class="df-row"><div class="df-project"><a class="object-link" href="'+esc(objectHash(x.id,"#forecast"))+'">'+esc(x.name)+'</a><small>'+esc(x.region+(x.municipality?" · "+x.municipality:""))+'</small><span class="df-stage">'+esc(x.stage)+'</span></div><div class="df-when"><b>'+esc(x.product)+'</b>'+dfTag(x)+'<strong>'+esc(x.horizon)+'</strong><small>'+esc(dfRange(x))+'</small>'+(x.quantity!==null?'<b>'+dfNum(x.quantity)+' '+esc(x.unit)+' · '+esc(x.mode)+'</b>':'')+'</div><div class="df-why"><p>'+esc(x.reason)+'</p><b>'+esc(x.action)+'</b></div></article>').join("")||'<div class="empty">Сигналов по этим условиям нет.</div>';
 $("dfPagination").innerHTML='<span>Страница '+dfPage+' из '+pages+'</span><div><button class="secondary" id="dfPrev" '+(dfPage===1?"disabled":"")+'>Назад</button><button class="secondary" id="dfNext" '+(dfPage===pages?"disabled":"")+'>Далее</button></div>';
 $("dfPrev").onclick=()=>{dfPage--;renderForecast();$("dfQueueTitle").scrollIntoView({block:"start"})};$("dfNext").onclick=()=>{dfPage++;renderForecast();$("dfQueueTitle").scrollIntoView({block:"start"})};
}
function dfCSV(){const rows=dfFiltered(dfAll(records)),fields=["ID","Объект","Регион","Стадия","Оборудование","Горизонт","Начало окна","Конец окна","Доказательность","Основание","Дата данных","Количество (если известно)","Ед.","Тип сделки","Следующий шаг","Источник"];const q=x=>'"'+String(x??"").replace(/^\s*[=+@-]/,"'$&").replace(/"/g,'""')+'"';const lines=[fields,...rows.map(x=>[x.id,x.name,x.region,x.stage,x.product,x.horizon,x.start,x.end,x.evidence,x.reason,x.anchor,x.quantity,x.unit,x.mode,x.action,x.source])];download("daiya-demand-"+dfToday()+".csv","\uFEFF"+lines.map(r=>r.map(q).join(";")).join("\r\n"),"text/csv;charset=utf-8")}
function renderCompanies(){
 const all=dfCompanyIndex(records),q=$("dfCompanyQuery").value.toLowerCase().trim(),region=$("dfCompanyRegion").value,role=$("dfCompanyRole").value;
 const rows=all.filter(c=>(!region||c.regions.includes(region))&&(!role||c.roles.includes(role))&&(!q||[c.inn,c.name,...c.names].join(" ").toLowerCase().includes(q)));
 $("dfCompanyMetrics").innerHTML=dfMetric("Компании с ИНН",all.length,"Уникальные организации")+dfMetric("Связанные карточки",new Set(all.flatMap(c=>c.ids)).size,"Из "+dfNum(records.length)+" в базе")+dfMetric("По фильтрам",rows.length,"Организации");
 const pages=Math.max(1,Math.ceil(rows.length/20));dfCompanyPage=Math.min(dfCompanyPage,pages);
 $("dfCompanyRows").innerHTML=rows.slice((dfCompanyPage-1)*20,dfCompanyPage*20).map(c=>'<article class="df-row df-company"><div class="df-project"><strong>'+esc(c.name)+'</strong><small>ИНН '+esc(c.inn)+'</small><span class="df-stage">'+esc(c.roles.join(" · "))+'</span></div><div><b>'+dfNum(c.ids.length)+' карточек</b><small>'+dfNum(c.active.length)+' без признака закрытия</small><small>'+esc(c.regions.join(" · "))+'</small></div><div><a class="secondary" href="'+esc(browseHash("list",{query:c.inn}))+'">Объекты компании</a><small>Роль по документам. Финансовая проверка не выполнена.</small></div></article>').join("")||'<div class="empty">Организации не найдены.</div>';
 $("dfCompanyPagination").innerHTML='<span>Страница '+dfCompanyPage+' из '+pages+'</span><div><button class="secondary" id="dfCompanyPrev" '+(dfCompanyPage===1?"disabled":"")+'>Назад</button><button class="secondary" id="dfCompanyNext" '+(dfCompanyPage===pages?"disabled":"")+'>Далее</button></div>';
 $("dfCompanyPrev").onclick=()=>{dfCompanyPage--;renderCompanies()};$("dfCompanyNext").onclick=()=>{dfCompanyPage++;renderCompanies()};
}
function renderDemandDetail(r){
 const forecasts=dfForecast(r),events=dfEvents(r,dfToday()).slice().reverse();
 return '<div class="detail-block df-detail"><div class="df-head"><div><h3>Прогноз потребности</h3><p>Окна по стадии — гипотезы; запросы и объёмы фиксируются отдельно.</p></div><button class="primary" id="dfAddEvent">Зафиксировать событие</button></div>'+forecasts.map(x=>'<div class="df-item"><div><b>'+esc(x.product)+'</b> '+dfTag(x)+'</div><strong>'+esc(x.horizon)+" · "+esc(dfRange(x))+'</strong><p>'+esc(x.reason)+'</p>'+(x.quantity!==null?'<p>'+dfNum(x.quantity)+' '+esc(x.unit)+' · '+esc(x.mode)+'</p>':'')+'<p><b>Действие:</b> '+esc(x.action)+'</p></div>').join("")+'<h3>История квалификации (локально)</h3>'+(events.length?events.map(e=>'<div class="df-event"><b>'+dfFmt(e.date)+' · '+esc(e.kind==="stage"?"Этап: "+e.stage:e.product+": "+e.status)+'</b><p>'+esc(e.note)+'</p>'+(e.kind==="need"&&e.start&&e.end?'<small>'+esc(e.start)+" — "+esc(e.end)+'</small>':'')+'</div>').join(""):'<p class="local-note">Нет событий менеджера. Используются только публичные сведения и модельные допущения.</p>')+'</div>';
}
function initDemandDetail(r){$("dfAddEvent").onclick=()=>{dfTarget=r.id;$("dfEventForm").reset();$("dfEventDate").value=dfToday();$("dfEventStage").value=STAGES.includes(r.stage)?r.stage:STAGES[0];dfEventFields();$("dfDialog").showModal()}}
function dfEventFields(){
 const need=$("dfEventKind").value==="need",status=$("dfEventStatus").value,closed=["Нет потребности","Потребность закрыта"].includes(status),dates=need&&status==="Срок подтверждён";
 $("dfStageFields").hidden=need;$("dfNeedFields").hidden=!need;$("dfDateFields").hidden=!dates;$("dfQuantityFields").hidden=!need||closed;$("dfStart").required=dates;$("dfEnd").required=dates;$("dfQtyUnit").textContent=DF_UNITS[$("dfEventProduct").value];$("dfQty").step=$("dfEventProduct").value==="Бытовки"?"1":"any";$("dfQty").disabled=!need||closed;$("dfStart").disabled=!dates;$("dfEnd").disabled=!dates;
}
function initForecastUI(){
 $("dfRegion").innerHTML=dfOpts(REGIONS,"Все регионы");$("dfProduct").innerHTML=dfOpts(DF_PRODUCTS,"Всё оборудование");$("dfHorizon").innerHTML=dfOpts([...DF_HORIZONS,"Все, включая закрытые"],"Активные сигналы");$("dfEvidence").innerHTML=dfOpts(DF_EVIDENCE,"Любое основание");$("dfCompanyRegion").innerHTML=dfOpts(REGIONS,"Все регионы");$("dfCompanyRole").innerHTML=dfOpts(["Заказчик / инвестор","Техзаказчик","Подрядчик","Проектировщик"],"Все роли");
 for(const id of ["dfRegion","dfProduct","dfHorizon","dfEvidence","dfQuery"])$(id).addEventListener(id==="dfQuery"?"input":"change",()=>{dfPage=1;renderForecast()});
 for(const id of ["dfCompanyRegion","dfCompanyRole","dfCompanyQuery"])$(id).addEventListener(id==="dfCompanyQuery"?"input":"change",()=>{dfCompanyPage=1;renderCompanies()});
 $("dfReset").onclick=()=>{for(const id of ["dfRegion","dfProduct","dfHorizon","dfEvidence","dfQuery"])$(id).value="";dfPage=1;renderForecast()};$("dfExport").onclick=dfCSV;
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
