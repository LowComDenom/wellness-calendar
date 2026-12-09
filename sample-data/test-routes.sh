#!/usr/bin/env bash
# Exercise the public and authenticated API routes with a temporary test user.
# This file was Written by Codex Luna Medium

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
    case $(((number - 1) % 3)) in
      0)
        type='nutrition'
        title="Meal log $number"
        case $(((number - 1) / 3)) in
          0) fields='[{"title":"Meal type","value":"Breakfast"},{"title":"Planned meal time","value":"7:30 AM"},{"title":"Actual meal time","value":"7:40 AM"},{"title":"Pre-meal assessment","value":"Hungry and ready to eat"},{"title":"Meal details","value":"Oatmeal with blueberries, walnuts, and yogurt"},{"title":"Post-meal reflection","value":"Filling and steady energy through the morning"},{"title":"Grain, starch, sugar present?","value":"Yes, oats and berries"},{"title":"Snacking?","value":"No"},{"title":"Walked after meal?","value":"Yes, 15 minutes"}]' ;;
          1) fields='[{"title":"Meal type","value":"Lunch"},{"title":"Planned meal time","value":"12:00 PM"},{"title":"Actual meal time","value":"12:10 PM"},{"title":"Pre-meal assessment","value":"Moderately hungry"},{"title":"Meal details","value":"Grilled chicken, brown rice, and roasted vegetables"},{"title":"Post-meal reflection","value":"Satisfied; portion felt about right"},{"title":"Grain, starch, sugar present?","value":"Yes, brown rice"},{"title":"Snacking?","value":"No"},{"title":"Walked after meal?","value":"No"}]' ;;
          2) fields='[{"title":"Meal type","value":"Dinner"},{"title":"Planned meal time","value":"6:30 PM"},{"title":"Actual meal time","value":"6:45 PM"},{"title":"Pre-meal assessment","value":"Very hungry after a busy afternoon"},{"title":"Meal details","value":"Baked salmon, sweet potato, and green beans"},{"title":"Post-meal reflection","value":"Enjoyed the meal and felt comfortably full"},{"title":"Grain, starch, sugar present?","value":"Yes, sweet potato"},{"title":"Snacking?","value":"No"},{"title":"Walked after meal?","value":"Yes, 20 minutes"}]' ;;
          3) fields='[{"title":"Meal type","value":"Snack"},{"title":"Planned meal time","value":"3:00 PM"},{"title":"Actual meal time","value":"3:05 PM"},{"title":"Pre-meal assessment","value":"A little hungry between meals"},{"title":"Meal details","value":"Apple slices with peanut butter"},{"title":"Post-meal reflection","value":"Simple snack that held me until dinner"},{"title":"Grain, starch, sugar present?","value":"Yes, apple"},{"title":"Snacking?","value":"Yes, planned afternoon snack"},{"title":"Walked after meal?","value":"No"}]' ;;
        esac
        ;;
      1)
        type='fitness'
        title="Movement log $number"
        case $(((number - 1) / 3)) in
          0) fields='[{"title":"Activity","value":"Brisk walk outdoors"},{"title":"Duration","value":"30 minutes"},{"title":"How did it feel?","value":"Comfortable pace; felt refreshed afterward"}]' ;;
          1) fields='[{"title":"Activity","value":"Full-body strength training"},{"title":"Duration","value":"40 minutes"},{"title":"How did it feel?","value":"Challenging but manageable; good energy"}]' ;;
          2) fields='[{"title":"Activity","value":"Yoga and mobility"},{"title":"Duration","value":"25 minutes"},{"title":"How did it feel?","value":"Relaxing; hips and shoulders felt looser"}]' ;;
          3) fields='[{"title":"Activity","value":"Easy stationary bike ride"},{"title":"Duration","value":"35 minutes"},{"title":"How did it feel?","value":"Steady effort; breathing returned to normal quickly"}]' ;;
        esac
        ;;
      2)
        type='hydration'
        title="Hydration log $number"
        case $(((number - 1) / 3)) in
          0) fields='[{"title":"Fluid type","value":"Water"},{"title":"Volume","value":"500 mL"}]' ;;
          1) fields='[{"title":"Fluid type","value":"Unsweetened herbal tea"},{"title":"Volume","value":"350 mL"}]' ;;
          2) fields='[{"title":"Fluid type","value":"Sparkling water"},{"title":"Volume","value":"400 mL"}]' ;;
          3) fields='[{"title":"Fluid type","value":"Water with electrolytes"},{"title":"Volume","value":"600 mL"}]' ;;
        esac
        ;;
    esac
    if [[ "$number" == 1 ]]; then
      FIRST_TYPE="$type"
      FIRST_FIELDS="$fields"
    fi
    request "POST /notes ($number of 12, $date; note $note_on_date of 2)" 201 \
      -X POST "$BASE_URL/notes" \
      -H "$AUTH_HEADER" \
      -H 'Content-Type: application/json' \
      -d "{\"date\":\"$date\",\"title\":\"$title\",\"description\":\"Created by sample-data/test-routes.sh\",\"type\":\"$type\",\"fields\":$fields}"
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
  -d "{\"date\":\"$UPDATED_DATE\",\"title\":\"Updated $FIRST_TYPE log\",\"description\":\"Updated by sample-data/test-routes.sh\",\"type\":\"$FIRST_TYPE\",\"fields\":$FIRST_FIELDS}"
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
