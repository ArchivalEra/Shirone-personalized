/**
 * Palette styles and design specs for Material 3 dynamic coloring.
 * Zero-dependency pure constants & normalizers.
 */

export const MC_STYLES = [
	"tonalSpot",
	"vibrant",
	"content",
	"expressive",
	"rainbow",
	"fruitSalad",
	"monochrome",
	"neutral",
	"fidelity",
] as const;
export type McStyle = (typeof MC_STYLES)[number];

export const MC_SPECS = ["2021", "2025"] as const;
export type McSpec = (typeof MC_SPECS)[number];

/** Normalize arbitrary style string (case-insensitive) to McStyle. */
export function normalizeMcStyle(v: unknown): McStyle {
	if (typeof v !== "string") return "tonalSpot";
	const clean = v.trim().toLowerCase();
	const match = MC_STYLES.find((s) => s.toLowerCase() === clean);
	return match ?? "tonalSpot";
}

export function isMcStyle(v: unknown): v is McStyle {
	if (typeof v !== "string") return false;
	const clean = v.trim().toLowerCase();
	return MC_STYLES.some((s) => s.toLowerCase() === clean);
}

export function isMcSpec(v: unknown): v is McSpec {
	return typeof v === "string" && (MC_SPECS as readonly string[]).includes(v);
}
