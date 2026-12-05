import { userConfigOverrides } from "./user-config.ts";

function isPlainObject(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function deepMerge(base: unknown, override: unknown): unknown {
	if (!isPlainObject(base) || !isPlainObject(override)) return override;

	const merged: Record<string, unknown> = { ...base };
	for (const [key, value] of Object.entries(override)) {
		merged[key] = key in base ? deepMerge(base[key], value) : value;
	}
	return merged;
}

export function withUserConfig<T>(domain: string, defaults: T): T {
	const override = userConfigOverrides[domain];
	if (override === undefined) return defaults;
	return deepMerge(defaults, override) as T;
}

export function getUserConfig(domain: string): unknown {
	return userConfigOverrides[domain];
}
