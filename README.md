<h1 align="center">EVE · Evolutionary Exploiter</h1>

<p align="center">
  <b>Bright's AI fuzzing workspace.</b> Drop in your source code, and EVE finds the functions that handle untrusted input,<br>
  builds harnesses for them, fuzzes them, and reports only the bugs it could reproduce, with a ready-to-run proof for each one.
</p>

<p align="center">
  <a href="https://github.com/BrightSec/fuzzer-dist/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/BrightSec/fuzzer-dist?label=latest%20release&color=d946ef"></a>
  <img alt="Platform" src="https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20Windows%20(WSL%202)-0ea5e9">
</p>

![The EVE dashboard: confirmed findings across runs, the path from faults to findings, and the most severe open findings](docs/images/dashboard.png)

This repository hosts the released binaries. There is no source code here.

| Binary | What it is |
| --- | --- |
| `workspace-linux-x64`, `workspace-linux-arm64` | **The EVE workspace** for Linux, and for Windows through WSL 2: a local web app where you start and review fuzzing runs. Most people need only this one. |
| `workspace-darwin-arm64`, `workspace-darwin-x64` | The EVE workspace for macOS (Apple Silicon and Intel). |
| `install-eve.ps1` | The Windows installer. It sets up the Linux workspace inside WSL 2 for you. |
| `fuzzer-linux-x64`, `fuzzer-linux-arm64` | The fuzzing engine on its own, as a command-line tool. The workspace downloads and updates it for you. |

