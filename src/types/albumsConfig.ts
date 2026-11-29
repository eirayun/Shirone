import type { PageMeta } from "./pageMeta.ts";

export interface AlbumLifeConfig {
	enable: boolean;
	title: string;
	description: string;
	excludeEncrypted: boolean;
}

export interface AlbumsConfig extends PageMeta {
	life: AlbumLifeConfig;
}
