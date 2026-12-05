/* tslint:disable */
/* eslint-disable */
import {
	V1AuthApi,
	V1ConfigurationApi,
	V1DatabaseApi,
	V1PermissionsApi,
	V1StorageApi,
	V1StripeApi,
	V1TenantsInvitesApi,
	V1TenantsLifecycleApi,
	V1TenantsRolesApi,
	V1TenantsUsersApi,
} from "./apis/index";
import { Configuration, type ConfigurationParameters } from "./runtime";

export class V1Client {
	readonly auth: V1AuthApi;
	readonly configuration: V1ConfigurationApi;
	readonly database: V1DatabaseApi;
	readonly permissions: V1PermissionsApi;
	readonly storage: V1StorageApi;
	readonly stripe: V1StripeApi;
	readonly tenants: {
		readonly invites: V1TenantsInvitesApi;
		readonly lifecycle: V1TenantsLifecycleApi;
		readonly roles: V1TenantsRolesApi;
		readonly users: V1TenantsUsersApi;
	};

	constructor(config: Configuration | ConfigurationParameters = {}) {
		const configuration =
			config instanceof Configuration ? config : new Configuration(config);
		this.auth = new V1AuthApi(configuration);
		this.configuration = new V1ConfigurationApi(configuration);
		this.database = new V1DatabaseApi(configuration);
		this.permissions = new V1PermissionsApi(configuration);
		this.storage = new V1StorageApi(configuration);
		this.stripe = new V1StripeApi(configuration);
		this.tenants = {
			invites: new V1TenantsInvitesApi(configuration),
			lifecycle: new V1TenantsLifecycleApi(configuration),
			roles: new V1TenantsRolesApi(configuration),
			users: new V1TenantsUsersApi(configuration),
		};
	}
}
