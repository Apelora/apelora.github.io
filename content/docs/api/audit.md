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
      "id": 160,
      "at": "2026-12-26T23:32:58.608351Z",
      "actor": "user:e04f8992-1623-4b5c-bd2f-d4c9e243e49d",
      "actorType": "user",
      "actorName": "ada",
      "action": "file.copy",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "4ddcf16b-021e-4204-b968-887fa3893002",
        "organization": "223da484-5a9b-4f0e-9825-cf080fdf53cc",
        "project": "db3d3d94-fca0-4839-abd3-7dfc88451886"
      },
      "detail": {
        "bytes": 15,
        "copy": "7cae877f-bd77-4b1d-9b83-21b5bfd4cd38",
        "direction": "out",
        "name": "ada",
        "path": "/tmp/settings.conf",
        "sha256": "321a6a55cc06fca17edce749ce0c09e02b2c8c4a14099c158918eacb9182e1e7"
      }
    },
    {
      "id": 159,
      "at": "2026-12-26T23:32:58.600653Z",
      "actor": "user:e04f8992-1623-4b5c-bd2f-d4c9e243e49d",
      "actorType": "user",
      "actorName": "ada",
      "action": "file.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "4ddcf16b-021e-4204-b968-887fa3893002",
        "organization": "223da484-5a9b-4f0e-9825-cf080fdf53cc",
        "project": "db3d3d94-fca0-4839-abd3-7dfc88451886"
      },
      "detail": {
        "approval": "5db901de-3442-4cb0-b06d-76651ace4ea2",
        "copy": "7cae877f-bd77-4b1d-9b83-21b5bfd4cd38",
        "direction": "out",
        "name": "ada",
        "path": "/tmp/settings.conf",
        "provider": "mock",
        "requestId": "3355f432-b38c-4c77-9911-a7f306899b56",
        "runsAs": 1000
      }
    }
  ],
  "next": "61"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-25T23%3A32%3A58Z" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("audit_export", { query: { format: "csv" } });
```

**Response `200`** — The events: CSV with a header row, or one JSON object per line.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 162 lines.

```text
id,at,actor,actorName,actorType,action,target,outcome,requestId,scope,detail
161,2026-12-26T23:32:58.804446Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,bc7c3e1c-c407-4ae3-961f-53befd42484d,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""bc7c3e1c-c407-4ae3-961f-53befd42484d"",""role"":""fabric-admin""}"
160,2026-12-26T23:32:58.608351Z,user:e04f8992-1623-4b5c-bd2f-d4c9e243e49d,ada,user,file.copy,instance:shop/shop-db-01,success,,"{""application"":""4ddcf16b-021e-4204-b968-887fa3893002"",""organization"":""223da484-5a9b-4f0e-9825-cf080fdf53cc"",""project"":""db3d3d94-fca0-4839-abd3-7dfc88451886""}","{""bytes"":15,""copy"":""7cae877f-bd77-4b1d-9b83-21b5bfd4cd38"",""direction"":""out"",""name"":""ada"",""path"":""/tmp/settings.conf"",""sha256"":""321a6a55cc06fca17edce749ce0c09e02b2c8c4a14099c158918eacb9182e1e7""}"
159,2026-12-26T23:32:58.600653Z,user:e04f8992-1623-4b5c-bd2f-d4c9e243e49d,ada,user,file.request,instance:shop/shop-db-01,success,3355f432-b38c-4c77-9911-a7f306899b56,"{""application"":""4ddcf16b-021e-4204-b968-887fa3893002"",""organization"":""223da484-5a9b-4f0e-9825-cf080fdf53cc"",""project"":""db3d3d94-fca0-4839-abd3-7dfc88451886""}","{""approval"":""5db901de-3442-4cb0-b06d-76651ace4ea2"",""copy"":""7cae877f-bd77-4b1d-9b83-21b5bfd4cd38"",""direction"":""out"",""name"":""ada"",""path"":""/tmp/settings.conf"",""provider"":""mock"",""requestId"":""3355f432-b38c-4c77-9911-a7f306899b56"",""runsAs"":1000}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 162 lines.

```text
{"id":162,"at":"2026-12-26T23:32:58.822139Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"e9d6a98c-fb45-4d1f-9d75-a467805b4f9f","role":"fabric-admin"}}
{"id":161,"at":"2026-12-26T23:32:58.804446Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"bc7c3e1c-c407-4ae3-961f-53befd42484d","role":"fabric-admin"}}
{"id":160,"at":"2026-12-26T23:32:58.608351Z","actor":"user:e04f8992-1623-4b5c-bd2f-d4c9e243e49d","actorType":"user","actorName":"ada","action":"file.copy","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"4ddcf16b-021e-4204-b968-887fa3893002","organization":"223da484-5a9b-4f0e-9825-cf080fdf53cc","project":"db3d3d94-fca0-4839-abd3-7dfc88451886"},"detail":{"bytes":15,"copy":"7cae877f-bd77-4b1d-9b83-21b5bfd4cd38","direction":"out","name":"ada","path":"/tmp/settings.conf","sha256":"321a6a55cc06fca17edce749ce0c09e02b2c8c4a14099c158918eacb9182e1e7"}}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

