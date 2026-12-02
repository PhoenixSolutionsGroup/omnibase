"use server";

import { cookies } from "next/headers";

export async function fetchProjectSecretKey(branchId: string) {
	const cookieStore = await cookies();
	const cookieHeader = cookieStore
		.getAll()
		.map((cookie) => `${cookie.name}=${cookie.value}`)
		.join("; ");

	const apiUrl =
		process.env.NEXT_PUBLIC_MANAGED_HOSTING_API_URL || "http://localhost:8002";
	const response = await fetch(
		`${apiUrl}/api/v1/project_branches/${branchId}/api-service-key`,
		{
			method: "GET",
			headers: {
				Cookie: cookieHeader,
			},
			credentials: "include",
		},
	);

	if (!response.ok) {
		const error = await response.json();

		if (response.status === 403) {
			return {
				success: false,
				error: "You do not have permission to view the secret key",
			};
		}

		if (response.status === 404) {
			return {
				success: false,
				error: "Secret key not yet provisioned",
			};
		}

		return {
			success: false,
			error: error.message || "Failed to fetch secret key",
		};
	}

	const data = await response.json();

	return {
		success: true,
		serviceKey: data.api_service_key,
	};
}

export async function fetchDatabasePassword(branchId: string) {
	const cookieStore = await cookies();
	const cookieHeader = cookieStore
		.getAll()
		.map((cookie) => `${cookie.name}=${cookie.value}`)
		.join("; ");

	const apiUrl =
		process.env.NEXT_PUBLIC_MANAGED_HOSTING_API_URL || "http://localhost:8002";

	try {
		const response = await fetch(
			`${apiUrl}/api/v1/project_branches/${branchId}/database-password`,
			{
				method: "GET",
				headers: {
					Cookie: cookieHeader,
				},
				credentials: "include",
			},
		);

		if (!response.ok) {
			const error = await response.json();

			if (response.status === 403) {
				return {
					success: false,
					error: "You do not have permission to view the database password",
				};
			}

			if (response.status === 404) {
				return {
					success: false,
					error: "Database password not yet provisioned",
				};
			}

			return {
				success: false,
				error: error.message || "Failed to fetch database password",
			};
		}

		const data = await response.json();

		return {
			success: true,
			password: data.database_password,
		};
	} catch (error) {
		console.error("Error fetching database password:", error);
		return {
			success: false,
			error: "Failed to connect to the server",
		};
	}
}

export async function fetchAPIServiceKey(branchId: string) {
	const cookieStore = await cookies();
	const cookieHeader = cookieStore
		.getAll()
		.map((cookie) => `${cookie.name}=${cookie.value}`)
		.join("; ");

	const apiUrl =
		process.env.NEXT_PUBLIC_MANAGED_HOSTING_API_URL || "http://localhost:8002";

	try {
		const response = await fetch(
			`${apiUrl}/api/v1/project_branches/${branchId}/api-service-key`,
			{
				method: "GET",
				headers: {
					Cookie: cookieHeader,
				},
				credentials: "include",
			},
		);

		if (!response.ok) {
			const error = await response.json();

			if (response.status === 403) {
				return {
					success: false,
					error: "You do not have permission to view the API service key",
				};
			}

			if (response.status === 404) {
				return {
					success: false,
					error: "API service key not yet provisioned",
				};
			}

			return {
				success: false,
				error: error.message || "Failed to fetch API service key",
			};
		}

		const data = await response.json();

		return {
			success: true,
			apiServiceKey: data.api_service_key,
		};
	} catch (error) {
		console.error("Error fetching API service key:", error);
		return {
			success: false,
			error: "Failed to connect to the server",
		};
	}
}
