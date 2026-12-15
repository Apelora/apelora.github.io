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
      "id": 140,
      "at": "2026-12-15T04:04:06.931871Z",
      "actor": "user:dc050127-8a44-4991-a568-80688bf1251c",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "adbaa572-78a8-47d1-91e7-3b442bf31199",
        "organization": "74ab953c-3170-4a71-8e86-eada6c15e0da",
        "project": "f734957f-728d-4e6c-af6a-b790439b182e"
      },
      "detail": {
        "approval": "07f58206-fa04-4e8b-8263-338f65c805de",
        "kind": "terminal",
        "name": "ada",
        "requestId": "a2a6afec-acce-40de-8bd6-31c2f39df604",
        "session": "5d3c65b3-948e-46f5-8183-76a297ba8180"
      }
    },
    {
      "id": 139,
      "at": "2026-12-15T04:04:06.917716Z",
      "actor": "user:af0b5e4b-6dc3-44bf-bb80-e5a392646de4",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "07f58206-fa04-4e8b-8263-338f65c805de",
        "name": "grace",
        "requestId": "876e61ad-c4e4-438a-aeba-09c85d2b9edd",
        "requester": "user:dc050127-8a44-4991-a568-80688bf1251c"
      }
    }
  ],
  "next": "41"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-14T04%3A04%3A06Z" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("audit_export", { query: { format: "csv" } });
```

**Response `200`** — The events: CSV with a header row, or one JSON object per line.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 142 lines.

```text
id,at,actor,actorName,actorType,action,target,outcome,requestId,scope,detail
141,2026-12-15T04:04:06.972456Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,cc5749d5-aace-4573-b3e9-f1a7c3c940f3,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""cc5749d5-aace-4573-b3e9-f1a7c3c940f3"",""role"":""fabric-admin""}"
140,2026-12-15T04:04:06.931871Z,user:dc050127-8a44-4991-a568-80688bf1251c,ada,user,session.request,instance:shop/shop-db-01,success,a2a6afec-acce-40de-8bd6-31c2f39df604,"{""application"":""adbaa572-78a8-47d1-91e7-3b442bf31199"",""organization"":""74ab953c-3170-4a71-8e86-eada6c15e0da"",""project"":""f734957f-728d-4e6c-af6a-b790439b182e""}","{""approval"":""07f58206-fa04-4e8b-8263-338f65c805de"",""kind"":""terminal"",""name"":""ada"",""requestId"":""a2a6afec-acce-40de-8bd6-31c2f39df604"",""session"":""5d3c65b3-948e-46f5-8183-76a297ba8180""}"
139,2026-12-15T04:04:06.917716Z,user:af0b5e4b-6dc3-44bf-bb80-e5a392646de4,grace,user,approval.grant,instance:shop/shop-db-01,success,876e61ad-c4e4-438a-aeba-09c85d2b9edd,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""07f58206-fa04-4e8b-8263-338f65c805de"",""name"":""grace"",""requestId"":""876e61ad-c4e4-438a-aeba-09c85d2b9edd"",""requester"":""user:dc050127-8a44-4991-a568-80688bf1251c""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 142 lines.

```text
{"id":142,"at":"2026-12-15T04:04:06.980854Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"1f3fc670-93c4-4445-9500-dc04e49b15d4","role":"fabric-admin"}}
{"id":141,"at":"2026-12-15T04:04:06.972456Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"cc5749d5-aace-4573-b3e9-f1a7c3c940f3","role":"fabric-admin"}}
{"id":140,"at":"2026-12-15T04:04:06.931871Z","actor":"user:dc050127-8a44-4991-a568-80688bf1251c","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"adbaa572-78a8-47d1-91e7-3b442bf31199","organization":"74ab953c-3170-4a71-8e86-eada6c15e0da","project":"f734957f-728d-4e6c-af6a-b790439b182e"},"detail":{"approval":"07f58206-fa04-4e8b-8263-338f65c805de","kind":"terminal","name":"ada","requestId":"a2a6afec-acce-40de-8bd6-31c2f39df604","session":"5d3c65b3-948e-46f5-8183-76a297ba8180"}}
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

