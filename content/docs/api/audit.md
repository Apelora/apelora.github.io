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
      "at": "2026-12-24T08:56:29.868976Z",
      "actor": "user:b1fd9b04-d0b2-42f8-98c7-9a13c7999a80",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "95bd570d-e197-4ee8-bbbe-36ecf52e8739",
        "organization": "9cf4b757-1504-4450-a0cc-ca0011ed63ed",
        "project": "de20d28b-fba3-4e34-ac13-7c566dc643da"
      },
      "detail": {
        "approval": "b013fa2b-f916-4ae9-bec6-3e51b6e77f6d",
        "kind": "terminal",
        "name": "ada",
        "requestId": "e6f224c8-379f-449b-a3c2-21c8bde5d131",
        "session": "77daab2a-6d65-46e3-af68-562af97e9b4e"
      }
    },
    {
      "id": 139,
      "at": "2026-12-24T08:56:29.837356Z",
      "actor": "user:d201c5a1-cbfe-4af5-96ca-5f85fcb1ae90",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "b013fa2b-f916-4ae9-bec6-3e51b6e77f6d",
        "name": "grace",
        "requestId": "e194a8c1-5bb6-4747-bbbd-f89c5432fa83",
        "requester": "user:b1fd9b04-d0b2-42f8-98c7-9a13c7999a80"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-23T08%3A56%3A29Z" \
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
141,2026-12-24T08:56:29.944442Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,c120d7b3-0dd5-4bda-a91f-4ade3ccc8036,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""c120d7b3-0dd5-4bda-a91f-4ade3ccc8036"",""role"":""fabric-admin""}"
140,2026-12-24T08:56:29.868976Z,user:b1fd9b04-d0b2-42f8-98c7-9a13c7999a80,ada,user,session.request,instance:shop/shop-db-01,success,e6f224c8-379f-449b-a3c2-21c8bde5d131,"{""application"":""95bd570d-e197-4ee8-bbbe-36ecf52e8739"",""organization"":""9cf4b757-1504-4450-a0cc-ca0011ed63ed"",""project"":""de20d28b-fba3-4e34-ac13-7c566dc643da""}","{""approval"":""b013fa2b-f916-4ae9-bec6-3e51b6e77f6d"",""kind"":""terminal"",""name"":""ada"",""requestId"":""e6f224c8-379f-449b-a3c2-21c8bde5d131"",""session"":""77daab2a-6d65-46e3-af68-562af97e9b4e""}"
139,2026-12-24T08:56:29.837356Z,user:d201c5a1-cbfe-4af5-96ca-5f85fcb1ae90,grace,user,approval.grant,instance:shop/shop-db-01,success,e194a8c1-5bb6-4747-bbbd-f89c5432fa83,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""b013fa2b-f916-4ae9-bec6-3e51b6e77f6d"",""name"":""grace"",""requestId"":""e194a8c1-5bb6-4747-bbbd-f89c5432fa83"",""requester"":""user:b1fd9b04-d0b2-42f8-98c7-9a13c7999a80""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 142 lines.

```text
{"id":142,"at":"2026-12-24T08:56:29.958955Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"9bedf93c-391c-499c-8720-e1911b0e903f","role":"fabric-admin"}}
{"id":141,"at":"2026-12-24T08:56:29.944442Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"c120d7b3-0dd5-4bda-a91f-4ade3ccc8036","role":"fabric-admin"}}
{"id":140,"at":"2026-12-24T08:56:29.868976Z","actor":"user:b1fd9b04-d0b2-42f8-98c7-9a13c7999a80","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"95bd570d-e197-4ee8-bbbe-36ecf52e8739","organization":"9cf4b757-1504-4450-a0cc-ca0011ed63ed","project":"de20d28b-fba3-4e34-ac13-7c566dc643da"},"detail":{"approval":"b013fa2b-f916-4ae9-bec6-3e51b6e77f6d","kind":"terminal","name":"ada","requestId":"e6f224c8-379f-449b-a3c2-21c8bde5d131","session":"77daab2a-6d65-46e3-af68-562af97e9b4e"}}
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

