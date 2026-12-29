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

- Regional gaps in the public-procurement pilot: Kalmykia, Kabardino-Balkaria and Karachay-Cherkessia. Their construction cards remain in the forecast; a missing procurement notice is not evidence of zero demand. Before outreach, verify every deadline and specification on its source platform.

## Forecast v1.2 · quantitative park sizing (29.12.2026)
- `#quantity`: five source-backed initial sizing profiles, three explicit commercial scenarios (not probabilistic confidence intervals), separate project and locally editable phase inputs. All other eligible cards are accessible through the missing-input qualification queue. No synthetic quantities in the original stage forecast.
- Formwork: concrete volume (or conditional area × concrete intensity), remaining fraction, structural volume split, phase duration, peak casting flow, vertical contact factor, slab thickness, individual occupation cycles, known maximum concurrent bay floor and reserve. Daily flow × time gives the simultaneous working stock; cumulative contact area is not rental quantity. Slab deck and shoring equivalent area stay separate; no designed shoring, stripping times, component counts or tonnes absent actual weight input.
- Cabins: observed or peak workforce, alternatively conditional labour-hours / available calendar working-hours × peak factor. Distinguishes welfare, office, sanitary, storage/service and explicitly input off-site living. Ratios are commercial assumptions, not regulatory occupancy. Existing usable compatible stock is optional; net additional demand remains unknown without it.
- Public inputs: Sochi 19k+ m², 50 workers, planned monolith completion June 2027; Aragatov concrete tender B2B 4615106 explicitly lists 5,508 m³, of which 4,681 m³ B25 is only a conditional input, not confirmed remaining volume; no extrapolation of sport-block tender to whole school. Maykop hospital, DEMIDOV’26, Vidny use scoped area, unknown schedules excluded from calendar. Open Istra school and TOP TOWER benchmarks show project-specific concrete intensity; not calibrated or imported as orders.
- Monthly calendar uses maximum of concurrent modeled project parks, assuming constant envelope during each dated phase; excludes missing dates, stale evidence, closed projects and conflicting known aliases. Only one public profile currently has a dated hypothetical formwork phase. No aggregate market volume, confirmed procurement or phase occupancy claims. Local inputs are saved with existing browser JSON backup, never published; no shared CRM.
- Tests: `node smoke-forecast.cjs` validates turnover, lower bound per simultaneous bay, structural shares, unknown vs zero, alias/closure handling and non-overlapping monthly peaks.
