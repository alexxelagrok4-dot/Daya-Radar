"use strict";
let dpPage=1;
const DP_PLAN={
 "EXT-ST-005":{form:["2027-01-01",270],note:"Условно январь–сентябрь; источник подтверждает цоколь, но не срок монолита."},
 "EXT-VG-001":{form:["2027-01-01",180],cab:["2027-01-01",90],note:"Условно январь–июнь по бетону; численность сохраняется в I квартале."},
 "EXT-MO-001":{cab:["2027-01-01",90],note:"Сценарий сохранения временной инфраструктуры в I квартале."},
 "EXT-MO-003":{cab:["2027-01-01",90],note:"Сценарий I квартала; только часть людей использует временные помещения."},
 "KK-S03":{cab:["2027-01-01",90],note:"Сценарий I квартала; не доказательство новой аренды."}
};
function dpRows(){
 const index=new Map(records.map(r=>[r.id,r])),quantity=new Map(dqRows(records).map(x=>[x.key,x]));
 return DP_COHORT.map((x,i)=>({...x,rank:i+1,r:index.get(x.id),research:DP_RESEARCH[x.id],qty:quantity.get(dqCanonical(x.id))})).filter(x=>x.r);
}
function dpFiltered(){
 const q=$("dpQuery").value.toLowerCase().trim(),region=$("dpRegion").value,status=$("dpStatus").value;
 return dpRows().filter(x=>(!region||x.r.region===region)&&(!status||(status==="research"?!!x.research:status==="qty"?!!x.qty:status==="todo"?!x.research&&!x.qty:!x.qty))&&(!q||[x.r.name,x.id,x.r.municipality,x.r.developer,x.research?.fact].join(" ").toLowerCase().includes(q)))
}
function dpScenario(rows,asOf=DP_DATE){
 const out=[];
 for(const x of rows){
  const q=x.qty;if(!q||q.conflict||q.stale)continue;
  const planned=DP_PLAN[x.id],p={...q.p},r={...q,p};
  const closed=product=>DF_CLOSED.includes(x.r.stage)||x.r.stage==="Завершающая стадия"||dfForecast(x.r).some(f=>f.product===product&&f.horizon==="Закрыто");
  if(!q.p.local&&planned){
   if(!q.formCalendar&&planned.form&&q.form&&!closed("Опалубка")){const [start,days]=planned.form;p.form={...p.form,start,days};r.form=dqForm(p.form);r.formCalendar=!!r.form}
   if(!q.cabCalendar&&planned.cab&&q.cab&&!closed("Бытовки")){const [start,days]=planned.cab;p.cab={...p.cab,start,days};r.cabCalendar=true}
  }
  if(r.formCalendar||r.cabCalendar)out.push(r);
 }
 return out;
}
function dpNeed(x){
 const r=x.r,q=x.qty,review=x.research;
 const ask=review?.action||((r.products||[]).some(a=>a.includes("опалуб"))?"Получить КЖ/ВОР, объём бетона по конструкциям, дату и срок монолита, текущий парк. ":"")+((r.products||[]).some(a=>a.includes("бытов"))?"Уточнить сменную численность, временный городок и действующего поставщика.":"");
 return ask||"Подтвердить актуальную стадию и поставщика оборудования."
}
function dpDetail(r){
 const x=DP_COHORT.find(x=>x.id===dqCanonical(r.id));if(!x)return "";
 const review=DP_RESEARCH[x.id];
 return '<div class="detail-block df-detail"><h3>Пилот TOP-100 · разведка спроса</h3><p>'+esc(review?.kind||x.selected)+' · '+esc(review?.date||DP_DATE)+'</p>'+(review?'<p>'+esc(review.fact)+'</p><p><a class="source-direct" href="'+esc(review.source)+'" target="_blank" rel="noopener noreferrer">Источник</a>'+(review.documents?' · <a class="source-direct" href="'+esc(review.documents)+'" target="_blank" rel="noopener noreferrer">Дополнительный источник / документы</a>':'')+'</p>':'<p>В очереди углубления; источник карточки ещё не перепроверен в этом цикле.</p>')+'<p>'+esc(dpNeed({r,research:review}))+'</p><a href="#pilot">К пилоту TOP-100</a></div>'
}
function dpTable(rows){
 return '<div class="df-table-scroll"><table class="df-matrix"><thead><tr><th>Месяц</th><th>Объекты</th><th>Вертикали, м²</th><th>Настил, м²</th><th>Поддерживание, м² экв.</th><th>Модули, шт.</th></tr></thead><tbody>'+rows.map(m=>'<tr><th>'+m.month+'</th><td>'+m.count+'</td>'+["vertical","deck","support","cab"].map(k=>'<td>'+(m.peaks[2][k]===0?"—":'<b>'+dqN(m.peaks[1][k])+'</b><small class="dq-range">'+dqN(m.peaks[0][k])+' – '+dqN(m.peaks[2][k])+'</small>')+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>'
}
function renderPilot(){
 const rows=dpFiltered(),q=rows.filter(x=>x.qty),research=rows.filter(x=>x.research),plan=dpScenario(rows),dated=q.map(x=>x.qty).filter(x=>x.formCalendar||x.cabCalendar);
 $("dpMetrics").innerHTML=dfMetric("Объекты пилота",rows.length,"Из 100 · 17 регионов")+dfMetric("Повторно проверены",research.length,"Источники, не звонки")+dfMetric("Расчётные профили",q.length,"Сценарии, не заявки")+dfMetric("В пилотном календаре",plan.length,"В том числе "+dated.length+" с датами в исходном расчёте");
 $("dpCalendar").innerHTML=dpTable(dqCalendar(plan,"2027-01-01",12));
 $("dpCalendarNotes").innerHTML=plan.map(x=>'<li><a href="'+esc(objectHash(x.r.id,"#pilot"))+'">'+esc(x.r.name)+'</a> · '+esc(x.p.local?"Локальный расчёт":DP_PLAN[x.r.id]?.note||"Окно исходного количественного расчёта; даты сценарные.")+'</li>').join("")||'<li>Нет датированных или специально моделируемых объектов по фильтру.</li>';
 const pages=Math.max(1,Math.ceil(rows.length/10));dpPage=Math.min(dpPage,pages);
 $("dpRows").innerHTML=rows.slice((dpPage-1)*10,dpPage*10).map(x=>{const r=x.r,v=x.research,p=x.qty;return '<article class="dash-card dq-card dp-row"><div class="df-head"><div><a class="object-link" href="'+esc(objectHash(r.id,"#pilot"))+'">'+esc(x.rank+". "+r.name)+'</a><p>'+esc(r.region+" · "+r.municipality+" · "+r.type)+'</p></div><div><b>'+x.score+' баллов</b><small class="dq-range">'+esc(v?v.kind:x.selected)+'</small></div></div><p><b>'+esc(v?v.date:r.observed||"Дата не установлена")+'</b> · '+esc(v?v.fact:r.evidence||"Требуется источник.")+'</p><p><a class="source-direct" href="'+esc(v?v.source:r.source||"#method")+'" target="_blank" rel="noopener noreferrer">'+(v?"Проверенный источник":"Исходная карточка источника")+'</a>'+(v?.documents?' · <a href="'+esc(v.documents)+'" target="_blank" rel="noopener noreferrer">Документы / второй источник</a>':'')+'</p>'+(p?'<div class="dq-result-grid"><div><small>Вертикали / настил</small><strong>'+dqBase(p.form,"vertical")+' / '+dqBase(p.form,"deck")+'</strong><span>м² · сценарий</span></div><div><small>Временные модули</small><strong>'+dqBase(p.cab,"site")+'</strong><span>шт. · сценарий</span></div></div><p>'+esc(p.scope)+'</p>':'<p class="local-note">Количественный расчёт пока отсутствует.</p>')+'<div class="dp-next"><p><b>Следующее действие:</b> '+esc(dpNeed(x))+'</p><button class="secondary dp-edit" data-id="'+esc(r.id)+'">'+(p?"Уточнить расчёт":"Ввести данные")+'</button></div></article>'}).join("")||'<p class="empty">Нет объектов по фильтру.</p>';
 $("dpRows").querySelectorAll(".dp-edit").forEach(b=>b.onclick=()=>openQuantity(b.dataset.id));
 $("dpPagination").innerHTML='<span>Страница '+dpPage+' из '+pages+'</span><div><button class="secondary" id="dpPrev" '+(dpPage===1?"disabled":"")+'>Назад</button><button class="secondary" id="dpNext" '+(dpPage===pages?"disabled":"")+'>Далее</button></div>';
 $("dpPrev").onclick=()=>{dpPage--;renderPilot()};$("dpNext").onclick=()=>{dpPage++;renderPilot()};
}
function dpExport(){
 const quote=v=>'"'+String(v??"").replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';
 const out=[["№","ID","Объект","Регион","Баллы","Повторная проверка","Дата факта","Факт","Источник","Документы / второй источник","Опалубка стены м² баз.","Настил м² баз.","Поддерживание м² экв. баз.","Модули шт. баз.","Границы","Следующее действие"]];
 for(const x of dpFiltered()){const r=x.r,v=x.research,p=x.qty;out.push([x.rank,x.id,r.name,r.region,x.score,v?.kind||x.selected,v?.date||r.observed,v?.fact||r.evidence,v?.source||r.source,v?.documents,p?.form?.[1].vertical,p?.form?.[1].deck,p?.form?.[1].support,p?.cab?.[1].site,p?.scope,dpNeed(x)])}
 download("daiya-pilot-100.csv","\uFEFF"+out.map(l=>l.map(quote).join(";")).join("\r\n"),"text/csv;charset=utf-8");
}
function initPilotUI(){
 $("dpRegion").innerHTML=dfOpts(REGIONS,"Все регионы");
 for(const id of ["dpRegion","dpStatus","dpQuery"])$(id)[id==="dpQuery"?"oninput":"onchange"]=()=>{dpPage=1;renderPilot()};
 $("dpReset").onclick=()=>{$("dpRegion").value=$("dpStatus").value=$("dpQuery").value="";dpPage=1;renderPilot()};$("dpExport").onclick=dpExport;
}
