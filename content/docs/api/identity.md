---
title: Identity and access API
section: api
slug: identity
order: 8
label: Identity and access
source: packages/api-client/openapi.json
summary: People, groups, roles, scopes, approvals, tokens and sign-in.
---
Identity and access: organisations, projects, people, groups, roles and assignments, approvals, service identities, tokens and sign-in methods. This page lists 76 operations.

Set variables in the [API overview](/docs/api/overview/). Download [OpenAPI](/assets/api/openapi.json).

## Operations

| Operation | What it does |
|---|---|
| [`GET /api/v1/approvals`](#get-apiv1approvals) | Requests and approvals: your own, plus every open one if you may approve. |
| [`POST /api/v1/approvals`](#post-apiv1approvals) | Asks for approval of one risky action on one target. |
| [`POST /api/v1/approvals/{id}/approve`](#post-apiv1approvalsidapprove) | Approves a request made by someone else. |
| [`POST /api/v1/approvals/{id}/cancel`](#post-apiv1approvalsidcancel) | Withdraws your own pending request. |
| [`POST /api/v1/approvals/{id}/reject`](#post-apiv1approvalsidreject) | Rejects a request. |
| [`GET /api/v1/identity/access-review`](#get-apiv1identityaccess-review) | Who holds which role now, for an access review: people, service identities, API tokens, and groups whose members an identity provider or directory decides. |
| [`GET /api/v1/identity/access-review/export`](#get-apiv1identityaccess-reviewexport) | The access review as a CSV file for a spreadsheet, with a header row. |
| [`GET /api/v1/identity/assignments`](#get-apiv1identityassignments) | Role assignments in the caller's scopes. |
| [`POST /api/v1/identity/assignments`](#post-apiv1identityassignments) | Grants a role to a person, group or automation identity at a scope. |
| [`DELETE /api/v1/identity/assignments/{assignment}`](#delete-apiv1identityassignmentsassignment) | Revokes an assignment; the person loses it on their next request. |
| [`POST /api/v1/identity/assignments/preview`](#post-apiv1identityassignmentspreview) | Shows what an assignment would give before it is saved: what the person can already do at the scope, what they could do afterwards, which permissions would be inert, and whether you may save it. |
| [`GET /api/v1/identity/audit`](#get-apiv1identityaudit) | Audit history the caller may read: the same filters and paging as `GET /api/v1/audit`. |
| [`POST /api/v1/identity/emergency-access`](#post-apiv1identityemergency-access) | Grants a person a platform role for a short time, with a recorded reason (break-glass). |
| [`POST /api/v1/identity/environments/{id}/incus-project`](#post-apiv1identityenvironmentsidincus-project) | Creates or adopts the environment's Incus project now (idempotent): the restricted project with its default profile, granted to the deploy identity, then the quotas mirrored. |
| [`GET /api/v1/identity/groups`](#get-apiv1identitygroups) | Groups the caller may see. |
| [`POST /api/v1/identity/groups`](#post-apiv1identitygroups) | Creates a group: an organization's (needs `group.manage` there) or a platform group (platform `group.manage`). |
| [`PUT /api/v1/identity/groups/{group}/external`](#put-apiv1identitygroupsgroupexternal) | Maps a platform group onto a group of an identity provider or directory, or sets the source of a mapping made before sources were recorded (`needsSource`). |
| [`GET /api/v1/identity/groups/{group}/members`](#get-apiv1identitygroupsgroupmembers) | Members of a group. |
| [`PUT /api/v1/identity/groups/{group}/members/{user}`](#put-apiv1identitygroupsgroupmembersuser) | Adds a person to a group. |
| [`DELETE /api/v1/identity/groups/{group}/members/{user}`](#delete-apiv1identitygroupsgroupmembersuser) | Removes a person from a group; their access through it ends on their next request. |
| [`POST /api/v1/identity/local-accounts`](#post-apiv1identitylocal-accounts) | Creates a local account and returns its one-time setup link, valid for 24 hours. |
| [`POST /api/v1/identity/local-accounts/{id}/reset`](#post-apiv1identitylocal-accountsidreset) | Takes a local account's password and second factor away, revokes every session of theirs and returns a new one-time setup link (24 hours). |
| [`GET /api/v1/identity/organizations`](#get-apiv1identityorganizations) | Organizations the caller may see. |
| [`POST /api/v1/identity/organizations`](#post-apiv1identityorganizations) | Creates an organization. |
| [`POST /api/v1/identity/organizations/{org}/projects`](#post-apiv1identityorganizationsorgprojects) | Creates a project in an organization. |
| [`GET /api/v1/identity/organizations/{org}/registry-accounts`](#get-apiv1identityorganizationsorgregistry-accounts) | The organisation's accounts at container registries: the registry, the user name, and who set each. |
| [`PUT /api/v1/identity/organizations/{org}/registry-accounts`](#put-apiv1identityorganizationsorgregistry-accounts) | Sets the organisation's account at a registry, or replaces it. |
| [`DELETE /api/v1/identity/organizations/{org}/registry-accounts/{account}`](#delete-apiv1identityorganizationsorgregistry-accountsaccount) | Removes an account from Apelora. |
| [`GET /api/v1/identity/permissions`](#get-apiv1identitypermissions) | Every permission, its class and the narrowest scope at which a grant takes effect. |
| [`GET /api/v1/identity/personal-tokens`](#get-apiv1identitypersonal-tokens) | Everyone's personal tokens (or one person's), live ones and those that ended in the last 30 days. |
| [`DELETE /api/v1/identity/personal-tokens/{id}`](#delete-apiv1identitypersonal-tokensid) | Revokes anyone's live personal token. |
| [`GET /api/v1/identity/policies`](#get-apiv1identitypolicies) | Access policies (MFA and approval rules). |
| [`PUT /api/v1/identity/policies`](#put-apiv1identitypolicies) | Creates or updates a policy by name. |
| [`DELETE /api/v1/identity/policies/{id}`](#delete-apiv1identitypoliciesid) | Deletes a policy. |
| [`GET /api/v1/identity/projects`](#get-apiv1identityprojects) | Projects the caller may see, optionally of one organization. |
| [`GET /api/v1/identity/projects/{projectId}/environments`](#get-apiv1identityprojectsprojectidenvironments) | Environments of a project. |
| [`POST /api/v1/identity/projects/{projectId}/environments`](#post-apiv1identityprojectsprojectidenvironments) | Creates an environment. |
| [`GET /api/v1/identity/quotas/{scope}/{id}`](#get-apiv1identityquotasscopeid) | A scope's quota and use. |
| [`PUT /api/v1/identity/quotas/{scope}/{id}`](#put-apiv1identityquotasscopeid) | Sets a scope's quota (all limits empty removes it), then mirrors the tightest applicable quota onto every environment beneath it. |
| [`GET /api/v1/identity/roles`](#get-apiv1identityroles) | The predefined and custom roles with their permissions. |
| [`POST /api/v1/identity/roles`](#post-apiv1identityroles) | Defines a custom role from explicit permissions. |
| [`DELETE /api/v1/identity/roles/{role}`](#delete-apiv1identityrolesrole) | Deletes a custom role that no assignment uses. |
| [`GET /api/v1/identity/service-identities`](#get-apiv1identityservice-identities) | Registered service identities (the credentials Apelora uses for Incus and MAAS, and automation identities that call this API). |
| [`POST /api/v1/identity/service-identities`](#post-apiv1identityservice-identities) | Registers a service identity. |
| [`POST /api/v1/identity/service-identities/{id}/disable`](#post-apiv1identityservice-identitiesiddisable) | Disables a service identity at once. |
| [`POST /api/v1/identity/service-identities/{id}/enable`](#post-apiv1identityservice-identitiesidenable) | Re-enables a service identity. |
| [`GET /api/v1/identity/sign-in`](#get-apiv1identitysign-in) | Sign-in settings: identity providers (saved and from the environment), whether API tokens are accepted, and local accounts. |
| [`PUT /api/v1/identity/sign-in/api-tokens`](#put-apiv1identitysign-inapi-tokens) | Turns API tokens on or off. |
| [`POST /api/v1/identity/sign-in/check`](#post-apiv1identitysign-incheck) | Reads a provider's discovery document and key set, without saving anything: what an administrator checks before saving. |
| [`GET /api/v1/identity/sign-in/directories`](#get-apiv1identitysign-indirectories) | The directories people sign in with, each checked with a TLS connection now. |
| [`POST /api/v1/identity/sign-in/directories`](#post-apiv1identitysign-indirectories) | Adds a directory; it is offered on the sign-in page at once when enabled. |
| [`PUT /api/v1/identity/sign-in/directories/{id}`](#put-apiv1identitysign-indirectoriesid) | Changes a directory. |
| [`DELETE /api/v1/identity/sign-in/directories/{id}`](#delete-apiv1identitysign-indirectoriesid) | Removes a directory: its people are signed out and can no longer sign in with it; their accounts and roles in Apelora stay. |
| [`POST /api/v1/identity/sign-in/directories/check`](#post-apiv1identitysign-indirectoriescheck) | Connects with TLS, binds as a test person and reads their entry and groups, without saving anything. |
| [`PUT /api/v1/identity/sign-in/local-accounts`](#put-apiv1identitysign-inlocal-accounts) | Turns sign-in with local accounts on or off. |
| [`POST /api/v1/identity/sign-in/providers`](#post-apiv1identitysign-inproviders) | Adds an identity provider; it is checked and applied at once. |
| [`PUT /api/v1/identity/sign-in/providers/{id}`](#put-apiv1identitysign-inprovidersid) | Changes a provider saved in the Console. |
| [`DELETE /api/v1/identity/sign-in/providers/{id}`](#delete-apiv1identitysign-inprovidersid) | Removes a provider saved in the Console: people stop being able to sign in with it. |
| [`GET /api/v1/identity/sign-ins`](#get-apiv1identitysign-ins) | Everyone's Apelora sessions open now (or one person's). |
| [`DELETE /api/v1/identity/sign-ins/{id}`](#delete-apiv1identitysign-insid) | Ends anyone's session. |
| [`GET /api/v1/identity/tenancy`](#get-apiv1identitytenancy) | Organisations, projects and environments the caller can see, with quotas, use and each environment's Incus project as Incus reports it. |
| [`GET /api/v1/identity/users`](#get-apiv1identityusers) | People who have signed in, as far as the caller may see them: everyone for a platform administrator, otherwise those with a role in the caller's scopes. |
| [`POST /api/v1/identity/users/{user}/disable`](#post-apiv1identityusersuserdisable) | Disables a person: their tokens and Apelora sessions stop working at once. |
| [`POST /api/v1/identity/users/{user}/enable`](#post-apiv1identityusersuserenable) | Re-enables a person. |
| [`GET /api/v1/identity/users/lookup`](#get-apiv1identityuserslookup) | Finds one person by exact user name or e-mail so a role can be given to them. |
| [`PUT /api/v1/me/password`](#put-apiv1mepassword) | Changes the caller's own password (local accounts only). |
| [`GET /api/v1/me/second-factor`](#get-apiv1mesecond-factor) | Whether the caller's local account has a second factor. |
| [`POST /api/v1/me/second-factor`](#post-apiv1mesecond-factor) | Starts setting up a second factor for the caller's local account: returns the secret for the authenticator app. |
| [`POST /api/v1/me/second-factor/confirm`](#post-apiv1mesecond-factorconfirm) | Finishes setting up the second factor with a code from the app. |
| [`POST /api/v1/me/second-factor/remove`](#post-apiv1mesecond-factorremove) | Removes the caller's second factor, with the password and a code from the app or a recovery code. |
| [`GET /api/v1/me/sign-ins`](#get-apiv1mesign-ins) | Your Apelora sessions open now (password and directory sign-ins), most recently used first. |
| [`DELETE /api/v1/me/sign-ins/{id}`](#delete-apiv1mesign-insid) | Ends one of your sessions (signs that browser out). |
| [`GET /api/v1/me/tokens`](#get-apiv1metokens) | Your personal tokens (live ones, and those that ended in the last 30 days), newest first. |
| [`POST /api/v1/me/tokens`](#post-apiv1metokens) | Creates a personal token, shown only in this response. |
| [`DELETE /api/v1/me/tokens/{id}`](#delete-apiv1metokensid) | Revokes one of your live tokens; it stops working at once. |
| [`POST /api/v1/me/tokens/{id}/rotate`](#post-apiv1metokensidrotate) | Rotates one of your live tokens: a successor with the same name (shown only in this response), and the old token keeps working for the overlap (0–1440 minutes, 60 by default), then expires. |

## Details

### `GET /api/v1/approvals`

Requests and approvals: your own, plus every open one if you may approve. Needs `approval.request` or `approval.grant`.

**Operation ID:** `approvals`

**Needs:** `approval.request` or `approval.grant`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/approvals" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("approvals", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "36a232c4-f2e0-4aaf-92cb-ccb031db16b0",
      "action": "hardware.delete",
      "target": "machine:rack1-07",
      "requester": "token:docs-verifier",
      "approver": null,
      "state": "pending",
      "reason": "Retire the old storage server",
      "createdAt": "2027-01-02T13:59:34.983969Z",
      "expiresAt": "2027-01-03T13:59:34Z"
    }
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `POST /api/v1/approvals`

Asks for approval of one risky action on one target. You must be allowed to do the action yourself; someone else with `approval.grant` then decides. Needs `approval.request`.

**Operation ID:** `request_approval`

**Needs:** `approval.request`.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `action` | string | yes | The permission to be exercised, e.g. `hardware.delete`. |
| `reason` | string | no | Why you need it; shown to the people who may approve. |
| `target` | string | yes | What it will be done to, e.g. `machine:rack1-07`. |

```json
{
  "action": "hardware.delete",
  "target": "machine:rack1-07",
  "reason": "Retire the old storage server"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/approvals" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"action":"hardware.delete","target":"machine:rack1-07","reason":"Retire the old storage server"}'
```

**TypeScript:**

```ts
const result = await client.request("request_approval", { body: { action: "hardware.delete", target: "machine:rack1-07", reason: "Retire the old storage server" } });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "36a232c4-f2e0-4aaf-92cb-ccb031db16b0",
  "action": "hardware.delete",
  "target": "machine:rack1-07",
  "requester": "token:docs-verifier",
  "approver": null,
  "state": "pending",
  "reason": "Retire the old storage server",
  "createdAt": "2027-01-02T13:59:34.983969Z",
  "expiresAt": "2027-01-03T13:59:34Z"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `409` | `too_many_open_requests` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/approvals/{id}/approve`

Approves a request made by someone else. Needs `approval.grant`, held by a signed-in person: API tokens are refused (`approval_needs_a_person`). The approval is good for 30 minutes, once.

**Operation ID:** `approve_approval`

**Needs:** `approval.grant`, held by a signed-in person: API tokens are refused (`approval_needs_a_person`).

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Approval id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/approvals/7d68e10b-1bf6-4847-baf6-7f6985138ecf/approve" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("approve_approval", { params: { id: "7d68e10b-1bf6-4847-baf6-7f6985138ecf" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "7d68e10b-1bf6-4847-baf6-7f6985138ecf",
  "action": "token.create_admin",
  "target": "token:fabric-admin",
  "requester": "user:015a3d87-37da-4f3b-a34a-ad94b1cb60dc",
  "approver": "user:b0cd2b63-27c1-404c-ae36-ad424f6282de",
  "state": "approved",
  "reason": "A second administrator token for the backup site",
  "createdAt": "2027-01-02T13:59:35.007346Z",
  "expiresAt": "2027-01-02T14:29:35Z"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `approval_needs_a_person`, `personal_token_refused`, `self_approval`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `approval_invalid` |
| `410` | `approval_expired` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/approvals/{id}/cancel`

Withdraws your own pending request. Needs `approval.request`.

**Operation ID:** `cancel_approval`

**Needs:** `approval.request`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Approval id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/approvals/eb17cb1a-5708-49bb-a64c-9c7b12623262/cancel" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("cancel_approval", { params: { id: "eb17cb1a-5708-49bb-a64c-9c7b12623262" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "eb17cb1a-5708-49bb-a64c-9c7b12623262",
  "action": "hardware.delete",
  "target": "machine:rack1-08",
  "requester": "token:docs-verifier",
  "approver": null,
  "state": "cancelled",
  "reason": "Retire the spare server",
  "createdAt": "2027-01-02T13:59:34.997923Z",
  "expiresAt": "2027-01-03T13:59:34Z"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden` |
| `404` | `not_found` |
| `409` | `approval_invalid` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/approvals/{id}/reject`

Rejects a request. Needs `approval.grant`, held by a signed-in person (API tokens are refused).

**Operation ID:** `reject_approval`

**Needs:** `approval.grant`, held by a signed-in person (API tokens are refused).

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Approval id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/approvals/36a232c4-f2e0-4aaf-92cb-ccb031db16b0/reject" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("reject_approval", { params: { id: "36a232c4-f2e0-4aaf-92cb-ccb031db16b0" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "36a232c4-f2e0-4aaf-92cb-ccb031db16b0",
  "action": "hardware.delete",
  "target": "machine:rack1-07",
  "requester": "token:docs-verifier",
  "approver": "user:b0cd2b63-27c1-404c-ae36-ad424f6282de",
  "state": "rejected",
  "reason": "Retire the old storage server",
  "createdAt": "2027-01-02T13:59:34.983969Z",
  "expiresAt": "2027-01-03T13:59:34Z"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `approval_needs_a_person`, `personal_token_refused`, `self_approval`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `approval_invalid` |
| `410` | `approval_expired` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/access-review`

Who holds which role now, for an access review: people, service identities, API tokens, and groups whose members an identity provider or directory decides. Roles that were revoked or have expired are in the audit trail instead. Needs `audit.read` and `user.view` at platform level; audited as `access_review.exported`.

**Operation ID:** `access_review`

**Needs:** `audit.read` and `user.view` at platform level; audited as `access_review.exported`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/access-review" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("access_review", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "generatedAt": "2027-01-02T13:59:34.894632Z",
  "items": [
    {
      "holderType": "user",
      "holderId": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
      "holder": "ada",
      "email": "ada@example.org",
      "source": "local",
      "enabled": true,
      "role": "Platform Super Admin",
      "roleType": "builtin",
      "scopeType": "platform",
      "assignmentId": "2bac7e86-9e0f-4b96-896a-38f5e9a7b2dd",
      "conditions": {
        "requireMfa": false
      },
      "emergency": false,
      "since": "2027-01-02T13:59:33.81439Z",
      "grantedBy": "token:docs-verifier",
      "grantedByRef": "token:docs-verifier",
      "reason": "Platform administrators of this installation",
      "lastSeenAt": "2027-01-02T13:59:34.262708Z",
      "secondFactor": false
    },
    {
      "holderType": "user",
      "holderId": "015a3d87-37da-4f3b-a34a-ad94b1cb60dc",
      "holder": "grace",
      "email": "grace@example.org",
      "source": "local",
      "enabled": true,
      "role": "Platform Super Admin",
      "roleType": "builtin",
      "scopeType": "platform",
      "assignmentId": "44698381-c9f5-4c27-a4a7-b2f77884788a",
      "conditions": {
        "requireMfa": false
      },
      "emergency": false,
      "since": "2027-01-02T13:59:33.824685Z",
      "grantedBy": "token:docs-verifier",
      "grantedByRef": "token:docs-verifier",
      "reason": "Platform administrators of this installation",
      "lastSeenAt": "2027-01-02T13:59:33.386383Z",
      "secondFactor": false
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
| `503` | `store_unavailable` |

### `GET /api/v1/identity/access-review/export`

The access review as a CSV file for a spreadsheet, with a header row. The same entries and the same permissions as `GET /api/v1/identity/access-review`; audited the same way.

**Operation ID:** `access_review_export`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/access-review/export" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/csv"
```

**TypeScript:**

```ts
const result = await client.request("access_review_export", {});
```

**Response `200`** — The report as CSV with a header row.

Content-Type: `text/csv`.

**Example response** from a test installation; your IDs, names and times differ. The first 4 of 5 lines.

```text
holderType,holder,email,source,enabled,role,roleType,customPermissions,scopeType,scope,viaGroup,conditions,emergency,since,grantedBy,reason,expiresAt,lastSeenAt,secondFactor,holderId,scopeId,viaGroupId,assignmentId,grantedByRef
user,ada,ada@example.org,local,yes,Platform Super Admin,builtin,,platform,,,,no,2027-01-02T13:59:33.81439Z,token:docs-verifier,Platform administrators of this installation,,2027-01-02T13:59:34.262708Z,no,b0cd2b63-27c1-404c-ae36-ad424f6282de,,,2bac7e86-9e0f-4b96-896a-38f5e9a7b2dd,token:docs-verifier
user,grace,grace@example.org,local,yes,Platform Super Admin,builtin,,platform,,,,no,2027-01-02T13:59:33.824685Z,token:docs-verifier,Platform administrators of this installation,,2027-01-02T13:59:33.386383Z,no,015a3d87-37da-4f3b-a34a-ad94b1cb60dc,,,44698381-c9f5-4c27-a4a7-b2f77884788a,token:docs-verifier
user,grace,grace@example.org,local,yes,Fabric Administrator,builtin,,platform,,,,yes,2027-01-02T13:59:34.885173Z,ada,Restore access during the identity provider outage,2027-01-02T14:29:34.885077Z,2027-01-02T13:59:33.386383Z,no,015a3d87-37da-4f3b-a34a-ad94b1cb60dc,,,4c2a92d4-051c-41f0-8fa9-6c3ce6a3f765,user:b0cd2b63-27c1-404c-ae36-ad424f6282de
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `store_unavailable` |

### `GET /api/v1/identity/assignments`

Role assignments in the caller's scopes. Needs `user.view`.

**Operation ID:** `assignments`

**Needs:** `user.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `principalType` | query | string | no | — | Only the assignments of one principal: `user`, `group` or `service`. Give it with `principalId`, or leave both out. |
| `principalId` | query | string (uuid) | no | — | The id of that principal. Give it with `principalType`, or leave both out. |
| `includeRevoked` | query | boolean | no | `false` | Also list revoked assignments. Default false. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/assignments" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**With options** (`principalType`, `principalId`, `includeRevoked`):

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/assignments?principalType=group&principalId=5a39044a-6d94-4050-8383-a26fd28293c9&includeRevoked=true" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("assignments", { query: { principalType: "group", principalId: "5a39044a-6d94-4050-8383-a26fd28293c9", includeRevoked: true } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "items": [
    {
      "id": "413d823b-70e9-4c4a-a287-4822f7afa401",
      "principal": {
        "type": "group",
        "id": "5a39044a-6d94-4050-8383-a26fd28293c9"
      },
      "role": {
        "type": "custom",
        "id": "665bda83-7bb7-41a4-b7f1-184896d5a843"
      },
      "roleName": "Release manager",
      "scope": {
        "type": "project",
        "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278"
      },
      "conditions": {
        "requireMfa": false,
        "environments": [
          "production"
        ]
      },
      "kind": "standard",
      "expiresAt": null,
      "reason": "The shop team releases to production",
      "createdBy": "token:docs-verifier",
      "createdAt": "2027-01-02T13:59:34.853679Z",
      "revokedAt": null
    },
    {
      "id": "44698381-c9f5-4c27-a4a7-b2f77884788a",
      "principal": {
        "type": "user",
        "id": "015a3d87-37da-4f3b-a34a-ad94b1cb60dc"
      },
      "role": {
        "type": "builtin",
        "key": "platform-super-admin"
      },
      "roleName": "Platform Super Admin",
      "scope": {
        "type": "platform"
      },
      "conditions": {
        "requireMfa": false
      },
      "kind": "standard",
      "expiresAt": null,
      "reason": "Platform administrators of this installation",
      "createdBy": "token:docs-verifier",
      "createdAt": "2027-01-02T13:59:33.824685Z",
      "revokedAt": null
    }
  ]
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

### `POST /api/v1/identity/assignments`

Grants a role to a person, group or automation identity at a scope. Needs `role.assign` there and every permission the role holds (no escalation); audited.

**Operation ID:** `create_assignment`

**Needs:** `role.assign` there and every permission the role holds (no escalation); audited.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `conditions` | object | no | Extra conditions for the grant to count; none by default. |
| `conditions.environments` | list, each one of `production`, `staging`, `development`, `other` or null | no | The grant counts only for resources in environments of these kinds. |
| `conditions.requireMfa` | boolean | no | The grant counts only when the caller signed in with multi-factor authentication. |
| `expiresAt` | string (date-time) or null | no | RFC 3339. Assignments may expire; emergency grants must. |
| `principal` | object | yes | Who receives it: `{"type": "user", "id": …}`, `group` or `service`. |
| `principal.id` | string (uuid) | yes | The person's id. |
| `principal.type` | one of `user`, `group`, `service` | yes | — |
| `reason` | string or null | no | Why it is granted; recorded in the audit trail. |
| `role` | object | yes | The role: `{"type": "builtin", "key": …}` or `{"type": "custom", "id": …}`. |
| `role.key` | string | when `type` is `builtin` | The role's key, for example `application-operator`. |
| `role.type` | one of `builtin`, `custom` | yes | — |
| `role.id` | string (uuid) | when `type` is `custom` | The custom role's id. |
| `scope` | object | yes | Where it applies: `{"type": "platform"}`, or `organization`, `project` or `application` with an `id`, or `pool` with a `name`. |
| `scope.type` | one of `platform`, `organization`, `project`, `application`, `pool` | yes | — |
| `scope.id` | string (uuid) | when `type` is `organization`, `project`, `application` | The organization's id. |
| `scope.name` | string | when `type` is `pool` | The pool's name. |

```json
{
  "principal": {
    "type": "group",
    "id": "5a39044a-6d94-4050-8383-a26fd28293c9"
  },
  "role": {
    "type": "custom",
    "id": "665bda83-7bb7-41a4-b7f1-184896d5a843"
  },
  "scope": {
    "type": "project",
    "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278"
  },
  "conditions": {
    "environments": [
      "production"
    ],
    "requireMfa": false
  },
  "reason": "The shop team releases to production"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/assignments" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"principal":{"type":"group","id":"5a39044a-6d94-4050-8383-a26fd28293c9"},"role":{"type":"custom","id":"665bda83-7bb7-41a4-b7f1-184896d5a843"},"scope":{"type":"project","id":"29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278"},"conditions":{"environments":["production"],"requireMfa":false},"reason":"The shop team releases to production"}'
```

**TypeScript:**

```ts
const result = await client.request("create_assignment", { body /* the request body above */ });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "413d823b-70e9-4c4a-a287-4822f7afa401",
  "principal": {
    "type": "group",
    "id": "5a39044a-6d94-4050-8383-a26fd28293c9"
  },
  "role": {
    "type": "custom",
    "id": "665bda83-7bb7-41a4-b7f1-184896d5a843"
  },
  "roleName": "Release manager",
  "scope": {
    "type": "project",
    "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278"
  },
  "conditions": {
    "requireMfa": false,
    "environments": [
      "production"
    ]
  },
  "kind": "standard",
  "expiresAt": null,
  "reason": "The shop team releases to production",
  "createdBy": "token:docs-verifier",
  "createdAt": "2027-01-02T13:59:34.853679Z",
  "revokedAt": null
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `assignment_refused`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `already_exists`, `conflict`, `user_disabled` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/identity/assignments/{assignment}`

Revokes an assignment; the person loses it on their next request. Needs `role.assign` in its scope and every permission the role confers there (you can only take away what you could grant). Refused when it would leave no enabled platform super admin.

**Operation ID:** `revoke_assignment`

**Needs:** `role.assign` in its scope and every permission the role confers there (you can only take away what you could grant).

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `assignment` | path | string (uuid) | yes | — | Assignment id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/identity/assignments/413d823b-70e9-4c4a-a287-4822f7afa401" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("revoke_assignment", { params: { assignment: "413d823b-70e9-4c4a-a287-4822f7afa401" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `revocation_refused`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `last_super_admin` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/assignments/preview`

Shows what an assignment would give before it is saved: what the person can already do at the scope, what they could do afterwards, which permissions would be inert, and whether you may save it. Changes nothing. Needs `role.assign`.

**Operation ID:** `preview_assignment`

**Needs:** `role.assign`.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `conditions` | object | no | Extra conditions for the grant to count; none by default. |
| `conditions.environments` | list, each one of `production`, `staging`, `development`, `other` or null | no | The grant counts only for resources in environments of these kinds. |
| `conditions.requireMfa` | boolean | no | The grant counts only when the caller signed in with multi-factor authentication. |
| `expiresAt` | string (date-time) or null | no | RFC 3339. Assignments may expire; emergency grants must. |
| `principal` | object | yes | Who receives it: `{"type": "user", "id": …}`, `group` or `service`. |
| `principal.id` | string (uuid) | yes | The person's id. |
| `principal.type` | one of `user`, `group`, `service` | yes | — |
| `reason` | string or null | no | Why it is granted; recorded in the audit trail. |
| `role` | object | yes | The role: `{"type": "builtin", "key": …}` or `{"type": "custom", "id": …}`. |
| `role.key` | string | when `type` is `builtin` | The role's key, for example `application-operator`. |
| `role.type` | one of `builtin`, `custom` | yes | — |
| `role.id` | string (uuid) | when `type` is `custom` | The custom role's id. |
| `scope` | object | yes | Where it applies: `{"type": "platform"}`, or `organization`, `project` or `application` with an `id`, or `pool` with a `name`. |
| `scope.type` | one of `platform`, `organization`, `project`, `application`, `pool` | yes | — |
| `scope.id` | string (uuid) | when `type` is `organization`, `project`, `application` | The organization's id. |
| `scope.name` | string | when `type` is `pool` | The pool's name. |

```json
{
  "principal": {
    "type": "group",
    "id": "5a39044a-6d94-4050-8383-a26fd28293c9"
  },
  "role": {
    "type": "custom",
    "id": "665bda83-7bb7-41a4-b7f1-184896d5a843"
  },
  "scope": {
    "type": "project",
    "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278"
  },
  "conditions": {
    "environments": [
      "production"
    ],
    "requireMfa": false
  },
  "reason": "The shop team releases to production"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/assignments/preview" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"principal":{"type":"group","id":"5a39044a-6d94-4050-8383-a26fd28293c9"},"role":{"type":"custom","id":"665bda83-7bb7-41a4-b7f1-184896d5a843"},"scope":{"type":"project","id":"29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278"},"conditions":{"environments":["production"],"requireMfa":false},"reason":"The shop team releases to production"}'
```

**TypeScript:**

```ts
const result = await client.request("preview_assignment", { body /* the request body above */ });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "allowed": true,
  "error": null,
  "before": [],
  "after": [],
  "added": [],
  "inert": [],
  "warnings": []
}
```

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

### `GET /api/v1/identity/audit`

Audit history the caller may read: the same filters and paging as `GET /api/v1/audit`. Needs `audit.read`.

**Operation ID:** `identity_audit`

**Needs:** `audit.read`.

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
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/audit" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**With options** (`action`, `limit`):

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/audit?action=role.&limit=5" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**Next page:** repeat the request with `after` set to the response's `next`. The last page has no `next`.

**TypeScript:**

```ts
const result = await client.request("identity_audit", { query: { action: "role.", limit: 5 } });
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

### `POST /api/v1/identity/emergency-access`

Grants a person a platform role for a short time, with a recorded reason (break-glass). You cannot grant it to yourself; every request made with it is audited. Needs `platform.emergency_access`.

**Operation ID:** `grant_emergency_access`

**Needs:** `platform.emergency_access`.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `minutes` | integer | yes | 5–240 minutes. |
| `reason` | string | yes | Why; at least 10 characters. Recorded in the audit trail. |
| `role` | string | yes | A predefined role key, e.g. `fabric-administrator`. |
| `userId` | string (uuid) | yes | The person who receives it. |

```json
{
  "userId": "015a3d87-37da-4f3b-a34a-ad94b1cb60dc",
  "role": "fabric-administrator",
  "minutes": 30,
  "reason": "Restore access during the identity provider outage"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/emergency-access" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"userId":"015a3d87-37da-4f3b-a34a-ad94b1cb60dc","role":"fabric-administrator","minutes":30,"reason":"Restore access during the identity provider outage"}'
```

**TypeScript:**

```ts
const result = await client.request("grant_emergency_access", { body /* the request body above */ });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "4c2a92d4-051c-41f0-8fa9-6c3ce6a3f765",
  "principal": {
    "type": "user",
    "id": "015a3d87-37da-4f3b-a34a-ad94b1cb60dc"
  },
  "role": {
    "type": "builtin",
    "key": "fabric-administrator"
  },
  "roleName": "Fabric Administrator",
  "scope": {
    "type": "platform"
  },
  "conditions": {
    "requireMfa": false
  },
  "kind": "emergency",
  "expiresAt": "2027-01-02T14:29:34.885077Z",
  "reason": "Restore access during the identity provider outage",
  "createdBy": "user:b0cd2b63-27c1-404c-ae36-ad424f6282de",
  "createdAt": "2027-01-02T13:59:34.885173Z",
  "revokedAt": null
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `assignment_refused`, `personal_token_refused`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `already_exists`, `conflict`, `self_grant`, `user_disabled` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/environments/{id}/incus-project`

Creates or adopts the environment's Incus project now (idempotent): the restricted project with its default profile, granted to the deploy identity, then the quotas mirrored. An existing project is adopted only when it carries this environment's marker or a platform administrator named it when creating the environment; otherwise 409 `incus_project_exists`. Needs `environment.manage` on the environment's project; 503 without an admin identity.

**Operation ID:** `prepare_incus_project`

**Needs:** `environment.manage` on the environment's project; 503 without an admin identity.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Environment id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/environments/692fd24c-da02-4801-b5d4-9818fd882154/incus-project" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("prepare_incus_project", { params: { id: "692fd24c-da02-4801-b5d4-9818fd882154" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "environmentId": "692fd24c-da02-4801-b5d4-9818fd882154",
  "incusProject": "shop-prod",
  "state": "created",
  "detail": "Incus project shop-prod created by Apelora with the baseline restrictions",
  "findings": [],
  "limits": {
    "environmentId": "692fd24c-da02-4801-b5d4-9818fd882154",
    "environment": "Production",
    "incusProject": "shop-prod",
    "result": "unchanged",
    "limits": {},
    "detail": "Incus already has these limits"
  }
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `incus_project_exists` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `cluster_admin_not_configured`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/groups`

Groups the caller may see. Needs `user.view`.

**Operation ID:** `groups`

**Needs:** `user.view`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/groups" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("groups", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "5a39044a-6d94-4050-8383-a26fd28293c9",
      "organizationId": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
      "name": "shop-operators",
      "externalName": null,
      "externalSource": null,
      "needsSource": false,
      "description": "People who run the online shop"
    }
  ],
  "sources": []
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

### `POST /api/v1/identity/groups`

Creates a group: an organization's (needs `group.manage` there) or a platform group (platform `group.manage`). Mapping a group to a group of an identity provider or directory is platform-only and needs the source (`externalSource`): only that source's credentials map onto it, and a directory group is named by its full DN.

**Operation ID:** `create_group`

**Needs:** `group.manage` there) or a platform group (platform `group.manage`).

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `description` | string | no | A free-text description, at most 200 characters. |
| `externalName` | string or null | no | The group's name in the source's tokens; for a directory, the group's full DN. |
| `externalSource` | string or null | no | Required with `externalName`: one of the `sources` the group list names. |
| `name` | string | yes | Display name: 1 to 80 characters. |
| `organizationId` | string (uuid) or null | no | The organization the group belongs to; omit for a platform group, which needs `group.manage` on the platform. |

```json
{
  "name": "shop-operators",
  "description": "People who run the online shop",
  "organizationId": "17469fc1-944e-40bc-8bdb-91c4d33171b1"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/groups" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"shop-operators","description":"People who run the online shop","organizationId":"17469fc1-944e-40bc-8bdb-91c4d33171b1"}'
```

**TypeScript:**

```ts
const result = await client.request("create_group", { body /* the request body above */ });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "5a39044a-6d94-4050-8383-a26fd28293c9",
  "organizationId": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
  "name": "shop-operators",
  "externalName": null,
  "externalSource": null,
  "needsSource": false,
  "description": "People who run the online shop"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `already_exists`, `conflict` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `PUT /api/v1/identity/groups/{group}/external`

Maps a platform group onto a group of an identity provider or directory, or sets the source of a mapping made before sources were recorded (`needsSource`). Needs platform `group.manage`, and, since the source's members then receive the group's roles, the right to grant each of them (the escalation guard; `membership_refused`). A directory group is named by its full DN.

**Operation ID:** `set_group_external`

**Needs:** a signed-in caller; the server decides what that caller may see.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `group` | path | string (uuid) | yes | — | Group id |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `name` | string | yes | The group's name in the source's tokens; for a directory, the group's full DN. |
| `source` | string | yes | One of the `sources` the group list names. |

```json
{
  "source": "directory:3639f938-72b3-4d7b-b0b4-eb7178c9db4c",
  "name": "cn=admins,ou=groups,dc=acme,dc=example"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/identity/groups/80c28d7f-2e59-4213-98db-ff33f57b32e7/external" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"source":"directory:3639f938-72b3-4d7b-b0b4-eb7178c9db4c","name":"cn=admins,ou=groups,dc=acme,dc=example"}'
```

**TypeScript:**

```ts
const result = await client.request("set_group_external", { params: { group: "80c28d7f-2e59-4213-98db-ff33f57b32e7" }, body /* the request body above */ });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "80c28d7f-2e59-4213-98db-ff33f57b32e7",
  "organizationId": null,
  "name": "head-office-admins",
  "externalName": "cn=admins,ou=groups,dc=acme,dc=example",
  "externalSource": "directory:3639f938-72b3-4d7b-b0b4-eb7178c9db4c",
  "needsSource": false,
  "description": "Administrators from the head office directory"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `membership_refused`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `already_exists` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/groups/{group}/members`

Members of a group. Needs `user.view` or `group.manage` on the group's organization.

**Operation ID:** `group_members`

**Needs:** `user.view` or `group.manage` on the group's organization.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `group` | path | string (uuid) | yes | — | Group id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/groups/5a39044a-6d94-4050-8383-a26fd28293c9/members" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("group_members", { params: { group: "5a39044a-6d94-4050-8383-a26fd28293c9" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "9d889bbc-fdf0-48a2-ab40-7b994b617c47",
      "username": "lin",
      "email": "lin@example.org",
      "displayName": "Lin Chen",
      "issuer": "apelora:local",
      "createdAt": "2027-01-02T13:59:33.395259Z",
      "lastSeenAt": "2027-01-02T13:59:33.804603Z",
      "disabled": false
    }
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `PUT /api/v1/identity/groups/{group}/members/{user}`

Adds a person to a group. Needs `group.manage`, and, since a member receives the group's roles, the right to grant each of them to that person (the same escalation guard as a direct assignment; refused with `membership_refused`).

**Operation ID:** `add_group_member`

**Needs:** `group.manage`, and, since a member receives the group's roles, the right to grant each of them to that person (the same escalation guard as a direct assignment; refused with `membership_refused`).

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `group` | path | string (uuid) | yes | — | Group id |
| `user` | path | string (uuid) | yes | — | User id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/identity/groups/5a39044a-6d94-4050-8383-a26fd28293c9/members/9d889bbc-fdf0-48a2-ab40-7b994b617c47" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("add_group_member", { params: { group: "5a39044a-6d94-4050-8383-a26fd28293c9", user: "9d889bbc-fdf0-48a2-ab40-7b994b617c47" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `membership_refused`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `last_super_admin`, `managed_by_provider` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/identity/groups/{group}/members/{user}`

Removes a person from a group; their access through it ends on their next request. Needs `group.manage`.

**Operation ID:** `remove_group_member`

**Needs:** `group.manage`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `group` | path | string (uuid) | yes | — | Group id |
| `user` | path | string (uuid) | yes | — | User id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/identity/groups/5a39044a-6d94-4050-8383-a26fd28293c9/members/9d889bbc-fdf0-48a2-ab40-7b994b617c47" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("remove_group_member", { params: { group: "5a39044a-6d94-4050-8383-a26fd28293c9", user: "9d889bbc-fdf0-48a2-ab40-7b994b617c47" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `membership_refused`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `last_super_admin`, `managed_by_provider` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/local-accounts`

Creates a local account and returns its one-time setup link, valid for 24 hours. The person chooses their password with it; nobody else ever knows it. Needs `user.manage`.

**Operation ID:** `create_local_account`

**Needs:** `user.manage`.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `displayName` | string or null | no | Up to 80 characters; optional. |
| `email` | string or null | no | One email address, up to 254 characters; optional. |
| `username` | string | yes | 2 to 64 of `a-z 0-9 . _ -` (stored lowercase). |

```json
{
  "username": "ada",
  "displayName": "Ada Lovelace",
  "email": "ada@example.org"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/local-accounts" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"username":"ada","displayName":"Ada Lovelace","email":"ada@example.org"}'
```

**TypeScript:**

```ts
const result = await client.request("create_local_account", { body: { username: "ada", displayName: "Ada Lovelace", email: "ada@example.org" } });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "user": {
    "id": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
    "username": "ada",
    "email": "ada@example.org",
    "displayName": "Ada Lovelace",
    "issuer": "apelora:local",
    "createdAt": "2027-01-02T13:59:32.553683Z",
    "lastSeenAt": null,
    "disabled": false
  },
  "setupToken": "<setup token, shown once>",
  "setupExpiresAt": "2027-01-03T13:59:32.553683Z"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `personal_token_refused`, `account_disabled`, `forbidden`, `mfa_required` |
| `409` | `already_exists`, `approval_invalid`, `approval_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/local-accounts/{id}/reset`

Takes a local account's password and second factor away, revokes every session of theirs and returns a new one-time setup link (24 hours). Not for your own account (use Change password). Needs `user.manage`.

**Operation ID:** `reset_local_account`

**Needs:** `user.manage`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | User id of the local account |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/local-accounts/9d889bbc-fdf0-48a2-ab40-7b994b617c47/reset" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("reset_local_account", { params: { id: "9d889bbc-fdf0-48a2-ab40-7b994b617c47" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "setupToken": "<setup token, shown once>",
  "setupExpiresAt": "2027-01-03T13:59:33.837967Z"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `personal_token_refused`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `approval_invalid`, `approval_required`, `mfa_unavailable`, `self_reset` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/organizations`

Organizations the caller may see. Needs `organization.view` (or a grant below that reaches them).

**Operation ID:** `organizations`

**Needs:** `organization.view` (or a grant below that reaches them).

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/organizations" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("organizations", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
      "slug": "acme",
      "name": "Acme Corporation",
      "createdAt": "2027-01-02T13:59:32.453173Z",
      "disabled": false
    },
    {
      "id": "00000000-0000-0000-0000-000000000001",
      "slug": "default",
      "name": "Default",
      "createdAt": "2027-01-02T13:59:31.873933Z",
      "disabled": false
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

### `POST /api/v1/identity/organizations`

Creates an organization. Needs `organization.create` (platform).

**Operation ID:** `create_organization`

**Needs:** `organization.create` (platform).

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `name` | string | yes | Display name: 1 to 80 characters. |
| `slug` | string | yes | Short name used in addresses: 2 to 40 lowercase letters, digits and hyphens, starting with a letter and not ending with a hyphen. |

```json
{
  "slug": "acme",
  "name": "Acme Corporation"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/organizations" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"slug":"acme","name":"Acme Corporation"}'
```

**TypeScript:**

```ts
const result = await client.request("create_organization", { body: { slug: "acme", name: "Acme Corporation" } });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
  "slug": "acme",
  "name": "Acme Corporation",
  "createdAt": "2027-01-02T13:59:32.453173Z",
  "disabled": false
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `409` | `already_exists` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/organizations/{org}/projects`

Creates a project in an organization. Needs `project.create` on the organization.

**Operation ID:** `create_project`

**Needs:** `project.create` on the organization.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `org` | path | string (uuid) | yes | — | Organization id |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `name` | string | yes | Display name: 1 to 80 characters. |
| `slug` | string | yes | Short name used in addresses: 2 to 40 lowercase letters, digits and hyphens, starting with a letter and not ending with a hyphen. |

```json
{
  "slug": "shop",
  "name": "Online shop"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/organizations/17469fc1-944e-40bc-8bdb-91c4d33171b1/projects" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"slug":"shop","name":"Online shop"}'
```

**TypeScript:**

```ts
const result = await client.request("create_project", { params: { org: "17469fc1-944e-40bc-8bdb-91c4d33171b1" }, body: { slug: "shop", name: "Online shop" } });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
  "organizationId": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
  "organizationSlug": "acme",
  "slug": "shop",
  "name": "Online shop",
  "createdAt": "2027-01-02T13:59:32.458972Z"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `already_exists`, `conflict` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/organizations/{org}/registry-accounts`

The organisation's accounts at container registries: the registry, the user name, and who set each. Never a password. Needs `registry.manage` on the organisation.

**Operation ID:** `registry_accounts`

**Needs:** `registry.manage` on the organisation.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `org` | path | string (uuid) | yes | — | Organisation id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/organizations/17469fc1-944e-40bc-8bdb-91c4d33171b1/registry-accounts" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("registry_accounts", { params: { org: "17469fc1-944e-40bc-8bdb-91c4d33171b1" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "configured": true,
  "items": [
    {
      "id": "128e6c83-eddf-4355-b905-08060dc3aa13",
      "server": "https://images.example.com",
      "username": "acme-puller",
      "updatedAt": "2027-01-02T13:59:35.076838Z",
      "updatedBy": "token:docs-verifier",
      "updatedByName": "docs-verifier"
    }
  ],
  "registries": [
    "https://docker.io",
    "https://images.example.com"
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `PUT /api/v1/identity/organizations/{org}/registry-accounts`

Sets the organisation's account at a registry, or replaces it. Apelora signs in with it first and stores nothing when the registry refuses. Everybody who designs or deploys an application of the organisation can then use every image the account may read. The answer never holds the password, and nothing returns it later. Needs `registry.manage` on the organisation; audited without the password.

**Operation ID:** `set_registry_account`

**Needs:** `registry.manage` on the organisation; audited without the password.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `org` | path | string (uuid) | yes | — | Organisation id |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `password` | string | yes | The password, or better an access token that may only read images: 1 to 8192 bytes. |
| `server` | string | yes | The registry, one of `registries` in the list. |
| `username` | string | yes | The user name: 1 to 255 characters. |

```json
{
  "server": "https://images.example.com",
  "username": "acme-puller",
  "password": "<a token that can only read images>"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/identity/organizations/17469fc1-944e-40bc-8bdb-91c4d33171b1/registry-accounts" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"server":"https://images.example.com","username":"acme-puller","password":"<a token that can only read images>"}'
```

**TypeScript:**

```ts
const result = await client.request("set_registry_account", { params: { org: "17469fc1-944e-40bc-8bdb-91c4d33171b1" }, body /* the request body above */ });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "account": {
    "id": "128e6c83-eddf-4355-b905-08060dc3aa13",
    "server": "https://images.example.com",
    "username": "acme-puller",
    "updatedAt": "2027-01-02T13:59:35.076838Z",
    "updatedBy": "token:docs-verifier",
    "updatedByName": "docs-verifier"
  },
  "checked": true
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request`, `registry_not_listed` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `secret_not_sealed`, `store_error` |
| `502` | `registry_account_refused`, `registry_unreachable`, an `incus_…` code |
| `503` | `changes_wait`, `secret_store_not_configured`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/identity/organizations/{org}/registry-accounts/{account}`

Removes an account from Apelora. Incus keeps the address it fetched an image from, with the password in it, for as long as it keeps the image: withdraw the password at the registry too. What runs goes on. Until it is set again, images that need it can no longer be looked up or deployed, and a replica that is lost is not made again. The registry's address is typed again to confirm. Needs `registry.manage` on the organisation; audited.

**Operation ID:** `remove_registry_account`

**Needs:** `registry.manage` on the organisation; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `org` | path | string (uuid) | yes | — | Organisation id. |
| `account` | path | string (uuid) | yes | — | The account's id. |
| `confirm` | query | string | yes | — | The registry's address, typed again by the person removing the account. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/identity/organizations/17469fc1-944e-40bc-8bdb-91c4d33171b1/registry-accounts/128e6c83-eddf-4355-b905-08060dc3aa13?confirm=https%3A%2F%2Fimages.example.com" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("remove_registry_account", { params: { org: "17469fc1-944e-40bc-8bdb-91c4d33171b1", account: "128e6c83-eddf-4355-b905-08060dc3aa13" }, query: { confirm: "https://images.example.com" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `confirmation_mismatch`, `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/permissions`

Every permission, its class and the narrowest scope at which a grant takes effect.

**Operation ID:** `permissions`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/permissions" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("permissions", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "items": [
    {
      "id": "organization.view",
      "class": "tenant",
      "floor": "organization",
      "needsApproval": false,
      "approvalPolicy": false,
      "description": "See an organization and its projects"
    },
    {
      "id": "organization.update",
      "class": "tenant",
      "floor": "organization",
      "needsApproval": false,
      "approvalPolicy": false,
      "description": "Rename an organization and change its settings"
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
| `503` | `store_unavailable` |

### `GET /api/v1/identity/personal-tokens`

Everyone's personal tokens (or one person's), live ones and those that ended in the last 30 days. Needs `token.manage` on the platform.

**Operation ID:** `personal_tokens`

**Needs:** `token.manage` on the platform.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `user` | query | string (uuid) | no | — | Only this person's. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/personal-tokens" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**With options** (`user`):

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/personal-tokens?user=b0cd2b63-27c1-404c-ae36-ad424f6282de" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("personal_tokens", { query: { user: "b0cd2b63-27c1-404c-ae36-ad424f6282de" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "items": [
    {
      "id": "8d472211-1861-419e-98b6-1e032a6af68f",
      "name": "backup-script",
      "userId": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
      "owner": "ada",
      "state": "active",
      "createdAt": "2027-01-02T13:59:34.358457Z",
      "expiresAt": "2027-01-09T13:59:34.358457Z",
      "lastUsedAt": null,
      "revokedAt": null,
      "revokedBy": null,
      "rotatedFrom": null,
      "successor": null,
      "current": false
    },
    {
      "id": "31e63225-df42-44d9-9a88-4e666741a003",
      "name": "laptop-cli",
      "userId": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
      "owner": "ada",
      "state": "active",
      "createdAt": "2027-01-02T13:59:34.334758Z",
      "expiresAt": "2027-02-01T13:59:34.334758Z",
      "lastUsedAt": null,
      "revokedAt": null,
      "revokedBy": null,
      "rotatedFrom": "0cf0496c-bd81-4b4f-ba08-bf0c227006af",
      "successor": null,
      "current": false
    }
  ],
  "limit": 20
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/identity/personal-tokens/{id}`

Revokes anyone's live personal token. Needs `token.manage` on the platform.

**Operation ID:** `revoke_personal_token`

**Needs:** `token.manage` on the platform.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Token id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/identity/personal-tokens/8d472211-1861-419e-98b6-1e032a6af68f" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("revoke_personal_token", { params: { id: "8d472211-1861-419e-98b6-1e032a6af68f" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/policies`

Access policies (MFA and approval rules). Needs `access_policy.manage` or `audit.read`.

**Operation ID:** `policies`

**Needs:** `access_policy.manage` or `audit.read`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/policies" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("policies", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "087db3a1-8bdd-4fd1-898b-c3490585d737",
      "name": "approve-machine-removal",
      "kind": "approval",
      "parameters": {
        "actions": [
          "hardware.delete"
        ]
      },
      "enabled": true,
      "updatedBy": "token:docs-verifier",
      "updatedAt": "2027-01-02T13:59:34.916806Z"
    }
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `PUT /api/v1/identity/policies`

Creates or updates a policy by name. `mfa`: `{"environments": ["production"], "infrastructure": true}`: a multi-factor sign-in is needed for resources in those environments, and to change the cluster, networks, storage or hardware or use a security permission; reads, metrics and alerts are not covered. Service identities cannot give a second factor, so a policy refuses them what it covers. An enabled `mfa` policy that asks for something is refused (`409 mfa_unavailable`) until somebody has signed in here with a second factor, through an identity provider that answers or with a local account that has two-step sign-in, since perhaps nobody could do what it covers. `approval`: `{"actions": ["cluster.evacuate"]}` (extra actions that need approval where the API already asks for it). Needs `access_policy.manage`.

**Operation ID:** `save_policy`

**Needs:** `access_policy.manage`.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `enabled` | boolean | no | Whether it applies; true when omitted. |
| `kind` | string | yes | `mfa` or `approval`. |
| `name` | string | yes | The policy's name; saving under an existing name replaces that policy. |
| `parameters` | object | yes | For `mfa`: `environments` (a list of `production`, `staging`, `development`, `other`) and/or `infrastructure` (`true` or `false`). For `approval`: `actions`, the permission ids that need an approval. |

```json
{
  "name": "approve-machine-removal",
  "kind": "approval",
  "parameters": {
    "actions": [
      "hardware.delete"
    ]
  },
  "enabled": true
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/identity/policies" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"approve-machine-removal","kind":"approval","parameters":{"actions":["hardware.delete"]},"enabled":true}'
```

**TypeScript:**

```ts
const result = await client.request("save_policy", { body /* the request body above */ });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "087db3a1-8bdd-4fd1-898b-c3490585d737",
  "name": "approve-machine-removal",
  "kind": "approval",
  "parameters": {
    "actions": [
      "hardware.delete"
    ]
  },
  "enabled": true,
  "updatedBy": "token:docs-verifier",
  "updatedAt": "2027-01-02T13:59:34.916806Z"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `approval_not_enforceable`, `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `conflict`, `mfa_unavailable` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/identity/policies/{id}`

Deletes a policy. Needs `access_policy.manage`.

**Operation ID:** `delete_policy`

**Needs:** `access_policy.manage`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Policy id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/identity/policies/087db3a1-8bdd-4fd1-898b-c3490585d737" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("delete_policy", { params: { id: "087db3a1-8bdd-4fd1-898b-c3490585d737" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/projects`

Projects the caller may see, optionally of one organization. Needs `project.view`.

**Operation ID:** `projects`

**Needs:** `project.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `organization` | query | string (uuid) | no | — | Only the projects of this organization (its id). |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/projects" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**With options** (`organization`):

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/projects?organization=17469fc1-944e-40bc-8bdb-91c4d33171b1" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("projects", { query: { organization: "17469fc1-944e-40bc-8bdb-91c4d33171b1" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
      "organizationId": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
      "organizationSlug": "acme",
      "slug": "shop",
      "name": "Online shop",
      "createdAt": "2027-01-02T13:59:32.458972Z"
    },
    {
      "id": "00000000-0000-0000-0000-000000000002",
      "organizationId": "00000000-0000-0000-0000-000000000001",
      "organizationSlug": "default",
      "slug": "default",
      "name": "Default",
      "createdAt": "2027-01-02T13:59:31.873933Z"
    }
  ]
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

### `GET /api/v1/identity/projects/{projectId}/environments`

Environments of a project. Needs `project.view` on it.

**Operation ID:** `environments`

**Needs:** `project.view` on it.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `projectId` | path | string (uuid) | yes | — | Apelora project id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/projects/29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278/environments" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("environments", { params: { projectId: "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "692fd24c-da02-4801-b5d4-9818fd882154",
      "projectId": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
      "slug": "production",
      "name": "Production",
      "kind": "production",
      "incusProject": "shop-prod",
      "incusProjectConfig": {
        "features.images": "false",
        "features.networks": "false",
        "features.profiles": "true",
        "features.storage.buckets": "true",
        "features.storage.volumes": "true",
        "restricted": "true",
        "restricted.backups": "allow",
        "restricted.cluster.target": "allow",
        "restricted.containers.interception": "block",
        "restricted.containers.lowlevel": "block",
        "restricted.containers.nesting": "block",
        "restricted.containers.privilege": "unprivileged",
        "restricted.devices.disk": "managed",
        "restricted.devices.gpu": "block",
        "restricted.devices.infiniband": "block",
        "restricted.devices.nic": "managed",
        "restricted.devices.pci": "block",
        "restricted.devices.proxy": "block",
        "restricted.devices.unix-block": "block",
        "restricted.devices.unix-char": "block",
        "restricted.devices.unix-hotplug": "block",
        "restricted.devices.usb": "block",
        "restricted.networks.zones": "block",
        "restricted.snapshots": "allow",
        "restricted.virtual-machines.lowlevel": "block"
      },
      "incusProvisioned": true,
      "incusState": "created",
      "incusDetail": "Incus project shop-prod created by Apelora with the baseline restrictions",
      "mayCreateApplications": true
    },
    {
      "id": "8e243867-e86f-4e66-9448-f28e6aa79ca6",
      "projectId": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
      "slug": "staging",
      "name": "Staging",
      "kind": "staging",
      "incusProject": "acme-shop-staging",
      "incusProjectConfig": {
        "features.images": "false",
        "features.networks": "false",
        "features.profiles": "true",
        "features.storage.buckets": "true",
        "features.storage.volumes": "true",
        "restricted": "true",
        "restricted.backups": "allow",
        "restricted.cluster.target": "allow",
        "restricted.containers.interception": "block",
        "restricted.containers.lowlevel": "block",
        "restricted.containers.nesting": "block",
        "restricted.containers.privilege": "unprivileged",
        "restricted.devices.disk": "managed",
        "restricted.devices.gpu": "block",
        "restricted.devices.infiniband": "block",
        "restricted.devices.nic": "managed",
        "restricted.devices.pci": "block",
        "restricted.devices.proxy": "block",
        "restricted.devices.unix-block": "block",
        "restricted.devices.unix-char": "block",
        "restricted.devices.unix-hotplug": "block",
        "restricted.devices.usb": "block",
        "restricted.networks.zones": "block",
        "restricted.snapshots": "allow",
        "restricted.virtual-machines.lowlevel": "block"
      },
      "incusProvisioned": true,
      "incusState": "created",
      "incusDetail": "Incus project acme-shop-staging created by Apelora with the baseline restrictions",
      "mayCreateApplications": true
    }
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/projects/{projectId}/environments`

Creates an environment. The Incus project it maps to is derived from the names (tenants cannot choose it); platform administrators (`cluster.manage`) may map an existing one. When the derived project already exists and Apelora did not create it for this environment, nothing is created: 409 `incus_project_exists`. Needs `environment.manage`.

**Operation ID:** `create_environment`

**Needs:** `environment.manage`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `projectId` | path | string (uuid) | yes | — | Apelora project id |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `incusProject` | string or null | no | Platform administrators only: map an existing Incus project instead of the derived name. Only a project named here can be adopted; one that carries another environment's marker never is. |
| `kind` | one of `production`, `staging`, `development`, `other` | yes | `production`, `staging`, `development` or `other`. |
| `name` | string | yes | Display name: 1 to 80 characters. |
| `slug` | string | yes | Short name used in addresses: 2 to 40 lowercase letters, digits and hyphens, starting with a letter and not ending with a hyphen. |

```json
{
  "slug": "production",
  "name": "Production",
  "kind": "production",
  "incusProject": "shop-prod"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/projects/29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278/environments" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"slug":"production","name":"Production","kind":"production","incusProject":"shop-prod"}'
```

**TypeScript:**

```ts
const result = await client.request("create_environment", { params: { projectId: "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278" }, body: { slug: "production", name: "Production", kind: "production", incusProject: "shop-prod" } });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "692fd24c-da02-4801-b5d4-9818fd882154",
  "projectId": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
  "slug": "production",
  "name": "Production",
  "kind": "production",
  "incusProject": "shop-prod",
  "incusProjectConfig": {
    "features.images": "false",
    "features.networks": "false",
    "features.profiles": "true",
    "features.storage.buckets": "true",
    "features.storage.volumes": "true",
    "restricted": "true",
    "restricted.backups": "allow",
    "restricted.cluster.target": "allow",
    "restricted.containers.interception": "block",
    "restricted.containers.lowlevel": "block",
    "restricted.containers.nesting": "block",
    "restricted.containers.privilege": "unprivileged",
    "restricted.devices.disk": "managed",
    "restricted.devices.gpu": "block",
    "restricted.devices.infiniband": "block",
    "restricted.devices.nic": "managed",
    "restricted.devices.pci": "block",
    "restricted.devices.proxy": "block",
    "restricted.devices.unix-block": "block",
    "restricted.devices.unix-char": "block",
    "restricted.devices.unix-hotplug": "block",
    "restricted.devices.usb": "block",
    "restricted.networks.zones": "block",
    "restricted.snapshots": "allow",
    "restricted.virtual-machines.lowlevel": "block"
  },
  "incusProvisioned": true,
  "incusState": "created",
  "incusDetail": "Incus project shop-prod created by Apelora with the baseline restrictions",
  "mayCreateApplications": true
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `already_exists`, `conflict`, `incus_project_exists`, `reserved_name` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/quotas/{scope}/{id}`

A scope's quota and use. Needs `organization.view` (organisation) or `project.view` (project, environment) on it, or `quota.manage`.

**Operation ID:** `quota`

**Needs:** `organization.view` (organisation) or `project.view` (project, environment) on it, or `quota.manage`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `scope` | path | string | yes | — | organization, project or environment |
| `id` | path | string (uuid) | yes | — | Its id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/quotas/project/29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("quota", { params: { scope: "project", id: "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "kind": "project",
  "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
  "name": "Online shop",
  "quota": {
    "instances": 20,
    "cpu": 16,
    "memoryGib": 64,
    "diskGib": 500
  },
  "bound": {
    "instances": null,
    "cpu": null,
    "memoryGib": null,
    "diskGib": null
  },
  "usage": {
    "instances": 0,
    "cpu": 0,
    "memoryBytes": 0,
    "diskBytes": 0
  },
  "usageError": null,
  "updatedBy": "token:docs-verifier",
  "updatedAt": "2027-01-02T13:59:32.514048Z",
  "canSet": true
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `PUT /api/v1/identity/quotas/{scope}/{id}`

Sets a scope's quota (all limits empty removes it), then mirrors the tightest applicable quota onto every environment beneath it. Needs `quota.manage`; or, below the organisation, `organization.update` on the organisation (projects, environments) or `project.update` on the project (environments), and then never more than a quota above allows.

**Operation ID:** `set_quota`

**Needs:** `quota.manage`; or, below the organisation, `organization.update` on the organisation (projects, environments) or `project.update` on the project (environments), and then never more than a quota above allows.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `scope` | path | string | yes | — | organization, project or environment |
| `id` | path | string (uuid) | yes | — | Its id |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `cpu` | integer or null | no | At most this many CPUs, summed over instances' CPU limits (0 to 100000); `null` for no limit. |
| `diskGib` | integer or null | no | At most this much disk in GiB, root disks plus volumes; `null` for no limit. |
| `instances` | integer or null | no | At most this many instances (0 to 100000); `null` for no limit. |
| `memoryGib` | integer or null | no | At most this much memory in GiB, summed over instances' memory limits; `null` for no limit. |

```json
{
  "cpu": 16,
  "memoryGib": 64,
  "diskGib": 500,
  "instances": 20
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/identity/quotas/project/29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"cpu":16,"memoryGib":64,"diskGib":500,"instances":20}'
```

**TypeScript:**

```ts
const result = await client.request("set_quota", { params: { scope: "project", id: "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278" }, body: { cpu: 16, memoryGib: 64, diskGib: 500, instances: 20 } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "quota": {
    "instances": 20,
    "cpu": 16,
    "memoryGib": 64,
    "diskGib": 500
  },
  "environments": [
    {
      "environmentId": "692fd24c-da02-4801-b5d4-9818fd882154",
      "environment": "Production",
      "incusProject": "shop-prod",
      "result": "applied",
      "limits": {
        "limits.cpu": "16",
        "limits.disk": "500GiB",
        "limits.instances": "20",
        "limits.memory": "64GiB"
      },
      "detail": "Incus enforces these limits"
    },
    {
      "environmentId": "8e243867-e86f-4e66-9448-f28e6aa79ca6",
      "environment": "Staging",
      "incusProject": "acme-shop-staging",
      "result": "applied",
      "limits": {
        "limits.cpu": "16",
        "limits.disk": "500GiB",
        "limits.instances": "20",
        "limits.memory": "64GiB"
      },
      "detail": "Incus enforces these limits"
    }
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request`, `quota_above_parent` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/roles`

The predefined and custom roles with their permissions.

**Operation ID:** `roles`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/roles" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("roles", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "items": [
    {
      "key": "builtin:platform-super-admin",
      "reference": {
        "type": "builtin",
        "key": "platform-super-admin"
      },
      "name": "Platform Super Admin",
      "description": "Everything, including identity, security settings and emergency access. Keep to a few named people.",
      "builtin": true,
      "permissions": [
        "access_policy.manage",
        "alert.configure",
        "alert.respond",
        "application.create"
      ],
      "scopes": [
        "platform"
      ]
    },
    {
      "key": "builtin:fabric-administrator",
      "reference": {
        "type": "builtin",
        "key": "fabric-administrator"
      },
      "name": "Fabric Administrator",
      "description": "Runs the cluster: members, networks, storage and enrolment. Does not manage people or hardware power.",
      "builtin": true,
      "permissions": [
        "alert.configure",
        "alert.respond",
        "application.metrics.read",
        "application.view"
      ],
      "scopes": [
        "platform"
      ]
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

### `POST /api/v1/identity/roles`

Defines a custom role from explicit permissions. Needs `role.manage` (platform), and you may only include permissions you hold yourself.

**Operation ID:** `create_role`

**Needs:** `role.manage` (platform), and you may only include permissions you hold yourself.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `description` | string | no | What the role is for. |
| `name` | string | yes | Display name: 1 to 80 characters. |
| `permissions` | list of string | yes | The permission ids it grants (see `GET /api/v1/identity/permissions`). |

```json
{
  "name": "Release manager",
  "description": "Publishes and deploys application versions",
  "permissions": [
    "application.view",
    "application.design",
    "application.deploy",
    "application.operate"
  ]
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/roles" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"Release manager","description":"Publishes and deploys application versions","permissions":["application.view","application.design","application.deploy","application.operate"]}'
```

**TypeScript:**

```ts
const result = await client.request("create_role", { body /* the request body above */ });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "key": "custom:665bda83-7bb7-41a4-b7f1-184896d5a843",
  "reference": {
    "type": "custom",
    "id": "665bda83-7bb7-41a4-b7f1-184896d5a843"
  },
  "name": "Release manager",
  "description": "Publishes and deploys application versions",
  "builtin": false,
  "permissions": [
    "application.deploy",
    "application.design",
    "application.operate",
    "application.view"
  ],
  "scopes": [
    "platform",
    "organization",
    "project",
    "application"
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `would_escalate`, `account_disabled`, `forbidden`, `mfa_required` |
| `409` | `already_exists` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/identity/roles/{role}`

Deletes a custom role that no assignment uses. Needs `role.manage`.

**Operation ID:** `delete_role`

**Needs:** `role.manage`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `role` | path | string (uuid) | yes | — | Custom role id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/identity/roles/c25362e1-308a-4610-8653-fee8982d7f98" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("delete_role", { params: { role: "c25362e1-308a-4610-8653-fee8982d7f98" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `conflict` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/service-identities`

Registered service identities (the credentials Apelora uses for Incus and MAAS, and automation identities that call this API). Needs `service_identity.manage`.

**Operation ID:** `service_identities`

**Needs:** `service_identity.manage`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/service-identities" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("service_identities", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "1ca28e2b-e42f-4308-99ce-564a258b7715",
      "name": "ci-pipeline",
      "kind": "automation",
      "backend": "apelora",
      "operations": [],
      "credentialRef": null,
      "restrictions": {},
      "createdBy": "token:docs-verifier",
      "createdAt": "2027-01-02T13:59:34.904947Z",
      "expiresAt": "2027-04-02T13:59:34.90573Z",
      "disabled": false,
      "lastUsedAt": null,
      "apiAccess": true
    }
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/service-identities`

Registers a service identity. Outbound kinds (workload, network, storage, provisioning) record only the name of a credential held in the secret store; automation identities get an API token, shown once. Needs `service_identity.manage`.

**Operation ID:** `create_service_identity`

**Needs:** `service_identity.manage`.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `credentialRef` | string or null | no | The name of its credential in the backend's secret store (letters, digits and `. _ - /`, at most 80), never the secret itself. Not allowed for `automation`, which authenticates with an API token. |
| `expiresInDays` | integer or null | no | Automation identities only: days until their token expires (1–365, default 90). |
| `kind` | one of `workload`, `network`, `storage`, `provisioning`, `automation` | yes | `workload`, `network`, `storage`, `provisioning` or `automation`. Only `automation` identities get an API token. |
| `name` | string | yes | Display name: 1 to 80 characters. |
| `restrictions` | object | no | Limits recorded with the identity, such as `{"projects": ["acme-prod"]}`. Recorded and shown, not yet enforced. |

```json
{
  "name": "ci-pipeline",
  "kind": "automation",
  "expiresInDays": 90
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/service-identities" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"ci-pipeline","kind":"automation","expiresInDays":90}'
```

**TypeScript:**

```ts
const result = await client.request("create_service_identity", { body: { name: "ci-pipeline", kind: "automation", expiresInDays: 90 } });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "token": "<token, shown once>",
  "identity": {
    "id": "1ca28e2b-e42f-4308-99ce-564a258b7715",
    "name": "ci-pipeline",
    "kind": "automation",
    "backend": "apelora",
    "operations": [],
    "credentialRef": null,
    "restrictions": {},
    "createdBy": "token:docs-verifier",
    "createdAt": "2027-01-02T13:59:34.904947Z",
    "expiresAt": "2027-04-02T13:59:34.90573Z",
    "disabled": false,
    "lastUsedAt": null,
    "apiAccess": true
  }
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `personal_token_refused`, `account_disabled`, `forbidden`, `mfa_required` |
| `409` | `already_exists` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/service-identities/{id}/disable`

Disables a service identity at once. Needs `service_identity.manage`.

**Operation ID:** `disable_service_identity`

**Needs:** `service_identity.manage`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Service identity id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/service-identities/1ca28e2b-e42f-4308-99ce-564a258b7715/disable" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("disable_service_identity", { params: { id: "1ca28e2b-e42f-4308-99ce-564a258b7715" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/service-identities/{id}/enable`

Re-enables a service identity. Needs `service_identity.manage`.

**Operation ID:** `enable_service_identity`

**Needs:** `service_identity.manage`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Service identity id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/service-identities/1ca28e2b-e42f-4308-99ce-564a258b7715/enable" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("enable_service_identity", { params: { id: "1ca28e2b-e42f-4308-99ce-564a258b7715" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `personal_token_refused`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/sign-in`

Sign-in settings: identity providers (saved and from the environment), whether API tokens are accepted, and local accounts. Needs `platform.security.manage`.

**Operation ID:** `sign_in_settings`

**Needs:** `platform.security.manage`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/sign-in" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("sign_in_settings", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "providers": [],
  "apiTokens": {
    "enabled": true,
    "lockedByEnvironment": false
  },
  "localAccounts": {
    "enabled": true,
    "ready": 2,
    "pending": 1
  },
  "directories": []
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `store_unavailable` |

### `PUT /api/v1/identity/sign-in/api-tokens`

Turns API tokens on or off. Turning them off is refused while no other way in remains (an identity provider that answers, or local accounts that are on with at least one account set up), and for someone signed in with an API token (they would lock themselves out). Needs `platform.security.manage`; audited.

**Operation ID:** `set_api_tokens`

**Needs:** `platform.security.manage`; audited.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `enabled` | boolean | yes | Accept legacy API tokens. |

```json
{
  "enabled": true
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/identity/sign-in/api-tokens" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"enabled":true}'
```

**TypeScript:**

```ts
const result = await client.request("set_api_tokens", { body: { enabled: true } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "enabled": true,
  "lockedByEnvironment": false
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `409` | `approval_invalid`, `approval_required`, `locked_by_environment`, `would_lock_out` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/sign-in/check`

Reads a provider's discovery document and key set, without saving anything: what an administrator checks before saving. Needs `platform.security.manage`.

**Operation ID:** `check_identity_provider`

**Needs:** `platform.security.manage`.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `issuer` | string | yes | Its issuer URL: `https://`, or plain `http://` only to this computer. |

```json
{
  "issuer": "https://login.example.invalid/realms/acme"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/sign-in/check" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"issuer":"https://login.example.invalid/realms/acme"}'
```

**TypeScript:**

```ts
const result = await client.request("check_identity_provider", { body: { issuer: "https://login.example.invalid/realms/acme" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** (placeholder values that show the shape):

```json
{
  "authorizationEndpoint": "example",
  "jwksUri": "example",
  "keys": 0,
  "tokenEndpoint": "<redacted>"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `provider_unreachable`, an `incus_…` code |
| `503` | `changes_wait`, `store_unavailable` |

### `GET /api/v1/identity/sign-in/directories`

The directories people sign in with, each checked with a TLS connection now. Needs `platform.security.manage`.

**Operation ID:** `directories`

**Needs:** `platform.security.manage`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/sign-in/directories" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("directories", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "3639f938-72b3-4d7b-b0b4-eb7178c9db4c",
      "name": "Head office directory",
      "url": "ldaps://ldap.example.invalid",
      "startTls": false,
      "caPem": null,
      "bindTemplate": "uid={username},ou=people,dc=acme,dc=example",
      "baseDn": "dc=acme,dc=example",
      "userFilter": null,
      "idAttribute": "entryUUID",
      "usernameAttribute": "uid",
      "emailAttribute": "mail",
      "nameAttribute": "cn",
      "groupAttribute": null,
      "groupBaseDn": "ou=groups,dc=acme,dc=example",
      "groupFilter": "(member={dn})",
      "groupNameAttribute": "cn",
      "enabled": false,
      "reachable": false,
      "problem": null,
      "error": null,
      "updatedBy": "token:docs-verifier"
    }
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `store_unavailable` |

### `POST /api/v1/identity/sign-in/directories`

Adds a directory; it is offered on the sign-in page at once when enabled. Needs `platform.security.manage` (and an approval where the policy asks for one); audited.

**Operation ID:** `create_directory`

**Needs:** `platform.security.manage` (and an approval where the policy asks for one); audited.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `baseDn` | string or null | no | Where to search for the person's entry after the bind. |
| `bindTemplate` | string | yes | The bind name with `{username}`: a DN (`uid={username},ou=people,dc=example,dc=org`) or a principal name (`{username}@example.org`, which needs `baseDn` and `userFilter`). |
| `caPem` | string or null | no | The certificate authority that signed the directory's certificate (PEM); empty: the system's trusted roots. |
| `emailAttribute` | string or null | no | Default `mail`. |
| `enabled` | boolean | no | Whether the sign-in form offers it. Default true. |
| `groupAttribute` | string or null | no | An attribute of the person's entry that lists their groups, e.g. `memberOf`. |
| `groupBaseDn` | string or null | no | Where to search for groups that name the person. |
| `groupFilter` | string or null | no | The group search, with `{dn}` and `{username}` (default `(member={dn})`). |
| `groupNameAttribute` | string or null | no | The group attribute that holds the group's name (default `cn`). |
| `idAttribute` | string or null | no | The entry's stable id (default `entryUUID`; `objectGUID` is read as hex). |
| `name` | string | yes | What the sign-in form calls it (1 to 60 characters). |
| `nameAttribute` | string or null | no | Default `cn`. |
| `startTls` | boolean | no | Upgrade an `ldap://` connection to TLS before binding. Default false; needed for an `ldap://` address. |
| `url` | string | yes | `ldaps://host[:port]`, or `ldap://host[:port]` with `startTls`. Plain LDAP is refused. |
| `userFilter` | string or null | no | Finds the person's entry under `baseDn`, with `{username}`, e.g. `(userPrincipalName={username}@example.org)`. Empty: the entry is the bind DN itself. |
| `usernameAttribute` | string or null | no | Default `uid`. |

```json
{
  "name": "Head office directory",
  "url": "ldaps://ldap.example.invalid",
  "bindTemplate": "uid={username},ou=people,dc=acme,dc=example",
  "baseDn": "dc=acme,dc=example",
  "groupBaseDn": "ou=groups,dc=acme,dc=example",
  "enabled": false
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/sign-in/directories" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"Head office directory","url":"ldaps://ldap.example.invalid","bindTemplate":"uid={username},ou=people,dc=acme,dc=example","baseDn":"dc=acme,dc=example","groupBaseDn":"ou=groups,dc=acme,dc=example","enabled":false}'
```

**TypeScript:**

```ts
const result = await client.request("create_directory", { body /* the request body above */ });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "3639f938-72b3-4d7b-b0b4-eb7178c9db4c",
  "name": "Head office directory",
  "url": "ldaps://ldap.example.invalid",
  "startTls": false,
  "caPem": null,
  "bindTemplate": "uid={username},ou=people,dc=acme,dc=example",
  "baseDn": "dc=acme,dc=example",
  "userFilter": null,
  "idAttribute": "entryUUID",
  "usernameAttribute": "uid",
  "emailAttribute": "mail",
  "nameAttribute": "cn",
  "groupAttribute": null,
  "groupBaseDn": "ou=groups,dc=acme,dc=example",
  "groupFilter": "(member={dn})",
  "groupNameAttribute": "cn",
  "enabled": false,
  "reachable": false,
  "problem": null,
  "error": null,
  "updatedBy": "token:docs-verifier"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `already_exists`, `approval_invalid`, `approval_required`, `conflict` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `PUT /api/v1/identity/sign-in/directories/{id}`

Changes a directory. Turning it off, or giving it another address, ends the sign-ins of its people. Needs `platform.security.manage`; audited.

**Operation ID:** `update_directory`

**Needs:** `platform.security.manage`; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Directory id |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `baseDn` | string or null | no | Where to search for the person's entry after the bind. |
| `bindTemplate` | string | yes | The bind name with `{username}`: a DN (`uid={username},ou=people,dc=example,dc=org`) or a principal name (`{username}@example.org`, which needs `baseDn` and `userFilter`). |
| `caPem` | string or null | no | The certificate authority that signed the directory's certificate (PEM); empty: the system's trusted roots. |
| `emailAttribute` | string or null | no | Default `mail`. |
| `enabled` | boolean | no | Whether the sign-in form offers it. Default true. |
| `groupAttribute` | string or null | no | An attribute of the person's entry that lists their groups, e.g. `memberOf`. |
| `groupBaseDn` | string or null | no | Where to search for groups that name the person. |
| `groupFilter` | string or null | no | The group search, with `{dn}` and `{username}` (default `(member={dn})`). |
| `groupNameAttribute` | string or null | no | The group attribute that holds the group's name (default `cn`). |
| `idAttribute` | string or null | no | The entry's stable id (default `entryUUID`; `objectGUID` is read as hex). |
| `name` | string | yes | What the sign-in form calls it (1 to 60 characters). |
| `nameAttribute` | string or null | no | Default `cn`. |
| `startTls` | boolean | no | Upgrade an `ldap://` connection to TLS before binding. Default false; needed for an `ldap://` address. |
| `url` | string | yes | `ldaps://host[:port]`, or `ldap://host[:port]` with `startTls`. Plain LDAP is refused. |
| `userFilter` | string or null | no | Finds the person's entry under `baseDn`, with `{username}`, e.g. `(userPrincipalName={username}@example.org)`. Empty: the entry is the bind DN itself. |
| `usernameAttribute` | string or null | no | Default `uid`. |

```json
{
  "name": "Head office directory",
  "url": "ldaps://ldap.example.invalid",
  "bindTemplate": "uid={username},ou=people,dc=acme,dc=example",
  "baseDn": "dc=acme,dc=example",
  "groupBaseDn": "ou=groups,dc=acme,dc=example",
  "enabled": false,
  "startTls": false,
  "emailAttribute": "mail"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/identity/sign-in/directories/3639f938-72b3-4d7b-b0b4-eb7178c9db4c" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"Head office directory","url":"ldaps://ldap.example.invalid","bindTemplate":"uid={username},ou=people,dc=acme,dc=example","baseDn":"dc=acme,dc=example","groupBaseDn":"ou=groups,dc=acme,dc=example","enabled":false,"startTls":false,"emailAttribute":"mail"}'
```

**TypeScript:**

```ts
const result = await client.request("update_directory", { params: { id: "3639f938-72b3-4d7b-b0b4-eb7178c9db4c" }, body /* the request body above */ });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "3639f938-72b3-4d7b-b0b4-eb7178c9db4c",
  "name": "Head office directory",
  "url": "ldaps://ldap.example.invalid",
  "startTls": false,
  "caPem": null,
  "bindTemplate": "uid={username},ou=people,dc=acme,dc=example",
  "baseDn": "dc=acme,dc=example",
  "userFilter": null,
  "idAttribute": "entryUUID",
  "usernameAttribute": "uid",
  "emailAttribute": "mail",
  "nameAttribute": "cn",
  "groupAttribute": null,
  "groupBaseDn": "ou=groups,dc=acme,dc=example",
  "groupFilter": "(member={dn})",
  "groupNameAttribute": "cn",
  "enabled": false,
  "reachable": false,
  "problem": null,
  "error": null,
  "updatedBy": "token:docs-verifier"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `already_exists`, `approval_invalid`, `approval_required`, `conflict` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/identity/sign-in/directories/{id}`

Removes a directory: its people are signed out and can no longer sign in with it; their accounts and roles in Apelora stay. Its name must be typed again. Needs `platform.security.manage`; audited.

**Operation ID:** `delete_directory`

**Needs:** `platform.security.manage`; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Directory id |
| `confirm` | query | string | yes | — | The directory's name again. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/identity/sign-in/directories/3639f938-72b3-4d7b-b0b4-eb7178c9db4c?confirm=Head+office+directory" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("delete_directory", { params: { id: "3639f938-72b3-4d7b-b0b4-eb7178c9db4c" }, query: { confirm: "Head office directory" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `confirmation_mismatch`, `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `approval_invalid`, `approval_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/sign-in/directories/check`

Connects with TLS, binds as a test person and reads their entry and groups, without saving anything. Reports what it found or the precise reason it failed. Needs `platform.security.manage`. A credential test, so it is audited (`identity.directory.checked`, with the username and the outcome, never the password) before the answer is sent.

**Operation ID:** `check_directory`

**Needs:** `platform.security.manage`.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `directory` | string (uuid) or null | no | The saved directory these settings are for, if any: only its group mappings are shown. |
| `password` | string | yes | The test person's password, used for this check only. |
| `settings` | object | yes | The settings to try. |
| `settings.baseDn` | string or null | no | Where to search for the person's entry after the bind. |
| `settings.bindTemplate` | string | yes | The bind name with `{username}`: a DN (`uid={username},ou=people,dc=example,dc=org`) or a principal name (`{username}@example.org`, which needs `baseDn` and `userFilter`). |
| `settings.caPem` | string or null | no | The certificate authority that signed the directory's certificate (PEM); empty: the system's trusted roots. |
| `settings.emailAttribute` | string or null | no | Default `mail`. |
| `settings.enabled` | boolean | no | Whether the sign-in form offers it. Default true. |
| `settings.groupAttribute` | string or null | no | An attribute of the person's entry that lists their groups, e.g. `memberOf`. |
| `settings.groupBaseDn` | string or null | no | Where to search for groups that name the person. |
| `settings.groupFilter` | string or null | no | The group search, with `{dn}` and `{username}` (default `(member={dn})`). |
| `settings.groupNameAttribute` | string or null | no | The group attribute that holds the group's name (default `cn`). |
| `settings.idAttribute` | string or null | no | The entry's stable id (default `entryUUID`; `objectGUID` is read as hex). |
| `settings.name` | string | yes | What the sign-in form calls it (1 to 60 characters). |
| `settings.nameAttribute` | string or null | no | Default `cn`. |
| `settings.startTls` | boolean | no | Upgrade an `ldap://` connection to TLS before binding. Default false; needed for an `ldap://` address. |
| `settings.url` | string | yes | `ldaps://host[:port]`, or `ldap://host[:port]` with `startTls`. Plain LDAP is refused. |
| `settings.userFilter` | string or null | no | Finds the person's entry under `baseDn`, with `{username}`, e.g. `(userPrincipalName={username}@example.org)`. Empty: the entry is the bind DN itself. |
| `settings.usernameAttribute` | string or null | no | Default `uid`. |
| `username` | string | yes | The test person's username. |

```json
{
  "settings": {
    "name": "Head office directory",
    "url": "ldaps://ldap.example.invalid",
    "bindTemplate": "uid={username},ou=people,dc=acme,dc=example"
  },
  "username": "ada",
  "password": "<password>"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/sign-in/directories/check" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"settings":{"name":"Head office directory","url":"ldaps://ldap.example.invalid","bindTemplate":"uid={username},ou=people,dc=acme,dc=example"},"username":"ada","password":"<password>"}'
```

**TypeScript:**

```ts
const result = await client.request("check_directory", { body /* the request body above */ });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "ok": false,
  "problem": "unreachable",
  "message": "nothing answered at this address: failed to lookup address information: nodename nor servname provided, or not known",
  "entry": null
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `store_unavailable` |

### `PUT /api/v1/identity/sign-in/local-accounts`

Turns sign-in with local accounts on or off. Turning it off is refused while nothing else would let people sign in, and for someone signed in with a local account. Turning it off also ends every password session. Needs `platform.security.manage`; audited.

**Operation ID:** `set_local_accounts`

**Needs:** `platform.security.manage`; audited.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `enabled` | boolean | yes | Allow sign-in with local accounts. |

```json
{
  "enabled": true
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/identity/sign-in/local-accounts" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"enabled":true}'
```

**TypeScript:**

```ts
const result = await client.request("set_local_accounts", { body: { enabled: true } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "enabled": true,
  "ready": 0,
  "pending": 0
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `409` | `approval_invalid`, `approval_required`, `mfa_unavailable`, `would_lock_out` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/sign-in/providers`

Adds an identity provider; it is checked and applied at once. Needs `platform.security.manage` (and an approval where the policy asks for one); audited.

**Operation ID:** `create_identity_provider`

**Needs:** `platform.security.manage` (and an approval where the policy asks for one); audited.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `audiences` | list of string | yes | The API's identifiers at the provider (at least one); a token must name one in `aud`. |
| `authorizedParties` | list of string | no | When not empty, a token's `azp` (the client it was issued to) must be one of these. |
| `clientId` | string or null | no | The client the browser signs in with. Leave it out to accept the provider's tokens without offering it on the sign-in page. |
| `enabled` | boolean | no | Whether tokens from it are accepted. Default true. |
| `groupsClaim` | string or null | no | The claim that lists the person's groups. Default `groups`. |
| `issuer` | string | yes | Its issuer URL: `https://`, or plain `http://` only to this computer. A trailing `/` is removed. |
| `mfaAcr` | list of string | no | `acr` values that count as multi-factor sign-in. Default none. |
| `mfaAmr` | list of string or null | no | `amr` values that count as multi-factor sign-in. Left out: `mfa`, `otp`, `hwk`; an empty list counts none. |
| `name` | string | yes | What the sign-in page calls it (1 to 60 characters). |
| `scopes` | list of string | no | Scopes the browser sign-in asks for; must include `openid`. Empty: `openid`, `profile`, `email`. |
| `usernameClaim` | string or null | no | The claim read as the username. Default `preferred_username`. |

```json
{
  "name": "Company sign-in",
  "issuer": "https://login.example.invalid/realms/acme",
  "audiences": [
    "apelora"
  ],
  "clientId": "apelora-console",
  "scopes": [
    "openid",
    "profile",
    "email"
  ],
  "groupsClaim": "groups",
  "enabled": false
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/sign-in/providers" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"Company sign-in","issuer":"https://login.example.invalid/realms/acme","audiences":["apelora"],"clientId":"apelora-console","scopes":["openid","profile","email"],"groupsClaim":"groups","enabled":false}'
```

**TypeScript:**

```ts
const result = await client.request("create_identity_provider", { body /* the request body above */ });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "4fe77927-68a0-423d-8cd8-3c24675a2f49",
  "source": "console",
  "name": "Company sign-in",
  "issuer": "https://login.example.invalid/realms/acme",
  "audiences": [
    "apelora"
  ],
  "clientId": "apelora-console",
  "scopes": [
    "openid",
    "profile",
    "email"
  ],
  "groupsClaim": "groups",
  "usernameClaim": "preferred_username",
  "mfaAmr": [
    "mfa",
    "otp",
    "hwk"
  ],
  "mfaAcr": [],
  "authorizedParties": [],
  "enabled": false,
  "reachable": false,
  "error": null,
  "updatedBy": "token:docs-verifier"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `409` | `already_exists`, `approval_invalid`, `approval_required`, `conflict` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `PUT /api/v1/identity/sign-in/providers/{id}`

Changes a provider saved in the Console. Needs `platform.security.manage`; audited.

**Operation ID:** `update_identity_provider`

**Needs:** `platform.security.manage`; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Provider id |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `audiences` | list of string | yes | The API's identifiers at the provider (at least one); a token must name one in `aud`. |
| `authorizedParties` | list of string | no | When not empty, a token's `azp` (the client it was issued to) must be one of these. |
| `clientId` | string or null | no | The client the browser signs in with. Leave it out to accept the provider's tokens without offering it on the sign-in page. |
| `enabled` | boolean | no | Whether tokens from it are accepted. Default true. |
| `groupsClaim` | string or null | no | The claim that lists the person's groups. Default `groups`. |
| `issuer` | string | yes | Its issuer URL: `https://`, or plain `http://` only to this computer. A trailing `/` is removed. |
| `mfaAcr` | list of string | no | `acr` values that count as multi-factor sign-in. Default none. |
| `mfaAmr` | list of string or null | no | `amr` values that count as multi-factor sign-in. Left out: `mfa`, `otp`, `hwk`; an empty list counts none. |
| `name` | string | yes | What the sign-in page calls it (1 to 60 characters). |
| `scopes` | list of string | no | Scopes the browser sign-in asks for; must include `openid`. Empty: `openid`, `profile`, `email`. |
| `usernameClaim` | string or null | no | The claim read as the username. Default `preferred_username`. |

```json
{
  "name": "Company sign-in",
  "issuer": "https://login.example.invalid/realms/acme",
  "audiences": [
    "apelora"
  ],
  "clientId": "apelora-console",
  "scopes": [
    "openid",
    "profile",
    "email",
    "groups"
  ],
  "groupsClaim": "groups",
  "enabled": false
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/identity/sign-in/providers/4fe77927-68a0-423d-8cd8-3c24675a2f49" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"Company sign-in","issuer":"https://login.example.invalid/realms/acme","audiences":["apelora"],"clientId":"apelora-console","scopes":["openid","profile","email","groups"],"groupsClaim":"groups","enabled":false}'
```

**TypeScript:**

```ts
const result = await client.request("update_identity_provider", { params: { id: "4fe77927-68a0-423d-8cd8-3c24675a2f49" }, body /* the request body above */ });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "4fe77927-68a0-423d-8cd8-3c24675a2f49",
  "source": "console",
  "name": "Company sign-in",
  "issuer": "https://login.example.invalid/realms/acme",
  "audiences": [
    "apelora"
  ],
  "clientId": "apelora-console",
  "scopes": [
    "openid",
    "profile",
    "email",
    "groups"
  ],
  "groupsClaim": "groups",
  "usernameClaim": "preferred_username",
  "mfaAmr": [
    "mfa",
    "otp",
    "hwk"
  ],
  "mfaAcr": [],
  "authorizedParties": [],
  "enabled": false,
  "reachable": false,
  "error": null,
  "updatedBy": "token:docs-verifier"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `already_exists`, `approval_invalid`, `approval_required`, `conflict`, `mfa_unavailable`, `would_lock_out` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/identity/sign-in/providers/{id}`

Removes a provider saved in the Console: people stop being able to sign in with it. Its name must be typed again. Needs `platform.security.manage`; audited.

**Operation ID:** `delete_identity_provider`

**Needs:** `platform.security.manage`; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Provider id |
| `confirm` | query | string | yes | — | The provider's name again. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/identity/sign-in/providers/4fe77927-68a0-423d-8cd8-3c24675a2f49?confirm=Company+sign-in" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("delete_identity_provider", { params: { id: "4fe77927-68a0-423d-8cd8-3c24675a2f49" }, query: { confirm: "Company sign-in" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `confirmation_mismatch`, `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `approval_invalid`, `approval_required`, `mfa_unavailable`, `would_lock_out` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/sign-ins`

Everyone's Apelora sessions open now (or one person's). Needs `user.manage` on the platform.

**Operation ID:** `sign_ins`

**Needs:** `user.manage` on the platform.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `user` | query | string (uuid) | no | — | Only this person's. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/sign-ins" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**With options** (`user`):

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/sign-ins?user=b0cd2b63-27c1-404c-ae36-ad424f6282de" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("sign_ins", { query: { user: "b0cd2b63-27c1-404c-ae36-ad424f6282de" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "items": [
    {
      "id": "889c92d3-68a5-49d1-ace5-95df96e6bcf5",
      "userId": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
      "person": "ada",
      "method": "password",
      "createdAt": "2027-01-02T13:59:34.262708Z",
      "lastUsedAt": "2027-01-02T13:59:34.262708Z",
      "expiresAt": "2027-01-02T21:59:34.262708Z",
      "endsAt": "2027-01-02T14:59:34.262708Z",
      "current": false
    },
    {
      "id": "04abaa03-ee38-49c9-b4f4-45aff3e10e76",
      "userId": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
      "person": "ada",
      "method": "password",
      "createdAt": "2027-01-02T13:59:34.056859Z",
      "lastUsedAt": "2027-01-02T13:59:34.056859Z",
      "expiresAt": "2027-01-02T21:59:34.056859Z",
      "endsAt": "2027-01-02T14:59:34.056859Z",
      "current": false
    }
  ],
  "credential": "api-token",
  "idleSecs": 3600,
  "absoluteSecs": 28800
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/identity/sign-ins/{id}`

Ends anyone's session. Needs `user.manage` on the platform.

**Operation ID:** `end_sign_in`

**Needs:** `user.manage` on the platform.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Session id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/identity/sign-ins/04abaa03-ee38-49c9-b4f4-45aff3e10e76" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("end_sign_in", { params: { id: "04abaa03-ee38-49c9-b4f4-45aff3e10e76" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/tenancy`

Organisations, projects and environments the caller can see, with quotas, use and each environment's Incus project as Incus reports it. Needs `organization.view` or `project.view` somewhere (or `quota.manage`).

**Operation ID:** `tenancy`

**Needs:** `organization.view` or `project.view` somewhere (or `quota.manage`).

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/tenancy" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("tenancy", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "source": {
    "provider": "mock",
    "observedAt": "2027-01-02T13:59:32.532489Z"
  },
  "adminConfigured": true,
  "baseline": {
    "features.images": "false",
    "features.networks": "false",
    "features.profiles": "true",
    "features.storage.buckets": "true",
    "features.storage.volumes": "true",
    "restricted": "true",
    "restricted.backups": "allow",
    "restricted.cluster.target": "allow",
    "restricted.containers.interception": "block",
    "restricted.containers.lowlevel": "block",
    "restricted.containers.nesting": "block",
    "restricted.containers.privilege": "unprivileged",
    "restricted.devices.disk": "managed",
    "restricted.devices.gpu": "block",
    "restricted.devices.infiniband": "block",
    "restricted.devices.nic": "managed",
    "restricted.devices.pci": "block",
    "restricted.devices.proxy": "block",
    "restricted.devices.unix-block": "block",
    "restricted.devices.unix-char": "block",
    "restricted.devices.unix-hotplug": "block",
    "restricted.devices.usb": "block",
    "restricted.networks.zones": "block",
    "restricted.snapshots": "allow",
    "restricted.virtual-machines.lowlevel": "block"
  },
  "organizations": [
    {
      "id": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
      "slug": "acme",
      "name": "Acme Corporation",
      "quota": null,
      "usage": {
        "instances": 0,
        "cpu": 0,
        "memoryBytes": 0,
        "diskBytes": 0
      },
      "canSetQuota": true,
      "projects": [
        {
          "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
          "slug": "shop",
          "name": "Online shop",
          "quota": {
            "instances": 20,
            "cpu": 16,
            "memoryGib": 64,
            "diskGib": 500
          },
          "usage": {
            "instances": 0,
            "cpu": 0,
            "memoryBytes": 0,
            "diskBytes": 0
          },
          "canSetQuota": true,
          "environments": [
            {
              "id": "692fd24c-da02-4801-b5d4-9818fd882154",
              "slug": "production",
              "name": "Production",
              "kind": "production",
              "incusProject": "shop-prod",
              "incusState": "created",
              "incusDetail": "Incus project shop-prod created by Apelora with the baseline restrictions",
              "checkedAt": "2027-01-02T13:59:32.518653Z",
              "quota": null,
              "effective": {
                "instances": 20,
                "cpu": 16,
                "memoryGib": 64,
                "diskGib": 500
              },
              "apeloraLimits": {
                "limits.cpu": "16",
                "limits.disk": "500GiB",
                "limits.instances": "20",
                "limits.memory": "64GiB"
              },
              "incus": {
                "restrictions": {
                  "features.images": "false",
                  "features.networks": "false",
                  "features.profiles": "true",
                  "features.storage.buckets": "true",
                  "features.storage.volumes": "true",
                  "restricted": "true",
                  "restricted.backups": "allow",
                  "restricted.cluster.target": "allow",
                  "restricted.containers.interception": "block",
                  "restricted.containers.lowlevel": "block",
                  "restricted.containers.nesting": "block",
                  "restricted.containers.privilege": "unprivileged",
                  "restricted.devices.disk": "managed",
                  "restricted.devices.gpu": "block",
                  "restricted.devices.infiniband": "block",
                  "restricted.devices.nic": "managed",
                  "restricted.devices.pci": "block",
                  "restricted.devices.proxy": "block",
                  "restricted.devices.unix-block": "block",
                  "restricted.devices.unix-char": "block",
                  "restricted.devices.unix-hotplug": "block",
                  "restricted.devices.usb": "block",
                  "restricted.networks.zones": "block",
                  "restricted.snapshots": "allow",
                  "restricted.virtual-machines.lowlevel": "block"
                },
                "limits": {
                  "limits.cpu": "16",
                  "limits.disk": "500GiB",
                  "limits.instances": "20",
                  "limits.memory": "64GiB"
                },
                "usage": {
                  "instances": {
                    "used": 0,
                    "limit": 20
                  },
                  "cpu": {
                    "used": 0,
                    "limit": 16
                  },
                  "memory": {
                    "used": 0,
                    "limit": 68719476736
                  },
                  "disk": {
                    "used": 0,
                    "limit": 536870912000
                  }
                }
              },
              "incusError": null,
              "findings": [],
              "canSetQuota": true,
              "canPrepare": true
            },
            {
              "id": "8e243867-e86f-4e66-9448-f28e6aa79ca6",
              "slug": "staging",
              "name": "Staging",
              "kind": "staging",
              "incusProject": "acme-shop-staging",
              "incusState": "created",
              "incusDetail": "Incus project acme-shop-staging created by Apelora with the baseline restrictions",
              "checkedAt": "2027-01-02T13:59:32.521543Z",
              "quota": null,
              "effective": {
                "instances": 20,
                "cpu": 16,
                "memoryGib": 64,
                "diskGib": 500
              },
              "apeloraLimits": {
                "limits.cpu": "16",
                "limits.disk": "500GiB",
                "limits.instances": "20",
                "limits.memory": "64GiB"
              },
              "incus": {
                "restrictions": {
                  "features.images": "false",
                  "features.networks": "false",
                  "features.profiles": "true",
                  "features.storage.buckets": "true",
                  "features.storage.volumes": "true",
                  "restricted": "true",
                  "restricted.backups": "allow",
                  "restricted.cluster.target": "allow",
                  "restricted.containers.interception": "block",
                  "restricted.containers.lowlevel": "block",
                  "restricted.containers.nesting": "block",
                  "restricted.containers.privilege": "unprivileged",
                  "restricted.devices.disk": "managed",
                  "restricted.devices.gpu": "block",
                  "restricted.devices.infiniband": "block",
                  "restricted.devices.nic": "managed",
                  "restricted.devices.pci": "block",
                  "restricted.devices.proxy": "block",
                  "restricted.devices.unix-block": "block",
                  "restricted.devices.unix-char": "block",
                  "restricted.devices.unix-hotplug": "block",
                  "restricted.devices.usb": "block",
                  "restricted.networks.zones": "block",
                  "restricted.snapshots": "allow",
                  "restricted.virtual-machines.lowlevel": "block"
                },
                "limits": {
                  "limits.cpu": "16",
                  "limits.disk": "500GiB",
                  "limits.instances": "20",
                  "limits.memory": "64GiB"
                },
                "usage": {
                  "instances": {
                    "used": 0,
                    "limit": 20
                  },
                  "cpu": {
                    "used": 0,
                    "limit": 16
                  },
                  "memory": {
                    "used": 0,
                    "limit": 68719476736
                  },
                  "disk": {
                    "used": 0,
                    "limit": 536870912000
                  }
                }
              },
              "incusError": null,
              "findings": [],
              "canSetQuota": true,
              "canPrepare": true
            }
          ]
        }
      ]
    },
    {
      "id": "00000000-0000-0000-0000-000000000001",
      "slug": "default",
      "name": "Default",
      "quota": null,
      "usage": {
        "instances": 0,
        "cpu": 0,
        "memoryBytes": 0,
        "diskBytes": 0
      },
      "canSetQuota": true,
      "projects": [
        {
          "id": "00000000-0000-0000-0000-000000000002",
          "slug": "default",
          "name": "Default",
          "quota": null,
          "usage": {
            "instances": 0,
            "cpu": 0,
            "memoryBytes": 0,
            "diskBytes": 0
          },
          "canSetQuota": true,
          "environments": [
            {
              "id": "00000000-0000-0000-0000-000000000003",
              "slug": "default",
              "name": "Default",
              "kind": "other",
              "incusProject": "apelora",
              "incusState": "pending",
              "incusDetail": "a project the control plane is set to deploy into, set up by whoever runs Apelora; Prepare Incus project checks it and adopts it",
              "checkedAt": null,
              "quota": null,
              "effective": {
                "instances": null,
                "cpu": null,
                "memoryGib": null,
                "diskGib": null
              },
              "apeloraLimits": {},
              "incus": {
                "restrictions": {
                  "restricted": "true",
                  "restricted.cluster.target": "allow",
                  "restricted.snapshots": "allow"
                },
                "limits": {},
                "usage": {
                  "instances": {
                    "used": 0,
                    "limit": null
                  },
                  "cpu": {
                    "used": 0,
                    "limit": null
                  },
                  "memory": {
                    "used": 0,
                    "limit": null
                  },
                  "disk": {
                    "used": 0,
                    "limit": null
                  }
                }
              },
              "incusError": null,
              "findings": [
                {
                  "severity": "warning",
                  "key": "restricted.backups",
                  "message": "restricted.backups is block: Apelora needs allow (exports of volume backups)"
                },
                {
                  "severity": "info",
                  "key": "images.auto_update_cached",
                  "message": "images.auto_update_cached is not false: Incus keeps signing in to registries with the account an image was fetched with, also after the account was replaced or removed"
                }
              ],
              "canSetQuota": true,
              "canPrepare": true
            }
          ]
        }
      ]
    }
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/users`

People who have signed in, as far as the caller may see them: everyone for a platform administrator, otherwise those with a role in the caller's scopes. Needs `user.view`.

**Operation ID:** `users`

**Needs:** `user.view`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/users" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("users", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "items": [
    {
      "id": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
      "username": "ada",
      "email": "ada@example.org",
      "displayName": "Ada Lovelace",
      "issuer": "apelora:local",
      "createdAt": "2027-01-02T13:59:32.553683Z",
      "lastSeenAt": "2027-01-02T13:59:32.971682Z",
      "disabled": false
    },
    {
      "id": "015a3d87-37da-4f3b-a34a-ad94b1cb60dc",
      "username": "grace",
      "email": "grace@example.org",
      "displayName": "Grace Hopper",
      "issuer": "apelora:local",
      "createdAt": "2027-01-02T13:59:32.980537Z",
      "lastSeenAt": "2027-01-02T13:59:33.386383Z",
      "disabled": false
    }
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/users/{user}/disable`

Disables a person: their tokens and Apelora sessions stop working at once. Needs `user.manage`.

**Operation ID:** `disable_user`

**Needs:** `user.manage`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `user` | path | string (uuid) | yes | — | User id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/users/9d889bbc-fdf0-48a2-ab40-7b994b617c47/disable" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("disable_user", { params: { user: "9d889bbc-fdf0-48a2-ab40-7b994b617c47" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `last_super_admin`, `self_lockout` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/identity/users/{user}/enable`

Re-enables a person. Needs `user.manage`.

**Operation ID:** `enable_user`

**Needs:** `user.manage`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `user` | path | string (uuid) | yes | — | User id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/identity/users/9d889bbc-fdf0-48a2-ab40-7b994b617c47/enable" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("enable_user", { params: { user: "9d889bbc-fdf0-48a2-ab40-7b994b617c47" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `last_super_admin`, `self_lockout` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/identity/users/lookup`

Finds one person by exact user name or e-mail so a role can be given to them. Someone who has never signed in does not exist yet. Needs `role.assign` or `group.manage`.

**Operation ID:** `lookup_user`

**Needs:** `role.assign` or `group.manage`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `q` | query | string | yes | — | Exact user name or e-mail address. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/identity/users/lookup?q=ada" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("lookup_user", { query: { q: "ada" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
      "username": "ada",
      "email": "ada@example.org",
      "displayName": "Ada Lovelace",
      "issuer": "apelora:local",
      "createdAt": "2027-01-02T13:59:32.553683Z",
      "lastSeenAt": "2027-01-02T13:59:32.971682Z",
      "disabled": false
    }
  ]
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

### `PUT /api/v1/me/password`

Changes the caller's own password (local accounts only). Every other session of theirs is revoked; the one making the request stays. Counts towards the account's lock like a sign-in.

**Operation ID:** `change_password`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `current` | string | yes | The current password. |
| `new` | string | yes | The new password: 12 to 128 characters. |

```json
{
  "current": "<current password>",
  "new": "<new password>"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/me/password" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Content-Type: application/json" \
  --data-raw '{"current":"<current password>","new":"<new password>"}'
```

**TypeScript:**

```ts
await client.request("change_password", { body: { current: "<current password>", new: "<new password>" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request`, `weak_password`, `wrong_password` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `personal_token_refused`, `account_disabled`, `forbidden` |
| `409` | `account_locked`, `not_a_local_account` |
| `429` | `rate_limited` |
| `500` | `internal`, `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/me/second-factor`

Whether the caller's local account has a second factor.

**Operation ID:** `second_factor`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/me/second-factor" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("second_factor", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "enabled": true,
  "since": "2027-01-02T13:59:53.152313Z",
  "recoveryCodes": 10
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden` |
| `409` | `not_a_local_account` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `POST /api/v1/me/second-factor`

Starts setting up a second factor for the caller's local account: returns the secret for the authenticator app. Nothing changes at sign-in until a code from the app is confirmed; asking again makes a new secret.

**Operation ID:** `start_second_factor`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `password` | string | yes | The current password. |

```json
{
  "password": "<password>"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/me/second-factor" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"password":"<password>"}'
```

**TypeScript:**

```ts
const result = await client.request("start_second_factor", { body: { password: "<password>" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "secret": "<secret, shown once>",
  "uri": "otpauth://totp/Apelora:<username>?secret=<secret, shown once>&issuer=Apelora"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request`, `wrong_password` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `personal_token_refused`, `account_disabled`, `forbidden` |
| `409` | `account_locked`, `not_a_local_account`, `second_factor_on` |
| `429` | `rate_limited` |
| `500` | `internal`, `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/me/second-factor/confirm`

Finishes setting up the second factor with a code from the app. From now on sign-in asks for a code. Returns ten recovery codes, shown once. The caller's other sessions end; this one counts as multi-factor, unless an identity provider here reports a second factor: then only that one counts for access policies.

**Operation ID:** `confirm_second_factor`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `code` | string | yes | The six digits the app shows, or (to remove the second factor) a recovery code. |
| `password` | string | yes | The current password. |

```json
{
  "password": "<password>",
  "code": "<six digits from the app>"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/me/second-factor/confirm" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"password":"<password>","code":"<six digits from the app>"}'
```

**TypeScript:**

```ts
const result = await client.request("confirm_second_factor", { body: { password: "<password>", code: "<six digits from the app>" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "recoveryCodes": [
    "<recovery code, shown once>",
    "<recovery code, shown once>",
    "<recovery code, shown once>",
    "<recovery code, shown once>"
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request`, `wrong_code`, `wrong_password` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `personal_token_refused`, `account_disabled`, `forbidden` |
| `409` | `account_locked`, `not_a_local_account`, `second_factor_off`, `second_factor_on` |
| `429` | `rate_limited` |
| `500` | `internal`, `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/me/second-factor/remove`

Removes the caller's second factor, with the password and a code from the app or a recovery code. Sign-in then needs the password only. The caller's other sessions end, and this one no longer counts as multi-factor. Refused while an access policy needs it as the last multi-factor sign-in (`mfa_unavailable`).

**Operation ID:** `remove_second_factor`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `code` | string | yes | The six digits the app shows, or (to remove the second factor) a recovery code. |
| `password` | string | yes | The current password. |

```json
{
  "password": "<password>",
  "code": "<six digits, or a recovery code>"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/me/second-factor/remove" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Content-Type: application/json" \
  --data-raw '{"password":"<password>","code":"<six digits, or a recovery code>"}'
```

**TypeScript:**

```ts
await client.request("remove_second_factor", { body: { password: "<password>", code: "<six digits, or a recovery code>" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request`, `wrong_code`, `wrong_password` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `personal_token_refused`, `account_disabled`, `forbidden` |
| `409` | `account_locked`, `mfa_unavailable`, `not_a_local_account`, `second_factor_off` |
| `429` | `rate_limited` |
| `500` | `internal`, `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/me/sign-ins`

Your Apelora sessions open now (password and directory sign-ins), most recently used first. Sign-ins with an identity provider's token are not sessions and are not listed.

**Operation ID:** `my_sign_ins`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/me/sign-ins" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("my_sign_ins", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "items": [
    {
      "id": "889c92d3-68a5-49d1-ace5-95df96e6bcf5",
      "userId": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
      "person": "ada",
      "method": "password",
      "createdAt": "2027-01-02T13:59:34.262708Z",
      "lastUsedAt": "2027-01-02T13:59:34.262708Z",
      "expiresAt": "2027-01-02T21:59:34.262708Z",
      "endsAt": "2027-01-02T14:59:34.262708Z",
      "current": false
    },
    {
      "id": "04abaa03-ee38-49c9-b4f4-45aff3e10e76",
      "userId": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
      "person": "ada",
      "method": "password",
      "createdAt": "2027-01-02T13:59:34.056859Z",
      "lastUsedAt": "2027-01-02T13:59:34.056859Z",
      "expiresAt": "2027-01-02T21:59:34.056859Z",
      "endsAt": "2027-01-02T14:59:34.056859Z",
      "current": false
    }
  ],
  "credential": "session",
  "idleSecs": 3600,
  "absoluteSecs": 28800
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `people_only`, `account_disabled`, `forbidden` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/me/sign-ins/{id}`

Ends one of your sessions (signs that browser out). Another person's answers 404.

**Operation ID:** `end_my_sign_in`

**Needs:** a signed-in caller; the server decides what that caller may see.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Session id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/me/sign-ins/889c92d3-68a5-49d1-ace5-95df96e6bcf5" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("end_my_sign_in", { params: { id: "889c92d3-68a5-49d1-ace5-95df96e6bcf5" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `people_only`, `account_disabled`, `forbidden` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/me/tokens`

Your personal tokens (live ones, and those that ended in the last 30 days), newest first. Any signed-in person.

**Operation ID:** `my_tokens`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/me/tokens" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("my_tokens", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "0cf0496c-bd81-4b4f-ba08-bf0c227006af",
      "name": "laptop-cli",
      "userId": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
      "owner": "ada",
      "state": "active",
      "createdAt": "2027-01-02T13:59:34.30695Z",
      "expiresAt": "2027-02-01T13:59:34.30695Z",
      "lastUsedAt": null,
      "revokedAt": null,
      "revokedBy": null,
      "rotatedFrom": null,
      "successor": null,
      "current": false
    }
  ],
  "limit": 20
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `people_only`, `account_disabled`, `forbidden` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `POST /api/v1/me/tokens`

Creates a personal token, shown only in this response. It acts as you with whatever you hold when it is used, and never opens terminal sessions or makes other credentials. Needs a sign-in (not a personal token); 1–365 days, no default; at most 20 live tokens.

**Operation ID:** `create_my_token`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `expiresInDays` | integer or null | no | 1–365 days; required. |
| `name` | string | yes | What it is for, e.g. "laptop backup script". |

```json
{
  "name": "laptop-cli",
  "expiresInDays": 30
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/me/tokens" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"laptop-cli","expiresInDays":30}'
```

**TypeScript:**

```ts
const result = await client.request("create_my_token", { body: { name: "laptop-cli", expiresInDays: 30 } });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "token": "<token, shown once>",
  "info": {
    "id": "0cf0496c-bd81-4b4f-ba08-bf0c227006af",
    "name": "laptop-cli",
    "userId": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
    "owner": "ada",
    "state": "active",
    "createdAt": "2027-01-02T13:59:34.30695Z",
    "expiresAt": "2027-02-01T13:59:34.30695Z",
    "lastUsedAt": null,
    "revokedAt": null,
    "revokedBy": null,
    "rotatedFrom": null,
    "successor": null,
    "current": false
  }
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `people_only`, `personal_token_refused`, `account_disabled`, `forbidden` |
| `409` | `too_many_tokens` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/me/tokens/{id}`

Revokes one of your live tokens; it stops working at once. Another person's token answers 404.

**Operation ID:** `revoke_my_token`

**Needs:** a signed-in caller; the server decides what that caller may see.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Token id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/me/tokens/31e63225-df42-44d9-9a88-4e666741a003" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("revoke_my_token", { params: { id: "31e63225-df42-44d9-9a88-4e666741a003" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `people_only`, `account_disabled`, `forbidden` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/me/tokens/{id}/rotate`

Rotates one of your live tokens: a successor with the same name (shown only in this response), and the old token keeps working for the overlap (0–1440 minutes, 60 by default), then expires. A token is rotated once; rotate its successor next time.

**Operation ID:** `rotate_my_token`

**Needs:** a signed-in caller; the server decides what that caller may see.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Token id |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `expiresInDays` | integer or null | no | The successor's lifetime, 1–365 days; the old token's lifetime when omitted. |
| `overlapMinutes` | integer or null | no | How long the old token keeps working, 0–1440 minutes; 60 when omitted. |

```json
{
  "expiresInDays": 30,
  "overlapMinutes": 60
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/me/tokens/0cf0496c-bd81-4b4f-ba08-bf0c227006af/rotate" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"expiresInDays":30,"overlapMinutes":60}'
```

**TypeScript:**

```ts
const result = await client.request("rotate_my_token", { params: { id: "0cf0496c-bd81-4b4f-ba08-bf0c227006af" }, body: { expiresInDays: 30, overlapMinutes: 60 } });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "token": "<token, shown once>",
  "info": {
    "id": "31e63225-df42-44d9-9a88-4e666741a003",
    "name": "laptop-cli",
    "userId": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
    "owner": "ada",
    "state": "active",
    "createdAt": "2027-01-02T13:59:34.334758Z",
    "expiresAt": "2027-02-01T13:59:34.334758Z",
    "lastUsedAt": null,
    "revokedAt": null,
    "revokedBy": null,
    "rotatedFrom": "0cf0496c-bd81-4b4f-ba08-bf0c227006af",
    "successor": null,
    "current": false
  },
  "previous": {
    "id": "0cf0496c-bd81-4b4f-ba08-bf0c227006af",
    "name": "laptop-cli",
    "userId": "b0cd2b63-27c1-404c-ae36-ad424f6282de",
    "owner": "ada",
    "state": "rotating",
    "createdAt": "2027-01-02T13:59:34.30695Z",
    "expiresAt": "2027-01-02T14:59:34.334758Z",
    "lastUsedAt": null,
    "revokedAt": null,
    "revokedBy": null,
    "rotatedFrom": null,
    "successor": "31e63225-df42-44d9-9a88-4e666741a003",
    "current": false
  }
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `people_only`, `personal_token_refused`, `account_disabled`, `forbidden` |
| `404` | `not_found` |
| `409` | `already_rotated`, `too_many_tokens` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

