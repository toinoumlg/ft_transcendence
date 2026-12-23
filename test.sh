#!/usr/bin/env bash
set -euo pipefail

curl --show-error \
  --request POST \
  --header 'Content-Type: application/json' \
  --data '{"nickname":"toinou","name":"antoine malanguerray","email":"amalangu@mail.com","password":"123456"}' \
  http://127.0.0.1:4545/users
