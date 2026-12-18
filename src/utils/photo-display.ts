/**
 * Client-safe display helpers shared by the album pages and PhotoHub.
 * Keep this module free of node:* and astro:* imports so it can ship to the browser.
 */
export interface PhotoTitleSource {
	title?: string;
	alt?: string;
	albumTitle?: string;
}

export interface PhotoCitySource {
	location?: string;
	category?: string;
}

/** City part of a photo location (`浙江 · 杭州` → `浙江`). */
export function cityOfLocation(location?: string): string {
	return location?.split("·")[0]?.trim() ?? "";
}

/** Display title used on cards, the detail page and the timeline. */
export function photoTitle(photo: PhotoTitleSource): string {
	return photo.title || photo.alt || photo.albumTitle || "";
}

/** City used for timeline badges and stats, falling back to the derived category. */
export function photoCity(photo: PhotoCitySource): string {
	return cityOfLocation(photo.location) || photo.category || "";
}
