---
title: Applications API
section: api
slug: applications
order: 4
label: Applications
source: packages/api-client/openapi.json
summary: Applications, drafts, versions, plans, deployments, operations and volumes.
---
Applications: drafts and published versions, planning and deploying a version, start, shut down, stop, restart and migrate, status and events, networks, and volumes with their snapshots, backups and schedules. This page lists 41 operations.

Set variables in the [API overview](/docs/api/overview/). Download [OpenAPI](/assets/api/openapi.json).

## Operations

| Operation | What it does |
|---|---|
| [`GET /api/v1/applications`](#get-apiv1applications) | Applications the caller may see, each with design status, derived runtime status, replica health, and the actions they may take now. |
| [`POST /api/v1/applications`](#post-apiv1applications) | Creates an application in an environment, optionally with its first draft. |
| [`GET /api/v1/applications/{name}`](#get-apiv1applicationsname) | One application with its modules (desired and observed), versions and recent operations. |
| [`PATCH /api/v1/applications/{name}`](#patch-apiv1applicationsname) | Changes an application's description or icon (its name cannot change). |
| [`POST /api/v1/applications/{name}/archive`](#post-apiv1applicationsnamearchive) | Archives an application that is not running; it leaves the default list and keeps its data. |
| [`POST /api/v1/applications/{name}/deployments`](#post-apiv1applicationsnamedeployments) | Deploys the design: saves it as a new revision and queues the planned changes. |
| [`GET /api/v1/applications/{name}/draft`](#get-apiv1applicationsnamedraft) | The application's working document. |
| [`PUT /api/v1/applications/{name}/draft`](#put-apiv1applicationsnamedraft) | Saves the draft as the next version. |
| [`GET /api/v1/applications/{name}/events`](#get-apiv1applicationsnameevents) | What happened to the application, newest first. |
| [`GET /api/v1/applications/{name}/migration`](#get-apiv1applicationsnamemigration) | Dry run of migrating the application to another server: for each instance whether it keeps running, what is copied and what blocks it. |
| [`GET /api/v1/applications/{name}/operations`](#get-apiv1applicationsnameoperations) | Recent operations of the application, newest first. |
| [`POST /api/v1/applications/{name}/operations`](#post-apiv1applicationsnameoperations) | Starts, shuts down (graceful), stops (immediate), restarts or migrates the application's instances, in dependency order where that matters, as an asynchronous operation. |
| [`GET /api/v1/applications/{name}/operations/{id}`](#get-apiv1applicationsnameoperationsid) | One operation with the progress of each phase and instance. |
| [`POST /api/v1/applications/{name}/plan`](#post-apiv1applicationsnameplan) | What deploying the design would change, without changing anything. |
| [`POST /api/v1/applications/{name}/restore`](#post-apiv1applicationsnamerestore) | Brings an archived application back. |
| [`GET /api/v1/applications/{name}/secrets`](#get-apiv1applicationsnamesecrets) | The application's secrets by name: their versions, when each was set and by whom. |
| [`PUT /api/v1/applications/{name}/secrets/{secret}`](#put-apiv1applicationsnamesecretssecret) | Sets a secret, or replaces its value. |
| [`DELETE /api/v1/applications/{name}/secrets/{secret}`](#delete-apiv1applicationsnamesecretssecret) | Removes a secret; its value is gone. |
| [`POST /api/v1/applications/{name}/secrets/{secret}/generate`](#post-apiv1applicationsnamesecretssecretgenerate) | Generates a value of 43 letters, digits, `-` and `_` (256 random bits) and stores it. |
| [`GET /api/v1/applications/{name}/sectors`](#get-apiv1applicationsnamesectors) | The sectors this application can be deployed into, for people who may design or deploy it. |
| [`GET /api/v1/applications/{name}/status`](#get-apiv1applicationsnamestatus) | The application's instances as Incus reports them, by module. |
| [`GET /api/v1/applications/{name}/versions`](#get-apiv1applicationsnameversions) | Versions of the application, newest first. |
| [`POST /api/v1/applications/{name}/versions`](#post-apiv1applicationsnameversions) | Releases the current draft as the next immutable published version. |
| [`GET /api/v1/applications/{name}/versions/{revision}`](#get-apiv1applicationsnameversionsrevision) | The document of one version. |
| [`GET /api/v1/applications/{name}/volumes`](#get-apiv1applicationsnamevolumes) | The application's volumes, with what Incus says about each now. |
| [`PATCH /api/v1/applications/{name}/volumes/{volume}`](#patch-apiv1applicationsnamevolumesvolume) | Grows one of the application's volumes, also while its instance runs. |
| [`DELETE /api/v1/applications/{name}/volumes/{volume}`](#delete-apiv1applicationsnamevolumesvolume) | Deletes one of the application's volumes and its snapshots, for good. |
| [`GET /api/v1/applications/{name}/volumes/{volume}/backups`](#get-apiv1applicationsnamevolumesvolumebackups) | The volume's backups, oldest first, whether each still exists, and its schedules. |
| [`POST /api/v1/applications/{name}/volumes/{volume}/backups`](#post-apiv1applicationsnamevolumesvolumebackups) | Backs the volume up now: a copy, through a short-lived snapshot, into the backup pool on another member. |
| [`DELETE /api/v1/applications/{name}/volumes/{volume}/backups/{backup}`](#delete-apiv1applicationsnamevolumesvolumebackupsbackup) | Deletes one backup copy. |
| [`POST /api/v1/applications/{name}/volumes/{volume}/backups/{backup}/export`](#post-apiv1applicationsnamevolumesvolumebackupsbackupexport) | Exports one of the volume's backups out of the cluster: the worker has Incus write an archive of the backup copy, encrypts it to the organisation's public age recipients and writes it, with a checksum and a manifest, to the export directory. |
| [`GET /api/v1/applications/{name}/volumes/{volume}/backups/{backup}/restoration`](#get-apiv1applicationsnamevolumesvolumebackupsbackuprestoration) | Dry run of restoring the volume from one of its backups: what is replaced (data written since the backup, the volume's snapshots), which instances must be stopped, where the safety backup goes, and the steps. |
| [`POST /api/v1/applications/{name}/volumes/{volume}/backups/{backup}/restore`](#post-apiv1applicationsnamevolumesvolumebackupsbackuprestore) | Restores the volume from one of its backups, after the dry run passes again and the volume's name is typed: a safety backup of the current data first (unless declined), then the backup is copied over the volume. |
| [`GET /api/v1/applications/{name}/volumes/{volume}/exports`](#get-apiv1applicationsnamevolumesvolumeexports) | The volume's exports, oldest first, and whether exports are configured. |
| [`POST /api/v1/applications/{name}/volumes/{volume}/exports/{export}/import`](#post-apiv1applicationsnamevolumesvolumeexportsexportimport) | Brings an export back into the cluster as a new backup of the volume. |
| [`PUT /api/v1/applications/{name}/volumes/{volume}/schedules`](#put-apiv1applicationsnamevolumesvolumeschedules) | Sets or turns off the volume's snapshot and backup schedules. |
| [`GET /api/v1/applications/{name}/volumes/{volume}/snapshots`](#get-apiv1applicationsnamevolumesvolumesnapshots) | The volume's snapshots, oldest first. |
| [`POST /api/v1/applications/{name}/volumes/{volume}/snapshots`](#post-apiv1applicationsnamevolumesvolumesnapshots) | Takes a snapshot of the volume, named after the time (`snap-YYYYMMDD-HHMMSS`). |
| [`DELETE /api/v1/applications/{name}/volumes/{volume}/snapshots/{snapshot}`](#delete-apiv1applicationsnamevolumesvolumesnapshotssnapshot) | Deletes one snapshot of the volume. |
| [`POST /api/v1/applications/{name}/volumes/{volume}/snapshots/{snapshot}/restore`](#post-apiv1applicationsnamevolumesvolumesnapshotssnapshotrestore) | Puts the volume back to a snapshot: everything written since is lost. |
| [`GET /api/v1/images/lookup`](#get-apiv1imageslookup) | Looks a container image up in its registry: the digest its name has now, and the processors, ports, directories, user and command it was built with. |

## Details

### `GET /api/v1/applications`

Applications the caller may see, each with design status, derived runtime status, replica health, and the actions they may take now. Needs `application.view`.

**Operation ID:** `applications`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `includeArchived` | query | boolean | no | `false` | Also list archived applications. Default false. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**With options** (`includeArchived`):

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications?includeArchived=true" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("applications", { query: { includeArchived: true } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "d071f69c-ac16-4096-a615-732d96bc7c55",
      "name": "blog",
      "latestRevision": null,
      "createdAt": "2027-01-02T13:59:35.101631Z",
      "updatedAt": "2027-01-02T13:59:35.101631Z",
      "description": "Company blog",
      "icon": "box",
      "project": {
        "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
        "slug": "shop",
        "name": "Online shop",
        "organizationId": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
        "organizationSlug": "acme"
      },
      "environment": {
        "id": "8e243867-e86f-4e66-9448-f28e6aa79ca6",
        "slug": "staging",
        "name": "Staging",
        "kind": "staging",
        "incusProject": "acme-shop-staging"
      },
      "archived": false,
      "design": {
        "status": "draft",
        "draftVersion": null,
        "validationErrors": 0,
        "publishedVersion": null,
        "hasUnpublishedChanges": false,
        "updatedAt": null
      },
      "deployment": {
        "status": "not-deployed",
        "observedAt": "2027-01-02T13:59:35.180285Z",
        "stale": false,
        "source": "mock",
        "deployedVersion": null,
        "modules": 0,
        "replicas": {
          "desired": 0,
          "running": 0,
          "healthy": 0,
          "unhealthy": 0
        },
        "images": [],
        "lastActivityAt": null,
        "operation": null
      },
      "actions": {
        "design": {
          "allowed": true,
          "reason": null
        },
        "deploy": {
          "allowed": true,
          "reason": null
        },
        "secrets": {
          "allowed": true,
          "reason": null
        },
        "archive": {
          "allowed": true,
          "reason": null
        },
        "start": {
          "allowed": false,
          "reason": "deploy a published version first"
        },
        "stop": {
          "allowed": false,
          "reason": "deploy a published version first"
        },
        "shutdown": {
          "allowed": false,
          "reason": "deploy a published version first"
        },
        "restart": {
          "allowed": false,
          "reason": "deploy a published version first"
        },
        "migrate": {
          "allowed": false,
          "reason": "deploy a published version first"
        }
      }
    },
    {
      "id": "1f10e710-2e74-4f11-8aa0-a0953e1378e5",
      "name": "shop",
      "latestRevision": 1,
      "createdAt": "2027-01-02T13:59:35.090782Z",
      "updatedAt": "2027-01-02T13:59:35.12311Z",
      "description": "Storefront, API and order database",
      "icon": "cart",
      "project": {
        "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
        "slug": "shop",
        "name": "Online shop",
        "organizationId": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
        "organizationSlug": "acme"
      },
      "environment": {
        "id": "692fd24c-da02-4801-b5d4-9818fd882154",
        "slug": "production",
        "name": "Production",
        "kind": "production",
        "incusProject": "shop-prod"
      },
      "archived": false,
      "design": {
        "status": "published",
        "draftVersion": 1,
        "validationErrors": 0,
        "publishedVersion": 1,
        "hasUnpublishedChanges": false,
        "updatedAt": "2027-01-02T13:59:35.12311Z"
      },
      "deployment": {
        "status": "degraded",
        "observedAt": "2027-01-02T13:59:35.180285Z",
        "stale": false,
        "source": "mock",
        "deployedVersion": 1,
        "modules": 3,
        "replicas": {
          "desired": 3,
          "running": 0,
          "healthy": 0,
          "unhealthy": 0
        },
        "images": [],
        "lastActivityAt": "2027-01-02T13:59:35.167836Z",
        "operation": null
      },
      "actions": {
        "design": {
          "allowed": true,
          "reason": null
        },
        "deploy": {
          "allowed": true,
          "reason": null
        },
        "secrets": {
          "allowed": true,
          "reason": null
        },
        "archive": {
          "allowed": true,
          "reason": null
        },
        "start": {
          "allowed": true,
          "reason": null
        },
        "stop": {
          "allowed": false,
          "reason": "nothing is running"
        },
        "shutdown": {
          "allowed": false,
          "reason": "nothing is running"
        },
        "restart": {
          "allowed": false,
          "reason": "nothing is running"
        },
        "migrate": {
          "allowed": true,
          "reason": null
        }
      }
    }
  ],
  "observedAt": "2027-01-02T13:59:35.180285Z",
  "stale": false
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

### `POST /api/v1/applications`

Creates an application in an environment, optionally with its first draft. Needs `application.create` on the environment's project.

**Operation ID:** `create_application`

**Needs:** `application.create` on the environment's project.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `description` | string | no | A free-text description, at most 200 characters. |
| `document` | object or null | no | The first draft (a Studio document), if any. |
| `environmentId` | string (uuid) | yes | The environment (and so the project) the application lives in. |
| `icon` | string or null | no | Icon key; `box` when omitted. |
| `name` | string | yes | Lowercase letters, digits and hyphens, starting with a letter; at most 40 characters. Fixed for the life of the application (instances are named after it). |

```json
{
  "name": "shop",
  "environmentId": "692fd24c-da02-4801-b5d4-9818fd882154",
  "description": "Storefront and order database",
  "icon": "cart"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"shop","environmentId":"692fd24c-da02-4801-b5d4-9818fd882154","description":"Storefront and order database","icon":"cart"}'
```

**TypeScript:**

```ts
const result = await client.request("create_application", { body /* the request body above */ });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "1f10e710-2e74-4f11-8aa0-a0953e1378e5",
  "name": "shop",
  "latestRevision": null,
  "createdAt": "2027-01-02T13:59:35.090782Z",
  "updatedAt": "2027-01-02T13:59:35.090782Z",
  "description": "Storefront and order database",
  "icon": "cart",
  "project": {
    "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
    "slug": "shop",
    "name": "Online shop",
    "organizationId": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
    "organizationSlug": "acme"
  },
  "environment": {
    "id": "692fd24c-da02-4801-b5d4-9818fd882154",
    "slug": "production",
    "name": "Production",
    "kind": "production",
    "incusProject": "shop-prod"
  },
  "archived": false,
  "design": {
    "status": "draft",
    "draftVersion": null,
    "validationErrors": 0,
    "publishedVersion": null,
    "hasUnpublishedChanges": false,
    "updatedAt": null
  },
  "deployment": {
    "status": "not-deployed",
    "observedAt": "2027-01-02T13:59:35.096322Z",
    "stale": false,
    "source": "mock",
    "deployedVersion": null,
    "modules": 0,
    "replicas": {
      "desired": 0,
      "running": 0,
      "healthy": 0,
      "unhealthy": 0
    },
    "images": [],
    "lastActivityAt": null,
    "operation": null
  },
  "actions": {
    "design": {
      "allowed": true,
      "reason": null
    },
    "deploy": {
      "allowed": true,
      "reason": null
    },
    "secrets": {
      "allowed": true,
      "reason": null
    },
    "archive": {
      "allowed": true,
      "reason": null
    },
    "start": {
      "allowed": false,
      "reason": "deploy a published version first"
    },
    "stop": {
      "allowed": false,
      "reason": "deploy a published version first"
    },
    "shutdown": {
      "allowed": false,
      "reason": "deploy a published version first"
    },
    "restart": {
      "allowed": false,
      "reason": "deploy a published version first"
    },
    "migrate": {
      "allowed": false,
      "reason": "deploy a published version first"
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
| `409` | `already_exists`, `conflict`, `draft_conflict` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}`

One application with its modules (desired and observed), versions and recent operations. Needs `application.view`.

**Operation ID:** `application`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("application", { params: { name: "shop" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "application": {
    "id": "1f10e710-2e74-4f11-8aa0-a0953e1378e5",
    "name": "shop",
    "latestRevision": 1,
    "createdAt": "2027-01-02T13:59:35.090782Z",
    "updatedAt": "2027-01-02T13:59:35.12311Z",
    "description": "Storefront, API and order database",
    "icon": "cart",
    "project": {
      "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
      "slug": "shop",
      "name": "Online shop",
      "organizationId": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
      "organizationSlug": "acme"
    },
    "environment": {
      "id": "692fd24c-da02-4801-b5d4-9818fd882154",
      "slug": "production",
      "name": "Production",
      "kind": "production",
      "incusProject": "shop-prod"
    },
    "archived": false,
    "design": {
      "status": "published",
      "draftVersion": 1,
      "validationErrors": 0,
      "publishedVersion": 1,
      "hasUnpublishedChanges": false,
      "updatedAt": "2027-01-02T13:59:35.12311Z"
    },
    "deployment": {
      "status": "degraded",
      "observedAt": "2027-01-02T13:59:35.180285Z",
      "stale": false,
      "source": "mock",
      "deployedVersion": 1,
      "modules": 3,
      "replicas": {
        "desired": 3,
        "running": 0,
        "healthy": 0,
        "unhealthy": 0
      },
      "images": [],
      "lastActivityAt": "2027-01-02T13:59:35.167836Z",
      "operation": null
    },
    "actions": {
      "design": {
        "allowed": true,
        "reason": null
      },
      "deploy": {
        "allowed": true,
        "reason": null
      },
      "secrets": {
        "allowed": true,
        "reason": null
      },
      "archive": {
        "allowed": true,
        "reason": null
      },
      "start": {
        "allowed": true,
        "reason": null
      },
      "stop": {
        "allowed": false,
        "reason": "nothing is running"
      },
      "shutdown": {
        "allowed": false,
        "reason": "nothing is running"
      },
      "restart": {
        "allowed": false,
        "reason": "nothing is running"
      },
      "migrate": {
        "allowed": true,
        "reason": null
      }
    }
  },
  "modules": [
    {
      "module": "web-01",
      "name": "web-01",
      "replicas": 1,
      "availability": "stateless",
      "instances": []
    },
    {
      "module": "db-01",
      "name": "db-01",
      "replicas": 1,
      "availability": "stateful",
      "instances": []
    }
  ],
  "services": [],
  "versions": [
    {
      "revision": 1,
      "published": true,
      "label": "First release",
      "draftVersion": 1,
      "createdBy": "token:docs-verifier",
      "createdByName": null,
      "createdAt": "2027-01-02T13:59:35.133341Z"
    }
  ],
  "operations": []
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
| `503` | `sector_not_configured`, `database_not_configured`, `store_unavailable` |

### `PATCH /api/v1/applications/{name}`

Changes an application's description or icon (its name cannot change). Needs `application.design`.

**Operation ID:** `update_application`

**Needs:** `application.design`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `description` | string or null | no | A new description, at most 200 characters. |
| `icon` | string or null | no | A new icon key: 1 to 40 lowercase letters, digits and hyphens. |

```json
{
  "description": "Storefront, API and order database"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PATCH "$APELORA_URL/api/v1/applications/shop" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"description":"Storefront, API and order database"}'
```

**TypeScript:**

```ts
const result = await client.request("update_application", { params: { name: "shop" }, body: { description: "Storefront, API and order database" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "1f10e710-2e74-4f11-8aa0-a0953e1378e5",
  "name": "shop",
  "latestRevision": null,
  "createdAt": "2027-01-02T13:59:35.090782Z",
  "updatedAt": "2027-01-02T13:59:35.111353Z",
  "description": "Storefront, API and order database",
  "icon": "cart",
  "project": {
    "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
    "slug": "shop",
    "name": "Online shop",
    "organizationId": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
    "organizationSlug": "acme"
  },
  "environment": {
    "id": "692fd24c-da02-4801-b5d4-9818fd882154",
    "slug": "production",
    "name": "Production",
    "kind": "production",
    "incusProject": "shop-prod"
  },
  "archived": false,
  "design": {
    "status": "draft",
    "draftVersion": null,
    "validationErrors": 0,
    "publishedVersion": null,
    "hasUnpublishedChanges": false,
    "updatedAt": null
  },
  "deployment": {
    "status": "not-deployed",
    "observedAt": "2027-01-02T13:59:35.116139Z",
    "stale": false,
    "source": "mock",
    "deployedVersion": null,
    "modules": 0,
    "replicas": {
      "desired": 0,
      "running": 0,
      "healthy": 0,
      "unhealthy": 0
    },
    "images": [],
    "lastActivityAt": null,
    "operation": null
  },
  "actions": {
    "design": {
      "allowed": true,
      "reason": null
    },
    "deploy": {
      "allowed": true,
      "reason": null
    },
    "secrets": {
      "allowed": true,
      "reason": null
    },
    "archive": {
      "allowed": true,
      "reason": null
    },
    "start": {
      "allowed": false,
      "reason": "deploy a published version first"
    },
    "stop": {
      "allowed": false,
      "reason": "deploy a published version first"
    },
    "shutdown": {
      "allowed": false,
      "reason": "deploy a published version first"
    },
    "restart": {
      "allowed": false,
      "reason": "deploy a published version first"
    },
    "migrate": {
      "allowed": false,
      "reason": "deploy a published version first"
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
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/applications/{name}/archive`

Archives an application that is not running; it leaves the default list and keeps its data. Needs `application.delete`.

**Operation ID:** `archive_application`

**Needs:** `application.delete`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/blog/archive" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("archive_application", { params: { name: "blog" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `still_running` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/applications/{name}/deployments`

Deploys the design: saves it as a new revision and queues the planned changes. Refuses the whole deployment if any module conflicts with an existing instance. Needs `deploy`.

**Operation ID:** `deploy_application`

**Needs:** `deploy`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `Idempotency-Key` | header | string | no | — | Makes the request safe to repeat |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `confirmDisruption` | boolean | no | Required when the plan rebuilds a singleton or stateful module (`rebuild`): it acknowledges that the module is stopped while it is rebuilt. Data on volumes is kept. |
| `connections` | list of object or null | no | The design's connections; enforced when the control plane has a network uplink. |
| `connections[].from` | string | yes | The module that opens the connection (the cable's output side). |
| `connections[].port` | integer or null | no | `None`: any port of the transport (the protocol has no well-known port). |
| `connections[].to` | string | yes | The module it may reach. |
| `connections[].transport` | string | yes | `tcp` or `udp`. |
| `document` | object | yes | The Studio document, saved as an immutable revision. Ignored when `version` is given. |
| `modules` | list of object | yes | The modules to run, each with its instance specification and replicas. |
| `modules[].availability` | one of `stateless`, `singleton`, `stateful` | no | `stateless` (interchangeable replicas, recreated when lost), `singleton` (exactly one instance; the default) or `stateful` (holds data, one writer). |
| `modules[].dnsResolver` | boolean | no | This module answers service names for the application. Absent means it does not: a resolver is never added unless the design asks for one. |
| `modules[].guestOs` | one of `linux`, `windows` | no | The operating system inside (from the class): decides which sessions it offers. |
| `modules[].internet` | one of `none`, `web`, `any` | no | What it may reach outside the application (enforced with the connections). |
| `modules[].module` | string | yes | The module's stable id in the design (e.g. `nginx-01`). |
| `modules[].readiness` | object or null | no | — |
| `modules[].replicas` | integer | no | How many instances (1–9); more than one only for stateless modules. |
| `modules[].spec` | object | yes | Image, kind and settings; the control plane sets the name, project and owner. |
| `project` | string | yes | The Incus project to deploy into. It must be on the control plane's allow-list. |
| `published` | list of object | no | Ports reachable from outside the application (needs connections to be enforced). |
| `published[].module` | string | yes | The module whose port is published. |
| `published[].port` | integer | yes | The port number. |
| `published[].transport` | string | yes | `tcp` or `udp`. |
| `removeMissing` | boolean | no | Also delete the application's instances that are no longer in the design. |
| `sector` | string or null | no | The sector to deploy into: a registered sector that admits the project, or the home sector, by name. Absent: the application's own sector, or the home sector for one that was never deployed. An application stays in the sector of its first deployment. |
| `version` | integer or null | no | Deploy this published version (its stored document) instead of saving `document` as a new revision. Drafts can never be deployed. |

```json
{
  "project": "shop-prod",
  "document": {
    "apiVersion": "fabric.apelora/v1alpha1",
    "kind": "ApplicationAssembly",
    "metadata": {
      "name": "shop",
      "uid": "assembly-shop"
    },
    "spec": {
      "modules": [],
      "connections": []
    }
  },
  "modules": [
    {
      "module": "web-01",
      "replicas": 1,
      "availability": "stateless",
      "spec": {
        "project": "shop-prod",
        "name": "shop-web-01",
        "kind": "container",
        "start": true,
        "source": {
          "protocol": "oci",
          "server": "https://docker.io",
          "alias": "library/nginx@sha256:eb1c896deef834f4e056829fd6dadac8305501f16cc71ba65fb252c8d0aa168e"
        },
        "architectures": [
          "x86_64",
          "aarch64"
        ],
        "config": {
          "limits.cpu": "1",
          "limits.memory": "512MiB"
        }
      }
    },
    {
      "module": "db-01",
      "replicas": 1,
      "availability": "stateful",
      "spec": {
        "project": "shop-prod",
        "name": "shop-db-01",
        "kind": "container",
        "start": true,
        "source": {
          "protocol": "simplestreams",
          "server": "https://images.linuxcontainers.org",
          "alias": "debian/13"
        },
        "architectures": [
          "x86_64",
          "aarch64"
        ],
        "config": {
          "limits.cpu": "2",
          "limits.memory": "2GiB"
        },
        "volumes": [
          {
            "name": "data",
            "sizeMib": 10240,
            "path": "/var/lib/data"
          }
        ]
      }
    },
    {
      "module": "cache-01",
      "replicas": 1,
      "availability": "stateful",
      "spec": {
        "project": "shop-prod",
        "name": "shop-cache-01",
        "kind": "container",
        "start": true,
        "source": {
          "protocol": "simplestreams",
          "server": "https://images.linuxcontainers.org",
          "alias": "debian/13"
        },
        "architectures": [
          "x86_64",
          "aarch64"
        ],
        "config": {
          "limits.cpu": "1",
          "limits.memory": "1GiB"
        },
        "volumes": [
          {
            "name": "cache",
            "sizeMib": 2048,
            "path": "/var/cache/shop"
          }
        ]
      }
    }
  ],
  "connections": [
    {
      "from": "web-01",
      "to": "db-01",
      "transport": "tcp",
      "port": 5432
    },
    {
      "from": "web-01",
      "to": "cache-01",
      "transport": "tcp",
      "port": 6379
    }
  ],
  "published": [
    {
      "module": "web-01",
      "transport": "tcp",
      "port": 80
    }
  ],
  "removeMissing": false,
  "version": 1
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
# Generate once per distinct change; keep this value when retrying.
IDEMPOTENCY_KEY=$(uuidgen)
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/shop/deployments" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Idempotency-Key: $IDEMPOTENCY_KEY" \
  -H "Content-Type: application/json" \
  --data-raw '{"project":"shop-prod","document":{"apiVersion":"fabric.apelora/v1alpha1","kind":"ApplicationAssembly","metadata":{"name":"shop","uid":"assembly-shop"},"spec":{"modules":[],"connections":[]}},"modules":[{"module":"web-01","replicas":1,"availability":"stateless","spec":{"project":"shop-prod","name":"shop-web-01","kind":"container","start":true,"source":{"protocol":"oci","server":"https://docker.io","alias":"library/nginx@sha256:eb1c896deef834f4e056829fd6dadac8305501f16cc71ba65fb252c8d0aa168e"},"architectures":["x86_64","aarch64"],"config":{"limits.cpu":"1","limits.memory":"512MiB"}}},{"module":"db-01","replicas":1,"availability":"stateful","spec":{"project":"shop-prod","name":"shop-db-01","kind":"container","start":true,"source":{"protocol":"simplestreams","server":"https://images.linuxcontainers.org","alias":"debian/13"},"architectures":["x86_64","aarch64"],"config":{"limits.cpu":"2","limits.memory":"2GiB"},"volumes":[{"name":"data","sizeMib":10240,"path":"/var/lib/data"}]}},{"module":"cache-01","replicas":1,"availability":"stateful","spec":{"project":"shop-prod","name":"shop-cache-01","kind":"container","start":true,"source":{"protocol":"simplestreams","server":"https://images.linuxcontainers.org","alias":"debian/13"},"architectures":["x86_64","aarch64"],"config":{"limits.cpu":"1","limits.memory":"1GiB"},"volumes":[{"name":"cache","sizeMib":2048,"path":"/var/cache/shop"}]}}],"connections":[{"from":"web-01","to":"db-01","transport":"tcp","port":5432},{"from":"web-01","to":"cache-01","transport":"tcp","port":6379}],"published":[{"module":"web-01","transport":"tcp","port":80}],"removeMissing":false,"version":1}'
```

**TypeScript:**

```ts
const result = await client.request("deploy_application", { params: { name: "shop" }, body /* the request body above */, idempotencyKey: newIdempotencyKey() });
```

**Response `202`** — Accepted: the work is queued; the response says how to follow it..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "application": "shop",
  "revision": 1,
  "sector": "default",
  "plan": {
    "items": [
      {
        "module": "web-01",
        "replica": 1,
        "instance": "shop-web-01",
        "action": "create",
        "reason": "not deployed yet"
      },
      {
        "module": "db-01",
        "replica": 1,
        "instance": "shop-db-01",
        "action": "create",
        "reason": "not deployed yet"
      }
    ],
    "warnings": [
      "single points of failure: cache-01, db-01, web-01 run as one instance",
      "not published: web-01 (publishing needs enforced connections and APELORA_SERVICE_ADDRESSES)",
      "connections are not enforced: the control plane has no network uplink (APELORA_NETWORK_UPLINK); instances share the project's network"
    ],
    "quota": {
      "allowed": true,
      "adding": {
        "instances": 3,
        "cpu": 4,
        "memoryBytes": 3758096384,
        "diskBytes": 45097156608
      },
      "scopes": [
        {
          "kind": "project",
          "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
          "name": "Online shop",
          "dimensions": [
            {
              "dimension": "instances",
              "used": 0,
              "adding": 3,
              "limit": 20,
              "exceeded": false
            },
            {
              "dimension": "cpu",
              "used": 0,
              "adding": 4,
              "limit": 16,
              "exceeded": false
            }
          ]
        }
      ]
    }
  },
  "jobs": [
    {
      "module": "web-01",
      "instance": "shop-web-01",
      "action": "create",
      "jobId": "06c75474-491e-4b06-8fe9-ad37dbe63f64"
    },
    {
      "module": "db-01",
      "instance": "shop-db-01",
      "action": "create",
      "jobId": "5bbd124c-a0af-40a9-8b9b-c7ffd953277f"
    }
  ],
  "networkJob": null
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request`, `sector_unsupported`, `unknown_sector` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `project_not_allowed`, `sector_not_admitted`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `already_exists`, `archived`, `confirmation_required`, `conflict`, `incus_project_exists`, `network_not_allowed`, `not_published`, `operation_in_progress`, `plan_conflict`, `project_mismatch`, `quota_exceeded`, `secret_not_set`, `sector_mismatch`, `sector_not_ready`, `sector_quota_unsupported`, `service_range_exhausted` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `changes_wait`, `incus_project_not_ready`, `quota_unverifiable`, `sector_not_configured`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}/draft`

The application's working document. 404 when it has none yet. Needs `application.view`.

**Operation ID:** `application_draft`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/draft" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("application_draft", { params: { name: "shop" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "version": 1,
  "document": {
    "apiVersion": "fabric.apelora/v1alpha1",
    "kind": "ApplicationAssembly",
    "metadata": {
      "name": "shop",
      "uid": "assembly-shop"
    },
    "spec": {
      "connections": [],
      "modules": []
    }
  },
  "validationErrors": [],
  "updatedBy": "token:docs-verifier",
  "updatedAt": "2027-01-02T13:59:35.12311Z"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `no_draft`, `not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `database_not_configured`, `store_unavailable` |

### `PUT /api/v1/applications/{name}/draft`

Saves the draft as the next version. Refused with 409 `draft_conflict` (and the current version) when someone saved since `baseVersion`; nothing is overwritten. Needs `application.design`.

**Operation ID:** `save_application_draft`

**Needs:** `application.design`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `baseVersion` | integer or null | no | The draft version this edit started from; omit only for the first save. |
| `document` | object | yes | A Studio document (the application assembly format the Studio imports and exports). |

```json
{
  "document": {
    "apiVersion": "fabric.apelora/v1alpha1",
    "kind": "ApplicationAssembly",
    "metadata": {
      "name": "shop",
      "uid": "assembly-shop"
    },
    "spec": {
      "modules": [],
      "connections": []
    }
  }
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/applications/shop/draft" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"document":{"apiVersion":"fabric.apelora/v1alpha1","kind":"ApplicationAssembly","metadata":{"name":"shop","uid":"assembly-shop"},"spec":{"modules":[],"connections":[]}}}'
```

**TypeScript:**

```ts
const result = await client.request("save_application_draft", { params: { name: "shop" }, body /* the request body above */ });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "version": 1,
  "document": {
    "apiVersion": "fabric.apelora/v1alpha1",
    "kind": "ApplicationAssembly",
    "metadata": {
      "name": "shop",
      "uid": "assembly-shop"
    },
    "spec": {
      "connections": [],
      "modules": []
    }
  },
  "validationErrors": [],
  "updatedBy": "token:docs-verifier",
  "updatedAt": "2027-01-02T13:59:35.12311Z"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `draft_conflict` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}/events`

What happened to the application, newest first. Needs `application.view`. A caller who also holds `audit.read` on the application gets its audit rows as the audit log holds them: creation, saves, versions, deployments, operations, sessions and refusals, with their `detail`. Anyone else gets only its lifecycle actions (`application.*`) that were carried out or failed, with an empty `detail`: no refusals, no other actions and nothing of what was sent.

**Operation ID:** `application_events`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/events" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("application_events", { params: { name: "shop" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "items": [
    {
      "id": 87,
      "at": "2027-01-02T13:59:35.231499Z",
      "actor": "token:docs-verifier",
      "actorType": "token",
      "actorName": "docs-verifier",
      "action": "application.secret.remove",
      "target": "application:shop/secret:payment-api-key",
      "outcome": "success",
      "scope": {
        "application": "1f10e710-2e74-4f11-8aa0-a0953e1378e5",
        "organization": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
        "project": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278"
      },
      "detail": {
        "application": "shop",
        "name": "docs-verifier",
        "requestId": "56e6c4ac-4bd2-4c31-964d-0583886a3afe",
        "role": "fabric-admin",
        "secret": "payment-api-key"
      }
    },
    {
      "id": 86,
      "at": "2027-01-02T13:59:35.218688Z",
      "actor": "token:docs-verifier",
      "actorType": "token",
      "actorName": "docs-verifier",
      "action": "application.secret.set",
      "target": "application:shop/secret:db-password",
      "outcome": "success",
      "scope": {
        "application": "1f10e710-2e74-4f11-8aa0-a0953e1378e5",
        "organization": "17469fc1-944e-40bc-8bdb-91c4d33171b1",
        "project": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278"
      },
      "detail": {
        "application": "shop",
        "generated": true,
        "name": "docs-verifier",
        "requestId": "a7c06f0f-4a39-4188-9924-7c157be78eec",
        "role": "fabric-admin",
        "secret": "db-password",
        "version": 1
      }
    }
  ],
  "next": null,
  "archivedUpTo": null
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

### `GET /api/v1/applications/{name}/migration`

Dry run of migrating the application to another server: for each instance whether it keeps running, what is copied and what blocks it. Changes nothing. Needs `application.operate`.

**Operation ID:** `preview_application_migration`

**Needs:** `application.operate`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `target` | query | string | yes | — | The server to move the application to. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/migration?target=mock-member-02" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("preview_application_migration", { params: { name: "shop" }, query: { target: "mock-member-02" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "source": {
    "provider": "mock",
    "observedAt": "2027-01-02T13:59:35.808883Z"
  },
  "target": "mock-member-02",
  "items": [
    {
      "module": "cache-01",
      "instance": "shop-cache-01",
      "from": "mock-member-01",
      "alreadyThere": false,
      "live": false,
      "stops": true,
      "copyMib": 2048,
      "blocked": [],
      "notes": [
        "it stops for the move (a container cannot move while running) and starts again on mock-member-02",
        "1 volume (2048 MiB) copied to mock-member-02; the old copies are deleted once it runs there"
      ]
    },
    {
      "module": "db-01",
      "instance": "shop-db-01",
      "from": "mock-member-01",
      "alreadyThere": false,
      "live": false,
      "stops": true,
      "copyMib": 10240,
      "blocked": [],
      "notes": [
        "it stops for the move (a container cannot move while running) and starts again on mock-member-02",
        "1 volume (10240 MiB) copied to mock-member-02; the old copies are deleted once it runs there"
      ]
    }
  ],
  "possible": true,
  "stops": [
    "shop-cache-01",
    "shop-db-01",
    "shop-web-01"
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `project_not_allowed`, `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `not_deployed`, `sector_operation_unsupported` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `database_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}/operations`

Recent operations of the application, newest first. Needs `application.view`.

**Operation ID:** `application_operations`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/operations" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("application_operations", { params: { name: "shop" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": []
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

### `POST /api/v1/applications/{name}/operations`

Starts, shuts down (graceful), stops (immediate), restarts or migrates the application's instances, in dependency order where that matters, as an asynchronous operation. Succeeds only when Incus confirms each instance's state (and, for a migration, its new server). Needs `application.operate` on the application. It only touches instances this application owns; networks, volumes, data and other applications are left alone.

**Operation ID:** `operate_application`

**Needs:** `application.operate` on the application.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `Idempotency-Key` | header | string | no | — | Makes the request safe to repeat |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `action` | one of `start`, `stop`, `shutdown`, `restart`, `migrate`, `update` | yes | `start`, `shutdown` (graceful), `stop` (immediate power-off), `restart` or `migrate`. `update` is started by a deployment and cannot be asked for here. |
| `confirmDisruption` | boolean | no | Required to stop or restart an application that has single-instance or stateful modules: it acknowledges that their clients lose service meanwhile. |
| `target` | string or null | no | The server to move the application to. Needed for `migrate`, ignored otherwise. |

```json
{
  "action": "stop",
  "confirmDisruption": true
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
# Generate once per distinct change; keep this value when retrying.
IDEMPOTENCY_KEY=$(uuidgen)
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/shop/operations" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Idempotency-Key: $IDEMPOTENCY_KEY" \
  -H "Content-Type: application/json" \
  --data-raw '{"action":"stop","confirmDisruption":true}'
```

**TypeScript:**

```ts
const result = await client.request("operate_application", { params: { name: "shop" }, body: { action: "stop", confirmDisruption: true }, idempotencyKey: newIdempotencyKey() });
```

**Response `202`** — Accepted: the work is queued; the response says how to follow it..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "operation": {
    "id": "a52c68a5-a42a-4131-b387-5dcfb277fae1",
    "kind": "stop",
    "state": "pending",
    "requestedBy": "token:docs-verifier",
    "requestedByName": null,
    "createdAt": "2027-01-02T13:59:38.628179Z",
    "startedAt": null,
    "finishedAt": null,
    "error": null,
    "phases": [
      {
        "action": "poweroff",
        "state": "pending",
        "steps": [
          {
            "instance": "shop-web-01",
            "module": "web-01",
            "state": "pending",
            "error": null
          }
        ]
      },
      {
        "action": "poweroff",
        "state": "pending",
        "steps": [
          {
            "instance": "shop-cache-01",
            "module": "cache-01",
            "state": "pending",
            "error": null
          },
          {
            "instance": "shop-db-01",
            "module": "db-01",
            "state": "pending",
            "error": null
          }
        ]
      }
    ],
    "stepsDone": 0,
    "stepsTotal": 3
  },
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
| `409` | `action_not_available`, `already_running`, `already_stopped`, `confirmation_required`, `member_unreachable`, `migration_blocked`, `not_deployed`, `nothing_deployed`, `nothing_to_do`, `operation_in_progress`, `sector_operation_unsupported` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `incus_unreachable` |
| `503` | `changes_wait`, `sector_not_configured`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}/operations/{id}`

One operation with the progress of each phase and instance. Needs `application.view`.

**Operation ID:** `application_operation`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `id` | path | string (uuid) | yes | — | Operation id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/operations/a52c68a5-a42a-4131-b387-5dcfb277fae1" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("application_operation", { params: { name: "shop", id: "a52c68a5-a42a-4131-b387-5dcfb277fae1" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "a52c68a5-a42a-4131-b387-5dcfb277fae1",
  "kind": "stop",
  "state": "succeeded",
  "requestedBy": "token:docs-verifier",
  "requestedByName": null,
  "createdAt": "2027-01-02T13:59:38.628179Z",
  "startedAt": "2027-01-02T13:59:38.64714Z",
  "finishedAt": "2027-01-02T13:59:44.739093Z",
  "error": null,
  "phases": [
    {
      "action": "poweroff",
      "state": "succeeded",
      "steps": [
        {
          "instance": "shop-web-01",
          "module": "web-01",
          "state": "succeeded",
          "error": null
        }
      ]
    },
    {
      "action": "poweroff",
      "state": "succeeded",
      "steps": [
        {
          "instance": "shop-cache-01",
          "module": "cache-01",
          "state": "succeeded",
          "error": null
        },
        {
          "instance": "shop-db-01",
          "module": "db-01",
          "state": "succeeded",
          "error": null
        }
      ]
    }
  ],
  "stepsDone": 3,
  "stepsTotal": 3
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

### `POST /api/v1/applications/{name}/plan`

What deploying the design would change, without changing anything. Needs `deploy`.

**Operation ID:** `plan_application`

**Needs:** `deploy`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `connections` | list of object or null | no | The design's connections; enforced when the control plane has a network uplink. |
| `connections[].from` | string | yes | The module that opens the connection (the cable's output side). |
| `connections[].port` | integer or null | no | `None`: any port of the transport (the protocol has no well-known port). |
| `connections[].to` | string | yes | The module it may reach. |
| `connections[].transport` | string | yes | `tcp` or `udp`. |
| `modules` | list of object | yes | The modules to run, each with its instance specification and replicas. |
| `modules[].availability` | one of `stateless`, `singleton`, `stateful` | no | `stateless` (interchangeable replicas, recreated when lost), `singleton` (exactly one instance; the default) or `stateful` (holds data, one writer). |
| `modules[].dnsResolver` | boolean | no | This module answers service names for the application. Absent means it does not: a resolver is never added unless the design asks for one. |
| `modules[].guestOs` | one of `linux`, `windows` | no | The operating system inside (from the class): decides which sessions it offers. |
| `modules[].internet` | one of `none`, `web`, `any` | no | What it may reach outside the application (enforced with the connections). |
| `modules[].module` | string | yes | The module's stable id in the design (e.g. `nginx-01`). |
| `modules[].readiness` | object or null | no | — |
| `modules[].replicas` | integer | no | How many instances (1–9); more than one only for stateless modules. |
| `modules[].spec` | object | yes | Image, kind and settings; the control plane sets the name, project and owner. |
| `project` | string | yes | The Incus project to deploy into. It must be on the control plane's allow-list. |
| `published` | list of object | no | Ports reachable from outside the application (needs connections to be enforced). |
| `published[].module` | string | yes | The module whose port is published. |
| `published[].port` | integer | yes | The port number. |
| `published[].transport` | string | yes | `tcp` or `udp`. |
| `sector` | string or null | no | The sector to deploy into: a registered sector that admits the project, or the home sector, by name. Absent: the application's own sector, or the home sector for one that was never deployed. An application stays in the sector of its first deployment. |

```json
{
  "project": "shop-prod",
  "modules": [
    {
      "module": "web-01",
      "replicas": 1,
      "availability": "stateless",
      "spec": {
        "project": "shop-prod",
        "name": "shop-web-01",
        "kind": "container",
        "start": true,
        "source": {
          "protocol": "oci",
          "server": "https://docker.io",
          "alias": "library/nginx@sha256:eb1c896deef834f4e056829fd6dadac8305501f16cc71ba65fb252c8d0aa168e"
        },
        "architectures": [
          "x86_64",
          "aarch64"
        ],
        "config": {
          "limits.cpu": "1",
          "limits.memory": "512MiB"
        }
      }
    },
    {
      "module": "db-01",
      "replicas": 1,
      "availability": "stateful",
      "spec": {
        "project": "shop-prod",
        "name": "shop-db-01",
        "kind": "container",
        "start": true,
        "source": {
          "protocol": "simplestreams",
          "server": "https://images.linuxcontainers.org",
          "alias": "debian/13"
        },
        "architectures": [
          "x86_64",
          "aarch64"
        ],
        "config": {
          "limits.cpu": "2",
          "limits.memory": "2GiB"
        },
        "volumes": [
          {
            "name": "data",
            "sizeMib": 10240,
            "path": "/var/lib/data"
          }
        ]
      }
    },
    {
      "module": "cache-01",
      "replicas": 1,
      "availability": "stateful",
      "spec": {
        "project": "shop-prod",
        "name": "shop-cache-01",
        "kind": "container",
        "start": true,
        "source": {
          "protocol": "simplestreams",
          "server": "https://images.linuxcontainers.org",
          "alias": "debian/13"
        },
        "architectures": [
          "x86_64",
          "aarch64"
        ],
        "config": {
          "limits.cpu": "1",
          "limits.memory": "1GiB"
        },
        "volumes": [
          {
            "name": "cache",
            "sizeMib": 2048,
            "path": "/var/cache/shop"
          }
        ]
      }
    }
  ],
  "connections": [
    {
      "from": "web-01",
      "to": "db-01",
      "transport": "tcp",
      "port": 5432
    },
    {
      "from": "web-01",
      "to": "cache-01",
      "transport": "tcp",
      "port": 6379
    }
  ],
  "published": [
    {
      "module": "web-01",
      "transport": "tcp",
      "port": 80
    }
  ]
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/shop/plan" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"project":"shop-prod","modules":[{"module":"web-01","replicas":1,"availability":"stateless","spec":{"project":"shop-prod","name":"shop-web-01","kind":"container","start":true,"source":{"protocol":"oci","server":"https://docker.io","alias":"library/nginx@sha256:eb1c896deef834f4e056829fd6dadac8305501f16cc71ba65fb252c8d0aa168e"},"architectures":["x86_64","aarch64"],"config":{"limits.cpu":"1","limits.memory":"512MiB"}}},{"module":"db-01","replicas":1,"availability":"stateful","spec":{"project":"shop-prod","name":"shop-db-01","kind":"container","start":true,"source":{"protocol":"simplestreams","server":"https://images.linuxcontainers.org","alias":"debian/13"},"architectures":["x86_64","aarch64"],"config":{"limits.cpu":"2","limits.memory":"2GiB"},"volumes":[{"name":"data","sizeMib":10240,"path":"/var/lib/data"}]}},{"module":"cache-01","replicas":1,"availability":"stateful","spec":{"project":"shop-prod","name":"shop-cache-01","kind":"container","start":true,"source":{"protocol":"simplestreams","server":"https://images.linuxcontainers.org","alias":"debian/13"},"architectures":["x86_64","aarch64"],"config":{"limits.cpu":"1","limits.memory":"1GiB"},"volumes":[{"name":"cache","sizeMib":2048,"path":"/var/cache/shop"}]}}],"connections":[{"from":"web-01","to":"db-01","transport":"tcp","port":5432},{"from":"web-01","to":"cache-01","transport":"tcp","port":6379}],"published":[{"module":"web-01","transport":"tcp","port":80}]}'
```

**TypeScript:**

```ts
const result = await client.request("plan_application", { params: { name: "shop" }, body /* the request body above */ });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "items": [
    {
      "module": "web-01",
      "replica": 1,
      "instance": "shop-web-01",
      "action": "create",
      "reason": "not deployed yet"
    },
    {
      "module": "db-01",
      "replica": 1,
      "instance": "shop-db-01",
      "action": "create",
      "reason": "not deployed yet"
    }
  ],
  "warnings": [
    "single points of failure: cache-01, db-01, web-01 run as one instance",
    "not published: web-01 (publishing needs enforced connections and APELORA_SERVICE_ADDRESSES)",
    "connections are not enforced: the control plane has no network uplink (APELORA_NETWORK_UPLINK); instances share the project's network"
  ],
  "quota": {
    "allowed": true,
    "adding": {
      "instances": 3,
      "cpu": 4,
      "memoryBytes": 3758096384,
      "diskBytes": 45097156608
    },
    "scopes": [
      {
        "kind": "project",
        "id": "29e3d34e-c05b-41ab-bf3b-c4f7ebb2f278",
        "name": "Online shop",
        "dimensions": [
          {
            "dimension": "instances",
            "used": 0,
            "adding": 3,
            "limit": 20,
            "exceeded": false
          },
          {
            "dimension": "cpu",
            "used": 0,
            "adding": 4,
            "limit": 16,
            "exceeded": false
          }
        ]
      }
    ]
  }
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request`, `sector_unsupported`, `unknown_sector` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `project_not_allowed`, `sector_not_admitted`, `account_disabled`, `forbidden`, `mfa_required` |
| `409` | `project_mismatch`, `secret_not_set`, `sector_mismatch`, `sector_not_ready`, `sector_quota_unsupported` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `changes_wait`, `quota_unverifiable`, `sector_not_configured`, `store_unavailable` |

### `POST /api/v1/applications/{name}/restore`

Brings an archived application back. Needs `application.delete`.

**Operation ID:** `restore_application`

**Needs:** `application.delete`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/blog/restore" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("restore_application", { params: { name: "blog" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `still_running` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}/secrets`

The application's secrets by name: their versions, when each was set and by whom. Never a value. Needs `application.view`.

**Operation ID:** `application_secrets`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/secrets" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("application_secrets", { params: { name: "shop" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "configured": true,
  "items": [
    {
      "name": "db-password",
      "version": 1,
      "createdAt": "2027-01-02T13:59:35.218688Z",
      "updatedAt": "2027-01-02T13:59:35.218688Z",
      "updatedBy": "token:docs-verifier",
      "updatedByName": "docs-verifier"
    },
    {
      "name": "payment-api-key",
      "version": 1,
      "createdAt": "2027-01-02T13:59:35.21187Z",
      "updatedAt": "2027-01-02T13:59:35.21187Z",
      "updatedBy": "token:docs-verifier",
      "updatedByName": "docs-verifier"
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

### `PUT /api/v1/applications/{name}/secrets/{secret}`

Sets a secret, or replaces its value. The answer never holds the value, and nothing returns it later. Instances that run keep the value they were made with; the next deployment replaces them. Needs `application.secret.manage`; audited without the value.

**Operation ID:** `set_application_secret`

**Needs:** `application.secret.manage`; audited without the value.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name. |
| `secret` | path | string | yes | — | The secret's name: 1 to 63 lower-case letters, digits, `.`, `_` and `-`, starting with a letter or digit. |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `value` | string | yes | The value, delivered to the instance exactly as it is sent: 1 to 16384 bytes of text. |

```json
{
  "value": "<the secret's value>"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/applications/shop/secrets/payment-api-key" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"value":"<the secret'\''s value>"}'
```

**TypeScript:**

```ts
const result = await client.request("set_application_secret", { params: { name: "shop", secret: "payment-api-key" }, body: { value: "<the secret's value>" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "name": "payment-api-key",
  "version": 1,
  "createdAt": "2027-01-02T13:59:35.21187Z",
  "updatedAt": "2027-01-02T13:59:35.21187Z",
  "updatedBy": "token:docs-verifier",
  "updatedByName": "docs-verifier"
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
| `500` | `secret_not_sealed`, `store_error` |
| `503` | `changes_wait`, `secret_store_not_configured`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/applications/{name}/secrets/{secret}`

Removes a secret; its value is gone. Instances that have it keep their file until they are replaced, and a design that names it cannot be deployed until it is set again. Its name is typed again to confirm. Needs `application.secret.manage`; audited.

**Operation ID:** `remove_application_secret`

**Needs:** `application.secret.manage`; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name. |
| `secret` | path | string | yes | — | The secret's name: 1 to 63 lower-case letters, digits, `.`, `_` and `-`, starting with a letter or digit. |
| `confirm` | query | string | yes | — | The secret's name, typed again by the person removing it. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/applications/shop/secrets/payment-api-key?confirm=payment-api-key" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("remove_application_secret", { params: { name: "shop", secret: "payment-api-key" }, query: { confirm: "payment-api-key" } });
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

### `POST /api/v1/applications/{name}/secrets/{secret}/generate`

Generates a value of 43 letters, digits, `-` and `_` (256 random bits) and stores it. The value is shown to nobody. Needs `application.secret.manage`; audited.

**Operation ID:** `generate_application_secret`

**Needs:** `application.secret.manage`; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name. |
| `secret` | path | string | yes | — | The secret's name: 1 to 63 lower-case letters, digits, `.`, `_` and `-`, starting with a letter or digit. |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `replace` | boolean | no | Replace the value when the secret is set already. Without it, a secret that is set answers 409 and keeps its value. Default `false`. |

```json
{
  "replace": false
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/shop/secrets/db-password/generate" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"replace":false}'
```

**TypeScript:**

```ts
const result = await client.request("generate_application_secret", { params: { name: "shop", secret: "db-password" }, body: { replace: false } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "name": "db-password",
  "version": 1,
  "createdAt": "2027-01-02T13:59:35.218688Z",
  "updatedAt": "2027-01-02T13:59:35.218688Z",
  "updatedBy": "token:docs-verifier",
  "updatedByName": "docs-verifier"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `secret_exists` |
| `429` | `rate_limited` |
| `500` | `secret_not_sealed`, `store_error` |
| `503` | `changes_wait`, `secret_store_not_configured`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}/sectors`

The sectors this application can be deployed into, for people who may design or deploy it. Needs `application.design` or `application.deploy` on the application, or on the environment that owns the project for a new one.

**Operation ID:** `application_sectors`

**Needs:** `application.design` or `application.deploy` on the application, or on the environment that owns the project for a new one.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `project` | query | string | yes | — | The Incus project of the application's environment. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/sectors?project=shop-prod" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("application_sectors", { params: { name: "shop" }, query: { project: "shop-prod" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "current": "default",
  "fixed": true,
  "items": [
    {
      "name": "default",
      "site": "default",
      "home": true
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
| `409` | `project_mismatch` |
| `429` | `rate_limited` |
| `500` | `invalid_place`, `store_error` |
| `503` | `store_unavailable` |

### `GET /api/v1/applications/{name}/status`

The application's instances as Incus reports them, by module. Needs `read-inventory`.

**Operation ID:** `application_status`

**Needs:** `read-inventory`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `project` | query | string | no | — | Only this Incus project. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/status" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**With options** (`project`):

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/status?project=shop-prod" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("application_status", { params: { name: "shop" }, query: { project: "shop-prod" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "source": {
    "provider": "mock",
    "observedAt": "2027-01-02T13:59:35.828901Z"
  },
  "items": [
    {
      "module": "web-01",
      "instance": "shop-web-01",
      "project": "shop-prod",
      "status": "Running",
      "location": "mock-member-01"
    },
    {
      "module": "db-01",
      "instance": "shop-db-01",
      "project": "shop-prod",
      "status": "Running",
      "location": "mock-member-01"
    }
  ],
  "services": []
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
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `sector_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}/versions`

Versions of the application, newest first. Needs `application.view`.

**Operation ID:** `application_versions`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/versions" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("application_versions", { params: { name: "shop" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "revision": 1,
      "published": true,
      "label": "First release",
      "draftVersion": 1,
      "createdBy": "token:docs-verifier",
      "createdByName": null,
      "createdAt": "2027-01-02T13:59:35.133341Z"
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

### `POST /api/v1/applications/{name}/versions`

Releases the current draft as the next immutable published version. Refused while the draft is invalid or when this draft version is already published. Needs `application.design`.

**Operation ID:** `publish_application`

**Needs:** `application.design`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `label` | string or null | no | A short name for the version, e.g. `after load test`. |

```json
{
  "label": "First release"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/shop/versions" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"label":"First release"}'
```

**TypeScript:**

```ts
const result = await client.request("publish_application", { params: { name: "shop" }, body: { label: "First release" } });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "revision": 1,
  "published": true,
  "label": "First release",
  "draftVersion": 1,
  "createdBy": "token:docs-verifier",
  "createdByName": null,
  "createdAt": "2027-01-02T13:59:35.133341Z"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `no_draft`, `not_found` |
| `409` | `already_published` |
| `422` | `draft_invalid` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}/versions/{revision}`

The document of one version. Needs `application.view`.

**Operation ID:** `application_version`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `revision` | path | integer | yes | — | Version number |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/versions/1" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("application_version", { params: { name: "shop", revision: "1" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "document": {
    "apiVersion": "fabric.apelora/v1alpha1",
    "kind": "ApplicationAssembly",
    "metadata": {
      "name": "shop",
      "uid": "assembly-shop"
    },
    "spec": {
      "connections": [],
      "modules": []
    }
  },
  "published": true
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

### `GET /api/v1/applications/{name}/volumes`

The application's volumes, with what Incus says about each now. Needs `application.view`.

**Operation ID:** `application_volumes`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/volumes" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("application_volumes", { params: { name: "shop" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "source": {
    "provider": "mock",
    "observedAt": "2027-01-02T13:59:35.856342Z"
  },
  "items": [
    {
      "module": "cache-01",
      "instance": "shop-cache-01",
      "name": "cache",
      "incusName": "shop-cache-01-cache",
      "pool": "mock-local",
      "member": "mock-member-01",
      "sizeMib": 2048,
      "content": "filesystem",
      "class": "data-local",
      "state": "attached",
      "usedBy": [
        "shop-cache-01"
      ],
      "createdAt": "2027-01-02T13:59:35.726323Z"
    },
    {
      "module": "db-01",
      "instance": "shop-db-01",
      "name": "data",
      "incusName": "shop-db-01-data",
      "pool": "mock-local",
      "member": "mock-member-01",
      "sizeMib": 10240,
      "content": "filesystem",
      "class": "data-local",
      "state": "attached",
      "usedBy": [
        "shop-db-01"
      ],
      "createdAt": "2027-01-02T13:59:35.72458Z"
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
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `database_not_configured`, `store_unavailable` |

### `PATCH /api/v1/applications/{name}/volumes/{volume}`

Grows one of the application's volumes, also while its instance runs. Volumes only grow: a smaller size is refused. Needs `application.deploy`; audited.

**Operation ID:** `grow_application_volume`

**Needs:** `application.deploy`; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `volume` | path | string | yes | — | The volume's Incus name |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `sizeMib` | integer | yes | The new size in MiB; at least the current one (volumes only grow). |

```json
{
  "sizeMib": 20480
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PATCH "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Content-Type: application/json" \
  --data-raw '{"sizeMib":20480}'
```

**TypeScript:**

```ts
await client.request("grow_application_volume", { params: { name: "shop", volume: "shop-db-01-data" }, body: { sizeMib: 20480 } });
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
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/applications/{name}/volumes/{volume}`

Deletes one of the application's volumes and its snapshots, for good. The volume's Incus name must be typed again; refused while an instance uses it. Needs `application.delete` (and an approval where the policy asks for one); audited.

**Operation ID:** `delete_application_volume`

**Needs:** `application.delete` (and an approval where the policy asks for one); audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `volume` | path | string | yes | — | The volume's Incus name |
| `confirm` | query | string | yes | — | The volume's Incus name again, typed by the person deleting it. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/applications/shop/volumes/shop-cache-01-cache?confirm=shop-cache-01-cache" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("delete_application_volume", { params: { name: "shop", volume: "shop-cache-01-cache" }, query: { confirm: "shop-cache-01-cache" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `confirmation_mismatch`, `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `approval_invalid`, `approval_required`, `volume_in_use` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}/volumes/{volume}/backups`

The volume's backups, oldest first, whether each still exists, and its schedules. Needs `application.view`.

**Operation ID:** `volume_backups`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `volume` | path | string | yes | — | The volume's Incus name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/backups" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("volume_backups", { params: { name: "shop", volume: "shop-db-01-data" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "source": {
    "provider": "mock",
    "observedAt": "2027-01-02T13:59:37.53801Z"
  },
  "backupPool": "mock-local",
  "schedules": {
    "snapshots": {
      "everyMinutes": 60,
      "keep": 24,
      "lastRunAt": null,
      "error": null
    },
    "backups": {
      "everyMinutes": 1440,
      "keep": 7,
      "lastRunAt": null,
      "error": null
    }
  },
  "items": [
    {
      "name": "shop-db-01-data-bk-20270102135935",
      "pool": "mock-local",
      "member": "mock-member-02",
      "sizeMib": 20480,
      "takenAt": "2027-01-02T13:59:35.896611Z",
      "scheduled": false,
      "beforeRestore": null,
      "importedFrom": null,
      "present": true
    },
    {
      "name": "shop-db-01-data-bk-20270102135937",
      "pool": "mock-local",
      "member": "mock-member-02",
      "sizeMib": 20480,
      "takenAt": "2027-01-02T13:59:37.01115Z",
      "scheduled": false,
      "beforeRestore": null,
      "importedFrom": null,
      "present": true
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

### `POST /api/v1/applications/{name}/volumes/{volume}/backups`

Backs the volume up now: a copy, through a short-lived snapshot, into the backup pool on another member. Kept until someone deletes it (`delete_backup`); scheduled backups are pruned to what the schedule keeps. Queues a `volume.backup` job. Needs `application.operate`; audited.

**Operation ID:** `back_up_volume`

**Needs:** `application.operate`; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `volume` | path | string | yes | — | The volume's Incus name |
| `Idempotency-Key` | header | string | no | — | Makes the request safe to repeat |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
# Generate once per distinct change; keep this value when retrying.
IDEMPOTENCY_KEY=$(uuidgen)
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/backups" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Idempotency-Key: $IDEMPOTENCY_KEY"
```

**TypeScript:**

```ts
const result = await client.request("back_up_volume", { params: { name: "shop", volume: "shop-db-01-data" }, idempotencyKey: newIdempotencyKey() });
```

**Response `202`** — Accepted: the work is queued; the response says how to follow it..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "jobId": "69b61e22-9e99-4701-b0b4-c2a1ab0a9e1b",
  "created": true
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `backup_pool_missing` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/applications/{name}/volumes/{volume}/backups/{backup}`

Deletes one backup copy. The volume it was taken from is left as it is. The backup's Incus name must be typed again. A copy Incus no longer has is forgotten anyway, so a record of a missing copy can be cleared. Needs `application.delete` (and an approval where a policy asks for one); audited.

**Operation ID:** `delete_volume_backup`

**Needs:** `application.delete` (and an approval where a policy asks for one); audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name. |
| `volume` | path | string | yes | — | The volume's Incus name. |
| `backup` | path | string | yes | — | The backup's Incus name. |
| `confirm` | query | string | yes | — | The backup's Incus name again, typed by the person deleting it. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/backups/shop-db-01-data-bk-20270102135937?confirm=shop-db-01-data-bk-20270102135937" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("delete_volume_backup", { params: { name: "shop", volume: "shop-db-01-data", backup: "shop-db-01-data-bk-20270102135937" }, query: { confirm: "shop-db-01-data-bk-20270102135937" } });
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
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/applications/{name}/volumes/{volume}/backups/{backup}/export`

Exports one of the volume's backups out of the cluster: the worker has Incus write an archive of the backup copy, encrypts it to the organisation's public age recipients and writes it, with a checksum and a manifest, to the export directory. Nothing is changed in the volume or the backup. Queues a `volume.export` job. Needs `volume.export`, and an approval where a policy names it, for the target `volume:<application>/<volume>/<backup>`; audited.

**Operation ID:** `export_volume_backup`

**Needs:** `volume.export`, and an approval where a policy names it, for the target `volume:<application>/<volume>/<backup>`; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name. |
| `volume` | path | string | yes | — | The volume's Incus name. |
| `backup` | path | string | yes | — | The backup's Incus name. |
| `Idempotency-Key` | header | string | no | — | Makes the request safe to repeat |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
# Generate once per distinct change; keep this value when retrying.
IDEMPOTENCY_KEY=$(uuidgen)
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/backups/shop-db-01-data-bk-20270102135935/export" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Idempotency-Key: $IDEMPOTENCY_KEY"
```

**TypeScript:**

```ts
const result = await client.request("export_volume_backup", { params: { name: "shop", volume: "shop-db-01-data", backup: "shop-db-01-data-bk-20270102135935" }, idempotencyKey: newIdempotencyKey() });
```

**Response `202`** — Accepted: the work is queued; the response says how to follow it..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "jobId": "5c801ed8-60a9-4d9f-a597-6b613a87377a",
  "created": true
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `approval_invalid`, `approval_required`, `export_not_configured` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}/volumes/{volume}/backups/{backup}/restoration`

Dry run of restoring the volume from one of its backups: what is replaced (data written since the backup, the volume's snapshots), which instances must be stopped, where the safety backup goes, and the steps. A volume that is gone, by itself or because its server left the cluster, is made again from the backup (`recreates`), on another server if need be. Changes nothing. Needs `application.operate`.

**Operation ID:** `preview_volume_restore`

**Needs:** `application.operate`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name. |
| `volume` | path | string | yes | — | The volume's Incus name. |
| `backup` | path | string | yes | — | The backup's Incus name. |
| `safetyBackup` | query | boolean | no | `true` | Take a safety backup of the current data first (default true). |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/backups/shop-db-01-data-bk-20270102135935/restoration" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**With options** (`safetyBackup`):

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/backups/shop-db-01-data-bk-20270102135935/restoration?safetyBackup=false" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("preview_volume_restore", { params: { name: "shop", volume: "shop-db-01-data", backup: "shop-db-01-data-bk-20270102135935" }, query: { safetyBackup: false } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "source": {
    "provider": "mock",
    "observedAt": "2027-01-02T13:59:38.608054Z"
  },
  "plan": {
    "volume": "shop-db-01-data",
    "pool": "mock-local",
    "member": "mock-member-01",
    "recreates": false,
    "sizeMib": 20480,
    "backup": "shop-db-01-data-bk-20270102135935",
    "backupPool": "mock-local",
    "backupMember": "mock-member-02",
    "backupTakenAt": "2027-01-02T13:59:35.896611Z",
    "snapshotsDeleted": [
      "snap-20270102-135935"
    ],
    "usedBy": [
      "shop-db-01"
    ],
    "running": [
      "shop-db-01"
    ],
    "safetyBackupPool": "mock-local",
    "blocked": [
      "shut down the application first: shop-db-01 is running, and a volume is never overwritten under a running instance"
    ],
    "steps": [
      "Copy the volume as it is now into pool mock-local (a safety backup, listed with the others)",
      "Copy backup shop-db-01-data-bk-20270102135935 over volume shop-db-01-data on mock-member-01",
      "Incus deletes the volume's 1 snapshot while copying",
      "Leave shop-db-01 stopped: start it again once the data is checked"
    ]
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
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `database_not_configured`, `store_unavailable` |

### `POST /api/v1/applications/{name}/volumes/{volume}/backups/{backup}/restore`

Restores the volume from one of its backups, after the dry run passes again and the volume's name is typed: a safety backup of the current data first (unless declined), then the backup is copied over the volume. Every instance using it must be stopped; they stay stopped. A volume that is gone is made again from the backup instead; deploy the application afterwards, and its module is created where the volume is. Queues a `volume.restore` job. Needs `application.operate` (and an approval where a policy asks); audited with the job.

**Operation ID:** `restore_volume_backup`

**Needs:** `application.operate` (and an approval where a policy asks); audited with the job.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name. |
| `volume` | path | string | yes | — | The volume's Incus name. |
| `backup` | path | string | yes | — | The backup's Incus name. |
| `Idempotency-Key` | header | string | no | — | Makes the request safe to repeat |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `confirm` | string | yes | The volume's Incus name again, typed by the person restoring it. |
| `safetyBackup` | boolean | no | Take a safety backup of the current data first (default true). |

```json
{
  "confirm": "shop-db-01-data",
  "safetyBackup": true
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
# Generate once per distinct change; keep this value when retrying.
IDEMPOTENCY_KEY=$(uuidgen)
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/backups/shop-db-01-data-bk-20270102135935/restore" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Idempotency-Key: $IDEMPOTENCY_KEY" \
  -H "Content-Type: application/json" \
  --data-raw '{"confirm":"shop-db-01-data","safetyBackup":true}'
```

**TypeScript:**

```ts
const result = await client.request("restore_volume_backup", { params: { name: "shop", volume: "shop-db-01-data", backup: "shop-db-01-data-bk-20270102135935" }, body: { confirm: "shop-db-01-data", safetyBackup: true }, idempotencyKey: newIdempotencyKey() });
```

**Response `202`** — Accepted: the work is queued; the response says how to follow it..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "jobId": "42950071-020f-44cf-a9b2-3423afce9dec",
  "created": true
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `confirmation_mismatch`, `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `approval_invalid`, `approval_required`, `restore_blocked` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}/volumes/{volume}/exports`

The volume's exports, oldest first, and whether exports are configured. Needs `application.view`.

**Operation ID:** `volume_exports`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `volume` | path | string | yes | — | The volume's Incus name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/exports" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("volume_exports", { params: { name: "shop", volume: "shop-db-01-data" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "configured": true,
  "target": "directory",
  "items": [
    {
      "id": "5c801ed8-60a9-4d9f-a597-6b613a87377a",
      "backup": "shop-db-01-data-bk-20270102135935",
      "backupTakenAt": "2027-01-02T13:59:35.896611Z",
      "exportedAt": "2027-01-02T13:59:37.583455Z",
      "target": "directory",
      "file": "shop/shop-db-01-data/shop-db-01-data-bk-20270102135935.5c801ed8.tar.gz.age",
      "archiveBytes": 36,
      "archiveSha256": "e35888a6d175d37db9b337abd5ac0df7c351d7edb7880ebf5638cf44740b0fb7",
      "encryptedBytes": 1695,
      "encryptedSha256": "b8100e809fbb56292d3a3068a84da1d563288d34bbf6f37a656d397aeebf766b",
      "recipients": [
        "age1examplerecipient"
      ],
      "scheduled": false,
      "prunedAt": null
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

### `POST /api/v1/applications/{name}/volumes/{volume}/exports/{export}/import`

Brings an export back into the cluster as a new backup of the volume. Before this, someone who holds the private key decrypts the export and puts the archive (the file name without `.age`) in the worker's import directory (`APELORA_IMPORT_DIR`). The worker checks it against the size and SHA-256 recorded with the export, has Incus make a new volume from it in the backup pool, records it as a backup of the volume and deletes the archive. Restore the volume from that backup as from any other. Queues a `volume.import` job. Needs `volume.import`, and an approval where a policy names it, for the target `volume:<application>/<volume>/<export id>`; audited.

**Operation ID:** `import_volume_export`

**Needs:** `volume.import`, and an approval where a policy names it, for the target `volume:<application>/<volume>/<export id>`; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name. |
| `volume` | path | string | yes | — | The volume's Incus name. |
| `export` | path | string (uuid) | yes | — | The export's id. |
| `Idempotency-Key` | header | string | no | — | Makes the request safe to repeat |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `confirm` | string | yes | The export's file name (the last part of `file`), typed again by the person importing it. |

```json
{
  "confirm": "shop-db-01-data-bk-20270102135935.5c801ed8.tar.gz.age"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
# Generate once per distinct change; keep this value when retrying.
IDEMPOTENCY_KEY=$(uuidgen)
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/exports/5c801ed8-60a9-4d9f-a597-6b613a87377a/import" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Idempotency-Key: $IDEMPOTENCY_KEY" \
  -H "Content-Type: application/json" \
  --data-raw '{"confirm":"shop-db-01-data-bk-20270102135935.5c801ed8.tar.gz.age"}'
```

**TypeScript:**

```ts
const result = await client.request("import_volume_export", { params: { name: "shop", volume: "shop-db-01-data", export: "5c801ed8-60a9-4d9f-a597-6b613a87377a" }, body: { confirm: "shop-db-01-data-bk-20270102135935.5c801ed8.tar.gz.age" }, idempotencyKey: newIdempotencyKey() });
```

**Response `202`** — Accepted: the work is queued; the response says how to follow it..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "jobId": "4036de64-2cc0-469d-a685-ade0ee293575",
  "created": true
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `confirmation_mismatch`, `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `approval_invalid`, `approval_required`, `backup_pool_missing` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `PUT /api/v1/applications/{name}/volumes/{volume}/schedules`

Sets or turns off the volume's snapshot and backup schedules. A new or changed schedule first runs at the worker's next pass (within a minute). Needs `application.deploy`; audited.

**Operation ID:** `set_volume_schedules`

**Needs:** `application.deploy`; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `volume` | path | string | yes | — | The volume's Incus name |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `backups` | object or null | no | — |
| `backups.everyMinutes` | integer | yes | Minutes between two runs: 15 minutes to one week. |
| `backups.keep` | integer | yes | How many of the scheduled results are kept: 1 to 50. |
| `snapshots` | object or null | no | — |
| `snapshots.everyMinutes` | integer | yes | Minutes between two runs: 15 minutes to one week. |
| `snapshots.keep` | integer | yes | How many of the scheduled results are kept: 1 to 50. |

```json
{
  "snapshots": {
    "everyMinutes": 60,
    "keep": 24
  },
  "backups": {
    "everyMinutes": 1440,
    "keep": 7
  }
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/schedules" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Content-Type: application/json" \
  --data-raw '{"snapshots":{"everyMinutes":60,"keep":24},"backups":{"everyMinutes":1440,"keep":7}}'
```

**TypeScript:**

```ts
await client.request("set_volume_schedules", { params: { name: "shop", volume: "shop-db-01-data" }, body: { snapshots: { everyMinutes: 60, keep: 24 }, backups: { everyMinutes: 1440, keep: 7 } } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `backup_pool_missing` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/applications/{name}/volumes/{volume}/snapshots`

The volume's snapshots, oldest first. Needs `application.view`.

**Operation ID:** `volume_snapshots`

**Needs:** `application.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `volume` | path | string | yes | — | The volume's Incus name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/snapshots" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("volume_snapshots", { params: { name: "shop", volume: "shop-db-01-data" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "source": {
    "provider": "mock",
    "observedAt": "2027-01-02T13:59:35.866868Z"
  },
  "items": []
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
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `database_not_configured`, `store_unavailable` |

### `POST /api/v1/applications/{name}/volumes/{volume}/snapshots`

Takes a snapshot of the volume, named after the time (`snap-YYYYMMDD-HHMMSS`). While an instance runs the snapshot is only crash-consistent; the response says which. Snapshots are not backups: they live in the same pool. Needs `application.operate`; audited.

**Operation ID:** `take_volume_snapshot`

**Needs:** `application.operate`; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name |
| `volume` | path | string | yes | — | The volume's Incus name |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/snapshots" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("take_volume_snapshot", { params: { name: "shop", volume: "shop-db-01-data" } });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "name": "snap-20270102-135935",
  "consistency": "crash-consistent"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `snapshots_not_allowed`, `volume_missing` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/applications/{name}/volumes/{volume}/snapshots/{snapshot}`

Deletes one snapshot of the volume. Needs `application.delete`; audited.

**Operation ID:** `delete_volume_snapshot`

**Needs:** `application.delete`; audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name. |
| `volume` | path | string | yes | — | The volume's Incus name. |
| `snapshot` | path | string | yes | — | Snapshot name. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/snapshots/snap-20270102-135935" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("delete_volume_snapshot", { params: { name: "shop", volume: "shop-db-01-data", snapshot: "snap-20270102-135935" } });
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
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/applications/{name}/volumes/{volume}/snapshots/{snapshot}/restore`

Puts the volume back to a snapshot: everything written since is lost. The snapshot's name must be typed again, and every instance using the volume must be stopped. Needs `application.operate` (and an approval where the policy asks for one); audited.

**Operation ID:** `restore_volume_snapshot`

**Needs:** `application.operate` (and an approval where the policy asks for one); audited.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `name` | path | string | yes | — | Application name. |
| `volume` | path | string | yes | — | The volume's Incus name. |
| `snapshot` | path | string | yes | — | Snapshot name. |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `confirm` | string | yes | The snapshot's name again, typed by the person restoring it. |

```json
{
  "confirm": "snap-20270102-135935"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/applications/shop/volumes/shop-db-01-data/snapshots/snap-20270102-135935/restore" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Content-Type: application/json" \
  --data-raw '{"confirm":"snap-20270102-135935"}'
```

**TypeScript:**

```ts
await client.request("restore_volume_snapshot", { params: { name: "shop", volume: "shop-db-01-data", snapshot: "snap-20270102-135935" }, body: { confirm: "snap-20270102-135935" } });
```

**Response `204`** — Done; nothing is returned., with no body.

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `confirmation_mismatch`, `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `approval_invalid`, `approval_required`, `volume_in_use`, `volume_missing` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `incus_api_error`, `incus_authentication`, `incus_bad_response`, `incus_not_found`, `incus_unreachable`, `incus_unsupported_capability` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/images/lookup`

Looks a container image up in its registry: the digest its name has now, and the processors, ports, directories, user and command it was built with. Deploy the answered `alias`, which names one build; a tag can move. Asks only the registries in `APELORA_IMAGE_REGISTRIES` and this installation's image mirrors. Signs in with the account that an organization of the caller has at the registry, when there is one (`registry_accounts`); without one, an image that needs a sign-in is not found. Changes nothing. Needs `application.design` on any application.

**Operation ID:** `lookup_image`

**Needs:** `application.design` on any application.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `server` | query | string | yes | — | The registry, for example `https://ghcr.io`. |
| `alias` | query | string | yes | — | The image's name in it with a tag or a digest: `acme/shop:1.4`, or `acme/shop@sha256:<64 hex digits>`. Without either, the tag `latest`. |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/images/lookup?server=https%3A%2F%2Fghcr.io&alias=acme%2Fshop%3A1.4" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("lookup_image", { query: { server: "https://ghcr.io", alias: "acme/shop:1.4" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "server": "https://ghcr.io",
  "alias": "acme/shop@sha256:7f01c0a8a048a4286dfdd4b1f017bf2b9b5c32d456e94b38c45680e666a9c544",
  "tag": "1.4",
  "architectures": [
    "aarch64",
    "x86_64"
  ],
  "user": "1000",
  "command": [
    "/usr/local/bin/shop",
    "serve"
  ],
  "ports": [
    {
      "number": 8080,
      "transport": "tcp"
    }
  ],
  "volumes": [
    "/var/lib/shop"
  ],
  "environment": [
    "PATH",
    "SHOP_LOG"
  ]
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request`, `registry_not_listed` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden` |
| `404` | `image_not_found` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `502` | `image_unusable`, `registry_account_refused`, `registry_unreachable`, an `incus_…` code |
| `503` | `secret_store_not_configured`, `store_unavailable` |

