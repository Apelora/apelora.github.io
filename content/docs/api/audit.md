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
      "at": "2026-12-11T01:04:02.644356Z",
      "actor": "user:20ef93a3-df40-4f43-86c5-f641070b1387",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "c5e0059e-c900-408c-b25f-5fc83156a99d",
        "organization": "bbf2fa49-614a-4118-acbe-cdcad11e27bc",
        "project": "293be508-467d-4491-b58c-444a36309cd2"
      },
      "detail": {
        "approval": "1e88383f-db79-41cb-8c91-7981ee5ea2af",
        "kind": "terminal",
        "name": "ada",
        "requestId": "c8ffb4ed-3c55-4ee7-b245-a78f3b0cb6bd",
        "session": "f2d4f6b5-ed49-4592-8649-1960fa306e74"
      }
    },
    {
      "id": 134,
      "at": "2026-12-11T01:04:02.630412Z",
      "actor": "user:249a7bec-8360-46ad-bb81-66dd7c60521a",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "1e88383f-db79-41cb-8c91-7981ee5ea2af",
        "name": "grace",
        "requestId": "fb664e1c-03e2-464b-82d6-a963b4f24532",
        "requester": "user:20ef93a3-df40-4f43-86c5-f641070b1387"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-10T01%3A04%3A02Z" \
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
136,2026-12-11T01:04:02.687484Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,a55dd472-f447-4215-a4ee-e104ce780be9,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""a55dd472-f447-4215-a4ee-e104ce780be9"",""role"":""fabric-admin""}"
135,2026-12-11T01:04:02.644356Z,user:20ef93a3-df40-4f43-86c5-f641070b1387,ada,user,session.request,instance:shop/shop-db-01,success,c8ffb4ed-3c55-4ee7-b245-a78f3b0cb6bd,"{""application"":""c5e0059e-c900-408c-b25f-5fc83156a99d"",""organization"":""bbf2fa49-614a-4118-acbe-cdcad11e27bc"",""project"":""293be508-467d-4491-b58c-444a36309cd2""}","{""approval"":""1e88383f-db79-41cb-8c91-7981ee5ea2af"",""kind"":""terminal"",""name"":""ada"",""requestId"":""c8ffb4ed-3c55-4ee7-b245-a78f3b0cb6bd"",""session"":""f2d4f6b5-ed49-4592-8649-1960fa306e74""}"
134,2026-12-11T01:04:02.630412Z,user:249a7bec-8360-46ad-bb81-66dd7c60521a,grace,user,approval.grant,instance:shop/shop-db-01,success,fb664e1c-03e2-464b-82d6-a963b4f24532,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""1e88383f-db79-41cb-8c91-7981ee5ea2af"",""name"":""grace"",""requestId"":""fb664e1c-03e2-464b-82d6-a963b4f24532"",""requester"":""user:20ef93a3-df40-4f43-86c5-f641070b1387""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 137 lines.

```text
{"id":137,"at":"2026-12-11T01:04:02.695433Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"9cddd133-4c32-48ce-8ffb-50e96ec41a47","role":"fabric-admin"}}
{"id":136,"at":"2026-12-11T01:04:02.687484Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"a55dd472-f447-4215-a4ee-e104ce780be9","role":"fabric-admin"}}
{"id":135,"at":"2026-12-11T01:04:02.644356Z","actor":"user:20ef93a3-df40-4f43-86c5-f641070b1387","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"c5e0059e-c900-408c-b25f-5fc83156a99d","organization":"bbf2fa49-614a-4118-acbe-cdcad11e27bc","project":"293be508-467d-4491-b58c-444a36309cd2"},"detail":{"approval":"1e88383f-db79-41cb-8c91-7981ee5ea2af","kind":"terminal","name":"ada","requestId":"c8ffb4ed-3c55-4ee7-b245-a78f3b0cb6bd","session":"f2d4f6b5-ed49-4592-8649-1960fa306e74"}}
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

