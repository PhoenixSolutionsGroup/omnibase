import {
	AuthApi,
	DatabaseApi,
	EmailApi,
	InvitesApi,
	MembersApi,
	PermissionsApi,
	PlatformApi,
	RolesApi,
	StorageApi,
	StripeApi,
	StripeConfigApi,
	TenantsApi,
} from "../generated";
import { Configuration } from "../generated";
export type RequestOptions = RequestInit;
export type AuthLogoutParams = Pick<
	NonNullable<Parameters<AuthApi["logout"]>[0]>,
	"cookie"
>;
export type DatabaseGenerateDatabaseTypesParams = Pick<
	NonNullable<Parameters<DatabaseApi["generateDatabaseTypes"]>[0]>,
	"language" | "schemas"
>;
export type EmailDeleteEmailTemplateParams = Pick<
	NonNullable<Parameters<EmailApi["deleteEmailTemplate"]>[0]>,
	"type"
>;
export type EmailDeleteSystemEmailTemplateParams = Pick<
	NonNullable<Parameters<EmailApi["deleteSystemEmailTemplate"]>[0]>,
	"name"
>;
export type EmailServeEmailTemplateParams = Pick<
	NonNullable<Parameters<EmailApi["serveEmailTemplate"]>[0]>,
	"templateName" | "type"
>;
export type EmailServeSystemEmailTemplateParams = Pick<
	NonNullable<Parameters<EmailApi["serveSystemEmailTemplate"]>[0]>,
	"name" | "type"
>;
export type StripeCalculatePriceCostParams = Pick<
	NonNullable<Parameters<StripeApi["calculatePriceCost"]>[0]>,
	"priceId"
> & {
	body: NonNullable<
		Parameters<StripeApi["calculatePriceCost"]>[0]
	>["calculatePriceCostRequest"];
};
export type StripeGetMeterByIDParams = Pick<
	NonNullable<Parameters<StripeApi["getMeterByID"]>[0]>,
	"meterId"
>;
export type StripeGetPriceByIDParams = Pick<
	NonNullable<Parameters<StripeApi["getPriceByID"]>[0]>,
	"priceId"
>;
export type StripeGetProductByIDParams = Pick<
	NonNullable<Parameters<StripeApi["getProductByID"]>[0]>,
	"productId"
>;
export type StripeConfigGetStripeConfigHistoryParams = Pick<
	NonNullable<Parameters<StripeConfigApi["getStripeConfigHistory"]>[0]>,
	"limit" | "offset"
>;
export type TenantsGetTenantByIDParams = Pick<
	NonNullable<Parameters<TenantsApi["getTenantByID"]>[0]>,
	"tenantId"
>;
export type TenantsGetTenantByStripeCustomerIDParams = Pick<
	NonNullable<Parameters<TenantsApi["getTenantByStripeCustomerID"]>[0]>,
	"stripeCustomerId"
>;
export type TenantsRolesDeleteRoleParams = Pick<
	NonNullable<Parameters<RolesApi["deleteRole"]>[0]>,
	"roleId"
>;
export type TenantsRolesListRoleDefinitionsParams = Pick<
	NonNullable<Parameters<RolesApi["listRoleDefinitions"]>[0]>,
	"subject"
>;
export type TenantsRolesUpdateRoleParams = Pick<
	NonNullable<Parameters<RolesApi["updateRole"]>[0]>,
	"roleId"