Each file ships with a `.sha256` checksum file.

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
- **A Bright API key** from [app.brightsec.com](https://app.brightsec.com). It licenses the fuzzer.
- **An AI model endpoint and key.** OpenAI, Azure OpenAI, Anthropic, AWS Bedrock, Ollama, or any OpenAI-compatible API (see [step 5](#5-connect-your-accounts)).
- **Network access** to GitHub (tool downloads and updates), your Bright host, and your model endpoint.

> [!NOTE]
> **What leaves your machine.** EVE runs locally, and results stay on disk. The code it analyzes is sent to the model endpoint you configure. A run started from a GitHub link with fixes turned on also opens a pull request on that repository.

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

**Install it as a background service.** This does the same as `--install`, then sets up a systemd user service that starts EVE at login and restarts it if it stops:

```sh
./workspace-linux-x64 --install-daemon
loginctl enable-linger "$USER"   # optional: keep it running after you log out, and start it at boot
```

Restarting the service never interrupts runs in progress: the new instance reconnects to them.

On **macOS**, `--install-daemon` sets up a launchd LaunchAgent instead. It starts EVE when you log in and keeps it running while you are logged in, so you do not need `loginctl`.

On **Windows (WSL 2)**, the service needs systemd in your distro. Recent Ubuntu installs have it on. If not, add these two lines to `/etc/wsl.conf` in the distro (`sudo nano /etc/wsl.conf`), then run `wsl --shutdown` in PowerShell and open the distro again:

```ini
[boot]
systemd=true
```

Without systemd, `--install-daemon` explains this and installs no service; start EVE with `bright-workspace` in a terminal instead. Either way, Windows stops a WSL distro soon after you close its last terminal, and EVE and its runs stop with it. Keep a WSL terminal open while you use EVE. You do not need `loginctl enable-linger` on Windows.

**Try it without installing.**

```sh
./workspace-linux-x64
```

All three options take `--port N` (default `8790`) and `--data DIR` (default `~/.bright-workspace`).

---

## 4. Open the workspace

Open **<http://127.0.0.1:8790>** in your browser.

On Windows, open **<http://localhost:8790>** in your Windows browser. WSL forwards it to EVE inside the distro.

EVE listens on this machine only and has no login page. To use it from another computer, see [Use it from another computer](#use-it-from-another-computer).

The left-hand bar has five sections:

| Section | What it is for |
| --- | --- |
| **Dashboard** | Totals across all your runs, and the most severe open findings. |
| **Runs** | Start new runs and watch the ones in progress. |
| **History** | Finished runs and every finding they produced. |
| **Lab** | Hands-on shells for reproducing a finding. |
| **Settings** | Accounts, models, defaults and the system check. |

Hover over an icon in the left-hand bar to see its name.

---

## 5. Connect your accounts

Open **Settings** and fill in **Configuration**:

![The Configuration section of Settings](docs/images/configuration.png)

| Setting | What to enter |
| --- | --- |
| `BRIGHT_TOKEN` | Your Bright API key. **Required.** |
| `BRIGHT_HOSTNAME` | Leave empty for `app.brightsec.com`. Set it only for a dedicated or self-hosted Bright. |
| `INFERENCE_URL` | Your model endpoint. Leave empty for OpenAI. |
| `INFERENCE_TOKEN` | The API key for that endpoint. |
| `AI_MODEL` | The model to use, for example `gpt-5.4`. A comma-separated list (`gpt-5.4-mini,gpt-5.4`) moves to the next model when one fails. |
| `REPO_ACCESS_TOKEN` | Optional. A GitHub token. Lets you start runs from a GitHub link, and lets runs open pull requests with fixes. |

Common `INFERENCE_URL` values:

| Provider | `INFERENCE_URL` | Notes |
| --- | --- | --- |
| OpenAI | *(leave empty)* | |
| Azure OpenAI / Microsoft Foundry | `https://<resource>.openai.azure.com/openai/v1` | `AI_MODEL` is your **deployment name** |
| Anthropic | `https://api.anthropic.com` | |
| AWS Bedrock | `https://bedrock-runtime.<region>.amazonaws.com/openai/v1` | `INFERENCE_TOKEN` is a Bedrock API key |
| Ollama | `http://localhost:11434` | |
| Other OpenAI-compatible APIs | the API's base URL, usually ending in `/v1` | |

Press **Save settings**. Tokens are stored in `~/.bright-workspace/.env`, readable only by you, and are never shown on the page again. To change a token, type a new one. To remove it, press **Clear**.

Saving runs the **System check** at the top of Settings. It confirms that your Bright key is accepted, sends one small test request to your model, and checks Docker, git, free disk space and the tool downloads:

![The System check: every line green means runs can start](docs/images/system-check.png)

A yellow line is a warning and says what to do; runs can still start. A red line blocks runs until you fix it.

---

## 6. Start a run

1. Package your source code as a `.zip`, `.tar.gz`, `.tgz` or `.tar` file. Include everything needed to build it.
2. Open **Runs** and drop the archive on the upload area, or click it to choose a file. You can drop several archives at once; each becomes its own run, and runs go side by side.

   ![The upload area on the Runs page](docs/images/upload.png)

3. Review the **New run** dialog and press **Start run**:

   <img src="docs/images/new-run.png" alt="The New run dialog" width="560">

   - **Name**: how the run appears in the list.
   - **Fix findings**: when on, EVE also writes a fix for each finding and checks that the fix holds. When off, it only reports.
   - **Guidance** (optional): plain-language hints for this run, such as *"focus on the packet parsers in `src/net/`, skip the CLI, build with `./configure --disable-gui`"*.
   - **SAST validation** (optional): attach a SARIF file from your static-analysis tool. See [step 8](#8-validate-sast-results-optional).

**Start from GitHub instead.** With `REPO_ACCESS_TOKEN` set, the Runs page also shows a **Run from a GitHub link** box. Paste a repository URL, and EVE clones it and fuzzes it. With **Fix findings** on, it opens a pull request with the fixes.

Uploads can be up to 2 GB, and up to 8 GB once unpacked.

---

## 7. Follow a run and read the results

Each run card shows its progress as it goes: how many target functions EVE picked, which one it is on, the findings so far, how long it has run, and how many model tokens it has used. **Live log** shows the run's detailed log as it happens.

When a run finishes it moves to **History**:

![A finished run on the History page with its findings](docs/images/results.png)

Each finding shows its severity, a name that says what it is and where (`Path traversal in FileService.getFile`), and the source file. Findings that EVE reproduced but judged not to be a security issue are listed separately under **dropped**, so nothing is hidden.

Click a finding to see everything about it:

![An expanded finding: assessment, how it is reached, attacker control, exploitability, and the reproduction command](docs/images/finding.png)

- **Assessment** and **Exploitability**: what the bug is, and what an attacker can and cannot do with it.
- **Reachable from**: the path from an entry point (for example an HTTP route) to the faulty function.
- **Reproduce**: the exact input as a copy-paste command, plus the raw payload bytes and the harness output.
- **Open in Lab**: rebuilds the exact harness in a throwaway container and opens an interactive shell on the **Lab** tab, with the crashing input ready at `/payload` and `/repro.sh`.

The **⋯** menu on a run card has **Open report** (view, copy, download as Markdown, or print), **Fixes (patch)** when fixes were on, and **Restart run**.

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

There is nothing to do. When installed with `--install` or `--install-daemon`, EVE checks for a new release 30 seconds after it starts and then every 10 minutes. It updates itself in place and reconnects to the runs in progress. Each run also uses the latest fuzzer and agent, verified against their checksums.

The version in use is shown at the top right. **Check for updates** checks right away. To stop automatic updates, start EVE with `WORKSPACE_NO_SELF_UPDATE=1`.

### Use it from another computer

EVE accepts connections from the machine it runs on only. Reach it from your laptop through an SSH tunnel:

```sh
ssh -L 8790:127.0.0.1:8790 you@eve-host
```

Then open <http://127.0.0.1:8790> on your laptop.

### Where things are kept

Everything lives in the data folder, `~/.bright-workspace` by default:

| Path | Contents |
| --- | --- |
| `.env` | Your settings and tokens (mode `0600`) |
| `sessions/` | One folder per run: the source, report, findings, fixes and logs |
| `bin/` | The workspace, fuzzer and agent binaries in use |
| `workspace.log` | The workspace's own log |

Delete runs you no longer need from **History** (one at a time, or **Select all** then **Delete selected**). When the last active run ends, EVE also removes the Docker containers, images and volumes that its runs created.

### Uninstall

```sh
systemctl --user disable --now bright-workspace   # only if you used --install-daemon
rm ~/.local/bin/bright-workspace
rm -r ~/.bright-workspace                          # removes all runs and settings
```

On Windows, run these inside the WSL distro. On macOS, replace the first line with:

```sh
launchctl bootout gui/$(id -u) ~/Library/LaunchAgents/com.brightsec.bright-workspace.plist
rm ~/Library/LaunchAgents/com.brightsec.bright-workspace.plist
```

---

## 10. Troubleshooting

Start with **Settings → System check**. Every line explains what it found and how to fix it.

| You see | What to do |
| --- | --- |
| **Bright license** is red | Check `BRIGHT_TOKEN`, and `BRIGHT_HOSTNAME` if you are not on `app.brightsec.com`. |
| **Inference** is red | The check names the problem: a rejected key (check `INFERENCE_TOKEN`), an unknown model (check `AI_MODEL` against your provider's model list), or a wrong address (check `INFERENCE_URL`). |
| **Docker** is red or yellow | Make sure the Docker daemon is running and your user can run `docker info` without `sudo`. A yellow line about free space means harness images need more room: run `docker system prune` or move Docker's data folder. |
| `bright-workspace: command not found` | Add `~/.local/bin` to your `PATH`, or install with `--bin-dir` pointing at a folder already on it. On Windows, open a new WSL terminal after installing. |
| macOS: **Docker** is yellow about memory | Give Docker Desktop at least 8 GB in Settings → Resources, then Apply & restart. |
| macOS refuses to open the workspace, or says it cannot check it for malicious software | The file was downloaded with a browser. Run `xattr -d com.apple.quarantine` on it (see [On macOS](#on-macos)). |
| Windows: `docker` is not found in WSL, or **Docker** is red | Start Docker Desktop. In Settings → Resources → WSL Integration, turn it on for your distro, press Apply & restart, and open a new WSL terminal. |
| Windows: **Docker** is yellow about memory | Docker Desktop uses WSL's memory limit. In `%UserProfile%\.wslconfig` on Windows, put `memory=8GB` under `[wsl2]`, run `wsl --shutdown`, and start Docker Desktop again. |
| Windows: builds are very slow, or **Disk** warns about a Windows drive | EVE's data is under `/mnt/c` or another Windows drive. Use a folder in the Linux filesystem, such as the default `~/.bright-workspace`. |
| Windows: <http://localhost:8790> does not open | Check that EVE is running in the WSL terminal. If it is, run `wsl --shutdown` in PowerShell, open the distro and start EVE again. If you changed `localhostForwarding` in `.wslconfig`, set it back to `true`. |
| A run ends with no targets | EVE found no functions it could harness. Add **Guidance** that points at the code that parses input, and say how to build it. |
| Something else | Open **Live log** on the run, or read `~/.bright-workspace/workspace.log`. With the service: `journalctl --user -u bright-workspace` (on macOS, `~/.bright-workspace/launchd.log`). |

---

## The fuzzer CLI on its own

The workspace manages the fuzzer for you. To use the engine directly, download it the same way:

```sh
curl -fLO https://github.com/BrightSec/fuzzer-dist/releases/latest/download/fuzzer-linux-x64
curl -fLO https://github.com/BrightSec/fuzzer-dist/releases/latest/download/fuzzer-linux-x64.sha256
sha256sum -c fuzzer-linux-x64.sha256
chmod +x fuzzer-linux-x64
./fuzzer-linux-x64 --help
```
