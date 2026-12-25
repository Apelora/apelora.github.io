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
      "id": 144,
      "at": "2026-12-25T19:00:10.674526Z",
      "actor": "user:0633f788-d50e-4cb7-ba7f-059904b1ef76",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "f1e9f35e-6713-4397-b8b0-ce1aa0d04741",
        "organization": "2b61f0b7-c5a7-407b-928f-3fa044845a32",
        "project": "5c7c796d-e66c-4ace-860a-8b2062c8f0d8"
      },
      "detail": {
        "approval": "d14c2e85-4fca-48e4-9040-f52129446a72",
        "kind": "terminal",
        "name": "ada",
        "requestId": "c55c3265-3911-4326-99ec-097a42999e81",
        "session": "7be7a21e-6a4a-4997-b3a1-00e6a1238ef6"
      }
    },
    {
      "id": 143,
      "at": "2026-12-25T19:00:10.623461Z",
      "actor": "user:95b3c572-d1b3-4402-a655-2ff41ad7eb5a",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "d14c2e85-4fca-48e4-9040-f52129446a72",
        "name": "grace",
        "requestId": "dfac2d00-e2c9-4183-b3da-c9a24ef6ec38",
        "requester": "user:0633f788-d50e-4cb7-ba7f-059904b1ef76"
      }
    }
  ],
  "next": "45"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-24T19%3A00%3A10Z" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("audit_export", { query: { format: "csv" } });
```

**Response `200`** — The events: CSV with a header row, or one JSON object per line.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 146 lines.

```text
id,at,actor,actorName,actorType,action,target,outcome,requestId,scope,detail
145,2026-12-25T19:00:10.820457Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,668c44de-b5d1-460c-b25d-55ba37aef523,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""668c44de-b5d1-460c-b25d-55ba37aef523"",""role"":""fabric-admin""}"
144,2026-12-25T19:00:10.674526Z,user:0633f788-d50e-4cb7-ba7f-059904b1ef76,ada,user,session.request,instance:shop/shop-db-01,success,c55c3265-3911-4326-99ec-097a42999e81,"{""application"":""f1e9f35e-6713-4397-b8b0-ce1aa0d04741"",""organization"":""2b61f0b7-c5a7-407b-928f-3fa044845a32"",""project"":""5c7c796d-e66c-4ace-860a-8b2062c8f0d8""}","{""approval"":""d14c2e85-4fca-48e4-9040-f52129446a72"",""kind"":""terminal"",""name"":""ada"",""requestId"":""c55c3265-3911-4326-99ec-097a42999e81"",""session"":""7be7a21e-6a4a-4997-b3a1-00e6a1238ef6""}"
143,2026-12-25T19:00:10.623461Z,user:95b3c572-d1b3-4402-a655-2ff41ad7eb5a,grace,user,approval.grant,instance:shop/shop-db-01,success,dfac2d00-e2c9-4183-b3da-c9a24ef6ec38,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""d14c2e85-4fca-48e4-9040-f52129446a72"",""name"":""grace"",""requestId"":""dfac2d00-e2c9-4183-b3da-c9a24ef6ec38"",""requester"":""user:0633f788-d50e-4cb7-ba7f-059904b1ef76""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 146 lines.

```text
{"id":146,"at":"2026-12-25T19:00:10.850015Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"cb8c3f5b-8b56-4204-a253-ff990f84e76c","role":"fabric-admin"}}
{"id":145,"at":"2026-12-25T19:00:10.820457Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"668c44de-b5d1-460c-b25d-55ba37aef523","role":"fabric-admin"}}
{"id":144,"at":"2026-12-25T19:00:10.674526Z","actor":"user:0633f788-d50e-4cb7-ba7f-059904b1ef76","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"f1e9f35e-6713-4397-b8b0-ce1aa0d04741","organization":"2b61f0b7-c5a7-407b-928f-3fa044845a32","project":"5c7c796d-e66c-4ace-860a-8b2062c8f0d8"},"detail":{"approval":"d14c2e85-4fca-48e4-9040-f52129446a72","kind":"terminal","name":"ada","requestId":"c55c3265-3911-4326-99ec-097a42999e81","session":"7be7a21e-6a4a-4997-b3a1-00e6a1238ef6"}}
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

