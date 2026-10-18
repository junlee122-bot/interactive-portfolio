Mayura Korean UTF-8 bridge build and verification

Runtime payload: shiori.dll (32-bit Windows DLL).
Required unmodified companion: mayura-kawari.dll (the original Mayura KAWARI 7.5.0 shiori.dll).
Callback mappings are embedded from ko-callbacks.h. No runtime TSV is required.

Build from this directory with Zig 0.13.0:
  zig cc -target x86-windows-gnu -shared -O2 -Wall -Wextra shiori-utf8.c -o shiori.dll

Build the 32-bit .NET Framework protocol probe:
  C:\Windows\Microsoft.NET\Framework\v4.0.30319\csc.exe /nologo /platform:x86 /out:ProbeKo.exe ProbeKo.cs

Run only against a disposable copy of the patched ghost (tests update its saved state):
  ProbeKo.exe <copied-ghost-master-folder> --self-test <report-folder>

The self-test verifies UTF-8 response headers/bytes, startup and menus, resource
separators, every recommendation and portal callback, Korean input with spaces,
saved-name persistence across unload/reload, malformed UTF-8/NUL rejection,
requests after unload, and whitespace/mixed-case charset headers.

A separate test-all-sentences.ps1 creates a disposable runtime copy and duplicates
each of the 405 sentence definitions under an independent test key. It requests
each definition three times through the actual native engine. This script expects
the workspace layout used during development: work/runtime and work/translated.
The development results cover 1,215 sentence responses with no unresolved variable,
raw Unicode escape, replacement character, or Japanese kana remaining.

Scope: protocol-level native-engine verification; this does not substitute for
visual inspection of SSP text wrapping or full manual playthrough of the maze.
