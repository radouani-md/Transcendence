# TOUCHLINE — QA AUDIT REPORT

First-pass audit of the repository and the existing local development stack. File paths in this report are relative to `ft_transcendence/`.

## A. Executive Summary

**Release readiness — BLOCKED.** The frontend fails its TypeScript gate, and an executed client test reproduced the failure that prevents users from opening chat from a profile. The repository also tracks TLS private keys and populated secret-bearing environment files. Source review found that account deletion can remove a user's profile and posts before the auth operation fails, and that session invalidation is enforced inconsistently across services.

The development stack was available through Nginx. The checked application comprises a Next.js frontend and seven NestJS services for auth and administration, profiles, social, marketplace, chat, matches and standings, and tickets. The backend services with persistent state use service-specific PostgreSQL databases. Nginx routes API requests and the chat WebSocket upgrade. Auth issues Bearer access tokens and manages refresh sessions. Profile delegates access-token verification to auth, while several other services verify tokens locally.

This pass exercised public routing, login rendering, invalid auth requests, unauthenticated and malformed-token rejection, public-profile lookup boundaries, and mocked standings and profile-to-chat behavior. Successful registration and sign-in, authenticated user workflows, cross-user security behavior, purchase concurrency, and data mutations were not executed. Security findings use defensive source and repository inspection. Testing did not contact the football provider, send email, or modify application source, dependencies, configuration, databases, or volumes.

## B. Bug Summary

| Severity | Confirmed | Code-confirmed | Suspected |
|---|---:|---:|---:|
| Critical | 0 | 0 | 0 |
| High | 3 | 3 | 1 |
| Medium | 2 | 6 | 1 |
| Low | 0 | 0 | 0 |

Fourteen findings have direct execution or source evidence. Two additional findings require a product-policy decision or further verification.

## C. Bug Register

| ID | Severity | Service/Feature | Bug Title | Confidence |
|---|---|---|---|---|
| BUG-001 | P1 High | Settings, auth, profile, social | Account deletion can erase content and leave the account active | CODE-CONFIRMED |
| BUG-002 | P1 High | Auth | Account deletion handler lacks an ownership check | CODE-CONFIRMED |
| BUG-003 | P1 High | Infrastructure, matches, marketplace, social | Sensitive configuration and TLS private keys are tracked in Git | CONFIRMED |
| BUG-004 | P1 High | Profile, chat | Profile Message action discards the conversation ID | CONFIRMED |
| BUG-005 | P1 High | Frontend, internationalization | Duplicate translation keys fail frontend type checking | CONFIRMED |
| BUG-006 | P1 High | Auth, chat, marketplace, social, tickets | Revoked sessions are evaluated differently by downstream services | CODE-CONFIRMED |
| BUG-007 | P1 High | Signup, social, tickets | Public signup grants the club role without a verification decision | SUSPECTED |
| BUG-008 | P2 Medium | Frontend routing | Tracked test page returns HTTP 500 | CONFIRMED |
| BUG-009 | P2 Medium | Profile | Visiting another profile loads media based on the viewer's role | CODE-CONFIRMED |
| BUG-010 | P2 Medium | Profile | Photo actions leave the displayed gallery stale | CODE-CONFIRMED |
| BUG-011 | P2 Medium | Auth internal API | Internal user lookup lacks service authentication | CODE-CONFIRMED |
| BUG-012 | P2 Medium | Matches, social | Upstream calls have no application-defined deadline | CODE-CONFIRMED |
| BUG-013 | P2 Medium | Docker Compose | Default Compose references a missing auth service directory | CONFIRMED |
| BUG-014 | P2 Medium | Social, profile | Bulk account cleanup leaves uploaded files on disk | CODE-CONFIRMED |
| BUG-015 | P2 Medium | Tickets | Replaying a purchase consumes another ticket | CODE-CONFIRMED |
| BUG-016 | P2 Medium | Marketplace | A listing may be purchasable by multiple buyers | SUSPECTED |

## D. Detailed Bug Reports

### BUG-001 — Account deletion can erase content and leave the account active

