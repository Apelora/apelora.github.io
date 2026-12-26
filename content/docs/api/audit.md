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
      "at": "2026-12-26T08:30:23.212739Z",
      "actor": "user:b7d0c05b-106b-4140-9bc8-6f66853ae042",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "43cc0212-6c04-4e5f-b192-343a20a404df",
        "organization": "c444f7e5-6c0b-4d72-99fc-cea6b2e060d7",
        "project": "e68f45f8-30a5-4186-8437-65aec83ae8ce"
      },
      "detail": {
        "approval": "db33e01b-82c3-4078-9804-94994e8e2950",
        "kind": "terminal",
        "name": "ada",
        "requestId": "fabca1ba-5a6c-4a68-bc33-49e0288d04b6",
        "session": "0b0f51bb-0d42-46fd-8ca7-7b6f45eb5efa"
      }
    },
    {
      "id": 149,
      "at": "2026-12-26T08:30:23.192641Z",
      "actor": "user:2ed6ad44-7ce2-40d9-b28b-6e81773e550b",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "db33e01b-82c3-4078-9804-94994e8e2950",
        "name": "grace",
        "requestId": "a465cb77-a17b-4760-949e-2c00ae2a127c",
        "requester": "user:b7d0c05b-106b-4140-9bc8-6f66853ae042"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-25T08%3A30%3A23Z" \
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
151,2026-12-26T08:30:23.303285Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,5d1d6547-9915-4902-aa3c-b9eb3d6677ca,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""5d1d6547-9915-4902-aa3c-b9eb3d6677ca"",""role"":""fabric-admin""}"
150,2026-12-26T08:30:23.212739Z,user:b7d0c05b-106b-4140-9bc8-6f66853ae042,ada,user,session.request,instance:shop/shop-db-01,success,fabca1ba-5a6c-4a68-bc33-49e0288d04b6,"{""application"":""43cc0212-6c04-4e5f-b192-343a20a404df"",""organization"":""c444f7e5-6c0b-4d72-99fc-cea6b2e060d7"",""project"":""e68f45f8-30a5-4186-8437-65aec83ae8ce""}","{""approval"":""db33e01b-82c3-4078-9804-94994e8e2950"",""kind"":""terminal"",""name"":""ada"",""requestId"":""fabca1ba-5a6c-4a68-bc33-49e0288d04b6"",""session"":""0b0f51bb-0d42-46fd-8ca7-7b6f45eb5efa""}"
149,2026-12-26T08:30:23.192641Z,user:2ed6ad44-7ce2-40d9-b28b-6e81773e550b,grace,user,approval.grant,instance:shop/shop-db-01,success,a465cb77-a17b-4760-949e-2c00ae2a127c,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""db33e01b-82c3-4078-9804-94994e8e2950"",""name"":""grace"",""requestId"":""a465cb77-a17b-4760-949e-2c00ae2a127c"",""requester"":""user:b7d0c05b-106b-4140-9bc8-6f66853ae042""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 152 lines.

```text
{"id":152,"at":"2026-12-26T08:30:23.313013Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"38d38b31-d1f5-4748-b02f-dd85e86aab20","role":"fabric-admin"}}
{"id":151,"at":"2026-12-26T08:30:23.303285Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"5d1d6547-9915-4902-aa3c-b9eb3d6677ca","role":"fabric-admin"}}
{"id":150,"at":"2026-12-26T08:30:23.212739Z","actor":"user:b7d0c05b-106b-4140-9bc8-6f66853ae042","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"43cc0212-6c04-4e5f-b192-343a20a404df","organization":"c444f7e5-6c0b-4d72-99fc-cea6b2e060d7","project":"e68f45f8-30a5-4186-8437-65aec83ae8ce"},"detail":{"approval":"db33e01b-82c3-4078-9804-94994e8e2950","kind":"terminal","name":"ada","requestId":"fabca1ba-5a6c-4a68-bc33-49e0288d04b6","session":"0b0f51bb-0d42-46fd-8ca7-7b6f45eb5efa"}}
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

