#!/usr/bin/env bash
# Exercise the public and authenticated API routes with a temporary test user.

set -euo pipefail

BASE_URL="${API_BASE_URL:-http://localhost:3000}"
BASE_URL="${BASE_URL%/}"
USERNAME="${TEST_USERNAME:-curl_test_$(date +%s)_${RANDOM}}"
PASSWORD="${TEST_PASSWORD:-curl_test_password}"
FALL_DATES=(2026-09-05 2026-09-17 2026-10-04 2026-10-19 2026-11-08 2026-11-22)
NOTE_IDS=()

request() {
  local label="$1"
  local expected_status="$2"
  shift 2

  printf '\n== %s ==\n' "$label"
  local response
  response="$(curl -sS -w $'\n%{http_code}' "$@")" || {
    printf 'Request failed before receiving an HTTP response. Is the server running at %s?\n' "$BASE_URL" >&2
    exit 1
  }

  HTTP_STATUS="${response##*$'\n'}"
  HTTP_BODY="${response%$'\n'*}"
  printf '%s\n' "$HTTP_BODY"

  if [[ "$HTTP_STATUS" != "$expected_status" ]]; then
    printf 'Expected HTTP %s, received HTTP %s.\n' "$expected_status" "$HTTP_STATUS" >&2
    exit 1
  fi
  printf 'HTTP %s\n' "$HTTP_STATUS"
}

request 'GET /' 200 "$BASE_URL/"

request 'POST /users/register' 201 \
  -X POST "$BASE_URL/users/register" \
  -H 'Content-Type: application/json' \
  -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}"

request 'POST /users/login' 200 \
  -X POST "$BASE_URL/users/login" \
  -H 'Content-Type: application/json' \
  -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}"
TOKEN="$HTTP_BODY"
if [[ -z "$TOKEN" ]]; then
  printf 'Login returned an empty token.\n' >&2
  exit 1
fi
AUTH_HEADER="Authorization: Bearer $TOKEN"

request 'GET /notes without authentication' 401 "$BASE_URL/notes"
request 'GET /notes (initial, no notes)' 404 -H "$AUTH_HEADER" "$BASE_URL/notes"

for index in "${!FALL_DATES[@]}"; do
  date="${FALL_DATES[$index]}"
  for note_on_date in 1 2; do
    number=$((index * 2 + note_on_date))
    request "POST /notes ($number of 12, $date; note $note_on_date of 2)" 201 \
      -X POST "$BASE_URL/notes" \
      -H "$AUTH_HEADER" \
      -H 'Content-Type: application/json' \
      -d "{\"date\":\"$date\",\"title\":\"fall 2026 note $number\",\"description\":\"Created by sample-data/test-routes.sh\",\"type\":\"test\",\"fields\":[{\"title\":\"status\",\"value\":\"ok\"}]}"
    CREATED_ID="$(python3 -c 'import json,sys; print(json.load(sys.stdin)["id"])' <<< "$HTTP_BODY")"
    if [[ -z "$CREATED_ID" ]]; then
      printf 'Create route returned no note ID.\n' >&2
      exit 1
    fi
    NOTE_IDS+=("$CREATED_ID")
  done
  request "GET /notes/by-date/$date" 200 -H "$AUTH_HEADER" "$BASE_URL/notes/by-date/$date"
done

request 'GET /notes (all user notes)' 200 \
  -H "$AUTH_HEADER" "$BASE_URL/notes"

FIRST_ID="${NOTE_IDS[0]}"
FIRST_DATE="${FALL_DATES[0]}"
UPDATED_DATE="${FALL_DATES[1]}"
request "GET /notes/by-id/$FIRST_ID" 200 \
  -H "$AUTH_HEADER" "$BASE_URL/notes/by-id/$FIRST_ID"

request "PATCH /notes/by-id/$FIRST_ID" 201 \
  -X PATCH "$BASE_URL/notes/by-id/$FIRST_ID" \
  -H "$AUTH_HEADER" \
  -H 'Content-Type: application/json' \
  -d "{\"date\":\"$UPDATED_DATE\",\"title\":\"updated fall 2026 note\",\"description\":\"Updated by sample-data/test-routes.sh\",\"type\":\"test\",\"fields\":[{\"title\":\"status\",\"value\":\"updated\"}]}"
request "GET /notes/by-id/$FIRST_ID (after PATCH)" 200 \
  -H "$AUTH_HEADER" "$BASE_URL/notes/by-id/$FIRST_ID"
request "GET /notes/by-date/$FIRST_DATE (after PATCH)" 200 \
  -H "$AUTH_HEADER" "$BASE_URL/notes/by-date/$FIRST_DATE"
request "GET /notes/by-date/$UPDATED_DATE (after PATCH)" 200 \
  -H "$AUTH_HEADER" "$BASE_URL/notes/by-date/$UPDATED_DATE"

DELETE_ID="${NOTE_IDS[1]}"
request "DELETE /notes/by-id/$DELETE_ID" 204 \
  -X DELETE -H "$AUTH_HEADER" "$BASE_URL/notes/by-id/$DELETE_ID"
request "GET /notes/by-id/$DELETE_ID (after DELETE)" 404 \
  -H "$AUTH_HEADER" "$BASE_URL/notes/by-id/$DELETE_ID"

printf '\nAll routes returned their expected status codes.\n'
printf 'Test login information: username=%s password=%s\n' "$USERNAME" "$PASSWORD"