**Severity and priority** — P1 High. **Confidence** — CODE-CONFIRMED.  
**Affected workflow** — Settings → Delete account, spanning profile, social and auth.  
**Files** — `frontend/src/app/(main)/settings/page.tsx:136–146`, `frontend/src/lib/api/setting.ts:188–232`, `services/auth-service-hajar/src/auth/auth.controller.ts:330–333`, `services/profile-service/src/profile/profile.service.ts:526–538`, `services/social-service/src/post/post.service.ts:316–327`.

**Preconditions** — Disposable account with a profile and, for a club, an existing post in an isolated stack.  
**Steps to reproduce** — In an isolated environment, use Settings to confirm deletion. Record the three service outcomes. Check whether the same account can still sign in and whether its profile and post remain available.  
**Expected** — Deletion completes across required services or leaves a recoverable state that can be retried.  
**Actual and evidence** — The client deletes the profile, then posts, then calls `DELETE /auth/delete/`. The auth controller declares `delete:userId` and requires a UUID route parameter the UI never sends. A later failure cannot undo the earlier committed deletes. Retrying from the beginning can stop on a missing profile.  
**Impact and root cause** — A user's profile and posts can be lost while the login account remains. A frontend sequence coordinates independent destructive operations without a stable self-delete endpoint, durable operation state, or retry handling.  
**Recommended fix** — Resolve self-deletion from the authenticated identity in auth. Coordinate downstream cleanup in a retryable server-side operation with an explicit completion state and idempotent per-service handlers.  
**Retest** — Inject a failure at each service boundary in isolation, repeat the same request, and verify eventual consistency and session invalidation.

### BUG-002 — Account deletion handler lacks an ownership check

**Severity and priority** — P1 High. **Confidence** — CODE-CONFIRMED at handler level.  
**Affected endpoint** — Auth account deletion handler.  
**Files** — `services/auth-service-hajar/src/auth/auth.controller.ts:330–333`, `services/auth-service-hajar/src/auth/auth.service.ts:934–943`, `services/auth-service-hajar/src/admin/admin.controller.ts:23–74`.

**Preconditions** — The handler receives a valid target ID and an authenticated session. Routing of the parameterized handler was not exercised.  
**Review steps** — Trace the deletion target from the controller to the Prisma write. Check which authenticated claims reach the handler and where the authorization decision occurs.  
**Expected** — Self-deletion uses the session's subject. Any administrator deletion uses a separate, explicitly role-guarded operation.  
**Actual and evidence** — The JWT guard authenticates the caller. The controller passes only the path's user ID to the service, which deletes the matching record. The handler never compares the target with the authenticated subject or checks an administrative role.  
**Impact and root cause** — The handler has no protection against deleting another user's account if reached with that user's ID. Authentication is present, but resource authorization is missing. Fixing the route mismatch in BUG-001 alone would preserve this defect.  
**Recommended fix** — Remove the caller-supplied target from self-deletion and keep admin deletion under its existing administrative authorization path.  
**Retest** — Add mocked controller and service authorization assertions that a self-deletion request can affect only the authenticated account.

### BUG-003 — Sensitive configuration and TLS private keys are tracked in Git

**Severity and priority** — P1 High. **Confidence** — CONFIRMED for repository exposure.  
**Affected area** — Nginx TLS and backend environment configuration.  
**Files** — `infrastructure/nginx/nginx.conf:11–12`, `infrastructure/nginx/ssl/server.key`, `infrastructure/nginx/ssl/server2.key`, `services/matches-service/.env`, `services/social-service/.env`, `services/marketplace-service/.env`.

**Preconditions** — Read access to the repository.  
**Verification steps** — Use `git ls-files` on the named paths. Validate the private-key files with OpenSSL using no-output mode. Check only names and presence of values for secret-bearing environment variables.  
**Expected** — The repository contains environment templates and instructions for generating or provisioning unique keys per environment.  
**Actual and evidence** — Git tracks both TLS files and all three environment files. Both TLS key files parsed as private keys without a passphrase, and Nginx references one. A football-provider key variable and database URL variables are populated. No external credential validity or deployment reuse was verified.  
**Impact and root cause** — Repository readers receive the checked-in key material. Exposure of an active provider credential or reusable database credential depends on whether the values were ever valid outside the local setup. Sensitive configuration is stored with application code.  
**Recommended fix** — Rotate any material used beyond throwaway development, provision environment-specific secrets outside Git, and assess repository history exposure.  
**Retest** — Verify a clean checkout contains no private keys or populated secret variables. Check TLS and football-provider configuration in a provisioned test environment without printing credentials.

