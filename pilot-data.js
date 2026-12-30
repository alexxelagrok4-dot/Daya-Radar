"use strict";
const DP_DATE="2026-12-30";
const DP_COHORT=[
 {
  "id": "KK-W02",
  "score": 87,
  "selected": "Проверен источник"
 },
 {
  "id": "RA-W06",
  "score": 83,
  "selected": "Очередь"
 },
 {
  "id": "KK-R06",
  "score": 81,
  "selected": "Очередь"
 },
 {
  "id": "KK-W01",
  "score": 80,
  "selected": "Проверен источник"
 },
 {
  "id": "RA-R02",
  "score": 76,
  "selected": "Очередь"
 },
 {
  "id": "EIS-DINSKOY-KOL",
  "score": 75,
  "selected": "Очередь"
 },
 {
  "id": "KK-W03",
  "score": 72,
  "selected": "Очередь"
 },
 {
  "id": "EXT-MO-001",
  "score": 71,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-VG-002",
  "score": 70,
  "selected": "Очередь"
 },
 {
  "id": "EXT-VG-003",
  "score": 70,
  "selected": "Очередь"
 },
 {
  "id": "EXT-AS-001",
  "score": 69,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-IN-007",
  "score": 69,
  "selected": "Очередь"
 },
 {
  "id": "EXT-KC-001",
  "score": 69,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-RO-001",
  "score": 69,
  "selected": "Очередь"
 },
 {
  "id": "KK-R02",
  "score": 69,
  "selected": "Очередь"
 },
 {
  "id": "KK-R03",
  "score": 69,
  "selected": "Очередь"
 },
 {
  "id": "RA-I01",
  "score": 69,
  "selected": "Очередь"
 },
 {
  "id": "RA-R01",
  "score": 69,
  "selected": "Очередь"
 },
 {
  "id": "RA-W07",
  "score": 69,
  "selected": "Очередь"
 },
 {
  "id": "EIS-AD-DRUZHNY",
  "score": 68,
  "selected": "Очередь"
 },
 {
  "id": "EIS-AD-ENEM-NET",
  "score": 68,
  "selected": "Очередь"
 },
 {
  "id": "EIS-AD-GONCHARKA",
  "score": 68,
  "selected": "Очередь"
 },
 {
  "id": "EIS-AD-SADOVY",
  "score": 68,
  "selected": "Очередь"
 },
 {
  "id": "EIS-ESTOSADOK",
  "score": 68,
  "selected": "Очередь"
 },
 {
  "id": "KK-S04",
  "score": 68,
  "selected": "Проверен источник"
 },
 {
  "id": "EGRZ-23-2-1-2-065777-2026",
  "score": 67,
  "selected": "Ранее рассчитан"
 },
 {
  "id": "EXT-AS-002",
  "score": 65,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-DG-001",
  "score": 64,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-IN-002",
  "score": 64,
  "selected": "Очередь"
 },
 {
  "id": "EXT-MO-002",
  "score": 64,
  "selected": "Очередь"
 },
 {
  "id": "EXT-ST-005",
  "score": 64,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-RO-007",
  "score": 62,
  "selected": "Очередь"
 },
 {
  "id": "KK-R01",
  "score": 62,
  "selected": "Очередь"
 },
 {
  "id": "KK-R05",
  "score": 62,
  "selected": "Очередь"
 },
 {
  "id": "KK-S03",
  "score": 62,
  "selected": "Проверен источник"
 },
 {
  "id": "KK-S24",
  "score": 62,
  "selected": "Очередь"
 },
 {
  "id": "KK-T01",
  "score": 62,
  "selected": "Очередь"
 },
 {
  "id": "KK-T03",
  "score": 62,
  "selected": "Очередь"
 },
 {
  "id": "KK-T04",
  "score": 62,
  "selected": "Очередь"
 },
 {
  "id": "KRD-04",
  "score": 62,
  "selected": "Очередь"
 },
 {
  "id": "EXT-MS-002",
  "score": 61,
  "selected": "Очередь"
 },
 {
  "id": "KRD-01",
  "score": 60,
  "selected": "Очередь"
 },
 {
  "id": "RA-W08",
  "score": 60,
  "selected": "Очередь"
 },
 {
  "id": "EXT-ST-002",
  "score": 59,
  "selected": "Очередь"
 },
 {
  "id": "EXT-CH-004",
  "score": 57,
  "selected": "Очередь"
 },
 {
  "id": "EXT-DG-003",
  "score": 57,
  "selected": "Очередь"
 },
 {
  "id": "EXT-KC-002",
  "score": 57,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-KL-004",
  "score": 57,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-MO-005",
  "score": 57,
  "selected": "Очередь"
 },
 {
  "id": "EXT-ST-006",
  "score": 57,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-SV-003",
  "score": 57,
  "selected": "Проверен источник"
 },
 {
  "id": "RA-S06",
  "score": 57,
  "selected": "Очередь"
 },
 {
  "id": "EXT-CR-001",
  "score": 56,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-MO-004",
  "score": 56,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-SO-001",
  "score": 56,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-SO-002",
  "score": 56,
  "selected": "Очередь"
 },
 {
  "id": "KK-S02",
  "score": 55,
  "selected": "Очередь"
 },
 {
  "id": "KK-W18",
  "score": 55,
  "selected": "Очередь"
 },
 {
  "id": "EXT-DG-002",
  "score": 54,
  "selected": "Очередь"
 },
 {
  "id": "EXT-SO-003",
  "score": 54,
  "selected": "Очередь"
 },
 {
  "id": "EXT-VG-001",
  "score": 54,
  "selected": "Проверен источник"
 },
 {
  "id": "KK-P01",
  "score": 54,
  "selected": "Очередь"
 },
 {
  "id": "KK-R07",
  "score": 54,
  "selected": "Очередь"
 },
 {
  "id": "KK-S14",
  "score": 54,
  "selected": "Очередь"
 },
 {
  "id": "KK-S15",
  "score": 54,
  "selected": "Очередь"
 },
 {
  "id": "KK-W17",
  "score": 54,
  "selected": "Очередь"
 },
 {
  "id": "LOG-01",
  "score": 54,
  "selected": "Проверен источник"
 },
 {
  "id": "RA-S01",
  "score": 54,
  "selected": "Ранее рассчитан"
 },
 {
  "id": "KRD-05",
  "score": 53,
  "selected": "Очередь"
 },
 {
  "id": "EXT-CH-006",
  "score": 52,
  "selected": "Очередь"
 },
 {
  "id": "EXT-DG-005",
  "score": 52,
  "selected": "Очередь"
 },
 {
  "id": "EXT-RO-002",
  "score": 52,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-ST-003",
  "score": 52,
  "selected": "Очередь"
 },
 {
  "id": "KK-R04",
  "score": 50,
  "selected": "Очередь"
 },
 {
  "id": "KK-T02",
  "score": 50,
  "selected": "Очередь"
 },
 {
  "id": "EXT-CH-001",
  "score": 49,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-CH-005",
  "score": 49,
  "selected": "Очередь"
 },
 {
  "id": "EXT-CH-007",
  "score": 49,
  "selected": "Очередь"
 },
 {
  "id": "EXT-CR-003",
  "score": 49,
  "selected": "Очередь"
 },
 {
  "id": "EXT-CR-004",
  "score": 49,
  "selected": "Очередь"
 },
 {
  "id": "EXT-IN-003",
  "score": 49,
  "selected": "Очередь"
 },
 {
  "id": "EXT-KB-004",
  "score": 49,
  "selected": "Очередь"
 },
 {
  "id": "EXT-MO-003",
  "score": 49,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-MO-006",
  "score": 49,
  "selected": "Очередь"
 },
 {
  "id": "EXT-MS-001",
  "score": 49,
  "selected": "Ранее рассчитан"
 },
 {
  "id": "EXT-RO-003",
  "score": 49,
  "selected": "Очередь"
 },
 {
  "id": "EXT-RO-006",
  "score": 49,
  "selected": "Очередь"
 },
 {
  "id": "EXT-SV-001",
  "score": 49,
  "selected": "Проверен источник"
 },
 {
  "id": "ADY-03",
  "score": 47,
  "selected": "Проверен источник"
 },
 {
  "id": "EGRZ-23-2-1-3-067864-2026",
  "score": 47,
  "selected": "Ранее рассчитан"
 },
 {
  "id": "RA-S04",
  "score": 47,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-IN-001",
  "score": 44,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-KB-003",
  "score": 44,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-MS-004",
  "score": 44,
  "selected": "Проверен источник"
 },
 {
  "id": "EXT-SV-002",
  "score": 43,
  "selected": "Ранее рассчитан"
 },
 {
  "id": "EGRZ-07-1-1-2-060414-2026",
  "score": 42,
  "selected": "Очередь"
 },
 {
  "id": "EGRZ-09-1-1-2-060399-2026",
  "score": 42,
  "selected": "Очередь"
 },
 {
  "id": "EGRZ-30-2-1-2-056674-2026",
  "score": 42,
  "selected": "Очередь"
 },
 {
  "id": "EXT-KL-005",
  "score": 42,
  "selected": "Очередь"
 },
 {
  "id": "EXT-KL-001",
  "score": 39,
  "selected": "Очередь"
 }
];
const DP_RESEARCH={
 "EXT-ST-005": {
  "date": "2026-12-21",
  "kind": "Числовые входы",
  "fact": "Школа на 1825 мест, площадь >40 200 м², фундамент и стены цоколя; ввод в 2028. Остаток бетона и график монолита не раскрыты.",
  "source": "https://www.kommersant.ru/doc/9205110",
  "action": "Запросить приложение 5 (ВОР), приложение 2 (график) к закупке №0121200004726000381.",
  "documents": "https://tendery-stavropolskiy-kray.tenderer.ru/tenders/12/tender92969171.html"
 },
 "EXT-VG-001": {
  "date": "2026-12-09",
  "kind": "Числовые входы",
  "fact": "Радионуклидное отделение: на 09.12 уложено 1700 м³, начаты стены; >30 человек, сдача до конца 2028. Площадь здания 6400 м² по сообщению администрации от 19.05.",
  "source": "https://volganet.net/2026/81231/",
  "action": "Уточнить проектный бетон по типу конструкций, остаток после 09.12, график и текущий парк.",
  "documents": "https://www.volgadmin.ru/d/branches/smi/news/i29907"
 },
 "EXT-MO-001": {
  "date": "2026-12-01",
  "kind": "Числовые входы",
  "fact": "14 рабочих, готовность 8%, фундаментные плиты нескольких сооружений. 5000 м³/сут — производительность очистных, НЕ бетон.",
  "source": "https://msk.mosreg.ru/sobytiya/novosti-ministerstva/v-poselke-obukhovo-bogorodskogo-okruga-prodolzhaetsya-stroitelstvo-novykh-ochistnykh-sooruzhenii",
  "action": "Запросить число бригад, КЖ ёмкостей, календарный план и действующую аренду."
 },
 "EXT-MO-003": {
  "date": "2026-12-15",
  "kind": "Числовые входы",
  "fact": "Более 1000 рабочих и ИТР; основные работы внутри зданий. 10.12 сообщалось >1350 рабочих и 45 ИТР, площадь 164 тыс. м². Монолит как новый спрос не доказан.",
  "source": "https://msk.mosreg.ru/sobytiya/novosti-ministerstva/zaglyanem-vnutr-stroiki-otdelka-planirovka-i-osnashenie-budushei-bolnicy-v-balashikhe",
  "action": "Не предлагать опалубку без отдельного фронта; уточнить временные помещения и фактическую смену.",
  "documents": "https://www.interfax-russia.ru/center/novosti-podmoskovya/chistovuyu-otdelku-pomeshcheniy-mnogoprofilnoy-bolnicy-v-balashihe-nachnut-v-yanvare"
 },
 "KK-S03": {
  "date": "2026-12-04",
  "kind": "Числовые входы",
  "fact": "Школа на Пионерской на 1550 мест: 60% готовности, около 100 человек, отделка, кирпичная кладка и сети, окончание до конца 2027.",
  "source": "https://tvgram.ru/kub_news_ru/115645",
  "action": "Бытовки/лесá: уточнить фактическую занятость; новый монолит не считать.",
  "documents": "https://admgel.ru/about/info/news/87680/"
 },
 "EXT-AS-002": {
  "date": "2026-10-19",
  "kind": "Числовые входы",
  "fact": "Шестиэтажный корпус 6172 м² по контракту от 31.03.2026; сентябрь — начало стройки, открытие в 2029. Декабрьский статус монолита неизвестен.",
  "source": "https://www.kommersant.ru/doc/8955426",
  "action": "Проверить график и вид каркаса у ООО «Строймаркет».",
  "documents": "https://astrakhan-news.ru/society/2026/10/19/22055.html"
 },
 "EXT-AS-001": {
  "date": "2026-10-09",
  "kind": "Числовые входы",
  "fact": "Поликлиника 5000 м², три этажа, испытания свай и подготовка, завершение к середине 2028.",
  "source": "https://astralist.info/archives/85028",
  "action": "Проверить актуальную стадию, тип каркаса, дату бетонной фазы."
 },
 "EXT-SO-001": {
  "date": "2026-08-11",
  "kind": "Уточнить стадию",
  "fact": "Школа >8700 м²; август — монолит первого этажа, окончание в 2028. Свежего этапа не установлено.",
  "source": "https://minstroy.alania.gov.ru/news/4057",
  "action": "Найти свежий отчёт о конструкциях; не считать август остатком на декабрь."
 },
 "EXT-ST-006": {
  "date": "2026-11-09",
  "kind": "Уточнить стадию",
  "fact": "Школа 1550 мест, 35% готовности; монтаж перекрытий одновременно с оконными блоками, сдача в 2027.",
  "source": "https://vesti26.ru/news/229578",
  "action": "Уточнить остаток перекрытий, какие блоки ещё монолитятся; запросить ВОР."
 },
 "EXT-KL-004": {
  "date": "2026-10-19",
  "kind": "Документы найдены",
  "fact": "На 19.10 бетон балок, перекрытия подвала, стен и колонн; закупка №0105500000225001198, контроль по распоряжению №2785-р. Вложения ВОР не получены.",
  "source": "https://kalmtv.ru/news/6289-stroitelstvo-novoj-shkoly-po-ul-shapshukovoj-na-kontrole",
  "action": "Найти ПСД и календарь, подтвердить декабрьский остаток.",
  "documents": "https://zakupki.kontur.ru/0105500000225001198"
 },
 "EXT-SV-003": {
  "date": "2026-10-20",
  "kind": "Числовой масштаб",
  "fact": "Проектировщик указывает 33 006 м² общей площади, 9181 м² застройки, строительный объём 146 845 м³ (НЕ бетон). Этап монолита не установлен.",
  "source": "https://giprozdraw.ru/projects/mnogoprofilnyj-ldk-onkologicheskogo-dispansera",
  "action": "Запросить график монолита и КЖ, не конвертировать общий строительный объём в бетон.",
  "documents": "https://sevdz.ru/medklaster-onko/"
 },
 "EXT-CH-001": {
  "date": "2026-02-25",
  "kind": "Уточнить стадию",
  "fact": "Медкомплекс >37 тыс. м², 6 корпусов; часть планировалась к сдаче в 2026, весь комплекс к 2030.",
  "source": "https://naurskaya-pravda.ru/?action=view&id=6199&module=articles",
  "action": "Разделить корпуса, получить остаток и даты каждого фронта."
 },
 "EXT-KC-002": {
  "date": "2026-10-28",
  "kind": "Уточнить стадию",
  "fact": "Банк подтверждает четыре строящихся гостиничных корпуса, первые открытия в 2028; поэтапное финансирование.",
  "source": "https://domrfbank.ru/press/regions/v-arkhyze-prodolzhaetsya-stroitelstvo-kurorta-lunnaya-polyana-2-pri-uchastii-dom-rf-banka/",
  "action": "Запросить график четырёх корпусов и последующих очередей; площадь всего курорта не использовать."
 },
 "EXT-KC-001": {
  "date": "2026-11-30",
  "kind": "Документы найдены",
  "fact": "Строительный городок начали обустраивать. Закупка техзаказчика опубликована; сроки общих работ не равны сроку бетонной фазы.",
  "source": "https://rostender.info/news/2026113001",
  "action": "Уточнить гражданские здания, штат и план временного городка; не принимать сроки техзаказчика за монолит.",
  "documents": "https://www.interfax-russia.ru/tourism/news/aeroport-arhyz-v-karachaevo-cherkesii-nachnet-prinimat-samolety-v-2030-godu"
 },
 "KK-S04": {
  "date": "2026-12-11",
  "kind": "Ранний сигнал",
  "fact": "Контракт включает проектирование и строительство, открытие ориентировочно осень 2030.",
  "source": "https://www.kommersant.ru/doc/9182749",
  "action": "Проверить срок выдачи рабочей документации и мобилизации, не считать автоматический январский спрос."
 },
 "LOG-01": {
  "date": "2026-12-30",
  "kind": "Числовой масштаб",
  "fact": "Застройщик указывает 68 976 м², 25% готовности, ввод в 2027; дата замера готовности не указана.",
  "source": "https://incity-logistik.ru/projects/krasnodar-adygea/chetvertaya-liniya",
  "action": "Проверить тип конструкций складов, штат, текущую готовность; не применять жилой коэффициент бетона."
 },
 "EXT-CR-001": {
  "date": "2026-04-28",
  "kind": "Уточнить стадию",
  "fact": "Девелопер сообщал о начале монолитных работ в апреле, ввод в 2029; актуальный остаток не опубликован.",
  "source": "https://companies.rbc.ru/news/R9YJOzNi3i/cosmos-crimea-atlantis-therms-and-resort-pereshel-k-monolitnyim-rabotam/",
  "action": "Уточнить текущие корпуса и подрядчика монолита."
 },
 "EXT-SV-001": {
  "date": "2026-12-01",
  "kind": "Уточнить стадию",
  "fact": "Фото по корпусам от 01.12; карточка указывает 9 корпусов и сдачу II–III кв. 2028. Масштаб всей концепции не равен кварталу 16.",
  "source": "https://zhk-semischaste-sevastopol-i.cian.ru/hod-stroitelstva/",
  "action": "Сверить корпуса квартала 16, конструктив и график;",
  "documents": "https://ruinformer.com/page/u-sevastopolskih-novostroek-tri-kalendarya"
 },
 "RA-S04": {
  "date": "2026-04-14",
  "kind": "Уточнить стадию",
  "fact": "Детсад на 280 мест в Новой Адыгее, 2765 м², три этажа. Требуется сверить текущий этап и адрес.",
  "source": "https://adigeatoday.ru/news/66805.html",
  "action": "Проверить совпадение адреса и конструктив, этап на декабрь."
 },
 "EXT-DG-001": {
  "date": "2026-12-28",
  "kind": "Уточнить стадию",
  "fact": "Заявлен запуск очистных в 2028, мощность 12 тыс. м³/сут является производительностью; в старой закупке был срок 2026.",
  "source": "https://dag.aif.ru/society/kanalizacionnye-sooruzheniya-dlya-30-tys-zhiteley-stroyat-v-dagestanskih-ognyah",
  "action": "Проверить перенос сроков; запросить объём резервуаров и остаток работ."
 },
 "KK-W01": {
  "date": "2026-11-20",
  "kind": "Документы найдены",
  "fact": "Контракт 30.10, ГК ЕКС; подготовка передачи ПСД и площадки, СМР до декабря 2029.",
  "source": "https://www.kommersant.ru/doc/9114453",
  "action": "Запросить график 29 этапов и ПСД у ГК ЕКС; ранний сигнал, не подтверждённая отгрузка."
 },
 "KK-W02": {
  "date": "2026-12-22",
  "kind": "Документы найдены",
  "fact": "ГК ЕКС; контракт 17.12, 36 позиций работ, завершение 28.08.2029, финансирование по годам.",
  "source": "https://www.kommersant.ru/doc/9205973",
  "action": "Получить график первых сооружений и ВОР; уточнить единую закупку с Алексино."
 },
 "EXT-MO-004": {
  "date": "2026-03-27",
  "kind": "Документы найдены",
  "fact": "Программа указывает период работ, включая ПИР, до 08.12.2027. Ранний источник описывает индустриальное модульное строительство постоянного здания.",
  "source": "https://base.garant.ru/413972240/",
  "action": "Разделить постоянное модульное здание и временные бытовки; проверить фактическую стадию.",
  "documents": "https://mosregtoday.ru/news/soc/podrjadchika-dlja-stroitelstva-podstantsii-skoroj-pomoschi-opredelili-v-leninskom-okruge/"
 },
 "EXT-RO-002": {
  "date": "2026-11-12",
  "kind": "Документы найдены",
  "fact": "Первая очередь 65 тыс. м² помещений, заключение от 23.10.2026 №61-2-1-3-052884-2026; физическая стройка не доказана.",
  "source": "https://unm-c.ru/o-kompanii/novosti/novorossiya-orehovoe-logisticheskiy-kompleks-ekspertiza/",
  "action": "Проверить разрешение, генподрядчика и конструктив, связать запись ЕГРЗ без двойного подсчёта."
 },
 "ADY-03": {
  "date": "2026-12-07",
  "kind": "Числовой масштаб",
  "fact": "14,1 тыс. м² двух домов, 195 квартир; запись Radar относится к дому 66080, нельзя переносить общую площадь двух домов на один.",
  "source": "https://www.kommersant.ru/doc/9164786",
  "action": "Получить декларацию именно 66080 и площадь его конструктивов."
 },
 "EXT-IN-001": {
  "date": "2026-11-11",
  "kind": "Ранний сигнал",
  "fact": "Власти ожидают старт больницы в 2027; прежний план называл 2026. Площадь и строительный контракт не установлены.",
  "source": "https://www.interfax-russia.ru/south-and-north-caucasus/news/vlasti-ingushetii-rasschityvayut-chto-stroitelstvo-mnogoprofilnoy-bolnicy-v-respublike-nachnetsya-v-2027-godu",
  "action": "Отслеживать финансирование, ЕГРЗ, конкурс и площадку."
 },
 "EXT-KB-003": {
  "date": "2025-02-13",
  "kind": "Уточнить стадию",
  "fact": "Исторический материал: стены технологического здания, 10 тыс. м³/сут производительность, план завершения декабрь 2027.",
  "source": "https://www.elgkbr.ru/node/26862",
  "action": "Найти график и актуальный фронт на конец 2026; не переносить старую стадию."
 },
 "EXT-MS-004": {
  "date": "2026-11-22",
  "kind": "Уточнить стадию",
  "fact": "Пять блоков, >160 тыс. м². В июне планировали основные надземные бетонные работы до конца 2026, кровлю и фасад в 2027.",
  "source": "https://msk1.ru/text/gorod/2026/11/22/76759483/",
  "action": "Уточнить фактическое исполнение графика и дополнительные заливки; не считать всю площадь новой опалубкой."
 }
};
