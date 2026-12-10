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
      "at": "2026-12-10T13:28:36.543813Z",
      "actor": "user:c7710c93-36d3-4c77-86a7-9e6cf47cda1c",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "836ff93f-e25a-486f-a3bc-4e2afda73cfd",
        "organization": "d860b221-65aa-46b2-a85a-17fb316d2d15",
        "project": "9e1de151-5135-461c-a921-45f53a52488e"
      },
      "detail": {
        "approval": "8aec93f8-eb70-44e4-a239-74c01703cb7c",
        "kind": "terminal",
        "name": "ada",
        "requestId": "4726e1b1-f6d4-4f7d-a4d8-2f5ee25ea252",
        "session": "9a9ece78-e07f-4948-93aa-4e4e0c6bd85a"
      }
    },
    {
      "id": 130,
      "at": "2026-12-10T13:28:36.354778Z",
      "actor": "user:043a58b3-5375-45f2-a0a6-103ae4a0a792",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "8aec93f8-eb70-44e4-a239-74c01703cb7c",
        "name": "grace",
        "requestId": "dbd1b8ec-fbdf-45c6-beda-45d3567af255",
        "requester": "user:c7710c93-36d3-4c77-86a7-9e6cf47cda1c"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-09T13%3A28%3A36Z" \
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
132,2026-12-10T13:28:36.727348Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,9d8aa45f-99e4-486e-a246-c9a59204922f,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""9d8aa45f-99e4-486e-a246-c9a59204922f"",""role"":""fabric-admin""}"
131,2026-12-10T13:28:36.543813Z,user:c7710c93-36d3-4c77-86a7-9e6cf47cda1c,ada,user,session.request,instance:shop/shop-db-01,success,4726e1b1-f6d4-4f7d-a4d8-2f5ee25ea252,"{""application"":""836ff93f-e25a-486f-a3bc-4e2afda73cfd"",""organization"":""d860b221-65aa-46b2-a85a-17fb316d2d15"",""project"":""9e1de151-5135-461c-a921-45f53a52488e""}","{""approval"":""8aec93f8-eb70-44e4-a239-74c01703cb7c"",""kind"":""terminal"",""name"":""ada"",""requestId"":""4726e1b1-f6d4-4f7d-a4d8-2f5ee25ea252"",""session"":""9a9ece78-e07f-4948-93aa-4e4e0c6bd85a""}"
130,2026-12-10T13:28:36.354778Z,user:043a58b3-5375-45f2-a0a6-103ae4a0a792,grace,user,approval.grant,instance:shop/shop-db-01,success,dbd1b8ec-fbdf-45c6-beda-45d3567af255,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""8aec93f8-eb70-44e4-a239-74c01703cb7c"",""name"":""grace"",""requestId"":""dbd1b8ec-fbdf-45c6-beda-45d3567af255"",""requester"":""user:c7710c93-36d3-4c77-86a7-9e6cf47cda1c""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 133 lines.

```text
{"id":133,"at":"2026-12-10T13:28:36.759144Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"2096d399-a66b-4ab6-80a7-6387a2920b78","role":"fabric-admin"}}
{"id":132,"at":"2026-12-10T13:28:36.727348Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"9d8aa45f-99e4-486e-a246-c9a59204922f","role":"fabric-admin"}}
{"id":131,"at":"2026-12-10T13:28:36.543813Z","actor":"user:c7710c93-36d3-4c77-86a7-9e6cf47cda1c","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"836ff93f-e25a-486f-a3bc-4e2afda73cfd","organization":"d860b221-65aa-46b2-a85a-17fb316d2d15","project":"9e1de151-5135-461c-a921-45f53a52488e"},"detail":{"approval":"8aec93f8-eb70-44e4-a239-74c01703cb7c","kind":"terminal","name":"ada","requestId":"4726e1b1-f6d4-4f7d-a4d8-2f5ee25ea252","session":"9a9ece78-e07f-4948-93aa-4e4e0c6bd85a"}}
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

