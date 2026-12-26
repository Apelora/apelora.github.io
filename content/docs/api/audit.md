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
      "at": "2026-12-26T05:41:38.252034Z",
      "actor": "user:52acc526-a28f-44c0-ba59-cc804334a811",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "773c76b2-6b66-4940-8adc-922653bf68af",
        "organization": "e541a3a4-da4f-44b3-96d4-c2fa54fb7ea4",
        "project": "c93e503e-84bb-4080-a404-61ad030fb47b"
      },
      "detail": {
        "approval": "eedc6e32-b30a-41f8-834e-a12d917c6709",
        "kind": "terminal",
        "name": "ada",
        "requestId": "06ea9b04-0f32-4a44-bd7f-4301f0979545",
        "session": "faba6825-ba00-402d-8ea4-6dd7b715d97a"
      }
    },
    {
      "id": 149,
      "at": "2026-12-26T05:41:38.223752Z",
      "actor": "user:4f1dfee6-0e75-4b49-b944-c87d295abae8",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "eedc6e32-b30a-41f8-834e-a12d917c6709",
        "name": "grace",
        "requestId": "5c836ee5-61a1-4301-9b4a-e1f45c6b31cd",
        "requester": "user:52acc526-a28f-44c0-ba59-cc804334a811"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-25T05%3A41%3A38Z" \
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
151,2026-12-26T05:41:38.403465Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,32164cd6-2728-4a3c-a334-ee09e11ca66c,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""32164cd6-2728-4a3c-a334-ee09e11ca66c"",""role"":""fabric-admin""}"
150,2026-12-26T05:41:38.252034Z,user:52acc526-a28f-44c0-ba59-cc804334a811,ada,user,session.request,instance:shop/shop-db-01,success,06ea9b04-0f32-4a44-bd7f-4301f0979545,"{""application"":""773c76b2-6b66-4940-8adc-922653bf68af"",""organization"":""e541a3a4-da4f-44b3-96d4-c2fa54fb7ea4"",""project"":""c93e503e-84bb-4080-a404-61ad030fb47b""}","{""approval"":""eedc6e32-b30a-41f8-834e-a12d917c6709"",""kind"":""terminal"",""name"":""ada"",""requestId"":""06ea9b04-0f32-4a44-bd7f-4301f0979545"",""session"":""faba6825-ba00-402d-8ea4-6dd7b715d97a""}"
149,2026-12-26T05:41:38.223752Z,user:4f1dfee6-0e75-4b49-b944-c87d295abae8,grace,user,approval.grant,instance:shop/shop-db-01,success,5c836ee5-61a1-4301-9b4a-e1f45c6b31cd,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""eedc6e32-b30a-41f8-834e-a12d917c6709"",""name"":""grace"",""requestId"":""5c836ee5-61a1-4301-9b4a-e1f45c6b31cd"",""requester"":""user:52acc526-a28f-44c0-ba59-cc804334a811""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 152 lines.

```text
{"id":152,"at":"2026-12-26T05:41:38.41863Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"45c2a2f3-4684-4d87-8939-a34717857ea5","role":"fabric-admin"}}
{"id":151,"at":"2026-12-26T05:41:38.403465Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"32164cd6-2728-4a3c-a334-ee09e11ca66c","role":"fabric-admin"}}
{"id":150,"at":"2026-12-26T05:41:38.252034Z","actor":"user:52acc526-a28f-44c0-ba59-cc804334a811","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"773c76b2-6b66-4940-8adc-922653bf68af","organization":"e541a3a4-da4f-44b3-96d4-c2fa54fb7ea4","project":"c93e503e-84bb-4080-a404-61ad030fb47b"},"detail":{"approval":"eedc6e32-b30a-41f8-834e-a12d917c6709","kind":"terminal","name":"ada","requestId":"06ea9b04-0f32-4a44-bd7f-4301f0979545","session":"faba6825-ba00-402d-8ea4-6dd7b715d97a"}}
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

