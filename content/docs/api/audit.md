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
      "at": "2026-12-11T16:10:53.445456Z",
      "actor": "user:a97816da-9ebe-432c-b0d7-ae45e5911b0f",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "6145848e-cdaa-4e63-8c44-9e10a9c63d8e",
        "organization": "4e5a6a0f-fbeb-4561-b93f-27f87553a8ff",
        "project": "63e5ddc7-e5a6-43a3-bbd9-5b0b5b3c84e2"
      },
      "detail": {
        "approval": "082c5361-71f0-46bd-afe8-1b93d92f5098",
        "kind": "terminal",
        "name": "ada",
        "requestId": "6d09abde-05a4-49e3-848f-abe4e10d71e8",
        "session": "110fa14b-c998-4235-9f04-53bf3ba0f958"
      }
    },
    {
      "id": 134,
      "at": "2026-12-11T16:10:53.055748Z",
      "actor": "user:77cec35a-d338-4522-8849-0e7bd75228b9",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "082c5361-71f0-46bd-afe8-1b93d92f5098",
        "name": "grace",
        "requestId": "262d963c-6833-429a-82a1-55142d9c665a",
        "requester": "user:a97816da-9ebe-432c-b0d7-ae45e5911b0f"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-10T16%3A10%3A54Z" \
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
136,2026-12-11T16:10:54.721977Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,4f553693-6d37-4a1a-bbd7-54e3a4d02d30,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""4f553693-6d37-4a1a-bbd7-54e3a4d02d30"",""role"":""fabric-admin""}"
135,2026-12-11T16:10:53.445456Z,user:a97816da-9ebe-432c-b0d7-ae45e5911b0f,ada,user,session.request,instance:shop/shop-db-01,success,6d09abde-05a4-49e3-848f-abe4e10d71e8,"{""application"":""6145848e-cdaa-4e63-8c44-9e10a9c63d8e"",""organization"":""4e5a6a0f-fbeb-4561-b93f-27f87553a8ff"",""project"":""63e5ddc7-e5a6-43a3-bbd9-5b0b5b3c84e2""}","{""approval"":""082c5361-71f0-46bd-afe8-1b93d92f5098"",""kind"":""terminal"",""name"":""ada"",""requestId"":""6d09abde-05a4-49e3-848f-abe4e10d71e8"",""session"":""110fa14b-c998-4235-9f04-53bf3ba0f958""}"
134,2026-12-11T16:10:53.055748Z,user:77cec35a-d338-4522-8849-0e7bd75228b9,grace,user,approval.grant,instance:shop/shop-db-01,success,262d963c-6833-429a-82a1-55142d9c665a,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""082c5361-71f0-46bd-afe8-1b93d92f5098"",""name"":""grace"",""requestId"":""262d963c-6833-429a-82a1-55142d9c665a"",""requester"":""user:a97816da-9ebe-432c-b0d7-ae45e5911b0f""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 137 lines.

```text
{"id":137,"at":"2026-12-11T16:10:54.809642Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"3f3e24f5-691f-4543-9aa9-28be39bc07dd","role":"fabric-admin"}}
{"id":136,"at":"2026-12-11T16:10:54.721977Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"4f553693-6d37-4a1a-bbd7-54e3a4d02d30","role":"fabric-admin"}}
{"id":135,"at":"2026-12-11T16:10:53.445456Z","actor":"user:a97816da-9ebe-432c-b0d7-ae45e5911b0f","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"6145848e-cdaa-4e63-8c44-9e10a9c63d8e","organization":"4e5a6a0f-fbeb-4561-b93f-27f87553a8ff","project":"63e5ddc7-e5a6-43a3-bbd9-5b0b5b3c84e2"},"detail":{"approval":"082c5361-71f0-46bd-afe8-1b93d92f5098","kind":"terminal","name":"ada","requestId":"6d09abde-05a4-49e3-848f-abe4e10d71e8","session":"110fa14b-c998-4235-9f04-53bf3ba0f958"}}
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

