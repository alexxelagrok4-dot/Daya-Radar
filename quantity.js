"use strict";
// Commercial sizing model only. All coefficients are scenario priors, not engineering/normative data.
const DQ_VERSION=1, DQ_SCENARIOS=["Низкий парк","Базовый","Высокий парк"];
const DQ_PUBLIC={
 "EGRZ-23-2-1-2-065777-2026":{date:"2026-12-08",facts:"Школа 800 мест: общая площадь больше 19 000 м²; 50 рабочих на площадке 08.12; фундамент планируют закончить до февраля, монолит — к концу июня 2027. Площади захваток и остаточный бетон не раскрыты.",source:"https://tvkrasnodar.ru/stroitelstvo-i-zhkkh/2026/12/08/proshunin-proveril-stroitelstvo-novoy-shkoly-na-800-mest-v-sochi/",scope:"Сценарий оставшейся монолитной фазы с января; не измеренный остаток и не заявка.",form:{basis:"area",value:19000,intensity:.55,remain:.85,days:181,start:"2027-01-01",vert:.30,slab:.42,ratio:7,thickness:.22,vCycle:3,hCycle:8,sCycle:18,peak:1.35,reserve:1.10},cab:{basis:"observed",value:50,growth:1.4,days:365,hours:20,welfare:12,officeShare:.12,officeSeats:4,sanitary:25,storage:2,living:0,beds:4}},
 "EGRZ-23-2-1-3-067864-2026":{date:"2026-09-24",facts:"B2B №4615106: 4 681 м³ B25, 20 м³ B15, 807 м³ B7,5 — всего 5 508 м³ в извещении. Из них для условного конструктивного сценария взята только позиция B25. Назначение каждой марки, поставленный и оставшийся объём неизвестны. Отдельная закупка аренды относится к спортивному блоку, не ко всей школе.",source:"https://www.b2b-center.ru/market/rassmatrivaiutsia-pretendenty-na-postavku-betonnoi-smesi-na-ob-ekt/tender-4615106/",scope:"Исторический сценарий на весь объём выбранной позиции; НЕ остаток на сегодня, период бетонирования принят условно, без календаря.",form:{basis:"concrete",value:4681,intensity:.40,remain:1,days:180,start:"",vert:.30,slab:.40,ratio:7,thickness:.22,vCycle:3,hCycle:8,sCycle:18,peak:1.35,reserve:1.10}},
 "RA-S01":{date:"2026-11-12",facts:"Проектная площадь 15 041 м² в адресной программе. В ноябре подтверждено строительство; заявлена сдача в I квартале 2028. Срок и остаток монолита не известны.",source:"https://base.garant.ru/411579431/",support:"https://adygtv.ru/48590/",scope:"Условный полный объём строительной фазы. Нельзя считать остатком, дата начала не определена.",form:{basis:"area",value:15041,intensity:.50,remain:1,days:210,start:"",vert:.30,slab:.42,ratio:7,thickness:.22,vCycle:3,hCycle:8,sCycle:18,peak:1.35,reserve:1.10},cab:{basis:"area",value:15041,growth:1.4,days:540,hours:20,welfare:12,officeShare:.12,officeSeats:4,sanitary:25,storage:2,living:0,beds:4}},
 "EXT-MS-001":{date:"2026-09-29",facts:"Разрешение на 5 корпусов с общей подземной частью; общая площадь объекта превышает 45 300 м² (23 тыс. м² — только квартиры). Состав конструкций, очередность и график проверить.",source:"https://www.urbanus.ru/news/2026-09-29/v-basmannom-rayone-moskvy-postroyat-zhiloy-kompleks-demidov26",scope:"Условный полный объём, если выполняется монолитный железобетон. Нет подтверждённых дат монолита.",form:{basis:"area",value:45300,intensity:.55,remain:1,days:360,start:"",vert:.32,slab:.42,ratio:7,thickness:.22,vCycle:3,hCycle:8,sCycle:18,peak:1.35,reserve:1.10},cab:{basis:"area",value:45300,growth:1.4,days:730,hours:20,welfare:12,officeShare:.12,officeSeats:4,sanitary:25,storage:3,living:0,beds:4}},
 "EXT-SV-002":{date:"2026-12-29",facts:"Страница генподрядчика ЖК «Видный»: 15 000 м² в текущем блоке характеристик, 30 месяцев строительства, завершение в 2029; проектирование. В прежней записи 12 917 м²: расхождение требует сверки. План содержит монолитные работы.",source:"https://usm92.su/genpodryad/objects/zhk-vidnyy/",scope:"Условный полный объём, если выполняется монолит; проверка очереди и площади обязательна. Нет точной даты строительства.",form:{basis:"area",value:15000,intensity:.50,remain:1,days:210,start:"",vert:.30,slab:.42,ratio:7,thickness:.22,vCycle:3,hCycle:8,sCycle:18,peak:1.35,reserve:1.10},cab:{basis:"area",value:15000,growth:1.4,days:913,hours:20,welfare:12,officeShare:.12,officeSeats:4,sanitary:25,storage:2,living:0,beds:4}}
};
// External comparators, not aggregated into object forecasts unless matched.
const DQ_BENCHMARKS=[
 {title:"Новопетровская школа · Истра",date:"2026-07-06",area:6600,volume:4600,source:"https://riamo.ru/news/nedvizhimost/v-istre-zavershajut-monolit-novogo-korpusa-shkoly-na-300-mest/",note:"Общая площадь >6 600 м²; проектный бетон 4 600 м³, более 4 300 уложено, ~60 специалистов. 0,70 м³/м² — верхняя ориентировочная пропорция из округлённых исходных данных, не норматив."},
 {title:"TOP TOWER · Москва",date:"2026-09-28",area:156000,volume:101700,source:"https://cre.ru/news/105979",note:"Общий проектный бетон 101 700 м³; подземная часть 23 300 м³, завершение этой фазы ожидается в апреле 2027. Доля ~0,65 м³/м² — характеристика именно этого высотного объекта."}
];
const DQ_F_DEFAULT={basis:"concrete",value:0,intensity:.40,remain:1,days:180,start:"",vert:.30,slab:.40,ratio:7,thickness:.22,vCycle:3,hCycle:8,sCycle:18,peak:1.35,reserve:1.10};
const DQ_C_DEFAULT={basis:"observed",value:0,growth:1.4,days:365,start:"",hours:20,welfare:12,officeShare:.12,officeSeats:4,sanitary:25,storage:2,living:0,beds:4};

