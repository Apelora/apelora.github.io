---
title: System API
section: api
slug: system
order: 1
label: System
source: packages/api-client/openapi.json
summary: Health, versions, sign-in, settings, metrics, who am I.
---
Health and versions, signing in and out, passwords, settings, metrics and monitoring, image mirrors, database backups, support bundles and caller identity. This page lists 16 operations.

Set variables in the [API overview](/docs/api/overview/). Download [OpenAPI](/assets/api/openapi.json).

## Operations

| Operation | What it does |
|---|---|
| [`GET /api/v1/database-backups`](#get-apiv1database-backups) | Whether Apelora's database is being backed up and a restore has been proven, from the records the scripts leave in `APELORA_DB_BACKUP_DIR`. |
| [`GET /api/v1/health`](#get-apiv1health) | Reports that the service answers, Apelora's release, the inventory provider, the authentication mode and whether Incus is reachable. |
| [`GET /api/v1/health/components`](#get-apiv1healthcomponents) | The state of each part of this installation: control plane, database, deployment workers, job queue, Incus, networks, storage pools and identity providers. |
| [`GET /api/v1/health/servers`](#get-apiv1healthservers) | Each server's status, CPU, memory, storage and the instances on it, with warnings. |
| [`GET /api/v1/image-mirrors`](#get-apiv1image-mirrors) | Image mirrors: the configuration this control plane runs with (upstream → mirror pairs and whether only mirrors may be used; URLs, not secrets), whether each mirror answers (probed at most once a minute), and the image servers each deployable catalog class needs with whether it is covered. |
| [`GET /api/v1/monitoring`](#get-apiv1monitoring) | Where each metrics endpoint is, whether the caller may scrape, and the region, site and sector labels. |
| [`GET /api/v1/ready`](#get-apiv1ready) | Public readiness for load balancers and service managers: 200 while the database answers a trivial query within 2 s (asked at most every 2 s, whatever the request rate) and the process is not stopping; otherwise 503 `not_ready` with a short reason. |
| [`GET /api/v1/settings`](#get-apiv1settings) | The settings this control plane runs with: every setting the control plane and the worker read, the value when it may be shown (never a secret, a key or a certificate path), whether it is the default and where it came from; sign-in settings saved in the Console; the workers seen recently. |
| [`GET /api/v1/sign-in`](#get-apiv1sign-in) | How people can sign in to this control plane. |
| [`POST /api/v1/sign-in/password`](#post-apiv1sign-inpassword) | Signs a person in with a username and password and returns an Apelora session. |
| [`POST /api/v1/sign-in/setup`](#post-apiv1sign-insetup) | Sets a local account's password with its one-time setup link (24 hours, single use). |
| [`POST /api/v1/sign-out`](#post-apiv1sign-out) | Ends the Apelora session the request was made with. |
| [`GET /api/v1/support-bundle`](#get-apiv1support-bundle) | Downloads a support bundle (a tar file, streamed): manifest, versions, effective settings (secrets never included), health, preflight, jobs that failed in the last 24 hours with their attempts, a metrics snapshot and where to find logs. |
| [`GET /api/v1/system`](#get-apiv1system) | Versions of this control plane and the Incus release it is pinned to, and when the certificates Apelora uses to reach Incus expire, and Incus as observed now (running version, or the error that keeps it unreachable). |
| [`GET /api/v1/whoami`](#get-apiv1whoami) | Who is calling, with the role assignments and permissions in force. |
| [`GET /metrics`](#get-metrics) | Metrics of this control plane in the text exposition format (OpenMetrics when the `Accept` header asks for `application/openmetrics-text`). |

## Details

### `GET /api/v1/database-backups`

Whether Apelora's database is being backed up and a restore has been proven, from the records the scripts leave in `APELORA_DB_BACKUP_DIR`. Needs `cluster.view`.

**Operation ID:** `database_backups`

**Needs:** `cluster.view`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/database-backups" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("database_backups", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "configured": true,
  "directory": "/var/backups/apelora",
  "backups": 0,
  "newestBackup": null,
  "lastDrill": null,
  "lastVerified": null,
  "assessment": {
    "state": "failing",
    "backupAgeHours": null,
    "drillAgeDays": null,
    "findings": [
      {
        "level": "failing",
        "text": "No backup of Apelora's database has been written yet."
      },
      {
        "level": "warning",
        "text": "No restore of Apelora's database has been verified yet. A backup that was never restored is a hope, not a backup."
      }
    ]
  }
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `internal`, `store_error` |
| `503` | `store_unavailable` |

### `GET /api/v1/health`

Public. Reports that the service answers, Apelora's release, the inventory provider, the authentication mode and whether Incus is reachable. Incus is asked at most every 15 s whatever the request rate. Apelora's release is public on purpose (the screens' licence page names it too, and install and upgrade checks read it without a token); Incus's and the members' versions and Incus's error text are only on `GET /api/v1/system` (signed in).

**Operation ID:** `health`

**Sign-in:** none; this operation is public.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/health" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("health", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "status": "ok",
  "service": "control-plane",
  "version": "0.0.0-dev",
  "apiVersion": "v1",
  "provider": "mock",
  "auth": "tokens",
  "incus": {
    "connected": false
  },
  "checkedAt": "2026-12-27T02:15:39.995269Z"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `429` | `rate_limited` |

### `GET /api/v1/health/components`

The state of each part of this installation: control plane, database, deployment workers, job queue, Incus, networks, storage pools and identity providers. Read-only; needs `cluster.view`.

**Operation ID:** `health_components`

**Needs:** `cluster.view`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/health/components" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("health_components", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "checkedAt": "2026-12-27T02:16:02.214771Z",
  "overall": "degraded",
  "controlPlane": {
    "state": "healthy",
    "version": "0.0.0-dev",
    "apiVersion": "v1",
    "startedAt": "2026-12-27T02:15:43.507718Z",
    "uptimeSecs": 18,
    "auth": "tokens",
    "provider": "mock",
    "reason": null,
    "nextStep": null
  },
  "database": {
    "state": "healthy",
    "roundTripMs": 1.6,
    "schemaVersion": 55,
    "expectedSchemaVersion": 55,
    "reason": null,
    "nextStep": null
  },
  "workers": {
    "state": "healthy",
    "items": [
      {
        "id": "docs-worker",
        "host": "unknown",
        "version": "0.0.0-dev",
        "startedAt": "2026-12-27T02:15:43.555098Z",
        "lastSeen": "2026-12-27T02:15:58.559398Z",
        "secondsSinceSeen": 3,
        "state": "running"
      }
    ],
    "reason": null,
    "nextStep": null
  },
  "jobQueue": {
    "state": "degraded",
    "counts": {
      "waiting": 0,
      "retrying": 0,
      "running": 0,
      "stalled": 0,
      "failedLastHour": 2,
      "oldestWaitingSecs": null
    },
    "reason": "2 jobs failed in the last hour",
    "nextStep": "Open Operations to see the jobs and their errors"
  },
  "incus": {
    "state": "not-set-up",
    "provider": "mock",
    "apiVersion": "1.0",
    "serverVersion": null,
    "clustered": true,
    "roundTripMs": 0,
    "members": {
      "total": 3,
      "online": 2,
      "evacuated": 1,
      "offline": 0,
      "other": 0
    },
    "reason": "Mock data: no Incus server is configured",
    "nextStep": "Give the control plane your cluster's address and its Incus identity: the APELORA_INCUS_URL and certificate settings, step 4 of the install guide"
  },
  "networks": {
    "state": "healthy",
    "total": 1,
    "problems": [],
    "reason": null,
    "nextStep": null
  },
  "storagePools": {
    "state": "healthy",
    "total": 1,
    "problems": [],
    "reason": null,
    "nextStep": null
  },
  "identityProviders": {
    "state": "not-set-up",
    "items": [],
    "apiTokens": true,
    "reason": "No identity provider is set up; people sign in with API tokens",
    "nextStep": null
  }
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

### `GET /api/v1/health/servers`

Each server's status, CPU, memory, storage and the instances on it, with warnings. Read-only; needs `cluster.view`.

**Operation ID:** `health_servers`

**Needs:** `cluster.view`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/health/servers" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("health_servers", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "source": {
    "provider": "mock",
    "observedAt": "2026-12-27T02:16:02.218788Z"
  },
  "clustered": true,
  "items": [
    {
      "name": "mock-member-01",
      "status": "Online",
      "message": "Fully operational",
      "state": "healthy",
      "roles": [
        "database-leader",
        "database"
      ],
      "architecture": "x86_64",
      "failureDomain": "default",
      "held": false,
      "resources": {
        "cpuThreads": 8,
        "loadAverages": [
          0.6,
          0.48,
          0.36
        ],
        "memory": {
          "usedBytes": 9663676416,
          "totalBytes": 34359738368
        },
        "pools": [
          {
            "name": "mock-local",
            "usedBytes": 128849018880,
            "totalBytes": 536870912000
          }
        ],
        "uptimeSecs": 259200
      },
      "resourcesError": null,
      "instances": [
        {
          "name": "mock-web-01",
          "project": "default",
          "kind": "container",
          "status": "Running",
          "managed": false
        },
        {
          "name": "shop-db-01",
          "project": "shop-prod",
          "kind": "container",
          "status": "Running",
          "managed": true
        }
      ],
      "warnings": []
    },
    {
      "name": "mock-member-02",
      "status": "Evacuated",
      "message": "Fully operational",
      "state": "degraded",
      "roles": [
        "database"
      ],
      "architecture": "x86_64",
      "failureDomain": "default",
      "held": false,
      "resources": {
        "cpuThreads": 8,
        "loadAverages": [
          1.4,
          1.1199999999999999,
          0.84
        ],
        "memory": {
          "usedBytes": 13958643712,
          "totalBytes": 34359738368
        },
        "pools": [
          {
            "name": "mock-local",
            "usedBytes": 225485783040,
            "totalBytes": 536870912000
          }
        ],
        "uptimeSecs": 262800
      },
      "resourcesError": null,
      "instances": [
        {
          "name": "mock-web-02",
          "project": "default",
          "kind": "container",
          "status": "Running",
          "managed": false
        },
        {
          "name": "mock-vm-01",
          "project": "default",
          "kind": "virtual-machine",
          "status": "Running",
          "managed": false
        }
      ],
      "warnings": [
        "Evacuated: it runs no workloads until it is restored"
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
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `store_unavailable` |

### `GET /api/v1/image-mirrors`

Image mirrors: the configuration this control plane runs with (upstream → mirror pairs and whether only mirrors may be used; URLs, not secrets), whether each mirror answers (probed at most once a minute), and the image servers each deployable catalog class needs with whether it is covered. Read-only: configuration stays in the environment. Needs `read-inventory`.

**Operation ID:** `image_mirrors`

**Needs:** `read-inventory`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/image-mirrors" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("image_mirrors", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "mode": "any",
  "mirrors": [
    {
      "upstream": "https://ghcr.io",
      "mirror": "https://mirror.internal",
      "probe": {
        "state": "answers",
        "detail": "HTTP 200 from /v2/"
      },
      "checkedAt": "2026-12-27T02:16:02.389935Z"
    }
  ],
  "servers": [
    {
      "server": "https://docker.io",
      "protocol": "oci",
      "coverage": "upstream",
      "mirror": null,
      "images": [
        {
          "class": "nginx",
          "displayName": "NGINX",
          "setting": "channel = stable",
          "alias": "library/nginx@sha256:eb1c896deef834f4e056829fd6dadac8305501f16cc71ba65fb252c8d0aa168e"
        },
        {
          "class": "nginx",
          "displayName": "NGINX",
          "setting": "channel = mainline",
          "alias": "library/nginx@sha256:c4d1df1ca40ef8cf932f19853f00eb0f81ffe5becda1256365bbf0a057060ffb"
        }
      ]
    },
    {
      "server": "https://images.linuxcontainers.org",
      "protocol": "simplestreams",
      "coverage": "upstream",
      "mirror": null,
      "images": [
        {
          "class": "resolver",
          "displayName": "Resolver",
          "setting": null,
          "alias": "debian/13"
        },
        {
          "class": "linux-base",
          "displayName": "Linux base",
          "setting": null,
          "alias": "debian/13"
        }
      ]
    }
  ],
  "checks": [
    {
      "id": "image-mirrors",
      "title": "Image mirrors",
      "status": "warn",
      "detail": "1 mirror, but other image servers are still allowed: set APELORA_IMAGE_SERVERS=mirrors-only when this installation has no internet access"
    },
    {
      "id": "image-server-docker.io",
      "title": "Images from https://docker.io",
      "status": "warn",
      "detail": "no mirror: NGINX, PostgreSQL, Valkey, Memcached, NATS, Prometheus, Blackbox exporter, Alertmanager, Uptime Kuma pull images from this server directly"
    }
  ],
  "overall": "warn"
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

### `GET /api/v1/monitoring`

Where each metrics endpoint is, whether the caller may scrape, and the region, site and sector labels. Needs `fabric.metrics.read` or `cluster.view`.

**Operation ID:** `monitoring`

**Needs:** `fabric.metrics.read` or `cluster.view`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/monitoring" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("monitoring", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "region": "default",
  "site": "default",
  "sector": "default",
  "provider": "mock",
  "mayScrape": true,
  "permission": "fabric.metrics.read",
  "role": "metrics-reader",
  "endpoints": [
    {
      "component": "control-plane",
      "address": null,
      "path": "/metrics",
      "authentication": "bearer"
    },
    {
      "component": "worker",
      "address": "127.0.0.1:9471",
      "path": "/metrics",
      "authentication": "none"
    }
  ],
  "formats": [
    "text/plain; version=0.0.4; charset=utf-8",
    "application/openmetrics-text; version=1.0.0; charset=utf-8"
  ],
  "incusMetricsPath": "/1.0/metrics"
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

### `GET /api/v1/ready`

Public readiness for load balancers and service managers: 200 while the database answers a trivial query within 2 s (asked at most every 2 s, whatever the request rate) and the process is not stopping; otherwise 503 `not_ready` with a short reason. Incus is not part of it, and the database's error is logged, never answered. `GET /api/v1/health` stays the answer for people (and a liveness check: it answers while the process runs).

**Operation ID:** `readiness`

**Sign-in:** none; this operation is public.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/ready" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("readiness", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "status": "ready"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `429` | `rate_limited` |
| `503` | `not_ready`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/settings`

The settings this control plane runs with: every setting the control plane and the worker read, the value when it may be shown (never a secret, a key or a certificate path), whether it is the default and where it came from; sign-in settings saved in the Console; the workers seen recently. Needs `cluster.view` on the platform.

**Operation ID:** `effective_settings`

**Needs:** `cluster.view` on the platform.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/settings" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("effective_settings", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "items": [
    {
      "name": "APELORA_ALERT_EVALUATE_SECS",
      "value": "5",
      "set": true,
      "isDefault": false,
      "default": "30",
      "source": "environment",
      "hidden": null,
      "readBy": [
        "worker"
      ],
      "description": "How often the built-in alert rules are evaluated. One worker evaluates at a time.",
      "known": true
    },
    {
      "name": "APELORA_ALLOWED_ORIGINS",
      "value": null,
      "set": false,
      "isDefault": true,
      "default": null,
      "source": "not set",
      "hidden": null,
      "readBy": [
        "control-plane"
      ],
      "description": "Web addresses, besides the API's own, that the Studio or the Console may open sessions from. It applies only to session connections: the API has no other cross-origin access.",
      "known": true
    }
  ],
  "saved": [
    {
      "name": "auth.local_accounts",
      "value": "on",
      "set": true,
      "isDefault": false,
      "default": "off",
      "source": "console",
      "hidden": null,
      "readBy": [
        "control-plane"
      ],
      "description": "Sign-in with local accounts (Identity & Access → Sign-in)",
      "known": true
    },
    {
      "name": "auth.api_tokens",
      "value": "accepted",
      "set": false,
      "isDefault": true,
      "default": "accepted",
      "source": "default",
      "hidden": null,
      "readBy": [
        "control-plane"
      ],
      "description": "Legacy API tokens accepted (also needs APELORA_LEGACY_TOKENS)",
      "known": true
    }
  ],
  "workers": [
    {
      "id": "docs-worker",
      "host": "unknown",
      "version": "0.0.0-dev",
      "lastSeen": "2026-12-27T02:15:58.559398Z"
    }
  ],
  "readAt": "2026-12-27T02:15:43.507718Z"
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

### `GET /api/v1/sign-in`

Public. How people can sign in to this control plane.

**Operation ID:** `sign_in_options`

**Sign-in:** none; this operation is public.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/sign-in" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("sign_in_options", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "providers": [],
  "apiTokens": true,
  "localAccounts": false,
  "directories": []
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `429` | `rate_limited` |

### `POST /api/v1/sign-in/password`

Public. Signs a person in with a username and password and returns an Apelora session. Every refusal answers `invalid_credentials` (unknown, wrong, locked or disabled alike), except after the right password of an account with a second factor: `second_factor_required` without a code, `invalid_code` with a wrong or used one, which counts towards the lock. Limited per client address: 10 refused attempts at once, then one every six seconds.

**Operation ID:** `sign_in_with_password`

**Sign-in:** none; this operation is public.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `code` | string or null | no | A local account with a second factor: the six digits the app shows, or a recovery code. Without it such a sign-in answers `second_factor_required`. |
| `directory` | string (uuid) or null | no | Sign in against this directory instead of a local account. |
| `password` | string | yes | The password. |
| `username` | string | yes | The local account's or the directory's username. |

```json
{
  "username": "ada",
  "password": "<password>"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/sign-in/password" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"username":"ada","password":"<password>"}'
```

**TypeScript:**

```ts
const result = await client.request("sign_in_with_password", { body: { username: "ada", password: "<password>" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "token": "<token, shown once>",
  "expiresAt": "2026-12-27T10:15:40.679185Z",
  "name": "Ada Lovelace"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `directory_unavailable`, `invalid_request`, `local_accounts_disabled` |
| `401` | `invalid_code`, `invalid_credentials`, `second_factor_required`, `unauthenticated`, `invalid_token` |
| `403` | `account_disabled` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `directory_entry_unreadable`, an `incus_…` code |
| `503` | `changes_wait`, `directory_unreachable`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/sign-in/setup`

Public. Sets a local account's password with its one-time setup link (24 hours, single use). `setup_invalid` when the link was used, expired or is unknown; `weak_password` with the rule when the password does not follow it.

**Operation ID:** `complete_password_setup`

**Sign-in:** none; this operation is public.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `password` | string | yes | The new password: 12 to 128 characters. |
| `token` | string | yes | The token from the setup link. |

```json
{
  "token": "<setup token from the setup link>",
  "password": "<new password>"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/sign-in/setup" \
  -H "Content-Type: application/json" \
  --data-raw '{"token":"<setup token from the setup link>","password":"<new password>"}'
```

**TypeScript:**

```ts
await client.request("complete_password_setup", { body: { token: "<setup token from the setup link>", password: "<new password>" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request`, `setup_invalid`, `weak_password` |
| `429` | `rate_limited` |
| `500` | `internal`, `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/sign-out`

Ends the Apelora session the request was made with. With any other credential (an identity-provider or API token) there is nothing to end here: 204.

**Operation ID:** `sign_out`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/sign-out" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("sign_out", {});
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/support-bundle`

Downloads a support bundle (a tar file, streamed): manifest, versions, effective settings (secrets never included), health, preflight, jobs that failed in the last 24 hours with their attempts, a metrics snapshot and where to find logs. Never tokens, passwords, certificates or keys. Needs `support.bundle`; audited (`support.bundle.downloaded`) before it is sent.

**Operation ID:** `support_bundle`

**Needs:** `support.bundle`; audited (`support.bundle.downloaded`) before it is sent.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/support-bundle" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/x-tar" \
  --output support-bundle.tar
```

**TypeScript:**

```ts
const result = await client.request("support_bundle", {});
```

**Response `200`** — A tar archive.

Content-Type: `application/x-tar`.

Binary download; the command saves the response to a file. For a tar bundle, list the files after a successful download:

```sh
tar -tf support-bundle.tar
```

**Example contents:**

```text
apelora-support-20261227-021602/manifest.json
apelora-support-20261227-021602/versions.json
apelora-support-20261227-021602/settings.json
apelora-support-20261227-021602/health.json
apelora-support-20261227-021602/preflight.json
apelora-support-20261227-021602/jobs-failed.json
apelora-support-20261227-021602/metrics.txt
apelora-support-20261227-021602/logs/README.txt
apelora-support-20261227-021602/README.txt
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `GET /api/v1/system`

Versions of this control plane and the Incus release it is pinned to, and when the certificates Apelora uses to reach Incus expire, and Incus as observed now (running version, or the error that keeps it unreachable). Needs `read-inventory`.

**Operation ID:** `system`

**Needs:** `read-inventory`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/system" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("system", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "version": "0.0.0-dev",
  "apiVersion": "v1",
  "incusPinned": "v7.7.0",
  "incusSeries": "7",
  "incusChannel": "stable",
  "incusTestedRelease": "7.7",
  "certificates": [
    {
      "certificate": "ca-bundle-7730e040a72a",
      "title": "Trusted authority (trust bundle)",
      "usedFor": "Added to the system's trusted authorities for every outgoing connection: identity providers, directories, MAAS, BMCs, webhooks, image mirrors and traces. Trusted alone for Incus in CA mode.",
      "setting": "APELORA_CA_BUNDLE",
      "subject": "CN=Documentation run",
      "issuer": "CN=Documentation run",
      "names": [],
      "sha256": "7730e040a72a87381b8ba46d2ef23d4c531b46b8129a317e5b4f9f00845367f5",
      "expiresAt": "2026-12-28T02:15:39Z",
      "daysLeft": 0,
      "state": "expiring",
      "note": null
    }
  ],
  "incus": {
    "connected": false,
    "apiVersion": "1.0",
    "serverVersion": null,
    "clustered": true
  }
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

### `GET /api/v1/whoami`

Who is calling, with the role assignments and permissions in force.

**Operation ID:** `whoami`

**Needs:** a signed-in caller; the server decides what that caller may see.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/whoami" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("whoami", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "name": "docs-verifier",
  "kind": "legacy-token",
  "id": null,
  "role": "fabric-admin",
  "permissions": [
    "read-inventory",
    "read-audit",
    "manage-tokens",
    "manage-infrastructure"
  ],
  "capabilities": [
    "organization.view",
    "organization.update",
    "registry.manage",
    "project.view"
  ],
  "platformPermissions": [
    "organization.view",
    "organization.update",
    "registry.manage",
    "project.view"
  ],
  "roles": [],
  "deployProjects": [
    "apelora",
    "shop-prod",
    "default"
  ],
  "localAccount": false,
  "credential": "api-token",
  "mfaNeeded": null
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

### `GET /metrics`

Metrics of this control plane in the text exposition format (OpenMetrics when the `Accept` header asks for `application/openmetrics-text`). Needs `fabric.metrics.read` (built-in role Metrics Reader, for the collector's service identity). Labels never carry names, ids, paths with ids, tokens or error texts; see docs/architecture/MONITORING.md.

**Operation ID:** `metrics`

**Needs:** `fabric.metrics.read` (built-in role Metrics Reader, for the collector's service identity).

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/metrics" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: text/plain"
```

**TypeScript:**

```ts
const result = await client.request("metrics", {});
```

**Response `200`** — Metrics in the text exposition format.

Content-Type: `text/plain`.

**Example response** from a test installation; your IDs, names and times differ. The first 15 of 2077 lines.

```text
# HELP apelora_build_info Always 1: which component, version and commit is running.
# TYPE apelora_build_info gauge
apelora_build_info{region="default",site="default",sector="default",component="control-plane",version="0.0.0-dev",commit="unknown"} 1
# HELP apelora_provider_info Always 1: whether this process talks to Incus or to the mock (mode).
# TYPE apelora_provider_info gauge
apelora_provider_info{region="default",site="default",sector="default",mode="mock"} 1
# HELP apelora_http_requests_total API requests answered, by route template, method and status class.
# TYPE apelora_http_requests_total counter
apelora_http_requests_total{region="default",site="default",sector="default",route="/api/v1/alerts",method="GET",status="2xx"} 3
apelora_http_requests_total{region="default",site="default",sector="default",route="/api/v1/alerts/channels",method="GET",status="2xx"} 1
apelora_http_requests_total{region="default",site="default",sector="default",route="/api/v1/alerts/channels/{id}",method="DELETE",status="2xx"} 1
apelora_http_requests_total{region="default",site="default",sector="default",route="/api/v1/alerts/history",method="GET",status="2xx"} 2
apelora_http_requests_total{region="default",site="default",sector="default",route="/api/v1/alerts/rules",method="GET",status="2xx"} 2
apelora_http_requests_total{region="default",site="default",sector="default",route="/api/v1/alerts/{id}/acknowledge",method="POST",status="2xx"} 1
apelora_http_requests_total{region="default",site="default",sector="default",route="/api/v1/applications",method="GET",status="2xx"} 1
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `store_unavailable` |

