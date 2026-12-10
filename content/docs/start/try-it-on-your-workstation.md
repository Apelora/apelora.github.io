---
title: Try it on your workstation
section: start
slug: try-it-on-your-workstation
order: 1
label: Try it on your workstation
summary: Run the designer in a minute, or the whole of Apelora on a simulated cluster, on one Mac or Linux computer. No servers needed.
---
This page is for anyone who wants to try Apelora Fabric before installing it on servers. After it, the Studio runs on your computer, and in part 2 you can deploy applications to a simulated cluster. Nothing on this page touches a real server.

You need a Mac or Linux computer with [Git](https://git-scm.com) and [Node.js](https://nodejs.org) 22 or newer. Part 2 also needs [Docker](https://docs.docker.com/get-started/get-docker/) and [rustup](https://rustup.rs), the installer for the Rust language.

There are two parts. Each says what it can show you.

| Part | What runs | What it can show you |
|---|---|---|
| **1. The designer only** | The Studio, in your browser | The canvas, the catalog and validation. Nothing is saved outside your browser, and nothing can be deployed |
| **2. Everything, on a simulated cluster** | The Studio, the Fabric Console, the control plane, a worker and a database | Signing in, saving, publishing, deploying, and Start and Stop. Incus is simulated, so nothing really runs |

## Get the code

1. Open a terminal and copy the repository:

   ```sh
   git clone https://github.com/Apelora/apelora-fabric.git
   cd apelora-fabric
   ```

   You should see a new folder, `apelora-fabric`. Run every command on this page from that folder.

2. Install the JavaScript packages:

   ```sh
   npm install
   ```

   This takes a few minutes the first time. It should end without an error.

## Part 1: the designer only

1. Start the Studio:

   ```sh
   npm run dev
   ```

   You should see an address, `http://127.0.0.1:5173/`.

2. Open `http://127.0.0.1:5173` in your browser.

   You should see Apelora Studio with a sample design on the canvas and the module catalog on the left. The header says **Mock · Design only**. This means nothing here is deployed.

3. Try the canvas. Drag a module from the catalog, and drag a cable from an output on the right of a module to an input on the left of another.

4. When you are done, press **Ctrl+C** in the terminal to stop the Studio.

Your design stays in this browser. To learn the canvas properly, read [design in the Studio](/docs/start/design-in-the-studio/).

## Part 2: everything, on a simulated cluster

Use four terminal windows, all in the `apelora-fabric` folder. Each long-running command keeps its window busy.

1. **First window.** Start the development database:

   ```sh
   docker compose -f infra/dev/compose.yaml up -d
   ```

   You should see the container `apelora-dev-db` start. The database listens on `127.0.0.1:15432`, on your computer only.

2. **First window.** Start the control plane, with a worker inside it that uses the simulated cluster:

   ```sh
   APELORA_MOCK_WORKER=1 cargo run -p apelora-control-plane --features dev-worker
   ```

   The first build takes several minutes. rustup installs the Rust version the repository needs by itself. When it is ready, the last line says `control plane listening` with the address `127.0.0.1:8080`. You do not need to tell it where the database is: inside the repository, it finds the development database by itself.

3. **Second window.** Create a token to sign in with:

   ```sh
   cargo run -p apelora-control-plane --features dev-worker -- token create --name me --role fabric-admin
   ```

   You should see `Created token`, then the token itself on the next line. It starts with `apl_`. It is shown only once, so copy it now. The token gives full administrator rights on this test setup, and expires in 90 days.

4. **Third window.** Start the Studio:

   ```sh
   npm run dev
   ```

5. **Fourth window.** Start the Fabric Console:

   ```sh
   npm run dev:console
   ```

   You should see an address, `http://127.0.0.1:5174/`.

6. Open `http://127.0.0.1:5174` in your browser. If the page shows a username and password, choose **Use an API token instead**. Paste the token into **API token** and choose **Sign in**.

   You should see the Console's **Overview**. The badge next to the name says **Mock data**, because the cluster is simulated.

Everything is running. Continue with [your first application](/docs/start/your-first-application/). Its first step connects the Studio, at `http://127.0.0.1:5173`, with the same token.

### Stop everything

1. Press **Ctrl+C** in each window that is still running a command.
2. Stop the database:

   ```sh
   docker compose -f infra/dev/compose.yaml down
   ```

   Your applications and tokens are kept for next time. To delete them too, add `-v` to the end of the command.

## If it goes wrong

| What you see | Why | What to do |
|---|---|---|
| `npm install` warns `EBADENGINE Unsupported engine` | Node.js is older than 22 | Install Node.js 22 or newer, then run `npm install` again |
| `Port 5173 is already in use` (or `5174`) | Another copy of the Studio or Console is running | Stop it with **Ctrl+C** in its window, or close that window |
| `docker: command not found`, or `Cannot connect to the Docker daemon` | Docker is not installed, or not started | Install Docker, start it, then repeat step 1 |
| After about 30 seconds, `Error: Database(PoolTimedOut)` | The database container is not running | Run step 1 again, then step 2 |
| `APELORA_MOCK_WORKER needs a control plane built with --features dev-worker` | The `--features dev-worker` part of the command is missing | Copy the command in step 2 exactly |
| *That token was not accepted. It may have expired or been revoked.* | The token was copied incompletely, or belongs to another database | Create a new token (step 3) and paste all of it |
| The Console says it cannot reach the control plane | The control plane is not running, or is still building | Wait for `control plane listening` in the first window |

## Go deeper

- [Your first application](/docs/start/your-first-application/): the next step on this path.
- [Testing without hardware](/docs/project/testing-without-hardware/): a real Incus cluster in virtual machines on an Apple Silicon Mac. It shows real networking, storage and recovery when a server fails, which the simulated cluster cannot.
- [Install on your servers](/docs/install/install-on-your-servers/): when you are ready for real servers.

## Before you rely on it

- The simulated cluster checks the screens, permissions and the deployment logic. It tells you nothing about how Incus, storage or the network behave.
- The development database and the token on this page are for your computer only. Never use them on a shared machine.
- You may see `DATABASE_URL= cargo run -p apelora-control-plane` elsewhere. It starts the control plane without a database, without sign-in and without a worker. It is quicker to start, but nothing you deploy is carried out. Use the commands on this page to follow [your first application](/docs/start/your-first-application/).
