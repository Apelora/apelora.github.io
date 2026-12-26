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
      "at": "2026-12-26T08:01:54.953661Z",
      "actor": "user:4dfc5bef-e891-4efd-a7c8-23e62f67638a",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "511b43ae-f5f7-4693-9334-64a02697e28a",
        "organization": "92e34e0d-854a-4fe3-81fd-2b43579632ee",
        "project": "fb3b3372-0926-42bd-b412-ac6ca74a8486"
      },
      "detail": {
        "approval": "a22f8827-0cbe-4994-9f20-a37e57e050ec",
        "kind": "terminal",
        "name": "ada",
        "requestId": "19cc7a51-182b-452e-8154-a3539f75619f",
        "session": "3615d7b7-f537-4cc0-9681-41a591094618"
      }
    },
    {
      "id": 149,
      "at": "2026-12-26T08:01:54.940101Z",
      "actor": "user:35a3244d-20f1-4277-80fc-3c744c28103e",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "a22f8827-0cbe-4994-9f20-a37e57e050ec",
        "name": "grace",
        "requestId": "2e86624d-4cb9-4c7f-8123-ce0b2b0f206e",
        "requester": "user:4dfc5bef-e891-4efd-a7c8-23e62f67638a"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-25T08%3A01%3A55Z" \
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
151,2026-12-26T08:01:55.044157Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,2dfad8eb-ed31-429c-9a1c-67ab4a88b71f,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""2dfad8eb-ed31-429c-9a1c-67ab4a88b71f"",""role"":""fabric-admin""}"
150,2026-12-26T08:01:54.953661Z,user:4dfc5bef-e891-4efd-a7c8-23e62f67638a,ada,user,session.request,instance:shop/shop-db-01,success,19cc7a51-182b-452e-8154-a3539f75619f,"{""application"":""511b43ae-f5f7-4693-9334-64a02697e28a"",""organization"":""92e34e0d-854a-4fe3-81fd-2b43579632ee"",""project"":""fb3b3372-0926-42bd-b412-ac6ca74a8486""}","{""approval"":""a22f8827-0cbe-4994-9f20-a37e57e050ec"",""kind"":""terminal"",""name"":""ada"",""requestId"":""19cc7a51-182b-452e-8154-a3539f75619f"",""session"":""3615d7b7-f537-4cc0-9681-41a591094618""}"
149,2026-12-26T08:01:54.940101Z,user:35a3244d-20f1-4277-80fc-3c744c28103e,grace,user,approval.grant,instance:shop/shop-db-01,success,2e86624d-4cb9-4c7f-8123-ce0b2b0f206e,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""a22f8827-0cbe-4994-9f20-a37e57e050ec"",""name"":""grace"",""requestId"":""2e86624d-4cb9-4c7f-8123-ce0b2b0f206e"",""requester"":""user:4dfc5bef-e891-4efd-a7c8-23e62f67638a""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 152 lines.

```text
{"id":152,"at":"2026-12-26T08:01:55.053778Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"99990bd6-7194-498e-921b-78a39431bad3","role":"fabric-admin"}}
{"id":151,"at":"2026-12-26T08:01:55.044157Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"2dfad8eb-ed31-429c-9a1c-67ab4a88b71f","role":"fabric-admin"}}
{"id":150,"at":"2026-12-26T08:01:54.953661Z","actor":"user:4dfc5bef-e891-4efd-a7c8-23e62f67638a","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"511b43ae-f5f7-4693-9334-64a02697e28a","organization":"92e34e0d-854a-4fe3-81fd-2b43579632ee","project":"fb3b3372-0926-42bd-b412-ac6ca74a8486"},"detail":{"approval":"a22f8827-0cbe-4994-9f20-a37e57e050ec","kind":"terminal","name":"ada","requestId":"19cc7a51-182b-452e-8154-a3539f75619f","session":"3615d7b7-f537-4cc0-9681-41a591094618"}}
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

