# DAIYA GROUP — Радар строек

Рабочий радар строительной активности для коммерческой службы DAIYA GROUP. Срез 29.12.2026: 2224 карточок по 17 территориям, включая ЮФО, СКФО, Крым и Севастополь, Москву и Московскую область. Из официальной открытой CSV-выгрузки ЕГРЗ за 01.10–29.12.2026 получено 2628 положительных заключений по виду работ «Строительство», 322 уже в базе, 446 исключены, 1860 новых заключений вошли в 1744 новых карточек. Сохранены все 480 предыдущих карточек. Сводка в `egrz-q4-audit.json`. Совпадения по номеру и консервативное объединение по адресу/названию; возможны нераспознанные дубли между источниками. Экспертиза не подтверждает разрешение, начало работ или закупку. Исходные CSV и персональные идентификаторы физических лиц не публикуются. Координаты — только ориентиры населённых пунктов или отсутствуют. ЕИС, ЕИСЖС и разрешения остаются неполными.

- Реестр, карта, фильтры по территории, типу, стадии и приоритету, потенциальному оборудованию. Региональные группы раскрываются на обзоре.
- Карточки с прямыми ссылками на источники и отметками проверки доступности.
- Приоритет — гипотеза для квалификации, а не подтверждённая потребность.
- Данные из открытых источников; выборка неполная. Геометки могут быть приблизительными.
- Статусы, задачи, контакты и заметки хранятся локально в браузере (localStorage, только изменения относительно публичной базы); между сотрудниками не синхронизируются. Для переноса используйте экспорт/импорт JSON.

## Публикация

Статическое веб-приложение без серверной части и без сборки: `index.html` и сопутствующие файлы находятся в корне репозитория. В GitHub Pages выберите Deploy from a branch, ветку main и папку / (root). После публикации приложение доступно в обычном браузере.

Не публикуйте в репозитории резервные копии с внутренней информацией, личными контактами и заметками сотрудников.

## Forecast v1 · 29.12.2026
- `#forecast`: reproducible scenario windows for formwork, cabins and scaffolding based on dated stage evidence; freshness thresholds, uncertain/closed cases, filtered calendar, ranked qualification queue, CSV.
- `#companies`: company INN aggregation, documented roles, project links and coverage. No credit score.
- Project detail: append-only browser-local qualification events for stage, requested/confirmed equipment, schedule, quantity, rent/purchase mode and no-need/closed status. Compact local storage and JSON backups retain events; no user notes published.
- Earliest-start horizon is a product/project pair count, not a unit forecast. The window offsets are uncalibrated assumptions; no extrapolation of quantities or revenue. Local request quantities are shown separately.
- Prior model window saved for first locally qualified result; comparison with confirmed requested period is not measured delivery performance. Future calibration needs historical realized orders, project stage transitions and fresh signal collections.
- Run `node smoke-forecast.cjs` to validate forecasts, closure, date logic, routes and local persistence.

## Forecast v1.1 · Public demand evidence (29.12.2026)
- `#signals` separates direct procurement notices from modelled demand. Initial public pilot: 25 procedures / 24 cases of formwork, modular cabins and scaffolding across 14 of 17 covered regions (including historic signals). Cross-region tenders retain a single case ID and an unallocated joint price. Includes archived, expired, ambiguous and cancelled items; no unsupported supplier award or contract conclusion. Source URLs and check date are stored; same-day deadlines are explicitly labelled rather than assumed active.
- Case ID groups the two explicitly repeated Aragatov school sports-block formwork rental tenders. Their current public evidence supersedes the unsupported stage window for the linked product, but the archived tenders remain a qualification task and are not an open order. Unlinked notices do not create fictional construction cards.
- Public milestone layer distinguishes physical works, financing announcements at wider project scope, and architecture approval. Only exact, dated physical evidence can change a scenario stage. Verified duplicate Sochi school cards are retained in the registry and one is excluded from the forecast unless both have local work, which is not overwritten.
- Public quantities are extracted only from disclosed positions (e.g. 12 cabin modules, 1,760 m² in two historical scaffolding positions); these are neither confirmed volumes nor forecast quantities. No totals across repeated or incomplete notices.
- Permission and housing registry bulk exports not acquired in this pilot. Source directory points to authoritative registries; no daily data collection or automatic procurement bids configured.

## Forecast v1.2 · quantitative park sizing (29.12.2026)
- `#quantity`: five source-backed initial sizing profiles, three explicit commercial scenarios (not probabilistic confidence intervals), separate project and locally editable phase inputs. All other eligible cards are accessible through the missing-input qualification queue. No synthetic quantities in the original stage forecast.
- Formwork: concrete volume (or conditional area × concrete intensity), remaining fraction, structural volume split, phase duration, peak casting flow, vertical contact factor, slab thickness, individual occupation cycles, known maximum concurrent bay floor and reserve. Daily flow × time gives the simultaneous working stock; cumulative contact area is not rental quantity. Slab deck and shoring equivalent area stay separate; no designed shoring, stripping times, component counts or tonnes absent actual weight input.
- Cabins: observed or peak workforce, alternatively conditional labour-hours / available calendar working-hours × peak factor. Distinguishes welfare, office, sanitary, storage/service and explicitly input off-site living. Ratios are commercial assumptions, not regulatory occupancy. Existing usable compatible stock is optional; net additional demand remains unknown without it.
- Public inputs: Sochi 19k+ m², 50 workers, planned monolith completion June 2027; Aragatov concrete tender B2B 4615106 explicitly lists 5,508 m³, of which 4,681 m³ B25 is only a conditional input, not confirmed remaining volume; no extrapolation of sport-block tender to whole school. Maykop hospital, DEMIDOV’26, Vidny use scoped area, unknown schedules excluded from calendar. Open Istra school and TOP TOWER benchmarks show project-specific concrete intensity; not calibrated or imported as orders.
- Monthly calendar uses maximum of concurrent modeled project parks, assuming constant envelope during each dated phase; excludes missing dates, stale evidence, closed projects and conflicting known aliases. Only one public profile currently has a dated hypothetical formwork phase. No aggregate market volume, confirmed procurement or phase occupancy claims. Local inputs are saved with existing browser JSON backup, never published; no shared CRM.
- Tests: `node smoke-forecast.cjs` validates turnover, lower bound per simultaneous bay, structural shares, unknown vs zero, alias/closure handling and non-overlapping monthly peaks.

