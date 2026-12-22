#!/bin/sh
# Start the production host: apply the migrations (safe to repeat), then
# the app, which runs the web app as its child and the clock's runner.
# MARKETING_HOST_CONFIG names the configuration file (absolute path: the
# commands run in the package's folder).
# Node is run directly: a package manager in between ends on SIGTERM
# without waiting, and a running step would be cut off.
set -e
cd "$(dirname "$0")/.."
node --import tsx src/cli.ts migrate
exec node --import tsx src/cli.ts app
