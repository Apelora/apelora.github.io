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
      "id": 170,
      "at": "2026-12-27T11:08:47.989462Z",
      "actor": "user:831ef83e-39a7-4797-a634-94a18c8c9d2c",
      "actorType": "user",
      "actorName": "ada",
      "action": "file.copy",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "5e752428-4eb5-407f-b999-04d59e9673ec",
        "organization": "029c29ae-edd1-4d26-a8c8-10d7217fdab5",
        "project": "4ce1e72e-9b8b-4c2d-8caf-ed02dd34b477"
      },
      "detail": {
        "bytes": 15,
        "copy": "fc3a998b-de96-4db2-9587-3227e4d9ff5b",
        "direction": "out",
        "name": "ada",
        "path": "/etc/shop.conf",
        "runsAs": 0,
        "sha256": "429fc4887f9b8b82ce44445ddbaba5e85d5feca582bfe0865c41139b78494f28"
      }
    },
    {
      "id": 169,
      "at": "2026-12-27T11:08:47.985117Z",
      "actor": "user:831ef83e-39a7-4797-a634-94a18c8c9d2c",
      "actorType": "user",
      "actorName": "ada",
      "action": "file.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "5e752428-4eb5-407f-b999-04d59e9673ec",
        "organization": "029c29ae-edd1-4d26-a8c8-10d7217fdab5",
        "project": "4ce1e72e-9b8b-4c2d-8caf-ed02dd34b477"
      },
      "detail": {
        "approval": "140538f8-e56c-4cf2-a496-eb5f98aba37a",
        "copy": "fc3a998b-de96-4db2-9587-3227e4d9ff5b",
        "direction": "out",
        "name": "ada",
        "path": "/etc/shop.conf",
        "provider": "mock",
        "requestId": "bd918f19-384b-419e-9199-530136356537",
        "runsAs": 0
      }
    }
  ],
  "next": "71"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-26T11%3A08%3A48Z" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("audit_export", { query: { format: "csv" } });
```

**Response `200`** — The events: CSV with a header row, or one JSON object per line.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 172 lines.

```text
id,at,actor,actorName,actorType,action,target,outcome,requestId,scope,detail
171,2026-12-27T11:08:48.123409Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,e7b9d546-4f67-41a0-be05-9cd122888a6b,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""e7b9d546-4f67-41a0-be05-9cd122888a6b"",""role"":""fabric-admin""}"
170,2026-12-27T11:08:47.989462Z,user:831ef83e-39a7-4797-a634-94a18c8c9d2c,ada,user,file.copy,instance:shop/shop-db-01,success,,"{""application"":""5e752428-4eb5-407f-b999-04d59e9673ec"",""organization"":""029c29ae-edd1-4d26-a8c8-10d7217fdab5"",""project"":""4ce1e72e-9b8b-4c2d-8caf-ed02dd34b477""}","{""bytes"":15,""copy"":""fc3a998b-de96-4db2-9587-3227e4d9ff5b"",""direction"":""out"",""name"":""ada"",""path"":""/etc/shop.conf"",""runsAs"":0,""sha256"":""429fc4887f9b8b82ce44445ddbaba5e85d5feca582bfe0865c41139b78494f28""}"
169,2026-12-27T11:08:47.985117Z,user:831ef83e-39a7-4797-a634-94a18c8c9d2c,ada,user,file.request,instance:shop/shop-db-01,success,bd918f19-384b-419e-9199-530136356537,"{""application"":""5e752428-4eb5-407f-b999-04d59e9673ec"",""organization"":""029c29ae-edd1-4d26-a8c8-10d7217fdab5"",""project"":""4ce1e72e-9b8b-4c2d-8caf-ed02dd34b477""}","{""approval"":""140538f8-e56c-4cf2-a496-eb5f98aba37a"",""copy"":""fc3a998b-de96-4db2-9587-3227e4d9ff5b"",""direction"":""out"",""name"":""ada"",""path"":""/etc/shop.conf"",""provider"":""mock"",""requestId"":""bd918f19-384b-419e-9199-530136356537"",""runsAs"":0}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 172 lines.

```text
{"id":172,"at":"2026-12-27T11:08:48.140948Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"cf719005-6470-4338-8f10-eea4fcba7e3f","role":"fabric-admin"}}
{"id":171,"at":"2026-12-27T11:08:48.123409Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"e7b9d546-4f67-41a0-be05-9cd122888a6b","role":"fabric-admin"}}
{"id":170,"at":"2026-12-27T11:08:47.989462Z","actor":"user:831ef83e-39a7-4797-a634-94a18c8c9d2c","actorType":"user","actorName":"ada","action":"file.copy","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"5e752428-4eb5-407f-b999-04d59e9673ec","organization":"029c29ae-edd1-4d26-a8c8-10d7217fdab5","project":"4ce1e72e-9b8b-4c2d-8caf-ed02dd34b477"},"detail":{"bytes":15,"copy":"fc3a998b-de96-4db2-9587-3227e4d9ff5b","direction":"out","name":"ada","path":"/etc/shop.conf","runsAs":0,"sha256":"429fc4887f9b8b82ce44445ddbaba5e85d5feca582bfe0865c41139b78494f28"}}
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

