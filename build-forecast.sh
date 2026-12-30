#!/usr/bin/env bash
# Build the local (offline at run time) simulator with BBP Pairings, Apache-2.0.
# Requires Bash, curl, sha256sum, GNU tar, and a C++20 compiler with OpenMP.
set -euo pipefail
cd "$(dirname "$0")"
base=$PWD
mkdir -p .venv/bin
version=8f9e3c5ffdc4d7a08a33d31c6fb49b4e7acef4d5
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
cd "$work"
curl -fsSL --retry 3 "https://codeload.github.com/BieremaBoyzProgramming/bbpPairings/tar.gz/$version" -o source.tgz
echo '6e567a72b317bc5292af1e10277302cd064800474bc29b3da47b4c698f99c4e8  source.tgz' | sha256sum -c -
tar -xzf source.tgz --strip-components=1
flags=(-O3 -DNDEBUG -std=c++20 -DOMIT_BURSTEIN -DOMIT_GENERATOR -DOMIT_CHECKER -Isrc -fopenmp)
g++ "${flags[@]}" "$base/forecast.cpp" src/swisssystems/{common,dutch}.cpp \
    src/tournament/tournament.cpp src/matching/{computer,detail/*}.cpp -o forecast
install -m755 forecast "$base/.venv/bin/forecast"