## Forecast v1.3 · TOP-100 pilot (30.12.2026)
- `#pilot`: fixed intelligence cohort of 100 distinct existing IDs across all 17 regions (minimum three per region); 28 source reviews in this cycle plus five earlier profiles. Selection score is a heuristic using stage, dated source freshness, priority, known contractor/scale and southern focus, not a probability. Known aliases are not duplicated; unknown cross-registry duplicates remain possible. Source review is not customer qualification or full project-document extraction.
- Seven new quantity profiles. The Volgograd radioisotope department uses an absolute 1,700 m³ placed concrete deduction from a conditional total (not a percent construction progress or a fact about the remaining volume). Absolute deduction and fractional remainder cannot be combined. Cabin model allows a scenario share of workers using temporary facilities: occupancy within a finished building is not new cabin demand.
- Forecast 2027: six modeled projects from the pilot have either the earlier dated phase or an explicitly hypothetical calendar overlay on a recent source. New hypothetical dates appear only in the pilot, not the primary quantity calendar. Monthly maximum simultaneous stock, by separate equipment type; no net demand or revenue forecast unless actual stock and sales data are known. Not a market estimate; missing projects are not zero.
- Stavropol school procurement №0121200004726000381 lists the quantities workbook and schedule; source listing available, EIS attachment access failed, no assertion that files were read. Elista procurement №0105500000225001198 identified; underlying volumes remain unverified. Next step: obtain actual schedules and concrete quantities, then compare predictions with historical DAIYA contracts. No automatic scraping or outreach was configured.
- Tests: `node smoke-forecast.cjs`, `node smoke-egrz.cjs`: new data models, source separation, cohort, calendar, route, independent absolute deduction and module share.

## Дополнительное направление · антидроновая защита (30.12.2026)
- Отдельная продуктовая категория в каталоге, фильтрах, карте спроса, событиях менеджера и закупках. Концепция для гражданского применения: пассивные сетчатые защитные конструкции на металлическом каркасе, в том числе возможное использование хомутовых лесов при подтверждённой проектом пригодности.
- Учёт только явных запросов/документированных закупок; не выводить спрос, сроки или количество из типа, стадии, адреса или площади строящегося объекта. Для этого направления завершение строительства не исключает отдельный запрос после ввода. Закрытие потребности подтверждается отдельно.
- Единица коммерческого учёта — м² по спецификации заказчика. Параметры монтажа, эффективность и безопасность конструкции подтверждаются профильным проектированием и испытаниями; расчёт опалубки и бытовок к этому продукту не применим. Не публикуются адреса, планы размещения, сведения о состоянии защиты или реальные заявки на защиту конкретных объектов. Стартовая база содержит отдельно маркированные корпоративные исторические сигналы и гипотезы; не считать их действующими заказами.

## Контрагенты вне реестра строек · независимые сигналы
- #companies loads the published company-level evidence from counterparty-data.js, and imports/exports additional browser-local company evidence in format `daiya-counterparty-signals-v1` and array `counterpartySignals`. Merge by ИНН + product + source ID, union with existing construction-linked companies by INN; repeat imports are idempotent and do not fabricate projects.
- Evidence: explicit historic procurement, market inquiry, adjacent procurement with unconfirmed purpose, or commercial hypothesis. Separate product and evidence filters. Corporate region is not the deployment location; no inferred quantities, open tender claims or forecast conversion. Published general corporate evidence is available without import; local additions remain browser-local unless explicitly published. Export includes both layers. The shared record wins when the checked dates coincide.

## Коммерческий фокус
- Overview and forecast have direct product/horizon links (0–30, 31–90, 91–180, nearest dated windows, separate qualification). The dated queue sorts by earliest effective start, with evidence rank as a tie-breaker; no expired/unknown dates in a dated queue. Card counts distinguish confirmed timing from hypotheses; no automatic conversion of procurement deadline to equipment delivery.
- A “В работу” button opens the existing local task assignment form. Time windows recalculate when opened and on calendar day change while the page is open or returning to it. A recalculation is not fresh external evidence; refresh source facts separately.

- Overview, projected demand, public procurement and object filters now display a separate count/link for company-level market signals. Historical evidence and hypotheses are not included in dated need windows or project counts.

- The equipment shortcut for company-level protection signals links directly to the filtered company list and shows the signal count, not the number of construction cards. Legacy object filters show the market records and omit an empty construction table. Shared evidence is validated per record against the published snapshot date, independently of a lagging client clock.

## Рабочий интерфейс
- Сегодня: четыре продукта, ближайшие окна и быстрый переход к рынку; Спрос по умолчанию открывается в 0–30 дней. Справочные срезы и расчётные таблицы перенесены в «Как это работает». Фильтры и доказательства раскрываются по запросу. Кнопка «В работу» ставит строительную карточку на квалификацию с сегодняшней датой контакта, а корпоративную запись — в локальную очередь компаний. Связанные сведения и исходные карточки сохранены.
