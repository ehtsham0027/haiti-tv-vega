#!/usr/bin/env bash
# Source this file in the shell that will execute Vega commands.
if [[ -f "$HOME/vega/env" ]]; then
  source "$HOME/vega/env"
fi
export PATH="$HOME/vega/bin:$PATH"
export NONINTERACTIVE=true
export SKIP_VVD_INSTALL=true