### BUG-004 — Profile Message action discards the conversation ID

**Severity and priority** — P1 High. **Confidence** — CONFIRMED by an executed frontend client test with mocked HTTP.  
**Affected workflow** — Another user's profile → Message → chat.  
**Files** — `frontend/src/lib/api/profile.ts:145–162`, `frontend/src/app/(main)/profile/page.tsx:198–207`, `frontend/src/lib/api/chat.ts`.

**Preconditions** — A successful conversation creation response. The executed check used a synthetic HTTP 201 response containing an ID.  
**Steps to reproduce** — Invoke the profile helper with a mocked successful response, then read the result's `id` using the same expression as the profile handler. In an isolated browser retest, click Message on another profile.  
**Expected** — The helper returns the conversation and the browser opens it.  
**Actual and evidence** — The helper returned `undefined`, and the ID access threw `TypeError`. TypeScript also reported TS2339 on the same property access. The handler catches the exception and logs it, leaving the user on the profile.  
**Impact and root cause** — The user cannot open chat from the profile even when the backend request succeeds. The helper checks HTTP status but discards the response body.  
**Recommended fix** — Use the existing typed conversation-creation client and surface an actionable error if the operation fails.  
**Retest** — Verify profile-to-chat navigation with a fresh and an already-existing conversation, then exercise the failure state.

### BUG-005 — Duplicate translation keys fail frontend type checking

**Severity and priority** — P1 High. **Confidence** — CONFIRMED.  
**Affected area** — Frontend translation dictionary and release type gate.  
**Files** — `frontend/src/lib/translations.ts:230,234,694,699,1180,1186`.

**Preconditions** — Installed frontend dependencies.  
**Steps to reproduce** — From the frontend container, run `node_modules/.bin/tsc --noEmit --incremental false`.  
**Expected** — Each locale has a single definition per key and the frontend passes type checking.  
**Actual and evidence** — TypeScript returned TS1117 on six lines across the three locale objects. Other frontend diagnostics are tracked separately where their source is established. A full Next.js build was not run.  
**Impact and root cause** — The release type gate fails. Duplicate object keys can also shadow earlier translations in development.  
**Recommended fix** — Consolidate each duplicate entry into the intended locale value and check parity across the three dictionaries.  
**Retest** — Run the frontend type check and an isolated production build, then view the affected strings in English, Arabic, and French.

### BUG-006 — Revoked sessions are evaluated differently by downstream services

**Severity and priority** — P1 High. **Confidence** — CODE-CONFIRMED.  
**Affected area** — Auth, social, marketplace, chat and tickets.  
**Files** — `services/auth-service-hajar/src/auth/guards/jwt-auth.guard.ts:39–61`, `services/auth-service-hajar/src/auth/auth.service.ts:889–900`, `services/social-service/src/guards/auth.guard.ts:48–75`, `services/marketplace-service/src/guards/auth.guard.ts:48–75`, `services/chat-service/src/auth/jwt-token.service.ts:31–58`, `services/ticket-service/src/auth/auth.guard.ts:7–21`.

**Preconditions** — An access token issued before an operation that increments the session version or removes the account, while the token is still within its expiry.  
**Review steps** — Trace the password-reset session update, then compare how auth and downstream services evaluate active-session state in their guards.  
**Expected** — Services that accept the same access token apply the same account and session invalidation policy.  
**Actual and evidence** — Auth checks persisted session state after JWT verification. Social, marketplace, chat, and tickets verify the JWT locally without consulting the active account or session version. Existing chat connections also require a clear revocation policy.  
**Impact and root cause** — A session invalidated by auth can remain accepted in other services for the remainder of the token's validity, subject to each service's subsequent data checks. Session enforcement is implemented only in selected request paths.  
**Recommended fix** — Define a single revocation contract and enforce it consistently through shared verification or a bounded revocation mechanism, including WebSocket sessions.  
**Retest** — Use synthetic session records or verifier mocks to assert equivalent rejection across services after password reset and account removal.

### BUG-007 — Public signup grants the club role without a verification decision

