-- name: DeleteTenantInvite :exec
DELETE FROM auth.tenant_invites
WHERE id = $1;
