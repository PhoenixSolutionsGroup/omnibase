-- name: ReserveEmailSend :one
INSERT INTO email.monthly_usage (period, sends)
VALUES (date_trunc('month', NOW() AT TIME ZONE 'UTC')::date, 1)
ON CONFLICT (period) DO UPDATE
SET sends = email.monthly_usage.sends + 1
WHERE email.monthly_usage.sends < sqlc.arg(monthly_cap)
RETURNING sends;

-- name: ReleaseEmailSend :exec
UPDATE email.monthly_usage
SET sends = sends - 1
WHERE period = date_trunc('month', NOW() AT TIME ZONE 'UTC')::date
  AND sends > 0;
