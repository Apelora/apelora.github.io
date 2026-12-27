---
title: Sessions API
section: api
slug: sessions
order: 9
label: Sessions
source: packages/api-client/openapi.json
summary: Terminal sessions into modules.
---
Terminal sessions into running modules. This page lists 6 operations.

Set variables in the [API overview](/docs/api/overview/). Download [OpenAPI](/assets/api/openapi.json).

## Operations

| Operation | What it does |
|---|---|
| [`GET /api/v1/applications/{name}/access`](#get-apiv1applicationsnameaccess) | What the caller may open on each instance of the application now, with the reason when not. |
| [`GET /api/v1/applications/{name}/instances/{instance}/file`](#get-apiv1applicationsnameinstancesinstancefile) | Copies a file out of a running Linux module, read as the user a terminal session runs as. |
| [`PUT /api/v1/applications/{name}/instances/{instance}/file`](#put-apiv1applicationsnameinstancesinstancefile) | Copies a file into a running Linux module, written as the user a terminal session runs as. |
| [`POST /api/v1/applications/{name}/instances/{instance}/remote-sessions`](#post-apiv1applicationsnameinstancesinstanceremote-sessions) | Opens a session: checks the caller, the instance and the approval rule, and answers with a single-use ticket for the websocket. |
| [`GET /api/v1/remote-sessions`](#get-apiv1remote-sessions) | Open sessions the caller started, and those on applications they may operate. |
| [`DELETE /api/v1/remote-sessions/{id}`](#delete-apiv1remote-sessionsid) | Ends a session within about a second, whichever control plane process serves it. |

## Details

### `GET /api/v1/applications/{name}/access`

What the caller may open on each instance of the application now, with the reason when not. This is the source for the interface's menu entries. Needs `application.view`.

**Operation ID:** `application_access`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/access" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("application_access", { params: { name: "shop" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "instance": "shop-db-01",
      "module": "db-01",
      "guestOs": "linux",
      "status": "Running",
      "kinds": [
        {
          "kind": "terminal",
          "allowed": false,
          "reason": "interactive sessions are for signed-in people",
          "approvalRequired": false
        }
      ]
    },
    {
      "instance": "shop-web-01",
      "module": "web-01",
      "guestOs": "linux",
      "status": "Running",
      "kinds": [
        {
          "kind": "terminal",
          "allowed": false,
          "reason": "interactive sessions are for signed-in people",
          "approvalRequired": false
        }
      ]
    }
  ],
  "observed": true,
  "provider": "mock",
  "idleSecs": 900,
  "maxSecs": 3600,
  "fileMaxBytes": 67108864
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}/instances/{instance}/file`

Copies a file out of a running Linux module, read as the user a terminal session runs as. Needs `instance.console` on the application; in production also an approval (`Apelora-Approval: <id>`) of `instance.console` on `instance:<application>/<instance>`; with `asRoot`, both are for `instance.root`. Not for personal tokens. An answer that ends before `Content-Length` bytes is incomplete.

**Operation ID:** `copy_file_out`

**Needs:** `instance.console` on the application; in production also an approval (`Apelora-Approval: <id>`) of `instance.console` on `instance:<application>/<instance>`; with `asRoot`, both are for `instance.root`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `instance` | path | string | yes | — | Instance name |
| `path` | query | string | yes | — | Absolute path of the file inside the instance. |
| `asRoot` | query | boolean | no | — | Read it as the module's root user, which needs `instance.root`. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
# APPROVAL_ID: the id of the approval another person granted (POST /api/v1/approvals).
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/instances/shop-db-01/file?path=%2Ftmp%2Fsettings.conf" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/octet-stream" \
  -H "Apelora-Approval: $APPROVAL_ID" \
  --output settings.conf
```

**With options** (`path`, `asRoot`):

```sh
# APPROVAL_ID: the id of the approval another person granted (POST /api/v1/approvals).
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/instances/shop-db-01/file?path=%2Fetc%2Fshop.conf&asRoot=true" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/octet-stream" \
  -H "Apelora-Approval: $APPROVAL_ID" \
  --output settings.conf
```

**TypeScript:**

```ts
const result = await client.request("copy_file_out", { params: { name: "shop", instance: "shop-db-01" }, query: { path: "/etc/shop.conf", asRoot: true }, approvalId });
```

**Response `200`** — The file's content.

Content-Type: `application/octet-stream`.

**Example response** from a test installation; your IDs, names and times differ.

```text
pool_size = 20
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `personal_token_refused`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `file_not_found`, `not_found` |
| `409` | `approval_invalid`, `approval_required`, `file_unavailable`, `instance_state_unknown`, `session_unavailable`, `too_many_sessions` |
| `413` | `file_too_large` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `file_copy_failed`, `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `console_disabled`, `file_copy_disabled`, `database_not_configured`, `store_unavailable` |

### `PUT /api/v1/applications/{name}/instances/{instance}/file`

Copies a file into a running Linux module, written as the user a terminal session runs as. The body is the file; `Content-Length` is needed. The file appears, or changes, only once all of it has arrived. Needs `instance.console` on the application; in production also an approval (`Apelora-Approval: <id>`) of `instance.console` on `instance:<application>/<instance>`; with `asRoot`, both are for `instance.root`. Not for personal tokens.

**Operation ID:** `copy_file_in`

**Needs:** `instance.console` on the application; in production also an approval (`Apelora-Approval: <id>`) of `instance.console` on `instance:<application>/<instance>`; with `asRoot`, both are for `instance.root`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `instance` | path | string | yes | — | Instance name |
| `path` | query | string | yes | — | Absolute path the file gets inside the instance. Its folder must exist. |
| `replace` | query | boolean | no | — | Replace a file that is there already; without it such a copy is refused. |
| `asRoot` | query | boolean | no | — | Write it as the module's root user, which needs `instance.root`. A new file belongs to root; a replaced one keeps its owner. |

**Request body:** the file's content, as it is (`application/octet-stream`).

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
# APPROVAL_ID: the id of the approval another person granted (POST /api/v1/approvals).
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/applications/shop/instances/shop-db-01/file?path=%2Ftmp%2Fsettings.conf" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Apelora-Approval: $APPROVAL_ID" \
  -H "Content-Type: application/octet-stream" \
  --upload-file settings.conf
```

**With options** (`path`, `replace`, `asRoot`):

```sh
# APPROVAL_ID: the id of the approval another person granted (POST /api/v1/approvals).
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/applications/shop/instances/shop-db-01/file?path=%2Fetc%2Fshop.conf&replace=true&asRoot=true" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Apelora-Approval: $APPROVAL_ID" \
  -H "Content-Type: application/octet-stream" \
  --upload-file settings.conf
```

**TypeScript:**

```ts
const result = await client.request("copy_file_in", { params: { name: "shop", instance: "shop-db-01" }, query: { path: "/etc/shop.conf", replace: true, asRoot: true }, body: new Blob(["pool_size = 20\n"]), approvalId });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "instance": "shop-db-01",
  "path": "/tmp/settings.conf",
  "bytes": 15,
  "sha256": "321a6a55cc06fca17edce749ce0c09e02b2c8c4a14099c158918eacb9182e1e7"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `personal_token_refused`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `approval_invalid`, `approval_required`, `file_exists`, `file_unavailable`, `instance_state_unknown`, `session_unavailable`, `too_many_sessions` |
| `413` | `file_too_large` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `file_copy_failed`, `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `changes_wait`, `console_disabled`, `file_copy_disabled`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/applications/{name}/instances/{instance}/remote-sessions`

Opens a session: checks the caller, the instance and the approval rule, and answers with a single-use ticket for the websocket. Needs `instance.console` (terminal, PowerShell), `instance.root` (terminal as root) or `instance.desktop` (RDP) on the application; in production also an approval (`Apelora-Approval: <id>`) of that permission on `instance:<application>/<instance>`.

**Operation ID:** `open_remote_session`

**Needs:** `instance.console` (terminal, PowerShell), `instance.root` (terminal as root) or `instance.desktop` (RDP) on the application; in production also an approval (`Apelora-Approval: <id>`) of that permission on `instance:<application>/<instance>`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `instance` | path | string | yes | — | Instance name |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `cols` | integer | no | The terminal's width in characters; 80 when omitted. |
| `kind` | one of `terminal`, `root-terminal`, `valkey-cli`, `psql`, `mysql`, `powershell`, `rdp` | yes | One of the session kinds returned by the application access list. |
| `rows` | integer | no | The terminal's height in lines; 24 when omitted. |

```json
{
  "kind": "terminal",
  "cols": 120,
  "rows": 32
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
# APPROVAL_ID: the id of the approval another person granted (POST /api/v1/approvals).
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/shop/instances/shop-db-01/remote-sessions" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Apelora-Approval: $APPROVAL_ID" \
  -H "Content-Type: application/json" \
  --data-raw '{"kind":"terminal","cols":120,"rows":32}'
```

**TypeScript:**

```ts
const result = await client.request("open_remote_session", { params: { name: "shop", instance: "shop-db-01" }, body: { kind: "terminal", cols: 120, rows: 32 }, approvalId });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "11da2918-a937-4665-8019-c4dadbcd5eb1",
  "ticket": "<one-time session ticket>",
  "expiresAt": "2026-12-27T05:59:00.023036Z",
  "connectPath": "/api/v1/remote-sessions/connect",
  "protocol": "apelora.session.v1",
  "kind": "terminal",
  "instance": "shop-db-01",
  "idleSecs": 900,
  "maxSecs": 3600,
  "provider": "mock"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `personal_token_refused`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `approval_invalid`, `approval_required`, `instance_state_unknown`, `session_unavailable`, `too_many_sessions` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `console_disabled`, `no_randomness`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/remote-sessions`

Open sessions the caller started, and those on applications they may operate.

**Operation ID:** `remote_sessions`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/remote-sessions" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("remote_sessions", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": []
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `store_unavailable` |

### `DELETE /api/v1/remote-sessions/{id}`

Ends a session within about a second, whichever control plane process serves it. Allowed for the person who has it and for whoever may operate its application. Anything else answers 404.

**Operation ID:** `end_remote_session`

**Needs:** a signed-in caller; the server decides what that caller may see.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Session id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/remote-sessions/11da2918-a937-4665-8019-c4dadbcd5eb1" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("end_remote_session", { params: { id: "11da2918-a937-4665-8019-c4dadbcd5eb1" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

