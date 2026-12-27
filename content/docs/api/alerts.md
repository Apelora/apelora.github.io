---
title: Alerts API
section: api
slug: alerts
order: 10
label: Alerts
source: packages/api-client/openapi.json
summary: Alerts, silences and webhook channels.
---
Built-in alerts, acknowledgement and silences, and the webhook channels that receive them. This page lists 12 operations.

Set variables in the [API overview](/docs/api/overview/). Download [OpenAPI](/assets/api/openapi.json).

## Operations

| Operation | What it does |
|---|---|
| [`GET /api/v1/alerts`](#get-apiv1alerts) | Firing alerts (most severe and oldest first) with acknowledgement and silence, the silences in force, counts by severity and whether the evaluator runs. |
| [`POST /api/v1/alerts/{id}/acknowledge`](#post-apiv1alertsidacknowledge) | Acknowledges a firing alert: who, when and an optional note. |
| [`GET /api/v1/alerts/channels`](#get-apiv1alertschannels) | Webhook channels with their delivery state. |
| [`POST /api/v1/alerts/channels`](#post-apiv1alertschannels) | Adds a webhook channel. |
| [`PUT /api/v1/alerts/channels/{id}`](#put-apiv1alertschannelsid) | Changes a webhook channel. |
| [`DELETE /api/v1/alerts/channels/{id}`](#delete-apiv1alertschannelsid) | Deletes a webhook channel; messages still waiting for it are dropped by the relay. |
| [`POST /api/v1/alerts/channels/{id}/test`](#post-apiv1alertschannelsidtest) | Queues a test notification for one channel through the same outbox path as real alerts; the channel's delivery state shows the outcome within seconds. |
| [`GET /api/v1/alerts/history`](#get-apiv1alertshistory) | Resolved alerts, newest first, paged with `after` and `next`. |
| [`GET /api/v1/alerts/rules`](#get-apiv1alertsrules) | The built-in rules with their parameters in force, their defaults and what the evaluator's last pass said about each source. |
| [`PUT /api/v1/alerts/rules/{rule}`](#put-apiv1alertsrulesrule) | Changes a rule's parameters (on or off, threshold within the rule's bounds, duration up to a day, severity). |
| [`POST /api/v1/alerts/silences`](#post-apiv1alertssilences) | Silences a rule (every subject, or one) for `minutes` from now: no notification is sent for its alerts that fire or resolve meanwhile. |
| [`DELETE /api/v1/alerts/silences/{id}`](#delete-apiv1alertssilencesid) | Ends a silence now. |

## Details

### `GET /api/v1/alerts`

Firing alerts (most severe and oldest first) with acknowledgement and silence, the silences in force, counts by severity and whether the evaluator runs. Needs `cluster.view`.

**Operation ID:** `alerts`

**Needs:** `cluster.view`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/alerts" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("alerts", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "alerts": [
    {
      "id": 3,
      "rule": "certificate-expiry-urgent",
      "title": "A certificate expires within a week",
      "subject": "ca-bundle-a6b58bb5ed2f",
      "severity": "critical",
      "state": "firing",
      "summary": "Trusted authority (trust bundle) (CN=Documentation run) expires in 0 days",
      "value": 0,
      "threshold": 7,
      "comparison": "at-most",
      "unit": "days left",
      "startedAt": "2026-12-27T11:08:30.436787Z",
      "firedAt": "2026-12-27T11:08:30.436787Z",
      "lastSeenAt": "2026-12-27T11:08:45.599086Z",
      "resolvedAt": null,
      "clearingSince": null,
      "acknowledged": null,
      "silencedBy": null,
      "runbook": "alerts.md#a-certificate-expires-within-a-week"
    },
    {
      "id": 2,
      "rule": "certificate-expiry",
      "title": "A certificate expires soon",
      "subject": "ca-bundle-a6b58bb5ed2f",
      "severity": "warning",
      "state": "firing",
      "summary": "Trusted authority (trust bundle) (CN=Documentation run) expires in 0 days",
      "value": 0,
      "threshold": 30,
      "comparison": "at-most",
      "unit": "days left",
      "startedAt": "2026-12-27T11:08:30.436787Z",
      "firedAt": "2026-12-27T11:08:30.436787Z",
      "lastSeenAt": "2026-12-27T11:08:45.599086Z",
      "resolvedAt": null,
      "clearingSince": null,
      "acknowledged": null,
      "silencedBy": null,
      "runbook": "alerts.md#a-certificate-expires-soon"
    }
  ],
  "silences": [],
  "counts": {
    "critical": 1,
    "warning": 2,
    "info": 0,
    "needsAttention": 3
  },
  "evaluator": {
    "lastPassAt": "2026-12-27T11:08:45.599086Z",
    "everySecs": 5,
    "worker": "docs-worker",
    "durationSecs": 0.050340291,
    "stale": false,
    "message": "Evaluated every 5 s by docs-worker."
  },
  "actions": {
    "respond": {
      "allowed": true,
      "reason": null
    },
    "configure": {
      "allowed": true,
      "reason": null
    }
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
| `503` | `database_not_configured`, `store_unavailable` |

### `POST /api/v1/alerts/{id}/acknowledge`

Acknowledges a firing alert: who, when and an optional note. It keeps firing until its condition clears; acknowledging tells others someone is on it. Refused (409) when it is not firing (`not_firing`) or was acknowledged already (`already_acknowledged`). Needs `alert.respond`; audited as `alert.acknowledge`.

**Operation ID:** `acknowledge_alert`

**Needs:** `alert.respond`; audited as `alert.acknowledge`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | integer | yes | — | Alert id |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `note` | string or null | no | What is being done about it (at most 500 characters). |

```json
{
  "note": "Looking into the failed job"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/alerts/3/acknowledge" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"note":"Looking into the failed job"}'
```

**TypeScript:**

```ts
const result = await client.request("acknowledge_alert", { params: { id: "3" }, body: { note: "Looking into the failed job" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": 3,
  "rule": "certificate-expiry-urgent",
  "title": "A certificate expires within a week",
  "subject": "ca-bundle-a6b58bb5ed2f",
  "severity": "critical",
  "state": "firing",
  "summary": "Trusted authority (trust bundle) (CN=Documentation run) expires in 0 days",
  "value": 0,
  "threshold": 7,
  "comparison": "at-most",
  "unit": "days left",
  "startedAt": "2026-12-27T11:08:30.436787Z",
  "firedAt": "2026-12-27T11:08:30.436787Z",
  "lastSeenAt": "2026-12-27T11:08:45.599086Z",
  "resolvedAt": null,
  "clearingSince": null,
  "acknowledged": {
    "by": "token:docs-verifier",
    "byName": "docs-verifier",
    "at": "2026-12-27T11:08:47.463098Z",
    "note": "Looking into the failed job"
  },
  "silencedBy": null,
  "runbook": "alerts.md#a-certificate-expires-within-a-week"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `already_acknowledged`, `not_firing` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/alerts/channels`

Webhook channels with their delivery state. The full URL only for callers who may configure channels. Needs `cluster.view`.

**Operation ID:** `alert_channels`

**Needs:** `cluster.view`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/alerts/channels" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("alert_channels", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [
    {
      "id": "ccbea324-99ae-41b6-8480-32c3531629e3",
      "name": "On-call webhook",
      "kind": "webhook",
      "host": "hooks.example.invalid",
      "url": "https://hooks.example.invalid/apelora",
      "secretRef": "APELORA_ALERT_SECRET_ONCALL",
      "enabled": true,
      "minSeverity": "critical",
      "delivery": {
        "pending": 1,
        "failing": 0,
        "lastError": null,
        "lastDeliveredAt": null
      },
      "createdAt": "2026-12-27T11:08:30.215486Z",
      "createdBy": "token:docs-verifier",
      "updatedAt": "2026-12-27T11:08:30.221959Z"
    }
  ],
  "secretPrefix": "APELORA_ALERT_SECRET_",
  "actions": {
    "respond": {
      "allowed": true,
      "reason": null
    },
    "configure": {
      "allowed": true,
      "reason": null
    }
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
| `503` | `database_not_configured`, `store_unavailable` |

### `POST /api/v1/alerts/channels`

Adds a webhook channel. HTTPS only; the signing secret is named, never sent. Needs `alert.configure`; audited as `alert.channel.create` (host only, not the URL).

**Operation ID:** `create_alert_channel`

**Needs:** `alert.configure`; audited as `alert.channel.create` (host only, not the URL).

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `enabled` | boolean | no | Whether alerts are sent to it; true when omitted. |
| `minSeverity` | one of `info`, `warning`, `critical` or null | no | — |
| `name` | string | yes | 1 to 80 characters, unique. |
| `secretRef` | string | yes | The name of the environment variable on the worker holding the signing secret, e.g. `APELORA_ALERT_SECRET_OPS`. Never the secret itself. |
| `url` | string | yes | `https://…` only, without a user name or password. |

```json
{
  "name": "On-call webhook",
  "url": "https://hooks.example.invalid/apelora",
  "secretRef": "APELORA_ALERT_SECRET_ONCALL",
  "minSeverity": "warning",
  "enabled": true
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/alerts/channels" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"On-call webhook","url":"https://hooks.example.invalid/apelora","secretRef":"APELORA_ALERT_SECRET_ONCALL","minSeverity":"warning","enabled":true}'
```

**TypeScript:**

```ts
const result = await client.request("create_alert_channel", { body /* the request body above */ });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "ccbea324-99ae-41b6-8480-32c3531629e3",
  "name": "On-call webhook",
  "kind": "webhook",
  "host": "hooks.example.invalid",
  "url": "https://hooks.example.invalid/apelora",
  "secretRef": "APELORA_ALERT_SECRET_ONCALL",
  "enabled": true,
  "minSeverity": "warning",
  "delivery": {
    "pending": 0,
    "failing": 0,
    "lastError": null,
    "lastDeliveredAt": null
  },
  "createdAt": "2026-12-27T11:08:30.215486Z",
  "createdBy": "token:docs-verifier",
  "updatedAt": "2026-12-27T11:08:30.215486Z"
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

### `PUT /api/v1/alerts/channels/{id}`

Changes a webhook channel. Needs `alert.configure`; audited as `alert.channel.update`.

**Operation ID:** `update_alert_channel`

**Needs:** `alert.configure`; audited as `alert.channel.update`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Channel id |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `enabled` | boolean | no | Whether alerts are sent to it; true when omitted. |
| `minSeverity` | one of `info`, `warning`, `critical` or null | no | — |
| `name` | string | yes | 1 to 80 characters, unique. |
| `secretRef` | string | yes | The name of the environment variable on the worker holding the signing secret, e.g. `APELORA_ALERT_SECRET_OPS`. Never the secret itself. |
| `url` | string | yes | `https://…` only, without a user name or password. |

```json
{
  "name": "On-call webhook",
  "url": "https://hooks.example.invalid/apelora",
  "secretRef": "APELORA_ALERT_SECRET_ONCALL",
  "minSeverity": "critical",
  "enabled": true
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/alerts/channels/ccbea324-99ae-41b6-8480-32c3531629e3" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"name":"On-call webhook","url":"https://hooks.example.invalid/apelora","secretRef":"APELORA_ALERT_SECRET_ONCALL","minSeverity":"critical","enabled":true}'
```

**TypeScript:**

```ts
const result = await client.request("update_alert_channel", { params: { id: "ccbea324-99ae-41b6-8480-32c3531629e3" }, body /* the request body above */ });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "ccbea324-99ae-41b6-8480-32c3531629e3",
  "name": "On-call webhook",
  "kind": "webhook",
  "host": "hooks.example.invalid",
  "url": "https://hooks.example.invalid/apelora",
  "secretRef": "APELORA_ALERT_SECRET_ONCALL",
  "enabled": true,
  "minSeverity": "critical",
  "delivery": {
    "pending": 0,
    "failing": 0,
    "lastError": null,
    "lastDeliveredAt": null
  },
  "createdAt": "2026-12-27T11:08:30.215486Z",
  "createdBy": "token:docs-verifier",
  "updatedAt": "2026-12-27T11:08:30.221959Z"
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `already_exists` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/alerts/channels/{id}`

Deletes a webhook channel; messages still waiting for it are dropped by the relay. Needs `alert.configure`; audited as `alert.channel.delete`.

**Operation ID:** `delete_alert_channel`

**Needs:** `alert.configure`; audited as `alert.channel.delete`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Channel id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/alerts/channels/ccbea324-99ae-41b6-8480-32c3531629e3" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("delete_alert_channel", { params: { id: "ccbea324-99ae-41b6-8480-32c3531629e3" } });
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

### `POST /api/v1/alerts/channels/{id}/test`

Queues a test notification for one channel through the same outbox path as real alerts; the channel's delivery state shows the outcome within seconds. Needs `alert.configure`; audited as `alert.channel.test` in the same transaction as the message.

**Operation ID:** `test_alert_channel`

**Needs:** `alert.configure`; audited as `alert.channel.test` in the same transaction as the message.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Channel id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/alerts/channels/ccbea324-99ae-41b6-8480-32c3531629e3/test" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("test_alert_channel", { params: { id: "ccbea324-99ae-41b6-8480-32c3531629e3" } });
```

**Response `202`** — Accepted: the work is queued; the response says how to follow it..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "messageId": 116
}
```

**Errors.** The body is `{"error": {"code": …, "message": …}}`; see [error codes](/docs/api/overview/#error-codes) for the codes every operation shares.

| Status | Codes |
|---|---|
| `400` | `invalid_request` |
| `401` | `invalid_token`, `unauthenticated` |
| `403` | `account_disabled`, `forbidden`, `mfa_required` |
| `404` | `not_found` |
| `409` | `channel_disabled` |
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `GET /api/v1/alerts/history`

Resolved alerts, newest first, paged with `after` and `next`. Kept 90 days. Needs `cluster.view`.

**Operation ID:** `alert_history`

**Needs:** `cluster.view`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `after` | query | string | no | — | Paging: the `next` of the previous page. |
| `limit` | query | integer | no | `50` | 1 to 200 (default 50). |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/alerts/history" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**With options** (`after`, `limit`):

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/alerts/history?after=41&limit=1" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**Next page:** repeat the request with `after` set to the response's `next`. The last page has no `next`.

**TypeScript:**

```ts
const result = await client.request("alert_history", { query: { after: "41", limit: 1 } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "items": [],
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

### `GET /api/v1/alerts/rules`

The built-in rules with their parameters in force, their defaults and what the evaluator's last pass said about each source. Needs `cluster.view`.

**Operation ID:** `alert_rules`

**Needs:** `cluster.view`.

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

```sh
curl --fail-with-body -sS -X GET "$APELORA_URL/api/v1/alerts/rules" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json"
```

**TypeScript:**

```ts
const result = await client.request("alert_rules", {});
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ. Long lists are cut to their first items.

```json
{
  "items": [
    {
      "id": "job-failures",
      "title": "Jobs are failing",
      "description": "Jobs of one kind that ended failed in the last 15 minutes. A failed job did not reach its goal after its retries.",
      "unit": "failed jobs in 15 minutes",
      "comparison": "at-least",
      "thresholdEditable": true,
      "thresholdMin": 1,
      "thresholdMax": 1000,
      "params": {
        "enabled": true,
        "threshold": 1,
        "forSecs": 0,
        "severity": "warning"
      },
      "defaults": {
        "enabled": true,
        "threshold": 1,
        "forSecs": 0,
        "severity": "warning"
      },
      "source": "Job queue",
      "sourceState": "ok",
      "firing": 1,
      "runbook": "alerts.md#jobs-are-failing",
      "updatedAt": "2026-12-27T11:08:30.250531Z",
      "updatedBy": "token:docs-verifier"
    },
    {
      "id": "job-queue-wait",
      "title": "Jobs are waiting too long",
      "description": "How long the oldest job that could run has waited. Long waits mean no worker is claiming jobs, or workers are busy.",
      "unit": "seconds",
      "comparison": "at-least",
      "thresholdEditable": true,
      "thresholdMin": 10,
      "thresholdMax": 86400,
      "params": {
        "enabled": true,
        "threshold": 300,
        "forSecs": 60,
        "severity": "warning"
      },
      "defaults": {
        "enabled": true,
        "threshold": 300,
        "forSecs": 60,
        "severity": "warning"
      },
      "source": "Job queue",
      "sourceState": "ok",
      "firing": 0,
      "runbook": "alerts.md#jobs-are-waiting-too-long",
      "updatedAt": null,
      "updatedBy": null
    }
  ],
  "actions": {
    "respond": {
      "allowed": true,
      "reason": null
    },
    "configure": {
      "allowed": true,
      "reason": null
    }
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
| `503` | `database_not_configured`, `store_unavailable` |

### `PUT /api/v1/alerts/rules/{rule}`

Changes a rule's parameters (on or off, threshold within the rule's bounds, duration up to a day, severity). Takes effect on the evaluator's next pass. Needs `alert.configure`; audited as `alert.rule.update` with the parameters before and after.

**Operation ID:** `update_alert_rule`

**Needs:** `alert.configure`; audited as `alert.rule.update` with the parameters before and after.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `rule` | path | string | yes | — | Rule id |

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `enabled` | boolean | yes | Whether the rule is evaluated. |
| `forSecs` | integer | yes | Seconds the condition must hold before firing, and stay clear before resolving. |
| `severity` | one of `info`, `warning`, `critical` | yes | `info`, `warning` or `critical`. |
| `threshold` | number | yes | The value the measurement is compared with, in the rule's unit. |

```json
{
  "enabled": true,
  "threshold": 1,
  "forSecs": 0,
  "severity": "warning"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X PUT "$APELORA_URL/api/v1/alerts/rules/job-failures" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"enabled":true,"threshold":1,"forSecs":0,"severity":"warning"}'
```

**TypeScript:**

```ts
const result = await client.request("update_alert_rule", { params: { rule: "job-failures" }, body: { enabled: true, threshold: 1, forSecs: 0, severity: "warning" } });
```

**Response `200`** — Done; the response holds the result..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "job-failures",
  "title": "Jobs are failing",
  "description": "Jobs of one kind that ended failed in the last 15 minutes. A failed job did not reach its goal after its retries.",
  "unit": "failed jobs in 15 minutes",
  "comparison": "at-least",
  "thresholdEditable": true,
  "thresholdMin": 1,
  "thresholdMax": 1000,
  "params": {
    "enabled": true,
    "threshold": 1,
    "forSecs": 0,
    "severity": "warning"
  },
  "defaults": {
    "enabled": true,
    "threshold": 1,
    "forSecs": 0,
    "severity": "warning"
  },
  "source": "Job queue",
  "sourceState": "unknown",
  "firing": 0,
  "runbook": "alerts.md#jobs-are-failing",
  "updatedAt": "2026-12-27T11:08:30.250531Z",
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
| `429` | `rate_limited` |
| `500` | `store_error` |
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `POST /api/v1/alerts/silences`

Silences a rule (every subject, or one) for `minutes` from now: no notification is sent for its alerts that fire or resolve meanwhile. Evaluation and history go on. Needs `alert.respond`; audited as `alert.silence.create`.

**Operation ID:** `create_alert_silence`

**Needs:** `alert.respond`; audited as `alert.silence.create`.

**Request body** (JSON):

| Field | Type | Required | Meaning |
|---|---|---|---|
| `minutes` | integer | yes | 1 to 10080 (a week). |
| `note` | string or null | no | Why; at most 500 characters. |
| `rule` | string | yes | The rule's id. |
| `subject` | string or null | no | One subject; absent: every subject of the rule. |

```json
{
  "rule": "backup-age",
  "minutes": 120,
  "note": "Backup pool maintenance tonight"
}
```

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X POST "$APELORA_URL/api/v1/alerts/silences" \
  -H "Authorization: Bearer $APELORA_TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  --data-raw '{"rule":"backup-age","minutes":120,"note":"Backup pool maintenance tonight"}'
```

**TypeScript:**

```ts
const result = await client.request("create_alert_silence", { body: { rule: "backup-age", minutes: 120, note: "Backup pool maintenance tonight" } });
```

**Response `201`** — Created; the response describes what was created..

Content-Type: `application/json`.

**Example response** from a test installation; your IDs, names and times differ.

```json
{
  "id": "fc1ff6c8-73ad-4b97-b7ea-cea378f193ab",
  "rule": "backup-age",
  "ruleTitle": "A backup is overdue",
  "subject": null,
  "startsAt": "2026-12-27T11:08:30.265222Z",
  "endsAt": "2026-12-27T13:08:30.265222Z",
  "note": "Backup pool maintenance tonight",
  "createdBy": "token:docs-verifier",
  "createdByName": "docs-verifier"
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
| `503` | `changes_wait`, `database_not_configured`, `store_unavailable` |

### `DELETE /api/v1/alerts/silences/{id}`

Ends a silence now. Needs `alert.respond`; audited as `alert.silence.end`. 404 when it is not in force (ended or run out).

**Operation ID:** `end_alert_silence`

**Needs:** `alert.respond`; audited as `alert.silence.end`.

| Parameter | In | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `id` | path | string (uuid) | yes | — | Silence id |

**Example request.** Replace sample names, IDs and body values with resources and settings from your installation.

This request can change state. Check permissions, prerequisites and any required approval before running it.

```sh
curl --fail-with-body -sS -X DELETE "$APELORA_URL/api/v1/alerts/silences/fc1ff6c8-73ad-4b97-b7ea-cea378f193ab" \
  -H "Authorization: Bearer $APELORA_TOKEN"
```

**TypeScript:**

```ts
await client.request("end_alert_silence", { params: { id: "fc1ff6c8-73ad-4b97-b7ea-cea378f193ab" } });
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

