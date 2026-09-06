/**
 * 个人设备展示页数据源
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
		id: "custom-workstation-pc",
		name: "DIY 主力工作站",
		brand: "Custom DIY",
		category: "desk",
		status: "active",
		specs: "R9 3900X / RTX 4060 / 32G DDR4 / 盘位未知",
		specDetails: [
			{ key: "cpu", label: "CPU", value: "AMD Ryzen 9 3900X (12C / 24T)" },
			{ key: "gpu", label: "显卡", value: "NVIDIA GeForce RTX 4060" },
			{ key: "ram", label: "内存", value: "32GB DDR4" },
			{ key: "storage", label: "存储", value: "未知容量混合存储阵列" },
			{ key: "year", label: "组装年份", value: "2020 年" },
		],
		description:
			"2020 年亲自组装的生产力与代码主力台式机，服役至今性能依旧给力。",
		icon: "material-symbols:desktop-windows-outline-rounded",
		featured: true,
		year: "2020",
	},
	{
		id: "oneplus-13",
		name: "一加 13 (OnePlus 13)",
		brand: "OnePlus",
		category: "mobile",
		status: "active",
		specs: "骁龙 8 至尊版 / 12GB + 256GB",
		specDetails: [
			{
				key: "soc",
				label: "处理器",
				value: "高通骁龙 8 至尊版 (Snapdragon 8 Elite)",
			},
			{ key: "ram", label: "运行内存", value: "12GB LPDDR5X" },
			{ key: "storage", label: "机身存储", value: "256GB UFS 4.0" },
			{ key: "purchase", label: "购入时间", value: "2025 年 1 月" },
		],
		description: "2025 年 1 月购入的随身主力旗舰手机，性能与续航表现全面到位。",
		icon: "material-symbols:phone-iphone",
		featured: true,
		year: "2025",
	},
	{
		id: "hp-probook-440-g6",
		name: "HP ProBook 440 G6",
		brand: "HP",
		category: "desk",
		status: "active",
		specs: "14 英寸 / 商务便携笔记本",
		specDetails: [
			{ key: "brand", label: "系列", value: "惠普 ProBook 商务系列" },
			{ key: "display", label: "屏幕", value: "14 英寸 FHD" },
			{ key: "year", label: "购入年份", value: "2019 年" },
		],
		description:
			"2019 年服役至今的轻薄商务本，移动办公与外出随身的主力备用本。",
		icon: "material-symbols:laptop-mac-rounded",
		featured: false,
		year: "2019",
	},
	{
		id: "pixel-6-pro",
		name: "Google Pixel 6 Pro",
		brand: "Google",
		category: "mobile",
		status: "archived",
		specs: "Tensor G1 / 深度硬砖 ⚠️",
		specDetails: [
			{ key: "soc", label: "SoC", value: "Google Tensor G1" },
			{ key: "year", label: "购入年份", value: "2023 年" },
			{ key: "status", label: "当前状态", value: "彻底硬砖 (已退役)" },
			{
				key: "cause",
				label: "死因",
				value: "防回滚机制 (Anti-rollback) 缺陷 + 切 Slot A",
			},
		],
		description:
			"2023 年购入，现已彻底成砖并光荣退役。⚠️ 避雷警告：得益于谷歌有缺陷的防回滚机制以及个人无法控制的好奇心，从 Slot B 切换到 Slot A 老系统后直接永久深度死锁成砖。谷歌官方 Issue Tracker 把这个恶性砖机 bug 挂了快一年至今未修。",
		icon: "material-symbols:phone-android-rounded",
		featured: false,
		year: "2023",
	},
];
