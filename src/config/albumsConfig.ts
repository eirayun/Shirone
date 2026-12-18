import type { AlbumsConfig } from "../types/albumsConfig.ts";
import { withUserConfig } from "../utils/config-overlay.ts";

export const albumsConfig: AlbumsConfig = withUserConfig("albums", {
	enable: true,
	title: "$t:albums",
	description: "$t:albumsBanner",
	// 由 gallery: true 的文章与 Moments 自动汇总成的 Life 照片集，并入 /albums/ 聚合页。
	life: {
		enable: true,
		title: "$t:albumLife",
		description: "$t:albumLifeBanner",
		// 仅收录显式设置 gallery: true 的文章和 Moments。
		// 默认排除加密内容，避免把需要密码的图片汇总进公开照片集。
		excludeEncrypted: true,
	},
});
