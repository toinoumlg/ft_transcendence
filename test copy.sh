#!/usr/bin/env bash
set -euo pipefail

curl --show-error \
  --request GET \
  --header 'Content-Type: application/json' \
  --data '{"login":"toinou","password":"123456"}' \
  http://127.0.0.1:4545/users