> & {
	body: NonNullable<Parameters<RolesApi["updateRole"]>[0]>["updateRoleRequest"];
};
export interface AuthNamespace {
	createUser(
		body: NonNullable<
			Parameters<AuthApi["createUser"]>[0]
		>["createUserRequest"],
		opts?: RequestOptions,
	): ReturnType<AuthApi["createUser"]>;
	getActiveTenant(
		opts?: RequestOptions,
	): ReturnType<AuthApi["getActiveTenant"]>;
	getIdentity(opts?: RequestOptions): ReturnType<AuthApi["getIdentity"]>;
	getSession(opts?: RequestOptions): ReturnType<AuthApi["getSession"]>;
	listTenants(opts?: RequestOptions): ReturnType<AuthApi["listTenants"]>;
	logout(
		params: AuthLogoutParams,
		opts?: RequestOptions,
	): ReturnType<AuthApi["logout"]>;
	whoAmI(opts?: RequestOptions): ReturnType<AuthApi["whoAmI"]>;
}
export declare function createAuth(configuration: Configuration): AuthNamespace;
export interface DatabaseNamespace {
	generateDatabaseTypes(
		params: DatabaseGenerateDatabaseTypesParams,
		opts?: RequestOptions,
	): ReturnType<DatabaseApi["generateDatabaseTypes"]>;
	getDatabaseMigrationStatus(
		request: NonNullable<
			Parameters<DatabaseApi["getDatabaseMigrationStatus"]>[0]
		>,
		opts?: RequestOptions,
	): ReturnType<DatabaseApi["getDatabaseMigrationStatus"]>;
	getPlatformMigrations(
		opts?: RequestOptions,
	): ReturnType<DatabaseApi["getPlatformMigrations"]>;
	rollbackDatabaseMigrations(
		request: NonNullable<
			Parameters<DatabaseApi["rollbackDatabaseMigrations"]>[0]
		>,
		opts?: RequestOptions,
	): ReturnType<DatabaseApi["rollbackDatabaseMigrations"]>;
	uploadDatabaseMigrations(
		request: NonNullable<
			Parameters<DatabaseApi["uploadDatabaseMigrations"]>[0]
		>,
		opts?: RequestOptions,
	): ReturnType<DatabaseApi["uploadDatabaseMigrations"]>;
}
export declare function createDatabase(
	configuration: Configuration,
): DatabaseNamespace;
export interface EmailNamespace {
	createOrUpdateEmailTemplate(
		body: NonNullable<
			Parameters<EmailApi["createOrUpdateEmailTemplate"]>[0]
		>["upsertTemplateRequest"],
		opts?: RequestOptions,
	): ReturnType<EmailApi["createOrUpdateEmailTemplate"]>;
	createOrUpdateSystemEmailTemplate(
		body: NonNullable<
			Parameters<EmailApi["createOrUpdateSystemEmailTemplate"]>[0]
		>["upsertSystemTemplateRequest"],
		opts?: RequestOptions,
	): ReturnType<EmailApi["createOrUpdateSystemEmailTemplate"]>;
	deleteEmailTemplate(
		params: EmailDeleteEmailTemplateParams,
		opts?: RequestOptions,
	): ReturnType<EmailApi["deleteEmailTemplate"]>;
	deleteSystemEmailTemplate(
		params: EmailDeleteSystemEmailTemplateParams,
		opts?: RequestOptions,
	): ReturnType<EmailApi["deleteSystemEmailTemplate"]>;
	getEmailTemplates(
		opts?: RequestOptions,
	): ReturnType<EmailApi["getEmailTemplates"]>;
	getSystemEmailTemplates(
		opts?: RequestOptions,
	): ReturnType<EmailApi["getSystemEmailTemplates"]>;
	sendEmail(
		body: NonNullable<
			Parameters<EmailApi["sendEmail"]>[0]
		>["sendTemplateRequest"],
		opts?: RequestOptions,
	): ReturnType<EmailApi["sendEmail"]>;
	sendEmailHTML(
		body: NonNullable<
			Parameters<EmailApi["sendEmailHTML"]>[0]
		>["sendHTMLRequest"],
		opts?: RequestOptions,
	): ReturnType<EmailApi["sendEmailHTML"]>;
	serveEmailTemplate(
		params: EmailServeEmailTemplateParams,
		opts?: RequestOptions,
	): ReturnType<EmailApi["serveEmailTemplate"]>;
	serveSystemEmailTemplate(
		params: EmailServeSystemEmailTemplateParams,
		opts?: RequestOptions,
	): ReturnType<EmailApi["serveSystemEmailTemplate"]>;
}
export declare function createEmail(
	configuration: Configuration,
): EmailNamespace;
export interface PermissionsNamespace {
	checkPermission(
		body: NonNullable<
			Parameters<PermissionsApi["checkPermission"]>[0]
		>["checkRequest"],
		opts?: RequestOptions,
	): ReturnType<PermissionsApi["checkPermission"]>;
	createRelationship(
		body: NonNullable<
			Parameters<PermissionsApi["createRelationship"]>[0]
		>["createRelationshipRequest"],
		opts?: RequestOptions,
	): ReturnType<PermissionsApi["createRelationship"]>;
	deleteRelationship(
		body: NonNullable<
			Parameters<PermissionsApi["deleteRelationship"]>[0]
		>["deleteRelationshipRequest"],
		opts?: RequestOptions,
	): ReturnType<PermissionsApi["deleteRelationship"]>;
	deployPermissionNamespaces(
		request: NonNullable<
			Parameters<PermissionsApi["deployPermissionNamespaces"]>[0]
		>,
		opts?: RequestOptions,
	): ReturnType<PermissionsApi["deployPermissionNamespaces"]>;
	getPermissionRequirements(
		opts?: RequestOptions,
	): ReturnType<PermissionsApi["getPermissionRequirements"]>;
}
export declare function createPermissions(
	configuration: Configuration,
): PermissionsNamespace;
export interface PlatformNamespace {
	getPlatformRequirements(
		opts?: RequestOptions,
	): ReturnType<PlatformApi["getPlatformRequirements"]>;
}
export declare function createPlatform(
	configuration: Configuration,
): PlatformNamespace;
export interface StorageNamespace {
	deleteObject(
		body: NonNullable<
			Parameters<StorageApi["deleteObject"]>[0]
		>["deleteObjectRequest"],
		opts?: RequestOptions,
	): ReturnType<StorageApi["deleteObject"]>;
	downloadFile(
		body: NonNullable<
			Parameters<StorageApi["downloadFile"]>[0]
		>["downloadRequest"],
		opts?: RequestOptions,
	): ReturnType<StorageApi["downloadFile"]>;
	getStorageCredentials(
		opts?: RequestOptions,
	): ReturnType<StorageApi["getStorageCredentials"]>;
	makeFilePublic(
		body: NonNullable<
			Parameters<StorageApi["makeFilePublic"]>[0]
		>["makePublicRequest"],
		opts?: RequestOptions,
	): ReturnType<StorageApi["makeFilePublic"]>;
	uploadFile(
		body: NonNullable<Parameters<StorageApi["uploadFile"]>[0]>["uploadRequest"],
		opts?: RequestOptions,
	): ReturnType<StorageApi["uploadFile"]>;
}
export declare function createStorage(
	configuration: Configuration,
): StorageNamespace;
export interface StripeConfigNamespace {
	archiveAllStripeConfig(
		body: NonNullable<
			Parameters<StripeConfigApi["archiveAllStripeConfig"]>[0]
		>["archiveAllInputBody"],
		opts?: RequestOptions,
	): ReturnType<StripeConfigApi["archiveAllStripeConfig"]>;
	getStripeConfigHistory(
		params: StripeConfigGetStripeConfigHistoryParams,
		opts?: RequestOptions,
	): ReturnType<StripeConfigApi["getStripeConfigHistory"]>;
	getStripeConfigStatus(
		body: NonNullable<
			Parameters<StripeConfigApi["getStripeConfigStatus"]>[0]
		>["stripeConfigRequest"],
		opts?: RequestOptions,
	): ReturnType<StripeConfigApi["getStripeConfigStatus"]>;
	pullStripeConfig(
		opts?: RequestOptions,
	): ReturnType<StripeConfigApi["pullStripeConfig"]>;
	updateStripeConfig(
		body: NonNullable<
			Parameters<StripeConfigApi["updateStripeConfig"]>[0]
		>["stripeConfigRequest"],
		opts?: RequestOptions,
	): ReturnType<StripeConfigApi["updateStripeConfig"]>;
	validateStripeConfig(
		body: NonNullable<
			Parameters<StripeConfigApi["validateStripeConfig"]>[0]
		>["stripeConfigRequest"],
		opts?: RequestOptions,
	): ReturnType<StripeConfigApi["validateStripeConfig"]>;
}
export declare function createStripeConfig(
	configuration: Configuration,
): StripeConfigNamespace;
export interface StripeNamespace {
	calculatePriceCost(
		params: StripeCalculatePriceCostParams,
		opts?: RequestOptions,
	): ReturnType<StripeApi["calculatePriceCost"]>;
	getMeterByID(
		params: StripeGetMeterByIDParams,
		opts?: RequestOptions,
	): ReturnType<StripeApi["getMeterByID"]>;
	getPriceByID(
		params: StripeGetPriceByIDParams,
		opts?: RequestOptions,
	): ReturnType<StripeApi["getPriceByID"]>;
	getProductByID(
		params: StripeGetProductByIDParams,
		opts?: RequestOptions,
	): ReturnType<StripeApi["getProductByID"]>;
	getStripeConfig(
		opts?: RequestOptions,
	): ReturnType<StripeApi["getStripeConfig"]>;
	getStripeConfigAdmin(
		opts?: RequestOptions,
	): ReturnType<StripeApi["getStripeConfigAdmin"]>;
	getStripeConfigSchema(
		opts?: RequestOptions,
	): ReturnType<StripeApi["getStripeConfigSchema"]>;
	listWebhooks(opts?: RequestOptions): ReturnType<StripeApi["listWebhooks"]>;
	config: StripeConfigNamespace;
}
export declare function createStripe(
	configuration: Configuration,
): StripeNamespace;
export interface TenantsInvitesNamespace {
	acceptInvite(
		body: NonNullable<
			Parameters<InvitesApi["acceptInvite"]>[0]
		>["acceptRequest"],
		opts?: RequestOptions,
	): ReturnType<InvitesApi["acceptInvite"]>;
	createInvite(
		body: NonNullable<
			Parameters<InvitesApi["createInvite"]>[0]
		>["createRequest"],
		opts?: RequestOptions,
	): ReturnType<InvitesApi["createInvite"]>;
}
export declare function createTenantsInvites(
	configuration: Configuration,
): TenantsInvitesNamespace;
export interface TenantsMembersNamespace {
	listTenantUsers(
		opts?: RequestOptions,
	): ReturnType<MembersApi["listTenantUsers"]>;
	removeTenantUser(
		body: NonNullable<
			Parameters<MembersApi["removeTenantUser"]>[0]
		>["deleteRequest"],
		opts?: RequestOptions,
	): ReturnType<MembersApi["removeTenantUser"]>;
	updateTenantUserRole(
		body: NonNullable<
			Parameters<MembersApi["updateTenantUserRole"]>[0]
		>["updateUserRoleRequest"],
		opts?: RequestOptions,
	): ReturnType<MembersApi["updateTenantUserRole"]>;
}
export declare function createTenantsMembers(
	configuration: Configuration,
): TenantsMembersNamespace;
export interface TenantsRolesNamespace {
	createRole(
		body: NonNullable<
			Parameters<RolesApi["createRole"]>[0]
		>["createRoleRequest"],
		opts?: RequestOptions,
	): ReturnType<RolesApi["createRole"]>;
	deleteRole(
		params: TenantsRolesDeleteRoleParams,
		opts?: RequestOptions,
	): ReturnType<RolesApi["deleteRole"]>;
	listRoleDefinitions(
		params: TenantsRolesListRoleDefinitionsParams,
		opts?: RequestOptions,
	): ReturnType<RolesApi["listRoleDefinitions"]>;
	listRoles(opts?: RequestOptions): ReturnType<RolesApi["listRoles"]>;
	updateRole(
		params: TenantsRolesUpdateRoleParams,
		opts?: RequestOptions,
	): ReturnType<RolesApi["updateRole"]>;
}
export declare function createTenantsRoles(
	configuration: Configuration,
): TenantsRolesNamespace;
export interface TenantsNamespace {
	createTenant(
		body: NonNullable<
			Parameters<TenantsApi["createTenant"]>[0]
		>["createTenantRequest"],
		opts?: RequestOptions,
	): ReturnType<TenantsApi["createTenant"]>;
	deleteTenant(opts?: RequestOptions): ReturnType<TenantsApi["deleteTenant"]>;
	getTenantByID(
		params: TenantsGetTenantByIDParams,
		opts?: RequestOptions,
	): ReturnType<TenantsApi["getTenantByID"]>;
	getTenantByStripeCustomerID(
		params: TenantsGetTenantByStripeCustomerIDParams,
		opts?: RequestOptions,
	): ReturnType<TenantsApi["getTenantByStripeCustomerID"]>;
	switchActiveTenant(
		body: NonNullable<
			Parameters<TenantsApi["switchActiveTenant"]>[0]
		>["switchActiveRequest"],
		opts?: RequestOptions,
	): ReturnType<TenantsApi["switchActiveTenant"]>;
	invites: TenantsInvitesNamespace;
	members: TenantsMembersNamespace;
	roles: TenantsRolesNamespace;
}
export declare function createTenants(
	configuration: Configuration,
): TenantsNamespace;
export interface Client {
	auth: AuthNamespace;
	database: DatabaseNamespace;
	email: EmailNamespace;
	permissions: PermissionsNamespace;
	platform: PlatformNamespace;
	storage: StorageNamespace;
	stripe: StripeNamespace;
	tenants: TenantsNamespace;
}
export declare function createClient(configuration: Configuration): Client;