**Severity and priority** — P1 High if clubs require approval. **Confidence** — SUSPECTED policy conflict.  
**Affected workflows** — Signup, club posts, ticket creation.  
**Files** — `frontend/src/components/components-auth/Signup.tsx:398–408`, `services/auth-service-hajar/src/auth/dto/register.dto.ts:37–39`, `services/auth-service-hajar/src/auth/auth.service.ts:73–81`, `services/social-service/src/post/post.controller.ts:37–48`, `services/ticket-service/src/tickets/tickets.service.ts:20–29`.

**Preconditions and review steps** — Check whether product policy treats self-registered clubs as authorized. Trace the signup role from the form through persistence and the club gates.  
**Expected** — If clubs must be authorized independently of signup, the account remains unprivileged until approval.  
**Actual and evidence** — The public signup explicitly offers a Club role. Auth persists that role directly. Posts and tickets rely on the resulting role without another approval check. The documented business rule does not define how a club is authorized, and the UI suggests self-registration may be intentional.  
**Impact and root cause** — If approval is required, publication and ticket listing privileges are granted before that approval, because self-declared role and verified status are represented by the same field.  
**Recommended fix and retest** — Resolve the authorization policy first. If verification is required, test that a pending club cannot publish and that an approved club can publish with valid media.

### BUG-008 — Tracked test page returns HTTP 500

**Severity and priority** — P2 Medium. **Confidence** — CONFIRMED.  
**Files and endpoint** — `frontend/src/app/(main)/test/page.tsx:1`, `GET /test`.  
**Precondition and steps** — With the development stack running, request `/test` through Nginx and run the frontend type check.  
**Expected** — An implemented route returns a valid page. A removed route returns 404.  
**Actual, evidence and impact** — HTTP 500 and TS2306. The tracked page has no module export, breaking that route and contributing to the frontend type-gate failure.  
**Fix and retest** — Remove the unused route or export its intended page. Verify the resulting HTTP status and rerun the type check.

### BUG-009 — Visiting another profile loads media based on the viewer's role

**Severity and priority** — P2 Medium. **Confidence** — CODE-CONFIRMED.  
**Files and page** — `frontend/src/app/(main)/profile/page.tsx:105–128,485–490`, visitor profile.  
**Precondition and steps** — In isolation, give a club a post and a fan a profile photo. Visit each profile with the opposite role.  
**Expected** — A profile shows media appropriate to the profile owner's role.  
**Actual, evidence and impact** — The loader chooses photos or posts from `user?.role`, while rendering chooses from `profile?.role`. The correct collection can be absent on cross-role visits.  
**Fix and retest** — Select the visitor data fetch using the target account's role and verify both visit directions, including navigation between profiles without reloading.

### BUG-010 — Photo actions leave the displayed gallery stale

**Severity and priority** — P2 Medium. **Confidence** — CODE-CONFIRMED.  
**Files and page** — `frontend/src/app/(main)/profile/page.tsx:182–196`, `frontend/src/lib/api/profile.ts:5–20`, own fan profile.  
**Precondition and steps** — With a disposable fan profile, upload a supported photo and delete a photo from the gallery. Repeat with a mocked failed request.  
**Expected** — The gallery reflects the result and displays an actionable failure state.  
**Actual, evidence and impact** — Both handlers discard the promises and never update the gallery or refetch it. The displayed list can remain stale until reload, while rejected requests can go unhandled.  
**Fix and retest** — Await each action, update or refetch after success, and surface failures. Verify the immediate gallery and the persisted state after reload.

### BUG-011 — Internal user lookup lacks service authentication

**Severity and priority** — P2 Medium. **Confidence** — CODE-CONFIRMED.  
**Files and endpoint** — `services/auth-service-hajar/src/auth/auth.controller.ts:336–351`, `services/auth-service-hajar/src/auth/auth.service.ts:550–562`, `infrastructure/nginx/nginx.conf:149–153`.  
**Precondition and review steps** — Inspect route guard metadata, the handler's validation, and the gateway's auth-service routing.  
**Expected** — An internal endpoint enforces service identity before querying account records.  
**Actual, evidence and impact** — The handler validates the ID list shape and count, but there is no service credential check. The gateway forwards the auth prefix. The projection includes account IDs, names, and usernames. This contradicts the internal-operation rule, although the returned fields are limited.  
**Fix and retest** — Apply service authentication and restrict gateway exposure. Use guard-level tests for absent and valid service identity and confirm authorized consumers still work.

