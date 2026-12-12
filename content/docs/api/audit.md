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
      "id": 140,
      "at": "2026-12-12T19:01:55.548048Z",
      "actor": "user:607d1087-a5e7-4a79-9aba-d15139c33e80",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "2288139d-4444-40f6-afae-094ea18ea6ff",
        "organization": "010f2814-aeec-4bc4-aa9e-bcbb0ab6116f",
        "project": "98d85bee-77f1-494c-a450-b6a3c180ae27"
      },
      "detail": {
        "approval": "b998b117-9a7d-4452-94f1-9616e4a23050",
        "kind": "terminal",
        "name": "ada",
        "requestId": "a4d356ac-4618-4d29-b01d-93d691065b22",
        "session": "2ad79b94-4a78-4ac5-b2d2-8282a8e2fa91"
      }
    },
    {
      "id": 139,
      "at": "2026-12-12T19:01:55.53497Z",
      "actor": "user:dcd687c1-0e53-4181-b973-38c1e90f5d8d",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "b998b117-9a7d-4452-94f1-9616e4a23050",
        "name": "grace",
        "requestId": "8f75e970-c732-4dc1-8b43-7496f6110f80",
        "requester": "user:607d1087-a5e7-4a79-9aba-d15139c33e80"
      }
    }
  ],
  "next": "41"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-11T19%3A01%3A55Z" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("audit_export", { query: { format: "csv" } });
```

**Response `200`** — The events: CSV with a header row, or one JSON object per line.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 142 lines.

```text
id,at,actor,actorName,actorType,action,target,outcome,requestId,scope,detail
141,2026-12-12T19:01:55.592426Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,462a5667-dcc4-43fb-82cb-dbf43bbf5576,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""462a5667-dcc4-43fb-82cb-dbf43bbf5576"",""role"":""fabric-admin""}"
140,2026-12-12T19:01:55.548048Z,user:607d1087-a5e7-4a79-9aba-d15139c33e80,ada,user,session.request,instance:shop/shop-db-01,success,a4d356ac-4618-4d29-b01d-93d691065b22,"{""application"":""2288139d-4444-40f6-afae-094ea18ea6ff"",""organization"":""010f2814-aeec-4bc4-aa9e-bcbb0ab6116f"",""project"":""98d85bee-77f1-494c-a450-b6a3c180ae27""}","{""approval"":""b998b117-9a7d-4452-94f1-9616e4a23050"",""kind"":""terminal"",""name"":""ada"",""requestId"":""a4d356ac-4618-4d29-b01d-93d691065b22"",""session"":""2ad79b94-4a78-4ac5-b2d2-8282a8e2fa91""}"
139,2026-12-12T19:01:55.53497Z,user:dcd687c1-0e53-4181-b973-38c1e90f5d8d,grace,user,approval.grant,instance:shop/shop-db-01,success,8f75e970-c732-4dc1-8b43-7496f6110f80,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""b998b117-9a7d-4452-94f1-9616e4a23050"",""name"":""grace"",""requestId"":""8f75e970-c732-4dc1-8b43-7496f6110f80"",""requester"":""user:607d1087-a5e7-4a79-9aba-d15139c33e80""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 142 lines.

```text
{"id":142,"at":"2026-12-12T19:01:55.601799Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"addaee86-3690-4e06-8e4c-fe409253d9bb","role":"fabric-admin"}}
{"id":141,"at":"2026-12-12T19:01:55.592426Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"462a5667-dcc4-43fb-82cb-dbf43bbf5576","role":"fabric-admin"}}
{"id":140,"at":"2026-12-12T19:01:55.548048Z","actor":"user:607d1087-a5e7-4a79-9aba-d15139c33e80","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"2288139d-4444-40f6-afae-094ea18ea6ff","organization":"010f2814-aeec-4bc4-aa9e-bcbb0ab6116f","project":"98d85bee-77f1-494c-a450-b6a3c180ae27"},"detail":{"approval":"b998b117-9a7d-4452-94f1-9616e4a23050","kind":"terminal","name":"ada","requestId":"a4d356ac-4618-4d29-b01d-93d691065b22","session":"2ad79b94-4a78-4ac5-b2d2-8282a8e2fa91"}}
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

