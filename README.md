<h1 align="center">EVE · Evolutionary Exploiter</h1>

<p align="center">
  <b>Bright's AI fuzzing workspace.</b> Drop in your source code, and EVE finds the functions that handle untrusted input,<br>
  builds harnesses for them, fuzzes them, and reports the bugs it reproduced, each with a ready-to-run proof, and marks any that a replay could not confirm.
</p>

<p align="center">
  <a href="https://github.com/BrightSec/fuzzer-dist/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/BrightSec/fuzzer-dist?label=latest%20release&color=d946ef"></a>
  <img alt="Platform" src="https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20Windows%20(WSL%202)-0ea5e9">
</p>

![The EVE dashboard: confirmed findings across runs, the path from faults to findings, and the most severe open findings (sample data)](docs/images/dashboard.png)

This repository hosts the released binaries. There is no source code here.

| Binary | What it is |
| --- | --- |
| `workspace-linux-x64`, `workspace-linux-arm64` | **The EVE workspace** for Linux, and for Windows through WSL 2: a local web app where you start and review fuzzing runs. Most people need only this one. |
| `workspace-darwin-arm64`, `workspace-darwin-x64` | The EVE workspace for macOS (Apple Silicon and Intel). |
| `install-eve.ps1` | The Windows installer. It sets up the Linux workspace inside WSL 2 for you. |
| `agent-linux-x64`, `agent-linux-arm64`, `agent-darwin-arm64`, `agent-darwin-x64` | The agent that picks targets, builds harnesses and triages what the fuzzer finds. The workspace downloads and updates it for you. |
| `fuzzer-linux-x64`, `fuzzer-linux-arm64` | The fuzzer on its own, as a command-line tool. The workspace downloads and updates it for you. |

Each file ships with a `.sha256` checksum file.