### BUG-012 — Upstream calls have no application-defined deadline

**Severity and priority** — P2 Medium. **Confidence** — CODE-CONFIRMED.  
**Files and endpoints** — `services/matches-service/src/app.service.ts:11–27` for matches, `services/social-service/src/post/post.service.ts:21–39,263–267` for feed author lookup.  
**Precondition and steps** — In a mock environment, leave each upstream response pending past the intended service deadline.  
**Expected** — The request returns a bounded failure or a defined fallback.  
**Actual, evidence and impact** — Both fetch calls omit a request deadline. A stalled provider can delay matches, and stalled auth user lookup can delay feed responses even when social data is available. The standings implementation already has an explicit timeout.  
**Fix and retest** — Give each upstream a bounded deadline, handle network failure, and define a fallback for feed author metadata. Verify that a hanging mock produces the intended result within the configured budget.

### BUG-013 — Default Compose references a missing auth service directory

**Severity and priority** — P2 Medium. **Confidence** — CONFIRMED by config and filesystem checks.  
**Files and entry point** — `compose.yaml:4–22,32–52`, `Makefile:1`, default `docker compose`.  
**Precondition and steps** — In the checkout, run `docker compose -f compose.yaml config --quiet` and check whether the declared auth build context exists.  
**Expected** — A supported Compose entry point references present services and can be configured from documented inputs.  
**Actual, evidence and impact** — Default config validation stops on missing `POSTGRES_*` values in this workspace. Separately, the configured `services/auth-service` build context is absent. The explicit development file used by the Makefile validates. This affects default Compose onboarding.  
**Fix and retest** — Establish which Compose entry points are supported. Align the default with the actual directories or retire the obsolete entry point. Validate and build from a clean checkout with synthetic configuration.

### BUG-014 — Bulk account cleanup leaves uploaded files on disk

**Severity and priority** — P2 Medium. **Confidence** — CODE-CONFIRMED.  
**Files and workflow** — `services/social-service/src/post/post.service.ts:156–181,316–327`, `services/profile-service/src/profile/profile.service.ts:526–538`, `infrastructure/nginx/nginx.conf:61–76,133–139`, bulk account cleanup.  
**Precondition and steps** — In a disposable stack, create owned media and record its storage references. Invoke the authorized bulk cleanup and check both the rows and file storage.  
**Expected** — Associated media is deleted or scheduled for reliable cleanup.  
**Actual, evidence and impact** — Bulk social deletion removes database records, while the individual post path explicitly unlinks the file. Profile deletion also removes the row without cleaning up uploaded files. Files can outlive their metadata and remain served where their static URLs are still known.  
**Fix and retest** — Retain the necessary storage references during deletion and use retryable file cleanup. Verify that associated files stop being served and that a cleanup retry is safe.

### BUG-015 — Replaying a purchase consumes another ticket

**Severity and priority** — P2 Medium. **Confidence** — CODE-CONFIRMED.  
**Files and endpoint** — `services/ticket-service/src/tickets/tickets.controller.ts:28–29`, `services/ticket-service/src/tickets/tickets.service.ts:34–45`, `services/ticket-service/prisma/schema.prisma:24–31`.  
**Precondition and steps** — Seed a disposable future event with at least two seats. Simulate an interrupted response and repeat the same purchase intent.  
**Expected** — A replay returns the existing order. Separate intentional purchases can remain supported.  
**Actual, evidence and impact** — Every accepted invocation increments `sold` and inserts a new order. The transaction guards capacity, but the contract has no purchase identity for retries. A retry can consume extra capacity and create another order.  
**Fix and retest** — Persist an idempotency key and enforce uniqueness in the purchase transaction. Test replay, simultaneous retries, intentional separate purchases, and last-seat contention.

### BUG-016 — A listing may be purchasable by multiple buyers

