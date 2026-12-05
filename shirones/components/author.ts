import { getImage } from "astro:assets";
import type { MomentAuthor } from "@shirone-plugins/mixed-feed";
import { resolveImageAsset } from "@utils/asset-utils";
import { url } from "@utils/url-utils";
import { profileConfig } from "@/config";

let cachedAuthorPromise: Promise<MomentAuthor> | null = null;

export async function getMomentAuthor(): Promise<MomentAuthor> {
	if (cachedAuthorPromise) return cachedAuthorPromise;

	cachedAuthorPromise = (async () => {
		const avatarAsset = await resolveImageAsset(profileConfig.avatar ?? "");
		let avatar =
			typeof avatarAsset === "string" ? avatarAsset : avatarAsset.src;
		let avatarSrcset: string | undefined;
		let avatarWidth: number | undefined;
		let avatarHeight: number | undefined;
		if (typeof avatarAsset !== "string") {
			const candidates = await Promise.all(
				[64, 96].map(async (width) => ({
					width,
					image: await getImage({
						src: avatarAsset,
						width,
						format: "webp",
						quality: 72,
					}),
				})),
			);
			avatar = candidates[0].image.src;
			avatarSrcset = candidates
				.map(({ image, width }) => `${image.src} ${width}w`)
				.join(", ");
			avatarWidth = avatarAsset.width;
			avatarHeight = avatarAsset.height;
		}

		return {
			name: profileConfig.name,
			avatar,
			avatarSrcset,
			avatarWidth,
			avatarHeight,
			url: url("/about/"),
		};
	})();

	return cachedAuthorPromise;
}