> The screenshots in this README show sample data: [BrokenCrystals](https://github.com/NeuraLegion/brokencrystals), [DVWA](https://github.com/digininja/DVWA), [OWASP Juice Shop](https://github.com/juice-shop/juice-shop) and OpenSSL 1.0.1f (Heartbleed, fixed in 2014); the Dashboard, Runs, History and Lab screenshots use made-up project names. Some screenshots are from earlier releases.

---

## First run

About five minutes of setup. After that, a run goes on by itself.

1. **Install.** Download the workspace for your system, check it, and run `./workspace-<os>-<arch> --install`, then `bright-workspace`. On Windows, start Docker Desktop and run the one-line installer in PowerShell. See [Download](#2-download) and [Install](#3-install).
2. **Open EVE** at <http://127.0.0.1:8790> (on Windows, <http://localhost:8790>). The Dashboard shows **Set up EVE**: your Bright key, your AI model and a check of this computer. Runs cannot start until all three pass.

   ![Set up EVE the first time EVE opens: nothing set yet (sample data)](docs/images/setup-card.png)

3. **Add your keys.** Paste a Bright API key under **Bright API key**. A personal, organization or project key works, as long as it has the `projects:read` scope. Under **AI model**, pick your **Provider** (OpenAI by default), check the **Model** (for Azure OpenAI, your **Deployment name**), and paste its **API key**. Azure OpenAI, AWS Bedrock, Ollama and Other also show an **Endpoint URL**. For Azure OpenAI, AWS Bedrock and Ollama it is filled in with the provider's address; replace the `<resource>` or `<region>` part. For Other, enter the API's base URL.
4. **Press Check and save.** EVE saves the keys and checks each part. A problem shows under its field in plain words, with the raw error behind **Details**. **This computer** checks Docker, git and the fuzzer tools: start Docker if it says Docker is not running, then press **Check again**.

   ![Set up EVE after a check: EVE could not reach the Bright host or the model endpoint, and this computer passed (sample data)](docs/images/setup-card-errors.png)

   When everything passes, the steps turn green and **First run** below them unlocks. Once your first run starts, EVE opens **Runs**, and the setup card leaves the Dashboard.

   ![Set up EVE with every check passed and First run open (sample data)](docs/images/setup-card-ready.png)

5. **Start a run.** Drop a source archive (`.zip`, `.tar`, `.tar.gz` or `.tgz`) on **First run**, or press **Choose archive**. Later runs start from **Runs**, where you can also paste a repository link. **New run** shows the **Name** and **Fix findings**; the rest is under **More options**, and the defaults are fine: Reasoning effort High, no Guidance. **Fix findings** is on by default. On a repository-link run it opens a pull request with the fixes; turn it off to only report. Press **Start run**.
6. **Follow it.** A single run opens big on **Runs**: its stats, steps and the live view of the function being fuzzed, with **Triage** under it once a target's crashes are checked. With two or more runs, each is a tile under **In progress**; click one to open it big. The **Functions (N)** list shows every function EVE picked, with its file and a language tag. **⋯ → Live log** shows the detail.
7. **Read your first finding.** A finished run moves to **History**. Open the most severe finding. Its **Summary** first plays a short story of what the input did inside your code, then tells the attack in six panels, from the entry to the proof, and the **Attack path** below shows how the fuzzer got there. See [Read a finding](#read-a-finding).
8. **Know the labels.** The last step of the attack path names what caught the bug: **CRASH**, **MISMATCH**, **ESCAPE**, **HANG**, **MEMORY**, **CPU** or **INVARIANT**. A coral **Not reproduced** means a replay did not trigger it again. See [Labels](#labels).
9. **Watch a repository (optional).** To have EVE scan each new pull request, open **Repos**, press **Add repo** and paste the repository's link. **Check** says whether EVE can read and write it; then pick what to scan and what EVE should do when it finds issues, and press **Start watching**. Scans start on their own from then on. See [Your first watched repo](#your-first-watched-repo).

10. **Add an engine (optional).** To run scans on another Linux machine, turn on Remote access with HTTPS, open **Engines**, press **Add engine** and run the one command it shows on that machine. See [Engines](#engines-run-scans-on-other-machines).

Next: **Open in Lab** gives you a shell with the input at `/payload` and `/repro.sh`, and a Lab AI that works the finding with you. To check your static-analysis results, start a run with a SARIF file (see [Validate SAST results](#8-validate-sast-results-optional)).

---

## Contents

1. [Before you start](#1-before-you-start)
2. [Download](#2-download)
3. [Install](#3-install)
4. [Open the workspace](#4-open-the-workspace)
5. [Connect your accounts](#5-connect-your-accounts)
6. [Start a run](#6-start-a-run)
7. [Follow a run and read the results](#7-follow-a-run-and-read-the-results)
8. [Validate SAST results (optional)](#8-validate-sast-results-optional)
9. [Updates, remote access and housekeeping](#9-updates-remote-access-and-housekeeping)
10. [Troubleshooting](#10-troubleshooting)
11. [The fuzzer CLI on its own](#the-fuzzer-cli-on-its-own)

---

## 1. Before you start

You need:

- **A computer** with enough room for build images. 20 GB free for Docker is a comfortable start. One of:
  - **Linux**, x64 or arm64.
  - **macOS 15 or later**, on Apple Silicon or Intel.
  - **Windows 10 22H2 (build 19045) or Windows 11 23H2 (build 22631) or later**, through WSL 2 (the Windows Subsystem for Linux). EVE runs inside a Linux distro such as Ubuntu.
- **Docker**, running. EVE builds and fuzzes each target inside containers.
  - On Linux: Docker Engine (or Docker Desktop), usable by your user without `sudo` (your user is in the `docker` group).
  - On macOS: [Docker Desktop for Mac](https://docs.docker.com/desktop/setup/install/mac-install/), with at least 8 GB of memory (Settings → Resources).
  - On Windows: [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/) with the WSL 2 backend, and **WSL integration turned on for your distro** (Settings → Resources → WSL Integration).
- **git**. On Windows, inside the WSL distro (Ubuntu has it).
- **A Bright API key** from [app.brightsec.com](https://app.brightsec.com). It licenses the fuzzer. A personal, organization or project key all work. The key needs the **`projects:read`** scope.
- **An AI model endpoint and key.** OpenAI, Azure OpenAI, Anthropic, AWS Bedrock, Ollama, or any OpenAI-compatible API (see [Connect your accounts](#5-connect-your-accounts)). Some providers refuse security work by default. If a run warns that the model hit a cybersecurity content block, see [Troubleshooting](#10-troubleshooting).
- **Network access** to GitHub (tool downloads and updates), your Bright host, and your model endpoint. Behind a proxy or on an air-gapped network, see [Network](#network).

> [!NOTE]
> **What leaves your machine.** EVE runs locally, and results and findings stay on disk. The code it analyzes is sent to the model endpoint you configure (`INFERENCE_URL`, default `api.openai.com`). A run started from a repository link with fixes turned on also opens a pull request on that repository, on GitHub, GitLab, Azure DevOps or Bitbucket. A run from a repository link also fetches the repository's submodules, so EVE contacts each submodule's host.

### Network requirements

EVE and the agent open outbound HTTPS connections to the hosts below. Port 443 unless stated. Set `HTTPS_PROXY`, `HTTP_PROXY` and `NO_PROXY` and EVE's own calls go through your proxy. Telemetry, analytics and remote-access tunnels: none.

**Required always**

| Host | Purpose | Who connects |
|---|---|---|
| `app.brightsec.com` (or your own host in `BRIGHT_HOSTNAME`) | Bright API: key check and the fuzzer's license check at the start of every run. No switch turns it off | The agent, the fuzzer inside the fuzz and Lab containers, EVE (Settings check) |
| `github.com`, `release-assets.githubusercontent.com` | Fuzzer binary and its `.sha256` (`FUZZER_VERSION`, default `latest`). A download from `github.com` is redirected to `release-assets.githubusercontent.com`. Not needed when `FUZZER_BIN` points to a local binary | EVE (downloads the fuzzer and the agent; EVE's own updates under Optional) |
| Docker Hub: `registry-1.docker.io`, `auth.docker.io`, `production.cloudflare.docker.com`, `production.cloudfront.docker.com` (Docker serves blobs from either, by region and over time; or your mirror in `BRIGHT_REGISTRY_MIRRORS`) | `busybox` helper image that stages the fuzzer; base and service images for each target | Docker on the host |

**Required for fuzzing builds** (only the stacks your targets use; reached by the image build, never by the model's shell, ports 80 and 443)

| Stack | Hosts |
| --- | --- |
| Maven, Gradle | `repo.maven.apache.org`, `repo1.maven.org`, `plugins.gradle.org`, `plugins-artifacts.gradle.org`, `services.gradle.org`, `downloads.gradle.org`, `downloads.gradle-dn.com`, `dlcdn.apache.org`, `archive.apache.org` |
| npm, yarn, Node | `registry.npmjs.org`, `registry.yarnpkg.com`, `repo.yarnpkg.com`, `nodejs.org`, `binaries.prisma.sh` |
| PyPI | `pypi.org`, `files.pythonhosted.org` |
| Go | `proxy.golang.org`, `sum.golang.org`, `go.dev`, `dl.google.com`, `storage.googleapis.com` |
| Rust | `crates.io`, `index.crates.io`, `static.crates.io`, `static.rust-lang.org`, `sh.rustup.rs` |
| Zig | `ziglang.org` |
| RubyGems | `rubygems.org`, `index.rubygems.org` |
| NuGet (.NET) | `api.nuget.org`, `www.microsoft.com`, `ocsp.digicert.com`, `crl3.digicert.com`, `crl4.digicert.com`, `ts-ocsp.ws.symantec.com`, `ts-crl.ws.symantec.com`, `s.symcd.com`, `s.symcb.com` |
| Composer (PHP) | `repo.packagist.org`, `packagist.org`, `getcomposer.org` |
| apt (Debian, Ubuntu) | `deb.debian.org`, `security.debian.org`, `snapshot.debian.org`, `archive.ubuntu.com`, `security.ubuntu.com`, `ports.ubuntu.com` |
| apk | `dl-cdn.alpinelinux.org`, `cdn.alpinelinux.org` |
| GitHub | `github.com`, `api.github.com`, `codeload.github.com`, `raw.githubusercontent.com`, `release-assets.githubusercontent.com`, `objects.githubusercontent.com`, `media.githubusercontent.com` |

The list is closed: every host is named, with no wildcard, and it includes the CDN hosts a build was measured to reach (for example `media.githubusercontent.com`, `cdn.alpinelinux.org`, `binaries.prisma.sh`). Other subdomains, such as `gist.githubusercontent.com`, are refused.

Package hosts that redirect to a CDN are listed with it (for example GitHub release downloads end at `release-assets.githubusercontent.com`, Composer archives at `codeload.github.com`). Image registries redirect blobs to their own CDN names, which change: Docker Hub `production.cloudflare.docker.com` or `production.cloudfront.docker.com` (we measured cloudfront; cloudflare is the long-documented one), MCR `*.data.mcr.microsoft.com`, GHCR `pkg-containers.githubusercontent.com`, Quay `cdn01.quay.io`; the Docker daemon on the host fetches them, not the build proxy. Go modules fetched directly from their source (`GOPROXY=direct`, private or vanity imports) and tool downloaders not listed are refused; use your mirror.

Anything else a build calls is refused and logged as `[Egress] blocked <host>:<port>`. `BRIGHT_EGRESS_MODE` is `deny` (default), `ask` or `open`. With your own mirrors set (below), their hosts are allowed and the list above is not needed. `BRIGHT_AIR_GAPPED=1` drops the built-in list.

**Depends on your config**

| Setting | Host | Who connects |
|---|---|---|
| `INFERENCE_URL` (and `LAB_INFERENCE_URL` for the Lab agent) | Your model endpoint. Default `api.openai.com`. Anthropic: `api.anthropic.com`. Azure OpenAI: `<resource>.openai.azure.com` or `<resource>.services.ai.azure.com`. Bedrock: `bedrock-runtime.<region>.amazonaws.com` or `bedrock-mantle.<region>.api.aws`, plus `bedrock.<region>.amazonaws.com` for the model list, and AWS credential hosts such as `sts.<region>.amazonaws.com` if your credentials need them. Ollama or other: your host. Required for runs | The agent; EVE (co-triage, Lab agent, model check) |
| `REPOSITORY_URL`, `REPO_ACCESS_TOKEN` | Your repository host for repository runs: `github.com` and `api.github.com`, `gitlab.com`, `bitbucket.org` and `api.bitbucket.org`, `dev.azure.com`, or your self-hosted server (the token goes only to the hosts in **Allowed git hosts**; see [Runs](#runs)) | The agent and EVE (git clone, pull requests, commit statuses) |
| `PIP_INDEX_URL`, `NPM_CONFIG_REGISTRY`, `GOPROXY`, `MAVEN_MIRROR_URL`, `CARGO_MIRROR_URL`, `RUBYGEMS_MIRROR_URL`, `NUGET_MIRROR_URL`, `DEBIAN_MIRROR_URL`, `UBUNTU_MIRROR_URL`, `ALPINE_MIRROR_URL`, `BRIGHT_REGISTRY_MIRRORS` | Your package and image mirrors, if you set them | image builds, Lab rebuild, EVE Settings check |
| Base image of each target | The registry of the image the harness picks for your project (Docker Hub by default, `mcr.microsoft.com` for .NET). `BRIGHT_REGISTRY_MIRRORS` sends every pull to your mirror. With `BRIGHT_AIR_GAPPED=1` an image from a registry without a mirror is refused | Docker on the host |
| Lab container | Whatever you or the Lab agent fetch from its shell; only your proxy settings apply | Lab container |

**Optional** (off with `BRIGHT_AIR_GAPPED=1`; runs then use the agent and fuzzer EVE downloaded before)

| Host | Purpose | Who connects |
|---|---|---|
| `api.github.com` | Update checks: EVE's own release every 10 minutes; the latest agent and fuzzer when a run starts (at most once every 10 minutes), when EVE starts or updates, and on **Check for updates**. `WORKSPACE_NO_SELF_UPDATE` stops only EVE's own self-update | EVE |
| `github.com`, `release-assets.githubusercontent.com` | Download of those releases | EVE |
| Docker Hub (or your mirror) | `alpine:3`, pulled once, to delete root-owned files when you delete a run | Docker on the host |

---

## 2. Download

Download the latest workspace release and check it against its checksum:

```sh
curl -fLO https://github.com/BrightSec/fuzzer-dist/releases/latest/download/workspace-linux-x64
curl -fLO https://github.com/BrightSec/fuzzer-dist/releases/latest/download/workspace-linux-x64.sha256
sha256sum -c workspace-linux-x64.sha256      # should print: workspace-linux-x64: OK
chmod +x workspace-linux-x64
```

On an arm64 machine, use `workspace-linux-arm64` in all four lines.

You can also pick a specific version from the [Releases](https://github.com/BrightSec/fuzzer-dist/releases) page.

### On macOS

Use `workspace-darwin-arm64` on Apple Silicon, or `workspace-darwin-x64` on an Intel Mac:

```sh
curl -fLO https://github.com/BrightSec/fuzzer-dist/releases/latest/download/workspace-darwin-arm64
curl -fLO https://github.com/BrightSec/fuzzer-dist/releases/latest/download/workspace-darwin-arm64.sha256
shasum -a 256 -c workspace-darwin-arm64.sha256   # should print: workspace-darwin-arm64: OK
chmod +x workspace-darwin-arm64
```

If you downloaded the file with a browser instead of `curl`, macOS blocks it the first time. Clear that once:

```sh
xattr -d com.apple.quarantine workspace-darwin-arm64
```

Then follow the install steps below with `./workspace-darwin-arm64` in place of `./workspace-linux-x64`. Docker Desktop must be running.

### On Windows (WSL 2)

There is no Windows program. EVE runs as the Linux workspace inside WSL 2, uses Docker Desktop through its WSL integration, and you open it in your normal Windows browser.

**The one-line installer.** Start Docker Desktop, then open PowerShell (no administrator rights needed) and run:

```powershell
irm https://github.com/BrightSec/fuzzer-dist/releases/latest/download/install-eve.ps1 | iex
```

It checks each requirement and tells you how to fix the first one that is missing: the Windows version, WSL 2 and a Linux distro, and that `docker` works inside that distro (if it does not, it tells you whether to install Docker Desktop, start it, or turn on its WSL integration for the distro). If you have no distro yet, it offers to run `wsl --install -d Ubuntu`, and asks first: that needs administrator approval, and Windows may need a reboot. Then it downloads the workspace inside the distro, checks it against its `.sha256` and installs it as the `bright-workspace` command. If EVE is already running, it tells you to restart it so the new version is used.

Run it as your normal Windows user, not in an administrator PowerShell: WSL distros belong to each user, and it warns if it runs elevated.

To choose options, run it like this instead:

```powershell
& ([scriptblock]::Create((irm https://github.com/BrightSec/fuzzer-dist/releases/latest/download/install-eve.ps1))) -Distro Ubuntu -Service
```

| Option | What it does |
| --- | --- |
| `-Distro NAME` | The WSL distro to install into. Default: your default WSL 2 distro. |
| `-Port N` | The port EVE listens on. Default: `8790`. |
| `-Service` | Also set up the background service (see [Install](#3-install)). Needs systemd on in the distro. |

**Or install by hand.** Open **Ubuntu** from the Start menu (or run `wsl` in PowerShell) and use the same commands as on Linux:

```sh
cd ~
curl -fLO https://github.com/BrightSec/fuzzer-dist/releases/latest/download/workspace-linux-x64
curl -fLO https://github.com/BrightSec/fuzzer-dist/releases/latest/download/workspace-linux-x64.sha256
sha256sum -c workspace-linux-x64.sha256      # should print: workspace-linux-x64: OK
chmod +x workspace-linux-x64
./workspace-linux-x64 --install
```

On Windows on ARM, use `workspace-linux-arm64`. Run `docker info` in Ubuntu first: if it says `docker` is not found, turn on WSL integration for Ubuntu in Docker Desktop.

> [!IMPORTANT]
> **Keep EVE's data in the Linux filesystem**, such as the default `~/.bright-workspace`, not under `/mnt/c` or another Windows drive. Builds on a Windows drive are very slow, and Linux file permissions do not work there. The System check warns about this.

---

## 3. Install

Choose one of these.

**Install it as a command (recommended).** This copies the binary into EVE's data folder and adds a `bright-workspace` command:

```sh
./workspace-linux-x64 --install
bright-workspace
```

The command is linked from `~/.local/bin`, so that folder must be on your `PATH`. Use `--bin-dir DIR` to put the link somewhere else.

**Install it as a background service.** This does the same as `--install`, then sets up a service that starts EVE and restarts it if it stops:

```sh
./workspace-linux-x64 --install-daemon
```

- As your normal user, it installs a systemd user service and turns on lingering for you, so EVE keeps running after you log out and starts at boot. If it cannot turn lingering on, it prints the command to run.
- With `sudo`, it installs a system service that runs as root and starts at boot. `sudo` does not search `~/.local/bin`, so give the full path: `sudo ./workspace-linux-x64 --install-daemon`, or `sudo "$(command -v bright-workspace)" --install-daemon` after `--install`. The data folder follows `$HOME`, which `sudo` sets to root's on most systems, so the system service keeps its data in `/root/.bright-workspace`, not yours: add your keys again in that instance. To use another folder, add `--data DIR`.

Restarting the service never interrupts runs in progress: the new instance reconnects to them.

On **macOS**, `--install-daemon` sets up a launchd LaunchAgent instead. It starts EVE when you log in and keeps it running while you are logged in.

On **Windows (WSL 2)**, the service needs systemd in your distro. Recent Ubuntu installs have it on. If not, add these two lines to `/etc/wsl.conf` in the distro (`sudo nano /etc/wsl.conf`), then run `wsl --shutdown` in PowerShell and open the distro again:

```ini
[boot]
systemd=true
```

Without systemd, `--install-daemon` explains this and installs no service; start EVE with `bright-workspace` in a terminal instead. Either way, Windows stops a WSL distro soon after you close its last terminal, and EVE and its runs stop with it. Keep a WSL terminal open while you use EVE.

**Try it without installing.**

```sh
./workspace-linux-x64
```

All three options take `--port N` (default `8790`) and `--data DIR` (default `~/.bright-workspace`).

---

## 4. Open the workspace

Open **<http://127.0.0.1:8790>** in your browser.

On Windows, open **<http://localhost:8790>** in your Windows browser. WSL forwards it to EVE inside the distro.

By default EVE listens on this machine only, with no login. To use it from another computer, see [Use it from another computer](#use-it-from-another-computer).

The left-hand bar has six sections:

| Section | What it is for |
| --- | --- |
| **Dashboard** | Totals across all your runs, and the most severe open findings. |
| **Runs** | Start new runs and watch the ones in progress. |
| **Repos** | The repositories EVE watches: what each one scans, what it does with what it finds, and every scan it has run. |
| **History** | Every run on one line each: search, filter and tag them, and open one for its findings. |
| **Lab** | Hands-on shells and a Lab AI for working a finding. |
| **Settings** | Accounts, models, run defaults, network, remote access, tools and the system check. |

Every page uses the full width of the window next to the left-hand bar; only forms and long text keep a readable line length.

Until the Bright key, the AI model and this computer's checks pass, **Set up EVE** shows on the Dashboard, the Runs page points to it instead of the upload box, and runs cannot start. After setup, the Dashboard says **EVE is set up** until your first run. The keys stay editable under **Settings → Bright & AI**.

The top bar shows how busy this machine is: **CPU**, **RAM** and **Disk** (the disk that holds your runs), plus a **Docker** chip. The RAM chip turns amber at 80% and red at 90%. A disk chip judges free space too: amber at 80% only while under 100 GB is free, and red at 90% only while under 40 GB is free, so a 1 TB disk at 91% with 84 GB free stays amber. The CPU chip turns amber at 90% and never red: a busy machine only makes runs slower. Hover over one, or focus it with the keyboard, for the details.

The **Docker** chip is always there. When Docker keeps its data on another local disk, it shows that disk like the Disk chip. On the workspace disk it reads **Docker · same disk**, with the numbers in its details, since the Disk chip already warns for that disk. When `docker info` fails, it reads **Docker info unavailable:** and the reason.

![The top bar's resource chips: CPU 91% in amber (busy), RAM 58%, Disk 40%](docs/images/resource-bar.png)

- On WSL 2, CPU and RAM are the WSL VM's, not the whole Windows PC's. With your runs inside the distro, the Disk chip is WSL's virtual disk, and a **Windows C:** chip shows the Windows drive that holds that disk's file (it cannot grow once C: is full).
- With Docker Desktop (macOS, Windows, or Linux with Desktop), and likewise with colima or a remote Docker daemon, Docker's data sits inside the Docker Desktop VM, a colima VM or on the remote host, whose disk EVE cannot measure. The Docker chip then shows no percentage; its details, and the Disk chip's, give the size of Docker's data instead.

When a disk chip turns red, see [Disk almost full](#disk-almost-full).

The left-hand bar widens to show each section's name when you point at it or move into it with the keyboard. At its foot, **Byte calculator** and **Reference** (sanitizer and error terms) open a side panel, and **Versions** shows the builds in use. Terms with a **?** in logs and findings link to the same reference.

**Light or dark.** EVE opens in its dark theme. **Settings → Appearance** switches it to **Light**, and **Keep sidebar open** keeps the left-hand bar at full width. Both choices are kept in this browser only. The 3D view keeps its dark background in either theme.

![The Runs page in the light theme, with no runs yet](docs/images/runs-light.png)

---

## 5. Connect your accounts

Open **Settings**. It has eight tabs. One **Save settings** button at the bottom saves all tabs except Remote access, which has its own **Apply and restart**, and Access tokens, where each change applies at once. Keys and tokens go to `~/.bright-workspace/.env`; run defaults and the update toggle go to `~/.bright-workspace/workspace.json`. Both files are readable only by you.

| Tab | What is in it |
| --- | --- |
| **Status** | The System check and EVE's own log. A badge on the tab shows when a check fails. |
| **Bright & AI** | Your Bright key and the model a scan runs on. |
| **Runs** | Defaults for new runs (Fix findings, Reasoning effort, Guidance), repository access and run limits. |
| **Network** | Proxy, Docker and package mirrors, air-gapped mode. |
| **Lab** | An optional separate model for the Lab and co-triage, and OpenAI account headers. |
| **Remote access** | Bind address, access token and HTTPS. |
| **Access tokens** | Tokens for other people and API clients, each with read or operate scope. |
| **Updates** | Automatic EVE updates. |

![Settings → Bright & AI with a key saved and the model set](docs/images/settings-bright-ai.png)

### Bright & AI

| Setting | What to enter |
| --- | --- |
| `BRIGHT_TOKEN` | Your Bright API key. **Required.** A personal, organization or project key, with the `projects:read` scope. |
| `BRIGHT_HOSTNAME` | Leave empty for `app.brightsec.com`. Set it only for a dedicated or self-hosted Bright. |
| `BRIGHT_PROJECT_ID` | Optional. A Bright project ID, passed to the agent with the key. |
| `INFERENCE_URL` | Your model endpoint. Leave empty for OpenAI. |
| `INFERENCE_TOKEN` | The API key for that endpoint. |
| `AI_MODEL` | The model to use. Type its name, for example `gpt-6-luna`. A comma-separated list of models moves to the next model when one fails. Left empty, the scan uses the agent's own default model, and EVE's own model calls use `gpt-6-luna`: the SAST validation lookup always, and co-triage and the Lab AI unless the **Lab** tab sets `LAB_AI_MODEL`. |
| `AI_API_MODE` | Optional. `responses` or `chat` pins the API. Unset, EVE uses Responses and switches a model to Chat Completions when the endpoint serves it only there. |
| `AI_CYBER_ACCESS_PROGRAM` | Optional. An OpenAI cyber access program for the scan model, for example `daybreak_blue`. Sent only to `api.openai.com`. |

**Set up EVE** on the Dashboard edits the same settings under plain names: **Bright API key** (`BRIGHT_TOKEN`), **Provider** and **Endpoint URL** (`INFERENCE_URL`), **Model** or **Deployment name** (the first model in `AI_MODEL`), **API key** (`INFERENCE_TOKEN`). Its **Advanced** section holds **Bright host** (`BRIGHT_HOSTNAME`), **Bright project ID** (`BRIGHT_PROJECT_ID`), **Fallback models** (the rest of `AI_MODEL`), **API mode** (`AI_API_MODE`) and **OpenAI access program** (`AI_CYBER_ACCESS_PROGRAM`).

Common `INFERENCE_URL` values:

| Provider | `INFERENCE_URL` | Notes |
| --- | --- | --- |
| OpenAI | *(leave empty)* | |
| Azure OpenAI / Microsoft Foundry | `https://<resource>.openai.azure.com/openai/v1` | `AI_MODEL` is your **deployment name** |
| Anthropic | `https://api.anthropic.com` | |
| AWS Bedrock | `https://bedrock-runtime.<region>.amazonaws.com/openai/v1` | `INFERENCE_TOKEN` is a Bedrock API key |
| Ollama | `http://localhost:11434` | |
| Other OpenAI-compatible APIs | the API's base URL, usually ending in `/v1` | |

With a Bedrock URL and no `INFERENCE_TOKEN`, the agent makes its own short-lived token from your AWS credentials; it renews that token before every request, so runs longer than the credentials' session (often 1 h) do not fail on expired-token errors.

Tokens are never shown on the page again: a saved token reads **(set)**. To change one, type a new one. To remove it, press **Clear**.

### Runs

| Setting | What it does |
| --- | --- |
| **Fix findings**, **Default reasoning effort**, **Default guidance** | What the New run dialog starts with. You can change each one per run. A repo can set its own **Fix findings** (see [Repos](#repos)). |
| `REPO_ACCESS_TOKEN` | Optional. Turns on runs from a repository link. A token for that host with read and write access to code and pull requests: a GitHub token, a GitLab access token (`api` and `write_repository`), an Azure DevOps PAT (Code and Pull Request Threads, read and write), or a Bitbucket access token or `username:app-password`. When the host rejects the token (HTTP 401 or 403) for a public repository, the run goes on without it and the Live log warns: `Warning: REPO_ACCESS_TOKEN was rejected for acme/shop (HTTP 401). The repository is public, so the run goes on without the token: no branch is pushed and no pull request is opened.` For a private repository the run stops. The token goes only to `github.com`, `gitlab.com`, `dev.azure.com` and `bitbucket.org` on the standard HTTPS port, and to the servers in **Allowed git hosts**. A link to any other server is read and cloned with no credential, so a public repository there still works. |
| **Allowed git hosts** (`REPO_TOKEN_HOSTS`) | Optional. Your own git servers (GitLab, GitHub Enterprise, Gitea) that get the repository token. Type the server's name, for example `git.example.com`, and press **Add**; a server on another port than 443 is `git.example.com:8443`. You can also paste a repository link: EVE keeps its server. **Edit** changes an entry, **Remove** takes it off the list, and **Save settings** saves the list. The token goes to exactly the name and port you entered, so `git.example.com` does not cover `ci.git.example.com` or port 8443. A name with non-ASCII letters is saved in its `xn--` form; use that form in repository links too. Only add servers you trust. See [Use your own git server](#use-your-own-git-server). |
| `BRIGHT_SCM_PLATFORM` | Optional. `github`, `gitlab`, `azure-devops` or `bitbucket`, for a self-hosted server whose name does not show which it is; it lets EVE write to that server's pull requests. Runs and Add repo work without it. When you set a repository token, the server must also be in **Allowed git hosts**. |
| **Scan time limit** (`BRIGHT_SCAN_TIME_LIMIT_MINUTES`) | Whole minutes from the start of a run. Empty is **Off**, the default: no clock ends a run, which ends when every function has finished fuzzing, or pauses at the token limit. A number stops the run that many minutes after it starts: no new function or fix starts, the function being fuzzed stops and is triaged, and a fix already running finishes. The card then says where it stopped, and the log says, for example, `[Fuzz] Stopped at the scan time limit (480 min): 17 target(s) not attempted`. Either way, a function whose harness makes no executions for 5 minutes fails as a broken harness, is rebuilt once, and the run goes on with the rest: `[Fuzz] <target>: failed, the harness made no executions for 5 min (stopped at 0 of 500,000 executions)`. When that harness was refused calls to a fixed external host, the function fails with the egress reason instead, `harness called out to <host>:<port> (<N> blocked)`, and is rebuilt with that host stubbed (see [Network egress during fuzzing](#network-egress-during-fuzzing)). A function is never stopped for flat coverage or a slow rate unless you turn on one of the two **Skip a target when…** settings below. A run can set its own in the New run dialog. It replaces `BRIGHT_CI_TIMEOUT_MINUTES` and the other time limits on fuzzing: a value set there in an older EVE is carried over once. |
| **Skip a target when no new code edge for** … **minutes** | Off by default. Tick it and enter whole minutes (1 to 10,080): EVE then skips a target itself when it has found no new code edge for that long, instead of asking with a card. The run log says why, for example `Skipped parse_order_lines (src/orders/parse.go): no new code edge for 45 minutes (your setting)`, and the target's row in the Functions list reads *skipped at your setting*. The skipped target's findings so far are still triaged. Applies to running runs too, from the next check (about every 30 seconds). |
| **Skip a target when its speed stays under** … **inputs/s** | Off by default. Tick it and enter whole inputs per second (1 to 1,000,000): EVE skips a target whose last 3 speed reports (about 90 seconds) were all under that speed, and the run log says `Skipped ShipmentRates.quote (src/shipping/rates.go): speed stayed under 200 inputs/s (your setting)`. With either setting on, EVE shows no card of that kind. A target you **Dismiss**ed on its card is never auto-skipped for that reason. |
| `TOKEN_USAGE_CAP` | The token limit per run, in million tokens: the most model tokens, input and output, one run may use. Default 200 million; leave it empty for the default. A number above 0, such as `500` or `0.5`. EVE saves it in the `.env` file as the full number (`500` is `TOKEN_USAGE_CAP=500000000`), so an existing file keeps working and shows in millions. When a run reaches it, the agent starts no new function and no new fix. The function already running still finishes fuzzing and triage, and findings not fixed yet stay **Open**. The card then says where the run stopped (see [Follow a run and read the results](#7-follow-a-run-and-read-the-results)). A run on a large codebase says on its card when this limit is too small, and what to raise it to. |
| `FUZZER_DEPTH` | Multiplies how many inputs each target may try. A target gets 200,000, 1,000,000 or 2,000,000 inputs by how complex it is; `5` on a medium target gives it 5,000,000, which **Inputs tried** shows as its limit. Any positive number, `0.5` halves it. Default `1`. A value that is not a positive number runs as `1`, and the run's log says so: *The exec-budget multiplier "x" is not a positive number, so 1 is used.* |
| `BRIGHT_IDENTIFY_SHARE` | The most of the token limit the search for functions may spend, as a whole percent. Default `40`. Not a field on this page: add it, for example `BRIGHT_IDENTIFY_SHARE=20`, to `~/.bright-workspace/.env` while EVE is stopped, then start it. EVE reads that file when it starts and keeps lines you added by hand when it saves. The other settings below that are not fields on this page are set the same way. Two-wave discovery and its `BRIGHT_DISCOVERY` setting are gone: a `.env` that still sets it gets one Live log line, `[Fuzz] BRIGHT_DISCOVERY="two-wave" is ignored: two-wave discovery was removed, identification runs as one wave.`, and the run goes on. |
| `FUZZER_TARGETS_FROM` | Start a run from the target list an earlier run saved, instead of identifying the targets again: the path to that run's `fuzz-targets.json` (in its report folder, for example `~/.bright-workspace/sessions/<run>/report/fuzz-targets.json`). The search for functions then uses no tokens. Entries whose file or function is no longer in the upload, that point outside it, or that sit outside the services searched now are left out and counted in the Live log; the run then orders and filters the list as usual. The list keeps what the earlier run did not search: services its token limit or identification share skipped stay unsearched. A file that cannot be read stops the run with `FUZZER_TARGETS_FROM: ...`. A list that keeps no target (one from another repository, or whose functions are all gone from this upload) no longer stops the run: EVE ignores it and identifies the targets from scratch. Not a field on this page: set it in `~/.bright-workspace/.env` like `BRIGHT_IDENTIFY_SHARE`. On an upload of several services, the run still searches the services the list does not cover (the list names the services searched to the end under `searched`) and adds what it finds; the identification share counts only those searches. |
| `FUZZER_BUILD_LANES` | How many function harnesses EVE builds at once, `1` to `8`. Default `1`. Each build uses its own copy of the upload, the first one too, so builds never see each other's files and no harness file is written into your upload; functions are still fuzzed one at a time, in plan order. A shared project build is made once while the other builds wait for it. A build that would start beside another waits until the computer has 8 GB of memory available and 45 GB free on `/`. A run that traces its seeds to the upload (`FUZZER_SEEDS=repo`) builds one at a time. Each copy takes the upload's size on disk, and each build waiting to be fuzzed holds a Docker image. Not a field on this page: set it in `~/.bright-workspace/.env` like `BRIGHT_IDENTIFY_SHARE`. |
| `FUZZER_MAX_SERVICES` | For an upload of several services, the most services searched for functions, the ones with the most app code first. Unset searches every service. See [Start a run](#6-start-a-run). |
| `BRIGHT_EGRESS_MODE` | Fuzzing runs: what happens to a host not on the egress allowlist. `deny` (default) refuses it; `ask` holds it while EVE asks you; `open` allows it and logs it once. See [Network egress during fuzzing](#network-egress-during-fuzzing). |
| `BRIGHT_EGRESS_ALLOW` | Hosts saved for this workspace, allowed in every mode: `host`, `host:port` or `*.domain`, at most 50. Private, reserved and loopback addresses, `localhost` and single-label names are ignored. |
| `BRIGHT_EGRESS_ANSWER_FILE` | Ask mode: where EVE writes your answers for the agent. Without it, ask runs as deny. |
| `FUZZER_DOCKER_CACHE_CAP` | The most Docker build cache to keep. Default `20gb`. Before each harness build, and when Docker's disk fills, the agent trims the build cache to this size and keeps the most recently used layers, so the next build of the same project stays fast. Takes a Docker size with a unit, such as `20gb`, `512mb` or `1.5GiB`, from `100mb` up to `1024tb`. A bare number such as `20` is refused. `off` turns this trimming off. Either way, when the last running scan ends, EVE runs `docker builder prune`, which removes build cache that nothing references any more (on the whole Docker daemon). Clearing the field brings back `20gb`. With Docker Desktop the cache sits on the Docker Desktop VM's disk (Docker Desktop Settings → Resources), so it counts against that disk's size, not your computer's free space. Each trim logs one line, `[Docker] build cache prune (cap 20gb): freed 1.2GB, private cache now 9.2GB` (the private cache is the part no tagged image shares), or `[Docker] build cache prune (cap 20gb) failed: <Docker's error>`. |
| `BRIGHT_DEBUG` | Leave as it is unless Bright support asks. |

![Settings → Runs: FUZZER_DOCKER_CACHE_CAP at its default, 20gb](docs/images/settings-runs.png)

![Settings → Runs → Allowed git hosts with three servers (example names)](docs/images/settings-git-hosts.png)

#### Use your own git server

To run repositories from a self-hosted GitLab, GitHub Enterprise or Gitea server:

1. Open **Settings › Runs** and paste a token from that server in `REPO_ACCESS_TOKEN` (read and write access to code and pull requests).
2. Under **Allowed git hosts**, type the server's name (`git.example.com`, or `git.example.com:8443` for another port), press **Add**, then **Save settings**.
3. Open **Repos**, press **+ Add repo** and paste a repository link from that server. EVE checks access with the token and adds the repo.

If a server is not on the list, EVE says **The repository token isn't sent to `<server>`. To use it there, an admin adds `<server>` under Allowed git hosts in Settings › Runs.** on Add repo and on a run that could not download the repository.

![Settings → Runs: the Scan time limit row set to 480 min (sample data)](docs/images/settings-scan-time-limit.png)

![Settings → Runs: TOKEN_USAGE_CAP set to 500 million tokens](docs/images/settings-token-limit.png)

![Settings → Runs: both Skip a target when… settings turned on, at 45 minutes and 200 inputs/s (sample data)](docs/images/settings-auto-skip.png)

A value EVE cannot use is not saved: the field turns red, says why, and Save says **Not saved: see the highlighted field.** Nothing else from that section of the save is kept either.

### Network

All optional. Blank means direct internet access.

![Settings → Network with a proxy and Artifactory mirrors filled in](docs/images/network.png)

- `HTTPS_PROXY`, `HTTP_PROXY`, `NO_PROXY`: a proxy for EVE, git, the agent, harness builds and the license check. `NO_PROXY` is a comma-separated list of hosts reached directly, such as `localhost,.corp.example,jfrog.corp.example`.
- `BRIGHT_REGISTRY_MIRRORS`: Docker registry mirrors, comma-separated. A bare mirror stands in for Docker Hub; `registry=mirror` maps another registry. For example, `acme.jfrog.io/dockerhub,mcr.microsoft.com=acme.jfrog.io/mcr` pulls `node:24` as `acme.jfrog.io/dockerhub/library/node:24` and `mcr.microsoft.com/...` images through `acme.jfrog.io/mcr`. Log in once with `docker login`.
- Package mirrors for harness builds: `PIP_INDEX_URL`, `NPM_CONFIG_REGISTRY`, `GOPROXY`, `MAVEN_MIRROR_URL`, `CARGO_MIRROR_URL`, `RUBYGEMS_MIRROR_URL`, `NUGET_MIRROR_URL`, `DEBIAN_MIRROR_URL`, `UBUNTU_MIRROR_URL`, `ALPINE_MIRROR_URL`. Each field shows an example. `PIP_INDEX_URL` is also used by uv; `NPM_CONFIG_REGISTRY` by npm, yarn, pnpm and bun; `MAVEN_MIRROR_URL` by Maven and Gradle; `CARGO_MIRROR_URL` takes a sparse index; `NUGET_MIRROR_URL` a v3 feed. `DEBIAN_MIRROR_URL` replaces `deb.debian.org` and `security.debian.org`, `UBUNTU_MIRROR_URL` replaces `archive`, `security` and `ports.ubuntu.com`, and `ALPINE_MIRROR_URL` replaces the Alpine package CDN, in harness images.
- `BRIGHT_AIR_GAPPED`: no internet on this network. EVE never tries GitHub, so runs use the agent and fuzzer it downloaded while it was online, and harness builds use only the mirrors above. A run from a repository link fetches submodules only from the repository's own host.

When any of these is set, the System check adds a **Network** line that tries each mirror.

#### Network egress during fuzzing

A fuzzing run reaches the network only where it must:

- Fuzz containers reach only the Bright license check.
- Harness builds reach only public package registries (Maven Central, Gradle, npm, PyPI, Go, crates.io, RubyGems, NuGet, Debian including `snapshot.debian.org`, Ubuntu, Alpine, GitHub) and the mirrors above. A repository's own private registry is blocked; set it as a mirror if a build needs it.
- The agent's shell reaches nothing.

On Linux the proxies listen on Docker network gateways (the build proxy on the default bridge, the container proxy on the run's own network), and the run's network has no other way out. On macOS, and wherever the Docker gateway is inside a VM (Docker Desktop, colima), the proxies listen on `127.0.0.1` and containers reach them as `host.docker.internal`; the run's network is then not internal, so the run's own token is the only gate, and a container that ignores the proxy settings is not stopped. Docker Desktop on Windows (WSL 2) has not been tested with this yet.

Each refused host shows in the run log as `[Egress] blocked <host>:<port>: <what asked>`, at most once a minute. When that minute ends, `[Egress] blocked <host>: <n> more time(s) since its line, not logged one by one` counts the rest, and past 20 hosts in a minute, `[Egress] blocked <n> more refusal(s) of other hosts in that minute, not logged one by one` counts the others. Only a run's first 20 refused hosts get their own line; every later refusal is summed per source and minute, as `[Egress] blocked 1,000 connection(s) from <what asked> in the last minute (1,000 distinct host(s), e.g. a.example.com:443, b.example.com:80)`. The run's `network.jsonl` still lists every connection. A container the agent's shell started is named by that command and its target, as `[Egress] blocked <host>:<port>: shell, <command>, container <name>, target <name>` (the first 80 characters of the command, with values such as `NAME=value`, auth headers and `-u` credentials masked), for example `[Egress] blocked registry.npmjs.org:443: shell, docker run --rm node:22 npm install, container eager_hopper, target web`. A harness build is named by the target it builds for, so builds of different targets running at the same time are told apart, for example `[Egress] blocked api.example.com:443: build, target parse_header`. In deny mode, when such a container is refused a package registry, one `[Egress] run-time install blocked in deny mode; put dependencies in the build step (target <name>)` line per target says so. A function that fetches URLs can trigger many of these while it is fuzzed: that is the fuzzer exercising it, not an error. Where a part cannot be enforced, one `[Egress] not enforced for <part>: <reason>` line says so and that part runs as before. Every run prints it for builds (`[Egress] not enforced for builds: BuildKit steps that ignore the proxy still reach the network`), and under Docker Desktop on macOS also for the fuzz containers. Scans outside fuzzing mode are not affected. The refusals of each target's probe and fuzz containers are also counted per host and port and sent to EVE as `egress_blocked` events; this only reports, and every refused host stays blocked.

A harness that calls a fixed external host (one no input names, such as `api.example-feed.test:443`) cannot test the function, since every input then ends in a network error. A host that comes from the input stays a live destination for the fuzzer. Such a harness is rejected with the reason `the harness called a fixed external host. The harness called <host>:<port>, a host no seed names, and egress refused every call, ...`, and is rebuilt. When the first campaign of a function has many calls to one such host refused within a minute, the fuzzer is stopped and the harness is rebuilt once:

- `[Fuzz] <target>: stopping the fuzzer: harness called out to <host>:<port> (<N> blocked) in the last minute`
- `[Fuzz] <target>: harness called out to <host>:<port> (<N> blocked): rebuilding the harness once with the host stubbed`

The first campaign then ends as failed with the reason `harness called out to <host>:<port> (<N> blocked)`. The rebuilt harness is not stopped for egress: it fuzzes its full budget with the host still blocked, its refusals still counted in `egress_blocked`, and ends like any other campaign (see the **Scan time limit** row above).

The workspace chooses what happens to a host not on the allowlist (`BRIGHT_EGRESS_MODE`). **Deny** (the default) refuses it. **Ask** holds the connection up to 25 s while you are asked; one question covers every connection to the same host and port from the same part of the run (build, shell or container), and the answer holds for the rest of the run. Questions may stay open 5 minutes in total, and a run asks at most 50; after that it denies. An address inside the network (private, reserved, link-local or loopback, such as the cloud metadata address) and a name that resolves to one are refused without a question. **Open** allows every host and logs each once. Hosts saved in the workspace (`BRIGHT_EGRESS_ALLOW`) are allowed in every mode, and a saved name that resolves to an address inside is refused. On macOS (Docker Desktop) containers are not enforced, so the modes change only the shell and the builds.

In EVE, pick the mode and keep the saved hosts under **Settings → Network → Network egress**; a host EVE would not save (a private address, a single-label name, a bad port) is refused with the reason. In Ask mode the run's card lists each question with its 25 s countdown and the run's ask budget: **Allow for this run**, **Always allow in this workspace** (adds the host:port to the saved hosts) or **Deny**.

![Settings → Network → Network egress: mode and saved hosts](docs/images/egress-settings.png)

![A running run asking about three hosts](docs/images/egress-ask.png)

The run log shows, for example:

- `[Egress] mode ask: a host not on the allowlist waits up to 25 s for the user's answer, 5 min of open prompts per run`
- `[Egress] mode open: every host is allowed, each logged once per consumer`
- `[Egress] asking the user about registry.example.com:443 (build)`, then `[Egress] registry.example.com:443: allowed by the user for this run`, `allowed by the user and saved for this workspace` or `denied by the user`
- `[Egress] ask budget spent, denying the rest of this run` and `[Egress] 50 questions asked in this run, denying further hosts without asking`
- `[Egress] allowed <host>:<port>: <what asked>` (open mode, once per host and part of the run)
- `[Egress] blocked <host>:<port>: <what asked>, resolves to the private or reserved address <ip>` for a saved name that points inside
- `[Egress] saved host "<entry>" ignored: <why>` and `[Egress] <n> saved host(s) allowed for this workspace`
- `[Egress] BRIGHT_EGRESS_MODE=ask needs a workspace to answer (BRIGHT_EGRESS_ANSWER_FILE and BRIGHT_PROGRESS_FILE); denying instead`
- `[Egress] registry registry.example.com is used by package-lock.json, .npmrc, but egress mode deny will not reach it, so harness builds that fetch from it will fail. Add registry.example.com to the workspace's allowed hosts (BRIGHT_EGRESS_ALLOW) or set the package mirror (NPM_CONFIG_REGISTRY).` (deny mode): printed at run start, once per private registry that lockfiles or npm, pip, Maven or Gradle config files name and the build allowlist does not cover, at most 10, with the mirror variable `NPM_CONFIG_REGISTRY`, `PIP_INDEX_URL` or `MAVEN_MIRROR_URL` for that ecosystem. When there are more, `[Egress] <n> more unreachable registry host(s) not listed` follows. No credentials are printed.
- `[Egress] registry registry.example.com in .npmrc is replaced by the package mirror (NPM_CONFIG_REGISTRY) for unscoped packages.`: with the mirror set, an unscoped registry line does not warn that builds will fail. Scoped registry lines and lockfile URLs on that host the mirror does not cover still warn, with counts and the reason: `[Egress] registry registry.example.com is used by .npmrc (1 scoped registry line), which no package mirror replaces: ...`.

#### Private registries

When a harness build cannot use a private package registry, the run's card shows one card per registry (host and port): what tried to reach it, what kind of registry it looks like (guessed from the host name and path), how often, and which files of the repository name it. The card stays on the run after it ends. 

- The registry answered **401** or **403**, or Deny mode refused a private address (a 10.x, 172.16-31.x, 192.168.x or `fc00::/7` host): **Add access with a key** opens **Settings → Network → Registry keys** with the host, port and registry type filled in. Enter the key (and the user, for Nexus) and **Save key**.
- The run had a key for that registry and it still answered 401 or 403 (a wrong or expired key): the card says **The saved key was refused**, the key's row in Settings says **Refused** with the status and time, and **Replace the key** opens the same form.
- **Deny mode** blocked a public host: the card says **EVE blocked this host because the workspace is in Deny mode. Allow it if the build needs it.** **Always allow in this workspace** adds it to the saved hosts. No key is needed for that.

Every card also has **Dismiss**. A card you answer leaves the run page, and it stays gone after a reload or an EVE restart. A card for a host that is saved since (from this card, another run or Settings) is not shown again.

![A finished run's card for a public host Deny mode blocked: Always allow in this workspace or Dismiss (sample data)](docs/images/blocked-host-card.png)

![A running run whose build hit two private npm registries that answered 401 (sample data)](docs/images/registry-card.png)

![A run whose saved key was refused (403), above a registry Deny mode blocked (sample data)](docs/images/registry-refused.png)

![Settings → Network → Registry keys: one key refused by its registry, one set (sample data)](docs/images/registry-keys.png)

A key is for one host and port. The host field takes `host`, `host:port`, `[IPv6]:port` or the registry's `https://` address; without a port it is 443 (80 for `http://`). A public host's key also adds its `host:port` to the saved hosts, never the bare host, so the key does not open the host's other ports. A private address is never a saved host: builds reach it only through its key, for that exact host and port, and only in build steps. Loopback, link-local (including the cloud metadata address), `0.0.0.0/8` and multicast addresses cannot have a key, and the Docker bridge gateway (`172.17.0.1`) stays refused. Keys are used for npm, yarn and pnpm (`~/.npmrc`), Maven (`settings.xml` servers) and Go (`~/.netrc`, `GOPRIVATE`) builds; other ecosystems are skipped with a log line. A Maven registry with an internal CA is not covered yet: Maven reads a Java truststore, not the PEM bundle.

**With a package mirror.** When `NPM_CONFIG_REGISTRY` is set, harness builds point the registry URLs in `package-lock.json`, `npm-shrinkwrap.json` and `yarn.lock` at the mirror, keep scopes that have their own `@scope:registry` line in an `.npmrc`, and put every lockfile back when the build ends (`bright-agent: npm lockfiles pointed at the mirror: rewritten 2637, kept private 4`). `pnpm-lock.yaml` and Yarn 2+ lockfiles name no registry URLs and are left alone. A private package the run cannot reach (its registry answers 401, 403 or 404, or the mirror lacks it) is left out of that build after `npm ci` or `npm install` fails on it, at most 5 times, with one log line: `[Build] left out private package(s) the run can't reach: @example/ui-kit (imports of them will fail)`. Code that imports it then fails to build with a message naming it: *The build left out @example/ui-kit: private package(s) on a registry this run can't reach, so code that imports them cannot build here.* A later build attempt in the same run leaves out the packages an earlier attempt left out before its first install, so it makes one install call instead of failing on them again. The registry warning at run start counts URLs the mirror replaces as replaced (see [Network egress during fuzzing](#network-egress-during-fuzzing)).

A key applies to every run started after it is saved, all targets; a running run does not get it. To retry, start a new run.

How the keys are kept: EVE stores them in `registry-keys.json` in its data folder, readable only by your user (mode 0600), and the page never gets a key back, only whether it is set or was refused. Each run gets its own 0600 file with the keys, passed to the agent as `BRIGHT_REGISTRY_AUTH_FILE` (a path, not the keys) and removed when the run ends; the agent gives the keys to the build step only. Keys are not written to the run logs, progress events, the network report, the run's upload, image layers or any container's environment, and the logs `.zip` (which includes the run's `network.jsonl`) has any key a build printed replaced with `[redacted]`. Inside WSL, EVE refuses to keep keys in a data folder on a Windows drive (`/mnt/c`), where file permissions do not hold.

### Lab

All optional; blank means the Lab uses the scan settings. `LAB_INFERENCE_URL`, `LAB_INFERENCE_TOKEN` and `LAB_AI_MODEL` pick a different model for Lab and co-triage work. `LAB_ACCESS_PROGRAMS`, `OPENAI_ORG` and `OPENAI_PROJECT` are OpenAI account settings for that model. `LAB_CONTEXT_WINDOW` sets when a long Lab conversation is compacted (default 128000 tokens). `LAB_ACCESS_PROGRAMS` takes a program name such as `daybreak_blue` or a JSON object, sent as `access_programs`. `OPENAI_ORG` and `OPENAI_PROJECT` are sent as the `OpenAI-Organization` and `OpenAI-Project` headers, and are needed only with an organization or user key, not a project key.

### The System check

Saving runs the **System check** on the **Status** tab. It also runs at startup, and **Run check** runs it again. It confirms that your Bright key is accepted, sends one small test request to your model, and checks Docker, git, free disk space and the tool downloads:

![The System check with a rejected Bright key: the line names the projects:read scope](docs/images/system-check.png)

A green line is fine. A yellow line is a warning and says what to do; runs can still start. A red line blocks runs until you fix it. When a line fails, the **Status** tab shows a badge.

Below the check, **EVE log** shows what the EVE service itself does: startup, updates, the system check and errors. What a run does (its starts and stops, renames, Skip and other commands, Lab edits, answers to host questions) is in that run's own log (**⋯ → Live log**, **⋯ → Download logs**). An error always shows here. Below it, the **Restart EVE** panel has **Restart EVE…** (see [Restart EVE](#restart-eve)).

---

## 6. Start a run

1. Package your source code as a `.zip`, `.tar`, `.tar.gz` or `.tgz` file. Include everything needed to build it. GitHub's **Download ZIP** leaves submodules out; when an upload is missing them, the run page says so, for example **This upload is missing 9 submodules, such as external/ebpf-verifier. Add the repository by its link to include them.** To fuzz the submodules too, run from the repository link instead.
2. Open **Runs** and drop the archive on the upload box, or press **Choose archive**. You can drop several archives at once; each becomes its own run, and runs go side by side.

   ![The upload box on the Runs page; with a repository token set, a repository link box shows beside it (sample data)](docs/images/upload.png)

3. Review the **New run** dialog and press **Start run**:

   <img src="docs/images/new-run.png" alt="The New run dialog: Name, Fix findings and More options (sample data)" width="560">

   **More options** holds the rest:

   <img src="docs/images/new-run-more.png" alt="New run with More options open: Save as repo, Reasoning effort High, Time limit, Guidance, Tags and SAST results (sample data)" width="560">

   - **Name**: how the run appears in the list. You can rename a run at any time, even while it runs.
   - **Fix findings**: when on, EVE also writes a fix for each finding and checks that the fix holds. When off, it only reports. The line under it says which.
   - The rest is under **More options**: Save as repo, Reasoning effort, Time limit, Guidance, Tags and SAST results.
   - **Reasoning effort**: how hard the scan model thinks (`AI_REASONING_EFFORT`). Model default, Low, Medium, High (the default), XHigh or Max. Higher thinks longer and costs more. **Model default** uses `AI_REASONING_EFFORT` from `.env` when set, otherwise medium on OpenAI reasoning models and the model's own default on Claude. A level the model lacks runs at the nearest one it has. Change the default under **Settings → Runs**.
   - **Guidance** (optional): plain-language hints for this run, such as *"focus on the packet parsers in `src/net/`, skip the CLI, build with `./configure --disable-gui`"*. It is saved as `BRIGHT_STAR.md` for the run. A fuzzing run with several services applies an explicit focus or exclude in it (*"Only fuzz the payments service"*, *"Skip billing"*, *"everything except web"*) before the search: only the named services are searched, as `[Analyze] Focus from BRIGHT_STAR.md: 1 of 3 services (excluded: billing, web)` says. A name that matches no service is named in a warning, and a focus that leaves no service searches them all: `[Analyze] Focus from BRIGHT_STAR.md leaves no service to search; searching all 3`. A service root saved in a `BRIGHT_MEMORY.json` committed in the repository is ignored unless a focus is named: `[Analyze] Ignored service root "services/payments" from BRIGHT_MEMORY.json: fuzzing searches every service unless BRIGHT_STAR.md or a /bright-agent comment names a focus`.
   - **Time limit, minutes** (optional): minutes for this run. Empty uses the **Scan time limit** in Settings > Runs, shown in the field; `0` is no limit for this run.
   - **Tags** (optional): labels for finding the run later in **History**, such as `BrokenCrystals` or `nightly`. Type to pick an existing tag or create one; a run can have up to 10. A name like `Demo Bounty - orb-core` offers `Demo Bounty` as a tag.
   - **SAST results (SARIF)** (optional): attach a SARIF file from your static-analysis tool. See [Validate SAST results](#8-validate-sast-results-optional).

**Pull-request runs.** A fuzzing run scoped to a pull request (or a CI gate) uses the token limit from **Settings → Runs** (`TOKEN_USAGE_CAP`) like every run, and stops after `BRIGHT_PR_TIME_LIMIT` minutes, 60 unless set. When it is unset, a set **Scan time limit** applies instead. Like the scan time limit, it replaces the CI job's own timeout, so a CI job with a 60 minute timeout should set it a few minutes lower.

**Run from a repository link.** With `REPO_ACCESS_TOKEN` set, the Runs page also shows a **Run from a repository link** box. Paste a GitHub, GitLab, Azure DevOps or Bitbucket URL. EVE clones it and fuzzes the whole repository. Run from a repository link accepts HTTPS and SSH links; SSH links are cloned over HTTPS with the token (`git@github.com:acme/shop.git` and `ssh://git@gitlab.com/group/project.git` work, and so does `git@ssh.dev.azure.com:v3/org/project/repo`). A link EVE cannot use is refused with the reason under the box. With **Fix findings** on, it opens a pull request with the fixes. A public repository still runs when its token is rejected, but with no pull request (see `REPO_ACCESS_TOKEN` under [Runs](#runs)).

**Submodules.** A run from a repository link fetches the repository's submodules at the commits it pins, and their submodules too. Submodules on the repository's own host are read with the same token. Submodules on another host are read without it, and only when that host is on the public internet. The proxy and mirrors under [Network](#network) apply. A submodule EVE cannot fetch, such as a private one the token cannot read, is named in the run log, for example `Couldn't fetch 2 submodules (external/usersim, external/win-c). The scan runs on the rest of the code`, and the run goes on. A fix that would change a submodule's code is not made: EVE doesn't change submodule code.

Uploads can be up to 2 GB, and up to 8 GB once unpacked. A `.zip` made by a Windows tool that names its folders with backslashes (`proj\docs\`) unpacks with those folders, like any other zip.

**Media files left out.** Before a run starts, EVE leaves media files that no harness build reads out of the run's commit: images, audio, video, PDF and Office files under documentation folders (`docs`, `doc`, `documentation`, `screenshots`, `wiki`, `.github`, `.storybook`, `storybook-static`), and any single media file over 5 MB. Media in test and sample folders (`test`, `tests`, `__tests__`, `fixture`, `fixtures`, `testdata`, `corpus`, `sample`, `samples`, `contrib`, `examples`) always stays in, because it often makes good fuzzing seeds. The skipped files stay on disk; only the commit leaves them out. In an uploaded git checkout, files it already tracks stay in. For a single `.zip`, the **New run** dialog says how many media files will be skipped once they add up to about 100 MB, for example **1,240 media files (1.3 GiB) will be skipped**.

**An archive with several services.** When the archive holds several services side by side with no build file at its root, for example `orders-service/` with its own `pom.xml` and `web/` with its own `package.json`, EVE treats each one as a service. It looks for functions in each service on its own, with that service's language and framework, and builds each service separately. Functions are then taken from the services in turn, so a cap on functions, or the run's time limit, leaves every service some. Code outside every service gets one more search when it has at least 3 source files (tests, docs and examples do not count). A monorepo with a root workspace or parent build (npm, Nx, pnpm, Maven, Gradle) is split the same way: each service is searched for functions on its own with its own language and stack, most app code first, and test, end-to-end, docs and example folders are not searched as services. EVE searches every service unless `FUZZER_MAX_SERVICES` under **Settings → Runs** sets a limit. When the token limit or the scan time limit would run out first, the services not yet searched are skipped and named in the run log: `[Fuzz] Identification stopped (token_cap): 2 service(s) not searched: billing-service, web`. An Nx workspace whose projects sit deep in the tree (for example `libs/<domain>/<layer>/<project>`) is grouped into domain-level services of 40 or more source files each, and there is no cap on how many are searched (unless `FUZZER_MAX_SERVICES` limits it). Searching the services may spend at most 40% of the token limit (`BRIGHT_IDENTIFY_SHARE`, a whole percent); the services not reached are named in the Live log and the rest of the token limit goes to fuzzing. Raising the token limit or the identification share during the run (**Change token limit**) searches those services after all, beside the fuzzing: the Live log says `[Fuzz] Identification resumed (set_limits): 3 pass(es) of 3 service(s) the earlier stop cut: billing, web, admin`, the services show as searching again, and `[Fuzz] Resumed identification found 2 target(s); 2 added to the plan, now 14` names what joined the end of the plan. Business code is searched first, then tooling, and UI libraries (UI kits, storybook) last, and tests, stories and mocks are left out of the sample of code outside every service. An Nx workspace's functions are fuzzed in a planned order: business code first, then tooling, then UI, functions that read raw text or bytes before ones that take structured values, with the services taking turns; inside each kind, services that are cheap to search for what they yield are searched first. Third-party libraries copied into the workspace and folders of minified or built JavaScript are left out. The sample of code outside every service reads a quarter of that code, between 2,000 and 6,000 files, unless `BRIGHT_REMAINDER_FILES` sets the number. Services inside workspace folders are found too (npm, pnpm or yarn workspaces, Nx and Turbo, Maven and Gradle modules, `go.work`, Cargo workspaces, and folders built by a compose file or their own Dockerfile, up to 8 levels deep), and in an Nx workspace each application is a service, with its libraries searched as their own passes. Any other archive with a build file at its root is fuzzed as one project. A single project with 1,000 or more app source files (tests, docs and examples do not count) is searched in folder passes instead, up to 30, side by side like services, biggest folders first: the run log says `[Analyze] 1616 app source files in one project: searched in 23 folder pass(es)`. A smaller project is searched in one pass, as before. In every run, the functions an outside caller can reach (a route, a CLI command, a public API) are fuzzed first, and the other planned functions follow them.

**A large Next.js app.** A Next.js service, or a Next.js project at the archive root, with at least 8 API areas or 30 route handler files (`app/**/route.ts` and `pages/api/**`) is searched in route-group passes. Each pass reads a list of about 10 route handlers, grouped by API area (the folder after `api/`, for example `api/links/...`), and follows what they call. A last pass then searches the rest of the code. So a large app's API areas are all read, not only the ones a single search gets to. Functions are then taken from the passes in turn, so a cap on functions leaves every group some. The token limit and scan time limit are checked before each pass, as they are before each service. A smaller Next.js app, and every other stack, is searched as before.

### Repos

A **repo** is one repository EVE watches. It scans each new push or pull request on its own, keeps that codebase's targets, settings and history across runs, and says what it did with what it found. Open **Repos** in the left rail. A click anywhere on a repo's card opens its page; links and buttons in the card keep their own action.

![The Repos page: one repo scanning, one needing attention, one watching, one that cannot be read and one paused (public BrokenCrystals, NodeGoat, DVWA, juice-shop and WebGoat repositories)](docs/images/repos.png)

Each card reads:

- **The name, a status pill and the repository link.** The pill is **Scanning** (a scan is running now), **Watching** (nothing to do until the next push or pull request), **Paused**, **Action needed** (something needs you, see **Problems** below) or **Not watching** (the repo is saved but watches nothing).
- **Watches** — the branches, as chips, and whether pull requests are watched too.
- **When it finds issues** — **Fixes them and opens a PR**, **Comments with the findings**, or **Keeps them in EVE** for a repo that watches a branch only and comments rather than fixes, since a branch push has no pull request to comment on.
- **Last scan** — when it ran, what it scanned, what it found and what EVE posted, for example *Yesterday · PR #109 · 2 issues · pushed 2 fixes to the PR*, or *22 Dec · main · no issues · paused since 23 Dec*.
- **Now**, while a scan is running: one line per scan with its branch or pull request, the commit, how many targets are done of the total, how long it has been going, and **Open run**. **Follow-up scan waiting** says how many newer pushes arrived while this scan was running; they are scanned together once it ends, so one busy branch never queues a scan per commit.
- **Opened by EVE** — the pull requests EVE opened for this repo, each marked **open**, **merged** or **closed**. EVE checks them again each time it checks the repo, so a merge shows up within about 10 minutes.

**Problems** show in the card in plain words, with the button that clears them:

- **Couldn't comment on PR #N.** The scan found issues but the token in Settings can't write to this repo. Give the token write access to pull requests, then press **Retry**. **Open run** opens the findings, which stay in EVE until then.
- **Can't read this repo.** The host refused the token. **Open Settings** to update it, then press **Check again**.

A paused repo shows **Resume**. **Scan now** starts a scan of the watched branch straight away.

**The ⋯ menu** on a card has **Scan &lt;branch&gt; now**, **Edit watch** (opens the repo's **Settings → Watch**), **Pause watching** or **Resume watching**, **Rename** and **Delete repo**. **Rename** edits the name in the card: **Enter** saves, **Escape** keeps the old name. The name comes from the link when the repo is added.

![A repo's ⋯ menu: Scan master now, Edit watch, Pause watching, Rename and Delete repo (public DVWA repository)](docs/images/repo-row-menu.png)

**Delete repo** asks first. A deleted repo is no longer watched and its saved settings and saved discovery are gone, but its past runs and findings stay in History. A repo with a scan still running can't be deleted: EVE says **Stop the running scan first.**

![The confirm before a repo is deleted: its past runs and findings stay in History (public DVWA repository)](docs/images/repo-delete-confirm.png)

With nothing added yet, the page says **No repos yet. Add a repo and EVE scans each new push or pull request.**

![The Repos page with no repos yet and an Add repo button](docs/images/repos-empty.png)

- **Linking runs.** EVE suggests which earlier runs belong to which repo: by URL for repository runs and by their files for uploads, as *Same repository*, *Looks like payments-api (97% match)* or *Fork of payments-api*. **Review** lists them; tick the runs and press **Link**. Nothing is linked until you confirm, and a run's files do not change until you do. A line at the foot of the page counts the runs that are in no repo and opens them in History.

  ![Review repos: proposed links with their match, each with Not this (sample data)](docs/images/repo-review.png)

- **New run** asks which repo the run belongs to (or a new repo, or none). A run from a repository link joins the repo that already holds that link, and a link no repo has preselects **New repo** with the repository's name, so starting the run creates the repo (pick **No repo** for a one-off run). For a known repo it offers **Reuse saved targets**: services whose files changed since the saved snapshot are searched again, and the rest keep their targets. A function the saved run already finished (fuzzed, or failed for a reason of its own such as a harness that never built) is not fuzzed again: its findings and dropped rows are carried into the new run's report, each marked *From run &lt;id&gt;* with the run that fuzzed it, and its small result files (the harness, manifest and kept crash inputs, not images) are copied into the new run so they stay after the saved run is deleted. Only the functions that run never finished are fuzzed, together with those its stop, scan time limit or token limit cut short and those that failed for a reason outside the function (a model or network error). The repo's settings show as chips.

  <img src="docs/images/new-run-link-new-repo.png" alt="New run from a repository link no repo has: New repo is preselected with the name services (sample data)" width="560">

#### The repo page

A repo's page has four tabs: **Activity**, **Runs**, **Saved discovery** and **Settings**.

**Activity** opens first. At the top it repeats what the repo watches, what it does when it finds issues and its status, with **Pause watching**, **Edit watch** and **Scan &lt;branch&gt; now** beside them. **Now** lists the scans running at this moment, each with **Open run** and **Stop**, and a waiting follow-up scan with **Cancel**. **Scans** below keeps every scan the repo has run: **When**, **What** (the branch or pull request, its commit and the pull request's title), **Result** (the issues found, or *Scanning*, or *Stopped for a newer push*) and **EVE did** (*Pushed 2 fixes to PR #109*, *Opened PR #105 with the fixes*, *Nothing to post*). **Run** on a row opens that scan's run.

![A repo's Activity tab: what it watches, two scans running with a follow-up waiting, and the table of past scans (public BrokenCrystals repository)](docs/images/repo-activity.png)

**Runs** lists the repo's runs, in progress and finished, and opens any of them.

**Saved discovery** shows the target list of each snapshot, per service, and which services a new run will reuse rather than search again. Only a full run saves a list: no focus, no service cap, no skipped search, not a pull-request scan. When the code changed since the list was saved and EVE has both commits, a new run keeps every saved function whose code did not change, and searches again only the changed code: the changed functions and the functions that call into them. The run log says how many it kept, for example `[Fuzz] Saved targets: kept 679 of 772; searching again only the code changed since e984692295b5`. Without both commits (an upload), the services whose files changed are searched again, as before.

![A repo's Saved discovery tab (public BrokenCrystals repository)](docs/images/repo-saved-discovery.png)

**Settings** starts with **Watch**:

- **Scan on** — **Branch pushes**, **Pull requests** or **Both**.
- **Branches** — the branches to watch, as chips, with **Add branch**.
- **When EVE finds issues** — **Fix and open a PR** (on a pull request EVE pushes the fixes to it; on a branch it opens a new pull request with them) or **Comment findings only** (EVE comments on the pull request with what it found and changes no code). A line under them says whether the token in Settings can write to this repo. With a token that can only read, EVE still scans and the findings stay in EVE.
- **Advanced → Ask before each scan** is off by default, so EVE scans each new push by itself. Turn it on and EVE shows a card for each new push and waits; a card nobody answers starts nothing. The line under it says when EVE last checked the repository for changes, which it does every 10 minutes, read only, with the repository token from Settings.
- **Pause watching** stops the scanning without losing the repo or its settings, and **Save** keeps the rest.

**Run options** below holds the repo's own run defaults: token limit, identification share, **Fix findings**, build lanes, which saved registry keys its runs get, extra egress hosts, excluded paths and standing guidance. They apply to that repo's runs only, never to EVE's own settings or `.env`, and the New run dialog can still change any of them for one run. **Fix findings** here applies to the runs you start yourself; watched scans follow **When EVE finds issues** under **Watch**.

![A repo's Settings tab: Watch at the top, then the repo's run options (public BrokenCrystals repository)](docs/images/repo-settings-watch.png)

**What EVE posts.** After a scan of a pull request, EVE either pushes its fix commits to the pull request's own branch (it never force-pushes and pushes nothing else) or comments with what it found. A pull request from a fork gets a comment, because EVE can't push to a fork's branch; if the host refuses the push, EVE comments instead and says why the fixes were not pushed. After a branch push, **Fix and open a PR** opens a new pull request with the fixes, and **Comment findings only** posts nothing: the findings stay in EVE, since a branch push has no pull request to comment on. A scan that finds no issues posts nothing either way. Opening and commenting on pull requests work on GitHub (including GitHub Enterprise) and GitLab; on Azure DevOps and Bitbucket EVE scans and keeps the findings in EVE.

#### Add a repo

**Add repo** on the Repos page opens one dialog.

1. **Paste the repository link** and press **Check**. HTTPS and SSH links both work (`https://github.com/owner/repo` or `git@github.com:owner/repo.git`), on GitHub, GitLab, Azure DevOps and Bitbucket, and on your own git server once it is in **Allowed git hosts** (see [Use your own git server](#use-your-own-git-server)). EVE reads the repository once with the repository token from Settings, read only; a public repository needs no token.

   ![The Add repo dialog, before the link is checked](docs/images/add-repo-link.png)

   When the check passes, EVE says what it can do and which branch is the default: **EVE can read and write digininja/DVWA. Default branch: main.**

   ![Add repo: EVE can read and write the repository, default branch main (public DVWA repository)](docs/images/add-repo-access.png)

   When the token can only read, EVE says so and you can still add the repo: **EVE can read this repo but can't write to it. It will scan and keep findings in EVE. To fix or comment, give the token in Settings write access to code and pull requests.**

   ![Add repo: the token can read the repository but not write to it (public NodeGoat repository)](docs/images/add-repo-read-only.png)

   When the check fails, EVE says why in plain words and what to do: **This link names no repository.**, **The token was refused (401).**, **The token can't read this repository (403).**, **Not found, or the token can't see this repository.** or **A token is needed for this repository.** When a token is set but your server is not in **Allowed git hosts**, it says **The repository token isn't sent to `<server>`.** and **Open Allowed git hosts** takes you there.

   ![Add repo: the repository token isn't sent to this server (example link)](docs/images/add-repo-token-host.png)

   ![Add repo: not found, or the token can't see this repository (example link)](docs/images/add-repo-refused.png)

   A link another repo already has shows **Already in Repos as** that repo, with a link to open it.

   ![Add repo: the link is already in Repos as DVWA (public DVWA repository)](docs/images/add-repo-already.png)

2. **Scan on** — **Pushes to &lt;default branch&gt;**, **Pull requests** (the default) or **Both**.

3. **When EVE finds issues** — **Fix and open a PR** (the default) or **Comment findings only**. Both are explained in the dialog, and either can be changed later under **Settings → Watch**.

4. **Start watching.** The repo joins the list and EVE scans on its own from then on; nothing else to press. The repo's name comes from the link, and **Rename** in its **⋯** menu changes it.

#### Your first watched repo

1. Open **Repos** and press **Add repo**.
2. Paste the repository's link and press **Check**. EVE answers with what it can do: read and write, or read only.
3. Leave **Pull requests** and **Fix and open a PR**, and press **Start watching**.
4. The repo appears in the list as **Watching**. As soon as a pull request opens or moves, the card's status turns to **Scanning** and a **Now** box shows the scan: the pull request, the commit and how many targets are done of the total. Press **Open run** to watch it the way you watch any run.
5. When the scan ends, **Last scan** on the card says what it found and what EVE posted, **Opened by EVE** lists any pull request it opened, and the findings are in the run and in History. The repo's **Activity** tab keeps every scan since.

---

## 7. Follow a run and read the results

### While it runs

With one run in progress, **Runs** opens it big at once. With two or more, each is a tile under **In progress**: its name, what it is doing, findings by severity and its targets done.

![Three runs in progress as tiles under the upload box (sample data)](docs/images/live-tiles.png)

Click a tile to open that run big under the tiles. **All runs**, the first tile, closes it again. The big view is the same page as the run page: the header with **⋯** and **Stop run**, the stats, the steps, and the live view of the function being fuzzed with the **Triage** strip under it while a target's crashes are checked, with the other functions fuzzed at the same time beside it under **Also fuzzing**. Click one of those to put it on the stage.

![A run opened big from its tile: the header, stats, steps with Triage as step 4, and the stage (sample data)](docs/images/big-view.png)

![A single run in progress opens big at once (sample data)](docs/images/big-view-single.png)

A tile's chips (such as `skip?`) and its target count wrap under the severity pills when the tile is narrow, so the count is never cut off.

The header names the run, with its status, its run id and its settings (for example *local run · findings only*), and the run's buttons. Under it, the stats show how many targets are done, the findings so far, how long it has run (**running for**, with when it started under it, such as *since Dec 24, 8:42 PM*), how many model tokens it has used, and how much disk the run takes. The steps go from **Identifying tech stack** to **Report**, with **Triage** as step 4 once a target's crashes are being checked: each step with its count and a progress bar. Which functions are being fuzzed right now is on the stage and under **Also fuzzing**. A run that stopped, was interrupted, failed or found nothing to fuzz says why on the line under the header. Harnesses are built ahead of the run: while EVE fuzzes and triages one target, it builds the next targets' harnesses. When a target is done and the next harness is not ready yet, the card shows the next target at **harness** until it is, then **fuzz**.

**Preparing the project.** Between finding the functions and building the first harness, EVE builds an image of your project once, so every harness can start from it. Step 2 then reads **Preparing the project** with what EVE is doing and for how long: *reading how the project builds*, *building the project image* or *checking the code imports*, for example **Preparing the project · building the project image · 1m 12s**. The stage draws it too, titled **Preparing the project**, as one block for the project image. When it is done, step 2 reads *project image ready* (or *no build step needed*) and the run moves on to step 3. A run stopped during this step reads **Preparing the project · stopped**. When the project could not be prepared, step 2 says why in plain words, such as *Couldn't prepare the project: the project didn't build (a package it needs is missing). EVE will build what each function needs as part of its own harness.* The run goes on: each harness then builds what its function needs.

![Step 2 on Preparing the project: building the project image for 10 minutes, drawn on the stage (sample data)](docs/images/prep-step.png)

**Carried over from an earlier run.** A run started with **Reuse saved targets** counts the functions the saved run already finished on its own. The Targets stat reads, for example, **37 / 1,412 targets done · 3,127 identified · 101 carried from run bfb068 · 1,614 left out**. *Carried* functions are not fuzzed again; point at the count to see which run they came from. When they came from more than one run, it reads **101 carried from 2 runs** and the box gives the count for each. The run id is the last 6 characters of that run's id. Click it to open that run, or it shows in grey once that run has been deleted. *Left out* covers the rest of the functions found but not planned: client-only code, duplicates, language bindings or functions over the target cap.

![The Targets stat of a reused run: 101 carried from run bfb068, with the box that explains it (sample data)](docs/images/run-card-carried.png)

**Where the time went.** The run's duration (**running for**, or **ran for** once it ends) has a dotted underline. Point at it, tap it, or reach it with **Tab**, and a box shows where the time went: model inference, docker builds, fuzzing, and other when it is at least 5% of the run, each with a bar, then the wall time. These can run side by side; when they did, the box adds *Activities overlap, so the parts add up to more than the wall time.* While the run goes, the agent sends new figures about once a minute. **Escape** closes the box. **Ran** in History shows the same box.

![Where the time went: model inference, docker builds and fuzzing of a run in progress, with the wall time (sample data)](docs/images/time-breakdown.png)

A run that reaches the token limit while functions are left **pauses**: the functions being fuzzed then finish, no new one starts, and its page reads, for example, **Paused: the run reached its token limit (200.4M of 200M) · 23 of 89 targets fuzzed · press Resume to set a new limit**. Press **Resume**, set a higher limit, and it goes on with the next function (see [Pause and resume a run](#pause-and-resume-a-run)). When only fixes were left, the run ends and says so, for example **Fixing stopped at the token limit (200M): 3 of 7 findings fixed**. **Change it in Settings > Runs** opens `TOKEN_USAGE_CAP`. A run stopped by the scan time limit reads the same way, for example **Stopped at the scan time limit (480 min): 23 of 40 functions fuzzed**, and the link opens **Scan time limit**.

![A run paused at its token limit: the line under the header says to press Resume to set a new limit (sample data)](docs/images/run-paused-token-limit.png)

When the token limit is well under what a large codebase needs, the run says so early, for example **Large codebase: 206 services. Searching all of them needs about 620M tokens. This run's cap is 200M.** with the cap it suggests and the highest-ranked services that will not be searched. **Change it in Settings > Runs** opens `TOKEN_USAGE_CAP`; the new limit applies from the next run. The advice stays on the run after it ends; **Dismiss** hides it for that run in this browser. With two or more runs in progress, the run's tile shows **budget advice**.

**Change the token limit mid-run.** On a running run whose agent is on the run channel, an Admin can change the token cap from the run card's **⋯** menu (**Change token limit**) or with **Raise limit** on the large-codebase advice. The agent takes the new cap from its next step and identification's share then counts against it; the card shows `<used> of <cap>` and who changed it. **Operate** and **Read** tokens see the cap read only. The run channel, EVE's live link to a run's agent, is on by default; start EVE with `EVE_CHANNEL=0` to turn it off.

![Token cap advice on a run card: 206 services, 620M tokens needed, cap 200M (sample data)](docs/images/run-card-budget-advice.png)

![A finished run card stopped at the scan time limit, with the link to Settings > Runs (sample data)](docs/images/run-card-time-limit.png)

The run page has no log panel of its own. **⋯ → Live log** opens the run's log in a window, with **run** and **build** tabs, text size and **Download .zip**, and **⋯ → Download logs** saves every log of the run as one zip.

![The run's ⋯ menu: Live log, Copy run id, Rename, Download logs and Change token limit (sample data)](docs/images/run-menu.png)

The stage draws the function being fuzzed as it happens: see [The run view](#the-run-view) below. Under it, the **Triage** strip shows the crashes being checked now, and the **Triage** tab below the findings keeps every finished target: see [Triage](#triage) below.

Below the stage, the run's **Functions** list shows each function's language (C++, Python and so on) and file as soon as EVE has picked the targets, before any harness is built. A PHP script that handles a request itself, with no function to call, is listed as a target named after its file, such as `pages/view.php (request handler)`, and gets a PHP harness that feeds it the request.

In a Python project, functions that run a database query, connect to a host or open a file path built from their input are fuzzed first, and among them the ones a route of your app reaches. A function picked with its parameter list, such as `parse_order(raw: str, strict: bool)`, is listed and fuzzed under its plain name, `parse_order`.

![The Functions list of a finished run: the summary bar, its state chips, the search, and the groups by state, With findings closed (sample data)](docs/images/functions-list.png)

- **Functions (N)** lists every function EVE picked: up to 10,000. They are grouped by state, in this order:
  - **Fuzzing now** is always open. **With findings** starts closed, with its count beside its name: click its name to open it. **Has findings** and a search that matches a function in it open it too. It stays as you left it while the run updates, and starts closed again when you reload the page. With findings puts the most severe findings first, then the functions with the most findings.
  - **Up next** shows the next 10 functions in the queue. **+N more queued** shows the rest, and **Show only the next 10** hides them again.
  - **Done, no findings**, **Couldn't build** and **Left out or skipped** start closed. Click a group's name, or press **Enter** or **Space** on it, to open or close it. A group shows 50 functions at first, and **Show 200 more** shows more.

  **Left out or skipped** holds the functions you skipped or left out, and the ones EVE left out (see [Left out functions](#left-out-functions)), each with the same **Add back** or **Fuzz in a new run** as the **Left out functions** tab. **Couldn't build** includes the functions the run's token limit left unbuilt, each with the reason it wasn't built.

  The bar above the list shows how many functions are in each state. Click a part of the bar, or its chip under it, to show only the functions in that state, and click it again to show all of them. **Has findings** shows only the functions with findings. When a run has functions in more than one language, each language has a chip too.

  The search box finds functions by name, namespace (such as `YAML::`) or file, in upper or lower case. Press **/** anywhere on the run page to go to it. **Esc** clears it, and a second **Esc** leaves the box. While you search or filter, every group with a match opens and counts its matches, for example **13 of 692**, and **Clear** shows the whole list again.

  ![The Functions list searched for YAML::, with each group counting its matches (sample data)](docs/images/functions-search.png)

  In each group, the functions are in the order EVE fuzzes them. Functions left out as client-only code are not listed. A small tag before each name gives its language (C++, C, Python, Java, Kotlin, Go, JS/TS, Rust, Zig, PHP, Ruby, C# or Crystal), as the agent reports it or, failing that, from the file's extension. A `.h` file or an unknown extension gets no tag. Each row's source file fills in as soon as the functions are identified, before any harness is built. For an archive of several services, the path starts with the service's folder, shown brighter.

  Every target is its own row, also when several share a name, such as the `POST` handlers of a Next.js app: each `POST` row has its own file, state, faults, budget and coverage line.

  ![The Functions list with three POST handlers, each on its own row with its own file and state (sample data)](docs/images/functions-same-name.png)
- **⋯ → Live log** shows the run's detailed log as it happens, in two tabs: **run** (fuzzing and triage, one target at a time) and **build** (the harness builds). In the log file itself (**⋯ → Download logs**), each line carries its stream right after the timestamp, `[run]` or `[build]`, and the run keeps one log: there is no separate background log any more. A line written inside one of the searches that run side by side, or inside one of the harness builds, carries a worker tag after the stream: `[run] [pass 3 · orders-service] [Inference] Turn 4/75 ...` names the search (pass 3) and its service, and `[build] [lane 2 · parse_header] [Fuzz] ...` names the build lane and the function it builds. Live log shows the worker tag too. A line outside a search or build has no worker tag.


  Lines worth knowing:
  - `[Fuzz] Identified targets (model order): [...]` lists every function EVE picked, with its file, parameters and service.
  - `[Harness] add_targets: 12 accepted, 1 rejected (31 so far)` means a search recorded a batch of functions as it confirmed them: each batch is checked at once, and a function whose file or name is not in the upload, or that another search already added, is rejected. What a search added is kept when it stops early, at the token limit, its share or its turn limit, and `[Harness] Kept 31 added target(s) after the session stopped` says so. Each batch also reaches EVE as a `targets_added` event.
  - `[Fuzz] Target identification: this pass's share of 1,250,000 tokens reached, asking for the final answer` means one search used its slice of the identification share and was asked to finish. Each search gets a fair slice of what the share has left, so the first searches cannot spend the budget of the later ones; a search that finishes under its slice leaves the rest to the others. The functions it already added are kept.
  - `[pass 2 · orders-service] [Fuzz] Service orders-service (Java, Spring (service: orders-service)): 7 target(s), 80,792 tokens` is one line per service of a multi-service archive: the pass tag, the service's folder, then its detected stack (which names the service again), then what its search found and cost. A service with `0 target(s)` is one where EVE found nothing to fuzz, such as a configuration server.
  - `[pass 4 · web] [Fuzz] Service apps/web, route group cron part 1/3 (TypeScript, JavaScript, Next.js, SQL (Prisma), MySQL (service: apps/web)): 65 target(s), 1,115,861 tokens` is one line per route-group pass of a large Next.js service. The group names its API areas, `<area> part N/M` for one area split over several passes, or the first three areas and `and N more` for several small ones (`callback, misc, tags and 1 more`). The last pass reads `route group rest of the code`. A Next.js app at the archive root logs `[Fuzz] Route group cron part 1/3: 52 target(s), 1,955,491 tokens` instead.
  - `[Fuzz] Identification stopped (token_cap): 12 pass(es) not run, 1 service(s) not searched, 1 service(s) not fully searched: apps/web, packages/utils` is the stop line when some services were searched in route-group passes: the passes left, the services never reached, and the services cut between their passes (`scan_time_limit` and `token share reached` work the same way). For a Next.js app at the archive root it reads `[Fuzz] Identification stopped (token_cap): 12 pass(es) not run`.
  - A count of zero is left out of the stop line, and the code outside every service is named apart from the services: `[Fuzz] Identification stopped (token share reached): 180 service(s) and the code outside every service not searched: libs/portals/admin, libs/clients/vehicles, ...`. The report and the *No functions fuzzed* summary count it the same way: *Identification used its 20% share of the 10,000 token cap (2,000 tokens), so 1 service(s) and the code outside every service were not searched: api. Fuzzing keeps the rest of the cap.*
  - `[Analyze] Left out third-party code (own licence and a package with an upstream, no project.json): apps/mobile/src/charts` names a library copied into an Nx workspace, and `[Analyze] Left out minified bundle dir(s) (every script file a bundle, no package.json or project.json): apps/web/public/assets` a folder of built JavaScript. A single built file among your sources reads `[Analyze] Left out 1 minified or generated bundle file(s) (content hash in the name, or lines over 500 characters on average): apps/web/src/legacy.9f8e7d6c5b4a.js`. None of this code is searched or fuzzed, and `[Fuzz] Service apps/web: dropped 2 target(s) inside third-party code or bundles` counts functions the search still picked there.
  - `[Analyze] Left out stub module(s) (manifest describes them as compile-time stubs or stand-ins): shared-stubs` names a module whose own `pom.xml` or `package.json` describes it as compile-time stubs or stand-ins. It is not searched or fuzzed. A folder named `stubs` without that description is searched as usual.
  - `[Fuzz] Left out 3 client-only target(s), code that runs only in the user's browser or app: useCart, CartBadge, loadSavedCart` names JS/TS functions that run only in the user's browser or app. The line names the first 10 and ends in `and N more` for the rest. These functions are not fuzzed. The same filter applies to a list reused through `FUZZER_TARGETS_FROM`. When every function found is client-only, the run ends with nothing to fuzz and its summary reads *No functions fuzzed: all 3 target(s) are client-only code.*
  - `Not fuzzing 2 function(s) that only build inside the OS kernel (they need kernel-only headers): uvm_api_initialize, uvm_va_space_create` names C/C++ functions whose code builds only inside an operating-system kernel, such as a driver's kernel module. The line names the first 10 and ends in `and N more` for the rest. These functions are not fuzzed; the rest of the project is.
  - `[Fuzz] Carried 2 target(s) over from run 20261201-120000-a1b2c3, finished there: parseHeader, readChunk` names the functions a run with **Reuse saved targets** did not fuzz again because the saved run already finished them. Their findings are in this run's report, the evidence of each starting with `From run 20261201-120000-a1b2c3.`, and a dropped row's reason with `From run 20261201-120000-a1b2c3: `. The line names the first 10 and ends in `and N more` for the rest. When the saved run finished every function, nothing is fuzzed and the summary reads *No functions left to fuzz: all 2 target(s) finished in an earlier run and are carried over.*
  - `[Fuzz] Moved 3 CRUD or pass-through target(s) to the end of the plan: saveOrder, findUser, updateCart` names functions that only pass their input on. They are still fuzzed, after every other function.
  - `[Fuzz] Budget advice: estimate 7,931,995,000 tokens = 215 pass(es) x 893,000 + 4,300 target(s) x 1,800,000 (the per-target figure is an estimate from one run); the cap of 200,000,000 covers 3%; suggested cap 7,950,000,000; the identification share (40%) would leave 181 service(s) unsearched` appears once, before the services are searched, when the token limit is under 70% of what the run looks like it needs. It is advice only: the run goes on with the limit you set. The same numbers reach EVE as a `budget_advice` event.
  - The advice uses one cost per search for both the estimate and the count of services left out, and says where that cost comes from. Before the first search it is the size table: `[Fuzz] Budget advice: estimate 5,993,469,984 tokens = 186 pass(es) x 771,344 + 3,250 target(s) x 1,800,000 (per pass from the size table; the per-target figure is an estimate from one run); the cap of 500,000,000 covers 8%; suggested cap 6,000,000,000; the identification share (10%) would leave 121 service(s) unsearched`. After the 3rd search, and every 10th after that, the advice is worked out again from what the searches really cost: `... = 186 pass(es) x 967,162 + 2,910 target(s) x 1,800,000 (per pass measured on 17 pass(es); ...) ... would leave 134 service(s) unsearched`. Each one is a new `budget_advice` event, whose `basis.measured_passes` says how many searches it was measured on (absent for the size table).
  - `[Fuzz] Merged 3 UI copy(ies) of a function already in the plan: libs/ui/rn/format.tsx (same as libs/ui/web/format.tsx), ...` means one function repeated across UI wrappers is fuzzed once.
  - `[Fuzz] 11 function(s) were not fuzzed, highest rank first: parseAmount, applyDiscount, ... and 1 more.` lists the functions the run never reached, in the order it would have fuzzed them.
  - `[Fuzz] apps/web, route group cron part 1/3: identification hit the 50-turn limit; list may be incomplete` names a route-group pass that used all its turns (a route-group pass has 50, the last pass the usual 100). At the archive root it reads `[Fuzz] Route group cron part 1/3: identification hit the 50-turn limit; list may be incomplete`.
  - `[Harness] Kept 42 whole target(s), dropped 1, from a cut-off final answer` means a search's list of functions was cut off at the model's output limit: EVE keeps every function that arrived whole at once, instead of asking for the list again. The dropped one is the function the cut went through. A cut-off list with no whole function is still asked for again.
  - `[Egress] blocked ...` and `[Egress] not enforced ...` lines are network access the run refused or could not restrict; see [Network egress during fuzzing](#network-egress-during-fuzzing).
  - `[Fuzz] orders_proxy: dropped fault #2 (SSRF): configured upstream, not an input-chosen host: the connect went to the unspecified address (0.0.0.0:8080), and no input named that host or port` means an SSRF fault went to the upstream the app is configured with, not to a host or port an input chose, so it is not a finding.
  - `[Fuzz] parse_header: stopping the fuzzer at 321 of 200,000 executions: the harness restarted on 255 of the 256 executions since its first progress line (284 of 321 in all)` means the harness process died on nearly every input, so it tested almost nothing. EVE then rebuilds that harness once per run: `[Fuzz] parse_header: restart storm (...): rebuilding the harness once and fuzzing again`. A restart storm never ends a campaign by itself: `[Fuzz] parse_header: restart storm at 321 of 200,000 executions (the harness restarted on 255 of the 256 executions since its first progress line (284 of 321 in all)): rebuilding the harness once while this campaign keeps running` starts the one rebuild, and the first campaign stops only when `[Fuzz] parse_header: the rebuilt harness is ready, it takes over from this campaign at 4,120 of 200,000 executions` says so. When no rebuild is left, or the rebuild is skipped or fails, the campaign keeps its full budget: `[Fuzz] parse_header: restart storm at 321 of 200,000 executions (...): no rebuild left, the campaign keeps its budget`, `no restart storm rebuild (token cap reached), the campaign keeps its budget` or `restart storm rebuild failed, the campaign keeps its budget: <error>`. So you never stop a storming campaign yourself: EVE stops it for you once the rebuilt harness can take over. A **Skip** still means skip: pressed during the first campaign or while its rebuild builds, it ends the target, the rebuild is never fuzzed, and the log says `[Fuzz] parse_header: skipped by user: dropping its restart storm rebuild` (`the run was stopped` when you stop the whole run). A skip also stops the harness rebuild EVE would make for a harness that broke its contract, logged as `[Fuzz] parse_header: skipped by user: not rebuilding the harness`. Each storm reaches EVE as a `restart_storm` event, and its rebuild's outcome (ready, declined, failed or dropped) as a `restart_storm_rebuild` event.
  - `[fuzzer parse_header] harness restarts by cause: 2 death(s), 0 reply timeout(s), 1 memory kill(s), 0 stdout break(s), 0 failed start(s), 3 recycle(s)` in a campaign's end-of-run summary says why its harness process was restarted, one count per cause.
  - `[Fuzz] parse_header: its probe ran the seed at 9.6 ms/exec, at or above 5 ms/exec; rebuilding the harness once to make each input cheaper` means a harness was too slow per input, so EVE rebuilds it once before fuzzing. The same happens when it gets slower over a longer window: `the seed ran at 6.2 ms/exec over a longer window, at or above 5 ms/exec` or `the seed's cost grew from 1.0 ms/exec to 4.0 ms/exec over a longer window`. This never skips the function: a rebuilt harness that is still slow is fuzzed (`[Fuzz] parse_header: the rebuilt harness is still slow (<reason>); fuzzing it`), and when the rebuild fails the first harness is fuzzed (`[Fuzz] parse_header: the rebuild failed (<error>); fuzzing the first harness`).
  - `[Fuzz] parse_header: harness phase 1 ended without a PASS on the 20 min model-time budget; starting one fresh phase 1 with that failure as feedback` means the first try at a harness for that function did not pass, so EVE tries once more, once per function. The other ends read `on the same failure repeated`, `on the wall-time ceiling`, `on the 200-turn limit` or `on an answer without a PASS`. No second repair follows: if that session also ends without a pass, the function is failed with its reason (see the **Functions** list below).
  - `[Fuzz] shared project build output, last lines:` follows a failed shared project build. The line before it names the start of the build's last error, not its first, and the block holds the last 30 lines of the build output, ending at that error, with URL credentials and registry keys masked. An install error that the build recovered from therefore does not stand in for the step that really failed.
  - `[Fuzz] shared project build passed despite 19 TypeScript type error(s): the JavaScript was emitted` means a plain `tsc` step of the shared project build reported only type errors and still wrote its `.js` output, so EVE used the build instead of failing it.
  - `[Fuzz] One project image for the workspace (one lockfile or Python manifest at the root): every service without one of its own reuses it` means the services of a workspace with one root lockfile or Python manifest share one shared project image. The first service builds it and the later services' targets build on it, so the install runs once per workspace instead of once per service. If that build fails, the next service tries again. A Python package with no manifest of its own (its code in `src/<package>` or `<package>` under a root `pyproject.toml` or similar) is a service too, split by subpackage when it is large, and shares that root's image.
  - `[Fuzz] Wrote 48 identified target(s) to fuzz-targets.json` means the run saved the whole list identification found, in the model's order and before any filter or cap, to `fuzz-targets.json` in the run's report folder. `FUZZER_TARGETS_FROM` starts a later run from this list (see [Runs](#runs)). If the file cannot be written, the run logs `[Fuzz] Could not write fuzz-targets.json: ...` and goes on.
  - `[Analyze] Not given a pass of their own (their code is searched where it sits): docs (docs), build-utils (build or dev tooling), packages/icons (assets), lint/rules (lint plugin)` names the folders of a monorepo that look like services but hold no app code of their own: lint plugins, build, dev and test tooling, API docs, icon sets, and folders with fewer than 3 app files beside large services. They get no search of their own; their code is searched with the service or the code around them.
  - `[Fuzz] Reusing 412 identified target(s) from FUZZER_TARGETS_FROM, skipping identification; 3 entries dropped (malformed, file or function no longer in the checkout, or outside the services searched now)` means the run started from an earlier run's target list and did not search for functions. The line ends in `searching the N service(s) the list did not cover` when the list leaves services unsearched, and in `skipping identification` when it covers them all.
  - `[Fuzz] FUZZER_TARGETS_FROM matched nothing in this checkout; identifying from scratch` means the list `FUZZER_TARGETS_FROM` points to kept no target in this upload, for example one saved by a run on another repository, so EVE searched for functions as if the setting were not there. When some of the list still matches, the run reuses those targets as before.
  - `[Fuzz] Building up to 4 harness(es) ahead of the run, 4 at a time on separate checkout copies` means `FUZZER_BUILD_LANES` is set: up to that many harnesses build at once. `[Fuzz] A build lane waits for room: 6.2 GB available (MemAvailable) (needs 8 GB), 120.0 GB free on / (needs 45 GB)` means a build waits for memory or disk before it starts beside the others; on a Mac the memory figure is an estimate from `vm_stat`.
  - `[Fuzz] <function>: stopping early at 52,000 of 200,000 executions: coverage flat at 41 code edge(s) …` means the function's coverage stopped growing, so EVE ended its run and moved on to the next one. The fuzzer then prints `note: stopped by signal at N of M executions; the counts above are the partial run` (`note: stopped by signal at N executions; the counts above are the partial run` when the run has no execution limit): the run ended on EVE's signal, and its counts cover the executions done until then. It is not an error.
  - `[Inference] Turn 32/200 (17m left in phase, 18m build/probe time not counted): 1 tool call(s) [edit_file] (79686→1125 tokens)` is one turn of the model building a harness. A function's harness phases (20 minutes each), the shared project build (40 minutes) and triage (15 to 45 minutes) count the model's own time: time spent building images, probing a harness or replaying a fault is not counted, so a busy machine does not cut a step short. The second part appears once a minute or more has not been counted; triage turns say `(12m left in triage, 6m replay time not counted)`.
  - `[Fuzz] parse_header: harness phase 1/3 hit its 20 min cap (model time; 38 min wall, 18 min in builds and probes)` means that step used up its model time. The same form is used for `[Fuzz] shared project build: the prepare stage hit its 40 min cap (...)` and for `[Fuzz] parse_header: triage hit its 15 min cap (model time; 21 min wall, 6 min in replays)`. A step still stops at three times its budget of wall time: `[Fuzz] parse_header: harness phase 1/3 hit its 60 min wall-clock ceiling (model time 4 of 20 min; 75 min in builds and probes)`.
  - `[Fuzz] /app/parse_header_harness: symbolized the seed fault's frames` means the harness crashed on its first input and EVE named the crash's frames. A fault inside your code is kept as a finding; a fault inside the harness makes EVE rebuild the harness.

**Why a target was not fuzzed.** A run reports each target's outcome: fuzzed, failed, or a setup error when a harness built but never reached the target. A target that could not be harnessed comes with the one-line reason, the same reason the run log gives, instead of only counting towards "could not be harnessed" in the closing line.

In the **Functions** list, a function that could not be harnessed says why under its name, in one plain sentence that starts with **Could not build a harness**, for example *Could not build a harness: stopped after 30 attempts*, *ran out of time after 20 min*, *the harness crashed on its first input*, *the same build error kept coming back*, *the harness didn't compile*, *every attempt was refused before it compiled*, *the AI model refused the request*, *the AI model stopped answering* or *the token limit was reached*. The stage uses the same sentence. When EVE itself hit an error while building the harness, it reads *Could not build a harness: EVE hit an error; if it happens again, report it with the build log*. **Download logs** in the run's **⋯** menu gets you that build log, which keeps the full details. The list's heading counts the functions fuzzed and failed.

A function whose harness phase 1 ends without a passing harness (on its model-time budget, on the same failure repeated, or on an answer without a pass) is not given up at once: EVE tries phase 1 once more. If the second phase 1 ends without a pass too, the function is failed, the run moves on, and the sentence under its name is the one for the second end (for example *the same build error kept coming back*). The run log gives the full reason, such as `harness phase 1 ended without a PASS twice: first on the 20 min model-time budget, then on the same failure repeated after one repair; last failure: build failed, fatal error: zlib.h: No such file or directory`. When any function needed that repair, the run's summary ends with a sentence that counts them, such as `Harness phase 1 was repaired for 2 target(s); 1 still failed after the repair.`

A function whose fuzzer exits with an error before its first progress line (for example on an option it refuses) is failed, not counted as fuzzed with 0 executions. The run log gives the exit code and the fuzzer's last error line, such as `the fuzzer exited 1 before it started: error: unknown --seed-format '' (known: json, protobuf)`. A reuse restart does not fuzz it again. A fuzzer that exits with code 3 ends the function with *Could not build a harness: the function couldn't be set up for fuzzing*, and *What to try:* under it when the fuzzer suggests something.

A function whose fuzzer stops before its budget, because it ran out of memory or on an unexpected error, is fuzzed once more for the inputs it had left, starting from what it had already found. The Run tab says `parse_header: fuzzing stopped because it ran out of memory at 14,700 of 200,000 inputs. Restarting it from where it was for the remaining 185,300 inputs.`, and the input count goes on from where it was. A crash found again in that second part counts once. If the fuzzer stops a second time, the function is failed with *Fuzzing stopped because it ran out of memory at 14,800 of 200,000 inputs, also after a restart. The findings so far are kept.* When the code under test uses too much memory, its test process is the one ended, so the function's fuzzing goes on.

![The Functions list showing only Couldn't build, with one plain reason under each function (sample data)](docs/images/functions-failure-reasons.png)

- **Stop** ends the run. When a stop has to wait for triage of faults already found, the run card shows **Stopping: finishing triage of N fault(s) (up to M min)**, and EVE waits up to twice that time before it ends the run. The wait survives an EVE restart.

  ![A run card stopping: finishing triage of 1 fault (up to 15 min) (sample data)](docs/images/run-card-stopping.png)
- The **⋯** menu has **Rename**, **Download logs** (every log of the run as one zip, to send to Bright support; its `build.log` holds the harness builds, the run log's `[build]` lines), **Open report**, **Fixes (patch)** when fixes were on, **Restart run**, and, while they apply, **Change token limit** (Admin only, see above), **Skip the rest of discovery** (see [The target search](#the-target-search)) and **Skip fixes** (end the fix stage, keep the fixes already validated). At the bottom of the menu is the run's id, for example `20261217-093648-d36486`, with **Copy**; the run page shows it too, in its header. Give this id when you ask Bright support about a run.

**Restart run.** **⋯ → Restart run** starts a new run from the same source; the old run is kept. When the run saved its target list, **Reuse saved targets** is ticked: the new run takes that list (**This run** and its name, with the target count, the commit and when it was saved) and skips the target search for what the list covers. Untick it to search from scratch. It is not offered, and the dialog says why, when the run has no list, its target search was skipped, or the run was focused or capped. The list is passed to that one run only, never through EVE's own environment or `.env`.

![Restart run with Reuse saved targets ticked: This run's list of 1 target, same source, so the target search is skipped (sample data)](docs/images/restart-reuse.png)

**Restart on the latest code.** For a run of a repo with a repository link, the dialog checks whether the run's branch has new commits. When it has, a **Code** block offers **Run on the latest code** (the default, with the number of new commits, the branch and its newest commit) or **Run again on the same commit**. On the latest code, the saved targets are kept for code that didn't change and only changed functions are searched again. When there are no new commits, or the run is an upload, the dialog is as before. When EVE can't reach the repository, the block says so with **Try again**, and **Run again on the same commit** is picked. The check uses the repository token from Settings and takes at most a few seconds; while it runs, the block says *Checking for new commits…*.

![Restart run with new commits on the branch: Run on the latest code is picked (public BrokenCrystals repository)](docs/images/restart-latest.png)

**Skip target.** The stage's title row has **Skip target** next to **Reset view** and **2D | 3D**, also in full screen. It skips the function on the stage, after a confirm that names it: its row in the Functions list then reads *stopped early by user*, and its findings so far are still triaged. It stops only that function, even when several targets share a name, such as the `POST` handlers of a Next.js app. It shows while the stage draws a function being fuzzed and while it draws a harness being built, but not on a triage or a finished run. Each function under **Also fuzzing** has its own **Skip**.

![The stage's title row: Skip target next to 2D | 3D and full screen (sample data)](docs/images/stage-skip.png)

**Skip a function whose harness is still being built.** A function waiting for its harness can be skipped without waiting for the build to end. Every row of the **Build** list that is building, or built and waiting for its turn, carries a **Skip** of its own: point at the row, or reach it with **Tab**, and it takes the place of the row's state; on a touch screen it is always there. **Skip target** above the stage does the same for the build the stage is drawing. The confirm names the function and reads *It hasn't been fuzzed yet and won't be in this run.* The row then leaves the **Build** list, the next function in the queue starts building in its place, and the function's row in the **Functions** list reads **skipped by you**.

![A row of the Build list, with the Skip of the harness being built (sample data)](docs/images/build-skip.png)

**Leave a queued function out.** While the run is fuzzing, a function still in the queue can be dropped from it: point at its **queued** row in the **Functions** list, or reach it with **Tab**, and press **Leave out**. There is no confirm. The row reads **Leaving out… Undo** for 6 seconds, with a toast that offers **Undo** as well; after that it moves to the **Left out or skipped** group of **Functions** and to the **Left out functions** tab under **Left out by you**. **Add back** in either place returns it to its own place in the queue. A function you left out stays out across **Pause** and **Resume**. A new run of the same code starts with the full list again.

**Skip suggestions.** While a target is fuzzed, EVE offers to skip it when no new code edge or finding came for 10 minutes, or when the last 3 progress reports were all under 200 executions/s. The card counts the function's work in inputs tried: when it last found a new edge and how many it has tried now. The card sits above the stage, with the run's other cards that ask you something. Choose **Skip**, **Dismiss** or **Skip and set**. An answered card leaves. **Dismiss** keeps the target fuzzing and asks no more about it for that reason, also across an EVE restart. **Skip and set** (Admin only) skips the target and turns on the matching **Skip a target when…** setting under **Settings → Runs**, so EVE skips such targets itself from then on: a small form shows the value, taken from the card and rounded (for example 50 minutes, or 40 inputs/s), and you can change it before you confirm. Nothing happens if you don't answer: EVE skips a target by itself only when you turned one of those settings on. A run waiting on one shows a `skip?` chip on its tile. The admin can answer on any run, an **Operate** token on the runs it started; a **Read** token sees the card without buttons. A target whose harness makes no executions for 5 minutes is failed, not skipped, and shows *No executions for 5 min*.

![Skip and set on a card: the setting's value, ready to edit, with Skip and set and Back (sample data)](docs/images/skip-and-set.png)

Every card names its target first, for example **`PEM_read_bio` · Execution rate is very low (150/s, under 200/s). Skip to the next target?** With several targets fuzzing at once, each target with a suggestion gets its own card. A card about a target that is not the one on the stage says **Also fuzzing: `PEM_read_bio`** and has **Show it**, which puts that target on the stage. A target you skip, or one that has finished fuzzing, leaves the stage, the **Also fuzzing** list and the steps' current target at once.

![A skip suggestion about the other target fuzzing: Also fuzzing: PEM_read_bio, with Show it (sample data)](docs/images/skip-also-fuzzing.png)

**Targets that share a name.** Targets with the same name, such as the `POST` handlers of a Next.js app, are kept apart: skipping one leaves the **Skip target** button, the skip suggestions and the restart storm card of the next one in place, and **Dismiss** holds back only the target you dismissed. If the target a card or **Skip target** was about has already ended when you click, the card shows *That target already finished; nothing was skipped* and nothing is skipped.

**Restart storm.** When a target's harness restarts on nearly every execution, the card says so and offers **Skip to next target** or **Keep fuzzing**. Below the question it shows whether the harness is being rebuilt (the campaign keeps fuzzing until the rebuilt one takes over), that no rebuild is left, or that the rebuilt harness took over. Nothing happens if you don't answer, and **Keep fuzzing** is kept for that target and campaign, even across an EVE restart. A storm on the rebuilt harness asks again.

![The restart storm card while the harness is rebuilt: Skip to next target or Keep fuzzing (sample data)](docs/images/restart-storm-card.png)

### Left out functions

EVE fuzzes a function only when outside input (a request, URL, header, message, file or token) reaches risky code in it. The functions it found but did not plan are on the run page's **Left out functions (N)** tab, beside **Run**, and in the **Left out or skipped** group of the **Functions** list. Each function has its language, its file and the reason it was left out:

- **Left out by you**: you took it out of this run's queue yourself, with **Leave out** on its **Functions** row. This group comes first, before the reasons EVE found below it.
- **No risky code**: takes outside input, but reaches no risky operation, such as a command, query, file path or outbound URL.
- **Fixed host**: calls out over the network, but to a host set in the code, not one the input chooses.
- **No outside input**: takes nothing from a request, URL, header, message, file or token.
- **Browser or app only**: runs only in the user's browser or app, so a fault there harms only that user.

The chips filter by reason, and the box filters by function or file name.

![The Left out functions tab of a run in progress: the functions grouped by reason, each with Add back (sample data)](docs/images/left-out-functions.png)

![The same tab after Leave out: Left out by you comes first, with Add back on the function (sample data)](docs/images/left-out-by-you.png)

A function EVE left out because another function reaches it is put back by EVE when that function couldn't be fuzzed. It shows in **Functions** as **auto re-added**, and its row on the tab reads **Auto re-added**.

While the run is fuzzing, **Add back** puts a function into this run, right after the function being fuzzed. A toast offers **Undo** for 6 seconds before the request is sent. The function then shows in **Functions** as **added back**, in the **next** state, and its row on the tab reads **Added back**. A run that recorded no left-out list shows no tabs.

Once the run has finished, each function has **Fuzz in a new run** instead. It starts a new run of the same upload that fuzzes that function alone; the functions the first run planned are not fuzzed again. A toast offers **Undo** for 6 seconds before the run starts. The row then reads **In a new run**, and **Open** goes to that run. The row keeps it after a reload, and a second new run for the same function is refused until that run is deleted. A run whose agent cannot take functions while it runs, or did not save the left-out functions for a new run, shows the list without these buttons.

![A finished run's Left out functions tab: Fuzz in a new run on each function (sample data)](docs/images/left-out-fuzz-in-new-run.png)

### The run view

The stage of the run you opened draws the tree of inputs the search has grown for the function it is fuzzing now, in 2D or 3D.

The starting inputs are the bright point at the centre. Each tendril grows out from it in its own direction: every new input sits one step further out than the input it came from, so a shallow search stays a small tree near the centre. There is no time axis. Where a dot sits says what it came from, not when it arrived.

Reading it:

- A **tendril** is one lineage of inputs, in its own neon colour. Each lineage has a colour, shifting a little as it grows outward, and keeps a dimmer shade of it once it goes quiet.
- **Fine lines** are code: each one is a new code edge an input found (legend: **one line per new code edge**), drawn on the input that found it. Nothing is drawn round the centre for the coverage the starting inputs already had; that count stays in the line under the centre. Where a line points means nothing; how many there are is the count.
- **Short faint stubs** on an input are tries the fuzzer sampled from it in the last two minutes, coloured by the kind of change (legend: **sampled tries, last 2 min**).
- Branches never cross, and a chain of single children is one smooth limb with its dots on it. The tree is scaled to fill the card.
- A limb glows brighter and a little thicker the more code everything above it has found, relative to this run's biggest lineage.
- A **glowing dot** is a fork whose inputs found 3 or more new code edges between them. The biggest forks are labelled with that count (`+48 new edges`) at the outer end of their branch; at most three labels show, and one that would land on another is left off.
- A **bright pink spot** is a crash, on the input that caused it, in 2D, 3D, full screen and the **Also fuzzing** thumbnails. A crash is a candidate until triage has checked it: its spot turns gold while it is checked (legend: **under triage**) and teal once triage keeps it as a finding (legend: **finding**). A crash triage drops leaves the tree. Click a teal spot, or press **Enter** on it, to open its finding; a pink or gold spot opens nothing.
- A **crossover** is drawn as a second, thinner limb from the donor's tip to a point on the child's limb, in a blend of both lineages' colours (legend: **crossover**). Every crossover whose donor is drawn is shown, a quiet one as dim as its own limb, and the hover names both parents. While the target is being fuzzed, small dots drift slowly along each crossover from the donor to the input that received its material; a finished target shows the limbs without them. In 2D and in 3D.
- **Dim** is an input the fuzzer no longer uses, or a lineage that has stopped finding code: it keeps its colour, dimmer. A lineage that has just gone quiet stays drawn, dim and short, for about a minute, then fades out; the rest are only counted under the centre (`seed: 3,005 edges, 278 quiet lineages`). When every lineage has gone quiet, they are all drawn dimmed.
- In **3D** the lineages grow out in every direction round the starting inputs, below them as well as above, and the view is framed to fill the stage.
- Motion says what is happening and nothing more: a new input grows out of its parent, the tree glides when it rearranges, the newest inputs are brighter for a few seconds, the tips of lineages still finding code pulse slowly, and on a target being fuzzed dots drift along the crossovers. A card where nothing changes does no work. With your system's **reduce motion** setting on, nothing moves.
- Point at anything, or give the drawing keyboard focus and use the arrow keys, **Home**, **End** and **Escape**, and a small box beside the input says what it was (nothing on the page moves; **Escape** hides it): the edges it found, the run's coverage when it arrived, its lineage and generation, and the mutations behind it, such as `insert 2 bytes into t0` or `arith w45 +30`, each part on its own line. On a function with several arguments, each change names the argument it touched, such as `window: rewrite number in dims`, and an argument taken whole from another input reads `window taken whole from input 1034 (lineage 1)`. These details show only in that box; the numbers above the stage keep showing the campaign. A crash's box says what was found and where: **Crash (candidate)** and the kind of crash, such as *Heap buffer overflow*, then the first line of its error, the function, file and source line, the input's size and after how many inputs it came, and where triage is with it (*Triage: waiting (starts when fuzzing this target ends)*, *Triage: checking*, or *Kept · High · click to open the finding*). Mutation labels name what was changed and how much, never any of the input's own bytes. The hover names the finding's outcome and each input's parent. A target fuzzed again in the same run (after a harness rebuild) starts a fresh tree, so the second campaign never shows the first one's inputs or findings, and a finding's hover reads its class, or plain *Finding*, never *undefined*. Two targets that share a name (two `POST` handlers) each get their own tree.

A fork the hover calls **implied** is one whose parent input is no longer known, so the drawing shows that the branch divided there without naming which input did it.

Around the drawing:

- The title is the function on the stage. On the right are the **2D | 3D** switch and **Full screen**, and in 3D **Reset view** right beside **2D | 3D**. On a narrow screen the controls wrap under the title, and **Reset view** stays with them. The run's findings are counted in the stats row above, not on the stage.
- **Inputs tried**, **Code edges** and **Depth** are on the left; **Last new edge** and **Last 60 s** on the right.
- A gold **"N slow replies (host busy)"** after the exec/s in the readout at the top right means replies were slow because the host was busy, not that the harness hung. It shows only when there are any.
- **Inputs tried** is how many inputs the fuzzer has run through this function, out of its limit (`512,479 of 5,000,000 inputs tried`). It is not AI token use; the box's tooltip says the same.
- **Last 60 s** draws the exec/s, CPU and memory lines as the container reports them. Each sample sits at the time the fuzzer took it and holds until the next one, so a slow target draws steps, not drops. When no sample has come for more than three of its usual intervals, the line ends in a faint dashed tail and the numbers dim: they are still the last real reading. A slow target still gets a reading every second.
- **Blocked hosts** lists the hosts the current target tried to reach and the network policy refused, as `host:port` with the number of attempts, most first (probe and fuzz together). It shows the top 5 and "+N more hosts" for the rest. It is for information only: nothing in it can be allowed, and every host stays blocked. It is hidden when the target has tried no blocked host and in the discovery view. A host can take up to 30 s to show after its first refusal.
- **Candidates**, under **Last 60 s**, lists the crashes found so far in the function on the stage, by kind and count (`3× Heap buffer overflow`, `2× Undefined behaviour: shift exponent too large`), in the legend's colours: pink for a crash, gold while it is under triage, teal once it is a finding. An input where two results of your code disagree gets its own row, named by what disagreed, and two different disagreements are two rows. Click a teal row to open its finding. Point at a disagreement's row, or give it keyboard focus, to open its card: the input (as **Text** or **Hex**), the two results side by side with the difference highlighted, and a sentence on what the difference means. When several inputs gave the same disagreement, **‹** and **›** (or the **Left** and **Right** arrow keys) step through them. **Escape** or **×** closes the card; on a touch screen, tap the row. A crash triage drops leaves the list, and with no crashes the box is not shown. In full screen it sits in the stage's lower-right corner.

  ![Candidates under Last 60 s: a finding, a crash under triage and a crash (sample data)](docs/images/run-stage.png)

  ![The card of a disagreement row: the input, the first parse and the parse after to_s, with the difference highlighted (sample data)](docs/images/candidates-card.png)
- On a phone-width screen the parts stack: the drawing first, then the numbers, **Last 60 s** and **Trying now**.

<img src="docs/images/stage-narrow.png" alt="The stage on a phone-width screen: the drawing, then the numbers, Last 60 s and Trying now (sample data)" width="360">

![The stage of a run in progress: the tree with a line per new code edge, the numbers on both sides, Trying now and the legend under it (sample data)](docs/images/stage.png)

![Pointing at an input: a box beside it with the edges it found, when it arrived, its lineage and the changes behind it (sample data)](docs/images/stage-hover.png)

![Pointing at an input of a function with several arguments: the box reads window taken whole from input 1034 (sample data)](docs/images/stage-hover-argument.png)

![Pointing at a crash: Crash (candidate): Heap buffer overflow, its error line, where it happened, the input size and Triage: waiting (sample data)](docs/images/crash-hover.png)

**Building harnesses.** While the target on the stage has its harness built, the stage shows that one build as it happens, in 2D and in 3D, and the title names the target. Each file the build writes is a block in a stack, as thick as its lines; an edit reshapes its block. The target's code lights up beside the stack where the build reads and searches it, and a command pulses on the frame, or outside it in gold when it runs on your computer instead of in the build container. Each try of the harness sweeps the stack. A try that fails lights the block it points at, with **error** beside it, until the next edit fixes it. Once the harness is built, the stack folds into one point and the stage hands over to the target's tree when fuzzing starts. A page opened in the middle of a build plays what has happened so far quickly, then follows live. With **reduce motion** on, it shows a still picture of where the build stands. **Reset view** and the 3D controls work as on the tree.

The **Build** list on the right shows the targets whose harness is being built now and the ones already built and waiting for their turn, each once, with its state: building or harness ready. A target whose harness is built again still counts once. Its header counts the run's harnesses, **3 of 8 harnesses built**, and ends in **1 couldn't be built** while some could not be. A target that could not be harnessed is not in the list: it stays in the **Functions** list with the reason under its name, and its **could not harness** label there is a button that puts its build on the stage while the run runs.

Click a target in the **Build** list (or reach it with **Tab** and press **Enter**) to put its build on the stage: what has happened so far plays quickly, then the build follows live. The stage's title names that target, and **Back to live view** beside it returns the stage to the run. Click the same target again to follow the run too. A target shows as a plain row, not a button, when there is no build to show for it, such as on a finished run.

![A target picked in the Build list: its harness build on the stage, with Back to live view beside the title (sample data)](docs/images/build-pick.png)

![The stage while a harness is built: the files written so far as a stack, the target's code beside it, and the Build list of the targets building or waiting on the right (sample data)](docs/images/stage-build.png)

![The same build in 3D, with Reset view next to 2D | 3D (sample data)](docs/images/stage-build-3d.png)

Before the first input arrives the drawing says **Waiting for the fuzzer**, and between runs **No campaign yet**.

#### Triage

When a target has finished fuzzing, EVE checks its crashes, and the run's steps show **Triage** as step 4 with the run's counts so far, for example **1 kept · 1 dropped · checking dtls1_process_heartbeat**. The counts stay on step 4 after triage ends. A run made by an agent before v0.66.24 shows step 4 too, worked out from its findings.

![The steps: Fuzzing targets 3/4 with its bar, Triage as step 4 with 2 kept, 0 dropped and the target it is checking (sample data)](docs/images/triage-step.png)

Under the stage, the **Triage** strip has a card for each distinct bug in the target, named in plain words (*Heap-buffer-overflow READ*, *Memory blow-up*, *Hang*) with how many crashes it groups. Each card gets its verdict as soon as triage has decided that bug, so the cards fill one by one while the others are still being checked. The strip says how many are left and the verdicts so far, such as **Checking 2 bugs · 1 kept, 0 dropped so far**, then **Finishing the final checks** once every bug has one. If those final checks change a verdict, the card shows the final one. Each card shows four checks:

- **Replay**: whether the crash happens again in a fresh run.
- **Same bug?**: whether its crashes are one bug. Crashes count as one bug only when each was reproduced and they stop at the same place in the code; otherwise it says they are *similar crashes, not proven to be one bug*.
- **Reach**: whether input from outside reaches the code that crashed, and from where, such as *From a file given to the compiler*.
- **Impact**: what the bug lets that input do.

The card's chip reads **Checking** while triage works on it, then **Kept** with the severity or **Dropped**, and one plain sentence says why. A kept bug has **Open finding ›**, which opens its row in the findings list. Point at a card to light its crashes on the tree.

![The Triage strip under the stage: two bugs of decode_extended_record being checked, Replay and Same bug? done, Reach and Impact checking (sample data)](docs/images/triage-strip.png)

The strip shows only the targets being checked now. When a target's triage ends, it moves to the **Triage** tab under the findings, after **Left out functions**, which counts the targets triaged so far (**Triage 2**). The tab lists every finished target, the most recently finished first, with the same cards: checks, verdict, reason and **Open finding ›**. It shows once a target has finished triage. On a run from an agent before v0.66.24, each card is one of the target's findings, kept or dropped as the findings list says, with no checks. When triage stops before it has checked every bug, the card says *Triage stopped before it finished: these crashes are listed for a manual check*.

![The Triage tab: two finished targets, one bug kept as Low and one listed under Robustness (sample data)](docs/images/triage-tab.png)

Step 4's counts agree with the findings list: a bug triage kept that the findings list then puts under Robustness counts as dropped, and its card reads *Dropped: Listed under Robustness in this run's findings*. A finding renamed in the Lab still counts under its target.

#### What it is trying

The stage also shows what the fuzzer is trying, on every campaign. It shows a sample of the tries and counts them by kind over the last minute. Showing it does not change the run.

- **Sparks** leave the input each try came from, coloured by kind: **byte edits**, **value flips**, **structure** (repeat, duplicate, move or remove a part), **grafts** (material from another input; the label says which lineage) and **crossover**. While new edges keep arriving they are faint, about two a second, without labels. After 30 seconds without a new edge they show in full: five a second, the newest three labelled on the stage with the mutation, in the same words as the hover (`repeat items ×7`, `flip price to another value`).
- A try that made a loop run a number of times not seen before flashes amber on its input, with its label, and stays as a faint amber dot for a minute (legend: **new loop count**).
- **Trying now**, under the drawing, is always open. It counts the last 60 seconds: the tries, how long since the last new edge, and **sparks: N of M tries/s** (how many of the tries are drawn), with a bar of the mix by kind under it. Mutation names show only as labels on the stage. **Last 60 s** adds the **new loop counts** row.

![Trying now under the stage: the last 60 s of tries, sparks drawn per second, and the mix by kind (sample data)](docs/images/stage-trying.png)


With **reduce motion** on, the ticker shows and no sparks are drawn.

#### The target search

An upload with several services is searched for targets service by service. Several services are searched at once: up to `BRIGHT_IDENTIFY_CONCURRENCY` (default `10`; `1` searches them one after another, set in `~/.bright-workspace/.env` like `BRIGHT_IDENTIFY_SHARE`). Up to 10 services, each gets its own search agent; above that, one agent per 5 services, never more than `BRIGHT_IDENTIFY_CONCURRENCY`, and the agents take services from one queue in rank order. The run starts one agent per search up to `BRIGHT_IDENTIFY_CONCURRENCY`: 12 services at the default run 10 searches at once (before, 3). The route groups of a large Next.js service, and of a Next.js app at the archive root, are searched at once in the same way: the agent sends each route group as its own pass in `services_planned`, with `parent_service` set to its app (`.` for an app at the archive root), and with its own `service_pass_started` and `service_pass_finished` events. The searches share one token ledger, so the token limit and the identification share still stop the lowest-ranked services, and `service_pass_started` and `service_pass_finished` events say how many searches are running (`passes_running`). A search that hits the provider's rate limit halves how many run at once and retries. The stage shows that search until the first target is fuzzed. The repository is the bright point at the centre, and each service is one branch, clockwise from the top in the order it is searched: business code first, then tooling, then UI.

- A **dim stub** is a service still queued.
- A **pulsing cyan** branch is the service being searched now.
- A **lit** branch has been searched. Each leaf is one target the search found. Its label names the directory, then the count: `src/resolve · 29 found`. A branch being searched reads `src/parsers/inline · searching, 37 found`. A long path is shortened from the left (`.../parsers/inline`); the card you get by pointing at the branch has the whole path.
- A **grey dashed** branch was not searched: its name, then the reason. The reasons are `token share reached`, `token limit`, `scan time limit`, `service cap`, `excluded by instructions` for a service the run's **Guidance** left out (*"Skip billing"*), `targets reused from an earlier run` (or `14 targets reused` when the agent sends the count), `no changes in this PR`, `skipped by` and a name (or `skipped`) after [Skip the rest](#the-target-search), and `not searched this run` for a service in the first plan that a later plan dropped. Any other reason reads `not searched`. The code outside every service is named `code outside services`.
- A service covered by a reused target list (`FUZZER_TARGETS_FROM`), or left out of a PR run because it has no changes, is marked not searched with that reason before the search starts, so it does not drop out of the view when a later plan arrives.
- Point at a branch, or give the drawing keyboard focus and use the arrow keys, **Home**, **End**, **Enter** (pins the details) and **Escape**. The card shows the service's name, its files (when known), the targets found, the tokens and model turns its search used, and how long it took. With more than 24 services, names show only this way.
- The top right counts what the run searches and what it found: `services searched 1/5, 4 not searched, found 9`. The second number is the services this run searches, and `not searched` (shown only when there are some) is every service it does not, whatever the reason. Later, `fuzzing` is what the run will fuzz after duplicates and near-identical functions are dropped (`services searched 5/12, found 44, fuzzing 43 so far`). The run line (`Identifying functions: service 2 of 5`), the step and the **Services** panel (`searched`, `being searched`, `queued`, `not searched`) use the same numbers, so they always add up.
- When the agent splits a large app into route groups, the groups replace the app in the view.
- An upload searched as one project, with several apps in folders but no manifest that splits them into services, shows its top-level folders as the branches, and the files at the top of the upload as one more. A branch lights up as the search finds targets in that folder, with one leaf per target and the count. The top right reads `found 14 so far` and `searching the whole upload` while the search runs, and `found 23` when it ends. Point at a folder for **Targets found here** and its count, or **No targets found here yet**.
- **identified** in the **Targets** panel and the **Identifying functions** step (`59 found`) count up while the search runs, as each batch of targets is confirmed, also for a single project; a service being searched shows `searching, 13 found`. The count never goes down, and the search's final list replaces it when the search ends.

- Targets reused from an earlier run (`FUZZER_TARGETS_FROM`) show on their own **reused** row in the **Targets** panel, next to **identified**, while the search runs. Once the search ends, **identified** is the final count, reused targets included.
- The agent lists at most 200 services up front. On a larger repository the count reads `200+` (`Discovery 23/200+`) until a search says how many there are.

![The target search of an upload searched as one project: its top-level folders as branches, lit as targets are found in them, found 15 so far (sample data)](docs/images/discovery-folders.png)

![The target search of 12 services: each branch labelled with its directory and its state, such as src/resolve · 29 found and .../pdf · searching, 59 found (sample data)](docs/images/discovery-dirs.png)

While several services are searched at once, the card's **Identifying functions** step counts them instead of naming one service, for example **7 running, 3 of 10 searched · 2 not searched · 19 found**, and every branch being searched pulses. Services not searched are not among the services to search: the step and the target search's counter give their number apart, and the **Discovery** chip leaves them out of its total. An agent that searches one service at a time reads as before.

![The Identifying functions step while several services are searched at once (sample data)](docs/images/run-card-concurrent-search.png)

**Skip the rest.** While services are still queued, even when the first targets are already being fuzzed and the step shows ✓, the **Identifying functions** step has a **Skip the rest** button, and the **⋯** menu has **Skip the rest of discovery**. Both ask first, for example *Stops searching after the current service; 6 services won't be searched. Fuzzing starts with the 44 targets found so far.* **Skip the rest** confirms; **Cancel** or **Escape** keeps searching. The step then reads **skipping…**, and **skipped by** and your name, in gold, once the agent confirms (just **skipped** when EVE has no name for you). You can skip your own runs; the admin can skip any run. If the agent does not confirm within 2 minutes, the step reads **not confirmed by the agent** and the search goes on.

![The confirm line of Skip the rest on a run card, with services still queued while the first target is fuzzed (sample data)](docs/images/skip-discovery.png)

When the first target starts fuzzing, the drawing fades over to its tree. The **Discovery 5/12** chip next to the title switches back to the search, and again to the tree, for as long as the run goes.

#### 2D and 3D

The **2D | 3D** switch next to the title shows both drawings in 3D.

![The stage in 3D, with Reset view right beside 2D | 3D and the same numbers around it (sample data)](docs/images/stage-3d.png)
 2D stays the default, and EVE remembers your choice in this browser.

- **The tree** grows organically: each input grows from its parent's tip, so lineages spread out in their own directions, and the farther along a limb, the later it was found. A lineage that keeps finding code keeps growing.
- **The target search** puts the services on a sphere around the repository, the first one searched at the top. Business code, tooling and UI read as bands from top to bottom, with a faint ring where each band starts.
- Lines glow as in 2D, a fork that found code, the seed set and a finding have the same halos as in 2D, and a finding that lands rings once. A quiet or pruned lineage stays dim grey.
- **Moving around:** drag to turn it, and double-click or press **Reset view** (next to **2D | 3D**) to go back. To zoom, click into the drawing first and then scroll (until then the wheel scrolls the page), or pinch; **Escape** or a click elsewhere lets go. The wheel and pinch zoom toward the point under the pointer, so the spot you aim at stays put. With the drawing focused, the arrow keys turn it, **+** and **−** zoom, **0** resets, and **Page Up** and **Page Down** step through the points.
- Pointing at a point shows the same details as in 2D. A slow turn runs until you touch it. With reduced motion set in your system, nothing turns or animates.
- 3D needs WebGL. Without it, the switch stays on 2D.

**Full screen**, the button after the 2D | 3D switch, puts the stage on the whole screen, in 2D and in 3D. The 2D | 3D switch and the legend stay; the numbers and **Last 60 s** step aside so the drawing fills the screen. **Escape** or **Exit full screen** brings it back. The button is hidden in a browser without full screen.

![The stage in full screen, in 2D (sample data)](docs/images/stage-full-screen.png)

**Seed structure**, the button after **Full screen**, opens a panel with the seeds the function on the stage started from. Pick a seed and an argument to see its type, its parts as a tree, its size and its bytes in **Hex** or **Text**. Pick another function of the run at the top. **Escape** or **×** closes it.

![The Seed structure panel: a seed's arguments, its tree and its bytes (sample data)](docs/images/seed-structure.png)

The data comes from the fuzzer itself, inside the run's container: it serves its own live view, EVE reads it over this machine's loopback with a token made fresh for that container, and nothing is published to the network. EVE checks the browser's own **Origin** on requests that change something, so a page on another site cannot act as you; a script or a tool that sends no browser origin is not a page and passes with the token alone. With **Remote access** on, your browser reaches it only through EVE, behind EVE's own token.

When that stream is not available, for example with an agent too old to publish it or a view that could not start, the drawing says **Live view unavailable** and shows what the run log already reports: the code edges reached and the inputs tried so far, without the tree. Everything else on the card keeps working.

The drawing moves only when its data changes, and it stands still while nothing does: a new input is simply there on the next draw, with no animation of its own. If your system asks for reduced motion, every value lands in place.

A run that finds no application code to fuzz does not pretend to have run: the card ends as a failed run reading **nothing to fuzz**, with the same reason in the log, and no report is written. That is the case for an archive of only configuration, vendored libraries or build output.

### Pause and resume a run

Once a run is fuzzing, its page has **Pause** next to **Stop run**, and the **⋯** menu on its History row has it too. Pausing stops the functions being fuzzed and keeps everything the run found so far. A paused run uses no CPU or memory, stays with the runs in progress, and survives an EVE update, a restart or a reboot.

![A paused run: who paused it, how far it got, and where the function being fuzzed stopped (sample data)](docs/images/run-paused.png)

Press **Resume** to go on in the same run. For each function the pause stopped, choose:

- **Restart it** (the default): fuzz it again with its full budget, starting from the inputs it had found.
- **Skip it**: go on with the next function. This one shows as skipped.

<img src="docs/images/resume-dialog.png" alt="The Resume dialog: Restart it or Skip it for the stopped function, and the next function (sample data)" width="720">

After a pause at the token limit, the Resume dialog asks for a new limit above what the run has used (Admin only, as **Change token limit**).

A paused function whose prepared image was removed in the meantime (for example when Docker images were cleaned up) is rebuilt from its saved setup when the run resumes, with no extra AI tokens.

**Stop run** on a paused run ends it for good: its findings stay, and it can no longer be resumed. **Delete** removes it with everything it kept. History has a **Paused** filter.

When EVE shuts down cleanly (its service is stopped or restarted, or the computer reboots), it first pauses the runs that are fuzzing, so you can resume them afterwards. After a crash or a power cut, a run that was in progress shows as **Interrupted** and offers **Restart run** instead.

### When it finishes

A finished run moves to **History**, one line per run: status, name, tags, Critical / High / Medium / Low findings, targets done, how long it ran and when it started.

![The History page with two finished runs ticked: the header reads 2 selected, Tags, Delete 2; running runs cannot be ticked (sample data)](docs/images/history.png)

When a run fails, EVE shows why in the run header, on the run card and in History, in place of "the agent exited with 1". The red line is the reason; the line under it, when there is one, says what to do next. Hover the reason for the full text, the error code, the phase and the exit code. A reason longer than 180 characters is cut on the page; the tooltip keeps all of it.

Token values never appear: the agent redacts them, and EVE removes common token formats a second time.

A stopped run and a run with nothing to fuzz are not failures, so they show no failure reason. "Nothing to fuzz" runs have a grey badge, their own **Nothing to fuzz** filter in History and a neutral step in the progress bar.

- **Find a run**: type in the search box (press `/` to jump there) to match names, and narrow with the chips: status, **With findings** or **C+H only**, **Today**, **7 d** or **30 d**, and **Tag**. Sort by newest, most findings, longest or most disk. The filters stay in the page's address, so a link or a reload keeps them.
- **By day** or **By tag**: by tag, each tag is a group you can fold, with its run count and summed findings; a run with two tags is in both, and runs with none are under **Untagged**.
- **Hover a run** (or focus it with the keyboard) for its tokens, disk use, mode, effort and why it stopped. Its **⋯** menu has **Live log**, **Open report**, **Edit tags**, **Rename**, **Download logs** and **Delete**, and a trash button beside it, shown on hover or keyboard focus, deletes the run after asking first. On a phone, use **⋯ → Delete**.
- **Select runs**: every row has a box, and the box in the header selects every run on the page that you can delete. An Operate token ticks only the runs it started; other runs' boxes are greyed with the reason. With one or more ticked, the header reads **3 selected · Tags · Delete 3** and stays on screen while you scroll. A running run can't be selected or deleted: its Delete reads *Stop the run first*. A selection is for the page you see: changing the page or a filter clears it. Every delete asks first.
- **Tag runs**: from a run's **⋯ → Edit tags**, or tick runs and use **Tags** in the header. When several runs share a name prefix (`Demo Bounty - orb-core`, `Demo Bounty - orb-node`), History offers **Tag 12 runs as Demo Bounty**; nothing is tagged until you click it. Tags are kept in each run's own folder, so deleting a run deletes its tags.

![Runs grouped by tag, with Untagged last (sample data)](docs/images/history-tags.png)

Click a run to open it with its findings:

![A finished run's findings on its run page, each with a plain name, its severity in its colour and a box to select it (sample data)](docs/images/results.png)

Each finding shows its severity in its own colour (**Critical**, **High**, **Medium**, **Low**), a name that says what it is and where (`Path traversal in FileService.getFile`, `Forged token accepted in AuthService.validateToken`, `Input changes the SQL query in TestimonialsService.count`), and the source file. The name is the same everywhere EVE shows the finding: the run's list, the Dashboard's headline findings, History, the report, the Lab and the dialogs. **Findings by type** on the Dashboard uses plain names as well, such as *SSRF*, *Path traversal*, *OS command injection* and *Hang (denial of service)*.

EVE also shows whether a bug is in your code or in a library your code calls. A finding in a dependency carries a violet **3rd party · *package* *version*** pill before its name, for example **3rd party · libxml2 2.9.14**, in the run's list, on the finding, in the report and in the Dashboard's headline findings. A bug in the language's own runtime or standard library is shown as your code, because the change belongs there. An error a library raises on bad input is not a finding, unless it takes your service down.

An input that makes your app hang or use far too much memory or CPU is a denial of service: EVE sent that input and the app froze or swelled. Its name says so, with the input's size: `App hangs on an 11-byte input in parse_line_number`. A CPU finding leads with how many times the CPU of the run's starting input it used, and whether a bigger value in the input makes that grow without limit: `x464 CPU on a 28-byte input in dataIn_handler (unbounded)`. **(bounded)** means the cost stops growing, and its **Fault** says where it peaks. **(not reproduced)** means the input did not cost as much again when replayed on its own. A memory finding leads with the most the input can make your app allocate when one value in it is made bigger: `A 48-byte input can ask for up to 8 GiB in vm_sph_neighbor_fill`. When making that value bigger kept raising the request with no ceiling in sight, the name says `A 64-byte input makes memory grow without bound in dataIn_handler`. When the request was still growing as it reached the memory limit EVE sets for the test, the name gives that limit: `A 22-byte input makes memory grow past our 256 MiB limit in Printer.decimal`. **at least** in place of **up to** means EVE stopped measuring before the request stopped growing. When no value in the input raises the request, the name gives what it asks for, as `A 48-byte input asks for 300 MiB in handleDataPacket`. The memory chart on the finding shows the memory in use, what the input asked for, and a dashed line up to that worst case, or an arrow off the top when there is no ceiling. When the memory grew far more than any one request it made, the name gives the growth instead, as `A 5,792-byte input grows memory by 260 MiB in decode`; that is also the name when EVE has no request to go on, as `A 3,576-byte input grows memory by 159 MiB in decode`. Its **Outcome** reads **Hang (denial of service)**, **Memory blow-up (denial of service)** or **CPU blow-up (denial of service)**, and **Process impact** says what that does to your service, such as *The worker stays busy and doesn't serve other requests while it runs.* Security findings come first. The **findings** number in the run's stats row has the same counts by severity under it, as **C**, **H**, **M** and **L**.

![The run's stats row: 4 findings, with C 1, H 1, M 1 and L 1 under the number (sample data)](docs/images/run-stats-severity.png)

A crash that came with a sanitizer report (AddressSanitizer, UndefinedBehaviorSanitizer, MemorySanitizer) is named by what the report says the bug is: its class, whether it was a read or a write, and the function in the target's code where it happened, plus the fuzzed function when that differs, for example `Heap-buffer-overflow READ in ImplApplyFilter (via PNGReader::Read)`. Undefined behaviour is named by its kind in plain words, for example `Undefined behaviour: shift exponent too large in parse_header` or `Undefined behaviour: null passed as non-null argument in read_frame`; a kind EVE does not know reads `Undefined behaviour`. Two kinds, or one kind at two places in the code, are two findings. A crash with no sanitizer report is named by what EVE knows of it: how it ended, for example `Crash: segmentation fault in r2RecvMd`, `Crash: abort in r2RecvMd` or `Crash: assertion failed (TransactionRx.cpp:412) in r2RecvMd`, with the function in the target's code where it happened when EVE can tell. A crash EVE knows nothing more of keeps the `Crash in ...` name. When the fuzzing box itself runs out of memory and the system stops the test program, that is not a crash of your code and is not reported as one.

Such a finding also shows, beside its name, the file and line of that first frame in the target's code (`src/sprite.c:212`) rather than the fuzzed function's file. Opened, its **4 Fault** panel gives the sanitizer's one-line summary with that frame under it, the **found by** chip reads **sanitizer: ASan** (or UBSan, MSan), and the details gain a **Bug class** row, such as `global-buffer-overflow READ (ASan)` or `Undefined behaviour: signed integer overflow (UBSan)`.

![A finding named by its sanitizer report: bug class and access in the name, the bug's file and line beside it, the sanitizer line in Fault (sample data)](docs/images/finding-sanitizer.png)

- **Robustness**: real bugs EVE found that are not security issues, for example no trust boundary is crossed, the code is not reachable from untrusted input, or its caller recovers. The finding says why. A finding that is reachable only through an admin or privileged permission for that exact configuration is listed here too, with the reason "requires <permission> (<what it grants>)". Plain sign-in findings, ordinary view permissions and role escalation stay security findings. An outbound request fault in code that runs only in the browser is listed here too, with the note *not SSRF: the target runs in the browser*, because a browser request leaves the user's machine, not the server. **Move to Robustness…** puts a finding there by hand.
- False positives and harness defects (faults in the test harness EVE built, not in your code) are not shown in any list, count or report. They stay in the run's files and logs (**⋯ → Download logs**), so Bright support can still look at them.

The report (**⋯ → Open report**) has filters for **All**, **Open**, **Fixed** and **Robustness**, and **3rd party** with its count when the run has findings in a dependency. A finding with a status EVE doesn't know yet (from a newer the agent) is counted and filtered as open, here and on the Dashboard, so none go missing. It can be copied, downloaded as Markdown, or printed (see **Print or save as PDF** below). A run stopped from the workspace shows the step it was on as stopped (⏹, `stopped` in `report.json`), with the line *Stopped (SIGTERM) before this step finished*, instead of leaving it as still working. A finished report has a **Time** line that says where the run's time went, for example `**Time:** 1h 5m wall: 30m model inference, 10m docker builds, 20m fuzzing, 5m other.` (`timeBreakdown` in `report.json`). These activities can run side by side; when they did, the line adds *Activities overlap, so the parts add up to more than the wall time.* While the run goes, the same figures reach EVE as `time_breakdown` events.

**Print or save as PDF.** **Print** in the report opens a version made for paper: your browser's print dialog prints it or saves it as a PDF, on A4 or Letter. Page 1 is a cover: the run's name, its target and commit, when it ran, and how many findings it has of each severity. Every later page has the run's name at the top and *Page N of M* at the bottom. Next comes the findings table, whose header repeats on every page. Robustness bugs are left out of the print unless you tick **Add robustness bugs** next to **Print**; then the cover counts them too, and a short table lists them with why each is not a security issue. Last, each security finding gets its own section: its severity and status, the 3rd-party pill when it applies, **What happens**, where the bug is, the entry point and who can reach it, what the attacker controls, the outcome, and the few lines of the crash report that show it. A finding that fits on one page is never split across two, and a longer one never splits mid-row or mid-block. Severities print in their colours even with the dialog's *Background graphics* off, and each colour also has its label, so a black-and-white print reads the same. The replay recipe, payload bytes and full harness output are left out of the print. On screen, the report keeps them under **Technical details** at the end of each finding, folded until you open it.

![The first two pages of a printed report: the cover with findings by severity, then the findings table (sample data)](docs/images/report-print.png)

### Read a finding

Click a finding to open it. At the top, **Open in Lab**, **Move to Robustness…** and **Delete**. Then the **Summary**: a short story of what the input did inside your code, then the attack in six panels. A finding in a dependency starts its Summary with one line that names the library and the place in your code that calls it, for example *In dependency libxml2 2.9.14, reached from xml_import (src/import.c:88)*.

![A finding's Summary: the 3rd party pill in the header and the line naming the dependency it is in, above the six panels (sample data)](docs/images/finding.png)

**The story.** When the finding opens, the story plays once, for a few seconds, from the entry to the fault, and ends on a still picture. It draws what EVE measured, for the kind of bug it is:

| Finding | What the story shows |
| --- | --- |
| Memory fault (buffer overflow, use after free, null pointer) | The memory block, its size, and the bytes the input read or wrote past it, such as *Read 16,384 bytes just past the end of a 34-byte heap block* |
| SQL injection | The input as it should stay (one string value) and as it was read: the byte that closed the value and the SQL it added |
| Value outside an allowed range | A number line with the allowed range and where the input's value landed, such as *quantity = -5 is outside the allowed range 1 to 100* |
| Hang | The time limit and how long one input kept the app busy past it, such as *An 11-byte input kept the worker busy past the 5,000 ms limit* |
| Memory blow-up | The most one input can make your app allocate, then what it asked for as found, such as *A 48-byte input can ask for up to 8 GiB in one allocation: scaling one value in it raises its 1 GiB request that far, growing linearly with that value.* |
| CPU blow-up | How much CPU time one input used |
| Forged token | The path a forged token should take (denied) next to the one it took (accepted) |
| Outbound call | The function and the host, file or program it reached outside the app, such as a connection to `169.254.169.254:80` |

Beside the drawing, the path from the entry to the fault lights up step by step. **Pause** stops the story while it plays and **Play** goes on, and **Replay** starts it over. Click one of the six panels to focus its step in the story and dim the rest. With your system's **reduce motion** setting on, the story shows its still picture at once. A finding with nothing to draw, such as a plain crash, shows a simple track over the six panels instead.

<details>
<summary>More stories (sample data)</summary>

![A heap buffer overflow: the 34-byte block and the read past its end (sample data)](docs/images/story-memory.png)

![A value outside its allowed range on a number line: quantity -5, allowed 1 to 100 (sample data)](docs/images/story-range.png)

![A forged token: expected denied, this input allowed (sample data)](docs/images/story-token.png)

![An outbound call: loadUrl connecting to 169.254.169.254:80, outside the app (sample data)](docs/images/story-outbound.png)

![A hang: a 69-byte input kept the worker busy for 5,012 ms, past the 5,000 ms limit (sample data)](docs/images/story-timeout.png)

![A memory blow-up: a 164-byte input grew memory by 2.1 GiB over 60 MiB before it (sample data)](docs/images/story-blowup.png)

![A crash with nothing to draw: the simple track over the six panels (sample data)](docs/images/story-track.png)

</details>

A finding carried over from an earlier run is marked **↩ run bfb068** next to its name, in the run card's list and in the report. When you open it, a box at the top names the run that found it and when that run started. This run has no harness image for that finding, so **Open in Lab (run bfb068)** opens the Lab in that run (its starter or an Admin). Once that run is deleted, there is no Lab for the finding.

![A carried finding: found in run bfb068, with Open in Lab (run bfb068) (sample data)](docs/images/finding-carried.png)

| Panel | What it says |
| --- | --- |
| **1 Entry** | The entry point, such as an HTTP route. |
| **2 Input** | The exact input the fuzzer sent. When the function takes several arguments, the call the target received instead, one argument per line. |
| **3 Target** | The function that received it, and the file and line. |
| **4 Fault** | The fault: a sanitizer error with the frame where it happened, the expected and actual values, or for a hang the input and the limit it kept the app busy past. |
| **5 Impact** | What an attacker gains, in one sentence. |
| **6 Proof** | The replay command, and the execution where the fuzzer found it. |

A panel with no data says **none**; EVE never guesses. Under the panels, chips name the target function, what found it (**found by**), the severity, and how it was **confirmed**. **found by** names the kind of check, such as **crash**, **sanitizer: ASan**, **output check**, **access check**, **token check**, **rule check**, **comparing two results** or **measuring resource use**, and the finding's name says what that check found: `Unsafe output in sanitize`, `SQL injection in find_user`, `Forged token accepted in verify`, `Access to another user's data in get_order`. Only a real crash is named `Crash: ...`.

| Confirmed | Meaning |
| --- | --- |
| **replay** (or **poc**, **manual**) | Confirmed that way. |
| **AddressSanitizer replay** | A plain replay did not crash again, but a replay on the AddressSanitizer build did. The finding keeps its rating. |
| **in isolation** | The harness reproduced the fault in a fresh process. |
| **replay recipe** | There is a replay command, but no recorded confirmation. |
| **not reproduced** | A replay did not trigger it again. The chip reads **replay not reproduced** and the Proof panel says so in coral: treat the finding as unproven. A crash that no replay reproduced and that came with no sanitizer report is rated Medium at most. |
| **not recorded** | Nothing was recorded about a replay. |

Hover over a panel title to see where its facts come from: **fuzzer** (measured), **the agent** (triage) or **EVE** (derived from the other two).

On a narrow screen (below 480 px) **Entry**, **Impact** and **Proof** fold to one line; tap the arrow to open them.

<img src="docs/images/finding-narrow.png" alt="The same Summary on a phone-width screen: the story stacked above the panels, with three panels folded (sample data)" width="360">

**A function with several arguments.** When the target function takes more than one argument, the **Input** panel shows the call the target received, one argument per line, under a line such as *3 arguments, 2 changed from the seed*. The values that are no longer the ones the run started from are highlighted, so you can see at a glance which arguments had to change to reach the fault. A finding with one argument reads exactly as before: its size and the first bytes of the input.

![The Input panel of a finding with three arguments: 3 arguments, 2 changed from the seed, above the call the target received with the changed values highlighted (sample data)](docs/images/finding-arguments.png)

**A fix that could not be saved.** With **Fix findings** on, when EVE checked a fix but could not commit it to the repository, the finding stays open and shows one **Note** under the Summary that says so in plain words, such as *EVE could not save the fix to the repository, so this finding stays open. Check that EVE can write to the repository.* A later round that tries again replaces the note, so there is never more than one.

![An open finding with the note that EVE could not save its fix to the repository (sample data)](docs/images/finding-fix-note.png)

Below the Summary come any edits and attachments from the Lab, the details (Impact, Process impact, Outcome, Target, Found after, Resource usage), and the **Attack path**:

![The attack path: from the function's entry through each discovery to the fault, with the fault step ringed](docs/images/attack-path.png)

The attack path is how the fuzzer reached the input that broke the code. It starts at the function's entry with its seed. Each rise is a discovery that reached new code, labelled with the mutation that did it. A flat stretch marked **stuck** is the search trying without getting further. A thin curve ending in ✕ is a dead end. The last point is the fault. Click a Summary panel to light up its steps on the path, or click a step to light up its panel. **Show steps** lists every step as text. When the function takes several arguments, each step names the argument it changed, on the path and in **Show steps**, such as `rows: rewrite number` or `scale: taken whole from another input`.

![The attack path of a finding with three arguments: each step names the argument it changed, from rows: rewrite number to the crash (sample data)](docs/images/attack-path-arguments.png)

After the attack path come the **Assessment**, **Reachable from**, **Attacker controls**, **Exploitability**, **Reproduce** (the exact input as a copy-paste command), the payload bytes and the harness output.

These sections say what EVE showed, not what it didn't: a section with nothing shown is left out. What someone needs before they can send the input, such as being signed in, a role or a setting, is in **Reachable from** next to the route, or in **Attacker controls**. The report's Markdown, Copy, Download and Print use the same words as the page.

**Input, argument by argument.** Where a one-argument finding has its payload bytes, a finding on a function with several arguments has an **Input** section with one row per argument: its number and name, the value the target received, whether it changed from the seed or stayed the same, its size in bytes, and, when it changed, the seed value it grew from.

![The Input section of a finding with three arguments: a row per argument with its value, whether it changed, its size and its seed (sample data)](docs/images/finding-arguments-input.png)

**Reproducer file.** A finding that came with input bytes names the file that reproduces it, as a path inside the run's own report directory. The file holds exactly the bytes the fuzzer fed the target, so it can be replayed without decoding anything out of the report. A finding whose payload cannot be named that way, because the run kept no report directory, shows no path; it never shows a path on the host outside the report.

For some targets, the input in **Payload (base64)** and **Reproduce** decodes to one small multipart frame (its lines end in CRLF):

```
--BrightSelector
Content-Disposition: form-data; name="payload"
content_type: application/json

{"a":1}
--BrightSelector--
```

The real payload is the part between the blank line and the closing `--BrightSelector--` line. Each `name: value` line above it (here `content_type`) is a value the target received with the payload. **Reproduce** replays the whole frame as it is, so when you replay a finding yourself, use the decoded bytes as they are rather than retyping the frame.

### Labels

The fault at the end of the attack path is labelled with what caught the bug:

![The fault labels: CRASH, MISMATCH, ESCAPE, HANG, MEMORY, CPU and INVARIANT](docs/images/labels.png)

| Label | Meaning |
| --- | --- |
| **CRASH** | The program faulted: a sanitizer report (such as a heap buffer overflow or use-after-free), a signal, a panic or an uncaught exception. |
| **MISMATCH** | The code gave a different result than it should for the same input. **Fault** shows the expected value next to the actual one. When two results of your code disagree on one input, the finding's name says which two disagreed and on what. |
| **ESCAPE** | The input made the code act outside its boundary, such as opening a file outside the allowed folder. Path traversal, SSRF, XXE and command-injection findings get this label too. |
| **HANG** | The input kept the code busy past the time limit: a denial of service. **Fault** shows the input and the limit. |
| **MEMORY** | The input made the code use far too much memory. **Fault** shows how much it grew. |
| **CPU** | The input made the code use far too much CPU time. **Fault** shows the usage. Two kinds get their own title: **App slows down as input grows**, when the time grows much faster than the input (for example about 4x each time the input doubles), and **One part of the input makes the app much slower**, when most of the time comes from one part of the input. For both, **Fault** says what grew in plain words, and the caption under the chart gives the time at each input size measured. |
| **INVARIANT** | A rule the code must always keep was broken, such as a token without a valid signature being accepted. |

A finding that fits none of these shows its raw outcome in capitals, or **FAULT** when no outcome was recorded.

A finding that no replay reproduced shows **replay not reproduced** and a coral line in **Proof**. A crash that no replay reproduced and that came with no sanitizer report is rated Medium at most.

### Deserialization and expression-injection findings

EVE reports unsafe deserialization and expression injection: code where the input can choose which class or module gets loaded, such as a deserializer that accepts any type or an expression language that can look up any class. The finding is named after the kind of issue and the function EVE fuzzed, such as `unsafe-deserialization in Yaml.load`, carries the **CRASH** label, and **Harness output** names the library call your code made, such as `org.yaml.snakeyaml.Yaml.load`.

It covers:

- **Java** (JDK 10 or later): `ObjectInputStream`, XStream, SnakeYAML, Jackson with polymorphic typing, and Spring expressions (SpEL).
- **Python**: `pickle`, PyYAML and jsonpickle.

A third name, `unsafe-reflection`, is reserved and not reported yet.

Code that is set up safely, such as an allow-list filter, SnakeYAML's safe constructor, `yaml.safe_load` or SpEL's `SimpleEvaluationContext`, is not reported.

Severity works differently for these findings:

| Severity | When |
| --- | --- |
| **Critical** | Only when triage rated the finding High or above and EVE confirmed it again in a fresh container. |
| **High** | The most these findings get otherwise. |
| **Medium** at most, marked for human review | EVE could not confirm the finding. Check it yourself before you act on it. |

The finding shows that the input picks which type gets created, which is what deserialization and expression-injection attacks need. Its impact shows as `logic-bypass`, not code execution, unless the evidence shows execution. A replay in the Lab or your own shell may print less in **Harness output**, and that is normal.

When you replay a Java finding yourself, run the **Reproduce** command exactly as shown, including the line at its start: without it, the finding does not reproduce. The Lab replays it the same way. The JVM may print an extra line before the output; that is expected.

Known limits:

- For Java, the harness image needs a full JDK 10 or later (a JRE alone is not enough) to show these findings. The rest of the run is not affected.
- On Python older than 3.8, `pickle` is not covered.
- Classes resolved through any class loader other than the application class path are not covered: Spring Boot's executable-jar loader, a servlet container's loader (Tomcat, Jetty and similar), or a plugin or custom class loader the code hands to the deserializer.
- .NET, PHP, and Java libraries such as Kryo, Hessian, `XMLDecoder`, OGNL, Jakarta EL, MVEL, JEXL and FreeMarker are not covered yet.

### The Lab

**Open in Lab** rebuilds the finding's harness in a throwaway Docker container and opens a shell on the **Lab** tab, with the input at `/payload` and `/repro.sh` to replay it. Beside the shell, the **Lab AI** works the finding with you in the same shell. You can set how hard it thinks: Low, Medium, High or Off, as in the New run dialog. It can attach files to the finding, such as a proof of concept or inputs, and it can propose edits to the finding (severity, name, impact, attacker controls, exploitability, assessment). You approve or reject each edit, and **Revert** undoes one later. Labs survive an EVE restart or update. The **i** next to **Shell** lists the two files; both are removed when you stop the lab. **Connected**, at the right of the Shell header, jumps to the end of the output and puts the cursor in the shell; it reads **Disconnected** when the shell has closed.

![A Lab: the shell with its files open under the i and Connected at the right of its header, the Lab AI on the right (sample data)](docs/images/lab.png)

**Move to Robustness…** lists a finding under Robustness with your reason (the Lab AI is told, and you can revert it from the finding), and **Delete** removes it. Both are recorded on the finding.

---

## 8. Validate SAST results (optional)

Static analysis tools report many results that never happen at runtime. EVE can check them for you: attach the tool's SARIF file when you start a run, and EVE fuzzes the functions the SARIF points at and gives each result a verdict.

1. Export SARIF from your tool (CodeQL, Semgrep, Snyk Code, Checkmarx and most others can).
2. In the **New run** dialog, press **Choose a SARIF file…** and pick it. The dialog shows how many results it read.
3. Start the run as usual. When it finishes, the report opens with a **SAST validation** table:

![SAST validation: each SARIF result with its verdict, location and the reason](docs/images/sast-validation.png)

| Verdict | Meaning |
| --- | --- |
| **Verified** | EVE reproduced a real issue in that function. **Show finding** opens the proof. |
| **Reproduced** | EVE triggered the behavior, but triage judged it not exploitable. |
| **Not verified** | EVE fuzzed that function and found nothing. |
| **Not tested** | No harness reached that function, or the issue type cannot be observed at runtime. The **Why** column says which. |

**Download annotated SARIF** gives you the same SARIF back with each result's verdict added under `properties.eve`, ready to import into your existing tools.

---

## 9. Updates, remote access and housekeeping

### Updates

When installed with `--install` or `--install-daemon`, EVE checks for a new release shortly after it starts and then every 10 minutes. It updates itself in place and reconnects to the runs in progress. If a Lab AI is in the middle of a turn, EVE waits for it first. The agent (the agent that picks targets, builds harnesses and triages what the fuzzer finds) and the fuzzer are checked on their own schedule, not by that timer: when a run starts (unless EVE checked in the last 10 minutes), when EVE starts or updates itself, and when you click **Check for updates** (under **?** at the top right). They are verified against their checksums before use. So a new run uses the newest the agent and fuzzer EVE has seen in the last 10 minutes. Runs already in progress keep the build they started with.

A browser tab that was open during an update shows a notice. You never need a hard refresh: a normal reload always loads the new version.

![The update notice above the page: EVE was updated, with Reload and Dismiss (sample data)](docs/images/update-notice.png)

- **Reload** loads the new version. If that would lose something, it asks first: text you typed and have not sent or saved, an upload still in progress, or an open Lab terminal (its shell starts again, and a command running in it stops). **Cancel** keeps everything as it is.
- **Dismiss** hides the notice until the next update.
- A tab the browser shows again from its history (Back, or tabs restored after a restart) loads the new version by itself, unless that would lose text you typed; then it shows the notice instead.

![Reload with typed text in Settings asks first: "Reload now? Text you typed and have not sent or saved is lost."](docs/images/update-reload-confirm.png)

**Versions**, at the foot of the left-hand bar, shows the builds in use. **Check for updates**, under **?** at the top right, checks right away and says if the check failed (the reason is in **Settings → Status → EVE log**). To stop automatic updates, turn off **Install EVE updates automatically** under **Settings → Updates**, or start EVE with `WORKSPACE_NO_SELF_UPDATE=1`.

### Restart EVE

EVE reads `~/.bright-workspace/.env` only when it starts. To load a change you made to that file by hand, or to restart for any other reason, open **Settings → Status** and press **Restart EVE…** at the bottom. Only the admin can do this.

The confirm dialog says what happens to your work:

- **Running runs keep going.** They run as separate processes, and EVE reconnects to them when it is back.
- **Runs still starting stop.** A run that is still unpacking and fetching tools has no agent yet. It is marked **Interrupted**, and the dialog lists these runs by name. Use **⋯ → Restart run** on them afterwards.
- **A Lab AI turn in progress is cut off.** Labs stay open, and the conversation is kept up to its last step.

![The Restart EVE dialog: what happens to running runs, runs still starting and a Lab AI turn (sample data)](docs/images/restart-eve.png)

Tick **Also check for updates now** to download the latest agent and fuzzer before the restart, and to restart into a newer EVE release if there is one. Runs already going keep the builds they started with. This option is off when EVE is air-gapped, a tool is pinned on the command line, or `WORKSPACE_NO_SELF_UPDATE` is set. If it finds a newer EVE while a Lab AI is in the middle of a turn, EVE waits for that turn first, for up to 5 minutes.

While EVE restarts, the page shows **Restarting EVE…** and reconnects by itself. When it is back, one line says the versions now running, that the settings were reloaded, and how many runs reconnected.

When `.env` changes outside EVE after EVE read it, Settings shows a notice at the top with a **Restart EVE…** button. Until you restart, EVE and new runs use the values it read before. **Save settings** loads the file too. Save writes only the settings you changed and keeps everything else in the file as it is: lines you added by hand, comments, blank lines and their order.

![The notice at the top of Settings after .env changed outside EVE, with its Restart EVE button (sample data)](docs/images/env-changed.png)

### The API

**API specs**, under **?** at the top right, copies the link to EVE's own OpenAPI document, `GET /api/openapi.json`, which describes every route the workspace serves. `GET /api/sessions` lists your runs, the same list the dashboard shows, so a script can follow a run without scraping the page. Both need the same token as the rest of EVE when **Remote access** is on, and neither returns any of a target's own code or input.

### Use it from another computer

By default EVE accepts connections from the machine it runs on only. There are two ways to reach it from elsewhere.

**Remote access.** Open **Settings → Remote access**:

![Settings → Remote access: bind address, access token and HTTPS](docs/images/remote-access.png)

1. Set **Bind address** to `0.0.0.0` (every interface) or one interface's IP.
2. Press **Generate** for an **Access token**, or type one of at least 16 characters. It is required when the address is not loopback. Keep it secret.
3. Choose **HTTPS**: **Self-signed certificate** (EVE makes one for `localhost`, this machine's name and the bind address, and renews it; browsers warn about it, so check that the fingerprint they show matches the one under Remote access) or **My certificate** (upload a PEM certificate and key, or a PFX file). Without HTTPS the token travels only base64-encoded.
4. Press **Apply and restart**. Running scans and open labs keep going; a Lab AI turn in progress is cut off, and its conversation is kept.

On Windows, in WSL 2's default network mode, other computers cannot reach the distro. Turn on mirrored networking (`networkingMode=mirrored` under `[wsl2]` in `%UserProfile%\.wslconfig`, then `wsl --shutdown`), or forward the port from Windows.

Your browser then asks for the token in a sign-in box (HTTP Basic): any username (for example `eve`), and the token as the password. API clients send `Authorization: Api-Key <token>`. The token is checked on every request; EVE stores no cookies or sessions.

**Access tokens.** The token above is the admin token. To give a teammate or a script its own, open **Settings → Access tokens** and press **New token**:

![Settings → Access tokens: name, scope, token ending, created, last used, expiry](docs/images/access-tokens.png)

- **Name**: shown as **Started by** on the runs it starts (History has a column and a filter for it).
- **Scope**: **Read** sees runs, findings, reports and logs, and changes nothing. **Operate** can also start runs, and stop, rename, tag, delete and open the Lab on the runs it started. Restart works on any run, because it makes a new one. Settings and access tokens need the admin token. A Lab shell can read the Bright API key EVE gives the lab container, so give Operate only to people you would trust with that key. Set a separate Lab Bright key in Settings to limit what a lab can reach.
- On remote access, the **?** menu shows who you are signed in as and, for a Read or Operate token, what it can't do.
- **Expires**: 7, 30 or 90 days, or never.

EVE shows the token (`eve_` and 43 letters and digits) once, and keeps only its SHA-256 in `tokens.json`. Copy it then. **Revoke** stops it at its next request and closes its open connections. A token is used like the admin token: as the password in the browser's sign-in box, or as `Authorization: Api-Key <token>`. `GET /api/whoami` says which token a request used. A browser keeps one sign-in until it closes, so use a private window to sign in with another token. Repeated wrong tokens from one address are answered more slowly each time; a right token is never slowed down. Tokens apply only with Remote access on: on `127.0.0.1` EVE asks for none.

**SSH tunnel.** This needs no change in EVE:

```sh
ssh -L 8790:127.0.0.1:8790 you@eve-host
```

Then open <http://127.0.0.1:8790> on your laptop.

### Engines: run scans on other machines

Scans run on **engines**. EVE's own machine is the first one, **Local**. You can add Linux machines as more engines, so scans run there instead of on the machine EVE runs on. EVE starts each new scan on the least busy engine that is online. Your repository and AI settings stay on EVE; an engine gets the code of each scan from EVE and deletes it when the scan ends.

The **Engines** tab (between Lab and Settings) lists every engine with its status, load, scans, version and when EVE last heard from it. It is shown to the admin only.

![The Engines tab: this machine and three added engines, one of them offline, and an install command waiting to be used (sample data)](docs/images/engines.png)

#### Add an engine

You need: a Linux machine (x64 or arm64) with Docker (with its buildx plugin) and systemd, set aside for scanning, that can reach EVE. EVE never connects to the engine. EVE itself must be reachable over the network with HTTPS: turn on **Settings → Remote access** first (see [Use it from another computer](#use-it-from-another-computer)).

1. Open **Engines** and press **Add engine**. EVE shows one command.

   ![Add an engine: the one-line command, when it expires, and EVE's key (sample data)](docs/images/add-engine.png)

2. Press **Copy**, and run the command on the engine machine. It asks for `sudo`. It downloads the engine from EVE, checks it, installs it as a service and connects it to EVE.
3. The dialog says when the engine has connected, and from which address. Check that the address is the machine you used, then press **Done**. New scans can run there now.

   ![Add an engine: the new engine has connected (sample data)](docs/images/add-engine-connected.png)

The command works once and for one hour. Until it is used, the list shows it as **New engine · waiting to connect**, with **Cancel**. Pressing **Add engine** again makes a new command, and the old one stops working. **EVE's key** in the dialog is the same key shown under Settings → Remote access: the command only talks to an EVE with that key.

If EVE only listens on its own machine, **Add engine** says so and opens Remote access instead.

**Before you run it:** use a machine set aside for scanning. Scans build and run the code they test, inside Docker. While a scan runs there, the engine also gets what that scan needs: your Bright key, the registry keys for the images it builds, and your network settings (**Settings → Network**), including the proxy and mirror addresses with any user name and password in them. It does not keep them after the scan.

#### An engine's page

Click an engine to open it. **Overview** shows its CPU, memory, free disk, the scans running there, its version, its load over the last hour, where it connects from and when it was added.

![An engine's page: load over the last hour, its machine, and the scans running there (sample data)](docs/images/engine-page.png)

**Settings** changes it:
- **Name**: how EVE shows it.
- **Take new scans**: the same as **Disable** and **Enable** below.
- **Scans at once**: how many scans the engine should take. Empty means automatic, from its cores and memory.
- **CPU limit** (Local only): how much of EVE's machine scans may use, 80% by default. EVE keeps the rest for itself.

An engine updates itself when EVE updates: its row shows **updating** for a moment, and scans already running there keep going.

On a run's page, **on build-02** says where the run runs. It appears once you have added an engine, and opens that engine. The run's settings line says **uploaded code** for a run started from an archive and **repository run** for one started from a link.

#### Disable, enable or delete an engine

All three are in the engine's **⋯** menu; Delete is also at the bottom of its Settings.

- **Disable** stops new scans from starting on the engine, for example before maintenance. Scans already running there finish. The engine stays connected and keeps updating itself, and the list shows it as **Disabled**. **Enable** lets new scans start there again. It is the same setting as **Take new scans**.
- **Delete** removes the engine, and it can't connect to EVE again. If it is online, it stops all its work right away, deletes its scan data and images and turns itself off. If it is offline, it gets the same notice the next time it connects. Scans that were running there show as Stopped. Findings and reports already in EVE stay.

To remove the software from the machine itself, run `sudo /opt/eve-engine/uninstall` there.

The Local engine is part of EVE: it can be disabled, but not deleted. If every engine is disabled, a new scan doesn't start and says so.

### Where things are kept

Everything lives in the data folder, `~/.bright-workspace` by default:

| Path | Contents |
| --- | --- |
| `.env` | Your settings and tokens (mode `0600`) |
| `workspace.json` | Run defaults, the update toggle and the remote-access settings, including the access token (mode `0600`) |
| `tokens.json` | Access tokens: name, scope, expiry and last use, and the SHA-256 of each token, never the token (mode `0600`) |
| `sessions/` | One folder per run: the source, report, findings, fixes and logs |
| `bin/` | The workspace, fuzzer and agent binaries in use |
| `workspace.log` | The workspace's own log |

Delete runs you no longer need from **History** (a run's trash button or **⋯ → Delete**, or tick runs, then **Delete** in the header). When the last active run ends, EVE also removes the Docker containers, images and volumes that its runs created. A run under EVE removes only its own Docker images, never those of an earlier run: those are EVE's to clean up, since a run that has ended can still be resumed or opened in the Lab, and other runs may build on its project image.

### Disk almost full

When a disk chip in the top bar turns red (90% used and under 40 GB free), a red **Disk almost full** notice opens at the top of the page. It names the disk and its free space, and lists leftover containers and images from the agent and EVE. EVE looks for them in the background, so the answer is usually there at once; while it is still looking, the notice says **Checking Docker for leftover containers and images…**. **Review and clean up…** appears only when there are leftovers. The Docker Desktop VM's disk is not measured, so it never opens this notice; hover over the Disk chip to see how much Docker data it holds. On Windows, the **C:** chip is the drive that holds WSL's virtual disk file: that file cannot grow once C: is full, so C: can fill before WSL's own disk does.

![Disk almost full: the workspace disk is 93% full, and 5 leftover items hold up to 5.3 GB](docs/images/disk-alert.png)

**Review and clean up…** lists exactly what would go, with each item's size and the label or name that marks it as EVE's or the agent's:

![The cleanup list: two stopped containers and three images, 5.3 GB at most; Remove is off because 2 runs are still going](docs/images/cleanup-list.png)

- Only stopped containers and unused images are listed. Running containers, open Labs, the images kept for the Lab (tagged `:preserved-…`), other workspaces' objects the agent labelled, and anything else on Docker are never listed.
- While a run is going, the list shows but **Remove** stays off: a run may still need its containers. Clean up once the runs end.
- Disk clean-up keeps images of runs that are still running.
- **Remove N items…** asks once more, then removes them (never with `-f`) and says how much was freed. A later run rebuilds any image it needs.
- **Dismiss** hides the notice until the set of full disks changes, a cleanup finishes, or the page is reloaded.

The agent puts a `bright.agent` label on every container and image it creates, and a run's own sweep removes only what that run made, so several scans can share one Docker daemon.

### Uninstall

```sh
systemctl --user disable --now bright-workspace   # only if you used --install-daemon
rm ~/.local/bin/bright-workspace
rm -r ~/.bright-workspace                          # removes all runs and settings
```

If you installed the service with `sudo`, also remove the system service, root's link and root's data folder:

```sh
sudo systemctl disable --now bright-workspace
sudo rm /etc/systemd/system/bright-workspace.service
sudo rm /root/.local/bin/bright-workspace
sudo rm -r /root/.bright-workspace                 # or the --data folder you chose
```

On Windows, run these inside the WSL distro. On macOS, replace the first line of the first block with:

```sh
launchctl bootout gui/$(id -u) ~/Library/LaunchAgents/com.brightsec.bright-workspace.plist
rm ~/Library/LaunchAgents/com.brightsec.bright-workspace.plist
```

---

## 10. Troubleshooting

Start with **Settings → Status**. Every line of the System check explains what it found and how to fix it.

| You see | What to do |
| --- | --- |
| **Bright license** is red: the key was rejected | Check `BRIGHT_TOKEN`, and `BRIGHT_HOSTNAME` if you are not on `app.brightsec.com`. Personal, organization and project keys all work, but the key needs the `projects:read` scope. |
| **Inference** is red | The check names the problem: a rejected key (check `INFERENCE_TOKEN`), an unknown model (check `AI_MODEL` against your provider's model list), or a wrong address (check `INFERENCE_URL`). |
| A run shows **⚠ Content block: some targets may be skipped** | The model provider refused a request as a cybersecurity risk. Use a model or account allowed to do security work. On OpenAI, set `AI_CYBER_ACCESS_PROGRAM` (and `LAB_ACCESS_PROGRAMS` for the Lab) to the access program your account has. |
| **Docker** is red or yellow | Make sure the Docker daemon is running and your user can run `docker info` without `sudo`. A yellow line about free space means harness images need more room. Do not run `docker system prune`: it removes other programs' Docker data too. Instead, use **Review and clean up…** in the [Disk almost full](#disk-almost-full) notice, which removes only EVE's and the agent's leftovers. You can also lower `FUZZER_DOCKER_CACHE_CAP` under **Settings → Runs**, find other harness images you no longer need with `docker image ls` and remove them with `docker image rm` (with no run or Lab open), or move Docker's data folder. The images kept for the Lab are tagged `:preserved-…`; if you remove one, the Lab loads it back from the copy saved in the run's folder, so that Lab takes longer to open. |
| **Tools** is red, or no tools download | EVE could not reach GitHub. Set a proxy under **Settings → Network**. |
| **Network** is red | A mirror did not answer, or air-gapped mode has no Docker Hub mirror. Check the URL, and `NO_PROXY` if the mirror is internal. |
| `bright-workspace: command not found` | Add `~/.local/bin` to your `PATH`, or install with `--bin-dir` pointing at a folder already on it. On Windows, open a new WSL terminal after installing. |
| macOS: **Docker** is yellow about memory | Give Docker Desktop at least 8 GB in Settings → Resources, then Apply & restart. |
| macOS refuses to open the workspace, or says it cannot check it for malicious software | The file was downloaded with a browser. Run `xattr -d com.apple.quarantine` on it (see [On macOS](#on-macos)). |
| Windows: `docker` is not found in WSL, or **Docker** is red | Start Docker Desktop. In Settings → Resources → WSL Integration, turn it on for your distro, press Apply & restart, and open a new WSL terminal. |
| Windows: **Docker** is yellow about memory | Docker Desktop uses WSL's memory limit. In `%UserProfile%\.wslconfig` on Windows, put `memory=8GB` under `[wsl2]`, run `wsl --shutdown`, and start Docker Desktop again. |
| Windows: builds are very slow, or **Disk** warns about a Windows drive | EVE's data is under `/mnt/c` or another Windows drive. Use a folder in the Linux filesystem, such as the default `~/.bright-workspace`. |
| Windows: <http://localhost:8790> does not open | Check that EVE is running in the WSL terminal. If it is, run `wsl --shutdown` in PowerShell, open the distro and start EVE again. If you changed `localhostForwarding` in `.wslconfig`, set it back to `true`. |
| The service stops when you log out (Linux) | Lingering is off. Run `sudo loginctl enable-linger $USER`, or install a system service with `sudo "$(command -v bright-workspace)" --install-daemon` (it uses root's data folder; see [Install](#3-install)). |
| The page still looks like the old version after an update | Press **Reload** on the update notice, or reload the page normally. If it persists, check that nothing between your browser and EVE (a proxy) caches its pages, and compare the version at the top right. |
| A GitHub-link run says **Couldn't download this repository** | Check the link, and that the token in `REPO_ACCESS_TOKEN` can read that repository. **Live log** shows git's own message. Files kept in Git LFS are not downloaded; EVE fuzzes the code without them. |
| A run ends with no targets | EVE found no functions it could harness. Add **Guidance** that points at the code that parses input, and say how to build it. For an archive of several services, the **Live log** has one `[Fuzz] Service …` line per service with its count: check that each service you expected is listed, and that its folder carries its own build file (`pom.xml`, `build.gradle`, `package.json`, `requirements.txt`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `*.csproj` and the like). |
| A row in a run's **Functions** list says **Could not build a harness: the function couldn't be set up for fuzzing** | The harness was built, but it never reached the function, so the function was not fuzzed. A **What to try** hint follows when the cause is a read-only or permission-denied path (see [Desktop apps and read-only containers](#desktop-apps-and-read-only-containers)). Fix what it names, or add **Guidance** that says how to start the code, then use **⋯ → Restart run**. **could not harness** means the harness itself could not be built. |
| Something else | Open **Live log** on the run, or **Settings → Status → EVE log**. **⋯ → Download logs** collects every log of a run for Bright support. With the user service: `journalctl --user -u bright-workspace`; with the `sudo` system service: `sudo journalctl -u bright-workspace` (on macOS, `~/.bright-workspace/launchd.log`). |

---

## The fuzzer CLI on its own

The workspace manages the fuzzer for you. It also understands Windows registry hive and BMP inputs. To use the fuzzer directly, download it the same way:

```sh
curl -fLO https://github.com/BrightSec/fuzzer-dist/releases/latest/download/fuzzer-linux-x64
curl -fLO https://github.com/BrightSec/fuzzer-dist/releases/latest/download/fuzzer-linux-x64.sha256
sha256sum -c fuzzer-linux-x64.sha256
chmod +x fuzzer-linux-x64
./fuzzer-linux-x64 --help
```

### Exit codes

| Exit code | Meaning |
| --- | --- |
| `0` | The run finished with no findings. |
| `1` | There are findings (one JSON line each on stdout), the seed faults under `--probe` or `--replay`, a seed fails `--parse`, or the run failed, for example on a usage error. |
| `2` | `--parse` only: a usage error (no input, or an unknown `--seed-format`). |
| `3` | The harness never reached the target, so nothing was fuzzed. |

For exit `3` the fuzzer prints, on stderr, one line that starts with `target-setup-error:` and ends with the last lines the harness printed. When those lines name a read-only file system or a permission error, a `hint:` line follows (not when the harness is not executable, exit 126). The fuzzer gives exit `3` when the seed crashes, or exits 126 or 127 (the harness cannot be run at all), and an empty input then fails the same way: the same exit and output, ignoring only numbers that change from run to run, such as process ids, addresses and times. With more than one seed, one more seed must fail the same way too. A crash that names a real bug stays a finding even when every input triggers it: a memory-safety report, a memory-fault signal, a data race, running out of memory, or a named bug class such as an index out of bounds, a nil dereference or a division by zero. `--probe` and fuzz runs check this. `--replay` checks only exit 126 and 127, because it replays a finding.

### Desktop apps and read-only containers

- **`xvfb-run` sends the app's errors to stdout.** It runs the app with `2>&1`. The fuzzer still finds crashes there, such as a sanitizer report, a Rust or Go panic, or a Crystal unhandled exception, but only in one-shot mode (not `--persistent`) and only when the harness exits with a non-zero code or is killed by a signal. Other text on stdout never counts as a crash. To have the fuzzer read the app's stderr as usual, add `>&2` to the end of the `xvfb-run` line in your harness: `xvfb-run -a ./app "$f" >&2`.
- **Read-only containers need a writable data folder.** A desktop app (for example one built with Tauri, GTK or Electron) creates its data folder when it starts. With `docker run --read-only` and a user whose home does not exist, such as `nobody`, that fails before the app reads its input, and the fuzzer reports `target-setup-error` with a `hint:`. Give the harness's user a writable folder under `--tmpfs /tmp`, for example `export XDG_DATA_HOME=/tmp/home/.local/share XDG_CACHE_HOME=/tmp/home/.cache` (or `HOME=/tmp/home`) in the harness before it starts the app.
