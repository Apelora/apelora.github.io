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
      "id": 170,
      "at": "2027-01-02T13:59:52.22793Z",
      "actor": "user:b0cd2b63-27c1-404c-ae36-ad424f6282de",
      "actorType": "user",
      "actorName": "ada",
      "action": "file.copy",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "1f10e710-2e74-4f11-8aa0-a0953e1378e5",
        "organization": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
        "project": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278"
      },
      "detail": {
        "bytes": 15,
        "copy": "32ef3206-4104-45e5-a55f-4ea7e5b15b86",
        "direction": "out",
        "name": "ada",
        "path": "/etc/shop.conf",
        "runsAs": 0,
        "sha256": "429fc4887f9b8b82ce44445ddbaba5e85d5feca582bfe0865c41139b78494f28"
      }
    },
    {
      "id": 169,
      "at": "2027-01-02T13:59:52.226108Z",
      "actor": "user:b0cd2b63-27c1-404c-ae36-ad424f6282de",
      "actorType": "user",
      "actorName": "ada",
      "action": "file.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "1f10e710-2e74-4f11-8aa0-a0953e1378e5",
        "organization": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
        "project": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278"
      },
      "detail": {
        "approval": "57d3d5b5-6ea1-46b2-a804-73ad72c5abee",
        "copy": "32ef3206-4104-45e5-a55f-4ea7e5b15b86",
        "direction": "out",
        "name": "ada",
        "path": "/etc/shop.conf",
        "provider": "mock",
        "requestId": "e0fda788-85b9-40e6-8f8f-40967d71a052",
        "runsAs": 0
      }
    }
  ],
  "next": "71",
  "archivedUpTo": null
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2027-01-01T13%3A59%3A52Z" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("audit_export", { query: { format: "csv" } });
```

**Response `200`** — The events: CSV with a header row, or one JSON object per line.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 172 lines.

```text
id,at,actor,actorName,actorType,action,target,outcome,requestId,scope,detail
171,2027-01-02T13:59:52.317071Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,81bad093-7c3f-4eb3-9ccc-71b63eea9bbd,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""81bad093-7c3f-4eb3-9ccc-71b63eea9bbd"",""role"":""fabric-admin""}"
170,2027-01-02T13:59:52.22793Z,user:b0cd2b63-27c1-404c-ae36-ad424f6282de,ada,user,file.copy,instance:shop/shop-db-01,success,,"{""application"":""1f10e710-2e74-4f11-8aa0-a0953e1378e5"",""organization"":""17469fc1-944e-40bc-8bdb-91c4d33171b1"",""project"":""29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278""}","{""bytes"":15,""copy"":""32ef3206-4104-45e5-a55f-4ea7e5b15b86"",""direction"":""out"",""name"":""ada"",""path"":""/etc/shop.conf"",""runsAs"":0,""sha256"":""429fc4887f9b8b82ce44445ddbaba5e85d5feca582bfe0865c41139b78494f28""}"
169,2027-01-02T13:59:52.226108Z,user:b0cd2b63-27c1-404c-ae36-ad424f6282de,ada,user,file.request,instance:shop/shop-db-01,success,e0fda788-85b9-40e6-8f8f-40967d71a052,"{""application"":""1f10e710-2e74-4f11-8aa0-a0953e1378e5"",""organization"":""17469fc1-944e-40bc-8bdb-91c4d33171b1"",""project"":""29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278""}","{""approval"":""57d3d5b5-6ea1-46b2-a804-73ad72c5abee"",""copy"":""32ef3206-4104-45e5-a55f-4ea7e5b15b86"",""direction"":""out"",""name"":""ada"",""path"":""/etc/shop.conf"",""provider"":""mock"",""requestId"":""e0fda788-85b9-40e6-8f8f-40967d71a052"",""runsAs"":0}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 172 lines.

```text
{"id":172,"at":"2027-01-02T13:59:52.32699Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"5e6d0337-0352-4f06-b948-807107dbca6e","role":"fabric-admin"}}
{"id":171,"at":"2027-01-02T13:59:52.317071Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"81bad093-7c3f-4eb3-9ccc-71b63eea9bbd","role":"fabric-admin"}}
{"id":170,"at":"2027-01-02T13:59:52.22793Z","actor":"user:b0cd2b63-27c1-404c-ae36-ad424f6282de","actorType":"user","actorName":"ada","action":"file.copy","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"1f10e710-2e74-4f11-8aa0-a0953e1378e5","organization":"17469fc1-944e-40bc-8bdb-91c4d33171b1","project":"29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278"},"detail":{"bytes":15,"copy":"32ef3206-4104-45e5-a55f-4ea7e5b15b86","direction":"out","name":"ada","path":"/etc/shop.conf","runsAs":0,"sha256":"429fc4887f9b8b82ce44445ddbaba5e85d5feca582bfe0865c41139b78494f28"}}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

