# fuzzer-dist

Prebuilt binaries for Bright's Fuzzer.

This repository holds **released artifacts only**; there is no source code here.

## Downloads

Grab a build from the [Releases](https://github.com/NeuraLegion/fuzzer-dist/releases)
page. Each release currently provides:

- `fuzzer-linux-x64` — Linux x64 CLI binary
- `fuzzer-linux-x64.sha256` — checksum

(macOS/Windows builds may be added later.)

## Verify

```sh
sha256sum -c fuzzer-linux-x64.sha256
chmod +x fuzzer-linux-x64
./fuzzer-linux-x64 --help
```

