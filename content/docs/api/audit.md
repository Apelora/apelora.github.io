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
      "id": 147,
      "at": "2026-12-26T01:20:09.039321Z",
      "actor": "user:61743c6c-f04b-4cf7-9ea3-7f12bbcf1660",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "845bbe7e-13bc-4b6e-8784-46afe10ce874",
        "organization": "222e1ce2-9b65-4e5b-86ff-6e7418fd9492",
        "project": "1b3a4524-7f17-4327-8cef-3056959a2c4e"
      },
      "detail": {
        "approval": "29ef44fe-e00d-4f3c-80bb-69ae3a0793b1",
        "kind": "terminal",
        "name": "ada",
        "requestId": "c94390ad-3611-4fc2-9152-796d0c7ef5b5",
        "session": "dbd6338f-497c-4c1e-8e16-a744a6ad8642"
      }
    },
    {
      "id": 146,
      "at": "2026-12-26T01:20:09.021332Z",
      "actor": "user:f5fbb0d8-b1db-4c65-abd7-35619752f8fb",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "29ef44fe-e00d-4f3c-80bb-69ae3a0793b1",
        "name": "grace",
        "requestId": "4ae89588-627d-4c26-8d8a-026d241d5b13",
        "requester": "user:61743c6c-f04b-4cf7-9ea3-7f12bbcf1660"
      }
    }
  ],
  "next": "48"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-25T01%3A20%3A09Z" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("audit_export", { query: { format: "csv" } });
```

**Response `200`** — The events: CSV with a header row, or one JSON object per line.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 149 lines.

```text
id,at,actor,actorName,actorType,action,target,outcome,requestId,scope,detail
148,2026-12-26T01:20:09.096005Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,e40400a8-5f4c-4c77-8808-ca1f53171b8c,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""e40400a8-5f4c-4c77-8808-ca1f53171b8c"",""role"":""fabric-admin""}"
147,2026-12-26T01:20:09.039321Z,user:61743c6c-f04b-4cf7-9ea3-7f12bbcf1660,ada,user,session.request,instance:shop/shop-db-01,success,c94390ad-3611-4fc2-9152-796d0c7ef5b5,"{""application"":""845bbe7e-13bc-4b6e-8784-46afe10ce874"",""organization"":""222e1ce2-9b65-4e5b-86ff-6e7418fd9492"",""project"":""1b3a4524-7f17-4327-8cef-3056959a2c4e""}","{""approval"":""29ef44fe-e00d-4f3c-80bb-69ae3a0793b1"",""kind"":""terminal"",""name"":""ada"",""requestId"":""c94390ad-3611-4fc2-9152-796d0c7ef5b5"",""session"":""dbd6338f-497c-4c1e-8e16-a744a6ad8642""}"
146,2026-12-26T01:20:09.021332Z,user:f5fbb0d8-b1db-4c65-abd7-35619752f8fb,grace,user,approval.grant,instance:shop/shop-db-01,success,4ae89588-627d-4c26-8d8a-026d241d5b13,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""29ef44fe-e00d-4f3c-80bb-69ae3a0793b1"",""name"":""grace"",""requestId"":""4ae89588-627d-4c26-8d8a-026d241d5b13"",""requester"":""user:61743c6c-f04b-4cf7-9ea3-7f12bbcf1660""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 149 lines.

```text
{"id":149,"at":"2026-12-26T01:20:09.108476Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"65c6ea02-963c-41ab-9610-fcd940ed5f4f","role":"fabric-admin"}}
{"id":148,"at":"2026-12-26T01:20:09.096005Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"e40400a8-5f4c-4c77-8808-ca1f53171b8c","role":"fabric-admin"}}
{"id":147,"at":"2026-12-26T01:20:09.039321Z","actor":"user:61743c6c-f04b-4cf7-9ea3-7f12bbcf1660","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"845bbe7e-13bc-4b6e-8784-46afe10ce874","organization":"222e1ce2-9b65-4e5b-86ff-6e7418fd9492","project":"1b3a4524-7f17-4327-8cef-3056959a2c4e"},"detail":{"approval":"29ef44fe-e00d-4f3c-80bb-69ae3a0793b1","kind":"terminal","name":"ada","requestId":"c94390ad-3611-4fc2-9152-796d0c7ef5b5","session":"dbd6338f-497c-4c1e-8e16-a744a6ad8642"}}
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

