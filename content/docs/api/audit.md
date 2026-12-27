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
      "at": "2026-12-27T05:58:00.314454Z",
      "actor": "user:2bb1c646-dad9-4b24-8e5e-a5759531bdb1",
      "actorType": "user",
      "actorName": "ada",
      "action": "file.copy",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "9fffcd31-77b0-4d2c-97af-b4108b66bb0b",
        "organization": "de32a5dd-d983-4c14-8482-60b3cb75c4d9",
        "project": "29a34d15-5382-4eae-9bff-8d3df8427127"
      },
      "detail": {
        "bytes": 15,
        "copy": "1ec929ad-8da7-4df6-b817-5f0c97617820",
        "direction": "out",
        "name": "ada",
        "path": "/etc/shop.conf",
        "runsAs": 0,
        "sha256": "429fc4887f9b8b82ce44445ddbaba5e85d5feca582bfe0865c41139b78494f28"
      }
    },
    {
      "id": 169,
      "at": "2026-12-27T05:58:00.311728Z",
      "actor": "user:2bb1c646-dad9-4b24-8e5e-a5759531bdb1",
      "actorType": "user",
      "actorName": "ada",
      "action": "file.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "9fffcd31-77b0-4d2c-97af-b4108b66bb0b",
        "organization": "de32a5dd-d983-4c14-8482-60b3cb75c4d9",
        "project": "29a34d15-5382-4eae-9bff-8d3df8427127"
      },
      "detail": {
        "approval": "b8482bbc-9ca2-4683-ab43-71b6490bbffd",
        "copy": "1ec929ad-8da7-4df6-b817-5f0c97617820",
        "direction": "out",
        "name": "ada",
        "path": "/etc/shop.conf",
        "provider": "mock",
        "requestId": "f6dbcb8d-fd7c-4a7c-8628-ed800324a380",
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-26T05%3A58%3A00Z" \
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
171,2026-12-27T05:58:00.443684Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,1c38853f-6c3b-4975-8732-1b48f19a5605,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""1c38853f-6c3b-4975-8732-1b48f19a5605"",""role"":""fabric-admin""}"
170,2026-12-27T05:58:00.314454Z,user:2bb1c646-dad9-4b24-8e5e-a5759531bdb1,ada,user,file.copy,instance:shop/shop-db-01,success,,"{""application"":""9fffcd31-77b0-4d2c-97af-b4108b66bb0b"",""organization"":""de32a5dd-d983-4c14-8482-60b3cb75c4d9"",""project"":""29a34d15-5382-4eae-9bff-8d3df8427127""}","{""bytes"":15,""copy"":""1ec929ad-8da7-4df6-b817-5f0c97617820"",""direction"":""out"",""name"":""ada"",""path"":""/etc/shop.conf"",""runsAs"":0,""sha256"":""429fc4887f9b8b82ce44445ddbaba5e85d5feca582bfe0865c41139b78494f28""}"
169,2026-12-27T05:58:00.311728Z,user:2bb1c646-dad9-4b24-8e5e-a5759531bdb1,ada,user,file.request,instance:shop/shop-db-01,success,f6dbcb8d-fd7c-4a7c-8628-ed800324a380,"{""application"":""9fffcd31-77b0-4d2c-97af-b4108b66bb0b"",""organization"":""de32a5dd-d983-4c14-8482-60b3cb75c4d9"",""project"":""29a34d15-5382-4eae-9bff-8d3df8427127""}","{""approval"":""b8482bbc-9ca2-4683-ab43-71b6490bbffd"",""copy"":""1ec929ad-8da7-4df6-b817-5f0c97617820"",""direction"":""out"",""name"":""ada"",""path"":""/etc/shop.conf"",""provider"":""mock"",""requestId"":""f6dbcb8d-fd7c-4a7c-8628-ed800324a380"",""runsAs"":0}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 172 lines.

```text
{"id":172,"at":"2026-12-27T05:58:00.458542Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"98dc1ec6-aaec-437d-8475-925d18b5f2a1","role":"fabric-admin"}}
{"id":171,"at":"2026-12-27T05:58:00.443684Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"1c38853f-6c3b-4975-8732-1b48f19a5605","role":"fabric-admin"}}
{"id":170,"at":"2026-12-27T05:58:00.314454Z","actor":"user:2bb1c646-dad9-4b24-8e5e-a5759531bdb1","actorType":"user","actorName":"ada","action":"file.copy","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"9fffcd31-77b0-4d2c-97af-b4108b66bb0b","organization":"de32a5dd-d983-4c14-8482-60b3cb75c4d9","project":"29a34d15-5382-4eae-9bff-8d3df8427127"},"detail":{"bytes":15,"copy":"1ec929ad-8da7-4df6-b817-5f0c97617820","direction":"out","name":"ada","path":"/etc/shop.conf","runsAs":0,"sha256":"429fc4887f9b8b82ce44445ddbaba5e85d5feca582bfe0865c41139b78494f28"}}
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

