# fuzzer-dist

Prebuilt binaries for [`NeuraLegion/fuzzer`](https://github.com/NeuraLegion/fuzzer)
— the standalone evolutionary fuzzer.

This repository holds **released artifacts only**; there is no source code here.
Binaries are published automatically by the fuzzer repo's release workflow when a
`v*` tag is pushed, and attached to the matching GitHub Release.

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

For usage and source, see the main [fuzzer](https://github.com/NeuraLegion/fuzzer)
repository.