**Severity and priority** — P2 Medium pending inventory policy. **Confidence** — SUSPECTED.  
**Files and endpoint** — `services/marketplace-service/src/product/product.service.ts:231–257`, `services/marketplace-service/prisma/schema.prisma:25–49`, `POST /api/product/:id/buy`.  
**Precondition and steps** — Establish whether the listing represents one item. If it does, submit two purchase intents from distinct disposable buyer accounts for the same test listing.  
**Expected** — A single-item listing has one successful buyer. A multi-sale listing uses its defined inventory rules.  
**Actual and evidence** — The upsert makes repeat purchases by the same buyer idempotent. The schema allows one buyer row per listing-and-buyer pair, with no single-sale state or inventory decrement.  
**Impact, root cause and fix** — If stock is limited, distinct buyers can receive successful purchase records for one item. Define the inventory model and enforce its constraint in the purchase transaction. Verify buyer counts and inventory after concurrent requests.

## E. Testing Coverage

| Service/Feature | Tests Executed | Passed | Failed | Blocked |
|---|---|---|---|---|
| Frontend routing | HTTP smoke and route error check | 11 page responses returned 200 | `/test` returned 500 | Authenticated page behavior |
| Login browser and locales | Headless Chromium DOM at 1440×900 English, 768×1024 French, 390×844 Arabic | All three showed a password field, correct document language and direction, and no root horizontal overflow | None observed in these checks | Visual inspection, keyboard flow, language selector and persistence, remaining pages |
| Frontend types | Container TypeScript no-emit | 0 | Missing test module, profile chat result typed as void, duplicate translations, and an additional generated route validator diagnostic | Full release build |
| Auth and admin | Empty login and signup, malformed signup email, unknown login, auth/admin GET rejection | 4 negative auth requests and 4 protected GET checks matched expected status | Auth unit runner failures | Successful signup/login, 2FA, refresh, expiry, duplicate values, admin role workflows |
| Profile and settings | Invalid and absent public user, own-profile Bearer rejection, source review | Public lookup returned 400/404 and own profile returned 401 for both credential cases | No live workflow failure executed | Authenticated settings, photos, account deletion and recovery |
| Social | Feed Bearer rejection, type checks and source review | Feed returned 401 for both credential cases. Build-config type check passed | Full-project type check includes invalid files under `node_modules_backup` | Club/fan posting, actual uploads, reactions, comments and pagination |
| Marketplace | Listing Bearer rejection, type checks and source review | Listing returned 401 for both credential cases. Both type checks passed | No live workflow failure executed | Product CRUD, API-key lifecycle, actual purchase and concurrency |
| Chat | Conversation-list Bearer rejection, mocked profile client, type checks and source review | List returned 401 for both credential cases. Both type checks passed | Mocked profile-to-chat test failed as detailed in BUG-004 | Real messages, ownership, unread counts, reconnect and WebSocket handling |
| Matches and standings | Existing mocked Vitest suites and type checks | 10 of 11 tests, including all 4 focused standings cases. Build-config type check passed | Obsolete sample controller test calls `getHello`. Full-project type check flags the same call | Live upstream, match statuses, logos, timezone and failure rendering |
| Tickets | List Bearer rejection, type check and purchase source review | List returned 401 for both credential cases. Type check passed | No live workflow failure executed | Listing creation, purchase, inventory, QR workflow |
| Docker and database | Compose validation, Nginx route smoke, container and DB health status | Development Compose validated. Running PostgreSQL containers reported healthy | Default Compose validation failed | Clean startup, migration rehearsal, transactions under failure, service outages |
| Notifications and sports placeholders | Source discovery only | — | — | Notification page is a heading-only placeholder. Notification and sports directories lack implemented application code |
| Search and remaining navigation | Route and source discovery | — | — | Search results, follow behavior, remaining links, and accessibility beyond the login DOM checks |

## F. Test Execution Evidence

