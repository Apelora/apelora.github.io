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
      "at": "2026-12-25T15:59:27.965187Z",
      "actor": "user:bceb8a7d-3c85-4d26-b029-2cf081cf92eb",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "a2fe83d0-2f65-42fa-997a-607d8ddec202",
        "organization": "612ba20b-b57a-4063-9468-97b5db398dbd",
        "project": "363e2311-19b8-49da-86bf-586916b9351b"
      },
      "detail": {
        "approval": "ab92e2a6-f470-47d9-899e-28b152a0e3a6",
        "kind": "terminal",
        "name": "ada",
        "requestId": "57ec42ac-8cc4-4e7b-9d63-8065f5d65c76",
        "session": "90cbc27d-bac7-41a4-b8f9-3b5b1da10c64"
      }
    },
    {
      "id": 139,
      "at": "2026-12-25T15:59:27.92223Z",
      "actor": "user:d2e14589-57e8-46da-bbd2-5a41e4bac271",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "ab92e2a6-f470-47d9-899e-28b152a0e3a6",
        "name": "grace",
        "requestId": "3bd4c3ff-28b1-46fd-9ed8-0e87884250fd",
        "requester": "user:bceb8a7d-3c85-4d26-b029-2cf081cf92eb"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-24T15%3A59%3A28Z" \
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
141,2026-12-25T15:59:28.063223Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,037087fd-44d6-4606-9f4f-196b2479b143,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""037087fd-44d6-4606-9f4f-196b2479b143"",""role"":""fabric-admin""}"
140,2026-12-25T15:59:27.965187Z,user:bceb8a7d-3c85-4d26-b029-2cf081cf92eb,ada,user,session.request,instance:shop/shop-db-01,success,57ec42ac-8cc4-4e7b-9d63-8065f5d65c76,"{""application"":""a2fe83d0-2f65-42fa-997a-607d8ddec202"",""organization"":""612ba20b-b57a-4063-9468-97b5db398dbd"",""project"":""363e2311-19b8-49da-86bf-586916b9351b""}","{""approval"":""ab92e2a6-f470-47d9-899e-28b152a0e3a6"",""kind"":""terminal"",""name"":""ada"",""requestId"":""57ec42ac-8cc4-4e7b-9d63-8065f5d65c76"",""session"":""90cbc27d-bac7-41a4-b8f9-3b5b1da10c64""}"
139,2026-12-25T15:59:27.92223Z,user:d2e14589-57e8-46da-bbd2-5a41e4bac271,grace,user,approval.grant,instance:shop/shop-db-01,success,3bd4c3ff-28b1-46fd-9ed8-0e87884250fd,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""ab92e2a6-f470-47d9-899e-28b152a0e3a6"",""name"":""grace"",""requestId"":""3bd4c3ff-28b1-46fd-9ed8-0e87884250fd"",""requester"":""user:bceb8a7d-3c85-4d26-b029-2cf081cf92eb""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 142 lines.

```text
{"id":142,"at":"2026-12-25T15:59:28.081152Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"892c996c-2ab0-4075-9708-21ed9630fd08","role":"fabric-admin"}}
{"id":141,"at":"2026-12-25T15:59:28.063223Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"037087fd-44d6-4606-9f4f-196b2479b143","role":"fabric-admin"}}
{"id":140,"at":"2026-12-25T15:59:27.965187Z","actor":"user:bceb8a7d-3c85-4d26-b029-2cf081cf92eb","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"a2fe83d0-2f65-42fa-997a-607d8ddec202","organization":"612ba20b-b57a-4063-9468-97b5db398dbd","project":"363e2311-19b8-49da-86bf-586916b9351b"},"detail":{"approval":"ab92e2a6-f470-47d9-899e-28b152a0e3a6","kind":"terminal","name":"ada","requestId":"57ec42ac-8cc4-4e7b-9d63-8065f5d65c76","session":"90cbc27d-bac7-41a4-b8f9-3b5b1da10c64"}}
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

