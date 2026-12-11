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
      "id": 135,
      "at": "2026-12-11T13:39:26.875417Z",
      "actor": "user:88b814d6-8614-4ce3-9f2d-77e37550fc2d",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "cd275773-6bcb-4a0f-b5d9-f4e4a7adcccd",
        "organization": "3072616b-7666-4c0b-bf77-14235a1590a2",
        "project": "c06de49a-a1df-452e-8812-7ef6d89ed3fc"
      },
      "detail": {
        "approval": "9007db92-6592-4a90-8a96-9acc9ccc6489",
        "kind": "terminal",
        "name": "ada",
        "requestId": "b095ec56-3b8e-4f38-8d0a-25aeb769d21d",
        "session": "bfe1384e-c247-4f29-9c18-32327f7feaff"
      }
    },
    {
      "id": 134,
      "at": "2026-12-11T13:39:26.864179Z",
      "actor": "user:80a9a470-d6b6-47d0-85c8-a542020639de",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "9007db92-6592-4a90-8a96-9acc9ccc6489",
        "name": "grace",
        "requestId": "9acf518a-6524-4d2f-9f8f-c60050122f95",
        "requester": "user:88b814d6-8614-4ce3-9f2d-77e37550fc2d"
      }
    }
  ],
  "next": "36"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-10T13%3A39%3A26Z" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("audit_export", { query: { format: "csv" } });
```

**Response `200`** — The events: CSV with a header row, or one JSON object per line.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 137 lines.

```text
id,at,actor,actorName,actorType,action,target,outcome,requestId,scope,detail
136,2026-12-11T13:39:26.912715Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,eb43ed37-6aaa-4d36-967a-76ba8c49e61d,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""eb43ed37-6aaa-4d36-967a-76ba8c49e61d"",""role"":""fabric-admin""}"
135,2026-12-11T13:39:26.875417Z,user:88b814d6-8614-4ce3-9f2d-77e37550fc2d,ada,user,session.request,instance:shop/shop-db-01,success,b095ec56-3b8e-4f38-8d0a-25aeb769d21d,"{""application"":""cd275773-6bcb-4a0f-b5d9-f4e4a7adcccd"",""organization"":""3072616b-7666-4c0b-bf77-14235a1590a2"",""project"":""c06de49a-a1df-452e-8812-7ef6d89ed3fc""}","{""approval"":""9007db92-6592-4a90-8a96-9acc9ccc6489"",""kind"":""terminal"",""name"":""ada"",""requestId"":""b095ec56-3b8e-4f38-8d0a-25aeb769d21d"",""session"":""bfe1384e-c247-4f29-9c18-32327f7feaff""}"
134,2026-12-11T13:39:26.864179Z,user:80a9a470-d6b6-47d0-85c8-a542020639de,grace,user,approval.grant,instance:shop/shop-db-01,success,9acf518a-6524-4d2f-9f8f-c60050122f95,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""9007db92-6592-4a90-8a96-9acc9ccc6489"",""name"":""grace"",""requestId"":""9acf518a-6524-4d2f-9f8f-c60050122f95"",""requester"":""user:88b814d6-8614-4ce3-9f2d-77e37550fc2d""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 137 lines.

```text
{"id":137,"at":"2026-12-11T13:39:26.920804Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"12ae5ff1-2712-4d80-adf4-a0a4b26e8e98","role":"fabric-admin"}}
{"id":136,"at":"2026-12-11T13:39:26.912715Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"eb43ed37-6aaa-4d36-967a-76ba8c49e61d","role":"fabric-admin"}}
{"id":135,"at":"2026-12-11T13:39:26.875417Z","actor":"user:88b814d6-8614-4ce3-9f2d-77e37550fc2d","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"cd275773-6bcb-4a0f-b5d9-f4e4a7adcccd","organization":"3072616b-7666-4c0b-bf77-14235a1590a2","project":"c06de49a-a1df-452e-8812-7ef6d89ed3fc"},"detail":{"approval":"9007db92-6592-4a90-8a96-9acc9ccc6489","kind":"terminal","name":"ada","requestId":"b095ec56-3b8e-4f38-8d0a-25aeb769d21d","session":"bfe1384e-c247-4f29-9c18-32327f7feaff"}}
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

