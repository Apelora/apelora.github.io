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
      "at": "2026-12-15T05:55:11.834957Z",
      "actor": "user:07d0e668-4bf6-44f7-964e-509a23142fb4",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "17f292b9-fcb3-463a-ac68-39dbe7135fb2",
        "organization": "94d2b8c6-320a-41f4-828f-bba9e64c5f75",
        "project": "2d3f9185-3b5b-4d4d-964f-e4ce2172f68c"
      },
      "detail": {
        "approval": "5852e26e-ce13-4bf1-b657-267b27eb419e",
        "kind": "terminal",
        "name": "ada",
        "requestId": "91f12d45-18ee-43c3-98cb-5fc1dad88e76",
        "session": "237fb79a-cd77-46c1-bb18-5b9c77448a25"
      }
    },
    {
      "id": 139,
      "at": "2026-12-15T05:55:11.81912Z",
      "actor": "user:2d77e65f-cfb3-4a1b-a28e-c08a725ff232",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "5852e26e-ce13-4bf1-b657-267b27eb419e",
        "name": "grace",
        "requestId": "32dee175-67cd-4e4c-b879-18c2982cf8ea",
        "requester": "user:07d0e668-4bf6-44f7-964e-509a23142fb4"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-14T05%3A55%3A11Z" \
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
141,2026-12-15T05:55:11.877472Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,b2d3724d-be0d-4c84-b922-b31ddbef0df1,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""b2d3724d-be0d-4c84-b922-b31ddbef0df1"",""role"":""fabric-admin""}"
140,2026-12-15T05:55:11.834957Z,user:07d0e668-4bf6-44f7-964e-509a23142fb4,ada,user,session.request,instance:shop/shop-db-01,success,91f12d45-18ee-43c3-98cb-5fc1dad88e76,"{""application"":""17f292b9-fcb3-463a-ac68-39dbe7135fb2"",""organization"":""94d2b8c6-320a-41f4-828f-bba9e64c5f75"",""project"":""2d3f9185-3b5b-4d4d-964f-e4ce2172f68c""}","{""approval"":""5852e26e-ce13-4bf1-b657-267b27eb419e"",""kind"":""terminal"",""name"":""ada"",""requestId"":""91f12d45-18ee-43c3-98cb-5fc1dad88e76"",""session"":""237fb79a-cd77-46c1-bb18-5b9c77448a25""}"
139,2026-12-15T05:55:11.81912Z,user:2d77e65f-cfb3-4a1b-a28e-c08a725ff232,grace,user,approval.grant,instance:shop/shop-db-01,success,32dee175-67cd-4e4c-b879-18c2982cf8ea,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""5852e26e-ce13-4bf1-b657-267b27eb419e"",""name"":""grace"",""requestId"":""32dee175-67cd-4e4c-b879-18c2982cf8ea"",""requester"":""user:07d0e668-4bf6-44f7-964e-509a23142fb4""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 142 lines.

```text
{"id":142,"at":"2026-12-15T05:55:11.886347Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"d29afec3-8f63-44fe-ab07-5a74c132b3a3","role":"fabric-admin"}}
{"id":141,"at":"2026-12-15T05:55:11.877472Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"b2d3724d-be0d-4c84-b922-b31ddbef0df1","role":"fabric-admin"}}
{"id":140,"at":"2026-12-15T05:55:11.834957Z","actor":"user:07d0e668-4bf6-44f7-964e-509a23142fb4","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"17f292b9-fcb3-463a-ac68-39dbe7135fb2","organization":"94d2b8c6-320a-41f4-828f-bba9e64c5f75","project":"2d3f9185-3b5b-4d4d-964f-e4ce2172f68c"},"detail":{"approval":"5852e26e-ce13-4bf1-b657-267b27eb419e","kind":"terminal","name":"ada","requestId":"91f12d45-18ee-43c3-98cb-5fc1dad88e76","session":"237fb79a-cd77-46c1-bb18-5b9c77448a25"}}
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

