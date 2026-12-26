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
      "id": 147,
      "at": "2026-12-26T03:28:40.23799Z",
      "actor": "user:4edfc73c-9acb-4ee3-95a9-58d4ae3bd753",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "90b6a97a-31c6-4636-a932-31d9c9f81b80",
        "organization": "71af5a8c-d98a-4b69-bf34-fd70ebd95819",
        "project": "adb81f34-c109-42f2-9ae5-60f91e8ff3e5"
      },
      "detail": {
        "approval": "96860073-47b3-4c4e-8ec5-97172c1b5690",
        "kind": "terminal",
        "name": "ada",
        "requestId": "b20cd5e9-b949-48e0-bad5-6f99434e252c",
        "session": "b1d720dc-5018-46ef-a857-c2445cbc13f8"
      }
    },
    {
      "id": 146,
      "at": "2026-12-26T03:28:40.214194Z",
      "actor": "user:5f70ec8b-16d8-43e2-99b2-88d49b76c7b6",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "96860073-47b3-4c4e-8ec5-97172c1b5690",
        "name": "grace",
        "requestId": "bfe1ebaa-537c-44a6-9717-85e48dc3b1fa",
        "requester": "user:4edfc73c-9acb-4ee3-95a9-58d4ae3bd753"
      }
    }
  ],
  "next": "48"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-25T03%3A28%3A40Z" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("audit_export", { query: { format: "csv" } });
```

**Response `200`** — The events: CSV with a header row, or one JSON object per line.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 149 lines.

```text
id,at,actor,actorName,actorType,action,target,outcome,requestId,scope,detail
148,2026-12-26T03:28:40.301518Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,85a5c634-fa74-4ad7-b4d2-3fa6efcb1a37,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""85a5c634-fa74-4ad7-b4d2-3fa6efcb1a37"",""role"":""fabric-admin""}"
147,2026-12-26T03:28:40.23799Z,user:4edfc73c-9acb-4ee3-95a9-58d4ae3bd753,ada,user,session.request,instance:shop/shop-db-01,success,b20cd5e9-b949-48e0-bad5-6f99434e252c,"{""application"":""90b6a97a-31c6-4636-a932-31d9c9f81b80"",""organization"":""71af5a8c-d98a-4b69-bf34-fd70ebd95819"",""project"":""adb81f34-c109-42f2-9ae5-60f91e8ff3e5""}","{""approval"":""96860073-47b3-4c4e-8ec5-97172c1b5690"",""kind"":""terminal"",""name"":""ada"",""requestId"":""b20cd5e9-b949-48e0-bad5-6f99434e252c"",""session"":""b1d720dc-5018-46ef-a857-c2445cbc13f8""}"
146,2026-12-26T03:28:40.214194Z,user:5f70ec8b-16d8-43e2-99b2-88d49b76c7b6,grace,user,approval.grant,instance:shop/shop-db-01,success,bfe1ebaa-537c-44a6-9717-85e48dc3b1fa,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""96860073-47b3-4c4e-8ec5-97172c1b5690"",""name"":""grace"",""requestId"":""bfe1ebaa-537c-44a6-9717-85e48dc3b1fa"",""requester"":""user:4edfc73c-9acb-4ee3-95a9-58d4ae3bd753""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 149 lines.

```text
{"id":149,"at":"2026-12-26T03:28:40.318582Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"d3b1387f-3bbb-412c-ae42-22cd29befdb6","role":"fabric-admin"}}
{"id":148,"at":"2026-12-26T03:28:40.301518Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"85a5c634-fa74-4ad7-b4d2-3fa6efcb1a37","role":"fabric-admin"}}
{"id":147,"at":"2026-12-26T03:28:40.23799Z","actor":"user:4edfc73c-9acb-4ee3-95a9-58d4ae3bd753","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"90b6a97a-31c6-4636-a932-31d9c9f81b80","organization":"71af5a8c-d98a-4b69-bf34-fd70ebd95819","project":"adb81f34-c109-42f2-9ae5-60f91e8ff3e5"},"detail":{"approval":"96860073-47b3-4c4e-8ec5-97172c1b5690","kind":"terminal","name":"ada","requestId":"b20cd5e9-b949-48e0-bad5-6f99434e252c","session":"b1d720dc-5018-46ef-a857-c2445cbc13f8"}}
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

