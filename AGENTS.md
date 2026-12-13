# ЯрКиберСезон · работа над изменениями

Репозиторий сайта — `yarcyberseason`. Связанный API ЯКС находится в `rtalyutin/Tg-mcp`.
Исторические разрешения в записях ниже относятся только к описанным выпускам.
Новая задача не разрешает публикацию, слияние, включение флагов, изменение
данных, платные запросы или отправку сообщений без решения владельца.

1. Зафиксируй исходный сценарий, критерий готовности и границы. Свяжи Issue,
   затронутые задачи [ТЗ 1.1](docs/ycs/release/tasks.md) и PR. Для новой функции
   используй отдельные критерии. Не приписывай ей чужой номер.
2. Проверь потребителей API, сборку, прямые ссылки и обратную совместимость.
   Разделяй логику предметной области, транспорт и отображение. Сохраняй стиль,
   небольшие модули, тесты регрессии и документацию, достаточную для передачи.
3. Проверь именно изменённое поведение. Полный порядок, изолированный стенд,
   чтение отчёта и откат описаны в [руководстве](docs/ycs/codex.md).
   Укажи отдельно выполненные проверки, их границы и оставшиеся риски.

## Code Review Rules

### Достоверность соревнований

- Считай блокирующим расхождение счёта, статуса, допуска или регистрации
  между карточкой, календарём и прямой ссылкой. Отсутствие результата, состава
  или MVP не заменяй нулём или прогнозом. Проверь архив, часовой пояс и три темы.

### Границы доступа и совместимость

- Останови передачу закрытых данных участника, чата или организатора в HTML,
  публичные ответы, клиентскую сборку и журналы. При изменении контракта
  проверь старый клиент, повтор операции, права и сохранность данных при откате.
- Отмечай ложный успех, если вместо текущей пары проверили архивную квитанцию,
  пропустили обязательный этап или приняли тестовые данные за рабочие.
  Для замечания укажи место, воспроизводимый сценарий и последствие.

# Школа кастеров — 12 декабря 2026

Отдельная страница основного сайта — `/caster-school`. По решению
организатора пока указываем только связь с ним через публичные контакты
ЯКС, без дат и цен. Пробная запись голоса остаётся у посетителя.

# Full UI atlas implementation — October 27

- User accepted the revised entire three-theme atlas and rebuilt Matchday, then
  requested implementation on the existing website. Source/contract:
  `docs/design/atlas-v3/ACTIVE_CONTRACT.md`. This later visual choice supersedes
  older fixed-theme/art/layout constraints within the agreed main-site pages.
- Shared structure across themes; CS2 metal/technical, Dota stone/bronze/serif,
  corporate white/cobalt/editorial, with distinct reduced-motion-aware reactions.
- Keep actual sporting/business data and API contracts. Mock figures and extra
  mock form fields are not new requirements. League identity/privacy remain.
- Preserve direct tournament catalogue and all match features across themes.
  Matchday is a chronological day program; arrows focus dates, Enter/Space selects.
- Keep all existing Easter eggs and original CS2 source scene/anchor. /tg and
  backend are excluded. Publish only to existing main/Timeweb host, and verify
  actual serving assets/content. No replacement Sites deployment.

# Universal navigation and theme parity — October 27

- Roman requested all page types inventoried/audited and shared UX across all
  main-site themes, with a direct route to a tournament instead of going via
  a match. Local implementation and evidence: `docs/design/universal-ux/`.
- `/tournaments` is the catalogue; `/results` uses its archived filter. Header,
  breadcrumbs and recovery actions use the catalogue. Matchday and regulation
  links preserve the current tournament; match pages expose their parent.
- Theme selection must never remove maps, statistics, MVP, clips or tournament
  sections. Match renderer follows discipline; presentation follows theme.
  Matches default to every phase, with explicit URL filters preserved.
- Keep accepted art and fixed About/League/MiniApp/organizer identities. Technical
  WebMCP and forMari remain standalone; this is an existing implementation,
  not an explicit user prohibition on future theme support.
- Static prerender awaits lazy content and inlines complete Suspense boundaries.
  All built match HTML must contain its real heading/result/parent link before JS.
- Roman subsequently authorized publication with «Выкладывай» on October 27.
  Publish to the existing main/domain, preserving newer unrelated changes.
  Local preview was blocked; only fresh production readback can establish live
  exposure. Do not claim full desktop/mobile visual acceptance from unit tests.

# Player intake League identity — October 20

- Roman explicitly scoped the League of Digital Economy redesign to
  `/player/profile` only. Use the supplied CS2 promo, light blue/white,
  blue/orange, and original League identity. YCS branding appears only in
  the shared menu and breadcrumbs, including the removal of YCS in the
  card, footer and route metadata. Keep links to privacy and organizer details.
- This route has a fixed light presentation without overwriting the visitor's
  saved theme. Other routes restore the existing theme. Preserve shared header
  geometry and all other tournament pages. Keep required nickname/photo,
  optional FIO, crop/preview and anonymous one-shot direct-S3 behavior intact.
  `Dis` still determines the discipline; CS2 promo only accompanies `Dis=cs`.
- Contract and verification status remain in `docs/player-profile.md`.
- League UI source `1c75e7e` is published and desktop-browser verified.
  Fresh intake context returns HTTP200/available:true; prior503 is historical.
  Full production S3 upload and mobile-browser acceptance remain unverified.

# Homepage partner artwork — October 14

- Roman rejected the pictured homepage partner strip and requested real logos.
  The correction is scoped to that section: use original brand assets, balanced
  visual weight, published partner roles, and a compact contact action separate
  from the three brands. Keep the Dota parchment/artwork and all other sections.
  Home-specific inverse logos do not replace legacy assets on other routes or
  in the Telegram Mini App. This request authorizes local implementation;
  publication of this new revision requires its own explicit permission.
  Roman then authorized publication to the existing main and website with
  «Выкладываем» on14October at03:38MSK. Preserve later round-five fixtures.

# Current Dota playoff projection — October 14

- Roman selected a complete eight-team Double Elimination bracket with the
  current Buchholz/seeding table. Show 14 series: 13 BO3 and one BO5 grand
  final from 0:0 without reset. Keep existing match IDs; add the missing rounds.
