"use strict";
const rpUseful=["Срок не истёк","Дедлайн сегодня","Уточнить предмет","Перепроверить статус"];
const rpPrice=n=>n==null?"Не раскрыта":Number(n).toLocaleString("ru-RU",{maximumFractionDigits:2})+" ₽";
function rpTag(status){return '<span class="df-tag '+(status==="Дедлайн сегодня"?"verify":status==="Срок не истёк"?"confirmed":["Отменено","Приём завершён","Срок прошёл"].includes(status)?"closed":"scenario")+'">'+esc(status)+'</span>'}
function rpAction(x){
 if(x.status==="Отменено")return "Не работать как с актуальным спросом.";
 if(x.status==="Срок не истёк"||x.status==="Дедлайн сегодня")return "Сверить актуальный статус и ТЗ на площадке; проверить экономику участия.";
 if(x.status==="Уточнить предмет")return "Установить предмет, закупщика и конкретный объект; не считать открытой профильной заявкой.";
 if(x.status==="Перепроверить статус")return "Сверить действующий срок и статус в первоисточнике.";
 return x.status==="Работа комиссии"?"Проверить итоги и последующую потребность; приём заявок не подтверждён.":"История: проверить результат и новую потребность; не считать открытой заявкой."
}
function rpFiltered(){const q=$("rpQuery").value.toLowerCase().trim(),r=$("rpRegion").value,p=$("rpProduct").value,m=$("rpMode").value,s=$("rpStatus").value;return rpCases().filter(x=>(!r||rpRegions(x).includes(r))&&(!p||x.product===p)&&(!m||x.mode===m)&&(!s||(s==="Открытые"?["Срок не истёк","Дедлайн сегодня"].includes(x.status):x.status===s))&&(!q||[x.title,x.buyer,x.inn,x.place,x.id,...rpRegions(x),...x.procedures.map(y=>y.id)].join(" ").toLowerCase().includes(q))).sort((a,b)=>{const rank=x=>x.status==="Дедлайн сегодня"?0:x.status==="Срок не истёк"?1:x.status==="Уточнить предмет"?2:x.status==="Перепроверить статус"?3:4;return rank(a)-rank(b)||(rank(a)<4?(a.deadline||"9999").localeCompare(b.deadline||"9999"):b.published.localeCompare(a.published))})}
function rpSource(x){return '<a class="source-direct" href="'+esc(x.source)+'" target="_blank" rel="noopener noreferrer">'+esc(x.sourceName)+' ↗</a>'}
function rpProcDetail(x){
 return '<div class="rp-procedures">'+x.procedures.slice().reverse().map(p=>'<div class="df-event"><b>'+esc(p.id)+' · '+dfFmt(p.published)+'</b> '+rpTag(rpStatus(p))+'<p>Дедлайн: '+(p.deadline?dfFmt(p.deadline)+(p.time?" "+esc(p.time)+" МСК":""):"не установлен")+(p.supply?" · запрошенная поставка: "+dfFmt(p.supply):"")+(p.duration?" · аренда "+p.duration+" мес.":"")+'</p><p>'+esc(p.note)+'</p>'+rpSource(p)+(p.support?' · <a href="'+esc(p.support)+'" target="_blank" rel="noopener noreferrer">Дополнительный источник ↗</a>':'')+'</div>').join("")+'</div>'
}
function renderSignals(){
 const rows=rpFiltered(),all=rpCases(),near=rows.filter(x=>["Срок не истёк","Дедлайн сегодня"].includes(x.status)),uniqueBuyers=new Set(rows.filter(x=>x.inn).map(x=>x.inn));
 const marketProduct=$("rpProduct").value,marketRegion=$("rpRegion").value;cpMarketPanel($("rpMarketPanel"),marketProduct,marketRegion,$("rpQuery").value,!!marketProduct);
 $("rpAsOf").textContent=dfFmt(RADAR_PROC_CHECKED);
 $("rpQuick").innerHTML='<a class="'+($("rpStatus").value==="Открытые"?"selected":"")+'" href="#signals">Открытые</a><a class="'+(!$("rpStatus").value?"selected":"")+'" href="#signals?view=all">Все</a>';
 $("rpMetrics").innerHTML=dfMetric("Открытые закупки",near.length,"")+dfMetric("Всего найдено",rows.length,"");
 $("rpRows").innerHTML=rows.map(x=>'<article class="rp-row simple-proc"><div class="rp-row-main"><div class="rp-tags">'+rpTag(x.status)+'<span class="df-stage">'+esc(x.product)+'</span></div><h3>'+esc(x.title)+'</h3><small>'+esc(x.buyer)+'</small></div><div class="rp-facts"><small>Дедлайн</small><strong>'+(x.deadline?dfFmt(x.deadline):"—")+'</strong>'+(x.quantity?'<small>Количество</small><strong>'+dfNum(x.quantity)+' '+esc(x.unit)+'</strong>':'')+'<small>Цена</small><strong>'+esc(rpPrice(x.price))+'</strong>'+rpSource(x)+(x.projectId?'<a class="secondary" href="'+esc(objectHash(x.projectId,"#signals"))+'">Объект</a>':'')+'</div><details class="rp-history"><summary>Источники (' + x.procedures.length + ')</summary>'+rpProcDetail(x)+'</details></article>').join("")||'<p class="empty">Нет подходящих закупок.</p>';
}
function rpCSV(){
 const q=x=>'"'+String(x??"").replace(/^\s*[=+@-]/,"'$&").replace(/"/g,'""')+'"',fields=["Кейс","Процедура","Оборудование","Тип сделки","Предмет","Регион","Место","Покупатель","ИНН","Опубликовано","Дедлайн","МСК","Состояние на дату расчёта","Запрошенная поставка","Аренда, мес.","Количество в извещении","Ед.","Часть позиций","Начальная цена, руб.","Карточка проекта","Источник"];
 const lines=[fields,...rpFiltered().flatMap(c=>c.procedures.map(p=>[p.caseId,p.id,p.product,p.mode,p.title,rpRegions(p).join(", "),p.place,p.buyer,p.inn,p.published,p.deadline,p.time,rpStatus(p),p.supply,p.duration,p.quantity,p.unit,p.partial?"Да":"",p.price,p.projectId,p.source]))];
 download("daiya-public-procurement-"+dfToday()+".csv","\uFEFF"+lines.map(r=>r.map(q).join(";")).join("\r\n"),"text/csv;charset=utf-8");
}
function renderPublicEvidence(r){
 const ms=rpMilestones(r.id),ps=rpForProject(r.id),related=RADAR_FORECAST_ALIASES[r.id]||Object.entries(RADAR_FORECAST_ALIASES).find(([a,c])=>c===r.id)?.[0];
 if(!ms.length&&!ps.length)return "";
 return '<div class="detail-block df-detail"><h3>Дополнительные публичные события</h3>'+(related?'<p class="notice">Один объект по двум источникам: <a href="'+esc(objectHash(related,"#forecast"))+'">связанная карточка</a>. Без локальной работы в обеих карточках Radar учитывает одну в прогнозе.</p>':'')+ms.map(m=>'<div class="df-event"><b>'+esc(m.kind)+' · '+dfFmt(m.date)+'</b><p>'+esc(m.scope+": "+m.fact)+'</p><a class="source-direct" href="'+esc(m.source)+'" target="_blank" rel="noopener noreferrer">'+esc(m.sourceName)+' ↗</a></div>').join("")+ps.map(x=>'<div class="df-event"><b>'+esc(x.product+" · "+x.mode)+'</b> '+rpTag(x.status)+'<p>'+esc(x.match)+'</p>'+rpProcDetail(x)+'<a href="#signals">Все закупочные сигналы</a></div>').join("")+'</div>'
}
function initSignalsUI(){
 $("rpRegion").innerHTML=dfOpts(REGIONS,"Все регионы");$("rpProduct").innerHTML=dfOpts(DF_PRODUCTS,"Всё оборудование");$("rpMode").innerHTML=dfOpts(["Аренда","Покупка","Не определено"],"Все типы сделок");$("rpStatus").innerHTML=dfOpts(["Открытые","Срок не истёк","Дедлайн сегодня","Уточнить предмет","Перепроверить статус","Срок прошёл","Приём завершён","Работа комиссии","Отменено","Уточнить статус"],"Все состояния");
 for(const id of ["rpRegion","rpProduct","rpMode","rpStatus","rpQuery"])$(id).addEventListener(id==="rpQuery"?"input":"change",renderSignals);$("rpReset").onclick=()=>{for(const id of ["rpRegion","rpProduct","rpMode","rpStatus","rpQuery"])$(id).value="";renderSignals()};$("rpExport").onclick=rpCSV
}
