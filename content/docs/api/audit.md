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
      "at": "2026-12-10T13:19:30.152662Z",
      "actor": "user:39c57d26-2130-4da3-bac3-990aaf2c495a",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "8eaff140-61f9-46c5-9467-a5ec5d05a1dd",
        "organization": "17931fa8-4799-43b7-abd0-03e7c34f1d33",
        "project": "4c90a09e-f82b-4808-98e9-8ff712558f27"
      },
      "detail": {
        "approval": "d1c54211-5c9a-4201-85f2-7c31164dbf1c",
        "kind": "terminal",
        "name": "ada",
        "requestId": "f851f53c-a55c-47c0-a870-a7e7186c921d",
        "session": "12045771-408e-4b93-9eb2-73860b228723"
      }
    },
    {
      "id": 130,
      "at": "2026-12-10T13:19:29.964812Z",
      "actor": "user:62d38e4d-e293-4225-804e-ae32d782ab6b",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "d1c54211-5c9a-4201-85f2-7c31164dbf1c",
        "name": "grace",
        "requestId": "cab8e36e-d2f7-4ae7-ac8f-2ffa8980be8c",
        "requester": "user:39c57d26-2130-4da3-bac3-990aaf2c495a"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-09T13%3A19%3A30Z" \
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
132,2026-12-10T13:19:30.433139Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,bd135f03-ad87-4345-a4d4-47d3e511a924,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""bd135f03-ad87-4345-a4d4-47d3e511a924"",""role"":""fabric-admin""}"
131,2026-12-10T13:19:30.152662Z,user:39c57d26-2130-4da3-bac3-990aaf2c495a,ada,user,session.request,instance:shop/shop-db-01,success,f851f53c-a55c-47c0-a870-a7e7186c921d,"{""application"":""8eaff140-61f9-46c5-9467-a5ec5d05a1dd"",""organization"":""17931fa8-4799-43b7-abd0-03e7c34f1d33"",""project"":""4c90a09e-f82b-4808-98e9-8ff712558f27""}","{""approval"":""d1c54211-5c9a-4201-85f2-7c31164dbf1c"",""kind"":""terminal"",""name"":""ada"",""requestId"":""f851f53c-a55c-47c0-a870-a7e7186c921d"",""session"":""12045771-408e-4b93-9eb2-73860b228723""}"
130,2026-12-10T13:19:29.964812Z,user:62d38e4d-e293-4225-804e-ae32d782ab6b,grace,user,approval.grant,instance:shop/shop-db-01,success,cab8e36e-d2f7-4ae7-ac8f-2ffa8980be8c,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""d1c54211-5c9a-4201-85f2-7c31164dbf1c"",""name"":""grace"",""requestId"":""cab8e36e-d2f7-4ae7-ac8f-2ffa8980be8c"",""requester"":""user:39c57d26-2130-4da3-bac3-990aaf2c495a""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 133 lines.

```text
{"id":133,"at":"2026-12-10T13:19:30.459071Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"89019c80-f536-4d5f-9ed6-e992561e2df2","role":"fabric-admin"}}
{"id":132,"at":"2026-12-10T13:19:30.433139Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"bd135f03-ad87-4345-a4d4-47d3e511a924","role":"fabric-admin"}}
{"id":131,"at":"2026-12-10T13:19:30.152662Z","actor":"user:39c57d26-2130-4da3-bac3-990aaf2c495a","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"8eaff140-61f9-46c5-9467-a5ec5d05a1dd","organization":"17931fa8-4799-43b7-abd0-03e7c34f1d33","project":"4c90a09e-f82b-4808-98e9-8ff712558f27"},"detail":{"approval":"d1c54211-5c9a-4201-85f2-7c31164dbf1c","kind":"terminal","name":"ada","requestId":"f851f53c-a55c-47c0-a870-a7e7186c921d","session":"12045771-408e-4b93-9eb2-73860b228723"}}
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

