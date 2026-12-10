---
title: Audit API
section: api
slug: audit
order: 7
label: Audit
source: packages/api-client/openapi.json
summary: The audit log and its export.
---
The append-only audit log: search and export. This page lists 2 operations.

Set variables in the [API overview](/docs/api/overview/). Download [OpenAPI](/assets/api/openapi.json).

## Operations

| Operation | What it does |
|---|---|
| [`GET /api/v1/audit`](#get-apiv1audit) | Audit events the caller may read, newest first, filtered by actor, target, action prefix, outcome and time, and paged with `after` and `next`. |
| [`GET /api/v1/audit/export`](#get-apiv1auditexport) | Exports the audit events the caller may read, with the same filters as the list (`limit` does not apply), newest first, as CSV or JSON lines. |

## Details

### `GET /api/v1/audit`

Audit events the caller may read, newest first, filtered by actor, target, action prefix, outcome and time, and paged with `after` and `next`. Needs `audit.read` (platform-wide, or limited to the events of the caller's organisations, projects and applications) and a database.

**Operation ID:** `audit`

**Needs:** `audit.read` (platform-wide, or limited to the events of the caller's organisations, projects and applications) and a database.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `actor` | query | string | no | — | Who acted: their stable id (`user:<uuid>`, `service:<uuid>`, `token:<name>`) or, ignoring case, the name they had when they acted. |
| `target` | query | string | no | — | What was acted on, exactly as recorded (e.g. `local-account:ada` or a group's name). |
| `action` | query | string | no | — | Only actions starting with this, e.g. `role.` or `emergency_access.`. |
| `outcome` | query | string | no | — | `success`, `denied` or `failed`. |
| `from` | query | string | no | — | RFC 3339: events at or after this time. |
| `to` | query | string | no | — | RFC 3339: events before this time. |
| `after` | query | string | no | — | Paging: the `next` of the previous page. |
| `limit` | query | integer | no | `100` | Events per page, 1 to 500 (default 100). Not used by the export. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**With options** (`action`, `outcome`, `limit`):

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit?action=application.&outcome=success&limit=5" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**Next page:** repeat the request with `after` set to the response's `next`. The last page has no `next`.

**TypeScript:**

```ts
const result = await client.request("audit", { query: { action: "application.", outcome: "success", limit: 5 } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "items": [
    {
      "id": 131,
      "at": "2026-12-10T12:26:13.047739Z",
      "actor": "user:d8d68d6a-a8e0-4452-8c89-a011427bb0f0",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "724a7288-4aa4-4f48-adb0-a4351f0c308c",
        "organization": "1b1eccec-a645-4ee6-afa7-860712dfcdb0",
        "project": "6fe918a0-cb42-4e79-994b-2ab0e7f93209"
      },
      "detail": {
        "approval": "7c37092c-a56c-47cd-9950-385523f58608",
        "kind": "terminal",
        "name": "ada",
        "requestId": "1f44df19-1983-4316-bd1e-0452c53d1306",
        "session": "beda0333-9d95-4c02-9f58-81ba5987412b"
      }
    },
    {
      "id": 130,
      "at": "2026-12-10T12:26:12.747597Z",
      "actor": "user:242443dc-2c92-4be9-9207-850a27dcc4cb",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "7c37092c-a56c-47cd-9950-385523f58608",
        "name": "grace",
        "requestId": "508f86a0-fb3d-45d7-8b6a-4cdfcd60f094",
        "requester": "user:d8d68d6a-a8e0-4452-8c89-a011427bb0f0"
      }
    }
  ],
  "next": "32"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `unauthenticated`, `invalid_token` |
| `403` | `forbidden` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured` |

### `GET /api/v1/audit/export`

Exports the audit events the caller may read, with the same filters as the list (`limit` does not apply), newest first, as CSV or JSON lines. Streamed one database page at a time. Needs `audit.read`; the export itself is audited as `audit.exported` with its filters.

**Operation ID:** `audit_export`

**Needs:** `audit.read`; the export itself is audited as `audit.exported` with its filters.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `actor` | query | string | no | — | Who acted: their stable id (`user:<uuid>`, `service:<uuid>`, `token:<name>`) or, ignoring case, the name they had when they acted. |
| `target` | query | string | no | — | What was acted on, exactly as recorded (e.g. `local-account:ada` or a group's name). |
| `action` | query | string | no | — | Only actions starting with this, e.g. `role.` or `emergency_access.`. |
| `outcome` | query | string | no | — | `success`, `denied` or `failed`. |
| `from` | query | string | no | — | RFC 3339: events at or after this time. |
| `to` | query | string | no | — | RFC 3339: events before this time. |
| `after` | query | string | no | — | Paging: the `next` of the previous page. |
| `limit` | query | integer | no | `100` | Events per page, 1 to 500 (default 100). Not used by the export. |
| `format` | query | string | no | `jsonl` | `csv` or `jsonl` (one JSON object per line, as the list returns them). Default `jsonl`. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

For `text/csv`:

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

For `application/x-ndjson`:

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=jsonl" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/x-ndjson"
```

**With options** (`action`, `from`):

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-09T12%3A26%3A13Z" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("audit_export", { query: { format: "csv" } });
```

**Response `200`** — The events: CSV with a header row, or one JSON object per line.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 133 lines.

```text
id,at,actor,actorName,actorType,action,target,outcome,requestId,scope,detail
132,2026-12-10T12:26:13.316446Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,3be3be88-2825-4c05-bc64-6efa046160bc,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""3be3be88-2825-4c05-bc64-6efa046160bc"",""role"":""fabric-admin""}"
131,2026-12-10T12:26:13.047739Z,user:d8d68d6a-a8e0-4452-8c89-a011427bb0f0,ada,user,session.request,instance:shop/shop-db-01,success,1f44df19-1983-4316-bd1e-0452c53d1306,"{""application"":""724a7288-4aa4-4f48-adb0-a4351f0c308c"",""organization"":""1b1eccec-a645-4ee6-afa7-860712dfcdb0"",""project"":""6fe918a0-cb42-4e79-994b-2ab0e7f93209""}","{""approval"":""7c37092c-a56c-47cd-9950-385523f58608"",""kind"":""terminal"",""name"":""ada"",""requestId"":""1f44df19-1983-4316-bd1e-0452c53d1306"",""session"":""beda0333-9d95-4c02-9f58-81ba5987412b""}"
130,2026-12-10T12:26:12.747597Z,user:242443dc-2c92-4be9-9207-850a27dcc4cb,grace,user,approval.grant,instance:shop/shop-db-01,success,508f86a0-fb3d-45d7-8b6a-4cdfcd60f094,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""7c37092c-a56c-47cd-9950-385523f58608"",""name"":""grace"",""requestId"":""508f86a0-fb3d-45d7-8b6a-4cdfcd60f094"",""requester"":""user:d8d68d6a-a8e0-4452-8c89-a011427bb0f0""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 133 lines.

```text
{"id":133,"at":"2026-12-10T12:26:13.509493Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"066edd11-ca82-4c04-8e2f-1489ae4ffb18","role":"fabric-admin"}}
{"id":132,"at":"2026-12-10T12:26:13.316446Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"3be3be88-2825-4c05-bc64-6efa046160bc","role":"fabric-admin"}}
{"id":131,"at":"2026-12-10T12:26:13.047739Z","actor":"user:d8d68d6a-a8e0-4452-8c89-a011427bb0f0","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"724a7288-4aa4-4f48-adb0-a4351f0c308c","organization":"1b1eccec-a645-4ee6-afa7-860712dfcdb0","project":"6fe918a0-cb42-4e79-994b-2ab0e7f93209"},"detail":{"approval":"7c37092c-a56c-47cd-9950-385523f58608","kind":"terminal","name":"ada","requestId":"1f44df19-1983-4316-bd1e-0452c53d1306","session":"beda0333-9d95-4c02-9f58-81ba5987412b"}}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `unauthenticated`, `invalid_token` |
| `403` | `forbidden` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured` |

