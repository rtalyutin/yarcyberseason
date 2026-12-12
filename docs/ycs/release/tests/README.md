# Выполненные команды

Самопроверка в отдельных чистых рабочих деревьях. Время в UTC. Подробные записи содержат полные SHA, ветку, ОС, версии Node и npm, хеш lock-файла, начало и конец каждого запуска, код выхода и SHA-256 исходного вывода. Наборы пересекаются. Складывать число тестов из разных строк нельзя.

Для воспроизведения команд всем трём каталогам npm нужны зависимости из lock-файлов. В серверной среде использовали отдельные временные базы для общего набора и для проверки восстановления. Значения переменных окружения не входят в отчёт.

## WEB

Ветка `work`, ревизия `c7b5e1a20979eada8630c3746f97069618c426e1`. [Машинный протокол](web/runs.json).

| № | Команда из корня WEB | Успех / всего | Пропуски | Выход | Время, с |
|---|---|---|---|---|---|
| [1](web/01.txt) | `npm run build` | выполнено | — | 0 | 13.321 |
| [2](web/02.txt) | `npm run data:check` | выполнено | — | 0 | 0.542 |
| [3](web/03.txt) | `npm run test:data` | 7 / 7 | 0 | 0 | 0.55 |
| [4](web/04.txt) | `npm run test:data-version` | 1 / 1 | 0 | 0 | 0.232 |
| [5](web/05.txt) | `npm run test:content` | 30 / 30 | 0 | 0 | 0.343 |
| [6](web/06.txt) | `npm run test:tournament` | 22 / 22 | 0 | 0 | 1.915 |
| [7](web/07.txt) | `node --test tests/mir-tankov-tournament.test.mjs` | 4 / 4 | 0 | 0 | 2.601 |
| [8](web/08.txt) | `node --test tests/match-media.test.mjs tests/lce-tournament.test.mjs` | 33 / 33 | 0 | 0 | 0.711 |
| [9](web/09.txt) | `npm run test:matchday` | 8 / 8 | 0 | 0 | 0.317 |
| [10](web/10.txt) | `npm run test:community` | 29 / 29 | 0 | 0 | 4.682 |
| [11](web/11.txt) | `npm run test:player-profile` | 87 / 87 | 0 | 0 | 8.161 |
| [12](web/12.txt) | `npm run test:webmcp` | 11 / 11 | 0 | 0 | 0.346 |
| [13](web/13.txt) | `npm run test:telegram` | 103 / 103 | 0 | 0 | 1.422 |
| [14](web/14.txt) | `npm run test:minesweeper` | 7 / 7 | 0 | 0 | 0.276 |
| [15](web/15.txt) | `npm run test:sites` | 6 / 6 | 0 | 0 | 0.491 |
| [16](web/16.txt) | `npm run ycs:contract` | выполнено | — | 0 | 1.764 |
| [17](web/17.txt) | `node scripts/ycs-proof.mjs` | выполнено | — | 0 | 0.047 |
| [18](web/18.txt) | `npm run test:ycs` | 38 / 38 | 0 | 0 | 2.84 |
| [19](web/19.txt) | `node --test --test-concurrency=1 tests/*.test.mjs` | 644 / 644 | 0 | 0 | 56.623 |

## API

Ветка `work`, ревизия `1a52c528103373ed6bb6dbc5612a2232bf5882b7`. [Машинный протокол](api/runs.json).

| № | Команда из корня API | Успех / всего | Пропуски | Выход | Время, с |
|---|---|---|---|---|---|
| [1](api/01.txt) | `npm run check` | выполнено | — | 0 | 1.823 |
| [2](api/02.txt) | `npm run build` | выполнено | — | 0 | 6.432 |
| [3](api/03.txt) | `npm test` | 421 / 421 | 0 | 0 | 107.904 |
| [4](api/04.txt) | `node --test test/ycs-captain.test.ts test/ycs-lce-runtime.test.ts` | 11 / 11 | 0 | 0 | 0.404 |
| [5](api/05.txt) | `npm run ycs:contract` | выполнено | — | 0 | 0.549 |
| [6](api/06.txt) | `node scripts/ycs-proof.mjs` | выполнено | — | 0 | 0.054 |
| [7](api/07.txt) | `node scripts/ycs-baseline.mjs ../yarcyberseason` | выполнено | — | 0 | 1.139 |
| [8](api/08.txt) | `npm run test:ycs:restore` | выполнено | — | 0 | 4.006 |
| [9](api/09.txt) | `npm run check:workspace` | выполнено | — | 0 | 4.783 |
| [10](api/10.txt) | `npm run test:workspace` | 128 / 128 | 0 | 0 | 74.623 |
| [11](api/11.txt) | `npm test --workspace=shared-workspace-ui` | 30 / 30 | 0 | 0 | 1.124 |

## Чтение протокола

Номер команды открывает её точный вывод. В тестах WEB остались предупреждения об устаревшем react-test-renderer. Строки TELEGRAM_COLLECTOR_STOPPED и TELEGRAM_COLLECTOR_RECOVERY_FAILED в тестах API относятся к имитации потери блокировки на тестовом хранилище. Сторонние сервисы не перезапускались. Сборка API включала пять проверок поставляемых ресурсов. Отдельная команда 4 подтверждает исполнение тестов captain и ЛЦЭ.

Для проверки PostgreSQL использованы сервер 16.16, pg_dump и psql 17.12. Переменная `OUTREACH_TEST_DATABASE_URL` указывала на отдельную чистую локальную БД с суффиксом `_test`. Переменная `YCS_TEST_DATABASE_URL` указывала на другую локальную тестовую БД. Разрешения на создание и удаление временных баз и ролей выдавались только в тестовом кластере. Команда `npm run test:ycs:restore` требует предварительной сборки API.

Сценарии двух репозиториев и браузера приведены в [протоколе Q01–Q15](../checks.md).
