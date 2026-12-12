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
      "at": "2026-12-12T00:54:14.82101Z",
      "actor": "user:8868e6ac-2652-41f6-9552-52c4593d0260",
      "actorType": "user",
      "actorName": "ada",
      "action": "session.request",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": {
        "application": "8fc27d84-072e-4256-aff4-d45cfd4f99b5",
        "organization": "d872ec69-4cf1-4ffd-b814-08d9ed447087",
        "project": "a4bde03e-f7e9-44e2-967f-e7836be90497"
      },
      "detail": {
        "approval": "961d195e-912e-40b9-85d5-bb60956b5757",
        "kind": "terminal",
        "name": "ada",
        "requestId": "e03da301-5f56-4a03-bd4e-a45c2565406f",
        "session": "7a7127c5-b614-43e1-a058-654b7b645c97"
      }
    },
    {
      "id": 134,
      "at": "2026-12-12T00:54:14.798423Z",
      "actor": "user:579fd98b-268b-4431-8213-250b954dc045",
      "actorType": "user",
      "actorName": "grace",
      "action": "approval.grant",
      "target": "instance:shop/shop-db-01",
      "outcome": "success",
      "scope": null,
      "detail": {
        "action": "instance.console",
        "emergencyAccess": true,
        "id": "961d195e-912e-40b9-85d5-bb60956b5757",
        "name": "grace",
        "requestId": "ce90c44a-9a65-450a-8fc8-bea9aa4eb41e",
        "requester": "user:8868e6ac-2652-41f6-9552-52c4593d0260"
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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/audit/export?format=csv&action=token.&from=2026-12-11T00%3A54%3A14Z" \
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
136,2026-12-12T00:54:14.889004Z,token:docs-verifier,docs-verifier,token,audit.exported,audit,success,da3de0db-83fc-41af-835a-8af8e7866cb9,,"{""filters"":{},""format"":""csv"",""name"":""docs-verifier"",""requestId"":""da3de0db-83fc-41af-835a-8af8e7866cb9"",""role"":""fabric-admin""}"
135,2026-12-12T00:54:14.82101Z,user:8868e6ac-2652-41f6-9552-52c4593d0260,ada,user,session.request,instance:shop/shop-db-01,success,e03da301-5f56-4a03-bd4e-a45c2565406f,"{""application"":""8fc27d84-072e-4256-aff4-d45cfd4f99b5"",""organization"":""d872ec69-4cf1-4ffd-b814-08d9ed447087"",""project"":""a4bde03e-f7e9-44e2-967f-e7836be90497""}","{""approval"":""961d195e-912e-40b9-85d5-bb60956b5757"",""kind"":""terminal"",""name"":""ada"",""requestId"":""e03da301-5f56-4a03-bd4e-a45c2565406f"",""session"":""7a7127c5-b614-43e1-a058-654b7b645c97""}"
134,2026-12-12T00:54:14.798423Z,user:579fd98b-268b-4431-8213-250b954dc045,grace,user,approval.grant,instance:shop/shop-db-01,success,ce90c44a-9a65-450a-8fc8-bea9aa4eb41e,,"{""action"":""instance.console"",""emergencyAccess"":true,""id"":""961d195e-912e-40b9-85d5-bb60956b5757"",""name"":""grace"",""requestId"":""ce90c44a-9a65-450a-8fc8-bea9aa4eb41e"",""requester"":""user:8868e6ac-2652-41f6-9552-52c4593d0260""}"
```

Content-Type: `application/x-ndjson`.

**Example response** from a test installation; your IDs, names and times differ. The first 3 of 137 lines.

```text
{"id":137,"at":"2026-12-12T00:54:14.902541Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"jsonl","name":"docs-verifier","requestId":"07f3f4cf-162b-40fb-9c0d-153d32144f00","role":"fabric-admin"}}
{"id":136,"at":"2026-12-12T00:54:14.889004Z","actor":"token:docs-verifier","actorType":"token","actorName":"docs-verifier","action":"audit.exported","target":"audit","outcome":"success","scope":null,"detail":{"filters":{},"format":"csv","name":"docs-verifier","requestId":"da3de0db-83fc-41af-835a-8af8e7866cb9","role":"fabric-admin"}}
{"id":135,"at":"2026-12-12T00:54:14.82101Z","actor":"user:8868e6ac-2652-41f6-9552-52c4593d0260","actorType":"user","actorName":"ada","action":"session.request","target":"instance:shop/shop-db-01","outcome":"success","scope":{"application":"8fc27d84-072e-4256-aff4-d45cfd4f99b5","organization":"d872ec69-4cf1-4ffd-b814-08d9ed447087","project":"a4bde03e-f7e9-44e2-967f-e7836be90497"},"detail":{"approval":"961d195e-912e-40b9-85d5-bb60956b5757","kind":"terminal","name":"ada","requestId":"e03da301-5f56-4a03-bd4e-a45c2565406f","session":"7a7127c5-b614-43e1-a058-654b7b645c97"}}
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

