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
      "at": "2026-12-10T09:16:32.987126Z",
      "actor": "user:b90eb17a-794e-403e-a0a5-279a7db6ae17",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "cfe2e6de-a32c-4f4c-9cba-046a0e10ef74",
        "organization": "f060d2d6-4457-4bdb-bf8a-e87817e0a8dc",
        "project": "6f30e8c7-c443-42be-a310-ece78451ca12"
      },
      "detail": {
        "approval": "225e2ba3-a5f3-42e7-bbcd-5ebd2faa6ad8",
        "kind": "terminal",
        "name": "ada",
        "requestId": "b0b2a791-9938-4299-9026-2d901c3192e6",
        "session": "85377eff-7f30-40b4-be62-bbb6ce6db478"
      }
    },
    {
      "id": 129,
      "at": "2026-12-10T09:16:32.96711Z",
      "actor": "user:8d0bd5e4-04fa-430d-83cc-c21555729564",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "225e2ba3-a5f3-42e7-bbcd-5ebd2faa6ad8",
        "name": "grace",
        "requestId": "cc21b953-fa8d-43fe-9e27-665ab83083d0",
        "requester": "user:b90eb17a-794e-403e-a0a5-279a7db6ae17"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-09T09%3A16%3A33Z" \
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
131,2026-12-10T09:16:33.033337Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,e6f88be5-872f-4713-98e7-c2e6343fbc9e,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""e6f88be5-872f-4713-98e7-c2e6343fbc9e"",""role"":""fabric-admin""}"
130,2026-12-10T09:16:32.987126Z,user:b90eb17a-794e-403e-a0a5-279a7db6ae17,ada,user,session.request,instance:shop/shop-db-01,success,b0b2a791-9938-4299-9026-2d901c3192e6,"{""application"":""cfe2e6de-a32c-4f4c-9cba-046a0e10ef74"",""organization"":""f060d2d6-4457-4bdb-bf8a-e87817e0a8dc"",""project"":""6f30e8c7-c443-42be-a310-ece78451ca12""}","{""approval"":""225e2ba3-a5f3-42e7-bbcd-5ebd2faa6ad8"",""kind"":""terminal"",""name"":""ada"",""requestId"":""b0b2a791-9938-4299-9026-2d901c3192e6"",""session"":""85377eff-7f30-40b4-be62-bbb6ce6db478""}"
129,2026-12-10T09:16:32.96711Z,user:8d0bd5e4-04fa-430d-83cc-c21555729564,grace,user,approval.grant,instance:shop/shop-db-01,success,cc21b953-fa8d-43fe-9e27-665ab83083d0,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""225e2ba3-a5f3-42e7-bbcd-5ebd2faa6ad8"",""name"":""grace"",""requestId"":""cc21b953-fa8d-43fe-9e27-665ab83083d0"",""requester"":""user:b90eb17a-794e-403e-a0a5-279a7db6ae17""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 132 lines.

```text
{"id":132,"at":"2026-12-10T09:16:33.043836Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"8d6d27a5-5287-4f6b-ad51-a43693710f05","role":"fabric-admin"}}
{"id":131,"at":"2026-12-10T09:16:33.033337Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"e6f88be5-872f-4713-98e7-c2e6343fbc9e","role":"fabric-admin"}}
{"id":130,"at":"2026-12-10T09:16:32.987126Z","actor":"user:b90eb17a-794e-403e-a0a5-279a7db6ae17","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"cfe2e6de-a32c-4f4c-9cba-046a0e10ef74","organization":"f060d2d6-4457-4bdb-bf8a-e87817e0a8dc","project":"6f30e8c7-c443-42be-a310-ece78451ca12"},"detail":{"approval":"225e2ba3-a5f3-42e7-bbcd-5ebd2faa6ad8","kind":"terminal","name":"ada","requestId":"b0b2a791-9938-4299-9026-2d901c3192e6","session":"85377eff-7f30-40b4-be62-bbb6ce6db478"}}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `unauthenticated`, `invalid_token` |
| `403` | `forbidden` |
| `429` | `rate_limited` |
| `503` | `database_not_configured` |

