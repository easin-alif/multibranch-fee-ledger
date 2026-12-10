#!/usr/bin/env bash
# 50 payments for a single student. Finally, verify the due and receipt sequences.
set -e
BASE=${BASE:-http://localhost:8080}
STUDENT=${STUDENT:-1}
BRANCH=${BRANCH:-1}

echo "Sending 50 concurrent payments..."
for i in $(seq 1 50); do
  curl -s -o /dev/null -w "%{http_code}\n" -X POST "$BASE/students/$STUDENT/payments" \
    -H "Content-Type: application/json" \
    -d "{\"branchId\":$BRANCH,\"amount\":10,\"idempotencyKey\":\"$(cat /proc/sys/kernel/random/uuid)\"}" &
done | sort | uniq -c
wait
echo "Done. Now, verify the receipt sequence in the database."