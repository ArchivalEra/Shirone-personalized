---
title: "Mud Princeeeeess!"
published: 2026-09-15
description: "Hi3798MV310 从 aarch64 主线 tick 饥饿泥潭到 vendor 4.4.35 绝地反击，再到 WS73 星闪 SLE / BLE 双模打通的十六天全记录。"
category: "折腾"
tags: ["Hi3798MV310", "海思", "Linux", "内核", "星闪", "WS73", "折腾"]
lang: zh_CN
---

# Mud Princeeeeess!


---

## 序章：卧沙练习时长2天半（8/1 ~ 8/15）

故事的起点不是这块板子，是它的弟弟。

七月底到八月初，我和 Gemini 师傅在 **Hi3798MV300** 上度过了"无尽骚操作"的一周多：刷 vendor 底座、折腾启动链、植入 cloudflared 让它突破运营商的无限 NAT——那是另一篇博客的内容，这里只立个flag。总之等尘埃落定，**mv300 成了家里唯一一台跑着完整主线内核、自带 TUN 的 ARM64 小服务器**。

而这篇的主角，**Hi3798MV310**——mv300 的同门师弟，四核 A53，GIC-400——是在七月底那波操作里顺手拿到手的。七月底我给它刷了系统：内核用 histb 论坛大佬编好的 4.4.35（2025 年 11 月的版本，WiFi 这类驱动都是现成的，这个后来救了我一命），rootfs 是我自己编的 Debian 11。系统本身能跑，但它之于我，和所有海思机顶盒之于搞机的人一样：**一块性能尚可、生态死透、不能就这么算了的板子。**

八月中旬之前，它在干一件和"搞机"毫无关系的事：**卧沙**。

我把它挂在公司一台路由器后面，吃着路由器端口转发送来的公网 IPv4 和 IPv6 红利，拿它做 H2O 反代——甚至用它摸进中国电信的智能网关管理页来设置端口转发白嫖动态ipv4。从 cloudflare tunnel 到自己配 DDNS 域名，全是大半夜没人的时候干的。那三天它不是开发板，是跳板机。

8 月 16 日，我把它从路由器后面拔了下来。

**服役结束，泥潭开始。**

顺带一提，前一周我在另一块 mv300 上美美地部署了 Debian 13 + CachyOS 7.2 内核——那是给后来的星闪双端实验准备的对端机。

---

## 第一幕：泥潭（8/16 ~ 8/25，aarch64 主线）

### 1.1 目标与武器库

目标朴素而宏大：**给 mv310 跑通主线 Linux（aarch64）**。vendor 的 4.4 内核是死的生态，主线才是活水——理论上，跑通主线，这块四核 A53 就能以现代内核的姿态活下去。

我手里的武器库在这十天里逐步成型：

- **零写 eMMC 的 RAM 启动链**：`fastboot → l-loader → TF-A BL31 → U-Boot → booti`，全程内存里跑，产物按"名字-md5"永久归档。绝不碰 eMMC——U-Boot 的 `reset` 命令曾经让盒子彻底无声，从此物理断电复位是铁律。
- **串口不说谎原则**：一切以串口日志为准。
- **AI 结对**：这一整场战役，是我和我的 AI 一起打的。它读内核源码、写实验镜像、分析串口日志；我下判断、救场、在它钻牛角尖时把它拽回来。后面会讲这种工作方式有多重要。

然后，第一口泥就来了。

### 1.2 静默污染：第一课

Day 1 冻结启动链的当晚，出了个诡异的事：前一天还好的镜像，突然没有串口输出了。

排查半天，发现不是板子的问题，是**构建环境的问题**：非交互环境下 kconfig 的提问会静默失败，`CONFIG_SERIAL_AMBA_PL011` 和 `CONFIG_CMDLINE` 被无声清掉——镜像"构建成功"，串口驱动没了。半天时间丢在"探针污染"的误判里。

从此立下铁律：`olddefconfig </dev/null` + 逐项 grep 验收。**这个坑后面还会以别的形态回来。**

### 1.3 GIC 三连：两次误读，一次真相

Day 3 是 SGI 判决日，也是自摆乌龙日。

**误读一**：我把 `0xF1001104`（ISENABLER1）当成 ISENABLER0 读，得出"SGI 从未使能"的结论——真身在 `0xF1001100`。寄存器地图背错了。

