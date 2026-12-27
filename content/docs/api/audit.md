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
      "at": "2026-12-27T04:08:40.510031Z",
      "actor": "user:5bb576ff-04bc-4f33-9339-9217eeed842f",
      "actorType": "user",
      "actorName": "ada",
      "action": "file.copy",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "34bdd5a8-ccc2-4771-99aa-bc716d1bb83f",
        "organization": "4b516019-5f59-484b-ac81-98f2011710f1",
        "project": "9154aa07-c2c7-4dcf-9e4c-f4462ee3690b"
      },
      "detail": {
        "bytes": 15,
        "copy": "c5055a68-5897-407d-80fa-26f869a94495",
        "direction": "out",
        "name": "ada",
        "path": "/etc/shop.conf",
        "runsAs": 0,
        "sha256": "429fc4887f9b8b82ce44445ddbaba5e85d5feca582bfe0865c41139b78494f28"
      }
    },
    {
      "id": 169,
      "at": "2026-12-27T04:08:40.499485Z",
      "actor": "user:5bb576ff-04bc-4f33-9339-9217eeed842f",
      "actorType": "user",
      "actorName": "ada",
      "action": "file.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "34bdd5a8-ccc2-4771-99aa-bc716d1bb83f",
        "organization": "4b516019-5f59-484b-ac81-98f2011710f1",
        "project": "9154aa07-c2c7-4dcf-9e4c-f4462ee3690b"
      },
      "detail": {
        "approval": "94e69ff6-9f4f-45e6-bcb2-1a405dbb2718",
        "copy": "c5055a68-5897-407d-80fa-26f869a94495",
        "direction": "out",
        "name": "ada",
        "path": "/etc/shop.conf",
        "provider": "mock",
        "requestId": "d0e9387b-8146-49b1-a125-2ef01bd14025",
        "runsAs": 0
      }
    }
  ],
  "next": "71"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-26T04%3A08%3A40Z" \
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
171,2026-12-27T04:08:40.752985Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,a8c220bc-fb14-407d-8bc6-dce83b8f19e1,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""a8c220bc-fb14-407d-8bc6-dce83b8f19e1"",""role"":""fabric-admin""}"
170,2026-12-27T04:08:40.510031Z,user:5bb576ff-04bc-4f33-9339-9217eeed842f,ada,user,file.copy,instance:shop/shop-db-01,success,,"{""application"":""34bdd5a8-ccc2-4771-99aa-bc716d1bb83f"",""organization"":""4b516019-5f59-484b-ac81-98f2011710f1"",""project"":""9154aa07-c2c7-4dcf-9e4c-f4462ee3690b""}","{""bytes"":15,""copy"":""c5055a68-5897-407d-80fa-26f869a94495"",""direction"":""out"",""name"":""ada"",""path"":""/etc/shop.conf"",""runsAs"":0,""sha256"":""429fc4887f9b8b82ce44445ddbaba5e85d5feca582bfe0865c41139b78494f28""}"
169,2026-12-27T04:08:40.499485Z,user:5bb576ff-04bc-4f33-9339-9217eeed842f,ada,user,file.request,instance:shop/shop-db-01,success,d0e9387b-8146-49b1-a125-2ef01bd14025,"{""application"":""34bdd5a8-ccc2-4771-99aa-bc716d1bb83f"",""organization"":""4b516019-5f59-484b-ac81-98f2011710f1"",""project"":""9154aa07-c2c7-4dcf-9e4c-f4462ee3690b""}","{""approval"":""94e69ff6-9f4f-45e6-bcb2-1a405dbb2718"",""copy"":""c5055a68-5897-407d-80fa-26f869a94495"",""direction"":""out"",""name"":""ada"",""path"":""/etc/shop.conf"",""provider"":""mock"",""requestId"":""d0e9387b-8146-49b1-a125-2ef01bd14025"",""runsAs"":0}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 172 lines.

```text
{"id":172,"at":"2026-12-27T04:08:40.782769Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"a7773c90-f598-41b3-9de4-cc72c0b341fd","role":"fabric-admin"}}
{"id":171,"at":"2026-12-27T04:08:40.752985Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"a8c220bc-fb14-407d-8bc6-dce83b8f19e1","role":"fabric-admin"}}
{"id":170,"at":"2026-12-27T04:08:40.510031Z","actor":"user:5bb576ff-04bc-4f33-9339-9217eeed842f","actorType":"user","actorName":"ada","action":"file.copy","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"34bdd5a8-ccc2-4771-99aa-bc716d1bb83f","organization":"4b516019-5f59-484b-ac81-98f2011710f1","project":"9154aa07-c2c7-4dcf-9e4c-f4462ee3690b"},"detail":{"bytes":15,"copy":"c5055a68-5897-407d-80fa-26f869a94495","direction":"out","name":"ada","path":"/etc/shop.conf","runsAs":0,"sha256":"429fc4887f9b8b82ce44445ddbaba5e85d5feca582bfe0865c41139b78494f28"}}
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

