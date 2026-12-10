---
title: When something goes wrong
section: start
slug: when-something-goes-wrong
order: 6
label: When something goes wrong
summary: Three places to look first in the Fabric Console, what keeps running while Apelora is down, and where to find the runbook for your situation.
---
This page is for anyone who runs Apelora Fabric and sees something fail: a deployment, an application, a server or a screen. After it, you know where to look first and which runbook to open. You need to sign in to the Fabric Console. To see Health you need permission to view the cluster, and to see Audit, permission to read the audit log. An administrator has both.

## First, what keeps running

- **Your applications keep running when Apelora is down.** Incus runs them, not Apelora. Their service addresses keep working.
- **While the control plane is down,** the Studio and the Console say the API cannot be reached. Nothing new can be deployed.
- **While the worker is down,** deployments are accepted but wait in a queue. Lost copies of a module are not replaced until it is back.

## Look in three places

1. In the Fabric Console, choose **Health** in the menu.

   You should see **Overall**, then each part of Apelora with its state (**Healthy**, **Degraded**, **Down**, **Unknown** or **Not set up**) and the reason in words. Below them, each server with its CPU, memory and storage use. If a part is not **Healthy**, its reason tells you what to fix. [Reading the Health page](/docs/runbooks/health-page/) explains each one.

2. Choose **Operations**. Set **State** to **Failed**.

   You should see each failed change with its target and its error. Open a row to see every attempt. When you have fixed the cause, choose **Retry**. A job that stays **Waiting** means no worker is running.

3. Choose **Audit**. Set **Outcome** to **Denied** or **Failed**.

   You should see who asked for what, and why it was refused or failed. A missing permission or approval shows here.

Then open the runbook for your situation. [Runbooks: start here](/docs/runbooks/overview/) lists them all.

## Where to go next

| What you see | Open |
|---|---|
| A server is offline in **Health** or **Servers** | [A server fails](/docs/runbooks/member-failure/) |
| The Studio or the Console says the control plane is not reachable | [The control plane or the worker is down](/docs/runbooks/api-outage/) |
| Deployments stay **Waiting** | [The control plane or the worker is down](/docs/runbooks/api-outage/) |
| An application is **Degraded** | [A replica fails its health check](/docs/runbooks/replica-unhealthy/) |
| A failed job, and its error does not tell you enough | [Troubleshooting with logs and the audit trail](/docs/runbooks/troubleshooting/) |
| Anything else | [Runbooks: start here](/docs/runbooks/overview/) |

## When a server fails

Incus notices within about 20 seconds and marks the server offline. Two minutes later, by default, copies of a stateless module are replaced on other servers. A module with data on shared storage restarts elsewhere only after the failed server is **fenced**: proven to be switched off, so that two servers never write to the same disk. This takes a few minutes. [A server fails](/docs/runbooks/member-failure/) gives the timeline, and says what is automatic and what you must do.

## Go deeper

- [Runbooks: start here](/docs/runbooks/overview/): every situation, with its step-by-step page.
- [Alerts](/docs/runbooks/alerts/): get told before someone has to look.
- [Back up and restore Apelora's own database](/docs/runbooks/apelora-database-backup/): do this before you need it.