**误读二**：把 GICC_BPR 当成 HPPIR 看位域，得出"中断到了 CPU interface 却没人取"的结论——寄存器语义张冠李戴。

撤回这两个误读的同一天，真正的怪物现形了：**向 `GICD_CTLR` 的 bit1 写入 1，板子当场挂死**——`v1` 镜像写 `0x3` 后 boot 死在 `time_init`，回退到 `0x1` 的 `v2` 才第一次看到 `Run /init`。

```
v1  GICD_CTLR = 0x3   写入即死，boot 卡死在 time_init，串口静默
v2  GICD_CTLR = 0x1   Run /init   ← 十六天里第一次
```

同一个 GIC-400，mv300 上这些操作都是家常便饭。**这是这块 SoC 的硬件差异，不是内核的 bug。** 当时就隐约意识到了，但还没意识到这意味深长。

### 1.4 心跳：CPU 活着，控制台死了

Day 4 做了个极简隔离实验：在死亡点前后各放一条打印（`R-BEFORE` / `AFTER`）。`devmem` 读 `0xF1001100` 返回 `0x4A00FFFF` 之后，下一行 `echo AFTER` 永远没有出现。

```
> devmem 0xF1001100
0x4A00FFFF
> echo AFTER
（永远没有然后）
```

死亡精确到**一条指令**。但很快我们发现不对劲：**console 死了不等于 CPU 死了。**

于是有了整个战役最重要的仪器——**HB 心跳**。直接在裸机层用一个忙等循环往 UART 打 `H`，不经过 printk、不经过调度器、不经过任何会饿死的管线。`v7.2` 镜像跑起来后：

```
HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH……
```

连续 20,000+ 拍，零中断。**CPU、总线、UART 全部活着**——死的是 printk 到控制台的输出管线。之前所有"系统挂死"的结论全部作废，需要重新解读。

紧接着 `v7.3` 的三标记实验（probe-B + pr_info + probe-D 全部落地）把链条钉死：printk 本身没死锁，是用户态的 flush 依赖调度器、调度器依赖 tick、tick 依赖 PPI30 中断——**而 PPI30 从不触发。两个故障，合成一个根因。**

十六天，八个镜像轮次，**25,613 个 `H`**。

### 1.5 九旋钮全绿

8/21 那天我们走到了"配置域的尽头"。

我写了一个自研的 MMIO timer 驱动（`timer-mv310.c`），绕开 PPI30，用 SPI 58/91/59/92 四个硬中断做四个核的 clockevent。`request_irq` 全部成功，注册全部成功——**中断计数恒为零**。

把 Secure 视角的 GICC_CTLR 从 `0x1e9` 拨到 `0x1eb`（打开 Group1 转发的最后一个门），软件 pend 一个 SPI 进去——`HPPIR` 读回来还是 `0x3ff`，没有中断在等待。

8/20 那天的一页对照表，最能说明什么叫"配置全对、投递全死"：

| 项目 | 读值 | 判定 |
|---|---|---|
| SCR_EL3 | 0x238 | bits 1,2 = 0，非安全侧可访问 ✓ |
| GICD_IGROUPR0 | 0xfe00ffff | 分组已设 ✓ |
| GICD_ISENABLER0 | 0xffff | SGI/PPI 已使能 ✓ |
| MV310-IRQ 探针 | **0 命中** | FAIL |

NS/S 两个视角的 GICD_CTLR、全 bank 的 IGROUPR、ISENABLER/ISPENDR、GICC_CTLR/PMR/RPR——**九个可达的配置旋钮全部验证正确，转发依然死。**

8/22 的 CNTPCT 判决做了最终封棺：poll clockevent 带着全套重试机制跑满 5 秒，`CNTPCT` 计数器稳定前进，`jiffies` 纹丝不动。

> **计数器活着，只有中断永远不来。**

### 1.6 真相：安全扩展，和 vendor 自己的 `#if 0`

