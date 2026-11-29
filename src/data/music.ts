import type { TrackDescriptor } from "@/types/musicConfig";

/**
 * 侧栏音乐本地曲目数据源。
 * 遵循「零额外负担」原则：配置与数据解耦，此处专用于管理本地曲目列表。
 *
 * 添加曲目：在 musicTracks 中追加一项即可：
 * - id: 唯一标识
 * - title: 曲目标题
 * - artist: 艺术家（可选）
 * - cover: 封面图地址（可选；推荐相对 /src，亦支持 /public 或绝对 URL）
 * - source: 音频文件地址（相对 /public 或绝对 URL）
 * - duration: 曲目时长（秒，可选）
 */
export const musicTracks: readonly TrackDescriptor[] = [
	{
		id: "sakura",
		title: "樱花樱花想见你",
		artist: "优十先生",
		cover: "assets/music/cover/sakura.webp",
		source: "/assets/music/url/sakura.mp3",
		duration: 241,
	},
	{
		id: "future",
		title: "To see the future",
		artist: "楠木ともり",
		cover: "assets/music/cover/future.webp",
		source: "/assets/music/url/future.mp3",
		duration: 253,
	},
];
