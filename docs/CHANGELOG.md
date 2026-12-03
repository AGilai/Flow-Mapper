# Changelog for harvesters and importers

This file lists, per version, only what a harvester, importer or MCP agent needs to know: API and plan changes, new
fields, MCP tools, and anything breaking. Read it after every `git pull`. UI-only changes get one line. Details are
in [API.md](API.md), [DESIGN-IMPORT.md](DESIGN-IMPORT.md) and [HARVESTER-GUIDE.md](HARVESTER-GUIDE.md); demos are in
[DEMOS.md](DEMOS.md). **Breaking** marks a change that needs an update on your side.

## 0.72.7 (2026-12-03): store head hover card

- UI: store heads get the same hover card as component heads (name, Type, Instance, Owner, description) and no longer carry a native tooltip; View > "Store instance row" is now off by default (turn it on to get the band row back).

## 0.72.6 (2026-12-03): CR #152 #153 store bands

- UI: CR #152: a store whose owner is on the diagram sits right after its owner and is banded with the owner's second-level group (Platform > SDP), not after the last component of the top-level subsystem.
- UI: CR #153: View > "Store instance row" (default on, remembered per viewer) shows or hides the band row with the store instance ("redis: cache-redis") over store heads; the head tooltip always names the instance.

## 0.72.5 (2026-12-03): Scenario choices apply inside async flows

