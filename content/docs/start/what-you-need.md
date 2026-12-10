---
title: Before you start
section: start
slug: what-you-need
order: 0
label: Before you start
summary: What Apelora Fabric does, which path through these pages suits you, and what each path needs.
---
This page is for anyone new to Apelora Fabric. After it, you know which pages to follow and what to have ready. You need nothing yet.

Apelora Fabric lets you draw an application from parts, then runs it on your own Linux servers. It has two screens, both in your browser:

- **Apelora Studio** is the designer. You place parts on a canvas, connect them, and deploy the result.
- **Fabric Console** is the administrator's screen. It shows the servers, what runs on them, and who did what.

Each part of an application is a **module**: a web server, a database, a gateway. A **cable** between two modules says that one may talk to the other. Your modules run on **Incus**, a cluster manager that runs containers and virtual machines on a group of Linux servers. Apelora decides what should run and asks Incus to run it.

> **Early release.** Apelora Fabric is new. Try it on a test cluster or on spare servers before you rely on it. {{fact:deployableWord|cap}} of the {{fact:modules}} modules in the catalog can be deployed today. The others can be designed and connected, but not yet deployed.

<figure class="shot paper"><a href="/assets/docs/svg/platform-layers.svg"><img src="/assets/docs/svg/platform-layers.svg" width="1200" height="600" loading="lazy" alt="Apelora's layers: people, Studio and Fabric Console, the control plane, the Incus cluster with OCI containers, system containers and VMs, the storage pools, OVN, and the physical servers."></a><figcaption>Illustration: who talks to whom. Select it to open it full size.</figcaption></figure>

## Choose your path

| You want to | Follow | You need |
|---|---|---|
| See the designer, with nothing installed | [Try it on your workstation](/docs/start/try-it-on-your-workstation/), part 1 | A Mac or Linux computer with Node.js 22 or newer |
| Design and deploy an application, without servers | [Try it on your workstation](/docs/start/try-it-on-your-workstation/), part 2, then [your first application](/docs/start/your-first-application/) | The same computer, plus Rust and Docker |
| Design and deploy on an installation someone else runs | [Your first application](/docs/start/your-first-application/) | The Studio's address, and a way to sign in from your administrator |
| Install Apelora on your own servers | [Servers and network](/docs/install/servers-and-network/), [install Incus](/docs/install/install-incus/), then [install Apelora](/docs/install/install-on-your-servers/) | Three or more Linux servers, and a machine for Apelora's own services |
| Drive Apelora from scripts or CI | [API overview](/docs/api/overview/) | A running installation and a token |

## The path through Get started

1. **[Try it on your workstation](/docs/start/try-it-on-your-workstation/).** Run the screens on your own computer.
2. **[Your first application](/docs/start/your-first-application/).** Go from an empty canvas to NGINX running as two copies.
3. **[Design in the Studio](/docs/start/design-in-the-studio/).** Learn everything the designer does.
4. **[Deploy and update](/docs/start/deploy-and-update/).** Read the plan, update and roll back, and start, stop or move an application.
5. **[Manage in the Fabric Console](/docs/start/fabric-console/).** Find your way around the administrator's screen.
6. **[When something goes wrong](/docs/start/when-something-goes-wrong/).** Know where to look first, and which runbook to open.

## What a real installation needs

This list is for planning. The install pages give the exact versions and steps.

- **Servers:** three or more Linux servers. Three keep the cluster working when one fails.
- **Incus:** installed and clustered on those servers. Apelora is tested with Incus {{fact:incusTested}}.
- **PostgreSQL:** a database for Apelora's own records. Your applications keep their data elsewhere.
- **A machine for Apelora's services:** the control plane, which is the API, and the worker, which carries out changes. A cluster server will do.
- **A web server with HTTPS:** it serves the two screens.

If Apelora's services stop, your running applications keep running. Incus runs them, not Apelora.

## Go deeper

- [Platform architecture](/docs/concepts/platform-architecture/): how the parts fit, and who owns what.
- [What works today](/docs/project/current-state/): every feature, and how it was tested.
- [Module catalog](/docs/reference/module-catalog/): every module, and which ones deploy.
