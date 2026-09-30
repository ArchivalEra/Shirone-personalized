---
title: "Clouddrive-as-Origin 试运行"
published: 2026-09-27
description: "拿一个 64.4 GB / 4K / 24 小时的 MKV 当靶子，试了一下把云盘当视频源站：有界 Range 一切正常，开放式 Range 一次能给你 64 GB，而 CORS 决定了我们自己写的播放器到底能不能读它。"
category: "折腾"
tags: ["播放器", "Mellow-Player", "CDN", "Range", "CORS", "折腾"]
lang: zh_CN
---

# Clouddrive-as-Origin 试运行

给博客接了个自研播放器 [Mellow-Player](https://github.com/ArchivalEra/Mellow-Player)，它整套立论都压在一句话上：**浏览器原生 `<video>` 会发开放式 Range（`bytes=N-`），而自己调度定长有界 Range（`bytes=A-B`）能把带宽从几百 B/s 拉回 MB/s 级**。

光在合成数据上跑通不算数。正好手上有个云盘当源站的路子，就找了个最狠的靶子来试：

```
https://cdn-oracle.isui.ren/googledrive1/numb_numb_TAK_60G.mkv
```

64,440,539,119 字节，约 64.4 GB；4K（3840 宽），时长 86,801 秒，也就是 **24 小时 6 分**。一个 24 小时的 4K 文件躺在云盘上，被 EdgeOne 反代出来。

## 有界 Range：干净利落

先说结论里最好的那部分。带一个定长区间去问，回的是标准答案：

```http
GET /googledrive1/numb_numb_TAK_60G.mkv
Range: bytes=0-65535

HTTP/2 206
content-type: video/x-matroska
content-range: bytes 0-65535/64440539119
content-length: 65536
cache-control: public, immutable, max-age=31536000
eo-cache-status: HIT
```

`206`、准确的 `content-range`、正确的 `content-length`，而且 `eo-cache-status: HIT` 说明这片已经被边缘节点缓存住了。作为播放器的数据源，这个源站是合格的，甚至是很好的。

## 开放式 Range：一次能给你 64 GB

同一对象，把请求换成开放式，画风立刻变了：

```http
Range: bytes=1000-

HTTP/2 206
content-range: bytes 1000-64440539118/64440539119
content-length: 64440538119
```

`content-length` 是 64,440,538,119 —— 源站很诚实，它准备把**从第 1000 字节到文件末尾的全部 64.4 GB** 一次交付给你。这就是原生 `<video>` 每次拖动进度条时做的事：它并不知道自己要多少，所以干脆全要，然后靠浏览器缓冲够了再掐断。

在带宽充裕的时候这只是浪费；在网络条件一般的时候，这就是那种「传输速率骤降到几百 B/s、然后超时短读」的来源。Mellow-Player 存在的全部理由就是绕开这个形状的请求，而这个源站把它演示得非常干净。

## CORS：能播，但读不到

靶子的视频先嵌进来看看：

::artplayer{src="https://cdn-oracle.isui.ren/googledrive1/numb_numb_TAK_60G.mkv" title="numb_numb_TAK —— 64.4 GB / 4K / 24 小时"}

能播。但这中间发现了一件值得记下来的事。

Mellow-Player 是用 `fetch` 去读媒体的，因为只有 `fetch` 才能自己控制 `Range` 头。而 `fetch` 跨源需要源站发 `Access-Control-Allow-Origin`；**媒体元素不需要**。也就是说，一个源站完全可能「能播，但读不到」：

```js
// 在 isui.ren 的页面上，跨源 fetch 一个字节
await fetch("https://cdn-oracle.isui.ren/googledrive1/numb_numb_TAK_60G.mkv", {
  headers: { Range: "bytes=0-0" },
});
// → TypeError: Failed to fetch
```

```js
// 同一个 URL，交给媒体元素
video.src = "https://cdn-oracle.isui.ren/googledrive1/numb_numb_TAK_60G.mkv";
// → loadedmetadata / canplay，readyState = 4，无错误
```

这个源站没有给跨源头。所以定长 Range 的调度器连一个字节都拿不到，而原生播放器毫无压力。

这类源站（网盘、对象存储、私人反代）太常见了，所以我给播放器加了一道**可达性探测**：本来要交给 Mellow 的嵌入，先发一次单字节的有界 Range（`bytes=0-0`），只认 `206`；读不到就退回原生播放器，把原因记在 `data-mp-engine-reason="mellow-unreadable"` 上。按 origin 缓存，一页里多个同源视频只问一次；非 Matroska 的源和没配引擎的站点根本不会问。探测发生在任何东西被替换之前，所以被问的那一小段时间里，服务端渲染的原生播放器还在、还能用。

一句话：**容器决定「能不能」交给引擎，可达性决定「该不该」交给它。**

## 现在的状态

- 引擎本身没问题：同一份产物对着源站跑契约测试是全过的，有界 Range 的调度、Cues 索引、WebCodecs 硬解都在。
- 这个源站最初只能走原生：跨源能播，但 `fetch` 读不到，Mellow 的有界调度没有用武之地。
- 解锁定长调度只差响应头，**已经加上了**，见下面的补记。
- 顺带一提，那个「开放式 Range 返还全部 64 GB」的行为，无论有没有播放器都值得防一下——它是源站行为，不是播放器能替源站决定的事。

试运行到这里，靶子立住了：**有界 Range 的好处是真的，跨源的可达性是新的门槛。**

---

## 补记：把门槛打通了

上面那个「只差一个响应头」不是修辞。这条链路的前面是 EdgeOne 反代 `cdn-oracle.isui.ren`，它已经有一条 host 限定的规则在管这个源（开着 `RangeOriginPull`、给 600s 回源超时、回源时注入云盘要的 token）。在它上面追加一个动作就够了：

```
ModifyResponseHeader:
  Access-Control-Allow-Origin: https://isui.ren
  Access-Control-Expose-Headers: Content-Range, Content-Length
```

第一条一开始给的是 `*`，后来收紧成只认本站：这个头只对匹配的 `Origin` 下发，换个站点去请求压根收不到 `access-control-allow-origin`，跨源 `fetch` 直接 `Failed to fetch`。这里有个反直觉的点值得记下来——**给固定值不需要 `Vary: Origin`**。我一开始以为要加，实测发现不是：`eo-cache-status` 在两种顺序下都是 `HIT`，缓存的是同一个对象，而那个头的取舍是每个请求各自算的，所以既不会把错误的头喂给别的站点，也不会因为 `Vary` 把缓存打碎成按 `Origin` 分片。真正需要 `Vary` 的是「把请求里的 `Origin` 反射回去」那种写法。

第二条容易被漏掉：`Content-Range` **不在** CORS 安全列表响应头里，不给 `Expose-Headers` 的话 JS 读出来是 `null`——而引擎的文件大小只从这一个头来，拿不到就没有越界/EOF 守卫。至于不用 `Access-Control-Allow-Headers`，是因为压根没有预检：带单区间 `Range` 的跨源 `fetch` 是简单请求，`OPTIONS` 实测 0 次。

加完之后的实测（就是本文开头那个 64.4 GB 的文件，浏览器里按一次播放）：

| 观测项 | 结果 |
| :--- | :--- |
| 引擎判定 | `mellow`（`matroska-source`） |
| 实际取回 | **8.9 MB**，占全片 0.0138% |
| 有界请求数 | 5 |
| **开放式 Range** | **0 次** |
| Cues 索引 | 尾部 `bytes=64439115860-64440539118`，一次读完 |
| 出帧 | canvas 3840×2160 |
| 就绪耗时 | 2.44 s |

线上抓到的请求头长这样，可以看到全是闭合区间，没有一条 `bytes=N-`：

```http
Range: bytes=0-0                              # 可达性探测
Range: bytes=0-65535                          # EBML 头部
Range: bytes=64439115860-64440539118          # 尾部 Cues 索引，整个会话只读一次
Range: bytes=655-353078                       # 按需的 Cluster
Range: bytes=353079-985046
Range: bytes=985047-7370546
```

**一个 64.4 GB 的 4K 文件，起播只花了 8.9 MB。** 这才是「严格有界」真正兑现的样子：不是把 64 GB 换成快一点的 64 GB，而是根本不去拿不需要的字节。

门槛还在，但这次是可控的：源站自己给头，或者源站前面那层反代给头。播放器侧能做的只有识别它、绕不过它——因为那是浏览器的安全边界，不是 HTTP 层的取舍。

最后一个容易混淆的地方，顺手记清楚：**CORS 收紧管的是「别的站点读不到字节」，不是「别的站点播不了」**。媒体元素不需要 CORS，所以把这个地址贴进别人自己的 `<video>` 标签里，照样能播——只是那边用不上这个播放器的定长调度，而且会立刻触发那个「开放式 Range 返还几十 GB」的行为。真想连播放都不给，那是防盗链的范畴（`Referer` 校验或签名 URL），跟这里改的响应头不是一回事。
