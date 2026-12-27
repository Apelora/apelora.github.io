---
title: Administration API
section: api
slug: administration
order: 6
label: Administration
source: packages/api-client/openapi.json
summary: API tokens for scripts and automation: list, create and revoke.
---
API tokens for scripts and automation: list, create and revoke them. This page lists 3 operations.

Set variables in the [API overview](/docs/api/overview/). Download [OpenAPI](/assets/api/openapi.json).

## Operations

| Operation | What it does |
|---|---|
| [`GET /api/v1/tokens`](#get-apiv1tokens) | API tokens, active and revoked (never the tokens themselves). |
| [`POST /api/v1/tokens`](#post-apiv1tokens) | Creates an API token, shown only in this response. |
| [`DELETE /api/v1/tokens/{id}`](#delete-apiv1tokensid) | Revokes an API token; it stops working at once. |

## Details

### `GET /api/v1/tokens`

API tokens, active and revoked (never the tokens themselves). Needs `manage-tokens`.

**Operation ID:** `tokens`

**Needs:** `manage-tokens`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/tokens" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("tokens", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "d731b492-2853-4a92-abae-84b65d8cd51b",
      "name": "docs-verifier",
      "role": "fabric-admin",
      "legacy": true,
      "createdAt": "2026-12-26T23:32:36.757389Z",
      "expiresAt": "2026-12-27T23:32:36.753791Z",
      "revokedAt": null,
      "lastUsedAt": "2026-12-26T23:32:39.945118Z"
    }
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `POST /api/v1/tokens`

Creates an API token, shown only in this response. Needs `manage-tokens` and every permission the token's role carries (a token never does more than its creator). A built-in role key (`fabric-administrator`, `application-operator`, `application-designer`, `auditor`) gives the token exactly that built-in role, across the whole platform; an older name (`fabric-admin`, `operator`, `studio-designer`) gives the wider older role. The record answers the role and whether it is an older one (`legacy`). A `fabric-administrator` or `fabric-admin` token also needs another person's approval of `token.create_admin` on `token:fabric-admin`, sent as `Apelora-Approval`; an API token cannot present one, so it cannot create such tokens. Legacy API tokens are being retired in favour of service identities (`POST /api/v1/identity/service-identities`).

**Operation ID:** `create_token`

**Needs:** `manage-tokens` and every permission the token's role carries (a token never does more than its creator).

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `Apelora-Approval` | header | string (uuid) | no | — | For a fabric-administrator or fabric-admin token: the approval another person granted for token.create_admin on token:fabric-admin |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `expiresInDays` | integer or null | no | 1–365 days; 90 when omitted. |
| `name` | string | yes | Who or what uses it, e.g. "ci" or a person's name. |
| `role` | one of `fabric-administrator`, `application-operator`, `application-designer`, `auditor`, `fabric-admin`, `operator`, `studio-designer` | yes | The token's role: a built-in role key (exactly that role) or an older name (the older, wider role). |

```json
{
  "name": "monitoring",
  "role": "operator",
  "expiresInDays": 90
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/tokens" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"monitoring","role":"operator","expiresInDays":90}'
```

**With options** (`Apelora-Approval`):

```sh
# APPROVAL_ID: the id of the approval another person granted (POST /api/v1/approvals).
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/tokens" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Apelora-Approval: $APPROVAL_ID" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"backup-site-admin","role":"fabric-admin","expiresInDays":30}'
```

**TypeScript:**

```ts
const result = await client.request("create_token", { body: { name: "monitoring", role: "operator", expiresInDays: 90 } });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "token": "<token, shown once>",
  "info": {
    "id": "24afd471-4393-4506-aff5-e5691c1c85f1",
    "name": "monitoring",
    "role": "operator",
    "legacy": true,
    "createdAt": "2026-12-26T23:32:39.948674Z",
    "expiresAt": "2027-03-26T23:32:39.948578Z",
    "revokedAt": null,
    "lastUsedAt": null
  }
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `approval_unavailable`, `personal_token_refused`, `token_exceeds_caller`, `account_disabled`, `forbidden`, `mfa_required` |
| `409` | `approval_invalid`, `approval_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/tokens/{id}`

Revokes an API token; it stops working at once. Needs `manage-tokens`.

**Operation ID:** `revoke_token`

**Needs:** `manage-tokens`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Token id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/tokens/24afd471-4393-4506-aff5-e5691c1c85f1" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("revoke_token", { params: { id: "24afd471-4393-4506-aff5-e5691c1c85f1" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