// 30.12 source review, public facts with conditional model inputs. No new orders.
Object.assign(DQ_PUBLIC,{
 "EXT-ST-005":{date:"2026-12-21",facts:"Школа 1825 мест на Южном обходе: >40 200 м², три этажа, ведутся фундамент и стены цоколя; ввод заявлен в 2028.",source:"https://www.kommersant.ru/doc/9205110",support:"https://tendery-stavropolskiy-kray.tenderer.ru/tenders/12/tender92969171.html",scope:"Условный остаток: приняты 90% проектного бетона, 270 дней бетонной фазы. ВОР и график в перечне закупки, файлы не прочитаны.",form:{...DQ_F_DEFAULT,basis:"area",value:40200,intensity:.55,remain:.9,days:270,vert:.30,slab:.42},cab:{...DQ_C_DEFAULT,basis:"area",value:40200,days:730}},
 "EXT-VG-001":{date:"2026-12-09",facts:"6 400 м² по администрации 19.05; 09.12 уложено 1 700 м³ бетона, начаты стены, >30 рабочих; окончание в 2028.",source:"https://volganet.net/2026/81231/",support:"https://www.volgadmin.ru/d/branches/smi/news/i29907",scope:"Из сценарного полного объёма вычитаются фактически уложенные 1 700 м³ на 09.12. Коэффициент 0,65 м³/м² условный; специальные защитные конструкции могут отличаться. Остаток и 180 дней — гипотеза; объём после 09.12 не известен.",form:{...DQ_F_DEFAULT,basis:"area",value:6400,intensity:.65,placed:1700,days:180,vert:.34,slab:.35,ratio:5,thickness:.25},cab:{...DQ_C_DEFAULT,basis:"observed",value:30,days:90}},
 "EXT-MO-001":{date:"2026-12-01",facts:"14 рабочих, 8% общей готовности, монолит плит нескольких сооружений. Мощность 5000 м³ стоков/сут — не бетон.",source:"https://msk.mosreg.ru/sobytiya/novosti-ministerstva/v-poselke-obukhovo-bogorodskogo-okruga-prodolzhaetsya-stroitelstvo-novykh-ochistnykh-sooruzhenii",scope:"Модули от наблюдаемой численности с условным ростом; парк на месте неизвестен. Опалубка не рассчитана.",cab:{...DQ_C_DEFAULT,basis:"observed",value:14,days:90}},
 "EXT-MO-003":{date:"2026-12-15",facts:"Более 1000 рабочих и ИТР; основные работы внутри зданий. 10.12 сообщалось >1350 рабочих и 45 ИТР. Наблюдение не равно пиковой смене.",source:"https://msk.mosreg.ru/sobytiya/novosti-ministerstva/zaglyanem-vnutr-stroiki-otdelka-planirovka-i-osnashenie-budushei-bolnicy-v-balashikhe",support:"https://www.interfax-russia.ru/center/novosti-podmoskovya/chistovuyu-otdelku-pomeshcheniy-mnogoprofilnoy-bolnicy-v-balashihe-nachnut-v-yanvare",scope:"Условная валовая потребность временных помещений при 50% пользующихся модулями. Возможны помещения внутри готовых корпусов. Не новый заказ и не новая опалубка.",cab:{...DQ_C_DEFAULT,basis:"observed",value:1000,growth:1,siteShare:.5,days:90,storage:4}},
 "KK-S03":{date:"2026-12-04",facts:"Школа 1550 мест, ул. Пионерская: около 100 человек, общая готовность 60%, отделка, кирпичная кладка и сети. Завершение к концу 2027.",source:"https://tvgram.ru/kub_news_ru/115645",support:"https://admgel.ru/about/info/news/87680/",scope:"Сценарий временных помещений: 60% персонала пользуются модулями, рост 1,2. Остаток опалубки не доказан.",cab:{...DQ_C_DEFAULT,basis:"observed",value:100,growth:1.2,siteShare:.6,days:90}},
 "EXT-AS-002":{date:"2026-10-19",facts:"Онкокорпус 6 этажей, 6172 м² по контракту; сентябрьский старт, открытие в 2029. Декабрьская стадия неизвестна.",source:"https://www.kommersant.ru/doc/8955426",support:"https://astrakhan-news.ru/society/2026/10/19/22055.html",scope:"Полный условный сценарий при монолитном каркасе, НЕ остаток. График и конструктив не установлены.",form:{...DQ_F_DEFAULT,basis:"area",value:6172,intensity:.50,days:150},cab:{...DQ_C_DEFAULT,basis:"area",value:6172,days:730}},
 "EXT-AS-001":{date:"2026-10-09",facts:"Поликлиника в Началове, 5000 м², 3 этажа. На 09.10 испытания свай, окончание планировалось к середине 2028.",source:"https://astralist.info/archives/85028",scope:"Полный условный сценарий при монолитном каркасе, НЕ остаток; фактический декабрьский этап и даты монолита неизвестны.",form:{...DQ_F_DEFAULT,basis:"area",value:5000,intensity:.45,days:150},cab:{...DQ_C_DEFAULT,basis:"area",value:5000,days:600}}
});
const dqFinite=(v,min,max)=>typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max;
function dqValidForm(p){return !!p&&["concrete","area"].includes(p.basis)&&dqFinite(p.value,1,1e8)&&dqFinite(p.intensity,.01,3)&&dqFinite(p.remain,.01,1)&&(p.placed==null||(p.remain===1&&dqFinite(p.placed,0,1e8)&&(p.basis!=="concrete"||p.placed<=p.value)))&&dqFinite(p.days,1,3650)&&Number.isInteger(p.days)&&dqFinite(p.vert,0,1)&&dqFinite(p.slab,0,1)&&p.vert+p.slab<=1.000001&&dqFinite(p.ratio,.1,100)&&dqFinite(p.thickness,.05,2)&&[p.vCycle,p.hCycle,p.sCycle].every(v=>dqFinite(v,.25,180))&&p.sCycle>=p.hCycle&&dqFinite(p.peak,1,5)&&dqFinite(p.reserve,1,2)&&(!p.start||dfDate(p.start)!==null)&&[p.vMax,p.hMax,p.vExisting,p.hExisting,p.sExisting].every(v=>v==null||dqFinite(v,0,1e8))&&[p.vWeight,p.hWeight].every(v=>v==null||dqFinite(v,1,2000))}
function dqValidCab(p){return !!p&&["observed","peak","area"].includes(p.basis)&&dqFinite(p.value,1,1e8)&&dqFinite(p.growth,1,5)&&dqFinite(p.days,1,3650)&&Number.isInteger(p.days)&&dqFinite(p.hours,1,300)&&(p.siteShare==null||dqFinite(p.siteShare,0,1))&&dqFinite(p.welfare,1,100)&&dqFinite(p.officeShare,0,1)&&dqFinite(p.officeSeats,1,50)&&dqFinite(p.sanitary,0,100)&&dqFinite(p.storage,0,1000)&&Number.isInteger(p.storage)&&dqFinite(p.living,0,100000)&&Number.isInteger(p.living)&&dqFinite(p.beds,1,50)&&(!p.start||dfDate(p.start)!==null)&&(p.existing==null||dqFinite(p.existing,0,100000)&&Number.isInteger(p.existing))}
const dqRound=x=>Math.ceil(x-1e-8);
function dqPark(workArea,days,cycle,peak,reserve,min=0){
 if(workArea===0)return min>0?null:0;
 if(min>workArea)return null;
 // WorkArea = contact area accumulated across pours. Balance flow times occupancy time.
 return dqRound(Math.min(workArea,Math.max(min,workArea/days*peak*cycle))*reserve);
}
function dqForm(p){
 if(!dqValidForm(p))return null;
 const output=[0,1,2].map(i=>{
  const k=[.75,1,1.30][i], hold=[.75,1,1.5][i], peak=1+(p.peak-1)*[.5,1,1.6][i],reserve=1+(p.reserve-1)*[.5,1,1.5][i];
  const raw=p.basis==="concrete"?p.value:p.value*p.intensity*k;
  const rem=p.remain===1?1:Math.min(1,p.remain*[.8,1,1.15][i]),v=Math.max(0,raw*rem-(p.placed||0));
  const days=p.start?p.days:Math.max(1,Math.round(p.days*[1.25,1,.75][i]));
  const va=v*p.vert*p.ratio,ha=v*p.slab/p.thickness;
  const vertical=dqPark(va,days,p.vCycle*hold,peak,reserve,p.vMax||0),deck=dqPark(ha,days,p.hCycle*hold,peak,reserve,p.hMax||0),support=dqPark(ha,days,p.sCycle*hold,peak,reserve,p.hMax||0);
  if([vertical,deck,support].includes(null))return null;
  const delta=(x,y)=>y==null?null:Math.max(0,x-y);
  return {scenario:i,wholeVolume:Math.round(raw),placed:p.placed??null,volume:Math.round(v),rate:v/days,days,verticalArea:Math.round(va),deckArea:Math.round(ha),vertical,deck,support,verticalTurns:va&&vertical?va/vertical:0,deckTurns:ha&&deck?ha/deck:0,netVertical:delta(vertical,p.vExisting),netDeck:delta(deck,p.hExisting),netSupport:delta(support,p.sExisting),tonnesVertical:p.vWeight==null?null:vertical*p.vWeight/1000,tonnesDeck:p.hWeight==null?null:deck*p.hWeight/1000,peak,reserve};
 });
 return output.some(x=>x===null)?null:output;
}
function dqCab(p){
 if(!dqValidCab(p))return null;
 return [0,1,2].map(i=>{
  // Work-day availability and 8h workday are only commercial modeling assumptions.
  const peak=p.basis==="peak"?p.value:p.basis==="observed"?p.value*Math.max(1,p.growth*[.8,1,1.3][i]):p.value*p.hours*[.70,1,1.4][i]/(p.days*.72*8)*p.growth;
  const people=dqRound(peak),share=p.siteShare==null?1:Math.min(1,p.siteShare*[.6,1,1.4][i]),served=dqRound(people*share),welfare=dqRound(served/p.welfare),office=dqRound(served*p.officeShare/p.officeSeats),sanitary=p.sanitary?dqRound(served/p.sanitary):0;
  const living=dqRound(p.living/p.beds),site=welfare+office+sanitary+p.storage,total=site+living;
  return {scenario:i,people,served,share,welfare,office,sanitary,storage:p.storage,living,site,standard:welfare+office+p.storage,total,net:p.existing==null?null:Math.max(0,site-p.existing)}
 });
}
function dqCanonical(id){return RADAR_FORECAST_ALIASES[id]||id}
function dqLocal(r){return r.quantityProfile?.version===DQ_VERSION?r.quantityProfile:null}
function dqProfile(r,asOf=dfToday()){
 const local=dqLocal(r);if(local&&dfDate(local.date)!==null&&local.date<=asOf)return {...local,local:true};
 const pub=DQ_PUBLIC[dqCanonical(r.id)];return pub&&pub.date<=asOf?{...pub,local:false}:null;
}
function dqRows(records,asOf=dfToday()){
 const groups=new Map();
 for(const r of records){const key=dqCanonical(r.id);let list=groups.get(key);if(!list)groups.set(key,list=[]);list.push(r)}
 const result=[];
 for(const [key,list] of groups){
  const locals=list.filter(r=>dqLocal(r)&&dfDate(dqLocal(r).date)!==null&&dqLocal(r).date<=asOf),conflict=locals.length>1;
  const r=locals[0]||list.find(r=>r.id===key)||list[0],p=dqProfile(r,asOf);if(!p)continue;
  const closed=product=>list.some(rr=>dfForecast(rr,asOf).find(f=>f.product===product)?.horizon==="Закрыто"||DF_CLOSED.includes(rr.stage)||rr.stage==="Завершающая стадия"||rr.status==="Нет потребности");
  const f=dqForm(p.form),c=dqCab(p.cab);
  const scope=p.scope||"Локальный сценарий", stale=(dfDate(asOf)-dfDate(p.date))/DF_DAY>90;
  result.push({r,key,p,form:f,cab:c,conflict,stale,scope,formCalendar:!!f&&!!p.form.start&&!conflict&&!stale&&!closed("Опалубка"),cabCalendar:!!c&&!!p.cab.start&&!conflict&&!stale&&!closed("Бытовки")});
 }
 return result.sort((a,b)=>a.r.region.localeCompare(b.r.region,"ru")||a.r.name.localeCompare(b.r.name,"ru"))
}
// Sum modeled gross inventory on each calendar day, then get monthly maximum
// of concurrent projects, never sum the separate project peaks if they don't overlap.
function dqCalendar(rows,asOf=dfToday(),months=12){
 const start=dfDate(asOf);if(start===null)return [];
 const out=[],d=new Date(start);let m=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1));
 for(let month=0;month<months;month++){
  const next=Date.UTC(m.getUTCFullYear(),m.getUTCMonth()+1,1),from=Math.max(+m,start),peaks=[0,1,2].map(()=>({vertical:0,deck:0,support:0,cab:0})),included=new Set();
  for(let day=from;day<next;day+=DF_DAY){
   const sum=[0,1,2].map(()=>({vertical:0,deck:0,support:0,cab:0}));
   for(const x of rows){let a=x.formCalendar?dfDate(x.p.form.start):null,b=x.cabCalendar?dfDate(x.p.cab.start):null;
    const f=a!==null&&day>=a&&day<a+x.p.form.days*DF_DAY,c=b!==null&&day>=b&&day<b+x.p.cab.days*DF_DAY;
    if(f||c)included.add(x.key);
    for(let i=0;i<3;i++){if(f){for(const k of ["vertical","deck","support"])sum[i][k]+=x.form[i][k]}if(c)sum[i].cab+=x.cab[i].site}
   }
   for(let i=0;i<3;i++)for(const k of Object.keys(peaks[i]))peaks[i][k]=Math.max(peaks[i][k],sum[i][k]);
  }
  out.push({month:m.toISOString().slice(0,7),count:included.size,peaks});m=new Date(next)
 }
 return out;
}
