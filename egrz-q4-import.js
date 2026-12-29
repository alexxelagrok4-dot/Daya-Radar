/* Reconstruct normalized public cards from the sanitized EGRZ Q4 datasets. */
const EGRZ_Q4_REGION_NAMES={"01":"Республика Адыгея","05":"Республика Дагестан","06":"Республика Ингушетия","07":"Кабардино-Балкарская Республика","08":"Республика Калмыкия","09":"Карачаево-Черкесская Республика","15":"Республика Северная Осетия — Алания","20":"Чеченская Республика","23":"Краснодарский край","26":"Ставропольский край","30":"Астраханская область","34":"Волгоградская область","50":"Московская область","61":"Ростовская область","77":"Москва","91":"Республика Крым","92":"Севастополь"};
const EGRZ_Q4_TYPES=["Жильё","Логистика","Промышленность","Коммерция","Дороги / мосты","Вода / очистные","Порты / ж/д","Энергетика","Социальные объекты","Курорты / туризм","Инфраструктура","Другое"];
const EGRZ_Q4_SOURCE_NUMBERS=new Set();
function egrzQ4Entry(a){const [number,date,name,address,designKind,functional,developer,inn,technicalCustomer,technicalInn,designer,designerInn]=a;const source="https://egrz.ru/organisation/reestr/detail/"+number;EGRZ_Q4_SOURCE_NUMBERS.add(number);return {number,date,name,address,designKind,functional,developer,inn,technicalCustomer,technicalInn,designer,designerInn,work:"Строительство",source};}
function egrzQ4Products(type,priority,e) {
 const text=(e.name+" "+e.functional).toLowerCase();
 const large=priority==="A", ra="Аренда опалубки",sa="Продажа опалубки",rb="Аренда бытовок",sb="Продажа бытовок",l="Леса";
 switch(type){
  case "Жильё":return large?[ra,sa,rb,sb,l]:[ra,rb,l];
  case "Промышленность":case "Логистика":return large?[ra,sa,rb,sb]:[ra,rb];
  case "Коммерция":case "Социальные объекты":case "Курорты / туризм":return large?[ra,sa,rb,sb,l]:[ra,rb,l];
  case "Дороги / мосты":case "Порты / ж/д":case "Вода / очистные":return large?[ra,sa,rb,sb]:[ra,rb];
  case "Энергетика":case "Инфраструктура":return /станци|подстанци|здани|котельн|коллектор|тоннел|подпорн/.test(text)?[ra,rb]:[rb];
  default:return [rb];
 }
}
function mergeEgrzEntries(oldEntries,newEntries){
 const entries=new Map();for(const e of oldEntries||[])entries.set(e.number,e);for(const e of newEntries||[])entries.set(e.number,{...entries.get(e.number),...e});
 return [...entries.values()].sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.number).localeCompare(String(a.number)));
}
const EGRZ_Q4_EXISTING=new Map(SEED.map(r=>[r.id,r]));
// The 322 conclusion IDs already present in prior cards are verified in the official export but not duplicated.
for(const g of EGRZ_Q4_GROUPS){
 const [id,code,municipality,typeIndex,priority,point,values]=g, entries=values.map(egrzQ4Entry), lead=entries[0], type=EGRZ_Q4_TYPES[typeIndex], region=EGRZ_Q4_REGION_NAMES[code];
 const existing=EGRZ_Q4_EXISTING.get(id);
 if(existing){
  existing.registryEntries=mergeEgrzEntries(existing.registryEntries,entries);existing.registryType="ЕГРЗ";existing.registryId=existing.registryId||lead.number;
  for(const field of ["developer","inn","technicalCustomer","technicalInn","designer","designerInn"])if(!existing[field]&&lead[field])existing[field]=lead[field];
  REGISTRY_PATCHES[id]={...REGISTRY_PATCHES[id],registryEntries:existing.registryEntries,registryType:"ЕГРЗ",registryId:existing.registryId};
  continue;
 }
 const corr=/корректиров|повторн\w* экспертиз|завершение строительства/i.test(lead.name);
 const evidence=entries.length+" полож. заключ. ЕГРЗ по строительству, последнее от "+lead.date+". Официальная выгрузка 29.12.2026. "+(corr?"По названию возможна корректировка или завершение: фактический остаток работ уточнить. ":"")+"Экспертиза не доказывает разрешение на строительство, выход подрядчика на площадку или наличие спроса.";
 const card={id,region,municipality,name:lead.name,type,stage:"Проектирование / экспертиза",priority,due:"Уточнить",scale:lead.functional.replace(/^\d[\d.]*\s*/,"")||"Уточнить",developer:lead.developer||"",contractor:"",address:lead.address,lat:point.length?point[0]:null,lon:point.length?point[1]:null,precision:point.length?"Ориентир: центр / населённый пункт "+municipality+" по существующей базе; не адрес стройплощадки":"Координаты не определены; адрес из ЕГРЗ. Уточнить до выезда.",coordsSource:point.length?point[2]:"",source:lead.source,sourceLabel:"ЕГРЗ · "+lead.number,observed:lead.date,evidence,products:egrzQ4Products(type,priority,lead),action:"Уточнить у застройщика разрешение, фактическую стадию, генподрядчика и ответственного за снабжение. Проверить график бетонных работ, оснащение площадки, платёжеспособность и экономику доставки.",registryType:"ЕГРЗ",registryId:lead.number,inn:lead.inn,technicalCustomer:lead.technicalCustomer,technicalInn:lead.technicalInn,designer:lead.designer,designerInn:lead.designerInn,registryEntries:entries};
 SEED.push(card);
}
