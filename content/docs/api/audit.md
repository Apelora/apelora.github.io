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
      "at": "2026-12-26T06:44:38.650253Z",
      "actor": "user:d098d952-d802-4b34-8144-e09404b9005c",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "d7c56c28-ef4f-4996-a831-1ab307c97ea6",
        "organization": "d6f16f7b-f057-45ce-aa66-071ad7742c51",
        "project": "8ab907ba-4137-4263-968d-739284de191c"
      },
      "detail": {
        "approval": "6d9d6952-4421-40e1-b0d4-dc38957b7ba0",
        "kind": "terminal",
        "name": "ada",
        "requestId": "3bd8f4db-9b17-4d10-8153-bda732ba55d0",
        "session": "ee6bcb63-d33a-4921-96a2-0a8cbde8a48c"
      }
    },
    {
      "id": 149,
      "at": "2026-12-26T06:44:38.639204Z",
      "actor": "user:443db988-6d60-41b1-9b10-04adfbdb7ef5",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "6d9d6952-4421-40e1-b0d4-dc38957b7ba0",
        "name": "grace",
        "requestId": "64f91b75-f48e-4bc6-861b-714dc90ab177",
        "requester": "user:d098d952-d802-4b34-8144-e09404b9005c"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-25T06%3A44%3A38Z" \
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
151,2026-12-26T06:44:38.743111Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,36838a9e-0401-43d8-bdbf-ed557b96a69d,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""36838a9e-0401-43d8-bdbf-ed557b96a69d"",""role"":""fabric-admin""}"
150,2026-12-26T06:44:38.650253Z,user:d098d952-d802-4b34-8144-e09404b9005c,ada,user,session.request,instance:shop/shop-db-01,success,3bd8f4db-9b17-4d10-8153-bda732ba55d0,"{""application"":""d7c56c28-ef4f-4996-a831-1ab307c97ea6"",""organization"":""d6f16f7b-f057-45ce-aa66-071ad7742c51"",""project"":""8ab907ba-4137-4263-968d-739284de191c""}","{""approval"":""6d9d6952-4421-40e1-b0d4-dc38957b7ba0"",""kind"":""terminal"",""name"":""ada"",""requestId"":""3bd8f4db-9b17-4d10-8153-bda732ba55d0"",""session"":""ee6bcb63-d33a-4921-96a2-0a8cbde8a48c""}"
149,2026-12-26T06:44:38.639204Z,user:443db988-6d60-41b1-9b10-04adfbdb7ef5,grace,user,approval.grant,instance:shop/shop-db-01,success,64f91b75-f48e-4bc6-861b-714dc90ab177,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""6d9d6952-4421-40e1-b0d4-dc38957b7ba0"",""name"":""grace"",""requestId"":""64f91b75-f48e-4bc6-861b-714dc90ab177"",""requester"":""user:d098d952-d802-4b34-8144-e09404b9005c""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 152 lines.

```text
{"id":152,"at":"2026-12-26T06:44:38.752119Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"b6ffdc35-6f48-497a-979b-4948bd776ff0","role":"fabric-admin"}}
{"id":151,"at":"2026-12-26T06:44:38.743111Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"36838a9e-0401-43d8-bdbf-ed557b96a69d","role":"fabric-admin"}}
{"id":150,"at":"2026-12-26T06:44:38.650253Z","actor":"user:d098d952-d802-4b34-8144-e09404b9005c","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"d7c56c28-ef4f-4996-a831-1ab307c97ea6","organization":"d6f16f7b-f057-45ce-aa66-071ad7742c51","project":"8ab907ba-4137-4263-968d-739284de191c"},"detail":{"approval":"6d9d6952-4421-40e1-b0d4-dc38957b7ba0","kind":"terminal","name":"ada","requestId":"3bd8f4db-9b17-4d10-8153-bda732ba55d0","session":"ee6bcb63-d33a-4921-96a2-0a8cbde8a48c"}}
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

