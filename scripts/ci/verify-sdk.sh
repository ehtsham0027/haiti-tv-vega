#!/usr/bin/env bash
set -euo pipefail
source scripts/ci/sdk-env.sh
command -v vega
vega --version | tee logs/sdk-version.txt
vega sdk list-installed | tee logs/sdk-installed.txt
node scripts/ci/assert-sdk-version.mjs
vega sdk config doctor
vega exec vpt --help > logs/vpt-help.txt
node --version
npm --version
