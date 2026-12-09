package openapi

import "github.com/danielgtaylor/huma/v2"

type TagInfo struct {
	Name        string
	Namespace   []string
	Description string
	Icon        string
}

var Tags = []TagInfo{
	{Name: "Auth", Namespace: []string{"auth"}, Description: "Sessions, identities, and tenant switching", Icon: "KeyRound"},
	{Name: "Tenants", Namespace: []string{"tenants"}, Description: "Tenant lifecycle and active tenant", Icon: "Building2"},
	{Name: "Members", Namespace: []string{"tenants", "members"}, Description: "Tenant members and their assigned roles", Icon: "Users"},
	{Name: "Invites", Namespace: []string{"tenants", "invites"}, Description: "Tenant invitations and acceptance", Icon: "UserPlus"},
	{Name: "Roles", Namespace: []string{"tenants", "roles"}, Description: "Tenant role definitions and assignments", Icon: "UserCog"},
	{Name: "Permissions", Namespace: []string{"permissions"}, Description: "Relationship-based access control checks", Icon: "Shield"},
	{Name: "Platform", Namespace: []string{"platform"}, Description: "Platform service requirements", Icon: "Settings"},
	{Name: "Storage", Namespace: []string{"storage"}, Description: "File uploads, downloads, and object visibility", Icon: "HardDrive"},
	{Name: "Database", Namespace: []string{"database"}, Description: "Migration status and database type generation", Icon: "Database"},
	{Name: "Stripe", Namespace: []string{"stripe"}, Description: "Products, prices, meters, and webhook configuration", Icon: "Layers"},
	{Name: "StripeConfig", Namespace: []string{"stripe", "config"}, Description: "Stripe configuration management and history", Icon: "Settings"},
	{Name: "Email", Namespace: []string{"email"}, Description: "Email templates and sending", Icon: "Mail"},
}

func TagObjects() []*huma.Tag {
	out := make([]*huma.Tag, 0, len(Tags))
	for _, tag := range Tags {
		namespace := make([]any, len(tag.Namespace))
		for index, segment := range tag.Namespace {
			namespace[index] = segment
		}
		out = append(out, &huma.Tag{
			Name:        tag.Name,
			Description: tag.Description,
			Extensions: map[string]any{
				"x-namespace": namespace,
				"x-icon":      tag.Icon,
			},
		})
	}
	return out
}
