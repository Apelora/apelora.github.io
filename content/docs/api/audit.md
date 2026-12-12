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
      "at": "2026-12-12T15:15:23.080451Z",
      "actor": "user:a7b711ad-b8b6-4810-a716-eb8e19c1b66f",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "05fda363-0f96-47ae-99af-065382b28d34",
        "organization": "b01484c6-46d3-458e-8166-ee09ff38c418",
        "project": "692f1bf7-0ba6-4cf2-83f7-e85113e78a0c"
      },
      "detail": {
        "approval": "93abf6cc-12a0-4726-bdf2-6a5258966c2c",
        "kind": "terminal",
        "name": "ada",
        "requestId": "9d1761c0-d7c4-437b-a0b1-1a69076679e8",
        "session": "20272342-1540-4292-8fbb-ad954af2e529"
      }
    },
    {
      "id": 134,
      "at": "2026-12-12T15:15:22.94363Z",
      "actor": "user:991fe508-55b0-4843-b299-8578d0f868a8",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "93abf6cc-12a0-4726-bdf2-6a5258966c2c",
        "name": "grace",
        "requestId": "2f8a50ff-e81d-48d7-a803-2184e6c88645",
        "requester": "user:a7b711ad-b8b6-4810-a716-eb8e19c1b66f"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-11T15%3A15%3A23Z" \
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
136,2026-12-12T15:15:23.398179Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,4ea766b7-63a8-4698-ac4f-95174d3f72ca,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""4ea766b7-63a8-4698-ac4f-95174d3f72ca"",""role"":""fabric-admin""}"
135,2026-12-12T15:15:23.080451Z,user:a7b711ad-b8b6-4810-a716-eb8e19c1b66f,ada,user,session.request,instance:shop/shop-db-01,success,9d1761c0-d7c4-437b-a0b1-1a69076679e8,"{""application"":""05fda363-0f96-47ae-99af-065382b28d34"",""organization"":""b01484c6-46d3-458e-8166-ee09ff38c418"",""project"":""692f1bf7-0ba6-4cf2-83f7-e85113e78a0c""}","{""approval"":""93abf6cc-12a0-4726-bdf2-6a5258966c2c"",""kind"":""terminal"",""name"":""ada"",""requestId"":""9d1761c0-d7c4-437b-a0b1-1a69076679e8"",""session"":""20272342-1540-4292-8fbb-ad954af2e529""}"
134,2026-12-12T15:15:22.94363Z,user:991fe508-55b0-4843-b299-8578d0f868a8,grace,user,approval.grant,instance:shop/shop-db-01,success,2f8a50ff-e81d-48d7-a803-2184e6c88645,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""93abf6cc-12a0-4726-bdf2-6a5258966c2c"",""name"":""grace"",""requestId"":""2f8a50ff-e81d-48d7-a803-2184e6c88645"",""requester"":""user:a7b711ad-b8b6-4810-a716-eb8e19c1b66f""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 137 lines.

```text
{"id":137,"at":"2026-12-12T15:15:23.437956Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"8b4b514b-161a-4e88-96d3-57873a8b1453","role":"fabric-admin"}}
{"id":136,"at":"2026-12-12T15:15:23.398179Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"4ea766b7-63a8-4698-ac4f-95174d3f72ca","role":"fabric-admin"}}
{"id":135,"at":"2026-12-12T15:15:23.080451Z","actor":"user:a7b711ad-b8b6-4810-a716-eb8e19c1b66f","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"05fda363-0f96-47ae-99af-065382b28d34","organization":"b01484c6-46d3-458e-8166-ee09ff38c418","project":"692f1bf7-0ba6-4cf2-83f7-e85113e78a0c"},"detail":{"approval":"93abf6cc-12a0-4726-bdf2-6a5258966c2c","kind":"terminal","name":"ada","requestId":"9d1761c0-d7c4-437b-a0b1-1a69076679e8","session":"20272342-1540-4292-8fbb-ad954af2e529"}}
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

