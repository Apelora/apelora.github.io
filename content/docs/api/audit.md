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
      "at": "2026-12-25T22:59:32.788004Z",
      "actor": "user:3055c575-6a92-4fec-9b98-edf1be9d3523",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "075152ad-1966-4ee5-9df7-656d2c30fde0",
        "organization": "50866eea-b011-4c92-9826-8dcd4ee6ec0f",
        "project": "3a7a62f7-2474-470b-b48a-adcea99084e1"
      },
      "detail": {
        "approval": "a5f11ef8-911b-4e86-a968-060839535584",
        "kind": "terminal",
        "name": "ada",
        "requestId": "c15fc718-d675-4191-8df2-51bb060465f0",
        "session": "8fc6a1a9-0430-4c35-a39d-6d0c790987dc"
      }
    },
    {
      "id": 146,
      "at": "2026-12-25T22:59:32.762816Z",
      "actor": "user:bdae3d09-fd7a-4bc5-a14f-4e9db3b6a022",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "a5f11ef8-911b-4e86-a968-060839535584",
        "name": "grace",
        "requestId": "fd3eed12-439a-4a0a-a604-dc79b6ca1445",
        "requester": "user:3055c575-6a92-4fec-9b98-edf1be9d3523"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-24T22%3A59%3A32Z" \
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
148,2026-12-25T22:59:32.868927Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,ba7a5e80-f020-4707-94e1-491f9c44007b,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""ba7a5e80-f020-4707-94e1-491f9c44007b"",""role"":""fabric-admin""}"
147,2026-12-25T22:59:32.788004Z,user:3055c575-6a92-4fec-9b98-edf1be9d3523,ada,user,session.request,instance:shop/shop-db-01,success,c15fc718-d675-4191-8df2-51bb060465f0,"{""application"":""075152ad-1966-4ee5-9df7-656d2c30fde0"",""organization"":""50866eea-b011-4c92-9826-8dcd4ee6ec0f"",""project"":""3a7a62f7-2474-470b-b48a-adcea99084e1""}","{""approval"":""a5f11ef8-911b-4e86-a968-060839535584"",""kind"":""terminal"",""name"":""ada"",""requestId"":""c15fc718-d675-4191-8df2-51bb060465f0"",""session"":""8fc6a1a9-0430-4c35-a39d-6d0c790987dc""}"
146,2026-12-25T22:59:32.762816Z,user:bdae3d09-fd7a-4bc5-a14f-4e9db3b6a022,grace,user,approval.grant,instance:shop/shop-db-01,success,fd3eed12-439a-4a0a-a604-dc79b6ca1445,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""a5f11ef8-911b-4e86-a968-060839535584"",""name"":""grace"",""requestId"":""fd3eed12-439a-4a0a-a604-dc79b6ca1445"",""requester"":""user:3055c575-6a92-4fec-9b98-edf1be9d3523""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 149 lines.

```text
{"id":149,"at":"2026-12-25T22:59:32.884066Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"fc7cd814-862a-49f7-8f35-52aa0c4401bf","role":"fabric-admin"}}
{"id":148,"at":"2026-12-25T22:59:32.868927Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"ba7a5e80-f020-4707-94e1-491f9c44007b","role":"fabric-admin"}}
{"id":147,"at":"2026-12-25T22:59:32.788004Z","actor":"user:3055c575-6a92-4fec-9b98-edf1be9d3523","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"075152ad-1966-4ee5-9df7-656d2c30fde0","organization":"50866eea-b011-4c92-9826-8dcd4ee6ec0f","project":"3a7a62f7-2474-470b-b48a-adcea99084e1"},"detail":{"approval":"a5f11ef8-911b-4e86-a968-060839535584","kind":"terminal","name":"ada","requestId":"c15fc718-d675-4191-8df2-51bb060465f0","session":"8fc6a1a9-0430-4c35-a39d-6d0c790987dc"}}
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