- The published autumn regulation ranks 3:0, then 3:1, then 3:2; within equal
  records use Buchholz (opponents' current W−L sum) descending, then the initial
  R1 draw ascending. No head-to-head tiebreak. Technical series count once.
- Before Swiss ends, all seed numbers/pairs are explicitly provisional. Mark
  teams with three wins as qualified and the remaining current top-eight slots
  as forecasts. Derived slots must never enter real fixtures/schedules/history.
- QFs: 1–8, 4–5 / 2–7, 3–6. Lower R2 crosses semifinal losers: В6→Н3,
  В5→Н4. Keep this topology fixed; it delays playoff rematches, not Swiss
  rematches. Preserve existing Swiss artwork/status colors, header and archives.
- Roman subsequently authorized publication with «выкладывай в main» on
  14 October. Publish this accepted frontend revision to the existing main and
  observe the existing host; no new hosting/backend writer or Telegram setup.
  Contract/evidence: docs/design/swiss/TASK_STATE.md.

# Expanded match center — October 12

- October 13 series-MVP correction supersedes the earlier BO1-only award rule:
  main Dota MVP sums exact published contributions across this fixture's actual
  played maps, grouped by stable account ID. Selected-map MVP remains secondary.
  Use real per-map portraits/names/contributions beside the player; no perpetual
  Puck and no new collection of hero models. Technical/unplayed maps contribute
  nothing, including retained stale map links. Incomplete/estimated/stale or
  corrected data remains provisional; preserve exact ties and substitutions.
  CS2 retains its explicitly published per-map award; no scoring formula added.

- October 13 hero-pick correction: each Dota player's selected-map validated
  heroId shows its actual hero portrait/name in the statistics table and map
  MVP badge. Use the official local hero catalogue, never infer picks from
  decorative Puck art, nicknames, tournament rosters or another map. Unknown
  IDs stay unknown; unplayed maps show no picks. Keep MVP/statistics rules intact.

- User selected the complete Dota/CS2 match-center implementation, including
  BO1/BO3/BO5 map navigation, per-map rosters/statistics/MVP and manually entered
  clips. This supersedes the earlier BO1-only presentation limit below. The
  October13 series-MVP rule above now applies. See docs/design/match-detail/TASK_STATE.md.
- Never use demonstration results or player statistics from the selected images.
  Dota consumes validated existing per-map metrics, including estimates/ties and
  stale/correction notices. CS2 requires explicit published map.playerStats and
  mvpAccountIds. Missing values remain unknown. Unplayed maps have no statistics.
- Clips use the existing organizer session and separate media document with CAS;
  actual map identity only, no placeholders or global-channel fallback.
- Preserve shared header, sporting data and Swiss design. Match compositions cap
  at 1800px; Dota/CS2 styling follows their respective selected themes.

# Current Swiss presentation

- October 12: user accepted combined Swiss mock 1+4, table from 1 and Dota
  portals from 4. Apply to Dota Swiss in the Dota theme only. Preserve shared
  header geometry, current sports data and other sections/themes. Use separate
  raster gate illustrations and a semantic responsive table, capped at 1800px.
- Full-row qualified colors: 3:0 emerald (round 3), 3:1 blue (round 4), 3:2
  violet (round 5). Three losses means elimination; all unfinished records stay
  active. Three pips count wins, never chronology. Do not color active rows as
  qualifiers or publish the mock's demonstration teams/results. Always expose
  the status in text. Contract/state: `docs/design/swiss/TASK_STATE.md`.

# Current match-detail presentation

- October 11: selected option 1 from the revised Dota match mockups. Keep the
  Dota/Volga panorama, central score and real team crests, stone MVP/map band,
  and broadcast/action dock. This applies to Dota matches in the Dota theme;
  preserve shared SiteHeader geometry and other presentations. Cap at 1800px,
  stack MVP/maps on phones. The rejected generic sports designs are not targets.
- Match MVP consumes the existing validated snapshot, projected onto the actual
  fixture's map. Never substitute a tournament leader, infer a winner on a tie,
  or turn missing data into zero. Retain estimate, pending/correction and stale
  notices. Technical no-play has no MVP. BO3/BO5 use the October13 series rule.
- Keep canonical match `broadcastLinks` behavior below. Implementation and
  asset provenance: `docs/design/match-detail/IMPLEMENTATION.md`; rendered QA:
  `docs/design/match-detail/design-qa-before-swiss.md`. Selection authorizes this implementation; it is
  not evidence that a production release has happened.

# Current tournament presentation

- October 10 implementation follows `YCS-Tournament-Design-Spec-2026-10-09.md`
  v1.2 (D-01–D-18 / MATCH-BROADCAST-01 revision 1) and the approved image
  «Первый матч с Twitch и VK». In the Dota presentation of the shared tournament
  template, use the compact left-aligned map cover, one passport, horizontal
  sticky section navigation, MSK date groups and cohesive match cards. Preserve
  model order, section IDs/URLs, search/filter/history and the actual newer data;
  the image's older schedule/results are not a data source. CS2/corporate and
  shared SiteHeader geometry/1200px menu breakpoint remain intact.
- Public match broadcasts belong only to optional
  `broadcastLinks: { twitch?: string, vk?: string }` on that match. Read them via
  `getMatchBroadcastLinks`: no public fallback from legacy URL fields, notes,
  casters, status or global channels. Empty/absent/invalid values render no
  broadcast area; each valid link renders its own labelled action inside the
  card. Presence of links or a past start time never changes match status.
  Captain service exposes canonical broadcastLinks alongside its existing
  broadcastUrl field as a compatibility adapter from the same attribute. Private organizer assignments
  remain a distinct private operational override.
- UI implementation lives in `TournamentMatchCard.jsx`,
  `MatchBroadcastLinks.jsx` and `tournament-arena.css`, with opt-in presentation
  in `TournamentNavigator.jsx`. Document the implementation and browser evidence
  under `docs/design/tournament-arena/`; do not recreate the approved map or
  infer missing dates, logos, scores, streams or player statistics.

# Current Telegram scope

- October10 16:38 MSK organizer confirms the fifth Tech player has an empty
  nickname, in reply to Arseni Pavlov / submitted Steam76561198165855354.
  Actual account205589626 is now bound to9037645797 with the nine screenshot
  identities. Activate the existing missing-map rule for these ten players;
  truthful display fallback is «Игрок 205589626», no invented gaming alias or
  raw metrics. Source tournament data SHA256c78c5e5ee6bcf8106f1765195758cc9ffcccb7272b6623665230edf1f575f9bb.
  Rule and recalculation/recovery behavior remain unchanged. Read current
  estimate activation status in docs/telegram-miniapp/STATE.md.
  Activation is LIVE PASS: source142adf6, runtime PR50/main4b8735f
  /treeddebf699, full PostgreSQL CI38057437152 passed359+128+30 tests, zero skips.
  Active collector d8bcc4f2 and captain2fc73c42 pin source142adf6; public MVP
  revision2 and actual main-site UI now show20 players:10 unchanged real and10
  calculated. Each Aegis47.51, each Tech35.12; blank205589626 is counted once.
  Formula mean/recalculation/recovery unchanged; technical no-play gives no MVP.

- October 10 organizer results and MVP rule: Roman explicitly says
  «меняй в коде и обновляй результаты». Confirm Borisogleb–ARB1:0,
  Aegis–Tech Titans1:0 (game9037645797, kills34:32,55:31, lobby without league),
  liqa sto–strela0:1 technical without played map. Update Swiss once per
  confirmed fixture; no future pairs or raw player metrics may be invented.
  Missing played-map final player MVP = current tournament's mean of ALL
  complete REAL player-map scores ×1.15(winners)/0.85(losers). Estimates never
  enter the mean; recompute all estimates on new/corrected real data, replace
  recovered map estimates with real scores. No complete real baseline or
  verified actual ten-player bindings means pending, never zero. The Tech
  explicit confirmation had players:[] before the16:38 organizer confirmation.
  The current activation described above supplies all ten actual bindings.
  Publish organizer results before OpenDota discovery; preserve single Tg-mcp
  writer/CAS/readback, captain state, Serverless modules/menu and existing hosts.
  API403 may continue known confirmed-map retries with discoveryPending:true.
  Current authorized delivery includes source/backend and existing frontend;
  CLI Serverless credential is absent in this workspace, so static Mini App
  publication needs restored access. No bot messages/settings/ACL changes.
  See current MVP/results TASK_STATE in docs/telegram-miniapp/STATE.md.
  Source dbe9f75/tree449bb published, including actual Swiss standings renderer
  verified in all3themes. Runtime PR47 merged as main38bc9f9/tree51b213 after
  independent checks and PostgreSQL CI38048353247 pass. Preserve concurrent
  PSB–Parallax17:00 MSK. Collector pin sourceed00ca5/fingerprinta7eb0f25,
  captain fingerprintbaff5950; UI-only Swiss change does not affect package.
  Main-site Swiss live readback passed16rows; sourceed00ca5/a7eb0f25 is active
  on backend, but initial importstatuserror,pendingMaps1,lastSuccessnull needs
  diagnosis. No completed S3/MVP run or Serverless release is claimed yet.
  Safe diagnostic follow-up source15686207/tree5761f5eb and runtime PR48
  mainb25f626/tree2a922124 published after final independent gate and full
  PostgreSQL CI38049680362 pass. Both manifests pin15686207, collector
  fingerprintd0f478e4, captainbaff5950; only fixed code/phase/HTTP status escape.
  Live diagnostic activation verified11:53:35Z: PreconditionFailed/HTTP412 at
  publish_mvp_cache. Apply only the same-token quoted32hex→bare IfMatch retry
  already used by captain-store; preserve exact readback and all CAS guards.
  ETag correction source0fec3565/treeadc180c published; runtime PR49 final
  headdf53cef/tree7e459f56 merged as mainc731a2c after CI38050464161 passed.
  Collector5a8516fb and captain
  baff5950 pin0fec, scheduleed00 retained. Existing CI path filter includes
  ycs-dota/** now; no jobs/permissions/env altered. Functional independent
  60scenarios and focusedsource34/runtime32 pass. LIVE_IMPORT PASS12:06:57Z:
  active0fec/5a8516fb,waiting,lastSuccessnonnull,lastFailurenull,pending1.
  Public results/MVP GET200 validated,3outcomes and10real players from
  map9036860954; exact real mean3873070961/93750000. MissingTech903 pending only
  for unconfirmed ten actual account/hero/team bindings; no estimated award.
  Actual MVP UI verifies10real rows and explicit903 account-confirmation pending.
  OpenDotaGET903 returns404. The prior parse request was auto-review rejected;
  Roman subsequently explicitly authorized this exact action with «разрешаю»
  on October10. One POST/request/9037645797 was accepted HTTP200 with
  jobId575387718. Repeated job reads return HTTP200 null and match reads still
  return HTTP404 {error:Not Found}, last observed12:27:50Z. Request acceptance
  is verified; successful parsing is not. No further POST, guessed bindings or
  estimated Tech awards. Existing five-minute known-ID reader retries remain.

- October 9 captain authenticated-results release (19:54 MSK): source
  8e3d079bc90ac51cae250ab0a02f1d38fcdec118/tree02b0c4ea and Tg-mcp main
  8c5d2495da9695862d82e6e8348a513b3b3fd4af/tree36709e46 are published.
  Required CI37961897943 passed root338/workspace128/UI30, zero skips.
  Fresh16:54:49Z captain health serves source8e3/fingerprint275bf526,
  idle/errornull, applied16-captain import, observed state revision3;
  readiness resultsAvailable:true, matchCount:8, windowCount:0. No manual
  result JSON, placeholder, ACL, second writer or settings change was made.
  The readonly signed results reader distinguishes NoSuchKey from actual
  denial/corruption; published ETag/store compatibility is preserved.
  Roman must supply the allowed first-round start/end period in Moscow time
  before YCS_CAPTAIN_WINDOWS_JSON can be set. Existing appointments are not
  evidence of the published round period. Do not invent windows or treat
  configured:true as agreement-ready. Genuine Telegram entry/chat/consent,
  concurrent CAS and all-version/backup retention remain unverified.
  Preserve collector source546/fingerprintf41b and existing Serverless
  revision4:433files/30,067,451bytes,3modules/config/default Miniapp URL
  https://app8672463486.tgcloud.ai/tg; main profile/per-chat overrides were
  not changed. Our earlier diagnostic overlays were never published and
  are STALE. See current captain TASK_STATE before further operations.

- October 9 homepage release: Roman explicitly says «Отправляй. Не забывай
  что миниапп - серверлесс», then repeats «отправляй». Publish the shared
  homepage content to the existing source main AND the existing Telegram
  Serverless static host. Preserve server modules, serving config, backend,
  bot menu and S3. Source c25867c/tree6ebf17 is published; static revision3→4
  has433files with exact manifest. Independent API/HTTP checks and the actual
  browser home/matches/archive navigation are verified. Genuine Telegram and
  mobile acceptance are still unverified. See current home-content TASK_STATE.

- October 9 homepage content parity: Roman specifies the Telegram Mini App,
  whose home must carry the same content as the website with its own Rift
  presentation. Both homes consume src/data/home-content.js and the shared
  home-content projection: headline, featured broadcast/status, dates, facts,
  season result, archive/champions and partners. Read the current tournament
  binding on render so accepted result overlays reach both homes. Keep captain
  access, exit/Back, all archives and the existing two routes. Do not change
  sports data, main-site layout, bot menu URL or hosting for this content task.

- October 9 manual CORS save (17:49 MSK): Roman chose the panel action,
  superseding the proposed Timeweb-token/env/bootstrap path. No such code or
  secret is needed for this completed manual step. Independent14:50UTC
  six-GET readback confirms exact new+old Origin CORS permission. All three
  public JSON objects still return403 for both origins; three additional
  old-Origin+Referer checks also403. New-origin CORS gate PASS; dynamic
  readability remained unestablished at that observation. The later owner
  correction and verified default-menu transfer above supersede the BLOCKED
  conclusion. Do not ask for manually created result files or broaden public
  bucket policy. CORS requires no additional credential or bootstrap.

- October 9 organizer saving correction: Roman reports failed captain saves
  and explicitly supplies all16 Telegram assignments. Repair per-team
  optimistic concurrency, retaining conflicts for simultaneous edits of the
  same team including revoked/absent ABA. Import this approved roster once
  into existing encrypted S3 state; later organizer edits/revocations survive
  restarts. Preserve private chat, agreements, result claims, other data and
  both /org aliases. No public tournament contact fields or bot messages.
  Publish through the existing source/backend main and verify target runtime.

- October 9 authenticated Serverless publication (16:53–17:10 MSK): Roman
  delegated CLI execution and supplied the CLI credential. Bot identity is
  verified by sdk.getMe: 8672463486 / @YarCyberSeason_bot. Targeted three-module
  deployment revision0→1 and static-only deployment revision1→2 succeeded;
  exact remote bytes match source main7180a1fe / treef1bd9ffc. Actual host is
  https://app8672463486.tgcloud.ai/. Independent QA verifies all419 static
  files (28,400,846 bytes), unchanged modules, and23 public page/asset GETs.
  Fresh backend readback shows captain enabled/configured, CAPTAIN_STARTED;
  collector remains enabled/configured, same309cbe… fingerprint. This
  supersedes the earlier missing-credential/disabled/undeployed observations.
  At that historical baseline the menu still pointed to the website /tg
  and new-origin CORS was missing; both observations are superseded above.
  The three public results/MVP objects return403 for both compared origins;
  underlying object/policy cause is unverified. Do not claim data loss or
  dynamic-data readiness. Need add the exact new origin to existing bucket
  CORS, preserve prior origins, and independently recheck public responses
  before switching. Telegram CLI access does not grant Timeweb/S3 settings
  access. Genuine signed captain entry/chat/consent, production S3 CAS and
  version/backup/Object Lock retention remain unverified. No bot messages,
  webhook/schema changes or helpers published; credential stays ignored and
  server/local only. See current TASK_STATE in docs/telegram-miniapp/STATE.md.

- October 9 captain publication (15:10 MSK): Roman instructs publishing the
  captain cabinet also. Publish the accepted API v3/contract-5 on the existing
  Tg-mcp backend, preserving the now-enabled match collector, and the prepared
  frontend/Telegram Serverless integration. No new app/bucket/second results
  writer or bot messages. Serverless remains the chosen transport; do not
  silently replace it with a browser API. Activation needs the server secrets,
  real S3 CAS/retention policy and actual Serverless deployment. The earlier
  conditional Mini App URL permission still requires content verification
  before switching. Distinguish published disabled code from active cabinet.
  Tg-mcp main 19f936bd39c95f7ee3ee30db7f5ff56814cc2cfb is published;
  existing CI passed and independent live readback confirms captain payload
  5a6af64f… disabled while the collector remains enabled/configured. Source
  main 706856e1c903f1274a1d93c017a7b848383393ec is published. The real CLI
  rejected serverless/tgcloud.json static.source=../dist/client; correction
  3021138 moves tgcloud.json and all three modules to the repository root,
  using dist/client. Push only the selected modules after project revision
  readback; preserve other bot modules. CLI status is not endpoint deployment.
  Correction is independently qualified (affected FW3/3 plus actual CLI
  status) and published as source main f077e3542872441ed73ba4d579d5a38f0e9d2e59,
  tree72c04fc68010865f4812ab980b1ef1bbb64dfe4c. Public /org/ and anonymous
  captain screen smoke pass. Timeweb panel cannot load in this cloud browser;
  CLI token/project link absent. Endpoint, env/S3 activation and genuine
  Telegram acceptance remain blocked; next step is those concrete access/config
  inputs, not another request to publish the already published code.

- October 9 collector relocation (13:57 MSK): Roman explicitly instructs
  moving the match collector to Tg-mcp. This supersedes the earlier prohibition
  on moving/installing the collector, in this scope. Reuse the existing Timeweb
  Tg-mcp backend and S3 bucket, preserve its other functions, and keep one
  results/MVP writer. Transfer the published OpenDota results/MVP modules and
  schedule; verify the combined build, runtime isolation and deployment.
  This instruction does not include publishing the captain API, moving the
  Mini App URL or adding another application. Prepared code and live activation
  must still be distinguished; secrets remain server-side. The legacy worker
  in this repository is disabled unless explicitly enabled; do not enable
  it alongside Tg-mcp.

- October 9 historical collector lookup (12:26 MSK): Roman asks to search past
  chats for where the match API collector code was written. This is a location
  lookup; the proposed additional Tg-mcp integration has not been accepted.
  Git history verifies yarcyberseason: e49d558 (September 30, 11:25 MSK) added
  the OpenDota-to-S3 importer and scheduled GitHub workflow; 5b931a5 (13:20)
  removed that workflow and added an application worker; 088afb3 (16:42)
  separated backend/ from the static frontend. All are ancestors of 32e4f2e.
  Locate current code in backend/dota-results-import.mjs, worker and server.
  Historical code publication does not establish Timeweb activation or writes.

- October 9 collector verification correction (12:18 MSK): Roman reports no
  Timeweb applications besides YCS2 and YCS-back for tg, and asks to inspect
  Tg-mcp because the collector runs on a schedule. Do not use missing startup
  log lines as proof that a scheduled collector is absent, and do not ask for
  the same application inventory again. CAP-BACKEND-COLLECTOR-2 requires fresh
  repository schedules, executed commands and relevant branch tips to be
  checked. Fresh main a1631103c2a169bdf87ee4eb84e76df7c5beef15 and all 45
  remote branch tips contain a Telegram publication cron, not a Dota importer.
  External cron/runtime database configuration remains unverified. The existing
  conditional placement permission is unchanged; do not install a new writer
  or integrate another repository without resolving that condition/scope.

- October 9 backend placement condition (10:01 MSK): Roman permits adding the
  cabinet service to the shown Tg-mcp application ONLY IF the YCS match-data
  collector is already installed there. Verify the actual Dota/OpenDota/MVP
  collector and its runtime, not a Telegram-message collector or a health-only
  response, before dependent integration. Do not move/install another writer
  or infer unconditional permission from this reply.

- October 9 connection decision (09:33 MSK): Roman explicitly permits moving
  the Mini App URL to Telegram Serverless only if all currently available
  content remains accessible. Preserve current tournaments, archives, rosters,
  results, assets and dynamic updates; verify them on the new host before
  switching the bot URL. The user screenshot shows Serverless enabled for the
  selected YCSbot; it does not prove a deployed endpoint or numeric bot identity.
  A second screenshot shows Timeweb repository Tg-mcp at
  rtalyutin-tg-mcp-4776.twc1.net; do not assume it is the YCS organizer backend.
  No secret, deployed Serverless project or backend configuration was supplied.

- October 9 final retention correction (08:19 MSK): Roman instructed deleting
  the conversation AFTER THE MATCH ENDS. Keep all match messages encrypted in
  the existing S3 bucket until official completion, surviving week-long absences
  and service restarts. Reading messages never deletes them; no 30-minute TTL.
  Purge the conversation automatically after trusted official completion, even
  with no open clients. Keep agreed time, assignments and separate result claims.
  A captain's result claim alone does not close the chat. Assignment changes
  revoke the former captain and rotate the chat epoch while keeping the match
  conversation for the current team representatives. This supersedes the RAM-
  only, delete-on-read and delete-on-reassignment candidates below. No archive
  after completion; S3 version/backup policy must be verified before release.

- October 9 asynchronous chat correction: Roman says captains may return only
  once a week. The assistant-chosen 30-minute RAM window does not meet delivery
  needs and is superseded. Keep no permanent conversation archive. Whether
  unread messages may be held durably until the recipient reads them is an
  open requirement; do not infer permission to persist them from this correction.
  The existing local RAM implementation is not accepted for weekly delivery.

- October 9 captain storage correction: reuse the existing Timeweb S3 bucket;
  do not require a new bucket. Roman explicitly does not want chat history
  stored. Keep the in-app chat with a bounded RAM-only delivery buffer; never
  persist its text, fingerprints, request receipts or message events to S3 or
  logs. Keep captain assignments, time proposals/agreements and separate result
  claims durable. Clear the chat when either captain assignment changes; reject
  retries from an expired/reset chat. This supersedes durable-chat and separate
  private-bucket assumptions only. Deployment remains separate release work.

- October 8 captain cabinet clarification: Roman requested implementation, with
  captain Telegram usernames entered in a table on `/org` (keep `/orgs` working).
  This narrowly authorizes captain assignment/revocation alongside the existing
  read-only match table. Verified captains receive a Mini App cabinet button and
  a private match chat with the opposing captain. Under the chat, show a Moscow
  date/time picker and the exact action «Время согласовано». Both captains confirm
  the same time revision; a changed time resets consent. The service saves the
  agreement in S3 and shows it, plus separate result claims, on `/org`. No bot
  messages, public chat posting, or automatic official-result/MVP changes.
  Preserve Rift/Russian, archives, both Mini App paths and current domain hosting.
  Serverless deployment/host transition and production S3 activation remain
  separate release work. Contract: `docs/telegram-miniapp/captain-cabinet.md`.

- October 7 organizer table: Roman selected all tournaments with filters, read-only viewing and login/password from deployment environment variables. `/orgs` is a private operational surface, with the table data protected by the existing backend; preserve other routes and the current static frontend deployment. Do not add editing or expose backend credentials in Vite variables. Keep tournament-wide support separate from match assignments, and show missing caster/channel/partner assignments honestly. Contract: `docs/organizer-table.md`.

- September 25, 2026: the accepted Figma team profile (mobile and wide Vnext examples) applies to every participant in the Mini App. Use one Rift template with the team's current published logo, tournament-specific roster and published matches. Keep the honest empty states and both existing Mini App paths; the team ID is a validated query parameter on the participants section. The top Back action and bottom button return to that tournament's participants. Preserve Telegram Close and browser exit behavior.

- September 19, 2026: Roman requested past tournaments in Mini App and explicitly authorized publication of the changes on the existing domain. Preserve the current Dota home, Rift/Russian, and the two paths; add the four published completed/archive tournaments with selection in the tournament query string. This supersedes the earlier single-tournament/archive exclusion only in this scope. Preserve historical names, incomplete playoffs and unknown dates; do not infer results. Existing Swiss/Playoffs/Results are included in this release. The reordered 16-step plan resumes afterward with the match Rich Card prototype.

# Prototype Instructions

- October 8 organizer table: Roman requested column hiding and drag reordering
  for `/orgs`. Preserve read-only match data and the current flat YCS layout.
  Keep header/cell alignment, an accessible touch/keyboard ordering alternative,
  at least one visible column and reset to the original seven-column view.

- Telegram desktop correction (September 16, 2026): the user reported a tiny 768px column inside a very wide Telegram window and inconvenient closing. Preserve Rift/Russian and both screens; use a wider desktop composition from 960px with readable text and a two-column participants list from 1200px. Keep a sticky safe-area-aware header and a distinct Close action calling WebApp.close; Back only returns home. Escape may close Telegram except when consumed by controls/editing. In a normal browser, label the exit "На сайт" and navigate to the site root. Do not use window.close for normal tabs. This patch is separate from adding the remaining step-6 sections.

- Telegram Mini App acceptance (September 16, 2026): Roman explicitly reported «Я проверил, бот отдает сайт в тг. Все корректно». Step 5 is accepted; the gate to step 6 is now satisfied. The existing daily automation is resumed with step 6 (remaining tournament sections and version updates). Preserve two routes, explicit Dota tournament, Rift/Russian and existing website hosting. Do not repeat bot setup or ask for acceptance of step 5 again. This is user evidence of correct Telegram loading, not PASS for each detailed scenario or every client; keep full verification in step 7. Future publication of new code still needs the release authorization in step 8. This supersedes the unperformed-acceptance status below.

- Telegram Mini App hosting decision (September 15, 2026): user selected `@YarCyberSeason_bot` and instructed placement at `https://xn--90aiaibl0ahlel5n.xn--p1ai/tg` on the existing website because Sites is unavailable to the intended audience. Integrate the existing step-4 Mini App with current main, preserving newer website changes; do not create or publish a separate Sites copy. This supersedes the earlier wait for a test hosting choice and authorizes placement of these two screens on the existing domain. BotFather setup and joint Telegram acceptance remain separate, unperformed steps. Do not implement step 6 before Roman's acceptance.

- Telegram Mini App decision (September 14, 2026): MVP has only the accepted «Разлом» theme and Russian. Keep extensible theme and language registries, scoped tokens, interface dictionaries and device-local preference persistence. Show a selector only after its registry contains a second option. Miniapp is limited to `/tg` and `/tg/tournament` for explicit `dota2-autumn-2026`; preserve all main-site themes/routes. No production publication or bot setup without separate permission.
- Telegram Mini App plan correction (September 14, 2026): eight steps, with step 5 reserved for joint review with Roman on the pinned step 4 build, including real Telegram and explicit acceptance. Do not implement step 6 (remaining tournament sections/version updates) before this gate passes. Agree bot, test HTTPS environment and placement/setup permission before dependent external work. Follow docs/telegram-miniapp/STATE.md; historical seven-step reports do not override this correction.

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

## YCS design decisions

- December 12, 2026. The user requested a game Easter egg only on Dota 2 tournament pages. «Руны Волги» follows the tournament discipline across all three themes. Keep the existing home Easter eggs independent.

- October 3 MVP design feedback: Roman rejected the wide MVP mock as 3/5 and instructed using the existing YCS Figma screen, Product Design and game-studio-owner input. Match the current shared website menu exactly; the inspected Figma YCS Mini App source provides brand/logo/art, not desktop navigation. Hide counted-map quantities everywhere and hide pending/excluded counters (including «2 ожидают» and «0 исключены»). Show revised drawn concepts before implementation; the selected structure must support all three existing site themes with the same tournament data. Preserve truthful provisional recalculation status and do not fabricate portraits, awards or rankings.

- October 3 MVP visual selection: Roman selected the third displayed R3 image, `exec-6f608da6-70f5-4eb7-9186-3569107c087b.png` («Открытый протокол»). Implement one editorial leader margin and a ranking workspace with the calculation opened directly beneath its player's row. The first real ranked player and first real map are open initially; users can collapse or choose others. Apply the structure to all three website themes; the Dota target uses mint/ivory/deep teal and city riverside art. On narrow screens the identity precedes the ranking. This selection authorizes implementation, not a new public release.

- October 3 MVP repository delivery: Roman followed the selected implementation with «Выложил в репу?» and then explicitly «выкладывай», authorizing delivery to the previously specified main branch. Finish local visual/behavior checks and build, then send this revision to `rtalyutin/yarcyberseason` main and observe the existing publication path. Do not introduce a separate host, change deployment settings, or alter other participants' work.

- October 2 results notice correction: Roman instructed removing the availability banner before the first results because it disrupts the design. Keep the website and Mini App quiet until their first valid S3 snapshot; preserve published fixtures. After results have loaded, retain the existing delay notice on a later read failure and keep the last confirmed results.

- September 28 participant-route correction: Roman instructed removing the public links to the community chat and solo form. The tournament pages no longer render the community search block, and the homepage remains without it. Do not present the solo form as a reserve route or add a chat placeholder. This does not close or alter any external form.

- September 26 homepage season board: Roman selected option 3 after team registration closed. The shared home now addresses spectators: «Заявки закрыты. Арена открыта.», an explicitly selected published match, its truthful scheduled/live/confirmed-result state, and a route to the tournament match list. The homepage no longer displays the solo registration/community chat block; this does not change those separate tournament-page links or close external forms. Match status, result, time and broadcast URL come only from published tournament JSON, never from the wall clock. Preserve the approved art and all three themes. If the featured broadcast changes, update the ordered `homeBroadcastMatchIds` in that tournament's JSON; a next broadcast is not inferred from every scheduled fixture.

- September 14 About page: `/about` focuses on the organizers only and uses one shared YCS visual identity for every visitor, independent of the remembered CS2/Dota/corporate theme. Hide theme selection on this route without changing the stored preference; restore the visitor's chosen presentation on other routes. The organizer supplies portraits and personal copy later. `src/data/organizers.json` is intentionally empty until then; render the honest empty state without fabricated people. Future records use `id`, `name`, and optional `nickname`, `role`, `bio`, `photo`. Preserve the original YCS logo, contact address, legal details and `#requisites` anchor. Support mobile and wide screens.

- Site themes (September 2026): CS2 is the existing live dark/cobalt theme, NOT the rejected-for-implementation ivory/isometric CS2 concept. Dota 2 uses the user-supplied Yaroslavl Dota map as its hero background (September 8 revision), without the split-ring ornament. Corporate uses cobalt/white, the actual Strelka photograph and the original YCS logo instead of the rejected silver sculpture. The top theme switcher changes presentation only and remembers the visitor's choice; default is CS2. All themes must render the same tournament data, registration documents, actions, archive, partners and legal footer through shared components. Preserve existing internal tournament and Matchday layouts and the OrganizerRoom easter egg. Corporate Yaroslavl must use the sourced actual photograph of Strelka. The explicitly supplied Dota map is a fantasy game image, not verified cartography; use its existing composition without regenerating it. Keep photographic attribution.

- The home hero has the approved «Хайлайт твоего клика» Easter egg: a clearly visible white/cobalt crosshair in the gap between the first two chairs (the user-marked location). Anchor it to the image crop on desktop and mobile. One click/tap plays a short local freeze → slow-motion click → «ОН ПОПАЛ. С ПЕРВОГО РАЗА.» → «Я просто нажал» sequence, then returns to the page with a replay marker. Preserve keyboard dismissal and reduced-motion behavior; keep it separate from real tournament data and the existing organizer-room Easter egg.

- Tournament detail pages use the selected universal archive navigator layout (option 3): compact status/date header, left section navigation, central searchable match list, phase filters and progressive reveal. The same component serves every tournament; sections, counts, statuses, scores, table columns and bracket structure derive from its JSON. Preserve partial archives and unknown dates. Do not hardcode a champion, tournament slug, sample result count or final-stage story into the layout. On mobile, the sidebar becomes a wrapping section menu. Keep Matchday as its separate approved surface.

- The selected visual direction is an editorial esports interface: near-black/navy canvas, cobalt blue accents, white condensed-feeling type, thin technical dividers, and sparse warm status nodes. Do not use gradients.
- The real YCS logo is `public/assets/ycs-logo.jpg`; preserve it as the primary brand mark.
- The tournament hero is a status and context panel only. Round-robin tables and playoff brackets live in independent lower sections.
- Every tournament uses its own JSON data file. A current/upcoming tournament may show deliberately empty tables or placeholder bracket slots until real match data is published; never invent results.
- Historic Dota 2 Main has saved group tables and confirmed playoff matches, but not a complete bracket. Keep that distinction visible in the UI.
- September 28 organizer correction: the spring Dota 2 Main had two divisions. Самозванцы won the open division; Way Prod. won the corporate division, Tech Titans finished second and Team Borisogleb third. Render both podiums from `results.divisions` in the shared archive and Mini App; do not fill unpublished open-division places or infer a complete bracket. Preserve archived match names and scores.
- The season overview must clearly separate the live CS2 tournament, the announced next Dota 2 tournament, and the results archive; do not reuse historic CS2 data on the live CS2 page.
- The archive includes Dota 2 Main, February CS2, and Dota 2 Qual. For Qual, dates on December match cards have no published year and no playoff topology is available.
- Current CS2 first-round schedule is a live operational surface: four technical victories are recorded as wins, while scheduled matches remain explicitly pending until an organiser confirms their result.
- The CS2 Matchday route uses the approved combined direction: desktop option 2 with wide result rows and central series scores; mobile option 3 with a prominent upcoming matchup and compact stacked results. A shared date selector controls completed/upcoming states on every viewport; preserve its selection in the URL and browser history. Derive matches and map scores from the tournament JSON rather than duplicating data. Keep the flat navy/cobalt styling, thin dividers, compact partner band, and real YCS, team, and Dodo Pizza assets. Bracket and broadcast actions must navigate to their actual destinations.
- Current CS2 standings are ordered by match wins, then head-to-head when the tied teams have played, then rounds won. Teams are seeded within their final Swiss record bucket. Final locked seeds are bobr1ki (1), SAITEN x BAD.RABBIT (2), PIVNAYA KEGA (3), GoonGang (4), DealDucks (5), Resistance (6), PSB_Bank (7), and Hunger to victories (8).
- Current CS2 playoffs use an eight-team double-elimination bracket. The upper quarterfinals are complete: bobr1ki beat Hunger to victories 2:0 (map scores not published), PIVNAYA KEGA beat Resistance 2:0, SAITEN x BAD.RABBIT beat PSB_Bank 2:0, and DealDucks beat GoonGang 2:0 (Ancient 13:7, Mirage 13:10; rounds 26:17). Upper semifinals completed 2 September: bobr1ki (Faceit: RSATU) beat PIVNAYA KEGA 2:1 (Mirage 13:11, Anubis 14:16, Dust2 13:4; rounds 40:31) and SAITEN x BAD.RABBIT beat DealDucks 2:1 (Ancient 13:6, Mirage 11:13, Dust2 13:8; rounds 37:27). Lower R1 is complete: Resistance beat Hunger to victories 2:0 and GoonGang beat PSB_Bank 2:1 (map scores not published). Lower quarterfinals completed 3 September: GoonGang beat DealDucks 2:0 and PIVNAYA KEGA beat Resistance 2:0 (map scores not published). On 4 September, bobr1ki (Faceit: RSATU) beat SAITEN x BAD.RABBIT 2:0 in upper final В7 (Ancient 13:11, Mirage 13:8; rounds 26:19) and advanced to the grand final; PIVNAYA KEGA beat GoonGang 2:0 in lower semifinal Н5 (Mirage 13:11, Ancient 13:9; rounds 26:20). Lower final Н6 is PIVNAYA KEGA vs SAITEN x BAD.RABBIT on 5 September (BO5); grand final Ф1 is bobr1ki vs the N6 winner on 6 September (BO5). Seeds 1/3/6/8 and 2/4/5/7 remain in opposite halves, so adjacent seed pairs 1–2, 3–4, 5–6, and 7–8 can meet in the upper bracket only in its final.
- Upcoming Dota 2 YCS’26 VER.2 runs 10–25 October with free registration through 21 September. Its 16-team Swiss pairs teams with equal loss counts; three wins qualify for playoffs, three losses eliminate, matches at two losses are BO3, all others BO1. The 30,000 ₽ fund pays 20,000 ₽ for first and 10,000 ₽ for second; the site must also show the published additional awards and repost contest (20% of an invited team’s prize money, one inviter per team). Registration uses the organiser-supplied form https://forms.yandex.ru/u/6a84359e6d2d7373b491e1e4 (confirmed September 8). All registration buttons consume the shared primaryAction; no separate emailed application is required.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

- Completed tournaments with published `results` open on the universal «Итоги» section: podium and final score come from their JSON. Keep group seeds and bracket history intact. The home page keeps Dota registration first and shows the completed CS2 champion/result below; archive membership follows tournament status. Archived Matchday keeps all dated playoff days and defaults to the final. Never invent missing map scores or replay links.
- CS2 ended 6 September 2026: PIVNAYA KEGA beat bobr1ki 3:2 in the BO5 grand final; SAITEN x BAD.RABBIT finished third. Grand-final map scores are not published. The actual lower final on 5 September was BO3, KEGA 2:1 SAITEN (FACEIT result supersedes the original BO5 schedule). These confirmed results supersede the earlier upcoming-final notes.

- Dota home redesign selected September 8: displayed option 3. Huge ivory serif headline over the original map, compact header with theme selector, and full-width bottom tournament/registration dock with cyan CTA. Mobile stacks the dock below the map. Preserve shared content and official Yandex form.

- September 9 homepage revision supersedes the September 8 Dota home layout: approved «Разлом» concept, final mock `exec-48acc17e-dd81-4abd-9e5f-c5d8e6034c3f.png`. Scope is Dota HOME only. Giant ivory condensed italic headline, red/blue stone fracture and Radiant banner, red registration CTA, ivory brush-edged partners. Use the unchanged supplied low-angle map `yaroslavl-dota-low-view.png` as a separate image beneath the raster frame/matte. Completed-tournament background MUST stay neutral without a soldier, Dota hero, weapon or game-specific scene; its game/title/result still derive from shared tournament data. Preserve the other themes, internal pages, shared actions and content. Maintain map-only blur on windows from 2048px upward and a capped composition on 4K.

- First-load optimization: serve responsive WebP derivatives of the exact supplied map while retaining the original PNG mask and source images. WOFF2 repackaging preserves all glyphs and font weights. Content, map composition and existing theme behavior must remain unchanged.

- Dota homepage wide-screen fix: cap the whole composition at 1280px, center it, and scale title/type from that capped width, not the entire viewport. Keep 2K+ map blur and responsive image sizes aligned with the cap.

- Remaining Dota home background layers use optimized `-lite` assets: charcoal/parchment/frame WebP and an indexed PNG luminance mask. Keep originals as sources. All five background files including the map total 691,964 bytes, down from 2,097,082; preserve the 1280px cap and shared content.

- User correction: Dota homepage cap is now 1800px (inner content 1656px), superseding 1280px. Fade only the hero artwork bottom and partner background edges into the continuous charcoal shell; text and logos remain unmasked. Preserve optimized assets.

- September 9 Techies minesweeper Easter egg: Dota HOME only, triggered by the small bomb marked «Не трогать» in the hero artwork. Preserve the selected slate/bronze/green generated graphics, 8x8 board with 10 mines, safe first opening, browser-local best time, accessible modal, touch mode toggle, and lazy loading of game code/art. Other themes and existing Easter eggs remain independent. Rules live in `src/lib/minesweeper.js`; run `npm run test:minesweeper` after changes.

- September 9 registration update: Dota autumn team registration is closed at 16 applications. Shared primary action opens the participants section. Team registry v2 supports multiple disciplines, with separate histories and statistics; existing IDs/aliases and historical names stay stable. No player rosters are stored. Solo registration is unchanged pending the organizer’s decision. Website status does not prove the external Yandex team form was closed.

- Organizer decision, September 9: leave the external Yandex team form OPEN intentionally as a fallback. Do not close it or request owner authentication. Website registration stays closed at 16 teams. Merge of this implementation into main is explicitly authorized.

- September 14 public roster archive: the organizer requested importing published lineups from ycs.bar into team pages, tied to their source tournament. Store only the published names/nicknames and roles in `src/data/team-rosters.json`, with source and tournament provenance. This supersedes the earlier empty-roster state. Keep registration/contact data excluded. A roster belongs to one team/tournament pair and must never be inherited by another tournament or discipline. Dota 2.Qual and February CS2 have source galleries; Dota 2.Main has none. Keep the Qual year unknown as in the tournament archive.

- September 14 team-page redesign: user selected CS-3 «Клубный паспорт», D-2 «Штаб», K-2 «Спортивное издание». These choices apply to ALL team profiles via one shared data-driven template. CS2 has a cobalt identity block, right-hand statistics/tournament information and full-width fixtures below. Dota has a compact stone/city identity rail with statistics and a clear match workspace. Corporate uses a large navy editorial title on white, cobalt marginal statistics and the actual Strelka photo. Retain factual rosters with tournament provenance, separate disciplines, historical names, calendar subscription and opponent history. Adapt from 320px phones to 4K, cap the working composition at 1800px, keep text readable and avoid page-wide horizontal scroll. Other routes retain their agreed design.

- September 15 navigation fix: use the shared `SiteHeader` and isolated `ycs-header-*`/`ycs-theme-*` styles on all public prototype routes. Header geometry, navigation order and the 1200px menu breakpoint are shared; theme colors remain distinct. Keep theme selection in the desktop header and inside the mobile menu. Do not restore route-specific toolbar placement or override header dimensions from page styles. `/about` keeps its fixed YCS identity without theme controls or preference writes.


## Website content refresh — 11 October 2026

The agreed content1.2 update uses autumn Dota as the mutable `currentTournament`.
Keep the prior CS2 tournament and Matchday route as archive. The single collector
and accepted results snapshot remain unchanged; frontend content is not a new
results writer. Match broadcasts are canonical optional `broadcastLinks` fields
(twitch/vk), with no channel/time/caster/legacy-list fallback. Only explicit
published statuses and confirmed results close an assigned broadcast; clocks only
refresh date-sensitive copy. Partial round-two dates remain visible.

Public partner agreements have tournament, official, match, final, or unassigned
scope. Home shows commercial tournament partners and separate official support.
Only a specific Matchday match shows its assigned partners. Final partners require
published real participants. Preserve existing legal details, three themes, About
fixed YCS theme with preference restoration, art, archives and Easter eggs.

User instruction on 11 October authorizes publishing this content update to the
existing main and existing frontend host. Use a checked immutable source tree,
expected-head update, and verify the actual public site after propagation. Do not
claim a local build as a deployed update or create a replacement host.


## Organizer round-two correction — 11 October 2026, 12:12–12:14 MSK

Roman supplied six actual pairs: WAYPROD.–Team Leto11Oct22:00,
TEAM SPERMINT–Team Borisogleb11Oct18:00, Mi Ne Pushim!–Parallax Team11Oct19:00,
psb_bank–ARB11Oct15:00, Vnext–Easy Gaming, liqa sto–Fummo. Exact times are Moscow.
WAY/Leto has Twitch YarCyberSeason and caster @s0natu (no caster URL supplied);
MNP/Parallax has Twitch yourapriltears. At12:42:46MSK Roman's final correction
sets MNP/Parallax to today11Oct19:00, superseding12Oct19:00 and the unpublished
11Oct18:00 intermediate candidate. Roman's next clarification sets
psb_bank–ARB Esports to today11Oct15:00 without an assigned stream or caster.
Only Vnext–Easy Gaming and liqa sto–Fummo retain the known round window
without an individual appointment. Preserve completed Aegis–strela and all
R1 results/MVP. Withdraw obsolete Tech–ARB. At12:17–12:22MSK Roman explicitly
confirmed Tech Titans–PIVNAYA KEGA and KEGA's technical defeat. Record Tech1:0KEGA
as organizer-confirmed technical result and recalculate Swiss exactly once.
No exact appointment or map/statistics were provided; retain the round window,
empty maps, and no invented sporting metrics or MVP awards.
Publish the corrected existing website and align only the shared packaged
fixture data in the existing single collector/captain runtime. Preserve private
state, schedules, modules, credentials and hosts. New data requires its own
immutable QA/CI gate and public readback, not reuse of the prior content gate.


## Liqa–Fummo result — 11 October 2026, 16:57 MSK

Roman confirms Liqa sto's technical defeat against Fummo in round two.
Record dota-autumn-swiss-r2-07 as organizer-confirmed0:1 walkover, empty maps,
no played statistics or MVP. Swiss becomes Liqa0–2 and Fummo1–1. Keep the
existing round window, all other fixtures/results/appointments and private
state. Publish the authorized shared result through the existing single
collector and verify the public snapshot; preserve Serverless host/modules/menu.

At17:08MSK Roman also requests other-match verification and supplies
Vnext–Easy Gaming game9040049635: Easy wins0:1,17:45,22:54. Public results
revision8 independently agrees and also confirms PSB–ARB0:1,9039884453,
10:31,31:19. Sync only those newly completed fixtures; preserve remaining
results/MVP. No invented player statistics or future outcomes.


## Organizer round-three schedule — 11 October 2026, 21:01 MSK

Roman's final list authorizes eight Swiss R3 fixtures on12Oct2026, without
individual start times, in this exact order: Aegis–Mi Ne Pushim! BO1;
Vnext–PIVNAYA KEGA BO3; Borisogleb–winner of R2 WAYPROD./Team Leto BO1;
loser of that R2 match–Fummo BO1; TEAM SPERMINT–Easy Gaming BO1;
Parallax–strela BO1; Tech Titans–ARB BO1; psb_bank–liqa sto BO3.
This organizer-confirmed list supersedes the prior conditional pairing proposals.
Keep both undecided slots as honest winner/loser placeholders with no team IDs.
The existing winnerTo/loserTo references connect R2-02 to R3-03 slot2/R3-04 slot1;
these references do not establish a result or imply automatic participant filling.
No time, result, stream, caster or technical outcome was supplied for R3.
Publish on the existing main website; preserve all prior fixtures/results/MVP,
current match-detail design, hosts and backend/Serverless private state.

## Final R2 result and resolved R3 slots — 11 October 2026, 23:08 MSK

Roman reports that the final match ended. Public sports revision12 and OpenDota
game9040669924 independently confirm WAYPROD.–Team Leto0:1, kills13:36,
duration30:31, league20164. Record this confirmed result and recalculate the
dependent Swiss rows. Resolve R3-03 slot2 as Team Leto and R3-04 slot1 as
WAYPROD., retaining the accepted12October pairs, order, formats and unknown times.
Publish this continuation on the authorized existing main website; preserve
all other fixtures, results, MVP, streams, runtime hosts and private state.

## Organizer R3 opponent correction — 12 October 2026, 10:00 MSK

Roman explicitly requests publication of the third-round schedule and corrects
two opponents: Fummo plays Parallax Team; strela team plays WAYPROD.
Keep stable fixture IDs/order: R3-04 is WAYPROD.–strela team, R3-06 is
Parallax Team–Fummo. This supersedes only those two prior R3 pairs. Retain
12October, BO1, unknown individual start times and the other six accepted pairs.
Preserve all earlier results/MVP and R2-02 advancement references. Publish the
corrected existing main website; do not change backend/private state or hosts.
