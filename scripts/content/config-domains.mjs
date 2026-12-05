/**
 * 配置覆盖层的领域登记表：内容仓 `config/<file>.yaml` -> 主题配置领域 -> 该领域的 TS 类型。
 *
 * 校验不写第二套 schema，而是把用户 YAML 生成成带类型标注的 TS 再交给 `tsc`：
 * `src/types/*Config.ts` 已经是配置契约的唯一真源，另立 Zod/JSON Schema 只会漂移。
 * 生成物的类型标注让「拼错的键」「越界的枚举」「填错的类型」全部变成带
 * 「Did you mean ...?」提示的编译错误。
 *
 * 新增一个可外置的配置领域：在下表补一行即可，无需改动生成器。
 */

/** 内容仓中存放配置覆盖的目录名。 */
export const CONFIG_DIRECTORY = "config";

/** 页脚自定义 HTML：内容仓路径 -> 代码仓路径（原样拷贝，不参与 YAML 合并）。 */
export const FOOTER_HTML_SOURCE = "footer.html";
export const FOOTER_HTML_TARGET = "shirones/config/FooterConfig.html";

/** 生成物落点。 */
export const GENERATED_CONFIG_FILE = "shirones/user/user-config.ts";

/**
 * @typedef {object} ConfigDomain
 * @property {string} key      `withUserConfig(key, ...)` 使用的领域名
 * @property {string} file     内容仓 `config/` 下的文件基名（kebab-case）
 * @property {string} type     该领域的 TS 类型名
 * @property {string} module   类型所在模块
 * @property {boolean} [partial] 是否允许部分覆盖（默认 true；navBar 用整体替换的专用类型）
 */

/** @type {readonly ConfigDomain[]} */
export const CONFIG_DOMAINS = Object.freeze([
	{ key: "site", file: "site", type: "SiteConfig", module: "shirones/types/config.ts" },
	{
		key: "permalink",
		file: "permalink",
		type: "PermalinkConfig",
		module: "shirones/types/permalinkConfig.ts",
	},
	{
		key: "profile",
		file: "profile",
		type: "ProfileConfig",
		module: "shirones/types/config.ts",
	},
	{
		key: "license",
		file: "license",
		type: "LicenseConfig",
		module: "shirones/types/config.ts",
	},
	{
		key: "expressiveCode",
		file: "expressive-code",
		type: "ExpressiveCodeConfig",
		module: "shirones/types/config.ts",
	},
	{
		key: "announcement",
		file: "announcement",
		type: "AnnouncementConfig",
		module: "shirones/types/announcementConfig.ts",
	},
	{
		key: "postList",
		file: "post-list",
		type: "PostListConfig",
		module: "shirones/types/postListConfig.ts",
	},
	{
		key: "article",
		file: "article",
		type: "ArticleConfig",
		module: "shirones/types/articleConfig.ts",
	},
	{
		key: "comment",
		file: "comment",
		type: "CommentConfig",
		module: "shirones/types/commentConfig.ts",
	},
	{
		key: "contextMenu",
		file: "context-menu",
		type: "ContextMenuConfig",
		module: "shirones/types/contextMenuConfig.ts",
	},
	{ key: "fab", file: "fab", type: "FabConfig", module: "shirones/types/fabConfig.ts" },
	{
		key: "sidebar",
		file: "sidebar",
		type: "SidebarConfig",
		module: "shirones/types/sidebarConfig.ts",
	},
	{
		key: "footer",
		file: "footer",
		type: "FooterConfig",
		module: "shirones/types/footerConfig.ts",
	},
	{
		key: "imageBloom",
		file: "image-bloom",
		type: "ImageBloomConfig",
		module: "shirones/types/imageBloomConfig.ts",
	},
	{
		key: "skills",
		file: "skills",
		type: "SkillsConfig",
		module: "shirones/types/skillsConfig.ts",
	},
	{
		key: "projects",
		file: "projects",
		type: "ProjectsConfig",
		module: "shirones/types/projectsConfig.ts",
	},
	{
		key: "timeline",
		file: "timeline",
		type: "TimelineConfig",
		module: "shirones/types/timelineConfig.ts",
	},
	{
		key: "devices",
		file: "devices",
		type: "DevicesConfig",
		module: "shirones/types/devicesConfig.ts",
	},
	{
		key: "games",
		file: "games",
		type: "GamesConfig",
		module: "shirones/types/gamesConfig.ts",
	},
	{
		key: "music",
		file: "music",
		type: "MusicConfig",
		module: "shirones/types/musicConfig.ts",
	},
	{
		key: "anime",
		file: "anime",
		type: "AnimeConfig",
		module: "shirones/types/animeConfig.ts",
	},
	{
		key: "font",
		file: "font",
		type: "FontConfig",
		module: "shirones/types/fontConfig.ts",
	},
	{
		key: "llms",
		file: "llms",
		type: "LlmsConfig",
		module: "shirones/types/llmsConfig.ts",
	},
	{
		key: "umami",
		file: "umami",
		type: "UmamiConfig",
		module: "shirones/types/umamiConfig.ts",
	},
	{
		key: "about",
		file: "about",
		type: "AboutConfig",
		module: "shirones/types/aboutConfig.ts",
	},
	{
		key: "friends",
		file: "friends",
		type: "FriendsConfig",
		module: "shirones/types/friendsConfig.ts",
	},
	{
		key: "moments",
		file: "moments",
		type: "MomentsConfig",
		module: "shirones/types/momentsConfig.ts",
	},
	{
		key: "albums",
		file: "albums",
		type: "AlbumsConfig",
		module: "shirones/types/albumsConfig.ts",
	},
	{
		key: "compass",
		file: "compass",
		type: "CompassConfig",
		module: "shirones/types/compassConfig.ts",
	},
	{
		key: "i18n",
		file: "i18n",
		type: "I18nConfig",
		module: "shirones/types/i18nConfig.ts",
	},
	{
		key: "series",
		file: "series",
		type: "SeriesConfig",
		module: "shirones/types/seriesConfig.ts",
	},
	{
		// 导航项要引用 LinkPresets 并调用 i18n()，无法用「默认值 ⊕ 覆盖」表达，
		// 因此走整体替换的中间形态，由 resolveNavBarLinks() 在代码仓侧还原。
		key: "navBar",
		file: "nav-bar",
		type: "NavBarConfigOverride",
		module: "shirones/types/navBarConfig.ts",
		partial: false,
	},
]);

/** 文件基名 -> 领域。 */
export const DOMAIN_BY_FILE = Object.freeze(
	Object.fromEntries(CONFIG_DOMAINS.map((domain) => [domain.file, domain])),
);
