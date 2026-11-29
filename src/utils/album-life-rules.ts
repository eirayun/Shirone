import path from "node:path";
import type { AlbumLifeConfig } from "@/types/albumsConfig";

export type LifeGalleryMetadata = {
	gallery?: boolean;
	password?: string;
	encrypted?: boolean;
};

export function isLifeAlbumEntry(
	data: LifeGalleryMetadata,
	life: AlbumLifeConfig,
): boolean {
	if (data.gallery !== true) return false;
	if (data.encrypted) return false;
	return !(life.excludeEncrypted && data.password);
}

export function albumPhotoSourceKey(src: string, basePath = ""): string {
	const value = src.trim();
	if (/^https?:\/\//i.test(value)) {
		const url = new URL(value);
		return `${url.host.toLowerCase()}${url.pathname}`;
	}
	const cleanValue = value.split(/[?#]/, 1)[0] ?? value;
	if (cleanValue.startsWith("/")) return cleanValue;
	return path.posix
		.normalize(path.posix.join(basePath.replaceAll(path.sep, "/"), cleanValue))
		.replace(/^\.\//, "");
}