- `git status --short` and `git status --porcelain` were clean before report creation. The report is the only added repository artifact.
- `docker ps` and `docker port touchline-nginx` showed the seven application services, frontend, Nginx on local HTTPS port 8443, and healthy PostgreSQL containers. Container uptime and PostgreSQL health do not establish application-level database coverage.
- `docker compose -f compose.dev.yaml config --quiet` exited 0. `docker compose -f compose.yaml config --quiet` exited 1 during required variable interpolation. No Compose services were started or restarted.
- Bounded loopback `curl` requests returned 200 for landing, login, signup, forgot password, home, profile, marketplace, chat, settings, matches, and tickets page documents. Seven protected GET routes returned 401 both without a token and with a deliberately invalid Bearer value. Those routes were current user, admin users, own profile, chat conversations, feed, marketplace listings, and tickets.
- Empty login and signup bodies returned 400. Signup with a malformed email returned 400. Login for a synthetic unknown account returned 401. An invalid public-profile ID returned 400 and a synthetic absent UUID returned 404. Responses were evaluated by status without dumping payloads.
- Headless Chrome via the DevTools Protocol rendered the login form at three viewport and locale combinations. The application uses the `language` cookie. Checks inspected the live DOM and root overflow, with external requests blocked. They did not assess visual overlap or text clipping.
- `node --input-type=module` invoked the actual profile conversation helper with mocked fetch. A synthetic HTTP 201 returned `undefined` from the helper, and reading its ID threw `TypeError`.
- `docker exec touchline-matches npm test -- src/standings/standings.service.spec.ts` passed 4 of 4 mocked tests covering normalized output, request deduplication, stale-cache fallback after rate limiting, and 502 when no cache exists. The full matches suite passed 10 of 11. The failing sample test expects a removed `getHello` method at `services/matches-service/src/app.controller.spec.ts:19`.
- Auth `npm test -- --runInBand` passed one host smoke test and failed to load two auth suites due to generated Prisma import resolution in Jest. The same test command inside the auth container reported three suite failures and zero completed tests. Host auth type checking also lacked two installed modules for the 2FA code. Container auth type checking passed.
- Container `tsc --noEmit --incremental false` passed for auth, chat, marketplace and tickets. Frontend failed with TS2306, TS2339, TS1117, and a generated route-validator TS2344 not independently diagnosed. Matches failed on the stale sample test. Profile failed on an e2e test importing a missing module export at `services/profile-service/test/app.e2e-spec.ts:5`. Social failed on declaration syntax under `node_modules_backup`, which its general `tsconfig.json` does not exclude. With `-p tsconfig.build.json`, the six NestJS service checks run with that config passed. These were no-emit checks. Lint and full builds were not run.
- `git ls-files`, filename-only environment inspection, and no-output OpenSSL parsing verified tracked sensitive paths without printing their contents.
- The command sandbox failed before command execution with a loopback permission error. Approved local commands were used instead. A shared development stack was available, but an isolated database and disposable-account environment were not established for this pass.

## G. Recommended Fixing Order

1. Review and rotate any active tracked credentials and key material, then remove the exposure from supported checkouts. **BUG-003**
2. Fix self-deletion and account-level authorization together. Make cleanup retryable and include media. **BUG-001, BUG-002, BUG-014**
3. Enforce session revocation and protect internal service operations. Resolve whether club approval is required. **BUG-006, BUG-011, BUG-007**
4. Restore profile-to-chat navigation and a clean frontend type check. Fix translation duplicates and the broken test route as separate changes. **BUG-004, BUG-005, BUG-008**
5. Correct profile media behavior, bound upstream calls, and align the Compose entry points. **BUG-009, BUG-010, BUG-012, BUG-013**
6. Add ticket purchase idempotency and settle marketplace inventory semantics before changing marketplace behavior. **BUG-015, BUG-016**

## H. Release Readiness

**BLOCKED.** The frontend has a reproduced type-check failure and a reproduced profile-to-chat client failure. Tracked key material requires remediation for any deployment using it. Account deletion should remain a release gate until authorization and recovery are verified with isolated data. The development stack's availability and negative Bearer checks establish basic routing and guard behavior only.

## I. Untested Areas and Next Steps

- Set up an isolated development stack with throwaway databases, disposable accounts, synthetic uploads and mock email and football providers. Use it for authenticated workflows, failure injection and concurrency verification.
- Prioritize successful registration, authentication and refresh, self-deletion recovery, fan versus club posting, authenticated profile uploads, chat across both roles, WebSocket reconnect, marketplace ownership, and ticket replay at capacity.
- Run restored auth and profile test suites, an isolated frontend production build, and a clean migration rehearsal. Separate test-only TypeScript failures from production source in the release checks.
- Exercise the language switcher through refresh and navigation, inspect rendered desktop/tablet/mobile layouts and keyboard interactions, and test matches with timezone, missing asset, postponed, cancelled and provider-timeout fixtures.
- Confirm whether club registration requires approval and whether marketplace listings are single-sale. Notifications and sports-service placeholders should be tracked as incomplete work if they enter release scope. Following is optional under the supplied business rules.
