import assert from "node:assert/strict";
import test from "node:test";
import {
	albumPhotoSourceKey,
	isLifeAlbumEntry,
} from "../../src/utils/album-life-rules.ts";

const life = {
	enable: true,
	title: "Life",
	description: "Life photos",
	excludeEncrypted: true,
};

test("only explicit gallery entries join Life", () => {
	assert.equal(isLifeAlbumEntry({ gallery: true }, life), true);
	assert.equal(isLifeAlbumEntry({ gallery: false }, life), false);
	assert.equal(isLifeAlbumEntry({}, life), false);
});

test("encrypted entries stay out of Life by default", () => {
	assert.equal(
		isLifeAlbumEntry({ gallery: true, password: "secret" }, life),
		false,
	);
	assert.equal(
		isLifeAlbumEntry({ gallery: true, encrypted: true }, life),
		false,
	);
});

test("source keys normalize remote URLs and relative post paths", () => {
	assert.equal(
		albumPhotoSourceKey("https://IMG.Eirayun.top/photo.webp?width=800#view"),
		"img.eirayun.top/photo.webp",
	);
	assert.equal(
		albumPhotoSourceKey("../images/photo.webp?size=2", "content/posts/trip"),
		"content/posts/images/photo.webp",
	);
	assert.equal(
		albumPhotoSourceKey("/images/photo.webp#hero"),
		"/images/photo.webp",
	);
});
