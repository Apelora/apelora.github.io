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
      "at": "2026-12-11T00:07:38.829612Z",
      "actor": "user:da27e743-5fe9-466b-85a9-34c1cc8dc429",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "0e42dc5f-1f8f-4767-89df-bf276df2594b",
        "organization": "60dba6e0-67b7-435d-9f06-07af73db3b15",
        "project": "3365e863-bdbf-4bfe-91a9-24378950ac2d"
      },
      "detail": {
        "approval": "627a1175-9aed-450e-a350-40ebec6ae715",
        "kind": "terminal",
        "name": "ada",
        "requestId": "63d727b3-7ccd-453e-b578-1215f6d8251b",
        "session": "ee7b7d74-3aa8-4218-9979-be3f484541df"
      }
    },
    {
      "id": 134,
      "at": "2026-12-11T00:07:38.814962Z",
      "actor": "user:a07bcaf8-61d2-4269-b64d-d99f31852fbd",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "627a1175-9aed-450e-a350-40ebec6ae715",
        "name": "grace",
        "requestId": "5a3c38d7-76ca-416a-bc2f-6392373906b2",
        "requester": "user:da27e743-5fe9-466b-85a9-34c1cc8dc429"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-10T00%3A07%3A38Z" \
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
136,2026-12-11T00:07:38.873473Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,0c85af59-f78d-46a5-b48b-ef98c0d12f56,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""0c85af59-f78d-46a5-b48b-ef98c0d12f56"",""role"":""fabric-admin""}"
135,2026-12-11T00:07:38.829612Z,user:da27e743-5fe9-466b-85a9-34c1cc8dc429,ada,user,session.request,instance:shop/shop-db-01,success,63d727b3-7ccd-453e-b578-1215f6d8251b,"{""application"":""0e42dc5f-1f8f-4767-89df-bf276df2594b"",""organization"":""60dba6e0-67b7-435d-9f06-07af73db3b15"",""project"":""3365e863-bdbf-4bfe-91a9-24378950ac2d""}","{""approval"":""627a1175-9aed-450e-a350-40ebec6ae715"",""kind"":""terminal"",""name"":""ada"",""requestId"":""63d727b3-7ccd-453e-b578-1215f6d8251b"",""session"":""ee7b7d74-3aa8-4218-9979-be3f484541df""}"
134,2026-12-11T00:07:38.814962Z,user:a07bcaf8-61d2-4269-b64d-d99f31852fbd,grace,user,approval.grant,instance:shop/shop-db-01,success,5a3c38d7-76ca-416a-bc2f-6392373906b2,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""627a1175-9aed-450e-a350-40ebec6ae715"",""name"":""grace"",""requestId"":""5a3c38d7-76ca-416a-bc2f-6392373906b2"",""requester"":""user:da27e743-5fe9-466b-85a9-34c1cc8dc429""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 137 lines.

```text
{"id":137,"at":"2026-12-11T00:07:38.882969Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"ddcb4ca5-d6b1-4fad-8afe-fea754ca31d5","role":"fabric-admin"}}
{"id":136,"at":"2026-12-11T00:07:38.873473Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"0c85af59-f78d-46a5-b48b-ef98c0d12f56","role":"fabric-admin"}}
{"id":135,"at":"2026-12-11T00:07:38.829612Z","actor":"user:da27e743-5fe9-466b-85a9-34c1cc8dc429","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"0e42dc5f-1f8f-4767-89df-bf276df2594b","organization":"60dba6e0-67b7-435d-9f06-07af73db3b15","project":"3365e863-bdbf-4bfe-91a9-24378950ac2d"},"detail":{"approval":"627a1175-9aed-450e-a350-40ebec6ae715","kind":"terminal","name":"ada","requestId":"63d727b3-7ccd-453e-b578-1215f6d8251b","session":"ee7b7d74-3aa8-4218-9979-be3f484541df"}}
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

