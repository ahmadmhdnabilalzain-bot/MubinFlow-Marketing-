#!/bin/sh
# Start the production host: apply the migrations (safe to repeat), then
# the app, which runs the web app as its child and the clock's runner.
# MARKETING_HOST_CONFIG names the configuration file.
set -e
pnpm --filter @payroll/marketing-host-prod migrate
exec pnpm --filter @payroll/marketing-host-prod app
