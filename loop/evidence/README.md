# 工程证据索引

本目录按日期归档性能、安装生命周期与质量复盘。原始数据和测量结论只追加、不改写；
本索引可增加入口。历史证据只证明所绑定的构建，不替代当前候选验证或真人观察。

最新复盘见 [2026-12-12 · 林地、输入与隔离原生验证](2026-12-12-engineering-review.md)。
其中保留[溪流调整前](2026-12-12-native-before-clearance.json)、[调整后窗口变化](2026-12-12-native-final.json)
和[同一程序复测](2026-12-12-native-repeat.json)的原始测量，不能替代正式标识候选的验收。
此前的 [2026-11-25 · 功能、文档与清理](2026-11-25-engineering-review.md) 保留了当时的运行授权边界。
此前复盘见 [2026-11-09 · 工程与教学](2026-11-09-engineering-review.md)，
冷运行长帧及图形程序诊断见[追加追踪](2026-11-09-cold-render-followup.md)，保留修复前的原始报告。
后续灯光实测与同档重启镜头问题见[镜头复核](2026-11-09-camera-restore-followup.md)。
依赖审计保留[修复前](2026-11-09-dependency-audit.json)与[修复后](2026-11-09-dependency-audit-after.json)的独立结果。
此前复盘见 [2026-10-21 · 工程交付](2026-10-21-engineering-delivery-review.md)，
包含 [正式标识原生运行](2026-10-21-native-runtime.json) 与 [依赖审计](2026-10-21-dependency-audit.json)。
此前复盘见 [2026-09-28 · 可交付性与磁盘清理](2026-09-28-maintenance-review.md)，
依赖检查见 [2026-09-28 审计数据](2026-09-28-dependency-audit.json)。
最终打包暴露的环境问题见 [PowerShell 宿主兼容补充](2026-09-28-release-host-compatibility.md)。
前次质量复盘见 [2026-09-05 · UI 与运行时](2026-09-05-ui-runtime-quality-review.md)；
原验收页中的 [2026-08-10 质量快照](2026-08-10-quality-snapshot.md) 已单独归档。
最新状态统一见 [progress.md](../progress.md)。

安装生命周期证据见 [2026-08-10 · 1.0 Windows 当前用户安装生命周期](2026-08-10-release-1.0-lifecycle.md)：
干净提交候选的安装、同版重装、两段式版本显示、首次启动、WebView2 进程树、单实例、正常关闭、
卸载与数据保留边界。前一轮 [2026-08-09 证据](2026-08-09-release-1.0-lifecycle.md) 保留作历史对照。

## 2026-07-23 原生十分钟报告

- 五场待填观察包：[m2-observation-pack.md](m2-observation-pack.md)
- 采集构建归档清单：[m2-target-build.json](m2-target-build.json)
- 报告：[2026-07-23T15-28-24Z-m2-performance-tauri.json](2026-07-23T15-28-24Z-m2-performance-tauri.json)
- 1.0 最终复苏场景稳态报告：
  [2026-07-26T07-41-32Z-release-1.0-steady-state-tauri.json](2026-07-26T07-41-32Z-release-1.0-steady-state-tauri.json)

1.0 稳态报告在最终卡通森林的原生 Rust/Tauri 运行中记录满十分钟：平均 59.99 FPS、
1% Low 58.82 FPS，35,996 帧中 1 帧超过 50ms（0.0028%）。该会话从已经复苏的存档开始，
没有触发重新生成或净化阶段，因此只证明最终复苏场景的持续渲染预算；它不替代下方
M2 报告中的加载/净化阶段证据，也不替代真人完整流程。
- 运行时与数据源：Tauri / Rust
- 原始 JSON 保留采集当时的机器构建标识，用于证据溯源；它不是当前产品展示版本，本文不再把它作为玩家版本重复展示。
- 工作树标识：`a54fc6503ec7-dirty`
- `dream-builder.exe` SHA-256：`90D3A1CDA1284EB761E54DC3DFA4B36A093A112B3DBEB3D19ACAB28473BD1910`
- 设备：Lenovo `20TKCTO1WW`
- CPU：Intel Core i7-10850H
- GPU：NVIDIA GeForce GTX 1650 Ti Max-Q
- GPU 驱动：`32.0.15.7357`
- 内存：31.8 GiB
- 显示器：3840×2160 @ 59 Hz，Windows 缩放 250%
- 窗口与渲染：默认 1280×800 Tauri 窗口；实测 1220×744 CSS px，DPR 2.625

| 指标 | 实测 | M2 门槛 | 结果 |
|---|---:|---:|---|
| 连续时长 | 600014.9 ms | ≥600000 ms | 通过 |
| 平均 FPS | 59.99 | ≥55 | 通过 |
| 1% Low | 57.14 FPS | ≥30 FPS | 通过 |
| 超过 50 ms 的帧 | 1 / 35997（约 0.0028%） | ≤1% | 通过 |
| P95 帧时 | 17 ms | 记录项 | 已记录 |
| 最长帧 | 50.70 ms | 记录项 | 已记录 |
| 加载峰值 | 26 ms | 必须存在 | 通过 |
| 净化峰值 | 50.70 ms | 必须存在 | 通过 |

报告同时包含 `scene-load` 与 `cleansing` 阶段，未丢弃标记或阶段。采样期间未人工观察到持续卡顿。WebGL 探针不提供 GPU 帧时间；报告中的帧间隔是浏览器主循环在 CPU 侧观察到的结果。

结论：采集时构建通过 M2 目标设备性能门禁。M2 总门禁仍未完成，尚未取得 5 名符合资格玩家的无提示观察记录。

`pnpm m2:verify` 会只读复算原生报告哈希，并重新检查十分钟时长、Tauri/Rust 来源、加载/净化阶段与帧率预算。归档清单保留当时 EXE/安装器的哈希、大小和构建时间作为身份，但旧二进制不纳入仓库，且 `target/release/` 会被后续构建覆盖；因此该命令不会把当前 EXE 冒充旧证据，也不会启动已失去绑定关系的文件。

开始新的五人观察前，应从同一个当前 1.0 候选构建出发，先运行 `pnpm release:verify`，再把该候选的工作树标识与 EXE SHA-256 填入观察包和证据工作台。五场必须使用完全相同的文件；候选若改变，观察绑定与受影响的性能阶段都要重新采集。
