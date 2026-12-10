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
      "at": "2026-12-10T13:12:32.248997Z",
      "actor": "user:ca7e88c9-09c6-447b-93e8-3cad50724c58",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "9bcff396-9d58-4b11-a3f6-b90f88a11fde",
        "organization": "42d61ddb-a48d-4e28-a6bf-2fa9dbe5934e",
        "project": "21d5063a-856c-4e58-9182-e0dc5481b90f"
      },
      "detail": {
        "approval": "a2b88b35-09c4-4c5e-a9de-af10615cfe9f",
        "kind": "terminal",
        "name": "ada",
        "requestId": "0d10aff7-0937-4f71-859d-5921ce81c6e5",
        "session": "9f088d37-d67a-4197-8be3-256944104788"
      }
    },
    {
      "id": 130,
      "at": "2026-12-10T13:12:32.213677Z",
      "actor": "user:966170e6-9136-4201-9553-8c80443abe48",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "a2b88b35-09c4-4c5e-a9de-af10615cfe9f",
        "name": "grace",
        "requestId": "c24b5d68-5eaa-439b-bb6e-6788ed9091e9",
        "requester": "user:ca7e88c9-09c6-447b-93e8-3cad50724c58"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-09T13%3A12%3A32Z" \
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
132,2026-12-10T13:12:32.3283Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,5a1b5bf5-7948-465b-ae63-391b20d74946,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""5a1b5bf5-7948-465b-ae63-391b20d74946"",""role"":""fabric-admin""}"
131,2026-12-10T13:12:32.248997Z,user:ca7e88c9-09c6-447b-93e8-3cad50724c58,ada,user,session.request,instance:shop/shop-db-01,success,0d10aff7-0937-4f71-859d-5921ce81c6e5,"{""application"":""9bcff396-9d58-4b11-a3f6-b90f88a11fde"",""organization"":""42d61ddb-a48d-4e28-a6bf-2fa9dbe5934e"",""project"":""21d5063a-856c-4e58-9182-e0dc5481b90f""}","{""approval"":""a2b88b35-09c4-4c5e-a9de-af10615cfe9f"",""kind"":""terminal"",""name"":""ada"",""requestId"":""0d10aff7-0937-4f71-859d-5921ce81c6e5"",""session"":""9f088d37-d67a-4197-8be3-256944104788""}"
130,2026-12-10T13:12:32.213677Z,user:966170e6-9136-4201-9553-8c80443abe48,grace,user,approval.grant,instance:shop/shop-db-01,success,c24b5d68-5eaa-439b-bb6e-6788ed9091e9,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""a2b88b35-09c4-4c5e-a9de-af10615cfe9f"",""name"":""grace"",""requestId"":""c24b5d68-5eaa-439b-bb6e-6788ed9091e9"",""requester"":""user:ca7e88c9-09c6-447b-93e8-3cad50724c58""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 133 lines.

```text
{"id":133,"at":"2026-12-10T13:12:32.343128Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"17df0e8f-33b4-4302-acef-7fab3cb6d23d","role":"fabric-admin"}}
{"id":132,"at":"2026-12-10T13:12:32.3283Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"5a1b5bf5-7948-465b-ae63-391b20d74946","role":"fabric-admin"}}
{"id":131,"at":"2026-12-10T13:12:32.248997Z","actor":"user:ca7e88c9-09c6-447b-93e8-3cad50724c58","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"9bcff396-9d58-4b11-a3f6-b90f88a11fde","organization":"42d61ddb-a48d-4e28-a6bf-2fa9dbe5934e","project":"21d5063a-856c-4e58-9182-e0dc5481b90f"},"detail":{"approval":"a2b88b35-09c4-4c5e-a9de-af10615cfe9f","kind":"terminal","name":"ada","requestId":"0d10aff7-0937-4f71-859d-5921ce81c6e5","session":"9f088d37-d67a-4197-8be3-256944104788"}}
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