- UI: a Scenario choice now applies inside the async flows: the drawing of an expanded Async flows row follows the choice for the decisions that live in that flow (before it always drew the first arm, while the row's summary and counts followed the choice). "Open in tab" and "Full flow" from a row start with the choices of the tab they came from.
- UI: the Scenario popover says under a decision where it lives ("in <flow> · async flow N") when it is not in the tab's own flow; choosing an arm opens and flashes that row.

## 0.72.4 (2026-12-02): Scenario popover and arm choice

- UI: the Scenario popover stays inside the window (it opened off the left edge in a narrow window). An either/or arm made of plain notes now draws its notes on their component, so choosing that arm changes the drawn flow (it drew nothing before).

## 0.72.3 (2026-12-02): subsystems never split by a queue-started flow

UI: a flow that starts at a queue keeps the queue directly before its owner's subsystem band (it joins the band), so the subsystem is not split by another one.

## 0.72.2 (2026-11-30): CR #151 DTO on catch-all ingress

- CR #151: an ingress whose events are all "*" (catch-all consumer) takes a request DTO (Message) like a plain consumer; ingresses with named events are unchanged.

## 0.72.1 (2026-11-23): #150 invite temporary password

- Fix #150: Invite people sets a 16-char alphanumeric temporary password, so the invite email shows it intact.

## 0.72.0 (2026-11-22): frame 35 query cards per data-store call

- **Frame 35: query cards (UI) and optional `fields[].value` (manifest, additive, no migration).** In the step Info pane each call of a merged data-store step is a card that expands to its query: the call line, then Filter / Projection / Update / Sort (letters F P U S), helper filters (`flag` starting `helper_implicit_filter`) badged "helper", `inDdl: false` as "not in schema"; a single data-store step shows the same block instead of the "Fields" chips; the schema card moves to the bottom and marks the open call's fields. Harvesters: nothing is required. To show where a value comes from, add `value: {from, kind?, source?}` to a field: `from` is the expression text as written in code (1 to 120 characters, never a runtime value), `kind` one of `param`, `query`, `body`, `header`, `ctx`, `const`, `expr` (another word is shown as `expr`), `source` `{file, line}`. See API.md (manifest) and the schema.

## 0.71.1 (2026-11-22): #149 path parameter names on the flow

- **#149: path parameter names on the flow.** An arrow that reaches an http route with harvested `pathParams` draws the names (`DELETE /api/v1/devices/client/{deviceIdentifier}`, not `{p1}`) when their count equals the placeholders'; the tooltip lists name and type. The step panel of the entry request (entry, middleware, handler steps before the first call out) shows the route's "Path parameters" card. Trace messages that reach such a route carry an additive `pathParams`; nothing changes for harvesters (send `pathParams` to get the names). The Flows list keeps the bind key text.

## 0.71.0 (2026-11-22): legacy details.product tolerated, detached step notes: legacy `details.product` accepted, detached step notes can be moved and deleted

- **Fix: older designs with `details.product` as an object** (`{vendor, name, engine, docs}`, stored before 0.66.1) no longer fail a draft apply or ingest with `422 $.service.details.product must be string`. Schema: `details.product` takes any JSON value (the string form of 0.66 is still the documented one, deprecated since 0.68.0); `details.icon` of another type than string is also accepted. A value of another shape is kept untouched and ignored (nothing reads it). `scripts/type-report.ts` lists such components as `product-object`. Nothing is refused that was accepted before.
- **Fix: orphaned step notes can be removed.** Step notes are keyed by the step's label; when it changes the note stays under the old key and `PUT /descriptions` with empty text answered `400` (no such step). Now: clearing (empty text and title) a key that has a record is always allowed; a non-empty write to a key no step has stays `400`. `GET /descriptions` and `trace_flow` (MCP, with `ingress`) report `descriptions.detached: [{key, label, source, title, text, author, updatedAt}]`. `PUT` with `moveTo: <step key>` moves a detached note to a current step (`409 STEP_HAS_NOTE` when it is occupied). **New MCP tool `fix_detached_description`** (move or delete; the tool list and [MCP-TOOLS.md](MCP-TOOLS.md), generated by `npm run docs:mcp`, change). Details in [API.md](API.md) "Flow descriptions".
- UI: a flow with detached notes shows a calm chip "N detached step notes" under its header; it opens a list with the old step, the text, "Move to step..." (the most similar step preselected) and "Delete" (confirmed in the row).

## 0.70.0 (2026-11-22): table column widths, Mermaid preview in Edit: table column widths, live Mermaid preview in the editor

- **New `data-w` on `th` / `td` in Notes** (design doc, flow doc): a whole percent 5 to 95; only the first row's cells are used, the other columns share the rest. Dropped when out of range or not an integer, and never kept in comments. Details in [API.md](API.md) (Notes body). A harvester or MCP agent writing a table may set it; nothing breaks without it.
- UI only: tables look the same in Edit and View (full width, same padding and wrapping); columns resize by dragging a border in Edit; a Mermaid block shows a live preview under it in Edit (debounced, with the error and its line when it does not parse, Hide / Show toggle). The preview is not part of the document.

## 0.69.1 (2026-11-22): design doc wide text, resizable index

- UI only: the design doc page uses the full window width for the text; the index is resizable (drag its left edge, 140-480px, double-click resets), can be hidden to a slim rail, and starts hidden under 1100px. Kept per viewer in the browser.

## 0.69.0 (2026-11-22): Mermaid diagrams in Notes, table limits per table + warnings

- A code block with `data-lang="mermaid"` (or `<code class="language-mermaid">`) in a Notes document, the design doc or a flow doc is drawn as a diagram in the reader, with a Diagram | Source toggle. `data-lang` on `pre` and `language-<token>` on `code` now survive the sanitizer (before they were stripped); nothing else changes, an ordinary code block stays code. Contract in API.md next to the Notes rules. The editor keeps the source; "Mermaid diagram" in the insert menu now writes `data-lang="mermaid"`. Mermaid 11.4.1 is vendored in `web/vendor/mermaid/` (the one dependency exception) and loaded lazily.
- **Fix: table limits are per table.** The sanitizer counted the 50-row and 20-column limits over the whole document, so after 50 `<tr>` in total every later row of a long design doc was silently dropped. Rows are now counted per table (a nested table counts on its own) and columns per row. Notes writes (`PUT /api/envs/:env/notes`, `POST .../notes/restore`, MCP `set_notes`) that lose rows or cells to the limits still succeed and now answer `warnings: [{code: "TABLE_ROWS_TRUNCATED" | "TABLE_COLS_TRUNCATED", table, kept, dropped}]` ([API.md](API.md) "Notes per flow"). Comments are cut the same way without a warning.

## 0.68.0 (2026-11-21): frame 34, one type field, additive migration 021: one `type` field for components (CR frame 34, 0.68.0)

- **New optional `service.type`** (manifest, top level next to `kind`; `component` design edit `type`; schema `type`): what the component is, a generic type (`service`, `idp`, `vault`, `database`, `cache`, `queue`, `topic`, `storage`, `search`, `function`, `container`, `gateway`, `cdn`, `workflow`) or a specific one with a generic parent (`auth0`, `hashicorp-vault`, `postgres`, `redis`, `aws-sqs`, `kubernetes`, ...: 27 in all, listed in API.md "Component types" and `core/component-types.ts`). It picks the logo. Send it instead of `details.icon` and `details.product`.
- **Old fields still work.** `details.icon` and `details.product` are deprecated (schema `deprecated: true`) but still accepted: nothing is refused that was accepted before. A built-in `details.icon` and no `type` is read as the type (`vault` -> `hashicorp-vault`); ingest, import and draft ops also add the `type` (additive: the icon and product are kept as sent). A custom SVG / data-URL icon and the product text are no longer displayed. An unknown `type` value is accepted and stored, and reads as `service`. Resolution order: `type`, legacy icon, `kind` (`lambda` -> `aws-lambda`, `gateway` -> `aws-api-gateway`), `service`.
- **Migration `021_component_type.sql` (additive, backup `<db>.pre-021.bak`)**: adds `type` to stored service headers (snapshots and draft ops) that have a built-in `details.icon` and no `type`. It never removes or changes `details.icon`, `details.product`, custom icons, or subsystem items (their own `icon` key is untouched). **Rollback safety**: because the old fields remain, an older server (0.67.0) renders the same data from them; it ignores `type` (its schema allows the field only from 0.68.0 on, so do not send `type` in manifests to a 0.67.0 server: it answers 422).
- **Output**: `GET /services`, `GET /services/:service`, MCP `list_services` and `get_service` add `type` (resolved id), `typeSource` (`declared` | `legacy-icon` | `kind` | `default`) and `declaredType` when the stored value differs; System map nodes carry `type`. New `422 BAD_TYPE` for a `component` edit with a `type` outside the catalogue (the other write paths store any string).
- **MCP hash moves** (`edit_design` takes `type`; `list_services` / `get_service` descriptions). 
- `scripts/type-report.ts` (read-only, `FLOW_DB`): lists per environment the components that still rely on the legacy fields ([OPERATIONS.md](OPERATIONS.md)).
- UI: a typed head (specific or generic) and stores and channels show a large centred logo with the name only; the Info pane has one Type row ("IDP · Auth0") with a two-step picker in Edit; the hover card shows the same Type; generic icons swap Light / Dark with the theme.

## 0.67.0 (2026-11-21): head click opens info, ⋮ menu, hover card

- Lifeline heads (UI only): a click or Enter on a component head opens its info pane (it no longer falls through to the menu); the menu is the new ⋮ button at the head's right edge (shown on hover or focus, always on touch) and right-click. Hovering a head for 400 ms, or focusing it, shows a card with the name, Type and the first `about` section (else `description`, else "No description yet"). Nothing for harvesters to change; give a component an `about` to see it.

## 0.66.3 (2026-11-20): #148 icon heads show logo + name only

- #148 follow-up (UI only): a head with its own icon (`details.icon`) shows only the logo and the name, never a type or "service" sub line (the logo identifies the component). "service" stays on heads without an icon. The info pane Type row is unchanged.

## 0.66.2 (2026-11-20): #148 follow-up, compact icon heads + auto lane width

- #148 follow-up (UI only): a large-icon head (one with `details.icon`) shows just the name under the logo, and keeps the word "service" under it only when no specific type is known; when one is (`details.runtime`, or a gateway / lambda / infra / client-app kind) the type line is dropped. The product (`details.product`) is no longer drawn in the head. The info pane has a Type row (the runtime or kind, else "Service") and a Product row. Lane width is now automatic: every head in a lane shares one width, the longest head name on one line, between today's 138 px and 238 px (`COL_AUTO_MAX`); a longer name wraps. Squeeze and Fit still narrow it. The `lo-hi-vault` demo sample is now kind `infra`.

## 0.66.1 (2026-11-19): #148 large head icons

- #148 (UI, plus one optional field): a lifeline head whose component has its own icon (`service.details.icon`, #144) draws the logo large (30 px, centred at the top of the head, scaled down in a narrow head) with the name centred under it, and the grey product line under that. The head box grows to fit; store, channel, lambda and gateway heads (their kind's small icon) and heads without an icon are unchanged. **New optional field, not breaking:** `service.details.product` (string, up to 80 characters, e.g. `HashiCorp Vault`), the product line. System map: no change (its nodes are small circles and the subsystem boxes list components as rows). Demo: env `lifeline-order`, flow `lo-hi-api` (see [DEMOS.md](DEMOS.md)).

## 0.66.0 (2026-11-19): arrow notation, async open head, returns name their call (frame 33)

- Flows (UI, frame 33): arrow notation. Sync is a solid line with a filled head; async (a call with mode async, with or without a bar, and a publish hop) is a solid line with an open head, never dashed, and its step number carries a bolt; a return is a dashed line with an open head and an outlined "↩N" tile naming the step it answers, in the colour of that call's transport. The word "return" is no longer drawn: a return keeps its label only when it is a status or payload name other than ok or empty. An async call never gets a return (a fire-and-forget keeps its stop bar). The legend in the caption bar (and the floating chip) gains Sync, Async, Return and "↩4 answers call 4"; Read and Write show only when the lane has data-store arrows. Hover titles say sync or async. No data change.
- Mermaid export (no change needed): it already writes sync as `->>`, async as `-)` and a return as `-->>`.

## 0.65.0 (2026-11-19): component icons (CR #144)

- **New optional field, not breaking:** `service.details.icon` on a manifest header (and `icon` on the `component` form of `edit_design` / `POST .../edits`). The component's logo, drawn beside its name in the sequence view, the System map and the Info pane. A value is one of the built-in names (`vault`, `auth0`, `kafka`, `mongodb`, `redis`, `postgres`, `mysql`, `elasticsearch`, `rabbitmq`, `aws-lambda`, `aws-sqs`, `aws-sns`, `aws-s3`, `aws-dynamodb`, `aws-eventbridge`, `aws-api-gateway`, `aws-ec2`, `aws-ecs`, `aws-eks`, `aws-step-functions`, `aws-rds`, `aws-elasticache`, `aws-cloudfront`, `aws-kinesis`, `aws-cognito`, `aws-kms`, `aws-secrets-manager`, `aws-iam`), an `<svg ...>...</svg>` string, or a `data:image/...` URL; at most 16 KB. An SVG with `<script>`, an `on...=` attribute or an external `href` / `url()` is refused: `422 BAD_ICON` (the message lists the built-ins; on a manifest, `service.details.icon`; over 16384 characters the schema check answers `422 INVALID`). `null` or `''` on the edit form clears it. Left out on a delta: kept. Details in [API.md](API.md#component-icons-cr-144).
- UI: the Info pane has an Icon row with a picker (search, built-in set, custom SVG, None) in Edit with a draft. The official vendor marks replace the hand-drawn MySQL and Elasticsearch icons; `kafka`, `vault`, `auth0` and 16 more AWS services are new files in `web/icons/`. Demo: env `lifeline-order`, flow `lo-ic-api` (see [DEMOS.md](DEMOS.md)).

## 0.64.4 (2026-11-19): async client-app bars (#147), zoom footer gap

- Fix #147 (UI only): in the sequence view a caller nobody waits on (a client app's entry bar, or a bar entered by an async call) ends its bar when deferred async work starts; a later call back into it opens a new bar at level 0 instead of nesting in the finished one. Sync entries keep their bar open.
- Flows (UI only): a footer gap under the diagram, so the floating zoom control (and the legend chip) never covers the last arrows and return lines; Fit leaves the gap out of its height.

## 0.64.3 (2026-11-19)

- Fix #146 (UI only): in Colour by Domain a client app and an infra component that belong to a group take their family shade (head stripe, bars, lifeline, system map ring) like any other component; a client app keeps a dashed head outline. Components in no group and Component mode stay neutral; a manual colour still wins.

## 0.64.2 (2026-11-19): sequence view with order By subsystem (#141, #142, #143, #145)

- Fix #141, #142, #143, #145 (UI only, no API or schema change): with order By subsystem a callee reached from two components is one lifeline when the arrows do not cross in the drawn order (no spurious "called again" column); Squeeze folds never span two subsystem bands (each band keeps its own fold); a store or channel whose owner is not in the flow is banded with the component it sits next to and placed right after that first accessor, inside its band, so a band never appears twice (#145). Order By call order is unchanged.

## 0.64.1 (2026-11-19): store next to its first accessor (#139), one hue per domain and entry channel in its owner's colour (#140)

- Fix #139 (UI and Mermaid export, no API change): with order By subsystem, a data store whose owning component is not in the flow sits right after the first component that calls it (it used to fall to the far end); a channel whose owner is not in the flow sits next to its first sender. An owner that is in the flow still wins; `order=calls` is unchanged.
- Fix #140 (UI; additive): domain colours keep the domain hue (every shade within 10 degrees however many subsystems a domain has; lightness and chroma vary instead). A flow that starts at a queue labels its first column "Entry" (or "Entry · <owner's subsystem>") and takes the declaring component's colour. The `entry` message of `GET /trace` / `trace_flow` carries `entryOwner` (the component that declares the queue) when there is one.

## 0.64.0 (2026-11-19): domain colour families (frame 31), MCP reader tools (flows_through, neighbours, open ends, drivers report, version)

- MCP reader parity with the web app (additive, no change for existing callers; MCP only, no REST change). New tools `flows_through` and `neighbours` (same data as `GET /flows-through` and `GET /neighbours`). `list_entry_points` rows with coverage carry `openEnds: {own, called: null}`, and `summary: true` wraps them as `{rows, traced: {full, total, reported}}`. `trace_flow` carries `openEnds: {own, called, sites}`. `list_clients` takes `report: 'drivers' | 'markdown'` (the Drivers view model, or its Markdown report). `whoami` returns the server `version`. See API.md "MCP".
- UI only, frame 31: domain colour families. In an environment with groups, each top-level group (domain) gets one hue and its subsystems and components are close shades of it: header stripe, activation bars and step dots take the component's shade, the lifeline and both band rows the domain's / subsystem's colour; the system map colours its nodes and subsystem regions the same way. New View option "Colour by: Domain | Component" (default Domain with groups; Component is the old per-component colour). A component's Info pane has a Colour row: "Family (auto)" or a palette slot, marked with a diamond on its header and map node. Both choices are per viewer (browser storage). No API, schema or MCP change.

## 0.63.0 (2026-11-19): lifelines ordered by subsystem with an Order toggle (#138), RPC carrier in the Info panel (#137)

- Fix #137 (additive): an egress with `transport: "rpc"` may send `details.carrier` (how it travels, `http`) and `details.via` (the library, `saferxlib`). Trace messages (`GET /trace`, MCP `trace_flow`) carry `carrier`, `carrierVia` (not `via`: that is the wrapper hops) and `carrierAt` (`POST /internal/rpc` when the target is an http ingress on that path); `get_call` / `GET /call` carry `egress.carrier` and `egress.via`; `get_endpoint_info` carries `rpcCalled {text, callers[{service, egress, carrier?, via?}]}`. The UI keeps the `rpc` chip and arrow and adds "Transport: RPC over HTTP (POST /internal/rpc on <service>, via <lib>)" to the step Info and "Called as RPC over HTTP by N callers" to the receiving endpoint. No carrier: "RPC (carrier unknown)". No schema change.
- Fix #138 (additive, no schema change): lifelines of the sequence view and of the Mermaid export are grouped by subsystem instead of first appearance. New optional `order=subsystem|calls` on `GET /api/envs/:env/trace` and `/flows/mermaid`, and `order` on MCP `trace_flow` and `export_mermaid` (default `subsystem`; `calls` is the old first-appearance order; the two are identical where no component has a `groupPath`). The View menu gets "Order: By subsystem | By call order" (URL `order=calls`). A Mermaid import still reads the participants in any order.

## 0.62.1 (2026-11-19): Invite people on the Users page (#134 follow-up)

- #134 follow-up: Invite people button on the Users page (admin, cognito); the Users subtitle fits cognito.

## 0.62.0 (2026-11-18): Invite people (#134), calm open ends (#135), store collection cards (#136), ingress fixes (#132), Drivers unresolved rows (#133)

- CR #134 (additive, cognito mode only): admin page "Invite people" in the user menu. `POST /api/admin/invites {emails, resend?}` and `GET /api/admin/invites` (admin only; `404` with `FLOW_AUTH=off`) call Cognito AdminCreateUser / ListUsers with a built-in SigV4 client. New optional env `FLOW_COGNITO_USER_POOL_ID` (else derived from `FLOW_COGNITO_ISSUER`); the stack gives the instance role the three cognito-idp actions on its pool (existing deployments: update `flows-bootstrap.yaml` first). See API.md "Accounts, tokens and access".
- #133 (UI and export only): Drivers > Unresolved states what its rows are. The CSV export gains columns `resource id` and `field` (before `filter`, which moves to the end) and fills `resources` (1) on unresolved rows, so one unresolved client per collection is told apart. The Markdown report groups unresolved rows per component and reason with a resource list.
- CR #132 (additive, no schema break): an `ingress` may carry `fixes: [{group_id, arm, source?, literal?}]`, the same shape as a step's `fixes`, holding for the whole walk from that ingress. For an API Gateway Lambda with one ingress per route on a shared router handler: declare the route `switch` as one alternatives group and let each route ingress fix its own arm, so each route's flow shows only its arm. A nearer step-level fix of the same group wins. Dry-run contract: `ingress-fix-unknown-group`, `ingress-fix-unknown-arm` (errors), `ingress-fix-unreached-group` (warning). See HARVESTER-GUIDE "Ingress fixes".
- CR #136 (UI only, no API change): the store panel of a data store the flow touches in several collections (Mongo) or keys (Redis) shows one collapsible card per collection or key, collapsed by default, one open at a time. An open card keeps its header and its Calls / Schema (Redis: Calls / Key) tabs pinned. The Schema tab is a readable field tree built from the schema you already push (`/stores` schemas, JSON Schema or the manual `{fields}` shape); fields the flow touches get a dot.
- #135 (UI only, no data change): the yellow "incomplete · N blocked" chip is now a neutral "N open ends" chip. The Flows list counts a flow's own service only; the trace header says "N open ends · M in called services", counting distinct call sites. Counting is by distinct call site, never by repeated step or message; the list's N is the flow's own service (`coverage.blocked`), the header's N uses the same basis. An unknown detail field without `gap: true` stays on the step as "unknown: ..." and is not an open end. The Flows list shows "X of Y flows fully traced (P%)". New per-viewer View setting "Show coverage warnings" (default on) hides the chips.

## 0.61.2 (2026-11-17): SNS -> consumer subscription filter (#131)

- #131 (additive, no schema break): a binding whose `to` is the bindKey of a service **ingress** (not a queue) filters what that ingress receives, exactly like topic -> queue `events` filters. For a direct SNS -> Lambda subscription send `{id, from: "sns:<topic>", to: "<the ingress bindKey>", events: [...], filter?: {raw policy}}` in the consumer's manifest, or as a draft op `upsert bind:<consumer>/<id>` (also in import plans). `to` may equal `from`; when several services share that key the binding targets the ingress of the service that declares it. Before: every event published on the topic was delivered to the ingress (the binding was ignored on the direct key link) and the ones it has no handler for were drawn as "-> no handler". An `sns:` ingress with no such binding is unchanged. Harvester guide: "SNS -> Lambda directly".

## 0.61.1 (2026-11-17): Drivers view export (CSV, Markdown report) and data fallback

- Drivers view (UI): a link to a store type with no client data in this env (`store=mongodb` on an env with only Redis) opens the type that has data (most components) with the notice "No MongoDB driver data in <env>; showing Redis." and `store=` is rewritten in the URL; clicking a dimmed type still shows the empty state, which now offers "Show Redis · N components" and, when the env has no driver data at all, "Open in <env>" links to the envs that have. The Drivers tab is always shown (count "no data").
- Drivers export (additive): `GET /api/envs/:env/clients/drivers.csv` and `.md` (query `store=` a store type, default all; `q=` the view's query, e.g. `mongoose%20%3C%206`; `mixed=1`). CSV: one row per component x package x version (columns env, store type, package, version, major, lag, newest major in env, component, resources, ops read/write/total, via, status, candidates, reason, filter), unresolved entries as `status=unresolved` rows. `.md`: a report with verdict, one table per package, mixed majors, unresolved. The Drivers tab has the same as an Export menu (built in the browser, also in the static preview).

## 0.61.0 (2026-11-17): Inventory Drivers view (#130)

- #130 Drivers view (UI, plus additive fields): Inventory gets a `Drivers` tab (`#/inventory?tab=drivers&store=redis&q=mongoose%20%3C%206`) and the component page a "Drivers" section: store type, package, version, with the components, resources and operations on each, the newest major in use as baseline, amber and red lag marks with text, mixed majors, and unresolved entries (with candidates) in their own section. A query box takes `mongoose < 6`, `redis 3`, `v3`, `3.x`, `>= 4 < 5`, an exact version or a component name.
- `GET /api/envs/:env/clients` rows (and MCP `list_clients`, `get_store` `clients`) add `ops: {read, write, total}`, `candidates: {field: [value]}` and `plain: {field: sentence}` (the `candidates` and `plain` of the harvester's `unresolved` what=client). No endpoint was added: the view is computed in the browser (`core/drivers.ts`, `core/versions.ts`).
- Harvesters: `unresolved` what=client may now carry `candidates` (e.g. `detail: "driver.package"`, `reason: "ambiguous_client_path"`, `candidates: ["p81-mongo-client", "saferx-dbapi"]`) and `plain`. Schema description and HARVESTER-GUIDE updated; the shape was already allowed. Mongo driver entries (mongodb, mongoose, typeorm, p81-mongo-client) use the same `client` shape as Redis.

## 0.60.1 (2026-11-17): fixes #127 #128

- Fix #127 (UI only): in a flow with Group by subsystem, the caller's subsystem is ranked first so its other components sit right after column 0 under one band, and a band over one lane is as wide as its label needs (the gaps beside it widen) instead of ending in an ellipsis.
- Fix #128 (UI only): The async list and the call bar no longer stop at a fixed width (1180 / 1400 px): the diagram box follows the Info panel both ways. Scrollbars of the diagram and of the async cards are always drawn, so a wide nested diagram can be reached. Fit and zoom act on the active diagram only (the tab's own, or the card last pressed in or expanded), and each card keeps its own scale. Not done: the parent flow as a card (index 0), which needs a mockup.

## 0.60.0 (2026-11-17): either/or frames in Simple, if/else arms in Full (#126 #115)

- Fix #126: `detail=simple` keeps either/or arms as alt frames instead of flattening them. Messages of a decision's arms carry `alt` (`{group, branch, of, condition}`, the shape External already uses), the Mermaid export writes `alt <cond>` / `else <cond>` / `end`, and calls in different arms are never merged into one `*N` arrow. Still no `decisions` / `choose` in a Simple trace (`flattened` counts the decisions). Only choices become frames (`alt` groups and `alternatives`), not loops or opts; a frame with one arm left in the view is dropped.
- Fix #115: the Mermaid export with `detail=full` draws every arm of an either/or decision by default (as if `choose=*:both`; an explicit `choose` or `*` still wins; the trace API's `detail=full` still defaults to the first arm, External keeps it too). Frame label = the guard's text (`alt config.get('x')`), the guard's `file:line` a `%% guard:` comment, each other arm `else <arm label>`. In `detail=simple` the folded row of one store that holds a read and a write (`*2 find, deleteMany`) has `dbGroup.access` `read_write` and the web lane draws it as a write, no longer as a read. The web Full view starts every decision on "All" (the URL's `ch=` is written against that default in Full).

## 0.59.3 (2026-11-17): fixes #122 #123 #124

- Fix #122: the spark (new) and ring (changed) marks now show on store heads of a flow (the trace's resource steps carry the additive `resAnchor`, `res:<service>/<id>`), on the "N folded" box when a hidden lane is marked, and when animations are frozen or reduced (the mark stays visible, static).
- Fix #123: the store panel on a collection head says what this flow does with that collection ("This flow touches NetworkDevice in 1 of 17 steps (2 calls: 13.1, 13.2). It touches 4 collections of p81 in all: ..."), with the other collections as links, and each collection card has a "Schema" button that opens its DDL table. Field colouring by read / write / delete (the comments on #123) is not done yet.
- Fix #124: store schemas are drawn as a DDL table (Field, Type, Required; nested fields indented; indexes in their own table); JSON Schema and the manual `{fields, indexes}` shape both. `doc`, `incomplete`, `$comment` and other non-DDL keys go to a "Source & notes" block under it, "Raw JSON" stays behind the toggle. **Additive:** `POST /schemas` (bulk, `dryRun` too), `PUT /schemas/:source/:key` and MCP `load_schemas` answer `warnings: [{code: 'schema-not-ddl', key, source, message}]` for a schema of neither shape; it is stored all the same. See API.md "Data-store schemas".

## 0.59.2 (2026-11-17): fixes #120 #121 #117

UI and trace order only (no schema or API change). **Fix #120:** a sync call whose callee has steps is drawn call, callee steps, then the dashed return, also when the call sits in the work of an async consumer (the Mermaid export and the Flows lane closed it at the callee's first step). **Fix #121:** the work of an async consumer is drawn in the frame of the step that triggers it (after that frame's remaining steps, inside the same loop/opt, as a sync call is); a trigger outside any frame is drawn before the next frame opens. It is no longer drawn inside the last, unrelated frame of the function; the order of `messages` changes only for functions that have frames and an async step. **Fix #117:** when the entry's only caller is a client app that is also a later push target, the trace has one lifeline for it (`client`); with several callers the push target stays its own lifeline.

## 0.59.1 (2026-11-17): fixes #125 #119 #118

- Fix #125: `infra/deploy.sh` masks both `OriginSecret` and `PreAuthPassword` in the echoed command (the sed lacked the `g` flag).
- Fix #119: a draft with an imported component (or a reference callee) now applies. An imported endpoint whose handler function is not in the design (a reference, by design) no longer fails apply with 'broken internal references'; the reference stays a reference (no stub function is written). Import ops are unchanged.
- Fix #118: `GET /api/envs/:env/drafts/:slug` also answers `closedBy` and `changelogId` (the apply's summary row). UI: a page whose draft was applied or discarded elsewhere, and a `draft=<slug>` link to such a draft, open the environment normally with a read-only notice ("Draft x was applied ...") instead of the draft bar or an error; Apply, Edit and Discard are gone.

## 0.59.0 (2026-11-16): export and import a whole environment

New: `GET /api/envs/:env/export` (owner or admin; design environments only) returns one JSON bundle `{format: 'flow-mapper-env', formatVersion: 1, appVersion, schemaVersion, exportedAt, env, users, tables}`; `POST /api/envs/import?as=<name>&owner=<user id or email, admin only>&dryRun=1` creates a private design environment from it (201 `{env, counts, warnings}`; `dryRun` answers 200 and writes nothing). Errors: `400 BAD_FORMAT`, `409 SCHEMA_NEWER`, `409 ENV_EXISTS`. Ids are re-keyed, people are matched by exact email only. See API.md "Export and import an environment".

## 0.58.3 (2026-11-16): resizable call card

UI only: the call card is resizable. Drag the border above it (or focus it and press ArrowUp / ArrowDown; double-click resets); the diagram takes what is left, and the height is remembered.

## 0.58.2 (2026-11-16): Call card keeps its state when stepping

UI only (fix): the call card no longer closes when you step with View > Hide text on; it opens or closes only when you click its chevron or header, and the choice is kept.

## 0.58.1 (2026-11-16)

UI only: the collapse control of the call card and of the flow doc pane is a bordered chevron button at the start of the header (up = expanded, down = collapsed; the header row toggles too); the call note's Edit is a coloured button in the card header; the step pencils are larger and accent-coloured.

## 0.58.0 (2026-11-16): Rich call notes, text size, client-app callers (#116)

- **Fix #116: the client app is the caller of an entry ingress it calls.** No schema change: when a `client-app` service has an egress whose bindKey matches an entry ingress (socket, or http with `entryPoint: true`), `GET /trace` names it: the `entry` message and the `client` participant carry `callers: [<client-app names>]`, and the participant label is the first name plus `+N` (none: `client` as before). `GET /entry-points` items carry `callers` (omitted when empty), `GET /endpoints/:service/*ingress` carries `callers: []`. The egress was already matched (never dangling); the ingress stays an entry point and is never a hop. UI: the caller head is the client app, Flows shows "from <name>", the endpoint panel lists the Callers.
- MCP / REST: a call note is a full rich document. `set_notes` with `call` takes `html` (the whole body: headings, lists, tables, code, links, callouts `key|watch|risk`) and still takes `{body, contract, watch}` (written into the usual shape); `body` is no longer required when `html` is given. `get_notes` with `call` returns `html` plus the derived `call: {what, contract, first, risk, watch: {on, text}, other}`; `watch.on` is true when the body holds a Watch callout (even an empty one). The length limit is 12,000 characters of text for the whole note (was 2,000 / 500 / 500 per field).
- UI: the call card is edited with the flow doc's editor (toolbar, `/` menu, callouts) and read as a full document; A- / A / A+ text size on the call card, the flow doc pane and the design doc.

## 0.57.0 (2026-11-16): Collapsible call notes and flow doc
- UI only. The call notes bar and the flow doc pane are collapsible cards: shown and expanded by default, header always visible with a chevron, the × is gone. View > Descriptions hides them to a one-line "hidden · Show". Hidden prefs from the old × are reset once; wide screens cap the card width.

## 0.56.1 (2026-11-16): Call notes hover
- Hovering anywhere near an arrow (not only its label) previews that call in the Call bar; empty diagram space keeps the previewed call, leaving the diagram or clicking returns to the chosen step.

## 0.56.0 (2026-11-16): Call notes (frame 28 stage 4)

- **Call notes.** A description of one CALL, kept once and shown in every flow that uses it (HLD: describe an API once). Stored in the Notes storage (`flow_notes`, versions, History; no migration) under the anchor `call:<from>|<to>|<op>`: `from` / `to` are the names the step shows (service, queue, data store) and `op` its label (`GET /products/{id}/reviews`, `find · reviews`); a `|` or `%` in a name is written `%7C` / `%25`. The body is the Notes subset: `<h2>What it does</h2><p>…</p><h2>Contract</h2><p>one line</p><div data-callout="watch"><p>…</p></div>` (the Watch callout makes the step show a `!` on the diagram). Limits: what 2,000, contract 500, watch 500 characters (`422`).
- **REST.** `GET` / `PUT /api/envs/:env/notes?anchor=call:…` (and `/history`, `/restore`) take a call anchor, with the same access rules as flow notes; no flow is checked. New `GET /api/envs/:env/notes/calls` -> `{<anchor>: {version, body}}` for every call note with content (one request for the diagram's markers). `notes/index` lists flows only.
- **MCP.** `get_notes` / `set_notes` take `call: {from, to, op}` (instead of `service` + `ingress` / `doc`). `set_notes`: `body` is "What it does", plus `contract` and `watch` (text; empty = no watch); `get_notes` answers also `call: {what, contract, watch: {on, text}}`.
- Seed: `samples/notes/sub-bands.json` items with `call: {from, to, op, what, contract, watch}` (the sub-bands reviews flow, steps 1 and 2).
- UI: the caption bar under the diagram ("Call notes" in View > Descriptions) shows the call card; hovering an arrow previews its call; markers on the diagram; Edit mode adds "Add call description". Fix: "About this flow" shows the flow doc's Purpose when the flow has no description of its own, and no longer scrolls sideways.

## 0.55.0 (2026-11-16): Design doc and flow doc (frame 28 stages 2+3)

Design doc and flow doc (frame 28, stages 2 and 3).

- **Design doc (stage 2).** A new page "Design doc" (left nav, `#/design-doc`) holds one rich document per environment, a page "like Confluence": no length limit you will meet (a safety cap of 1,000,000 characters), a sticky "On this page" outline, View | Edit, History. Storage is the Notes table with the anchor `env` (no migration): `GET/PUT /api/envs/:env/notes?anchor=env`, `GET .../notes/history?anchor=env`, `POST .../notes/restore` with `anchor: "env"`. Versions, `baseVersion` / `409 STALE_NOTES`, restore and the `notes.updated` event work as for a flow's Notes. Access is the Notes rule: a sealed environment takes it from every reader, a design needs editor rights (a viewer reads), a hidden environment is 404. A book icon docks the document in the right column of Flows and System map (a tab next to the detail pane, resizable, remembered per viewer and per environment).
- **Sanitizer (`sanitize(html, { notes: true })`, used for every Notes document).** `h1` now stays `h1` (it was `h2`; h3 to h6 are `h3`). New: a Mermaid block `<pre data-mermaid="1">` (source as text; the app shows the source, it has no Mermaid renderer), reference chips `<span data-ref="svc:<service>">`, `data-ref="flow:<service>/<ingress>"`, `data-ref="step:<service>/<ingress>#<n>"` (any other value drops the chip), and callouts `<div data-callout="key|watch|risk" data-step="N">` (top-level blocks, one step, no nesting). Scripts, `on*` attributes, `javascript:` URLs and styles stay out. `MAX_NOTES` is 1,000,000 characters (was 100,000).
- **Flow doc (stage 3).** A flow's Notes are its "Flow doc" in the bottom pane (FLOW label, outline, Edit, History, Hide). Callouts (Key step, Watch, Risk, `div[data-callout][data-step]`) put a badge on their step in the diagram: a star for a step with a Key step, else an exclamation mark (Risk over Watch). Hovering a callout outlines its step band, pressing a badge scrolls to the callout. In Edit, clicking a step number offers Key step / Watch / Risk and adds the callout for that step. The pane's X or the note icon on the active tab hides the doc (no pane, no border); View > Descriptions > Flow doc removes the icon too; the badges stay in both cases. Old plain notes show as the document body, unchanged. No API change: callouts are part of the Notes body.
- Seed: `samples/notes/sub-bands.json` (a design doc and a flow doc for `sub-bands`; an item with `"doc": "env"` is the design doc). MCP `get_notes` / `set_notes` are unchanged (flow notes only).

## 0.54.0 (2026-11-15): Flows page in two thin rows (frame 28 stage 1)

- UI only: two thin rows replace the header above the diagram (about 56px from the top of the page to the diagram, was about 215). Row 1: the flow tabs with the environment / design pill at the right end (its menu holds Published and Share, Baseline / prod now, "from prod", Drafts). Row 2: Inside | Full, Simple | External | Full, the step player, View ▾, a ⋯ menu (Export, Import, Edit flow, links, Full screen), full screen, and View | Edit at the right end. Gone: the Collapse button (and the H key), the big title, "Name this flow" (rename on the tab: pencil or double-click), the repeated entry id (the active tab shows it while there is room), "About this flow" (the (i) on the tab), the line "Simple: each external call once..." (the tooltip of Simple), and the old step bar.
- View ▾ holds every display option (group by subsystem, data stores, frontier, one arrow per target, squeeze, transport hints, depth, step details, text size, hide text) and a new Descriptions section (Call notes, Legend). A count shows how many differ from their defaults. Same storage and URL params as before.
- The step's call line and description are a caption bar under the diagram that follows the step; Edit step is its pencil; the Read / Write legend sits at its right. Both can be hidden in View ▾ > Descriptions. Zoom floats on the diagram, bottom left.
- The tab row folds what does not fit into "N more" (the active tab is never hidden); below 760px the two segments become one dropdown. The right detail pane pushes the diagram at every width and collapses to a 28px strip (title written top to bottom, close still works, state remembered). The Flows list never collapses by itself.

## 0.53.1 (2026-11-15): Flows list strip, bugs without an env under cognito

- UI: the Flows entry list no longer disappears when a side pane (message, data store, drill-down) opens; it shows as its collapsed band, can be expanded meanwhile, and returns to its previous state when the pane closes (the saved collapse choice is not changed). The collapsed list is now a 30px vertical strip along the menu bar reading "Flows · <open flow>" (the flow's name, else service · entry); one click expands it. It replaces the "Flows" button in the tab row.
- Fix (cognito mode): `report_bug` (MCP) and `POST /api/bugs` without `env` no longer fail with `NOT_FOUND: bug N not found` for a non-admin. A bug with no env (stored as `default`), or whose `env` label is not an existing environment, is not env-scoped: its reporter, other users and admins all see it in lists and by id. A bug on a real env the caller cannot read stays hidden. REST behaviour and stored rows are unchanged.

## 0.53.0 (2026-11-15): agent onboarding docs, env required on MCP tools

- **Breaking for MCP clients: `env` has no default.** Every MCP tool that takes `env` now requires it; a missing or empty `env` is an error (`BAD_REQUEST: env is required: pass one of your environments (a, b, c); there is no default`, the list holds the envs the token's user can read). Before, it silently meant `default`. Affected: every tool with an `env` argument (see [MCP-TOOLS.md](MCP-TOOLS.md), argument marked `*`); `report_bug` keeps `env` optional (a label) and `list_mentions` keeps it as an optional filter. `tools/list` now shows `env` in `required`. **REST and `POST /api/ingest` are unchanged** (manifests still name their env, `default` when omitted).
- New agent docs: [AGENTS.md](../AGENTS.md) (entry point for design agents), [DESIGN-FROM-SCRATCH.md](DESIGN-FROM-SCRATCH.md) (HLD/LLD with a worked example), [MCP-TOOLS.md](MCP-TOOLS.md) (tool catalogue generated by `npm run docs:mcp`; a test fails when it is stale). The MCP `initialize` instructions now point design agents at AGENTS.md and summarise the loop.

## 0.52.0 (2026-11-15): accounts, ownership, sharing

- **Auth is opt-in: `FLOW_AUTH=off` (the default) changes nothing.** A server run with `FLOW_AUTH=cognito` needs a credential on every `/api/*` and `/mcp` call, otherwise **401** (`UNAUTHENTICATED`). Open: `/healthz`, `/api/version`, `/api/me`, `/auth/*` and the web UI files.
- **Harvesters and importers on a cognito server: send `Authorization: Bearer fm_...`.** A person creates the token under Tokens in the UI (optional expiry 30, 90 or 365 days; default never); an admin ticks Harvester for a harvester token. Wrong, revoked or unknown: 401 `TOKEN_INVALID`. Past its expiry: 401 `TOKEN_EXPIRED`, the message names the token and says to create a new one. A bearer call needs no CSRF header.
- **Ingest (`POST /api/ingest`, DTOs, event DTOs, schemas, Redis keys) into a sealed env needs a token with the harvester scope**, otherwise **403 `SEALED`**. Dry runs (`?dryRun=1`) need none. The same applies to the MCP tools `ingest_manifest`, `load_dtos` and `load_schemas`. Annotations (descriptions, comments, notes, action items, colour, levels) stay open to everyone signed in.
- **Hidden means 404.** A design env you cannot read is absent from `GET /api/envs`, `/api/envs/meta`, search, entry points, mentions, comments, action items, notes, open questions, bugs linked to it, `GET /api/events` and every MCP tool, and asking for it (or its draft, or a bug about it) by id is `404 NOT_FOUND`, never 403. Readable but not writable: `403 FORBIDDEN`.
- **New design envs (`POST /api/envs`, MCP `create_env`) are private to their creator.** Designs that exist before the upgrade have no owner and stay readable by everyone signed in (only admins edit them until an admin gives one an owner with `PUT /api/envs/:env/access {owner}`). Copying an env needs read access to the source.
- Drafts are private to their author until shared; applying a draft needs editor rights on the env; sharing, publishing and deleting an env need the owner or an admin.
- New: `GET /api/me`, `POST/GET/DELETE /api/tokens`, `GET/PUT /api/envs/:env/access`, `PUT /api/envs/:env/drafts/:slug/share`; `GET /api/envs/meta` and `/api/envs/:env/meta` gain `access` ({ownerId, ownerName, visibility, published, memberCount, role, member}); drafts gain `ownerId` and `shared`. MCP: `whoami`, `share_env`; `list_envs` gains `access`. Changelog rows record the acting user id.
- In cognito mode the signed-in user is the author of comments, notes and action items: `X-Flow-User` and the `author` fields no longer choose who you are. With auth off nothing changes.
- UI: sign-in card, user menu with Tokens, env picker in groups (My designs, Shared with me, Published, Harvested), Share dialog, read-only banner, Tokens page.

## 0.51.3 (2026-11-15)

- hosting: `GET /healthz` (`{ok, version}`, no DB access), `deploy/` (systemd units, Litestream, install and upgrade scripts) and `infra/` (CloudFormation stack, deploy script) for AWS. See [OPERATIONS.md](OPERATIONS.md). No API or manifest change.

## 0.51.2 (2026-11-12)

- UI (#113, round 2): the amber hazard button in the step and store panes opens "Why incomplete" as a balloon under the button (arrow, X, Esc, click outside or the button again closes it) instead of a section at the bottom of the pane.

## 0.51.1 (2026-11-12)

- Flows page (UI, #114, #112): the page head is gone. The entry-point list's own header is the Flows header ("Flows", "N entry points in prod", and its collapse button) and the tab row starts the main column level with it. Collapsed, the list leaves no band at all (width 0): a "Flows · prod" button at the left end of the tab row (aria-expanded false, "Show entry points") reopens it; the choice is stored per browser. The view toolbar sits directly under the tab row, with the "Harvested" line as a small chip and the bar hint behind an (i) icon at its right end ("Inside" / "Full" are the short names of the scope buttons). The minimize-header control is a bold, labelled "Collapse" / "Expand" button at the start of the flow title row; minimized folds only the flow's own header, the toolbar stays, and the 0.50.3 "View" popover is removed.

## 0.51.0 (2026-11-12)

- Simple view, one arrow per target (#109, additive): view option `merge=1` on `GET /api/envs/:env/trace` (with `detail=simple`; off by default, so existing output is unchanged; the web UI sends it unless the viewer unticks "One arrow per target"). Within one activation of a caller, all its calls to one store instance are one arrow (`*N op1, op2`, `dbGroup.calls` lists every member, `dbGroup.flagged` counts members that are blocked or have unknown fields; a blocked member no longer stands alone), and calls into a target that opens nothing of its own are one arrow too (`*3 GET /a, POST /b`, `mergedCalls`, `occurrences`). The merged view carries `blockedAll` so the incomplete badge keeps its count.
- UI: calls between two lifelines of one Squeeze fold column draw an arrow (#111); "Why incomplete" in the step and store panes is a collapsed section behind a hazard button in the pane header (#113).

## 0.50.4 (2026-11-12)

- Flow tab (UI, #107 round 2, #110): the diagram box always fits the window, in the normal view and in Maximize: it is what is left under the header box (45% of the tab at most, it scrolls inside) and above the pane (28% of the window at most), and it owns both scrollbars, so the horizontal one is always in view and the component heads stay pinned while the steps scroll under them. Maximize is the same layout (the tab no longer scrolls). The Notes pane in Maximize still fills the window.

## 0.50.3 (2026-11-12)

- Flow tab (UI, #106 round 2): with the header minimized the page head, the view toolbar and the "Harvested" line are hidden too, so the diagram starts right under the tab row and the strip; the toolbar opens from a "View" button on the strip (a popover). The page-head environment chip stays on one line.

## 0.50.2 (2026-11-12)

- Redis steps on several keys (#108, additive): `details.keys: [{keyIdx, keyTemplate?, dbIndex?, ttlSeconds?, keyVariants?, keyUnresolved?}]` in key order, and `details.keyVariants: string[]` (the callers' spellings of one canonical key; also per entry). `GET /trace` and MCP `trace_flow` messages carry `keys` and `keyVariants`; `keyTemplate`, `dbIndex`, `ttlSeconds`, `keyUnresolved` are filled from `keys[0]` when only `keys[]` is sent. The instance page matches flows through any `keys[]` entry. The interim `multi_key` unresolved is dropped from the message once `keys[]` names the keys; it was never a Link health gap (`what: detail` is not counted). The step Info panel shows each key (own card, registry row) and its variants. Details in API.md "Key fields on resource steps".

## 0.50.1 (2026-11-12)

- Flow tab (UI, #107): the component heads (and the subsystem and sub-subsystem band rows) stay pinned at the top of the diagram while it scrolls, at normal zoom whatever the height of the header above, and in Maximize. Only a zoomed-in head taller than 60% of the view still scrolls away.
- Flow tab (UI, #106): "Minimize header" (chevron in the title row, key `H`) folds the title row, About, mode lines and step bar into one 36px strip with the flow name, step nav `‹ 2/44 ›`, the incomplete badge, Maximize and "Show header". One global choice (`localStorage` `flow-mapper.headMin`).

## 0.50.0 (2026-11-11)

- Flow diagram (UI, #103): a component with a second `groupPath` segment (`platform/gcp`) gets a sub-subsystem band row under the subsystem row (label: the registered `grp:platform/gcp` name, else the segment). `GET /subsystems` also returns, additively, `components[].sub` and `subsystems[].subs`.
- Flow diagram (UI, #104): a topic, queue or exchange column sits in the subsystem (and sub-subsystem) band of the component that declares it. Additive on `GET /trace` and MCP `trace_flow`: a channel participant carries `owner` (the declaring component; a non-infra declarer is preferred, an infra component owns what only infra declares; absent when nobody declares it). Additive on `GET /health` and MCP `link_health`: `items.channelsWithoutOwner` and `totals.channelsWithoutOwner` list channels that components use and none declares (a gap: declare it in the owning component's `channels`).

## 0.49.2 (2026-11-11)

- Demo sample: `order-intake`, `shipping-worker`, `notify-worker` (SQS-to-SQS async chain, direct sqs egress) for the #102 icon and chip. See DEMOS.md.

## 0.49.1 (2026-11-11)

- UI (#102): a flow started by a queue or topic consumer (sqs, amqp, sns, eventbridge) shows the product icon and the transport chip on its trigger column, like the channel column in the parent lane. No API change.

## 0.48.1 (2026-11-11)

- UI (#101, target 0.49.0): the Async flows list under a diagram holds every async flow derived from the flow, recursively and depth first (1, 1.1, 1.1.2, 2), indented by depth with a "from 1" hint. Each row expands its own card without its parent; a card no longer holds its own list, "+N nested ↓" jumps to those rows, and the ↓N tiles (also inside a card) open and scroll to the row. No API change: the rows come from the trace the tab already has. Sample `chain-pipeline` (prod) has a three-level chain.
- UI (#100, target 0.48.1): a nested async card for a leaf flow (no async of its own, e.g. 1.1) is no longer hidden when opened from the Async index.

## 0.48.0 (2026-11-03)

- **Additive (#99, target 0.48.0): socket push into a client app.** A `kind: "client-app"` service may carry socket ingress for the events services push to it (its own code is not harvested): `{id, transport: "socket", bindKey: "socket:<protocol>/<client-app name>/<EVENT>", entryPoint: false, events: ["<EVENT>"], details: {protocol, event, direction: "push"}}`, with no `handler` (the schema no longer requires one for this form; any other ingress still needs it) and `events` as plain names (stored as `{type}`). A service's socket egress with the same `bindKey` links to it by key match (no `unresolved` needed). In a trace the egress is a push arrow into the client app and the flow ends there; such an ingress is not an entry point, not an orphan, and a matched push is not an undelivered event. Older client-app manifests (egress only) stay valid. Send it only once the server is on 0.48.0 (older ones refuse an ingress without `handler`). Demo: `samples/device-push.json`, `samples/demo-device-agent.json`.
- **Additive (#99): events on a gap.** A trace message for an unresolved egress now leads with the event names (egress `events`, else `details.event`; every transport): `NETWORK_ONUPDATE → <detail>`, not repeated when the detail already starts with the event.

## 0.47.0 (2026-11-02)

- **Behaviour change (#97)**: `detail=external` (REST `trace`, MCP `trace_flow`, the UI's External) is now compact: only entry, egress, deliver and resource messages and the arms / decisions / alt frames between them. Internal calls, frontier steps (`origin: 'frontier'`), folded `kind: 'frontier'` markers and problem-only messages (`gap`, `broken`, `unhandled`, `blocked`) are no longer in `messages`, and `frontier=1` no longer changes the result (it did since 0.41.3, #84). Full and Simple are unchanged; `open` still brings a service's internal calls back. The problems stay reported: an External view carries `blockedAll: { sites, n }` (the blocked steps of the full trace) and `coverage` is as before. The UI's Frontier steps checkbox is disabled outside Full.
- **Additive (#98, 0.47.0): REST path parameters.** On a manifest `ingress`, optional `pathParams: [{name, type?, source?: {file, line}}]`, in path order (full and delta ingest; older manifests stay valid). Without it the server derives names from the path placeholders (`{p1}`, `{id}`, `:id`). `GET .../endpoints/:service/:ingress` returns `pathParams` (with a code `link`), and `get_service` carries the field on the ingress. UI: a REST ingress with path parameters and no stored request or response shape shows a "Path parameters" list in Info instead of empty Request/Response boxes. Send `pathParams` only once the server is on 0.47.0 (older ones refuse the unknown field). Demo: `samples/group-paths.json`.

## 0.46.0 (2026-10-28)

- UI only (#95): the flow's Info pill and banner are replaced by one full-width "About this flow" region under the title row. Its header is the toggle (preview and "N related" chip when collapsed); open, it carries Show all, A-/A+, Edit and a "..." menu with "Generate AI description..." (no standing Generate row anywhere). No API, plan or MCP change.

## 0.45.3 (2026-10-28)

- **Additive (#96): `details.coverage.notBlocked`.** Calls into known packages (mongodb, amqplib/RabbitMQ) that the loader does not count as blocked: entries like a `sites` entry (`fn, seq, file, line, call, reason, plain`) plus optional `package`, `label` ("RabbitMQ — not mapped yet"), `source` (string[], the lines the decision was based on) and `transport`. The trace's `coverage.notBlocked` carries them (with `url`); an expanded frontier step of the entry's own service with the same `fn` + `seq` is a `kind: "leaf"` message labelled with `label` and a `notBlocked: {package?, label, transport?}` field, not an `unresolved: ...` gap, and never counted blocked. UI: "Why incomplete" has a "Not a gap" list. No schema change (`details` is free-form); `/entry-points` is unchanged.

## 0.45.2 (2026-10-26)

- **UI fix (#94):** the Flows list card (and the info pane's "Flows through it" rows, the activation-bar tooltip, the one-line description and the step text on the arrows) shows a flow or step description as a plain-text preview: Markdown syntax is stripped (`core/markdown-strip.ts`), the stored text is unchanged. No API change.

## 0.45.1 (2026-10-26)

- **Fix (#93):** saving a flow description in a draft context no longer answers not-found for a flow that exists only in the draft: `PUT /api/envs/:env/descriptions?draft=<slug>` and MCP `set_description` (new optional `draft`) look the flow up in the draft and upsert the record. GET is unchanged.

- UI: the description save sends the open draft (`?draft=`), so editing a draft-only flow's description saves instead of failing (#93).

## 0.45.0 (2026-10-26)

- **UI (#91):** the flow page's description and Related flows move behind one **Info** pill (an inline banner, Markdown description, one-line relation rows); the step panel is full width with A- / A+ (one text size for both descriptions) and Hide text. Step and flow descriptions render **Markdown-lite** (bold, italic, bullets, line breaks, http(s) links), the same as `about`; the stored text is unchanged, and the editor shows it raw. No API change.
- **UI fix (#92):** a repeat marker's "seen at step N" label, its Jump and the Info pane's "Same as step N" use the step number the lane draws, not the message index (`repeatOf` in the API stays the message index; documented in API.md).

## 0.44.0 (2026-10-26)

**Trace, additive (#90): the Simple view.** `GET /api/envs/:env/trace` and MCP `trace_flow` take `detail=simple` (the default stays `external`): each external call once, repeats counted (`label` `*3 get, set`, `occurrences` on the message) or marked (`repeatOf`), every either/or arm shown together (no `decisions`; `flattened: N`), service participants carry `hiddenSteps`. Calls of one caller to one store merge into one #88 row even when not adjacent. `maxMessages` cuts the consolidated view (the canonical trace is built with 4x, at most 4000). New `unfold=<step key>,...` (external and full) copies the first expansion under a repeat marker as sub-steps (`unfoldOf`). Details in [API.md](API.md). UI: the detail switch is Simple, External, Full (Simple is the default; an old stored External stays), the URL always carries `detail=`.

## 0.43.4 (2026-10-26)

**Trace, additive (#90).** An internal call to a function that was already expanded earlier in the same trace (same service, function id, bound values and fixes) is one `kind: "call"` message `<fn> ↩ seen at step N` with `repeatOf: N` (1-based position in `messages` of the first expansion, as for deliveries, #43); its subtree is not expanded again. Reused only when every either/or arm of the earlier expansion is on the later call's path (#82). Repeats do not count toward `maxMessages` (long flows stop being truncated), a call back into an ancestor stays `cycle: true`, and `repeatOf` and the label are renumbered in `detail=external|full` views. Consumers that assumed `repeatOf` only appears on `deliver`/`egress` messages should also accept `call`.

## 0.43.3 (2026-10-25)

UI only: merged store runs can be grouped again from the Info pane (an expanded call's pane lists "Calls in this run" and a "Group the N calls into one arrow again" button); the lane's "⌄ group" control is readable and no longer sits on the return arrow.

## 0.43.2 (2026-10-25)

**Fix #88: consecutive store calls are one node `*N op, op`.** No schema or migration change; Viz-only (the harvester keeps one step per call).
- Trace API / MCP `trace_flow` (`detail=external`, or `group=1`): the run of consecutive resource messages to one store and instance (same function or service, same arm path) is one row labelled `*3 get, hget`: the count, then the distinct operations in order of first use. This replaces `DB: 3 ops (users, devices)` in the lane, the Mermaid export (`detail=external`) and `dbGroup`. A per-step guard (`details.only_when`) and a message that carries `alternatives` (a decision point) no longer split a run (they did before: safer-auth `get`, `hget`, `get` and `tryGetCacheData` `setex`, `setex`, `del` stayed three arrows). A different arm of a decision, an external call or any other visible message still splits.
- `dbGroup` keeps `{count, collections, access, members}` and adds `calls`: each member with `label` (the operation), `store`, `access`, `stepId`, `service`, `fn`, `seq` and, when sent, `keyTemplate`, `dbIndex`, `ttlSeconds`, `keyUnresolved`, `unknown`, `fields`, `onlyWhen`, `canFail`. The row's `onlyWhen` is still the members' guards together.
- UI: a click on the `*N` arrow opens the Info pane (it used to expand the run) with one row per call: its step number `5.1`, the operation, key template (or "key not reported" with the reason), db, TTL, access, guard and `file:line` (a link only for http / https); a `5.1` button opens the run and goes to that call, and "Show the N calls as separate arrows" opens it. The expanded run folds again from its first row, as before. The store panel (#86) now lists a folded run's calls with their own chips `5.1`, `5.2` (the step the diagram draws, then the place in the run); every chip still jumps to the run's row. See `docs/plans/store-panel.md`.
- Demo: `session-gateway` `POST /api/v1/session/validate`.

**Fix #89: activation bars follow `from`.** UI and docs only; the API order is unchanged.
- A message starts inside the bar of the service it comes from, not inside the previous callee's bar because its depth is greater. A caller's next call after a deferred (`mode: async`) internal call used to nest in the callee's bar (a false self-call on the callee, two stacked bars). Demo: `tenant-gateway` `GET /api/v1/tenants/{tenantId}/users`.
- "seen at step N" is the number in the view the API returns (renumbered like `n`, tested on a flow with hidden calls before the first expansion). The External view only filters and folds the canonical order, it never reorders: a `sync` call to a function puts that function's calls first, in Full and External. A call marked `mode: async` runs after the caller's own remaining steps (0.32.4, #73), so its POST comes after the caller's GET. If `appAuth` is awaited, send it as `mode: sync`.

## 0.43.1 (2026-10-25)
**#87: external services.** No schema change (the manifest schema now documents `details.external`) and no migration.
- A service header with `details.external: true` (only the boolean) is an external, third-party service. Harvesters declare it on `ext-*` hosts they model only as a call target (HARVESTER-GUIDE "Service header").
- API / MCP (additive, omitted when false): `external: true` on system-map nodes, inventory service rows, the service view (`get_service`), `entry-points` rows, trace participants (`trace_flow`), and `list_services` / `link_health` service rows. `flows/counts` rows and `health.totals` gain a number `external` (a subset of `services`).
- Link health: a call to an external service is a normal resolved link (never `dangling`), and an external service's endpoints are never `orphans`.
- UI: "N services · M external" in the Flows list tooltip, the flow header, the map header and Inventory; a dashed grey outline, muted fill and an "external" tag on the map, flow lifeline heads and lists; no inside view; a note on the service page; its ingress are hidden from the Flows entry list unless "All endpoints" is ticked.

## 0.43.0 (2026-10-25)

- Flow view (#86, UI only): clicking a Redis or Mongo participant head in an open flow opens a panel in the right-hand pane with only what this flow touches in that store (per key template or collection: operations, steps, code links, TTL, Mongo fields, and the keys-registry row). `&store=<store key>` on the flows hash restores it. It reads the resource message fields `keyTemplate`, `dbIndex`, `ttlSeconds` and `keyUnresolved` (0.42.1; `details.keyPattern` is an alias of `details.keyTemplate`). Nothing to change for harvesters: send `details.keyTemplate` (or `keyPattern`), `dbIndex`, `ttlSeconds` on Redis resource steps as before. Demo: `checkout-svc`.

## 0.42.1 (2026-10-25)
**#86 backend: key fields on resource steps.** No schema or migration change.
- `details.keyPattern` is an alias of `details.keyTemplate` wherever key templates are read (keys-registry join by service + dbIndex + keyTemplate, instance pages and key flows, contract `details.keyPattern` path); `keyTemplate` wins if both are sent. A value `{unresolved:a,b}` is not a key.
- Trace API / MCP `trace_flow` (additive): a resource-step message carries `keyTemplate`, `dbIndex`, `ttlSeconds` when present and `keyUnresolved: string[]` when the key is unresolved. Absent means omitted; `details` is not passed whole.

## 0.42.0 (2026-10-25)
**#85 items 1 to 5: show broken flows.** No schema or migration change. Only `gap: true` counts; `gap` absent or `false` never does (this supersedes "true or absent = a real gap" in the harvester guide).
- Trace API / MCP `trace_flow` (additive): a message of a step that has an `unresolved[]` entry with `gap: true` (or whose egress has one) carries `blocked: {id, service, fn, seq, call?, reason?, plain?, file?, line?, url?}` (`id` = `<service>:<fn>#<seq>`; `call` is the entry's `detail`, else the step's `operation` / `note`; `url` the repository link). The folded `kind: "frontier"` marker carries `frontierBlocked: M` and `frontierSites` (the first 20) when some of its `frontierSteps` are blocked; `label` is unchanged. The trace carries `coverage` (the entry ingress's `details.coverage`, each site with its `url`) when the ingress has one.
- `GET /api/envs/:env/entry-points` (and the MCP list): an entry point carries `coverage: {status?, blocked?}` when its ingress reports `details.coverage`.
- UI: an amber "incomplete · N blocked" badge on Flows list rows (the entry's own service) and in the trace header before the Scenario chip (N over every service on the trace, folded frontier steps included; the button opens "Why incomplete" in the side pane); the frontier marker reads "frontier: K steps · M blocked" and, once expanded with the "Frontier steps" switch, blocked steps get an amber row with "blocked: <plain>"; "Why incomplete" lists plain reason, code and `file:line` (max 20, then "+ N more"); a Flows list filter "Incomplete flows only (N)" (`incomplete=1`, only where some flow has coverage). Reserved, nothing sends it yet: `provenance.kind: "llm"` draws a dash-dot style with an "inferred (LLM)" tag.
## 0.41.3 (2026-10-25)
**Fix #84: Frontier steps are drawn in the External view, and the folded "N internal calls" marker opens on a click.** No schema or migration change.
- `GET /trace?detail=external` (and MCP `trace_flow`) now keeps every message with `origin: "frontier"` and the folded frontier marker (`kind: "frontier"`). Until now it kept only the unresolved ones (`frontier=1`: entry plus 2 messages) and dropped the marker (`frontier=0`), so the page folded the two into "2 internal calls · 2 unresolved" and the rest was gone. `detail=full` is unchanged. Without `frontier=1` the trace has no frontier steps, only the marker.
- The page: with "Frontier steps" ticked each step is a row of its own (an internal call, in either detail); the marker "N internal calls" opens those calls on a click, Enter or Space (the same as "⊕ internal" under the head, "⊖ internal" folds them again).
## 0.41.2 (2026-10-25)
**Fix #85 item 6: `unresolved[]` entries accept `gap` and `plain`.** Schema change, additive (old manifests stay valid; no migration).
- Every `unresolved[]` entry (ingress, egress, function, step, resource) takes optional `gap` (boolean; `false` = not a real missing hop, such as a built-in receiver) and `plain` (string; the reason in plain English). They no longer get a 422 "unknown property"; a non-boolean `gap` or non-string `plain` still does.
- Returned as sent by `GET /api/envs/:env/trace` (`messages[].gap`), `GET .../health` and `.../link-health` (`items.unresolved[]`), and MCP `trace_flow`, `link_health`, `get_endpoint_info`. Nothing counts on them: totals, health and the trace are unchanged. Display of `gap: false` and the incomplete badge come later.
- `details.coverage` on an ingress needs nothing (`details` is free-form and returned as sent).

## 0.41.1 (2026-10-23)
**Fix #83: Mermaid import of a branch that holds only a return.** No schema or migration change.
- A return inside a frame the call it answers is not in (`alt ok ... else fail`: `B-->>A: 403 denied`), in a branch with no other step or note, is now a step of that branch: a leaf (`kind: "leaf"`, `operation` = the label, `details.return_to` = the component it goes back to; the trace message carries `returnTo`). So the `alt` keeps both branches (arms `b1`, `b2` as decisions) and the group closes at its `end`; the export writes it back as `B-->>A: 403 denied` inside `else`. A branch that also holds a call or note keeps the old reading (the first such return is the call's `returns.label`).
- Nothing after `end` belongs to the group: after a return the callee is back in the function it was in before the call, so later calls, async calls, notes and returns go there, not into the answered call's subtree.
- Export: a return is written right after the call it answers (after that call's own subtree), and a return of a call made outside a frame comes after the frame's `end`, not before it.
- `leaf` design edits take `returnTo` (a component name, or `client`).

## 0.41.0 (2026-10-23)
Performance batch 4 (docs/plans/perf-review.md F6, F8, body cache). No schema change, no new dependency; every response body stays identical (`tests/perf-batch4.test.ts`, plus an old-vs-new run of the equality harness and of `flows/counts` on the 1,003-service perf database).
- **Flows list.** The decision counts of a cold graph (`flows/counts`, the "N decisions" chip) no longer build three full views per flow: a counts-only trace (`TraceOptions.countsOnly`: no lifeline layout, no source links, no per-arm counts or keys) and `viewCounts` (the same `plan` as `viewOf`, so they cannot disagree). At 1,003 services (2,295 decision flows): the decision pass takes about 14 s instead of about 45 s.
- **Body cache.** The kept JSON and gzip bodies of memoised reports are bounded together by a byte budget, env `FLOW_BODY_CACHE_MB` (default 64); over it, the least recently used go first and are simply serialised again on the next request.
- **Drafts.** The id map of the environment's rows is built once per row array and shared by the validation overlay, the changes diff and the baseline hashes of an append (an append on the 1,003-service design: about 1.1 s to 0.3 s). Validation itself still scans the overlay.

## 0.40.0 (2026-10-22)
Performance batch 3 (docs/plans/perf-review.md F6 to F12, gzip). No schema change, no new dependency; stored rows, events and every response body stay identical (`tests/perf-batch3*.test.ts`, plus an old-vs-new run over every table and about 900 API responses).
- **Gzip (API).** A JSON response of 32 KB or more is gzipped when, and only when, the request's `Accept-Encoding` allows it (`gzip` or `x-gzip` with q > 0, or `*`; `gzip;q=0`, `identity`, `br` alone or an unparseable value get plain JSON). The bytes after decoding are exactly what they were. Big bodies carry `Vary: Accept-Encoding` and a `Content-Length`. Server-Sent Events (`/api/events`) and every response that is not JSON are never compressed or buffered. A harvester or MCP client that sends no `Accept-Encoding` sees no change; one that does (most HTTP libraries) gets about 15x smaller bodies (1,000 services: system map 24.2 MB to 1.6 MB, model 24.2 MB to 1.3 MB, the biggest service page 9.7 MB to 0.35 MB). The serialised and gzipped body is kept next to the memoised report, so a warm request neither stringifies nor compresses.
- **F9.** Comment, action item and notes writes look the flow up in the graph instead of tracing it (a plain comment on a 1,000-service system: about 400 ms to 20 ms). The trace is built, once per flow per graph, only when a `step` or `steps` is given. Same errors, same order.
- **F7.** A Full copy reads the users registry once, prepares its statements once and reads the action item events in one query. Same rows, same remapped ids (`tests/perf-batch3-copy.test.ts` keeps the old per-row copy as the reference).
- **F8.** Draft operations reuse the environment's rows while nothing was written (`total_changes()` and `data_version` are the key, so DTO writes, other processes and rollbacks all count). Creating a draft reads no rows. The changes of a draft are kept until the next write. At 1,000 services: draft list 2.1 s to 7 ms, changes 1.6 s to 1 ms, create 1.1 s to 11 ms, append one op 2.2 s to 1.4 s (validation still builds the overlay's index).
- **F11.** `PRAGMA optimize` at open and hourly (batch 1) is enough for the `mentions/counts` plan. The LIKE scans of the Mentions page (Notes, About, subsystems) run once per user between writes (warm 45 ms to 4 ms).
- **F12.** The events of one ingest batch are recorded in one transaction with one prune (same ids, rows, ring and subscriber order); the producer is found by walking the manifest, not by serialising it.
- **F6.** `flows/counts` computes the decision counts in slices (the longest stall of the event loop on a cold 1,000-service graph went from 52 s to 3 s; the total is still about 50 s: 2,300 flows with either/or decisions are traced). `notes/index` is kept between writes (warm 190 ms to 2 ms).

## 0.39.1 (2026-10-22)
Performance batch 2 (docs/plans/perf-review.md F2, F3). No API or schema change: ingest results, bugs and warnings filed, events, stored rows and every response stay identical (`tests/perf-batch2.test.ts`; an old-vs-new run of the samples and the mock over the whole API is in the batch report).
- **F2 (ingest).** One graph per ingest: the one built for the contract reports is handed to the graph cache after the commit instead of being built again (`ingestBatch` `graphs`, `afterWrite(db, env, built)`; a dry run or a draft apply hands none). The contract rules read only the manifest's service (`mixedCommitsOf` / `driftOf` / `byService`) and look up the egress a subscription filters on by bind key. `health_history` rows come from the resolution in one pass (`healthCounts`), not from the full health report; same rows, same order.
- **F3 (reports).** `GraphIndex` carries `byService`, `egressByKey` and `stepsToEgress`; `/inventory`, `/health`, `/services`, MCP `list_services`, `/views/system`, the stores, event types and channel summaries are memoised per graph (dropped with the graph), and the scans per service or channel are lookups. `/components` (the copy picker) memoises its rows per environment and computes each service's channels without scanning every binding (`core/carry-channels.ts`).
- **Fix.** `envItemRows` and `baselineRows` read their rows `ORDER BY service, list, key`, so `GET /marks` has the same key order whatever indexes exist.
- **Fix.** The graph cache weight budget default is 150000 (was 250000): one 1,000-service graph at a time. UI: no stray "null" text in the sign-in list, the notes history list and the delivery grid sentence.
- **UI.** The sign-in dialog no longer shows a stray "null" under the user list.

## 0.39.0 (2026-10-22)
Performance batch 1 (docs/plans/perf-review.md). No API or schema change; the resolved graph is identical.
- **F1.** `resolve()` looks exact bind keys up in maps and scans only glob / amqp-topic items (`core/resolve-lookup.ts`): a 1,000-service graph builds in about 1.5 to 3 s instead of 85 to 156 s. `tests/resolve-equal.test.ts` compares it with the old resolver (`tests/resolve-reference.ts`).
- **F4.** `requireEnv()` (`server/store/envs.ts`) is the 404 check without entity counts; drafts list, relations, subsystems, components, neighbours and plan apply use it. `getEnv` / `GET /api/envs/meta` keep their counts, read the creation-order ranks in one query and backfill component colours only for envs that have none.
- **F5.** The graph cache is also bounded by weight: `FLOW_GRAPH_CACHE_ITEMS` (default 250000 items of functions + ingress + egress, about two 1,000-service graphs, RSS plateau about 385 MB instead of growing 75 MB of heap per graph up to 8). Least recently used graphs are evicted and logged; the newest is never evicted.
- **Migration 019** (`019_perf_indexes.sql`): nine plain / partial `CREATE INDEX` statements (entities by env and list, snapshots, changelog, open comments and action items, author and owner, bug links); no table rebuild, about 5% more file size. The server runs `PRAGMA optimize=0x10002` when it opens a file database and a plain `PRAGMA optimize` hourly. A database upgrades in place and is backed up to `<db>.pre-019.bak`.
- **F10.** `findUser` reads one user row with its aliases and external ids instead of the whole registry; `listUsers` groups aliases and ids in maps (no per-user filter). Same results.

## 0.38.3 (2026-10-22)
UI only: **a link carries its environment.** Every env-specific page (system, inventory, services, stores, instances, channels, events, flows, questions, health) always has `env=<current env>` in its URL, also right after a switch in the environment picker (0.36.0 removed it). A copied link opens on the sender's env. Bugs, users, mentions and the env forms stay without `env=`. The picker still replaces the URL (no history entries); tab keys are unchanged.

## 0.38.2 (2026-10-22)
UI only (#82 follow-ups from QA of 0.38.1):
- **A reload keeps the link.** `env=` stays in the URL (a page in view mode with no draft used to lose it, since 0.24.0), and the active tab's `ch=` is no longer erased while the tab loads (it broke on 0.38.0 too). `detail=` and `open=` stay as before. A shared link shows the same view.
- **Edit mode of a design draft** writes `ch=` against its own default (All): only real choices appear; a first arm picked there is written, so it survives a reload.
- The Scenario popover footer reads "Defaults: all branches while editing" in edit mode.

## 0.38.1 (2026-10-22)
The Loader now exports `alternatives` only where BOTH arms lead to a flow. Two step markers under `details` (no schema change):
- `details.can_fail: [{when, error, source: {file, line}}]` on a step that succeeds but can fail; `details.only_when: {guard, source}` on each step of the arm that remains.
- **API (additive).** `GET /api/envs/:env/trace` and MCP `trace_flow` return them on the message as `canFail` and `onlyWhen`; a DB-group row carries its members' entries together. The Mermaid export writes each as a `Note over` line.
- **UI.** A small "can fail: <error>" tag next to the step label ("can fail (2)" for several; the tooltip lists when, error and file:line), and "only when <guard>" under the arrow, once per run of consecutive steps with the same guard, with a thin gutter line across the run. Both are in the step details panel, in External and Full, and on a DB-group row. No dropdowns.

**Alt frames are decisions too (#82, the older either/or).** Every `alt` group (an `altGroup`, an implicit file:line group, a design `groups` frame of kind `alt`) is now a decision in `decisions`: `group_id` = `alt.group` (`<fn>:<altGroup>`, it contains a colon), `from: "alt"`, arms `b1..bN` labelled with the branch's `condition` (else `branch N`), `name` the conditions' common left-hand side (`nextPriority`) else the group name, `guard.file/line` the step's source, `depends_on` unset. Messages carry `arms` (`<group_id>:b2`; split at the last colon) and, as before, `alt`. `opt`, `loop`, `par`, `critical` and `break` frames are not choices. A group whose steps host `alternatives` is not counted twice. Because the default view is the first arm, **`GET /trace` (and MCP `trace_flow`) of a flow with an alt group now returns only the first branch by default**; `choose=*:both` returns every branch (with the `alt` frames, as before); a view on one arm drops the frame. Keys are stamped on such flows now. Flows without an alt group are byte-identical. UI: the dropdown, the Scenario chip, `ch=` (prefix with `:` and `,` replaced by `_`), counts and the Flows list "N decisions" chip work for them; the "both" entry reads "All" for more than two arms.

**Design drafts in edit mode.** Every decision starts on All (Both) there, so editing never hides a branch; outside edit mode the first arm is still the default. `choose=<group>:both` also works for an alt group id that contains a colon.

## 0.38.0 (2026-10-22): #82 part 3, the scenario UI
**UI.** The Flows page draws the new views. Defaults: External, and every either/or decision on its first arm.
- A decision is a divider row in the diagram with an inline dropdown of its arms and "Both"; a nested one has its own divider (indented, only while its parent arm is drawn); a locked one shows its reason and file:line (locks never go into a link). The flow header row has a "Scenario (N)" chip (accent while anything differs from the defaults) that opens a popover with every decision and "Reset to defaults", and a small External | Full switch (remembered per viewer). With "Both" the arms follow one another (a caption and a 3 px gutter marker per arm) and the step bar reads "6-7 messages per path". A service lifeline has a plain "⊕ internal" control that loads that service's internal calls (`open=`); Full loads all. DB operations are one "DB: N ops (collections)" row; a click opens them (`dbOpen=`).
- Links (active tab only): `ch=<first 8 characters of group_id>:<arm>,...` for the choices that differ from the default (longer on a clash), `detail=full`, `open=svc,svc:fn`. An old link opens the default view. An unknown group or arm in `ch=` is dropped with a toast.
- A comment, action item or note chip on a step the scenario hides says "Not in this scenario · Show" (Show switches that decision to the arm that holds the step); on an internal call that External does not load, "Not in this view · Show" (loads Full). Keys never change, so nothing is lost. A new Notes step chip also stores the step's key (`data-key`, `data-key-to`; the notes sanitizer keeps them), so it follows its step across scenarios; chips without a key keep reading numbers.
- Internal calls (Full, or after "⊕ internal") are rows of their own with a grey "internal" tag and a step number, no longer the folded "N internal calls" pill.
**API (additive).**
- `GET /api/envs/:env/flows/counts`: a flow that reaches either/or decisions also carries `decisions` (how many), `steps` (the default view: External, first arms), `both: {min, max}` (messages per path with Both) and `full` (every internal call, first arms). Other rows are unchanged. Cheap: only flows that reach a decision are traced, once per graph (`core/flow-decisions.ts`).
- `GET /api/envs/:env/flows/mermaid` takes `detail`, `choose`, `open`, `dbOpen`, `group` like the trace API and exports that view; without any of them it exports the full trace as before. The page's Export writes the view the tab shows. Step keys of an export are the canonical keys.
- Callers: `web/js/api.js` no longer sends `detail=full&choose=*:both` by default; a tab asks for `choose=*:both&group=0` and `detail` / `open` itself and chooses in the browser (`viewOf`), so choosing an arm needs no request.

## 0.37.2 (2026-10-22)
- UI: the step bar is always visible. On the first load of a flow the open Human description could push the bar out of the scrolling header, behind the diagram; now the description scrolls inside the header and the bar stays put (also maximized).
- UI: after Previous to step 0 (or Next at the last step) by mouse, focus moves to the other walker button, so the arrow keys, Home and End keep working.

## 0.37.1 and 0.37.0 (2026-10-22, shipped together)
**#82 part 2, A (0.37.0): arms and locks in the trace.** `GET /api/envs/:env/trace` and MCP `trace_flow` add, only for a flow that reaches an `alternatives` group (every other trace is byte-identical, tested against a golden file):
- `arms` on a message: the either/or arms it sits in, outermost first, each `"<group_id>:<arm>"` (split at the first `:`). An arm's step brings its whole subtree (callees, deliveries, async work). Nested groups: a message in an arm of a group that sits in an arm of another carries both.
- `decisions` on the trace, one per group reached, first seen first: `{group_id, name, template_name, llm_name, depends_on, guard, parent?: {group_id, arm}, lock?: {arm, at, source?, literal?}, lock_places?: {fixed, of}, arms: [{arm, label, guard_text, steps: {min, max}}]}`. `name` is `llm_name` when there is one. `steps` is what the arm shows as a range (a nested undecided group adds its smallest and largest arm, never the sum).
- Locks: `fixes` on a calling step hold for everything below that call on this path, like `bind` (#42); the nearer fix wins. The walk follows only the fixed arm and the decision reports `lock` (`at` = `<service>:<fn>#<seq>` of the fixing step). A group fixed at only some places reports `lock_places` (step visits) instead and nothing is dropped.
- `key` (the stable step key of the canonical trace, as `stepKeys` gives it) on every message of such a trace. A trace without decisions has no `key`, `arms` or `decisions`.
- Behaviour: `maxMessages` counts only the largest arm of a group (a hard ceiling of 4 x maxMessages pushed stops runaway duplication, `truncated`); the "seen at step N" rule (#43) now reuses an earlier expansion only when its arms are all on the later one's path, so a hidden arm is never pointed at. A flow without alternatives is unchanged.
- Demo: new sample services `member-api` (nested decisions, a lock, runs of DB ops) and `member-notifier`: DEMOS.md. The seeded env `prod` has two more services.

**#82 part 2, B (0.37.1): views. Breaking for callers that read the trace API or `trace_flow` messages: the default is now `detail=external`.** `GET /api/envs/:env/trace` and MCP `trace_flow` take:
- `detail=external|full` (MCP: `detail`). **The default is `external`** (the maintainer's decision): ingress, calls out of a service, deliveries and hops, DB operations, problems, and the only content of an arm. Internal calls, leaf notes and frontier markers are left out; there is no "+N internal" count. `detail=full` is exactly the trace of 0.37.0 (and, without alternatives, of 0.36.x). `open=svc,svc:fn` (MCP array) adds the internal calls of a service or function.
- `choose=<group_id>:<arm>,...` (MCP object `{group_id: arm}`, `both` allowed, `*:both` for both everywhere). Without it every decision follows its FIRST arm, a lock wins. The response carries `choose` (as applied), `decisions` (offered ones, with `chosen`), `counts.messages {min, max}` (exact unless `both` is chosen somewhere, never a sum of arms), `warnings`.
- `group=0|1` and `dbOpen=<key>,...`: consecutive DB operations of one store fold into one message `DB: 3 ops (users, devices)` with `dbGroup {count, collections, access, members}` (default on in external, off in full). `n`, `of`, `repeatOf`, `group`, `delivery` are renumbered to the view (#73).
- Messages carry `key` (stable, from the canonical trace) in any view that changes the list; `viewOf(trace, {choose, detail, open, dbOpen})` is the same pure code in `core/trace-view.ts` for the server and the browser.
- Callers to update (pass `detail=full` / `detail: 'full'` where they read internal calls or step numbers): the web UI (`web/js/api.js` and the preview's `api-local.js` now send `detail=full&choose=*:both`, so the page draws exactly what it drew before; the scenario UI is 0.38.0), the `set_description` prompts of `core/description.ts` (they now ask for `detail="full"`), and this repository's tests (about 60 trace calls). Anything of yours that reads `/trace` or `trace_flow` should do the same until it wants the shorter view. The flows Mermaid export, comments, notes, action items, step keys and the Flows list counts read the canonical trace and do not change.
- `trace_flow` description and input schema changed (MCP hash updated). `maxMessages` of a flow with decisions counts only the largest arm (0.37.0).
- Demo: DEMOS.md (`member-api`, API links). The 0.38.0 UI builds on `decisions`, `arms`, `key` and `counts`.

## 0.36.2 (2026-10-22)
- The step walker starts at step 0 (no step selected): a flow, tab or sub-flow opened without `step=` shows no highlighted step and the bar reads "Step 0 of N". Next goes to step 1, Previous from step 1 returns to 0 (no `step=` in the URL). An explicit `step=N` still selects that step.
- A tab of another environment, maximized, shows "read-only · Switch" next to the env chip (the full note is hidden there).
- Clicking a capped "Tab" button again no longer stacks identical toasts: the one showing stays and its timer restarts.
- On touch screens the Flows list "Tab" button has a 44px tall hit area.

## 0.36.1 (2026-10-22)
**#82 part 1: either/or alternatives on a step.** A step takes an optional `alternatives: [{group_id, arms: [{arm, label?, guard_text?, step_ids}], name?, name_source?, llm_name?, llm_provenance?, depends_on?: "data"|"message", guard?: {text?, file?, line?}}]` (extra fields allowed; old manifests unchanged). `group_id` and `arms[].step_ids` are required. Stored in the step's JSON: no migration. A step without it but with `details.alternatives` is read the same way (the top-level field wins), so data already on `attr-fix` works without a re-push; please move to the top-level field. `GET /api/envs/:env/trace` and MCP `trace_flow` return `alternatives` verbatim on each message whose step has them, plus `stepId`; absent means omitted. Steps have no id field: `stepId` is `<service>:<function id>#<seq>`, so send `step_ids` in that form. Also `fixes: [{group_id, arm, source?: {file?, line?}, literal?}]` on a step (the caller's literal fixes this arm; scoped to the path like `bind`): same storage, `details.fixes` fallback and verbatim return. No drawing change yet (parts 2 and 3 of #82 are the trace behaviour and the scenario dropdowns). The `trace_flow` description changed (MCP hash updated). Demo: DEMOS.md.


## 0.36.0 (2026-10-22)
- UI only (env colours, step 2): flow tabs of different environments sit side by side. In a link a tab key may start with its environment, `tabs=a/b,sase-hld|c/d&tab=sase-hld|c/d`; a key without one is the `env=` environment, so every old link reads as before, and the page leaves the prefix off for tabs of its own environment. A name with `|` in it is written `%7C`. Choosing another environment in the picker keeps the open tabs. A tab of another environment is read only (no pencils or forms; comments, notes and action items stay) and says so; each tab shows a short chip with its environment name while the open tabs span two or more. A tab whose environment does not exist shows "unavailable". No API, schema or MCP change.

## 0.35.0 (2026-10-22)
- **Environment colours (migration 018).** Every environment has a colour slot 1..10 (Teal, Orange, Violet, Rose, Green, Brown, Steel, Plum, Pine, Navy; `core/env-colors.ts`). `GET /api/envs/meta` and `GET /api/envs/:env/meta` return `color` (always resolved 1..10) and `colorAuto` (nobody chose it: NULL in `envs.color`, the slot follows creation order). New: `PUT /api/envs/:env/color {color: 1..10 | null}` on any environment (`422` otherwise; event `env.updated`), MCP `set_env_color`, and `list_envs` returns `color`, `colorName`, `colorAuto`. A new environment (ingest or copy) takes the lowest free slot; a copy never inherits its source's. Existing environments get a stored slot by creation order. Harvesters need no change.
- UI: the flow tabs' top bar, the picker, the Flows list header and the maximized bar carry the env colour; the transport hue moved to the tab's glyph and number. Environment settings has a Colour section.

## 0.34.1 (2026-10-22)
**#81: what a call returns.** A step takes an optional `returns: {label, detail?}` (manifest, draft function steps and plans, the call edit form, `edit_design` `{kind: 'call', returns}`; `null` clears). The label (1 to 80 characters, one line of plain text) is drawn on the dashed return arrow of a sync call, which says `return` without it; the detail (plain text, up to 500) shows in the step panel ("Returns") and as the arrow's tooltip. The trace message and `GET .../call` carry it. A bad value is a `422`. Stored in the step's JSON like `mark` and `groups`: no migration. The Mermaid import reads `B-->>A: text` into `returns.label` and the export writes it back. The MCP tool list changed (hash updated). Demo: DEMOS.md.

**#71 gaps closed.** A `rect` with a green colour (`rgb(214, 245, 214)`, `#d6f5d6`, `lightgreen`) marks its steps `new`, any other colour `changed`; the export writes a `new` step in the green rect, so it round-trips. A return inside a branch that holds no step of its own (`else` with only returns) has nothing to attach to: the import now warns with its line instead of dropping it silently. Still open: step titles (a separate store keyed by the step key, which only exists after the draft is applied) and the exact place of a note (it goes after the call it follows, so it can come after the callee's own calls).

### #71 Mermaid import (the fuller reading)
**Fuller Mermaid import (#71).** A Confluence `sequenceDiagram` imports 1:1. No schema or migration change; the edit forms and the trace gain a few optional fields. The importer reads, per construct:
- **Return arrows** (`-->>`, `--x`, `-->`): the label of the return is the **`returns.label`** of the call it answers (#81; `returns` on the trace message). They are never steps. A return labelled `return` (or empty) sets nothing. A second return in another branch of a frame (`alt` / `else`, one return each) does not replace the first.
- **Self-messages** (`A->>A: text`): an internal step of A (`kind: "leaf"`, `operation: text`, `details.self: true`) in the function A is in.
- **Notes**: `Note over A`, `Note over A,B`, `Note left of A`, `Note right of A` are note steps (`kind: "leaf"`, `note: text`) with `over: [component names]`, so the note spans those lifelines (#74). The step goes into the function that made the last call, after it (a return hands it back to the caller): never into the callee's function, which runs for every call to that endpoint. A note over a client or data store is skipped with a warning; before the first call it is skipped.
- **`rect <colour>` ... `end`**: `mark: "changed"` (a green colour: `"new"`) on every step inside it (calls, notes, self-messages), any colour (#75). `box` is still only a warning.
- **`alt` / `else`, `opt`, `loop`, `par` / `and`, `critical` / `option`, `break`**: `groups: [{id, kind, condition}]` on the steps inside, outermost first, nested as written, with the condition of the section the step is in (#72). A frame is declared on the steps of the function that made its first call; the calls below those steps run inside the drawn frame, so their functions do not repeat it. The `[alt: cond]` prefix of the step text is gone (0.27.4 wrote it).
- **`%% real: <bind key>`** on the line before a message, or at the end of the message line (`A->>B: text %% real: http:GET svc/x`): sets `details.real` of that step (`real` on the trace message). Self-messages too.
- **`%% flow: <name>`** sets the flow name (it wins over `title`). **`%% link: <label> <url>`** adds a flow link (#54): http or https only, the label is at most 120 characters; the first is the main link, the others are sub links (21 at most). A bad link is a warning with its line. Both are lower case, so the export's own header comment `%% Flow: <name> (<where>)` stays a comment.
- Still true: preview, the matching table, undo by batch, the sealed guard (`409 ENV_SEALED`) and "importing the same text again adds nothing" (notes and self-messages are found again by their words). Parsing stays linear: every line over 2000 characters is skipped, a return looks back at most 100 open calls.

**Export** writes the same constructs back, so export -> import round-trips them: `%% flow:` and `%% link:` lines before `sequenceDiagram`, `%% real:` before the message, frames as nested `alt`/`else`, `opt`, `loop`, `par`/`and`, `critical`/`option`, `break` ... `end` (also for frames a harvester or plan drew with `altGroup` / `groups`), `rect rgb(255, 244, 214)` around steps marked `changed` and `rect rgb(214, 245, 214)` around steps marked `new`, `Note over A,B:` for a leaf step with `over`, `A->>A:` for an imported self-message, the `returns.label` on the return line (`return` when none), and an undecided call by its operation instead of its `tbd:` key.
- **Edit forms / MCP `edit_design`:** the `call` form takes `groups`, `real`, `returns`; the new `{kind: "leaf", from: {service, fn}, operation?, note?, over?, mark?, groups?, before?}` adds a step with no target (a note over components, or an internal step). `import_mermaid` answers `summary` with `groups`, `marked`, `links` too. The MCP tool list changed (hash updated).
- Demo: `samples/mermaid/hld-full.mmd` (every construct), see DEMOS.md.

## 0.34.0 (2026-10-22)
Notes per flow, step-range comments and the tabbed bottom pane. Additive; migration `017_flow_notes.sql` (new table `flow_notes`, two nullable columns on `comments`); the MCP tool list hash moves (`get_notes`, `set_notes`, `list_mentions` returns `notes`, `add_comment` takes `steps`).
- **Notes per flow (importers and agents).** One document per flow, kept as versions: `GET/PUT /api/envs/:env/notes?anchor=flow:<service>/<ingress>`, `GET .../notes/history`, `POST .../notes/restore`, MCP **`get_notes`** and **`set_notes`** (`body`: Markdown-lite headings or HTML; `base_version` refuses a stale write with `409 STALE_NOTES`). The body is the comment HTML subset plus `h2`, `h3` and the step chip `<span data-step="4">` (`"4-9"` for a range). Works in every environment, sealed and harvested too. Event `notes.updated`. A Full copy carries the notes; `@[userId]` in the current notes is listed by `GET /api/mentions` and `list_mentions` as `notes`. Details in [API.md](API.md) "Notes per flow".
- **Comments on a range of steps.** A comment may carry `steps: {from, to}` (step keys of the flow, 2 or more steps) instead of `step`: REST `POST /comments`, MCP `add_comment` (`steps: {from, to}`), returned as `steps` on every comment. The Mermaid export writes a range comment as a `rect` around those messages with a `Note over` carrying the comment's first line (plain comments and Notes are not exported); the importer will read it back (0.33.1).
- UI: the pane under a flow's diagram is tabbed (Notes, Comments, Action items) with a tab row that never scrolls away and a draggable border to the diagram; brackets for step ranges in the diagram's left gutter (Step details: "Comment brackets", on in design environments, off in harvested ones).

## 0.33.3 (2026-10-22)
- UI only: **the active tab is clear, a click replaces it, "Tab" opens a new one, at most 10 tabs (maintainer).** The active tab joins the pane (same fill, a full top bar, a bold label); the others recede. A click on a flow in the Flows list opens it in the active tab (a flow that is open elsewhere is switched to; no tabs: the first tab). Every list row, "All endpoints" rows included, has an always-visible "Tab" button that opens it in a new tab. Ten tabs is the limit in every opener (toast "You have 10 tabs open. Close some tabs to open another."; the Tab buttons turn dashed and `aria-disabled`; the overflow button reads "8/10" from 8). "Open all distinct" opens what fits and says how many it skipped; a link with more than 10 tabs opens the first 10 (a `tab=` beyond them takes the last slot).
- UI only: **#80, component page header.** The name and its badges stay on one line, the description goes under them and the doc-link chips get their own wrapping row below it, at every width.

## 0.33.2 (2026-10-22)
- UI only: **a sub-flow has a way back (maintainer).** A tab opened from another flow (an async consumer, "Full flow from here", "Zoom in to ...", "Open the async flow in a tab") shows "← Back to <main flow>" with a "Main flow › Sub-flow" trail at the top (and first in the maximized bar). It switches to (or reopens) the main flow's tab on the step you left; the browser's Back button does the same (opening a sub-flow now adds a history entry, and `step=` no longer leaks into the URL of another tab).
- **`owners`: an entry that reads as a user id is an id.** A string `u_...` (no spaces) that is not a user is a `422` (`owners[1]: no user 'u_abc'`) and creates nobody; before, only `u_` plus 8 hex digits was checked and anything else became a new user named after it. Names still match or create users.
- UI only: the info pane's `E` expands it whenever it is open and focus is not in a field, an editor or a dialog; the subsystem pane's sub line wraps as one text (no dangling "Subsystem ·"); the pane's section bar wraps at the 340 px minimum width instead of touching the edge.

## 0.33.0 (2026-10-22)
The info pane of a component or a subsystem (bug #68 part 2). Additive; no migration; the MCP tool list hash moves (`list_open_questions`, `owners` on `edit_design`, `set_subsystem_settings`, `create_env` groups; `list_mentions` also returns `about`).
- **`owners` (importers and harvesters).** A component header (`service.owners` in a manifest, `extensions[].owners` and `manifests[].service.owners` in a plan, `{kind: 'component', owners}` in `edit_design`) and a subsystem (`environment.groups[].owners`, `groups[].owners` in `create_env` / the sealed `PUT /api/envs/:env/subsystems`, `{kind: 'subsystem', owners}`) take a structured list of people next to the free-text `## Owners` section (which stays allowed). Each owner is a **name**, or **`{name?, externalSource, externalId}`** (for example a Confluence account id), or a user id (`u_...`). The server matches it to a user like every other person: external id first, then an exact name or alias (case and space-insensitive), else a new user is created; it is stored and read back as a **list of user ids** (`GET .../services/:name` `service.owners`, `GET .../subsystems` `owners`). Left out keeps what is there (a delta, a plan, a settings list); `[]` (or `null` in an edit) clears. At most 20; a bad entry is `422` naming where (`owners[0]: ...`). Schema: `service.owners`, `$defs.owner`; a dry run creates nobody. Shown in the pane's Overview and editable there as user chips.
- **`@{Display Name}` in an `about`** (manifest, plan, edits, settings, create_env groups) is written as the token `@[userId]` when a user of that name exists (the rule of `add_comment`); an unknown name stays plain `@Name` text and creates nobody. The pane draws a token as a chip.
- **`GET /api/envs/:env/open-questions[?draft=]`** and MCP **`list_open_questions {env, draft?}`**: every list item of a `## Open questions` section in the `about` of the components and subsystems of an environment, as `{count, questions: [{kind: 'component' | 'subsystem', id, label, subsystem, text, index, line}]}` (subsystems first, then components by name; a draft shows as it would leave them). Write questions as list items under that heading; the Questions page and the rail count read them.
- **`GET /api/mentions` and MCP `list_mentions` also return `about`**: `[{env, kind, id, label, text}]`, the About texts that `@[userId]` mention the user (never unread, not in the rail badge). Empty with `unread=1` or `anchor`.
- **`GET /api/envs/:env/flows-through?service=a,b`**: the entry points (as `GET .../entry-points` rows) whose flows run through any of those components.
- UI: the right-hand info pane for a component or a subsystem (System map at both levels, a flow's lifeline head or subsystem band, `sel=svc:<name>` / `sel=grp:<key>` in the URL), an expanded page (`expanded=1`), editing the About in place, the Questions page, and owners.

## 0.32.5 (2026-10-22)
UI only. No API, schema or manifest change, no migration.
- **Flows list, Group by (#79).** "Group by: Component | None" above the filters. None is one flat list in natural name order (`ARL_2` before `ARL_10`), unnamed entries after the named ones by their key. Default None in design environments, Component in harvested ones; `group=` in the URL only when it differs from that default; remembered per environment. The Component and Subsystem filters apply in both modes.
- **Current-step highlight.** The numbered black dot of the current step always shows. The bordered rectangle is replaced by a soft yellow filled band behind the step row (new token `--step-hl`, light and dark). "Highlight current step" in the Step details panel turns the band off (`hl=0` in the URL, remembered per viewer).
- Seeds: `samples/flow-names/<env>.json` names three flows of `hld-drawing` (a name already given is kept).

## 0.32.4 (2026-10-22)
**Trace order after an async call** (bug #73 of corev5-importer). No migration, no schema change. **The order of `messages` changes for flows where the caller has steps after an async call; the messages themselves do not.**
- **The rule (one, for every async call).** A step with `mode: async` draws its arrow where it stands, and the callee's work (what a consumer does after a delivery, what an async call or egress to a service runs) comes **after the rest of the calling function's steps**, not right after the arrow. Before, a caller step that followed an async publish (an audit call, a second publish, a cleanup) was listed after the whole consumer subtree, so it read as if the consumer had called it. Harvested fan-outs follow the same rule (their consumers already ran after the last delivery; now they also run after the caller's remaining steps). Sync calls are unchanged. An async call inside an `alt` / `loop` frame keeps its frame for its arrows and counting.
- **Additive tags on trace messages (MCP `trace_flow`, `GET .../trace`).** `n` (the 1-based message number) on a message that starts deferred work (a delivery, an async call or egress), and `of` on every message of that work: the `n` of the innermost delivery or async call it runs under. The caller's own steps have no `of`. A consumer's whole work is contiguous and tied to its delivery by `of`, so use `of`, not `depth`, to tell a consumer's steps from the caller's later steps. Consumers that ignore unknown fields need no change; `depth`, `group`, `delivery` and `repeatOf` mean what they meant (`repeatOf` and `group` ids are message numbers, so they follow the new order).
- **What moves in the sample data:** 4 of 83 prod entry points list their messages in another order: `api-gateway/in.createOrder` (the audit POST at step 25 now follows the order-events publish), `cp-middleware/in.deviceLogout` (the firmware publish comes before the consumers' work), `saga-controller/in.start`, `saga2-eraser-entry/in.erase` (the second and third status-event fan-outs come before the deeper work). `traceHash` of those 4 changed (descriptions of them show "outdated" once); the other 79 are identical.
- UI: the flow view draws a publish region from the tags, so the consumer cards and the "Inside the service" subflows keep their rows when the caller continues in between. The Mermaid export lists the same new order (create-order golden updated).

## 0.32.3 (2026-10-22)
- UI only: the MCP author user "Assistant" is no longer a choice in the sign-in picker or the "@" mention picker (it stays on the Users page and as an author).
- UI only: the "@" mention popup flips above the caret when there is no room below it.
- UI only: the sign-in picker list uses up to 60% of the window height before it scrolls.
- UI only: a flow link takes `comment=<id>` (a comment or a reply): the flow tab opens its comments, scrolls to it and outlines it. Rows on the Mentions page use it.
- UI only: a link to an environment created after the page was loaded now works (the environment list is fetched again once); an environment that does not exist shows "No environment <name>" with a button to choose one, instead of a blank page.

## 0.32.2 (2026-10-22)
HLD flow drawing (bugs #72, #74, #75, #76 of corev5-importer). Additive; no migration; the MCP tool list hash moves (`edit_design`'s `call` form takes `mark`).
- **#72 nested frames (`groups` on a step).** A step can list the frames it sits in, outermost first: `"groups": [{"id": "each", "kind": "loop", "condition": "for each item"}, {"id": "pay", "condition": "card"}]`. `kind` is `alt` (default), `opt`, `loop`, `par`, `critical` or `break`; steps with the same `id` are in one frame, the same `condition` in one section. The flow view draws the frames inside each other (inset per level, every frame's tab and condition visible) and the "Inside the service" panel nests the blocks. The trace message's `alt` keeps `{group, branch, of}` for the innermost frame and gains `kind`, `condition` and `parent` (the enclosing frame). `altGroup` / `condition` work as before; `groups` wins for a step that has it. The schema takes `groups`; `maxMessages` counts a nested frame toward its parent's branch.
- **#74 notes over several lifelines (`over` on a leaf step).** `{"seq": 5, "type": "call", "kind": "leaf", "operation": "order served", "note": "...", "over": ["orders-svc", "cache-main", "orders-db"]}` draws the note as a box spanning the leftmost to the rightmost of those lifelines (components, or data stores by instance / database name); over one name it sits under that lifeline; folded lifelines: out to the fold column's edge. A leaf without `over` is not drawn, as before. The trace message carries `over`.
- **#75 step marks (`mark` on a step).** `"mark": "new" | "changed"` on a manifest step, a plan step, a `call` design edit (`{kind:'call', ..., mark}`; `null` clears it; REST `edits` and MCP `edit_design`) or any function upsert. Drawn like the component and flow marks: a coloured band along the arrow plus the mark icon at its tip; `details.changed` (free text) stays the tooltip and shows in the step panel. "Changed only" counts it: an entry point whose flow runs a marked step has `marked: n` in `GET /entry-points` / `list_entry_points` (design environments) and is listed as changed. Trace messages carry `mark` and `changed`. **MCP hash moves** (`edit_design` description). Schema and the demo sample change together.
- **#76 step labels.** UI and URL only, no data change. A step's arrow shows its **title** when it has one (0.30.0 titles); the bind key is in the arrow's tooltip, the step panel and the step bar's API line tooltip. A `tbd:<component>/<operation>` key is never drawn: the step's `operation`, else the key's last part. The Step details "Arrows" default depends on the environment kind: a **design** environment shows Title (a step without a title falls back to its API), a harvested environment shows API as before. `sd=` is left out of the URL at the environment kind's default (so `sd=a` is kept in a design, `sd=t` in a harvested environment); a viewer's remembered choice still wins. New preset "Title, else API".

## 0.32.1 (2026-10-22)
- **`POST /api/envs` / MCP `create_env`: `source` is optional for `mode: 'blank'`** (#77): a known one is still recorded as lineage, a missing or unknown one leaves `source` `null`. `components` and `full` still need it: a missing `source` is now `400` with `details.field: 'source'` instead of a `404` about `'undefined'`.
- UI only (#78): the environment menu has "Delete environment" for design environments (not for harvested ones or the default environment), behind a confirm where you type the environment name. It uses the existing `DELETE /api/envs/:env`; afterwards the UI switches to the default environment.

## 0.32.0 (2026-10-22)
**Users, sign-in and @mentions** (bug #66, part 2). Migration `016_users.sql` (additive; the live database is backed up first as `<db>.pre-016.bak`). Spec: [plans/users-mentions.md](plans/users-mentions.md). Everything below is backwards compatible: a client that still sends `author` / `actor` names keeps working.
- **Users registry (new):** `GET /api/users`, `GET /api/users/:id`, `POST /api/users {name, externalIds?: [{source, externalId}], match?}`, `PATCH /api/users/:id {name, keepAlias?}`, `POST /api/users/:id/merge {into}`. Users are global (not per environment); names are unique ignoring case and spacing; there is no delete (a merge folds one user into another, keeps the old name as an alias, and the merged id still resolves). Existing comment authors and action item owners became users in the migration.
- **Identity (importers and scripts, read this):** the web UI now sends the header **`X-Flow-User: <userId>`** on every request and has no name field. REST clients without it keep sending `author` (comments) / `actor` (action items, resolve) / `owner`: each is **matched** to a user (external id, then exact name or alias, case and space-insensitive) and a user is created when none matches. The header wins over a name in the body. MCP writes are by **"Assistant"** unless `author` is given (`author` is no longer required on `add_comment`, `resolve_comment`, `add_action_item`, `update_action_item`).
- **Author matching on import:** `authorExternalId` + `externalSource` (comments) now **create or link a user**: the same external id is the same user whatever name the importer sends, and an unknown pair creates a user that holds it (the id is shown on the Users page). Send the same pair on every run.
- **Rows:** comment rows and nodes add `authorId`; action items add `ownerId` and `createdById`; reads show `author` / `owner` / `createdBy` under the user's **current** name. Action items take `ownerId` as well as `owner`. Edit and delete compare user ids (a rename never locks the author out), falling back to the name for rows without an id.
- **Mentions (new):** a comment body may hold the token **`@[userId]`**, or the name form **`@{Display Name}`** (resolved by the server to the token; an unknown name **creates a user**). The sanitizer keeps tokens as text. `GET /api/mentions?user=&unread=1&env=&anchor=` (all environments), `POST /api/mentions/seen {user, commentIds}`, `GET /api/envs/:env/mentions/counts?user=`. A Full copy keeps authors, owners and tokens (its mentions are not unread). Plain "@Name" text in old comments stays text.
- **MCP:** `list_users {query?}`, `list_mentions {user, unread?, env?, limit?}`; `add_comment` accepts `@[id]` and `@{Display Name}`. The tool list hash moved (two tools added, `author` no longer required on four tools).
- **Samples:** prod has three users (one with the Confluence id `noa.barak`) and two comments that mention "Asaf G." and "Dana Levi" (written as `@{Name}`, so a re-seed adds nothing twice).
- **UI:** a sign-in button under the environment picker (avatar with initials, menu: Switch user, Users, Sign out); the sign-in picker; no name prompts anywhere; "@" picker and an "@ Mention" toolbar button in the comment editor; chips in threads; a **Mentions** page with an unread badge in the rail; "@ n new" on Flows list rows; "Mentioned me" filter in a flow's Comments header; action item owners as avatar and name; a **Users** page with rename and merge.

## 0.31.1 (2026-10-22)
UI only: a small pencil on every editable item (service header, Docs, About and each section, endpoint and flow rows, Inventory rows and subsystem headers, the map and flow panels) opens the same form the diagram uses; in View mode it first picks or starts a draft. Harvested environments keep only the flow and step description pencils. Also (#69 follow-up): Fit now enlarges a short flow to fill the panel, up to 200%.

## 0.30.4 (2026-10-22)
UI only (#70): on a flow arrow, "transport not decided" is a small icon (its words in the tooltip and in the step bar); the new toolbar toggle "Transport hints" (`th=0|1` in the URL, left out at the default) shows the full label again. Default: off in a design environment, on elsewhere. Decided transports keep their compact label.

## 0.30.3 (2026-10-22)
UI only (#69): the flow diagram zooms: a "- [100%] + Fit Reset" control in the flow toolbar (and in the bar of a maximized flow), Ctrl/Cmd + wheel and pinch around the pointer; per tab, `zoom=` in the URL (25 to 400, or `fit`; left out at 100).

## 0.30.2 (2026-10-22)
**`about`: a rich description per component and per subsystem** (bug #68, the data part; the dedicated info pane is a later, separate UI). Additive; no migration (it lives in the service header JSON and in `envs.groups` JSON).
- **Manifest (harvesters and importers):** optional **`service.about`**, a string of at most 20 000 characters, next to `description`. Markdown-lite: `##` / `###` headings, paragraphs, `**bold**`, `*italic*`, `~~strike~~`, `` `code` ``, fenced code, `- ` and `1. ` lists, `[text](https://...)` links. No HTML (it is shown as text) and only `http(s)` links. By convention the sections `## Capabilities`, `## Motivation`, `## Roles and responsibilities`, `## Owners`, `## Open questions`; nothing enforces them. Status, doc links (`links`) and related flows already have their fields: do not repeat them in `about`. A changed `about` is a Changed mark on the component, like any header field. Over the limit or not a string: `422` from ingest.
- **Import plan:** `manifests[].service.about`; `extensions[].about` sets or replaces it on an existing component (`''` clears); `environment.groups[].about` (and `groups[]` of the plan) sets a subsystem's text. For a group the design already has, the plan's `about` replaces the stored one (a re-import is idempotent); its label is still kept. A too long group text is a warning and is left out.
- **Design edits (REST `edits`, MCP `edit_design`):** `{kind:'component', ..., about?}` and `{kind:'subsystem', key, about?}`; `''` (component) or `''` / `null` (subsystem) clears it, leaving it out keeps it. A text over 20 000 characters is `422 INVALID` with `field: 'about'`.
- **Subsystem lists:** `PUT /api/envs/:env/subsystems` (sealed), MCP `set_subsystem_settings` and `create_env` / `POST /api/envs` `groups[]` take `about` per group; a list item that leaves `about` out keeps the stored text, `''` or `null` clears it.
- **Reads:** `about` comes back wherever the header or the groups do: `get_service` / `GET /services/:name` (`service.about`), the system graph node, `GET .../subsystems` and `get_subsystems` (`subsystems[].about`), the subsystem map boxes, `GET /api/envs` (`groups[].about`).
- **UI:** an "About" block (folded after about 12 lines, "Show all") in the component page and map panel and in the subsystem panel; in a design draft the component form has an About field with Write / Preview, and the subsystem panel has "Edit".

## 0.30.1 (2026-10-22)
UI only (#67): in the flow view with Group by subsystem, a data store is drawn inside the subsystem band of the component that declares it (its collections too); a store with no owner in a subsystem goes to a "Shared" band at the end. Resource-step trace messages carry an additive `owner` (the declaring component).

## 0.30.0 (2026-10-22)
Step details: a step (one arrow of a flow) can carry a short **title** next to its description. Additive; migration `015_step_titles.sql` (`ALTER TABLE descriptions ADD COLUMN title TEXT`; backed up to `<db>.pre-015.bak` first; 014 belongs to another branch and the runner does not need contiguous numbers). Details in [API.md](API.md) "Flow descriptions".
- **Agents (MCP `set_description`):** new optional argument **`title`**, for a step (`callee` starting `#step:`) only: a short name for the arrow, at most 80 characters, trimmed; ignored for other callees. Omit it to keep the stored title, send `''` to clear it. `text` may be empty when the note carries a title (a title-only note). The human title wins over the AI title, like the text.
- **REST:** `PUT /api/envs/:env/descriptions` takes the same optional `title` (a step). Reads return `title` (string or null) in every `human` and `ai` record. An empty text with no title removes the human record. A title over 80 characters is `400`. `get_service` descriptions carry `title` when set.
- **Mermaid export:** a step with a title writes the title as the message text and the API (`POST /path`) into a `Note over` line.
- **UI:** the Step bar shows the step's title, API and description (`sb=`); the toolbar control "Step details" also puts title / description on the arrows (`sd=`; default API only); a step editor (button, pencil, right-click, key E).

## 0.29.2 (2026-10-22)
Comment importers (bug #66, first part): your own ids and times on comments, an idempotent re-import, and resolved threads. Additive; migration `014_comments_import.sql` (five new columns on `comments` and a partial unique index; the database is backed up to `<db>.pre-014.bak` first). Details in [API.md](API.md) "Comments under a flow". The users registry and @mention chips are not part of this: a mention stays plain `@Name` text.
- **`POST /api/envs/:env/comments` takes:** `createdAt` (ISO 8601, kept as that instant, stored as UTC; `400` if not a time or more than 5 minutes ahead), `externalSource` + `externalId` (both or neither, at most 200 characters each), `authorExternalId`, `parentExternalId` (instead of `parentId`; looked up by `externalSource` + that id in the same env, so send parents first; unknown is `400`), `resolved` (true/false) with `resolvedBy` / `resolvedAt`.
- **Re-import:** posting the same (`externalSource`, `externalId`) again **updates** that comment (body, author, step, `createdAt`, `authorExternalId`; `resolved` only when you send it) and answers **`200` with `updated: true`**; a new comment is **`201`** (**breaking** only if your client checked for exactly `200` on create: creating comments answered `200` before). It never duplicates. The same pair under a different flow is `409 EXTERNAL_ID_TAKEN`. A comment someone deleted comes back on re-import. `parentExternalId` of a reply is not re-parented.
- **Resolve:** `PATCH /api/envs/:env/comments/:id {actor, resolved: true|false}`: anyone may resolve or reopen a thread (top comment; a reply is `400`, its thread decides). Body edits stay author-only and cannot be sent in the same request. Reads return `externalId`, `externalSource`, `authorExternalId`, `resolved`, `resolvedBy`, `resolvedAt` per comment (replies show their thread's state), and the thread has `resolvedThreads`.
- **Counts changed:** `GET .../comments/counts` is now the number of **open top threads** per flow (resolved threads and replies are not counted).
- **Events:** `comment.resolved` and `comment.reopened` (once per change).
- **MCP:** `add_comment` takes the same fields (and returns `updated: true` on a re-import); new `resolve_comment {env, id, author, resolved}`; `list_comments` returns the new fields.
- **Copy:** a Full copy carries the importer ids and the resolved state.
- UI: "Resolve" / "Reopen" on a thread; resolved threads are hidden behind "Show resolved (n)"; an imported comment shows its given time and a small "imported" hint (tooltip: source and id).

## 0.29.1 (2026-10-22)
UI only: a Maximize button (key F) on every flow header fills the window with the flow, its action items and comments; `max=1` in the URL opens it that way.

## 0.29.0 (2026-10-22)
Action items under each flow: owner, description, status and due date, linked to comments. Additive; migration `013_action_items.sql` (two new tables, nothing existing is touched; the database is backed up to `<db>.pre-013.bak` first). Details in [API.md](API.md) "Action items under a flow".
- **REST:** `GET /api/envs/:env/action-items?anchor=flow:<s>/<i>[&draft=]` -> `{items, events, next}`; `GET .../action-items/counts` -> `{anchor: openCount}`; `POST` `{anchor, owner, description, status?, due?, step?, commentId?, actor}`; `PATCH .../:id` `{actor, owner?, description?, status?, due? (null clears), step? (null clears)}`; `DELETE .../:id?actor=`. Status is `open | progress | done | dropped`; `due` is `YYYY-MM-DD`. Numbers (`#1`, `#2`...) are per flow and never reused.
- **Rules:** anyone edits any field (the `actor` is kept in `updatedBy`); only the creator deletes (`403 NOT_CREATOR`). Validation errors are `400 VALIDATION`. Any environment takes them, sealed ones too, and `?draft=` works like comments.
- **Events (`GET /api/events`):** `action_item.created`, `action_item.updated`, `action_item.deleted`, each with `env` and `data {anchor, id, number, status, actor}`.
- **MCP:** `list_action_items {env, service, ingress, draft?}`, `add_action_item {env, service, ingress, owner, description, author, status?, due?, step?, commentId?, draft?}`, `update_action_item {env, id, author, owner?, description?, status?, due?, step?}`. What MCP writes has `source: "ai"` (a "by AI" chip in the UI). The tool list hash moved (three tools added).
- **Copy:** a Full copy carries items, their events and the comment links; Blank and Components copies do not.
- UI: an "Action items (3 open · 5)" section above Comments, "+ Action item" and "Make action item" on comments, events under a comment, and an open-actions badge per entry in the Flows list. The static preview shows them.

## 0.28.4 (2026-10-22)
Flows list in design environments, from #65. No migration.
- **Breaking (default flip):** a Components copy (`POST /api/envs {mode: "components"}`, MCP `create_env`) now defaults to `entryPoints: "none"`: copied ingress get `entryPoint: false` and are not entry points. Pass `entryPoints: "keep"` for the 0.28.3 behaviour. Full copies still default to `keep`. Existing environments are unchanged. `create_env`'s description changed (the tool list hash moved).
- UI: in a design environment the Flows list shows flows only (an entry point with a flow name, a description or `entryPoint: true`). "All endpoints" lists every endpoint as before and is kept in the URL (`endpoints=all`). A component's own list and harvested environments are unchanged.
- "Changed only" compares against the baseline, so a copied item equal to the baseline is not marked. This could not be reproduced on a fresh copy, an import or a `behaviour: true` copy; if you still see copies marked as changed, add to #65 how the environment was made.

## 0.28.3 (2026-10-21)
Two Components-copy options from the importer's bugs. Additive; no migration. Details in [API.md](API.md) (`POST /api/envs`) and [DESIGN-IMPORT.md](DESIGN-IMPORT.md).
- **`entryPoints: "keep" | "none"`** on `POST /api/envs` and MCP `create_env` (#63; default `keep`, today's behaviour). `none` sets `entryPoint: false` on every copied ingress, in the environment and in its baseline, so the copies are not entry points, show no marks and diff as unchanged; ingress added later are unaffected. Works for `components` and `full`; `422` for another value or for `blank`.
- **`infraGroupPath`** (#64; components mode, default `infra`): the synthetic `<source>-infra` service now has a `groupPath` (it had none), so it is a box in the subsystem view. Validated like any groupPath; it need not exist in `groups` (a derived box). **Behaviour change:** new Components copies carry `groupPath: "infra"` on that service. Existing copies are not migrated: set its `groupPath` with one edit.

## 0.28.2 (2026-10-21)
Flow-to-flow relations (#50). Additive; no migration (the table came with 012). Details in [API.md](API.md) "Flow relations" and [DESIGN-IMPORT.md](DESIGN-IMPORT.md).
- **Plan `links[]` between flows are applied now** (they were skipped with "flow relations land in 0.28.2"): `{from: "flow:<s>/<i>", to: "flow:<s>/<i>", type, note?}` with `type` one of `contradicts`, `variant-of`, `supersedes`, `same-topic` (`variant`, `variant_of`, `same_topic` accepted) becomes the draft item `rel:<id>`. A bad one is a warning and is skipped. The result's `links.flow` counts them, `links.skipped` / `skipped.links` only the ones not applied. **Counts that moved:** a plan with flow relations adds one op each.
- **Drafts imported before 0.28.2:** `POST .../drafts/:slug/plan/links` (MCP `apply_plan_links`) now adds their kept relations as well (`409 NO_CHANGE` when nothing is new).
- **Edits:** `{kind: 'flow-relation', from: {service, ingress}, to: {service, ingress}, type, note?, id?}` (`id` changes an existing relation); `{kind: 'delete', anchor: 'rel:<id>'}`. New codes `BAD_TYPE`, `NO_FLOW`, `SAME_FLOW`. A symmetric type (`contradicts`, `same-topic`) is stored once whichever flow is `from`. Deleting a component or endpoint deletes the relations that name it, in the same request.
- **REST:** `GET /api/envs/:env/flow-relations?service=&ingress=&type=&draft=`: `[{id, type, from, to, note?, other, direction, phrase}]`, with `phrase` written for the asking flow ("supersedes" / "is superseded by"). Design environments only (a sealed one answers `[]`).
- **MCP:** `list_flow_relations {env, draft?, service?, ingress?, type?}` (read); writes through `edit_design`. `edit_design`'s description changed (the tool list hash moved).
- **Marks:** `rel:<id>` New / Changed / Removed, counted in `counts.relations`. A Full copy of a design carries its relations.
- UI: "Related flows (n)" under the flow's description, + relation / Edit / Remove in Edit with a draft, a relation filter and a badge in the Flows list (`rel=any|<type>` in the URL). The static preview shows them.

## 0.28.1 (2026-10-21)
UI only, nothing for harvesters or importers: the subsystem level in the web UI. The 0.28.0 routes and edits are unchanged.
- **System map:** a Subsystems | Components level control (`level=subsystems` in the URL; hidden in an environment without subsystems), subsystem boxes with the rolled-up calls and the abstract links, regions round the components at component level.
- **Abstract links:** "+ link", a panel with Refine (From, Via, To), the suggestions with "Use <name>" and "Make it a call…" (the call builder). A refined link folds into its line ("includes: <name>").
- **Marks:** a subsystem's `what` now names each kind (`1 new component, 1 changed component`; a single kind reads as before).
- **Flows:** subsystem bands over the heads ("Group by subsystem", on by default) and a per-flow colour de-clash. **Settings:** `#/envs/<name>/settings` (name, icon, order, level names).

## 0.28.0 (2026-10-21)
The subsystem level (backend; the UI follows in 0.28.1). Details in [API.md](API.md) "Subsystems". Migration 012 is additive (the database is backed up to `<db>.pre-012.bak` first).
- **Breaking, plans and edits:** a component belongs to **exactly one subsystem** (maintainer decision; `alsoIn` / #51 will not be built).
  - **`422 TWO_GROUPS`**: a plan (manifest + extension), an ops request, an edit batch or `apply_import_plan` that gives one component two different subsystems is refused, nothing is written. The message names the component and both paths.
  - **`details.alsoIn` (and a top-level `alsoIn`) on a manifest header or extension is refused** with the same code ("a component belongs to one subsystem: pick one"). Remove it from your plans.
  - Changing a component's `groupPath` (edit form, ops, extension) **moves** it: the old value is replaced. A move shows on both `grp:` boxes and in the draft's changes ("subsystem: Network → Platform").
- **Breaking, small:** in the plan result `skipped.links` now counts only the links **not applied** (it counted every link before; links used to be kept and never applied). New `links: {abstract, flow, skipped}`.
  Suites that deepEqual `GET /marks` `counts` see three new keys (`subsystems`, `links`, `relations`), and marks gain `grp:` anchors (see below).
- **Plan import** now applies `links[]`: an abstract link (ends `grp:` / `svc:` / `ing:`, `egr:` as `from`, no `type`) becomes `link:<id ?? slug(name)>`; a bad link is a warning and is skipped, the rest imports; a typed flow link is skipped
  with "flow relations land in 0.28.2". `environment.groups` the design lacks become subsystems (with `icon`); a different label for a known key is a warning. **Refine, do not delete:** when a link's ends become endpoints, set its `refinedBy`
  (the `refine-link` edit) instead of deleting it; it stays and folds into its roll-up line.
- **A draft imported before 0.28** kept its links without applying them: `POST /api/envs/:env/drafts/:slug/plan/links` (MCP `apply_plan_links`, `{from?}`) re-reads them (`409 NO_CHANGE` when there is nothing new).
- **Anchors** `grp:<path>` (a subsystem's settings), `link:<id>` (abstract link), `rel:<id>` (flow relation, 0.28.2). `GET /marks` carries `grp:` and `link:` marks and `counts.subsystems` / `counts.links` / `counts.relations` (additive).
  A subsystem is New when every component in it is New, Changed when a member changed or moved or a link into it is marked; reordering never marks.
- **REST** (all take `?draft=`): `GET /api/envs/:env/subsystems`, `.../views/subsystems` (boxes, calls rolled up by subsystem, transport and mode, each counted once), `.../abstract-links[?subsystem=]`, `.../abstract-links/:id` (with `suggestions`).
  `PUT /api/envs/:env/subsystems` (sealed only; a design is `409 USE_DRAFT`) and `PUT /api/envs/:env/levels` (any environment) are annotations. `GET /api/envs/meta` groups carry `icon` (`platform agent network cloud shield database`); `POST /api/envs` `groups` accept it.
- **Edits** (`edit_design`, `POST .../edits`): `{kind: 'subsystem', key, label?, icon?, order?}`, `{kind: 'abstract-link', ...}`, `{kind: 'refine-link', id, from?, to?, use?, call?}`; `delete` accepts `grp:`, `link:`, `rel:`.
  New error codes: `BAD_KEY`, `BAD_ICON`, `GROUP_IN_USE`, `TWO_GROUPS`, `NO_END`, `BAD_END`, `SAME_END`, `NOT_INSIDE`, `REFINE_DANGLING`. `NO_GROUP` now reads the subsystems of the request's result (one added in the same request counts).
- **MCP:** `get_subsystems`, `get_subsystem_map`, `list_abstract_links`, `suggest_refinements`, `apply_plan_links`, `set_subsystem_settings` (sealed: at once; a design needs `draft`), `set_levels`. `edit_design` and `apply_import_plan` descriptions changed.
- A Full copy of a design copies its links and baseline groups; Blank and Components copies do not. Harvester ingest into a design is still `409 ENV_DESIGN`. Traces are unchanged (golden hashes identical).

## 0.27.5 (2026-10-21)
- UI: the Comments section sits under the diagram, at the bottom of the flow page (maintainer request). The diagram keeps at least 260 px; the comment pane scrolls.

## 0.27.4 (2026-10-21)
- Mermaid export and import of flows (details in [API.md](API.md) "Mermaid"). Additive; no migration.
  - Export, any environment (sealed and the static preview too): `GET /api/envs/:env/flows/mermaid?service=&ingress=&draft=` answers `text/plain`; MCP `export_mermaid {env, service, ingress, draft?}` -> `{text}`. The full trace as `sequenceDiagram`: `participant <id> as <name>` per lifeline (channels and data stores labelled by their key, the entry client an `actor`), `->>` with its `-->>` return, `-)` async, `Note over` the step description, `title` the flow name, a `%% Description:` comment.
  - Import, design environments only, always into an open draft (sealed: `409 ENV_SEALED`): `POST /api/envs/:env/drafts/:slug/mermaid/preview {text, matches?, groupPath?}` (writes nothing), `POST .../mermaid {text, matches?, groupPath?, author?}` (201), MCP `import_mermaid {env, draft, text, matches?, groupPath?, dryRun?}`.
  - Dry-run / preview shape: `{title, description, summary, participants: [{id, label, actor, match, how, candidates, source?, note?, choice, createName}], matches, components, source, creates, imports, counts {components, endpoints, calls, notes, reused}, undecided, flow {service, ingress, name?}, edits: [DesignEdit], ops, warnings: [{line?, text}]}`. An agent sends the `matches` back, corrected: participant id -> a component name, `{create: true, name?}`, `{fromSource: true}`, `{client: true}` or `{skip: true}`.
  - Matching, in order: id or `as` label equals a component name (`how` `exact` / `alias`); normalized equal (case, `-` `_` space, a trailing `-svc` / `service`); a close spelling (2 edits or fewer, only when exactly one component is that close, 4 letters or more); a name only the source environment has (`in-prod`). A name found only in the source is **never imported by itself**: the default is `create`, copying it (one level, the 2a-1 import rules, same batch) is the choice `{fromSource: true}`. A label that is a key (`sns:q`, `users-db.users`) is `infra`: skipped by default. An unmatched actor is the entry client.
  - What it makes: `component` edits for created participants; `METHOD /path` messages become `http:METHOD <callee>/<path>` endpoints, other messages `undecided` endpoints (`tbd:<callee>/<label>`, the label as the operation); `-)` messages are `mode: 'async'` calls; notes, the part after `: ` of a label and the innermost block (`[alt: cond]`) become the step's `note`; `title` is the flow name, `%% Description:` its description. New: `note` on the `call` form of `edit_design` / `POST .../edits` (the step's own text).
  - Limits and errors: a line over 2000 characters is skipped with a warning (the parser is linear); a `matches` value naming a component that is not in the design is `422 UNKNOWN_COMPONENT` (use `{create: true, name}`); on MCP, a `dryRun` that is not a boolean is a JSON-RPC `-32602` invalid-params error for every tool that takes `dryRun` (a string like `"false"` is no longer read as a real run). `%%` in exported text is written `%#37;`.
  - Re-import is idempotent: a component, endpoint (same bind key) or call (same function, bind key and occurrence) that exists is reused (`counts.reused`); nothing new answers `batch: null`.
  - Undo: each import is one batch, its ops carry `origin {kind: 'mermaid', batch}` (ops copied through `fromSource` carry `{env, version, batch}`). `DELETE /api/envs/:env/drafts/:slug/mermaid/:batch` removes them; `409 DEPENDENT_OPS` with `error.details.blocking: [{seq, op, anchor, author}]` when a later op touches what the batch made. `404` for an unknown batch.
  - UI: Export menu on a flow's header (Copy Mermaid, Download .mmd), "Edit" menu in the draft bar with "Import Mermaid…" (also on the flow header while Edit is on), a three-step dialog (paste, match, preview), and "Undo import" under the draft bar. The static preview exports; its import is refused.

## 0.27.3 (2026-10-21)
- UI: flow diagrams show the product icon of what each lifeline is: data stores and store bands (MongoDB, Redis, Postgres, DynamoDB, S3, MySQL, Elasticsearch), topics and queues (SNS, SQS, EventBridge, RabbitMQ), lambdas and gateways. Unknown kinds keep the line glyph. No API change.

## 0.27.1 (2026-10-21)
- UI: in a flow diagram each data-store collection is its own lifeline (a band names the store; more than 5 collections of one store fold into one lifeline), and every store arrow shows the operation as harvested. Reads and writes differ by line weight. Additive on the trace: a resource message also carries `storeKind` and `access` (`read` / `write` / `read_write` / `unknown`); trace hashes are unchanged (#62). Also UI: a flow with no comments starts its Comments section collapsed to one line.

## 0.27.0 (2026-10-21)
- Comments under each flow (details in [API.md](API.md) "Comments under a flow"). Additive; nothing breaks.
  - REST, any environment (sealed too, no draft needed): `GET /api/envs/:env/comments?anchor=flow:<service>/<ingress>`,
    `GET /api/envs/:env/comments/counts`, `POST` (`{anchor, step?, parentId?, author, body}`), `PATCH /:id`, `DELETE /:id?author=`.
    The anchor is `flow:<service>/<ingress>`; `?draft=` lets a flow that exists only in an open draft be discussed.
  - MCP: `list_comments {env, service, ingress, draft?, since?}` (plain `text` and sanitized `html`, replies nested; `since` is for polling)
    and `add_comment {env, service, ingress, author, body, step?, parentId?, draft?}`.
  - What an agent must know: the body is HTML limited to an allowlist (`p br b strong i em s del strike u ul ol li a table thead tbody tr th td span code pre blockquote`;
    links `http(s)` only; colours are `cc-*` classes). Everything else is stripped, text is escaped, 20 000 characters at most (`422`).
    For `add_comment` you can send plain text with Markdown-lite (`**bold**`, `~~strike~~`, `- ` lists) instead of HTML.
    A comment is by `author` (at most 80 characters); only that author can edit or delete it (naive identity, `403` otherwise).
    Replies are one level deep. A `step` is a step key (`#step:...`) of the flow's trace, else `400`.
  - A Full copy of an environment copies its comments; Blank and Components copies do not.
  - Push events `comment.created`, `comment.edited`, `comment.deleted` (`env`, `data {anchor, id, author, text}`).
  - Migration 011 (`comments` table, additive; the database is backed up to `<db>.pre-011.bak` first).

## 0.26.2 (2026-10-21)
- UI: the app icon is now option D, two lifelines.

## 0.26.1 (2026-10-21)
- UI: new app icon (favicon, touch icon, rail logo).

## 0.26.0 (2026-10-21)
- UI only (2a-2):
  - references (lock), partial-flow line, Import panel
  - edit forms, "+ call", "+ component"
  - editable flow names, component colours
  - Flows list: Subsystem/Component filters, change marks, "Changed only"; collapsible list
  - Inventory subsystem filter
- Data your plans already carry now shows in the UI: links (#54), `details.runtime` (Kubernetes icon, #49), the
  empty-flow hint (#59), and flow text in draft review (#57).

## 0.25.3 (2026-10-21)
- **#58:** `POST /api/envs` (MCP `create_env`) takes `behaviour: true` with `mode: "components"`. It copies the picked
  services' functions and steps into the env and its baseline, so they show no marks and their flows trace like the
  source. The default is false (endpoints stay references to the source).
- **#59:** a trace of an endpoint with no handler function that did not come from a source env returns an empty
  flow, `noHandler: true`, instead of 404. A reference to a source env keeps `409 NO_HANDLER`.
- **#56:** a discarded draft's slug can be reused. The old record is renamed `<slug>~<id>`.
- **#55:** ingress `entryPoint: true|false` (manifest, plan, design edits). `false` is never an entry point; `true`
  always is. When absent, the old rule applies. Set `entryPoint: false` on hop ingresses (tunnel, BGP, BFD) and keep
  their real transport.
- **#54:** `links: {main?: {label, url}, sub?: [{label, url}]}` (http(s) only, label 1–120 characters, ≤ 20 sub) on
  the service header, function and ingress (manifest, plan, edits), and on flows (`PUT /flow-names`, plan
  `flows[].links`). It is returned in the service view, in entry points (`links`, `flowLinks`), in trace
  `start.links` and in `/flow-names`. Flows with links but no name are listed with `name: null`.
- **#49:** `details.runtime` must be one of `k8s-pod | k8s-deployment | k8s-daemonset | k8s-operator | k8s-job`
  (component edit `runtime`).
- The edit form semantics: `links` absent keeps the stored value, `null` removes it, an object replaces it. There is
  a new `function` edit kind.
- Migration 009 (`flow_links`).

## 0.25.2 (2026-10-21)
- **#47:** assumed values (basis + reason) in the contract. See HARVESTER-GUIDE.md. Migration 010.

## 0.25.0 (2026-10-21)
- References and partial flows: marks carry `refs`, a trace message carries `reference`, entry points carry
  `partial`.
- One-level import into a draft: `GET …/drafts/:slug/import/preview?source=&anchor=`, `POST …/import`; MCP
  `import_preview`, `import_into_draft`.
- Design edits: `POST /api/envs/:env/drafts/:slug/edits {edit}` and MCP `edit_design`. The edit kinds are component,
  endpoint, call, flow and DTO.
- **Breaking:** the manual CRUD routes and the MCP tools `upsert_entity` / `delete_entity` are removed. In a design
  env, write through drafts. A sealed env takes harvester ingest only.
- **#52:** flow names show in plain reads too (entry points, `flows/counts`, search, trace `start.name`, MCP).
- **#53:** up to 5000 ops per plan, edits or ops request (was 500), applied in one transaction.
- Component colours: `GET /api/envs/meta` returns `colors` ({component: slot 1..8}).
- Migration 008.

## Coming next
- 0.28.1: the subsystem level in the UI (map level switch, link panel, flow bands, settings page).
