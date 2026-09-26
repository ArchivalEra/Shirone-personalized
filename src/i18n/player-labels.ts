// 播放器表面的标签桥接：把站点词典投影成 @shirone-plugins/mellow-player 需要的一组
// 文案。插件自身不持有任何用户可见字符串，缺一个键它就会在构建期拒绝安装（并在控制台
// 列出缺了哪些键），所以这里是一处必须完整的边界。
//
// 形状在本地声明而**不从插件包导入类型**：`src/i18n/` 会随 npm 包发到用户项目，而
// `@shirone-plugins/*` 只是本源仓库的开发期 link 依赖，用户项目里并不存在——一旦在
// 这里 import 它，包模式的 `astro check` 就会解析失败（见 docs/packaging-contract.md）。
// 两份声明是否一致由 tests/utils/player-labels.test.mjs 对着插件产物核对。
import I18nKey from "./i18nKey.ts";
import { i18n } from "./translation.ts";

/** 与插件 `PlayerLabels` 逐键对应的形状；改动插件时必须同步这里。 */
export interface PlayerLabelSet {
	play: string;
	pause: string;
	mute: string;
	unmute: string;
	seek: string;
	volume: string;
	rate: string;
	fullscreen: string;
	exitFullscreen: string;
	loading: string;
	error: string;
	diagnostics: string;
	engine: string;
	engineNative: string;
	engineMellow: string;
	requests: string;
	transferred: string;
	hardware: string;
	hardwareEnabled: string;
	hardwareDisabled: string;
	startup: string;
	seekLatency: string;
}

export const playerLabels: PlayerLabelSet = {
	play: i18n(I18nKey.playerPlay),
	pause: i18n(I18nKey.playerPause),
	mute: i18n(I18nKey.playerMute),
	unmute: i18n(I18nKey.playerUnmute),
	seek: i18n(I18nKey.playerSeek),
	volume: i18n(I18nKey.playerVolume),
	rate: i18n(I18nKey.playerRate),
	fullscreen: i18n(I18nKey.playerFullscreen),
	exitFullscreen: i18n(I18nKey.playerExitFullscreen),
	loading: i18n(I18nKey.playerLoading),
	error: i18n(I18nKey.playerError),
	diagnostics: i18n(I18nKey.playerDiagnostics),
	engine: i18n(I18nKey.playerEngine),
	engineNative: i18n(I18nKey.playerEngineNative),
	engineMellow: i18n(I18nKey.playerEngineMellow),
	requests: i18n(I18nKey.playerRequests),
	transferred: i18n(I18nKey.playerTransferred),
	hardware: i18n(I18nKey.playerHardware),
	hardwareEnabled: i18n(I18nKey.playerHardwareEnabled),
	hardwareDisabled: i18n(I18nKey.playerHardwareDisabled),
	startup: i18n(I18nKey.playerStartup),
	seekLatency: i18n(I18nKey.playerSeekLatency),
};
