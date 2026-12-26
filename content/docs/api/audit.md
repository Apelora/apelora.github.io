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
      "at": "2026-12-26T09:14:24.531905Z",
      "actor": "user:8d809095-50a3-4a45-b0b2-4a4b44b5a032",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "60f13777-d638-4a93-86ed-89d63cfe4ebf",
        "organization": "46875a8c-dfb4-41b8-8e0e-5814a7283488",
        "project": "d53256ec-1034-4a72-b6d3-37b4141ae071"
      },
      "detail": {
        "approval": "7eb5cb99-b0fe-4712-9f1a-5f058204334e",
        "kind": "terminal",
        "name": "ada",
        "requestId": "5d7d0eff-83c5-4803-bf84-152a93387013",
        "session": "45134b8e-503d-47d3-ba17-34d0631ea4cc"
      }
    },
    {
      "id": 149,
      "at": "2026-12-26T09:14:24.510824Z",
      "actor": "user:970f4a15-d7f8-4069-839d-47a6c883d6ab",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "7eb5cb99-b0fe-4712-9f1a-5f058204334e",
        "name": "grace",
        "requestId": "68948916-24ec-4b28-af51-3937656be7a1",
        "requester": "user:8d809095-50a3-4a45-b0b2-4a4b44b5a032"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-25T09%3A14%3A24Z" \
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
151,2026-12-26T09:14:24.628647Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,e0754bad-b0b2-44ed-a608-fa6cadc3caa9,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""e0754bad-b0b2-44ed-a608-fa6cadc3caa9"",""role"":""fabric-admin""}"
150,2026-12-26T09:14:24.531905Z,user:8d809095-50a3-4a45-b0b2-4a4b44b5a032,ada,user,session.request,instance:shop/shop-db-01,success,5d7d0eff-83c5-4803-bf84-152a93387013,"{""application"":""60f13777-d638-4a93-86ed-89d63cfe4ebf"",""organization"":""46875a8c-dfb4-41b8-8e0e-5814a7283488"",""project"":""d53256ec-1034-4a72-b6d3-37b4141ae071""}","{""approval"":""7eb5cb99-b0fe-4712-9f1a-5f058204334e"",""kind"":""terminal"",""name"":""ada"",""requestId"":""5d7d0eff-83c5-4803-bf84-152a93387013"",""session"":""45134b8e-503d-47d3-ba17-34d0631ea4cc""}"
149,2026-12-26T09:14:24.510824Z,user:970f4a15-d7f8-4069-839d-47a6c883d6ab,grace,user,approval.grant,instance:shop/shop-db-01,success,68948916-24ec-4b28-af51-3937656be7a1,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""7eb5cb99-b0fe-4712-9f1a-5f058204334e"",""name"":""grace"",""requestId"":""68948916-24ec-4b28-af51-3937656be7a1"",""requester"":""user:8d809095-50a3-4a45-b0b2-4a4b44b5a032""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 152 lines.

```text
{"id":152,"at":"2026-12-26T09:14:24.63821Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"7e19d387-4018-4548-ad8a-a997fb5bc585","role":"fabric-admin"}}
{"id":151,"at":"2026-12-26T09:14:24.628647Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"e0754bad-b0b2-44ed-a608-fa6cadc3caa9","role":"fabric-admin"}}
{"id":150,"at":"2026-12-26T09:14:24.531905Z","actor":"user:8d809095-50a3-4a45-b0b2-4a4b44b5a032","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"60f13777-d638-4a93-86ed-89d63cfe4ebf","organization":"46875a8c-dfb4-41b8-8e0e-5814a7283488","project":"d53256ec-1034-4a72-b6d3-37b4141ae071"},"detail":{"approval":"7eb5cb99-b0fe-4712-9f1a-5f058204334e","kind":"terminal","name":"ada","requestId":"5d7d0eff-83c5-4803-bf84-152a93387013","session":"45134b8e-503d-47d3-ba17-34d0631ea4cc"}}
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

