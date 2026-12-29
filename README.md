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
