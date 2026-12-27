---
title: Deployment API
section: api
slug: deployment
order: 3
label: Deployment
source: packages/api-client/openapi.json
summary: Single instances, moves and the job queue.
---
Creating, changing, moving and deleting single instances, and the jobs that carry out those changes and deployments: list, follow, cancel and retry. This page lists 10 operations.

Set variables in the [API overview](/docs/api/overview/). Download [OpenAPI](/assets/api/openapi.json).

## Operations

| Operation | What it does |
|---|---|
| [`POST /api/v1/instances`](#post-apiv1instances) | Queues creation of an instance. |
| [`DELETE /api/v1/instances/{project}/{name}`](#delete-apiv1instancesprojectname) | Queues deletion of an Apelora instance (stopped first if running). |
| [`GET /api/v1/instances/{project}/{name}/move`](#get-apiv1instancesprojectnamemove) | Dry run of moving an instance to another member: whether it keeps running, what it copies, what blocks it. |
| [`POST /api/v1/instances/{project}/{name}/move`](#post-apiv1instancesprojectnamemove) | Moves an Apelora instance to another member, after the check runs again and its name is typed: live when it can, otherwise only with `allowStop`, copying its volumes there. |
| [`POST /api/v1/instances/{project}/{name}/state`](#post-apiv1instancesprojectnamestate) | Queues starting or stopping an Apelora instance. |
| [`GET /api/v1/jobs`](#get-apiv1jobs) | Jobs newest first, filtered by status, kind and application and paged with `after`. |
| [`GET /api/v1/jobs/{id}`](#get-apiv1jobsid) | A queued job and its progress. |
| [`POST /api/v1/jobs/{id}/cancel`](#post-apiv1jobsidcancel) | Cancels a job. |
| [`GET /api/v1/jobs/{id}/detail`](#get-apiv1jobsiddetail) | A job with its attempts (worker, timings, outcome, error and the Incus operations each started), who queued it, its request id, and the jobs linked to it (retries, and other jobs the same request queued). |
| [`POST /api/v1/jobs/{id}/retry`](#post-apiv1jobsidretry) | Queues a new job that repeats a failed one, linked to it (`retryOf`); the failed job is kept unchanged as evidence. |

## Details

### `POST /api/v1/instances`

Queues creation of an instance. Needs `deploy`. Apelora marks it as its own; only such instances can later be stopped or deleted through Apelora.

**Operation ID:** `create_instance`

**Needs:** `deploy`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `Idempotency-Key` | header | string | no | — | Makes the request safe to repeat |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `architectures` | list of string | no | Architectures the image is known to run on, as Incus names them (`x86_64`, `aarch64`, …); empty allows any. Checked against the cluster before creating and against the instance Incus created. With a fingerprint, the image's own architecture must be one of them, or the request is refused with `image_architecture_mismatch`; empty, the image's own is used. |
| `config` | object | no | Extra instance config; keys under `user.apelora.` are reserved. |
| `config.<key>` | string | no | Any key. |
| `kind` | one of `container`, `virtual-machine`, `unknown` | yes | `container` (system or OCI) or `virtual-machine`. |
| `name` | string | yes | The instance's name: 1 to 63 letters, digits and hyphens, starting with a letter. |
| `network` | object or null | no | — |
| `network.acl` | string | yes | The module's network ACL. |
| `network.network` | string | yes | The application's network. |
| `network.uplink` | string | yes | Uplink network the application network is created on. |
| `owner` | object or null | no | — |
| `owner.application` | string | yes | The application's name. |
| `owner.module` | string | yes | The module's id in the design. |
| `owner.replica` | integer | no | The replica number, from 1. |
| `packages` | list of string | no | Extra packages, by name, that Apelora installs inside the running instance with its distribution's package manager. System containers and virtual machines only. Packages are only added: one left out later stays until the instance is rebuilt. |
| `profiles` | list of string | no | Profiles to apply, in order; empty applies the project's `default` profile. A caller may name only `default`. |
| `project` | string | yes | The Incus project to create it in. |
| `rootPool` | string or null | no | The pool of the root disk when it is not the one the project's profile gives: the shared pool for a module that restarts on another member after a failure. Set by the control plane from the module's volume classes, never by a caller. |
| `secrets` | list of object | no | Secrets of the application this instance gets as files in `/etc/apelora/secrets`, written before it starts. Containers of an application only. |
| `secrets[].file` | string | yes | The file's name in `/etc/apelora/secrets`: letters, digits, `.`, `_` and `-`. |
| `secrets[].gid` | integer | no | The file's group. The group gets no access. |
| `secrets[].secret` | string | yes | The secret's name in the application. |
| `secrets[].uid` | integer | no | The user in the instance who may read it; nobody but root can otherwise. |
| `secrets[].version` | string or null | no | Which value the instance is made with. Set by the control plane, so that a replaced secret makes the instance outdated. |
| `source` | object | yes | The image it is built from. |
| `source.alias` | string | yes | Alias such as `debian/13` or, for OCI, `repository:tag`. Pin an OCI image by digest: `repository@sha256:<64 hex digits>`. |
| `source.fingerprint` | string or null | no | Pins a simplestreams image: the full SHA-256 fingerprint Incus gives it. The instance must then be built from exactly this image. |
| `source.protocol` | one of `simplestreams`, `oci` | yes | `simplestreams` for system-container and virtual-machine images, `oci` for application containers. |
| `source.server` | string | yes | Image server URL, e.g. a simplestreams server or an OCI registry. |
| `start` | boolean | no | Start the instance once created. |
| `volumes` | list of object | no | Persistent volumes, each created for this instance on the member it runs on. |
| `volumes[].class` | one of `data-local`, `data-replicated` | no | `data-local` (on its server's own disks; the default) or `data-replicated` (on the shared pool, so the module can restart on another server after a failure). |
| `volumes[].content` | one of `filesystem`, `block` | no | `filesystem` (mounted at `path`; the default) or `block` (a raw disk, for virtual machines). |
| `volumes[].name` | string | yes | Name in the design, e.g. `data`: lowercase letters, digits and `-`, at most 16. |
| `volumes[].owner` | object or null | no | — |
| `volumes[].path` | string or null | no | Where a filesystem volume is mounted inside the instance; none for a block volume. |
| `volumes[].pool` | string or null | no | The pool the class resolves to. Set by the control plane, never by a caller. |
| `volumes[].sizeMib` | integer | yes | The volume's size in MiB. |

```json
{
  "project": "apelora",
  "name": "tools-01",
  "kind": "container",
  "start": true,
  "source": {
    "protocol": "simplestreams",
    "server": "https://images.linuxcontainers.org",
    "alias": "debian/13"
  },
  "architectures": [
    "x86_64"
  ],
  "config": {
    "limits.cpu": "1",
    "limits.memory": "1GiB"
  }
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
# Generate once per distinct change; keep this value when retrying.
IDEMPOTENCY_KEY=$(uuidgen)
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/instances" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Idempotency-Key: $IDEMPOTENCY_KEY" \
  -H "Content-Type: application/json" \
  --data-raw '{"project":"apelora","name":"tools-01","kind":"container","start":true,"source":{"protocol":"simplestreams","server":"https://images.linuxcontainers.org","alias":"debian/13"},"architectures":["x86_64"],"config":{"limits.cpu":"1","limits.memory":"1GiB"}}'
```

**TypeScript:**

```ts
const result = await client.request("create_instance", { body /* the request body above */, idempotencyKey: newIdempotencyKey() });
```

**Response `202`** — Accepted: the work is queued; the response says how to follow it..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "jobId": "b07103ba-23b6-4bbf-9a3c-e24ad372eb0d",
  "created": true
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `project_not_allowed`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `image_architecture_mismatch`, `incus_project_exists`, `quota_exceeded` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `incus_project_not_ready`, `quota_unverifiable`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/instances/{project}/{name}`

Queues deletion of an Apelora instance (stopped first if running). Needs `deploy`.

**Operation ID:** `delete_instance`

**Needs:** `deploy`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `project` | path | string | yes | — | Incus project. |
| `name` | path | string | yes | — | Instance name. |
| `Idempotency-Key` | header | string | no | — | Makes the request safe to repeat |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
# Generate once per distinct change; keep this value when retrying.
IDEMPOTENCY_KEY=$(uuidgen)
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/instances/apelora/tools-01" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Idempotency-Key: $IDEMPOTENCY_KEY"
```

**TypeScript:**

```ts
const result = await client.request("delete_instance", { params: { project: "apelora", name: "tools-01" }, idempotencyKey: newIdempotencyKey() });
```

**Response `202`** — Accepted: the work is queued; the response says how to follow it..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "jobId": "0b1fc5bd-f29a-4cb3-9ad4-31c3be658fe3",
  "created": true
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `project_not_allowed`, `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/instances/{project}/{name}/move`

Dry run of moving an instance to another member: whether it keeps running, what it copies, what blocks it. Changes nothing. Needs `deploy` (or `instance.manage`).

**Operation ID:** `preview_instance_move`

**Needs:** `deploy` (or `instance.manage`).

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `project` | path | string | yes | — | Incus project. |
| `name` | path | string | yes | — | Instance name. |
| `target` | query | string | yes | — | The member to move to. |
| `allowStop` | query | boolean | no | — | Whether a short stop is acceptable when it cannot move while running. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/instances/default/mock-web-01/move?target=mock-member-03" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**With options** (`target`, `allowStop`):

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/instances/default/mock-vm-01/move?target=mock-member-03&allowStop=true" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("preview_instance_move", { params: { project: "default", name: "mock-web-01" }, query: { target: "mock-member-03", allowStop: true } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "source": {
    "provider": "mock",
    "observedAt": "2026-12-27T11:08:30.034606Z"
  },
  "plan": {
    "instance": "mock-web-01",
    "from": "mock-member-01",
    "to": "mock-member-03",
    "live": false,
    "stops": false,
    "volumes": [],
    "copyMib": 0,
    "blocked": [
      "mock-web-01 was not created by Apelora",
      "it would have to stop: a container cannot move while running; allow a short stop to move it"
    ],
    "notes": []
  }
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `project_not_allowed`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `database_not_configured`, `store_unavailable` |

### `POST /api/v1/instances/{project}/{name}/move`

Moves an Apelora instance to another member, after the check runs again and its name is typed: live when it can, otherwise only with `allowStop`, copying its volumes there. Queues an `instance.move` job. Needs `deploy` (or `instance.manage`); audited.

**Operation ID:** `move_instance`

**Needs:** `deploy` (or `instance.manage`); audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `project` | path | string | yes | — | Incus project. |
| `name` | path | string | yes | — | Instance name. |
| `Idempotency-Key` | header | string | no | — | Makes the request safe to repeat |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `allowStop` | boolean | no | Accept a short stop when it cannot move while running. |
| `confirm` | string | yes | The instance's name again, typed by the person moving it. |
| `target` | string | yes | The member to move it to. |

```json
{
  "target": "mock-member-03",
  "confirm": "shop-web-01",
  "allowStop": true
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
# Generate once per distinct change; keep this value when retrying.
IDEMPOTENCY_KEY=$(uuidgen)
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/instances/shop-prod/shop-web-01/move" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Idempotency-Key: $IDEMPOTENCY_KEY" \
  -H "Content-Type: application/json" \
  --data-raw '{"target":"mock-member-03","confirm":"shop-web-01","allowStop":true}'
```

**TypeScript:**

```ts
const result = await client.request("move_instance", { params: { project: "shop-prod", name: "shop-web-01" }, body: { target: "mock-member-03", confirm: "shop-web-01", allowStop: true }, idempotencyKey: newIdempotencyKey() });
```

**Response `202`** — Accepted: the work is queued; the response says how to follow it..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "jobId": "25e01b39-6cff-4f0d-afd6-3faec74117f7",
  "created": true
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `confirmation_mismatch`, `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `project_not_allowed`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `move_blocked` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/instances/{project}/{name}/state`

Queues starting or stopping an Apelora instance. Needs `deploy`.

**Operation ID:** `change_state`

**Needs:** `deploy`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `project` | path | string | yes | — | Incus project. |
| `name` | path | string | yes | — | Instance name. |
| `Idempotency-Key` | header | string | no | — | Makes the request safe to repeat |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `action` | one of `start`, `stop`, `restart` | yes | `start`, `stop` or `restart`. |

```json
{
  "action": "restart"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
# Generate once per distinct change; keep this value when retrying.
IDEMPOTENCY_KEY=$(uuidgen)
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/instances/apelora/tools-01/state" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Idempotency-Key: $IDEMPOTENCY_KEY" \
  -H "Content-Type: application/json" \
  --data-raw '{"action":"restart"}'
```

**TypeScript:**

```ts
const result = await client.request("change_state", { params: { project: "apelora", name: "tools-01" }, body: { action: "restart" }, idempotencyKey: newIdempotencyKey() });
```

**Response `202`** — Accepted: the work is queued; the response says how to follow it..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "jobId": "6f4d7175-7d38-4d41-b8e2-32d2639775c1",
  "created": true
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `project_not_allowed`, `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/jobs`

Jobs newest first, filtered by status, kind and application and paged with `after`. Whole platform readers (`read-inventory`) see every job; anyone else the jobs of applications they may view.

**Operation ID:** `jobs`

**Needs:** a signed-in caller; the server decides what that caller may see.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `status` | query | string | no | — | `pending`, `running`, `succeeded`, `failed` or `cancelled`. |
| `kind` | query | string | no | — | Only kinds starting with this, e.g. `instance.` or `volume.restore`. |
| `application` | query | string | no | — | Only the jobs of this application. |
| `after` | query | string | no | — | Paging: the `next` of the previous page. |
| `limit` | query | integer | no | `100` | Jobs per page, 1 to 200 (default 100). |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/jobs" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**With options** (`status`, `application`, `limit`):

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/jobs?status=pending&application=shop&limit=1" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**Next page:** repeat the request with `after` set to the response's `next`. The last page has no `next`.

**TypeScript:**

```ts
const result = await client.request("jobs", { query: { status: "pending", application: "shop", limit: 1 } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "items": [
    {
      "id": "0a6b5cf1-40ac-4714-a86a-7a6e32370769",
      "kind": "instance.create",
      "status": "pending",
      "attempts": 0,
      "maxAttempts": 5,
      "lastError": null,
      "incusOperation": null,
      "incusOperations": [],
      "requestId": "d6799c63-050c-4491-8d09-286422f738a8",
      "request": {
        "architectures": [
          "x86_64",
          "aarch64"
        ],
        "config": {
          "limits.cpu": "2",
          "limits.memory": "2GiB"
        },
        "kind": "container",
        "name": "shop-db-01",
        "owner": {
          "application": "shop",
          "module": "db-01",
          "replica": 1
        },
        "profiles": [],
        "project": "shop-prod",
        "source": {
          "alias": "debian/13",
          "protocol": "simplestreams",
          "server": "https://images.linuxcontainers.org"
        },
        "start": true,
        "volumes": [
          {
            "class": "data-local",
            "content": "filesystem",
            "name": "data",
            "path": "/var/lib/data",
            "pool": "mock-local",
            "sizeMib": 10240
          }
        ]
      },
      "createdAt": "2026-12-27T11:08:29.825472Z",
      "updatedAt": "2026-12-27T11:08:29.825472Z",
      "queuedBy": "token:docs-verifier",
      "retryOf": null,
      "retriedBy": null,
      "cancelRequestedAt": null,
      "cancelRequestedBy": null,
      "actions": {
        "retry": {
          "allowed": false,
          "reason": "Only failed jobs can be retried."
        },
        "cancel": {
          "allowed": true,
          "reason": null
        }
      }
    },
    {
      "id": "47f04b0f-424e-4b96-adbc-313daa9c7495",
      "kind": "instance.create",
      "status": "pending",
      "attempts": 0,
      "maxAttempts": 5,
      "lastError": null,
      "incusOperation": null,
      "incusOperations": [],
      "requestId": "d6799c63-050c-4491-8d09-286422f738a8",
      "request": {
        "architectures": [
          "x86_64",
          "aarch64"
        ],
        "config": {
          "limits.cpu": "1",
          "limits.memory": "1GiB"
        },
        "kind": "container",
        "name": "shop-cache-01",
        "owner": {
          "application": "shop",
          "module": "cache-01",
          "replica": 1
        },
        "profiles": [],
        "project": "shop-prod",
        "source": {
          "alias": "debian/13",
          "protocol": "simplestreams",
          "server": "https://images.linuxcontainers.org"
        },
        "start": true,
        "volumes": [
          {
            "class": "data-local",
            "content": "filesystem",
            "name": "cache",
            "path": "/var/cache/shop",
            "pool": "mock-local",
            "sizeMib": 2048
          }
        ]
      },
      "createdAt": "2026-12-27T11:08:29.825472Z",
      "updatedAt": "2026-12-27T11:08:29.825472Z",
      "queuedBy": "token:docs-verifier",
      "retryOf": null,
      "retriedBy": null,
      "cancelRequestedAt": null,
      "cancelRequestedBy": null,
      "actions": {
        "retry": {
          "allowed": false,
          "reason": "Only failed jobs can be retried."
        },
        "cancel": {
          "allowed": true,
          "reason": null
        }
      }
    }
  ],
  "next": null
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

### `GET /api/v1/jobs/{id}`

A queued job and its progress. Needs `read-inventory`.

**Operation ID:** `job`

**Needs:** `read-inventory`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Job id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/jobs/fee230e2-ed58-4a78-8bdd-3bee120ff2c6" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("job", { params: { id: "fee230e2-ed58-4a78-8bdd-3bee120ff2c6" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "fee230e2-ed58-4a78-8bdd-3bee120ff2c6",
  "kind": "instance.create",
  "status": "succeeded",
  "attempts": 1,
  "maxAttempts": 5,
  "lastError": null,
  "incusOperation": null,
  "incusOperations": [
    "00000000-0000-4000-8000-000000000002"
  ],
  "requestId": "d6799c63-050c-4491-8d09-286422f738a8",
  "request": {
    "architectures": [
      "x86_64",
      "aarch64"
    ],
    "config": {
      "environment.APELORA_SERVICE_CACHE_01": "shop-cache-01",
      "environment.APELORA_SERVICE_DB_01": "shop-db-01",
      "limits.cpu": "1",
      "limits.memory": "512MiB"
    },
    "kind": "container",
    "name": "shop-web-01",
    "owner": {
      "application": "shop",
      "module": "web-01",
      "replica": 1
    },
    "profiles": [],
    "project": "shop-prod",
    "source": {
      "alias": "library/nginx@sha256:eb1c896deef834f4e056829fd6dadac8305501f16cc71ba65fb252c8d0aa168e",
      "protocol": "oci",
      "server": "https://docker.io"
    },
    "start": true
  },
  "createdAt": "2026-12-27T11:08:29.825472Z",
  "updatedAt": "2026-12-27T11:08:30.478808Z",
  "queuedBy": "token:docs-verifier",
  "retryOf": null,
  "retriedBy": null,
  "cancelRequestedAt": null,
  "cancelRequestedBy": null,
  "actions": {
    "retry": {
      "allowed": false,
      "reason": "Only failed jobs can be retried."
    },
    "cancel": {
      "allowed": false,
      "reason": "Only waiting or running jobs can be cancelled."
    }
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
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `POST /api/v1/jobs/{id}/cancel`

Cancels a job. A waiting job with nothing in flight is cancelled at once (`cancelled`); otherwise the request is recorded (`requested`) and the worker stops at the job kind's next safe point, never in the middle of an Incus change (see `safePoints` on the job's detail). Repeating the request changes nothing. Refused (409 `job_finished`) for a finished job. Needs the permission that queues that kind of job on its target; audited.

**Operation ID:** `cancel_job`

**Needs:** a signed-in caller; the server decides what that caller may see.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Job id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/jobs/a27494de-7290-4333-9bbb-ff868483cc8b/cancel" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("cancel_job", { params: { id: "a27494de-7290-4333-9bbb-ff868483cc8b" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "outcome": "cancelled",
  "job": {
    "id": "a27494de-7290-4333-9bbb-ff868483cc8b",
    "kind": "instance.create",
    "status": "cancelled",
    "attempts": 0,
    "maxAttempts": 5,
    "lastError": null,
    "incusOperation": null,
    "incusOperations": [],
    "requestId": "60bc7a1c-b82c-40c1-b803-21877e919d20",
    "request": {
      "architectures": [
        "x86_64"
      ],
      "config": {
        "limits.cpu": "1",
        "limits.memory": "1GiB"
      },
      "kind": "container",
      "name": "scratch-01",
      "profiles": [],
      "project": "apelora",
      "source": {
        "alias": "debian/13",
        "protocol": "simplestreams",
        "server": "https://images.linuxcontainers.org"
      },
      "start": true
    },
    "createdAt": "2026-12-27T11:08:29.978695Z",
    "updatedAt": "2026-12-27T11:08:29.987964Z",
    "queuedBy": "token:docs-verifier",
    "retryOf": null,
    "retriedBy": null,
    "cancelRequestedAt": "2026-12-27T11:08:29.987964Z",
    "cancelRequestedBy": "token:docs-verifier",
    "actions": {
      "retry": {
        "allowed": false,
        "reason": "Only failed jobs can be retried."
      },
      "cancel": {
        "allowed": false,
        "reason": "Only waiting or running jobs can be cancelled."
      }
    }
  }
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `project_not_allowed`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `job_finished` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/jobs/{id}/detail`

A job with its attempts (worker, timings, outcome, error and the Incus operations each started), who queued it, its request id, and the jobs linked to it (retries, and other jobs the same request queued). Same visibility as `GET /api/v1/jobs/{id}`.

**Operation ID:** `job_detail`

**Needs:** a signed-in caller; the server decides what that caller may see.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Job id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/jobs/fee230e2-ed58-4a78-8bdd-3bee120ff2c6/detail" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("job_detail", { params: { id: "fee230e2-ed58-4a78-8bdd-3bee120ff2c6" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "job": {
    "id": "fee230e2-ed58-4a78-8bdd-3bee120ff2c6",
    "kind": "instance.create",
    "status": "succeeded",
    "attempts": 1,
    "maxAttempts": 5,
    "lastError": null,
    "incusOperation": null,
    "incusOperations": [
      "00000000-0000-4000-8000-000000000002"
    ],
    "requestId": "d6799c63-050c-4491-8d09-286422f738a8",
    "request": {
      "architectures": [
        "x86_64",
        "aarch64"
      ],
      "config": {
        "environment.APELORA_SERVICE_CACHE_01": "shop-cache-01",
        "environment.APELORA_SERVICE_DB_01": "shop-db-01",
        "limits.cpu": "1",
        "limits.memory": "512MiB"
      },
      "kind": "container",
      "name": "shop-web-01",
      "owner": {
        "application": "shop",
        "module": "web-01",
        "replica": 1
      },
      "profiles": [],
      "project": "shop-prod",
      "source": {
        "alias": "library/nginx@sha256:eb1c896deef834f4e056829fd6dadac8305501f16cc71ba65fb252c8d0aa168e",
        "protocol": "oci",
        "server": "https://docker.io"
      },
      "start": true
    },
    "createdAt": "2026-12-27T11:08:29.825472Z",
    "updatedAt": "2026-12-27T11:08:30.478808Z",
    "queuedBy": "token:docs-verifier",
    "retryOf": null,
    "retriedBy": null,
    "cancelRequestedAt": null,
    "cancelRequestedBy": null,
    "actions": {
      "retry": {
        "allowed": false,
        "reason": "Only failed jobs can be retried."
      },
      "cancel": {
        "allowed": false,
        "reason": "Only waiting or running jobs can be cancelled."
      }
    }
  },
  "application": "shop",
  "target": "shop-prod/shop-web-01",
  "startedAt": "2026-12-27T11:08:30.453633Z",
  "finishedAt": "2026-12-27T11:08:30.478808Z",
  "attempts": [
    {
      "attempt": 1,
      "worker": "docs-worker",
      "startedAt": "2026-12-27T11:08:30.453633Z",
      "endedAt": "2026-12-27T11:08:30.478808Z",
      "outcome": "succeeded",
      "error": null,
      "incusOperations": [
        "00000000-0000-4000-8000-000000000002"
      ]
    }
  ],
  "linked": [
    {
      "id": "0a6b5cf1-40ac-4714-a86a-7a6e32370769",
      "kind": "instance.create",
      "status": "succeeded",
      "relation": "same-request",
      "target": "shop-prod/shop-db-01",
      "createdAt": "2026-12-27T11:08:29.825472Z"
    },
    {
      "id": "47f04b0f-424e-4b96-adbc-313daa9c7495",
      "kind": "instance.create",
      "status": "succeeded",
      "relation": "same-request",
      "target": "shop-prod/shop-cache-01",
      "createdAt": "2026-12-27T11:08:29.825472Z"
    }
  ],
  "safePoints": "Only before the instance is created. Once it exists, its volumes are attached and it is started, so a cancelled create never leaves a half-built instance. Its extra packages may be left out: the next deployment installs them."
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

### `POST /api/v1/jobs/{id}/retry`

Queues a new job that repeats a failed one, linked to it (`retryOf`); the failed job is kept unchanged as evidence. Needs the permission that queues that kind of job on its target. Refused (409) when the job did not fail (`not_failed`), was retried already (`already_retried`), a newer job for the same target was queued since (`superseded`), or it is an application operation (`not_retryable`: start it again from the application). A retried volume export or import needs an approval where a policy names `volume.export` or `volume.import`, for the same target as a new one (`approval_required`). Audited.

**Operation ID:** `retry_job`

**Needs:** a signed-in caller; the server decides what that caller may see.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Job id |
| `Idempotency-Key` | header | string | no | — | Makes the request safe to repeat |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
# Generate once per distinct change; keep this value when retrying.
IDEMPOTENCY_KEY=$(uuidgen)
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/jobs/407cca3d-798b-4bd3-829e-cbd804a17d67/retry" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Idempotency-Key: $IDEMPOTENCY_KEY"
```

**TypeScript:**

```ts
const result = await client.request("retry_job", { params: { id: "407cca3d-798b-4bd3-829e-cbd804a17d67" }, idempotencyKey: newIdempotencyKey() });
```

**Response `202`** — Accepted: the work is queued; the response says how to follow it..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "jobId": "bca22951-9a46-4d0e-93a5-c5ef4f9d8301",
  "created": true
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `project_not_allowed`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `already_retried`, `approval_invalid`, `approval_required`, `not_failed`, `not_retryable`, `superseded` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

