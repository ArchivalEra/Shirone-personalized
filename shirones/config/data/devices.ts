/**
 * 个人设备展示页数据源（示例模板）
 * 行为与分类规则由 config/devices.yaml 控制
 */

export type DeviceStatus = "active" | "backup" | "archived" | "wishlist";

export interface DeviceSpecItem {
	key: string;
	label: string;
	value: string;
}

export interface DeviceItem {
	enable?: boolean;
	id: string;
	name: string;
	brand: string;
	category: string;
	status: DeviceStatus;
	specs: string;
	specDetails?: DeviceSpecItem[];
	description: string;
	image?: string;
	icon?: string;
	link?: string;
	featured?: boolean;
	year?: string;
}

export const devicesData: DeviceItem[] = [
	{
		id: "demo-workstation",
		name: "开发工作站（示例）",
		brand: "Custom Build",
		category: "desk",
		status: "active",
		specs: "Desktop Workstation / Linux",
		specDetails: [
			{ key: "os", label: "系统", value: "Linux Desktop" },
			{ key: "editor", label: "编辑器", value: "VS Code / Neovim" },
		],
		description: "用于日常前端构建、样式调试与自动化测试的主力开发环境示例。",
		icon: "material-symbols:desktop-windows-outline-rounded",
		featured: true,
		year: "2026",
	},
	{
		id: "demo-laptop",
		name: "便携开发本（示例）",
		brand: "Generic",
		category: "mobile",
		status: "backup",
		specs: "14 英寸 / 移动调试",
		specDetails: [
			{ key: "display", label: "屏幕", value: "14 英寸 FHD" },
		],
		description: "轻量移动开发与浏览器响应式视口预览测试设备示例。",
		icon: "material-symbols:laptop-mac-rounded",
		featured: false,
		year: "2026",
	},
];
