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
      "id": 130,
      "at": "2026-12-10T10:33:24.002891Z",
      "actor": "user:4b606efc-735c-41c1-8922-81b0f903a8f7",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "94c04805-76eb-4954-afc7-40a1f8f30f98",
        "organization": "a7fdde17-9760-457b-95b7-1b4993054c49",
        "project": "b064338b-9390-421e-8a1a-a907117768e8"
      },
      "detail": {
        "approval": "b4d103fb-f7e0-410c-9ac3-184f7c4d836b",
        "kind": "terminal",
        "name": "ada",
        "requestId": "3a924447-0f93-488e-b9d6-565a4914f055",
        "session": "9f56c81f-65d0-4f30-9ade-3d9326281e0e"
      }
    },
    {
      "id": 129,
      "at": "2026-12-10T10:33:23.980052Z",
      "actor": "user:f5c0a6f8-5294-4e02-84c1-8c2bd0caea13",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "b4d103fb-f7e0-410c-9ac3-184f7c4d836b",
        "name": "grace",
        "requestId": "08288756-9430-493d-9d8b-72dbc6e16936",
        "requester": "user:4b606efc-735c-41c1-8922-81b0f903a8f7"
      }
    }
  ],
  "next": "31"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-09T10%3A33%3A24Z" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("audit_export", { query: { format: "csv" } });
```

**Response `200`** — The events: CSV with a header row, or one JSON object per line.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 132 lines.

```text
id,at,actor,actorName,actorType,action,target,outcome,requestId,scope,detail
131,2026-12-10T10:33:24.057846Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,3f3560a0-bc88-4720-b031-4d92fac239c7,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""3f3560a0-bc88-4720-b031-4d92fac239c7"",""role"":""fabric-admin""}"
130,2026-12-10T10:33:24.002891Z,user:4b606efc-735c-41c1-8922-81b0f903a8f7,ada,user,session.request,instance:shop/shop-db-01,success,3a924447-0f93-488e-b9d6-565a4914f055,"{""application"":""94c04805-76eb-4954-afc7-40a1f8f30f98"",""organization"":""a7fdde17-9760-457b-95b7-1b4993054c49"",""project"":""b064338b-9390-421e-8a1a-a907117768e8""}","{""approval"":""b4d103fb-f7e0-410c-9ac3-184f7c4d836b"",""kind"":""terminal"",""name"":""ada"",""requestId"":""3a924447-0f93-488e-b9d6-565a4914f055"",""session"":""9f56c81f-65d0-4f30-9ade-3d9326281e0e""}"
129,2026-12-10T10:33:23.980052Z,user:f5c0a6f8-5294-4e02-84c1-8c2bd0caea13,grace,user,approval.grant,instance:shop/shop-db-01,success,08288756-9430-493d-9d8b-72dbc6e16936,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""b4d103fb-f7e0-410c-9ac3-184f7c4d836b"",""name"":""grace"",""requestId"":""08288756-9430-493d-9d8b-72dbc6e16936"",""requester"":""user:4b606efc-735c-41c1-8922-81b0f903a8f7""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 132 lines.

```text
{"id":132,"at":"2026-12-10T10:33:24.068411Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"e8c64406-7108-4a8b-b7b2-9367eb711446","role":"fabric-admin"}}
{"id":131,"at":"2026-12-10T10:33:24.057846Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"3f3560a0-bc88-4720-b031-4d92fac239c7","role":"fabric-admin"}}
{"id":130,"at":"2026-12-10T10:33:24.002891Z","actor":"user:4b606efc-735c-41c1-8922-81b0f903a8f7","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"94c04805-76eb-4954-afc7-40a1f8f30f98","organization":"a7fdde17-9760-457b-95b7-1b4993054c49","project":"b064338b-9390-421e-8a1a-a907117768e8"},"detail":{"approval":"b4d103fb-f7e0-410c-9ac3-184f7c4d836b","kind":"terminal","name":"ada","requestId":"3a924447-0f93-488e-b9d6-565a4914f055","session":"9f56c81f-65d0-4f30-9ade-3d9326281e0e"}}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `unauthenticated`, `invalid_token` |
| `403` | `forbidden` |
| `429` | `rate_limited` |
| `503` | `database_not_configured` |

