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
      "id": 131,
      "at": "2026-12-10T12:47:12.79732Z",
      "actor": "user:39bc602c-78d9-4dfe-a9db-8976a5bc3d0e",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "f6cda97c-3d39-46e8-920c-7329a263412e",
        "organization": "4efdf5b3-653d-4e67-bbc5-c147cbed476e",
        "project": "7b55873e-d263-437f-a9f7-347c2918e9ec"
      },
      "detail": {
        "approval": "cab789f7-b35d-46fc-8fb5-2f733b50d882",
        "kind": "terminal",
        "name": "ada",
        "requestId": "00c6529c-9897-414e-9a69-b185a937ba15",
        "session": "57ba3558-bea4-42dd-a21f-ee2e8f62bd29"
      }
    },
    {
      "id": 130,
      "at": "2026-12-10T12:47:12.744175Z",
      "actor": "user:fc944e91-3e8e-40da-8760-8346b7e483d1",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "cab789f7-b35d-46fc-8fb5-2f733b50d882",
        "name": "grace",
        "requestId": "94e90027-fa2f-43a1-9ae4-6a213413b394",
        "requester": "user:39bc602c-78d9-4dfe-a9db-8976a5bc3d0e"
      }
    }
  ],
  "next": "32"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-09T12%3A47%3A12Z" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("audit_export", { query: { format: "csv" } });
```

**Response `200`** — The events: CSV with a header row, or one JSON object per line.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 133 lines.

```text
id,at,actor,actorName,actorType,action,target,outcome,requestId,scope,detail
132,2026-12-10T12:47:12.917828Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,9305221a-7eda-422f-9ed9-cb9d9b8c0d8f,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""9305221a-7eda-422f-9ed9-cb9d9b8c0d8f"",""role"":""fabric-admin""}"
131,2026-12-10T12:47:12.79732Z,user:39bc602c-78d9-4dfe-a9db-8976a5bc3d0e,ada,user,session.request,instance:shop/shop-db-01,success,00c6529c-9897-414e-9a69-b185a937ba15,"{""application"":""f6cda97c-3d39-46e8-920c-7329a263412e"",""organization"":""4efdf5b3-653d-4e67-bbc5-c147cbed476e"",""project"":""7b55873e-d263-437f-a9f7-347c2918e9ec""}","{""approval"":""cab789f7-b35d-46fc-8fb5-2f733b50d882"",""kind"":""terminal"",""name"":""ada"",""requestId"":""00c6529c-9897-414e-9a69-b185a937ba15"",""session"":""57ba3558-bea4-42dd-a21f-ee2e8f62bd29""}"
130,2026-12-10T12:47:12.744175Z,user:fc944e91-3e8e-40da-8760-8346b7e483d1,grace,user,approval.grant,instance:shop/shop-db-01,success,94e90027-fa2f-43a1-9ae4-6a213413b394,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""cab789f7-b35d-46fc-8fb5-2f733b50d882"",""name"":""grace"",""requestId"":""94e90027-fa2f-43a1-9ae4-6a213413b394"",""requester"":""user:39bc602c-78d9-4dfe-a9db-8976a5bc3d0e""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 133 lines.

```text
{"id":133,"at":"2026-12-10T12:47:12.940594Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"156f0b2f-6ffe-4e2a-82dd-8c9aa1620f62","role":"fabric-admin"}}
{"id":132,"at":"2026-12-10T12:47:12.917828Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"9305221a-7eda-422f-9ed9-cb9d9b8c0d8f","role":"fabric-admin"}}
{"id":131,"at":"2026-12-10T12:47:12.79732Z","actor":"user:39bc602c-78d9-4dfe-a9db-8976a5bc3d0e","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"f6cda97c-3d39-46e8-920c-7329a263412e","organization":"4efdf5b3-653d-4e67-bbc5-c147cbed476e","project":"7b55873e-d263-437f-a9f7-347c2918e9ec"},"detail":{"approval":"cab789f7-b35d-46fc-8fb5-2f733b50d882","kind":"terminal","name":"ada","requestId":"00c6529c-9897-414e-9a69-b185a937ba15","session":"57ba3558-bea4-42dd-a21f-ee2e8f62bd29"}}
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

