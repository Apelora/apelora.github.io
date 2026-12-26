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
      "id": 150,
      "at": "2026-12-26T10:28:32.823839Z",
      "actor": "user:ef61e189-6c46-4d75-84d6-7d8baac60412",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "3ba442df-0c34-4af9-a9e6-5179f6929034",
        "organization": "8d155eaa-ae40-47ee-902e-3ac83cc85e23",
        "project": "3747c853-7b63-4fa0-bf0d-b4ca465d3f1b"
      },
      "detail": {
        "approval": "9d04dcd6-a1e8-4ffa-b8ba-155ebe5eb3db",
        "kind": "terminal",
        "name": "ada",
        "requestId": "a1cb9fd0-0d79-4bf3-9f6c-926a814eac93",
        "session": "53be8906-4f02-4a50-9232-0bf17546f02d"
      }
    },
    {
      "id": 149,
      "at": "2026-12-26T10:28:32.802846Z",
      "actor": "user:1a8b138a-ab9b-4cd3-8e69-aa6050705a94",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "9d04dcd6-a1e8-4ffa-b8ba-155ebe5eb3db",
        "name": "grace",
        "requestId": "a7160f59-24d1-42b8-8852-742cadc1e77d",
        "requester": "user:ef61e189-6c46-4d75-84d6-7d8baac60412"
      }
    }
  ],
  "next": "51"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-25T10%3A28%3A32Z" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("audit_export", { query: { format: "csv" } });
```

**Response `200`** — The events: CSV with a header row, or one JSON object per line.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 152 lines.

```text
id,at,actor,actorName,actorType,action,target,outcome,requestId,scope,detail
151,2026-12-26T10:28:32.924019Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,2eb6b044-6994-4456-ab3c-0dadaae741ef,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""2eb6b044-6994-4456-ab3c-0dadaae741ef"",""role"":""fabric-admin""}"
150,2026-12-26T10:28:32.823839Z,user:ef61e189-6c46-4d75-84d6-7d8baac60412,ada,user,session.request,instance:shop/shop-db-01,success,a1cb9fd0-0d79-4bf3-9f6c-926a814eac93,"{""application"":""3ba442df-0c34-4af9-a9e6-5179f6929034"",""organization"":""8d155eaa-ae40-47ee-902e-3ac83cc85e23"",""project"":""3747c853-7b63-4fa0-bf0d-b4ca465d3f1b""}","{""approval"":""9d04dcd6-a1e8-4ffa-b8ba-155ebe5eb3db"",""kind"":""terminal"",""name"":""ada"",""requestId"":""a1cb9fd0-0d79-4bf3-9f6c-926a814eac93"",""session"":""53be8906-4f02-4a50-9232-0bf17546f02d""}"
149,2026-12-26T10:28:32.802846Z,user:1a8b138a-ab9b-4cd3-8e69-aa6050705a94,grace,user,approval.grant,instance:shop/shop-db-01,success,a7160f59-24d1-42b8-8852-742cadc1e77d,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""9d04dcd6-a1e8-4ffa-b8ba-155ebe5eb3db"",""name"":""grace"",""requestId"":""a7160f59-24d1-42b8-8852-742cadc1e77d"",""requester"":""user:ef61e189-6c46-4d75-84d6-7d8baac60412""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 152 lines.

```text
{"id":152,"at":"2026-12-26T10:28:32.935762Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"90fb07d7-c33c-424c-8c71-f273e7565f4d","role":"fabric-admin"}}
{"id":151,"at":"2026-12-26T10:28:32.924019Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"2eb6b044-6994-4456-ab3c-0dadaae741ef","role":"fabric-admin"}}
{"id":150,"at":"2026-12-26T10:28:32.823839Z","actor":"user:ef61e189-6c46-4d75-84d6-7d8baac60412","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"3ba442df-0c34-4af9-a9e6-5179f6929034","organization":"8d155eaa-ae40-47ee-902e-3ac83cc85e23","project":"3747c853-7b63-4fa0-bf0d-b4ca465d3f1b"},"detail":{"approval":"9d04dcd6-a1e8-4ffa-b8ba-155ebe5eb3db","kind":"terminal","name":"ada","requestId":"a1cb9fd0-0d79-4bf3-9f6c-926a814eac93","session":"53be8906-4f02-4a50-9232-0bf17546f02d"}}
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

