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
      "at": "2026-12-10T11:13:39.467248Z",
      "actor": "user:fc9a8a5a-2ccc-44c3-900e-56d7ab1390d1",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "2f546d53-df4b-4fdb-aa6c-270705a8787c",
        "organization": "6a8cbfef-3542-41bc-a991-3eeccbc50873",
        "project": "d42a1db0-3a57-4804-82e6-f13ac1e6d805"
      },
      "detail": {
        "approval": "026874af-fdbe-4ab0-9456-092aaee31863",
        "kind": "terminal",
        "name": "ada",
        "requestId": "e800d989-7157-4d60-90ab-ff4dd201d953",
        "session": "9ae225aa-fd50-42a8-8835-560857c536ce"
      }
    },
    {
      "id": 130,
      "at": "2026-12-10T11:13:39.436234Z",
      "actor": "user:d7f46e46-470f-42f0-940d-8543439f0918",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "026874af-fdbe-4ab0-9456-092aaee31863",
        "name": "grace",
        "requestId": "18ed2cfe-3633-46ed-bafe-a6878b2c626a",
        "requester": "user:fc9a8a5a-2ccc-44c3-900e-56d7ab1390d1"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-09T11%3A13%3A39Z" \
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
132,2026-12-10T11:13:39.537911Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,3c9439cb-547e-4629-b61d-b73b59331468,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""3c9439cb-547e-4629-b61d-b73b59331468"",""role"":""fabric-admin""}"
131,2026-12-10T11:13:39.467248Z,user:fc9a8a5a-2ccc-44c3-900e-56d7ab1390d1,ada,user,session.request,instance:shop/shop-db-01,success,e800d989-7157-4d60-90ab-ff4dd201d953,"{""application"":""2f546d53-df4b-4fdb-aa6c-270705a8787c"",""organization"":""6a8cbfef-3542-41bc-a991-3eeccbc50873"",""project"":""d42a1db0-3a57-4804-82e6-f13ac1e6d805""}","{""approval"":""026874af-fdbe-4ab0-9456-092aaee31863"",""kind"":""terminal"",""name"":""ada"",""requestId"":""e800d989-7157-4d60-90ab-ff4dd201d953"",""session"":""9ae225aa-fd50-42a8-8835-560857c536ce""}"
130,2026-12-10T11:13:39.436234Z,user:d7f46e46-470f-42f0-940d-8543439f0918,grace,user,approval.grant,instance:shop/shop-db-01,success,18ed2cfe-3633-46ed-bafe-a6878b2c626a,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""026874af-fdbe-4ab0-9456-092aaee31863"",""name"":""grace"",""requestId"":""18ed2cfe-3633-46ed-bafe-a6878b2c626a"",""requester"":""user:fc9a8a5a-2ccc-44c3-900e-56d7ab1390d1""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 133 lines.

```text
{"id":133,"at":"2026-12-10T11:13:39.577063Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"0ea67f9e-b72c-4d5c-9ff1-25a6fa4aa1c7","role":"fabric-admin"}}
{"id":132,"at":"2026-12-10T11:13:39.537911Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"3c9439cb-547e-4629-b61d-b73b59331468","role":"fabric-admin"}}
{"id":131,"at":"2026-12-10T11:13:39.467248Z","actor":"user:fc9a8a5a-2ccc-44c3-900e-56d7ab1390d1","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"2f546d53-df4b-4fdb-aa6c-270705a8787c","organization":"6a8cbfef-3542-41bc-a991-3eeccbc50873","project":"d42a1db0-3a57-4804-82e6-f13ac1e6d805"},"detail":{"approval":"026874af-fdbe-4ab0-9456-092aaee31863","kind":"terminal","name":"ada","requestId":"e800d989-7157-4d60-90ab-ff4dd201d953","session":"9ae225aa-fd50-42a8-8835-560857c536ce"}}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `unauthenticated`, `invalid_token` |
| `403` | `forbidden` |
| `429` | `rate_limited` |
| `503` | `database_not_configured` |

