---
title: API overview
section: api
slug: overview
order: 0
label: Overview
summary: How this reference is laid out, the two shell variables its examples use, the error format and the codes every operation shares, and the OpenAPI document.
---
Everything the Studio and the Console do goes through one HTTP API served by the control plane, and so can your scripts. This section is the reference: {{fact:apiOperations}} operations in {{fact:apiGroups}} groups, one page per group. The pages are generated from the same OpenAPI document as the screens' own client, so they match the version they were built from.

**To learn the API, start with [automating with the API](/docs/api/automating-with-the-api/).** It covers tokens and their lifetimes, the conventions (lists, paging, status codes, confirmations), safe retries, following jobs and operations, a complete deployment in curl and TypeScript, and recipes for CI, audit exports and approvals. This page only explains how to read the reference.

## Set up your shell

The examples on every page use two variables:

```sh
export APELORA_URL="https://fabric.example.org"  # replace with your API origin
read -r -s -p "API token: " APELORA_TOKEN
export APELORA_TOKEN
```

Most paths start with `/api/v1`. The metrics endpoint is `/metrics`. Request bodies are JSON (`Content-Type: application/json`). Responses are JSON, except metrics (`text/plain`), support bundles (`application/x-tar`) and audit exports (`text/csv` or `application/x-ndjson`). A `204` response has no body. The examples use Bash, and curl 7.76 or later for `--fail-with-body`.

Try a public, read-only request first:

```sh
curl --fail-with-body -sS "$APELORA_URL/api/v1/health"
```

Its [System API entry](/docs/api/system/#get-apiv1health) shows an example response. Which token to use, and how to make one: [tokens](/docs/api/automating-with-the-api/#tokens) in the guide, and [sign in](/docs/install/sign-in/) for the first one.

## How an operation is described

Each operation on the group pages has:

- the method and path, the operation ID the generated client uses, and the permission the handler checks;
- a parameter table: where each parameter goes (path, query or header), its type, whether it is required, its default and its allowed values;
- for a request body, a table of every field, with nested fields written `parent.child` (`items[].port` for a list of objects) and, where a field takes different shapes, which `type` needs it;
- a curl command, and a second one **with options** when the operation takes optional query parameters or headers;
- the same call with the TypeScript client;
- the response: an example response from a test installation (your IDs, names and times differ), or placeholder values that show the shape where no example could be recorded. Long lists in examples are cut to their first items;
- the error statuses and the error codes the operation returns.

Replace the sample names, IDs and settings with your own before running a command. Pages never show a real credential. Where a response contains one, the example shows a placeholder such as `<token, shown once>`.

## Errors

API handler errors use a status code and the following JSON envelope. Transport failures, proxies and malformed HTTP requests can return a different format. For example, asking for an application that does not exist:

```sh
curl --fail-with-body -sS "$APELORA_URL/api/v1/applications/storefront" -H "Authorization: Bearer $APELORA_TOKEN"
```

Example response from a test installation (status `404`):

```json
{
  "error": {
    "code": "not_found",
    "message": "not found: application storefront"
  }
}
```

The `code` is stable and meant for programs. The `message` is for people and may change. Each code belongs to one status. What to do about the common ones: [when it goes wrong](/docs/api/automating-with-the-api/#when-it-goes-wrong).

### Error codes

Each operation's page lists the codes it returns. These codes are shared by every operation that documents the status:

| Status | Codes | Meaning |
|---|---|---|
| `401` | `unauthenticated`, `invalid_token` | No token, an unknown token or an ended session (`unauthenticated`); an identity provider's access token that fails verification (`invalid_token`) |
| `403` | `forbidden`, `mfa_required`, `account_disabled` | The caller lacks the permission, signed in without multi-factor authentication where a policy needs it, or is disabled |
| `429` | `rate_limited` | Too many requests; wait for `Retry-After` seconds |
| `500` | `store_error`, `internal` | The database refused the request; the server log has the details under the request id |
| `502` | `incus_unreachable`, `incus_authentication`, `incus_not_found`, `incus_api_error`, `incus_bad_response`, `incus_unsupported_capability` | Incus could not be reached, refused Apelora's certificate, or answered with an error |
| `503` | `database_not_configured`, `store_unavailable`, `incus_not_configured`, `incus_invalid_config` | The control plane runs without a database, cannot reach it, or has no (or an invalid) Incus connection |

## The OpenAPI document

Download the [complete OpenAPI document](/assets/api/openapi.json) used to build this reference. It defines all operations, request and response schemas, authentication requirements and documented status codes. Schemas and their fields carry descriptions of what they mean. The repository source is `packages/api-client/openapi.json`. Fetch the contract of the running API without a token:

```sh
curl --fail-with-body -sS "$APELORA_URL/api/v1/openapi.json" --output openapi.json
```

The control-plane executable can also print its version's document:

```sh
apelora-control-plane openapi > openapi.json
```

Use it to generate a client in another language, or to check your own calls against what the version you run accepts.

## The groups

The next pages list every operation, each with what it needs, its parameters and options, a request you can copy, the TypeScript call, an example of its answer and its error codes.