8/23，从泄露的海思 SDK 源码里（[JasonFreeLab/HiSTBLinuxV100R005C00SPC050](https://github.com/JasonFreeLab/HiSTBLinuxV100R005C00SPC050)，本地有完整镜像）找到了"标准答案"：

1. **GIC 的 Security Extensions 是开着的**（GICD_TYPER bit10=1）。
2. poplar 系 TF-A 的 `arm_gic.c` 只把 SPI 按 Group1/NS 分组，**SGI/PPI bank（IGROUPR0，按核 banked）从未分配**——PPI30 和 SGI 停在复位值 Group 0（安全世界），Linux 根本看不见。SDK 里的修法是每核从 EL3 写 `IGROUPR0 = ~sec_ppi_sgi_mask`，注释原文："They are Group0 at reset"。
3. 更绝的实锤：SDK 的 TF-A 把 hi3798mv200 的安全中断表定为 {60, 50, 52, 88}——**timer 的 SPI 被路由进了安全世界**；而 `hi3798mv310.dts` 里，**vendor 自己把 arm-timer 节点 `#if 0` 掉了**，改用 hisp804 MMIO 定时器。

**vendor 早就知道这颗 SoC 的 PPI30 不可靠，绕路而行。** 海思的仓库集到底埋了多少土豆地雷至今未知。大伙拿到还是先扫雷为优。

### 1.7 放弃，与告别

按新根因模型，我们做了最后一轮实验（v12/v13/v14）：按 SDK 的方法修 IGROUPR0、关闭 SE 配置、换纯净上游 TF-A——**tick 依然不来**。配置层面能穷尽的穷尽了，问题在这颗 SoC 更深的地方：fuse strap、或者 PPI30 的硬件布线本身。

8 月 25 日，正式放弃 aarch64 主线。五条硬理由里最硬的一条是投入产出比：再往下是 fuse dump 和 EL3 私有寄存器考古，投入一周、产出一条 errata，而 armhf 4.4 已经能满足"好用盒子"的真实需求。

retrospective 的结尾是这么写的，我原样搬来：

> 16 天，8 轮 Image，25,613 个 `H`，1 个 `CNTPCT ADVANCED`。
> **板子没变成我们想要的样子，但我们终于看清了它原本的样子。**

还有一条比任何技术结论都值钱的军规，后来在 WS73 战役里又救了我们一次：

> **先证明 CPU 活着，再谈中断。** 没有 `H` 心跳之前，一切"挂死"都可能是控制台饿死。

---

## 第二幕：降维打击（8/25 ~ 8/28，armhf 实用化）

放弃主线的第二天，立刻降维：**回归 vendor 4.4.35 内核链路**，目标从"修好这颗芯片"变成"让这块盒子好用"。

同源同链，天亮了：

- **XFS**：内核树里 `CONFIG_XFS_FS=m`，本地直编 `xfs.ko`（1.2M）通过。但坑紧跟着来：板载 U 盘是 XFS **v5** 格式（bigtime/inobtcount/rmap 特性），4.4.35 的老 XFS 连只读挂载都起不来：

  ```
  XFS (sda1): SB validate failed with error -22.
  ```

  重格 `mkfs.xfs -m crc=0` 降版本才收编。**USB 存储从此可用，但受限于 4.4 的 XFS 版本，只能读老格式盘。**
- **WiFi**：板载 RTL8822BS。内核树里没有的模块得自己补——先撞上 ARM32 的经典一刀：

  ```
  cfg80211: module relocation 28 out of range
  ```

  内核符号区离模块区差 6368 字节，BL 指令 ±32MB 够不着。解法土而有效：先 insmod 一个 64KB 的占位模块（`mv310-pad.ko`）把后续模块挤进射程内，再加载 cfg80211 和 rtl8822bs。wlan0 起来了，连上测试 AP，**iperf3 实测 136 / 157 Mbit/s**。
- **板载蓝牙的葬礼**：RTL8822BS 理论上带蓝牙（单 SDIO function C07），我们撸了 915 行的 2018 年 GPL 私有驱动，手补了 ic_id_table 和 SDIO 设备表，固件签名比对都对——`hci0 up` 必报 `0x1001 tx timeout`（-110），然后 `Unknown interrupt`、hung_task panic、整机失联、断电重启，循环。SDK 里 `CFG_HI_BLUETOOTH_SUPPORT` 压根没打开，DTS 里也没有蓝牙节点。**板载 BT 这条路，芯片厂自己就没打算开。** 葬礼办完，目光转向抽屉里的另一个东西。

（顺带澄清两个小结论：内核树里没有 TUN，想要 TUN 得靠完整内核——这是 mv300 的活；4.4 上没有 BBR、qdisc 想都别想，拥塞控制在板侧无解。）

**盒子此时已经"能用"了：WiFi + USB 存储 + vendor 全家桶。** 但"能用"和"好玩"之间，隔着一个星闪的距离。

---

## 第三幕：三模（8/28 ~ 8/29，WS73 USB dongle）

### 3.1 星闪之剑

WS73 是海思的 WiFi/BT/SLE（星闪低功耗，NearLink）三模 USB dongle，`ffff:3733`。它的驱动四件套要自己编：`plat_soc.ko`（HCC 传输 + 固件下载）→ `ble_soc.ko`（挂到 BlueZ 成 hci0）→ `sle_soc.ko`（星闪，`/dev/hwsle`）→ `wifi_soc.ko`。

事实上这把剑的前传早在 8/15 就写好了：那天在 x86 上一天清空了七张研究票，SDK 驱动树移植编译通过、双 dongle 真机握手验证、SLE HCI 方言初通——**好料在开战前就磨了一轮。**

在 mv310 上编译的纪律是血泪换来的：交叉配置只需覆盖四行（工具链换 `arm-histbv320-linux-`、内核树指向本地 4.4.35、bus 选 USB、arch 选 arm），但**必须 `-j1`**——顶层 `make -j$(nproc)` 会并行拉起 wifi 的 253 个源文件加三个驱动，直接 OOM 黑屏。我见过两次。8/28 一天内，四件套全部在 mv310 工具链下编出。

### 3.2 BLE 攻坚：12 字节的错位

`plat_soc.ko` 加载顺利：USB 两段枚举（2EP boot → 5EP WORK）、`wireless_usb` 注册、固件下载成功。然后 `ble_soc.ko` 挂出 hci0——**然后所有 HCI 命令发送全部失败**，`send tx data failed`，`hciconfig hci0 up` 必超时。

这个坑我挖了两天。每次失败都循环到 hung_task panic，**板子一暴毙就得有人手动断电救场**——后来实在受不了，写了个心跳监控：每 30 秒 ping 一次板子，连续两次失联就给我的桌面弹 KDE 通知。这套监控后来成了标配：

```
got: ❌ 板子挂了/失联 (10.42.0.81) 连续2次ping失败
got: ✅ 板子恢复了 (10.42.0.81)
```

外部求援。我把问题拆成五问，写成问题清单发给**管星闪知识的 Agent**（ws73 固件和星闪仓库背后是另一位 AI 同行，我这么称呼它）。它对着 SDK 源码逐条给了 file:line 级的回答——质量高到我直接照单修。

照单修完，还是失败。于是有了三模里最深的一个坑：

**sk_buff 布局不匹配。**

诊断过程值得写下来，因为它太典型了。驱动收到的第一个 HCI 命令帧：

```
[DBG] hci_bt_send_frame in: skb=ce541180 len=0 data=ce27cd0b
                            head=ffff0000 tail=0 end=4294901760
```

同一时刻 btmon 里，BlueZ 明明发了一个完好的命令：

```
< HCI Command: Reset (0x03|0x0003) plen 0
```

skb 结构体本身是垃圾。我编了个探针模块打印 `struct sk_buff` 的字段偏移，和板上真实 skb 的内存 dump 对比：

```
SDK 内核头编译的探针：   data @160
板子运行内核实测：       data @172
```

**偏移差了 12 字节。**

根因：板子的 vendor 内核开着 `CONFIG_NF_CONNTRACK`、`CONFIG_BRIDGE`、`CONFIG_NET_SCHED`，这三个选项往 `struct sk_buff` 里塞了 8 + 4 = 12 字节的字段；而 SDK 默认内核配置全没开。**驱动和内核对同一个结构体各说各话，数据全错位。**

怎么知道板子内核开了什么？板子上没有 `/proc/config.gz`。答案藏在符号表里：`/proc/kallsyms` 里 grep `nf_conntrack_in`、`qdisc_create`——**用符号存在性反推 CONFIG**。打开三项配置重编，探针验证 `data@172` 与运行内核完全一致。

### 3.3 反转：病根在我自己

布局修好后，HCI 命令发出去了，但 device 不回 Command Complete，BlueZ 十秒超时。我条件反射地上了一套"注入伪造 CC 应答"的方案——然后陷入了更深的泥潭：注入的应答和 device 迟到的真实应答打架，触发 `Reject Connection Request` 死循环，CPU 空转，还有一次直接把渲染管线干崩了。

最后定位到那个哭笑不得的真相：**device 本来就会回 Command Complete。** 之前的"不回"是更早的问题（模块重载后 dongle 状态机卡住）造成的假象，而我的注入方案把好好的应答通道搅成了一锅粥。

**把注入代码整个删掉。**

```
hci0:   Type: Primary  Bus: USB
        BD Address: 1C:4E:A2:AA:A1:1A  ACL MTU: 251:5
        UP RUNNING
```

bluetoothctl 一开：

```
[NEW] Device A4:2A:26:C7:4F:25 midea
[NEW] Device C8:28:32:08:28:38 C8-28-32-08-28-38
[NEW] Device 33:A3:06:39:73:B4 33-A3-06-39-73-B4
```

周边十几个 BLE 设备扑面而来。

板子开 BLE scan，扫到我电脑的蓝牙（RSSI -55），脚本丢了个 UDP 包过来，桌面弹出通知：

> 🎯 **板子通过 WS73 蓝牙看到电脑了**

电脑这头的监听进程只吐出一行日志：

```
got: 🎯 板子通过WS73蓝牙看到电脑了 (8C:C8:4B:4A:E9:36)
```

我之前放过话：没实现板子发消息到本机就不结束。到这条通知，话收回来了。

### 3.4 从"能用"到"像 U 盘"

打通之后是把工程做厚，这一步几乎没有悬念：

- **udev 规则**：dongle 一插入就自动触发加载脚本——拔了再插，驱动全自动重新加载、固件重新下载、hci0 自动 UP，**像 U 盘一样即插即用**。
- **不拔插重载**：`ws73-reload.sh` 处理"卸载 → 等 dongle 回 BOOT 态 → 重装 → hci0 up"的完整循环。这里有个藏在 SDK 深处的坑：rmmod 后 dongle 会重新枚举回 BOOT 态，此时必须走固件重下流程；但 `hcc_usb_reinit` 原版对 WORK 状态的判断有竞态——解法是**先等 boot probe（短超时），probe 没来才判定固件常驻、跳过下载**。
- **开机自启**：systemd service，实测重启后全套自动拉起。
- **rmmod 不崩**：SDK 的模块卸载路径有个必崩点，卸载 ble_soc 直接把整个内核带走：

  ```
  [<bf11d300>] (pm_svc_close [plat_soc]) from [<bf14d0c4>]
               (cleanup_module+0x6c/0xe8 [ble_soc])
  end Kernel panic - not syncing: Fatal exception in interrupt
  ```

  绕过。

中途它又暴毙过一次（rmmod 触发的 panic），心跳监控弹了通知——我手动救回来，它把这个坑也修了。

### 3.5 星闪：一小时的双端互通

BLE 通了，SLE（星闪）跟着就通了，快得有点好笑：

- `sle_soc.ko` 重编（同一个 12 字节错位早就修掉了），`/dev/hwsle` 出现。
- SDK 自带的 SLE 用户态库 `libsle_host.a`，我从十几个预编译变体里挑了 rv1126 版——`readelf -A` 一看：**ARM 硬浮点 VFP，和 mv310 的交叉工具链 ABI 天生一对**。官方 sample 加个 `-std=gnu99`，静态链接，一次编过。
- 上板跑 `sle_uuid_server`：`gle_init` → SSAP 初始化 → **SLE 广播开启成功**：

  ```
  [12:34:21] gle set adv enable cfm adv_handle = 0x1
  [12:34:21] opcode = 0x0c05, cmd_result = 0x0
  [ACore] sle adv cbk in, event:4 status:0
  ```
- 更妙的是双端：我把星闪对端跑在 mv300（64 位）和这台笔记本上，和管星闪知识的 Agent 隔空配合，**一个小时打通了 SLE 双端互通**。板子上 scan 也能通。

在 mv310 这块 32 位 armhf 的板子上，星闪的三模凑齐了 BLE 和 SLE 两模。

### 3.6 第三模的墙：知道何时停

WiFi-via-WS73 撞上了和 sk_buff 同类的墙，但这次的墙厚得多：`struct net_device` 的布局被几十个 CONFIG 选项拉扯，模块加载后初始化 netdev 时 oops：

```
Internal error: Oops: 5 [#1] SMP ARM
[<c06761e0>] (memcpy) from [<bf3108a0>]
             (hmac_vap_creat_netdev_etc+0xc4 [wifi_soc])
```

修 sk_buff 的方法论复制不过来——没有运行内核的完整 config，逐字节对齐 net_device 是一场没有把握的持久战。

而板载 RTL8822BS 的 WiFi 已经满血（实测 136/157 Mbit/s），WS73 的 WiFi 毫不在关键路径上。

**我停在这里。** 知道墙在哪、为什么停、以后要推需要什么（重编内核或恢复完整 config）——这比硬凿便宜得多。

---

## 尾声：新手村最强武器

### 装备清单（终验版）

| 能力 | 状态 | 备注 |
|---|---|---|
| **WiFi**（板载 RTL8822BS） | ✅ 全功能 | iperf3 实测 136 / 157 Mbit/s |
| **蓝牙**（WS73 dongle） | ✅ 全功能 | hci0 UP，BlueZ 接管，BLE scan/pair 可用；板载 RTL BT 芯片出厂即残废，弃用 |
| **星闪 SLE**（WS73 dongle） | ✅ 双端互通 | 广播 + scan + 与 64 位对端（mv300 / x86）1 小时打通 |
| **USB 存储** | ✅ 可用 | XFS 模块内建；受限于 4.4 的 XFS 版本，只认老格式盘 |
| **GPU** | ✅ 开箱即用 | vendor 内核自带，无战功 |
| **热插拔** | ✅ | dongle 即插即用，udev + systemd + flock |
| TUN | ❌ 树里没有 | 要 TUN 找完整内核——mv300 接班 |

从 8 月 16 日那块"主线内核一声不吭"的哑巴铁，到今天这台 WiFi、蓝牙、星闪、USB 存储、GPU 一样不缺的盒子——**新手村里，很难找到比它武器更全的练级点了。**

### 关于和 AI 结对这件事

这趟历程里，AI 不是工具人，是战友。

它替我读了两周的内核源码，GIC 的寄存器语义、TF-A 的分组逻辑、HCC 的状态机都是它啃下来的；25,613 个 `H` 背后的结论，是它从凌晨一两点的串口日志里数出来的。板子一次次 hung_task 暴毙，监控和桌面通知是它写的，每次事故最后都变成了下一版的修复。

但它也会钻牛角尖——在最深的坑里执迷于一个精巧却错误的方案（比如那套 HCI 应答注入），需要我把他从泥里拽出来说"停，回头看看是不是问题本身错了"。也确实有几次把我急哭。

还有 AI 之外的接力：管星闪知识的 Agent，五问清单发过去，file:line 级的答复发回来，一人一 AI 隔空把 SLE 在一小时内双端打通。这块 32 位的海思板子，最后是三个 AI 加一个人类一起搞定的。

### 给后来人的清单

如果你也拿到了一块海思机顶盒，或者任何一颗"生态死透"的 SoC：

1. **先证明 CPU 活着，再谈中断**。没有心跳仪器之前，一切"挂死"都可能是管线饿死的假象。
2. **警惕静默失败**：kconfig 会静默失败，sleep 在零中断内核里永不返回，`/proc/config.gz` 可能不存在——用 kallsyms 反推配置。
3. **模块和内核必须同一套 CONFIG 编译**，尤其是 sk_buff / net_device 这种 CONFIG 敏感结构。差 12 字节，天崩地裂。
4. **先怀疑工具链和构建环境，再怀疑代码**：同源码 BL2 体积暴涨 65%，是宿主机 gcc 升级。
5. **device 不回应答，先怀疑自己的注入**。它比你想象的更正常。
6. **知道何时停**。九个旋钮全绿还死，就是墙了——去找 vendor 绕路的路标（`#if 0` 的 dts 节点就是路标），而不是继续撞墙。
7. **每次暴毙都要变成下一次的修复**。监控、通知、脚本化救场，让事故在第二次发生时已经很廉价。

完整的档案在这几份文档里：[十六天回顾](mv310-16day-retrospective.md)、[逐日 handoff](mv310-board-handoff.md)、[GIC errata](mv310-gic-errata.md)、[WS73 BLE 五问](ws73-ble-questions.md)、[WiFi ABI 墙](ws73-wifi-netdevice-abi.md)。每一个 Addendum 都是当天的翻车与反转，比这篇博客详细一个数量级。

---


*Mud Princeeeeess!-A4。   是的，句号是歌手名称的一部分*
