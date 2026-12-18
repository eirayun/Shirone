import { createHash } from "node:crypto";
import I18nKey from "@i18n/i18nKey";
import { collectLifeAlbum } from "@utils/album-life";
import { scanVisibleAlbums } from "@utils/album-scanner";
import { resolveI18nText } from "@utils/i18n-utils";
import { cityOfLocation } from "@utils/photo-display";
import { albumsConfig } from "@/config/albumsConfig";
import type { AlbumGroup, AlbumPhoto } from "@/types/album";

/** A photo in the unified library, flattened out of albums and blog content. */
export interface LibraryPhoto extends AlbumPhoto {
	/** Stable permalink segment for `/albums/<slug>/`. */
	slug: string;
	/** Derived display grouping (city part of location, then first tag, then album). */
	category: string;
	albumId: string;
	albumTitle: string;
}

export interface PhotoCategory {
	name: string;
	count: number;
	cover: string;
	latestDate: string;
}

export interface PhotoLibrary {
	photos: LibraryPhoto[];
	categories: PhotoCategory[];
}

function categoryOf(photo: AlbumPhoto, albumTitle: string): string {
	return cityOfLocation(photo.location) || photo.tags[0]?.trim() || albumTitle;
}

function slugOf(photo: AlbumPhoto): string {
	const date = /^\d{4}-\d{2}-\d{2}$/.test(photo.date ?? "")
		? (photo.date as string).replaceAll("-", "")
		: "undated";
	const digest = createHash("sha1")
		.update(`${photo.id}|${photo.src}`)
		.digest("hex")
		.slice(0, 6);
	return `${date}-${digest}`;
}

async function loadLifeAlbum(): Promise<AlbumGroup | undefined> {
	if (!albumsConfig.life.enable) return undefined;
	return collectLifeAlbum({
		title: resolveI18nText(albumsConfig.life.title, I18nKey.albumLife),
		description: resolveI18nText(
			albumsConfig.life.description,
			I18nKey.albumLifeBanner,
		),
	});
}

function flatten(albums: AlbumGroup[]): LibraryPhoto[] {
	const photos: LibraryPhoto[] = [];
	const seen = new Set<string>();
	for (const album of albums) {
		// Password-protected albums never expose photos on the public wall.
		if (album.password) continue;
		for (const photo of album.photos) {
			const key = photo.src.trim();
			if (seen.has(key)) continue;
			seen.add(key);
			photos.push({
				...photo,
				slug: slugOf(photo),
				category: categoryOf(photo, album.title),
				albumId: album.id,
				albumTitle: album.title,
			});
		}
	}
	return photos;
}

function buildCategories(photos: LibraryPhoto[]): PhotoCategory[] {
	const groups = new Map<string, LibraryPhoto[]>();
	for (const photo of photos) {
		const list = groups.get(photo.category);
		if (list) list.push(photo);
		else groups.set(photo.category, [photo]);
	}
	return [...groups.entries()]
		.map(([name, list]) => ({
			name,
			count: list.length,
			cover: list[0]?.src ?? "",
			latestDate: list[0]?.date ?? "",
		}))
		.sort(
			(a, b) =>
				b.count - a.count ||
				b.latestDate.localeCompare(a.latestDate) ||
				a.name.localeCompare(b.name),
		);
}

async function buildPhotoLibrary(): Promise<PhotoLibrary> {
	const lifeAlbum = await loadLifeAlbum();
	const albums = [
		...(lifeAlbum ? [lifeAlbum] : []),
		...scanVisibleAlbums().filter((album) => album.id !== "life"),
	];
	const photos = flatten(albums).sort(
		(a, b) =>
			(b.date ?? "").localeCompare(a.date ?? "") ||
			a.title?.localeCompare(b.title ?? "") ||
			(a.src ?? "").localeCompare(b.src ?? ""),
	);
	return { photos, categories: buildCategories(photos) };
}

let cached: Promise<PhotoLibrary> | undefined;

/** Build (once per process) the unified photo library used by the album pages. */
export function getPhotoLibrary(): Promise<PhotoLibrary> {
	cached ??= buildPhotoLibrary();
	return cached;
}
