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
      "at": "2026-12-10T22:05:40.190435Z",
      "actor": "user:5364bf42-a574-4665-97da-bfae35ca963d",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "3e5af4e1-6847-45a9-bd72-3acc616a62fd",
        "organization": "a8a82e6c-2d55-4c5e-8307-580c5919eeee",
        "project": "3d785ef3-2c81-453d-812d-4904c4d3df06"
      },
      "detail": {
        "approval": "b9029bc3-f757-4297-a3b0-e38351cc7cfc",
        "kind": "terminal",
        "name": "ada",
        "requestId": "648eb7a1-4d8a-4418-b9ca-f1a63ab798b0",
        "session": "41952caa-a453-4ddb-97ae-8d9b15fa768a"
      }
    },
    {
      "id": 134,
      "at": "2026-12-10T22:05:40.163003Z",
      "actor": "user:15ddf481-3632-4b2c-a84a-c6f45bd6d7e2",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "b9029bc3-f757-4297-a3b0-e38351cc7cfc",
        "name": "grace",
        "requestId": "bb7f49c7-2a46-4179-b4b1-369acdfa52da",
        "requester": "user:5364bf42-a574-4665-97da-bfae35ca963d"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-09T22%3A05%3A40Z" \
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
136,2026-12-10T22:05:40.262241Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,6befd40c-a418-4381-80b4-86035e4979d3,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""6befd40c-a418-4381-80b4-86035e4979d3"",""role"":""fabric-admin""}"
135,2026-12-10T22:05:40.190435Z,user:5364bf42-a574-4665-97da-bfae35ca963d,ada,user,session.request,instance:shop/shop-db-01,success,648eb7a1-4d8a-4418-b9ca-f1a63ab798b0,"{""application"":""3e5af4e1-6847-45a9-bd72-3acc616a62fd"",""organization"":""a8a82e6c-2d55-4c5e-8307-580c5919eeee"",""project"":""3d785ef3-2c81-453d-812d-4904c4d3df06""}","{""approval"":""b9029bc3-f757-4297-a3b0-e38351cc7cfc"",""kind"":""terminal"",""name"":""ada"",""requestId"":""648eb7a1-4d8a-4418-b9ca-f1a63ab798b0"",""session"":""41952caa-a453-4ddb-97ae-8d9b15fa768a""}"
134,2026-12-10T22:05:40.163003Z,user:15ddf481-3632-4b2c-a84a-c6f45bd6d7e2,grace,user,approval.grant,instance:shop/shop-db-01,success,bb7f49c7-2a46-4179-b4b1-369acdfa52da,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""b9029bc3-f757-4297-a3b0-e38351cc7cfc"",""name"":""grace"",""requestId"":""bb7f49c7-2a46-4179-b4b1-369acdfa52da"",""requester"":""user:5364bf42-a574-4665-97da-bfae35ca963d""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 137 lines.

```text
{"id":137,"at":"2026-12-10T22:05:40.276968Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"87b3fee7-d304-444c-8f1f-b632bdfe9b95","role":"fabric-admin"}}
{"id":136,"at":"2026-12-10T22:05:40.262241Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"6befd40c-a418-4381-80b4-86035e4979d3","role":"fabric-admin"}}
{"id":135,"at":"2026-12-10T22:05:40.190435Z","actor":"user:5364bf42-a574-4665-97da-bfae35ca963d","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"3e5af4e1-6847-45a9-bd72-3acc616a62fd","organization":"a8a82e6c-2d55-4c5e-8307-580c5919eeee","project":"3d785ef3-2c81-453d-812d-4904c4d3df06"},"detail":{"approval":"b9029bc3-f757-4297-a3b0-e38351cc7cfc","kind":"terminal","name":"ada","requestId":"648eb7a1-4d8a-4418-b9ca-f1a63ab798b0","session":"41952caa-a453-4ddb-97ae-8d9b15fa768a"}}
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

