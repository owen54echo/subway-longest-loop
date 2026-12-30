# 2026 年 12 月线网快照

基于 3b0a888，运行 python3 scripts/apply_december_network.py 更新已编译数据和地理图。车站、线路拓扑变更后仍须重新执行预计算并校验指纹。站间距离使用项目原有的经纬度直线距离，缺少已核查轨迹的区间进入 geometry.missing。线路按普通车完整站序计算。

## 已开通

12 月 28 日高德地铁图的站序、示意坐标、颜色和增量站位见同名 JSON。三个城市均使用同一版示意坐标，避免新旧图错位。

- [北京](https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202612/t20261225_5016498.html) 14 号线红庙插入金台路与大望路之间。[通州北关改为运河商务区](https://www.bjnews.com.cn/detail/1798256819129012.html)，保留通运门。
- [青岛](https://news.iqilu.com/shandong/shandonggedi/20261227/5975741.shtml) 二期 8 站接李村公园，既有 25 站加 8 站，高德逐站共 33 站，与报道总数有出入。
- [宁波](https://zjnews.zjol.com.cn/zjnews/202612/t20261226_32112518.shtml?mode=m2pc) 只至潮塘。[梅堰、永茂路均换乘 5 号线](https://www.cnnb.com.cn/yongpai/static_pages/news/2026/12/24/6b2c9b56e4b0c9a6fbf4259e.html)。

## 12 月 30 日开通复核

除官桥外，广州、杭州新增站位来自 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。原始对象类型、编号与数据时间见 JSON。由 WGS84 近似换算到项目坐标，示意图人工布点。

- [广州](https://www.gz.gov.cn/zwfw/zxfw/jtfw/content/post_11161558.html) 建设六马路与淘金站内换乘，地图分别设站，计算时区分两个车站，步行通道不作为列车可行区间。[12 号线站序](https://ep.ycwb.com/epaper/gdjs/h5/html5/2026-07/07/content_1163_757943.htm)及[13 号线站名](https://ep.ycwb.com/epaper/gdjs/html/2026-09/08/content_1164_765127.htm)。
- [杭州](https://ori.hangzhou.com.cn/ornews/content/2026-12/26/content_9443529.htm) 直通车按 10 号线一条线路计算，不模拟短交路。[首日运营公告](https://www.hzzx.gov.cn/content/2026-12/29/content_9444658.htm)明确八字桥、下渚湖、舞阳越站不停，启航路至地信小镇按一个客运区间计算。10 号线共 22 座客运站。
- [广州开通报道](https://huacheng.gz-cmc.com/pages/2026/12/30/8f6eb139e4874042b0d1923254d21963.html)确认 4 号线官桥位于新造和石碁之间。[官桥坐标](https://zh.wikipedia.org/wiki/官桥站_(广州市))用于切分原有轨迹。官桥北属于广东城际，不计入地铁站数。庆盛和庆丰仍分属 4 号线和 13 号线。
- 12 月 30 日核对高德北京、青岛、宁波、杭州的更新区间，站序和换乘与本次修订一致。广州高德接口仍返回旧图，站序沿用公开站名清单及开通报道。
