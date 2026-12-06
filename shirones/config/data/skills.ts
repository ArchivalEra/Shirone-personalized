/**
 * 技能图谱数据源（示例模板）
 * 用于 /skills/ 页面展示
 */

export type SkillLevel = "beginner" | "intermediate" | "advanced" | "expert";

export interface SkillItem {
	enable?: boolean;
	name: string;
	description?: string;
	icon?: string;
	category: string;
	level: SkillLevel;
}

export const skillsData: SkillItem[] = [
	{
		name: "Astro",
		description:
			"静态站点生成、内容集合 Schema 与岛屿架构（Islands Architecture）编排。",
		icon: "simple-icons:astro",
		category: "software",
		level: "advanced",
	},
	{
		name: "Svelte 5",
		description:
			"Runes 响应式交互组件、轻量化客户端状态管理与主题设置面板。",
		icon: "simple-icons:svelte",
		category: "software",
		level: "advanced",
	},
	{
		name: "TypeScript",
		description:
			"类型安全的配置覆盖层、插件协议约束与构建期数据管线。",
		icon: "simple-icons:typescript",
		category: "software",
		level: "advanced",
	},
	{
		name: "Material 3 Expressive",
		description:
			"HCT 动态色盘、Surface 层级、圆角 Token 与动效细节微调。",
		icon: "material-symbols:palette-outline-rounded",
		category: "design",
		level: "intermediate",
	},
];
