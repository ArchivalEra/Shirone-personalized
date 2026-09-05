/**
 * 技能图谱数据源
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
		name: "与LLM大模型们是低山臭水遇同襟的关系",
		description: "互相兜底，臭味相投。在代码重构、踩坑排雷、深夜改 Bug 的泥潭里同舟共济，掌握了抹了开塞露般的驱使手段与默契配合。",
		icon: "material-symbols:smart-toy-outline-rounded",
		category: "automation",
		level: "expert",
	},
	{
		name: "Rust",
		description: "初初能写。主要在 isui.ren-heart 与 Policy-Gateway 中使用，在借用检查器与编译器的无情鞭策下写出能稳定跑起来的异步网络服务与网关。",
		icon: "simple-icons:rust",
		category: "software",
		level: "beginner",
	},
	{
		name: "电焊",
		description: "金属构件手工电弧焊接与钢材拼装，弧光闪烁间解决纯机械与金属结构的物理成型与承重固定。",
		icon: "material-symbols:flash-on-rounded",
		category: "hardware",
		level: "intermediate",
	},
	{
		name: "焊电路板",
		description: "PCB 贴片元器件焊接、直插器件焊接与飞线排障调试。手持烙铁和风枪，物理修复电路缺陷与硬件打样。",
		icon: "material-symbols:memory-rounded",
		category: "hardware",
		level: "intermediate",
	},
	{
		name: "电气线路设计",
		description: "电气原理规划、强弱电布线、供配电保护与二次回路设计，确保设备可靠供电、杜绝短路隐患。",
		icon: "material-symbols:electric-bolt-rounded",
		category: "hardware",
		level: "intermediate",
	},
	{
		name: "机械设计",
		description: "机构设计、公差配合与三维结构建模，设计兼顾加工可行性与物理强度的机械构件。",
		icon: "material-symbols:settings-rounded",
		category: "hardware",
		level: "intermediate",
	},
	{
		name: "自动化数据流转",
		description: "2026/5 之前的核心科技树（全心全意为看黄片服务）：利用 GitHub Actions 编排全自动流水线，将 OneDrive 1000G 资源全自动搬迁至 Google Drive，并融合避开各类 TOS 审查与封控的小巧思。",
		icon: "simple-icons:githubactions",
		category: "automation",
		level: "expert",
	},
];
