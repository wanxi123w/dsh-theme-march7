# 三月七 × 长夜月

DeepSeek Harness 桌面主题。三月七用粉、白和天青渐变，背景落着花瓣。长夜月保留晚霞的暗红和冷青，花瓣换成粉白星芒与光点。渐变、纹样和动效随包即用。

## 1.1 版

1.1.5 接入 DSH 路由准入：`/march7/*` 路由显式要求认证并只允许 owner Peer 访问，同时声明 `engines.dsh`（DSH 0.2.3-alpha.4 及以上）。

1.1.4 修复长夜月模式在 DSH 浅色外观下的设置控件对比度，涵盖通用设置、内置插件和桌面设置。

1.1.3 修复与特蕾西娅共装时，重启后水母徽记回到鲸鱼的问题。

1.1.2 内置昼夜背景预设。首次使用时，白天显示 `March 7.jpg`，夜晚显示 `evernight.jpg`。手动选图后，可在 **背景与构图 → 使用昼夜预设** 回到这组联动背景。

1.1.1 更新开屏动画片源和首帧。

- 欢迎语按昼夜切换，也可在当前时段单独编辑。侧栏 DeepSeek 徽记、欢迎图标和预览徽章使用不同朝向的水母。白天为红黑配色，左下落款为「长夜月」。夜间为粉蓝配色，左下落款为「三月七」。
- 切回主界面时，背景柔和拉远，停在当前构图设置的位置和尺寸。
- **背景与构图、花瓣 / 落款 / 立绘、玻璃与阅读、欢迎页、开屏动画、配置与恢复**均可在主题设置中调整。支持上传背景及立绘，提供日常、专注、录屏三种预设，可导入、导出和重置配置。
- 8.3 秒开屏动画随包附带，默认有声，每次会话播放一次。可在 **开屏动画** 中关闭播放、关闭声音或重播，播放时点击画面或按 Esc 可跳过。若宿主拦截有声自动播放，播放时会提供「开启声音」按钮。

## 安装

1. 解压，把整个 `theme-march7` 文件夹放到固定位置。
2. 打开 `%USERPROFILE%\.dsh\profiles\desktop\package.json`。在已有的 `dsh.profile.bundles` 数组追加 `"@local/dsh-theme-march7"`。在已有的 `dependencies` 对象添加 `"@local/dsh-theme-march7": "file:C:/实际路径/theme-march7"`。用正斜杠填写解压后的路径，保留文件里已有的其他设置。
3. 在 DSH NEXT 的托盘终端运行 `dsh plugin --profile desktop install --no-frozen-lockfile`，安装这份本地主题。使用其他 Profile 时，把路径中的 `desktop` 和命令里的名称一起换成实际名称。
4. 如果当前启用了特蕾西娅或其他改色主题，先用它的总开关关闭，或从 Profile 移出对应的主题配置。完全退出 DSH（包括托盘），然后重新打开。
5. 到 **设置 → 三月七 · 长夜月** 切换显示方式和环境动效。

## 昼夜切换

- **随时间**　取桌面所在时区。06:00 至 18:59 显示三月七，其余时段显示长夜月。
- **三月七 / 长夜月**　可固定一套配色，方便预览和录屏。
- **环境动效**　可单独关闭花瓣与星点。系统开启减少动态效果时，主题自动静止。
- 设置保存在本机，导出配置会记录已选文件，背景和立绘素材可单独备份。卸载时从 `dsh.profile.bundles` 和 `dependencies` 中移除该包，再重新打开 DSH。

---

---

## 版权与素材声明

- **代码**（`lib/`、`cordis.patch.yml` 等）以 **MIT** 许可发布，见 [LICENSE](LICENSE)。
- **素材**（角色美术、立绘、截图、视频、签名、字体等）**不在 MIT 范围内，也不进入本仓库**；它们仅以 GitHub **Release 附件**形式提供，版权归原权利人及各自作者所有。
- 本项目仅供学习交流、**非商业**使用，不对素材作任何再授权。
- **如有侵权，请联系我，我会在收到通知后立即删除相关内容。**
- 素材来源与逐项说明见 `ASSETS.md`（如有）。

## 安装

**推荐**：下载 Release 里附带的 `*.tgz`（含素材）：

```sh
dsh plugin --profile desktop add https://github.com/wanxi123w/dsh-theme-march7/releases/download/v1.1.5/dsh-theme-march7-1.1.5.tgz
```

**仅源码**（不含素材，主题会自动降级）：

```sh
dsh plugin --profile desktop add github:wanxi123w/dsh-theme-march7
```
## 开发与构建

| 路径 | 说明 |
|---|---|
| `src/` | 样式与适配器源码（`palette-scene.css`、`finishing.css`、`fan-adapter.js`） |
| `tools/build-theme.mjs` | 把 `src/` 编译进 `lib/client.js` 与 `lib/index.js` |
| `docs/` | 需求文档 |
| `Background/`、`assets/` | 素材（不随仓库分发，见 Release） |

```sh
# 以特蕾西娅主题的 client.js 作为基底模板，路径按自己机器改
node tools/build-theme.mjs ../theresa/packages/theme-theresa
```

构建会覆盖 `lib/client.js`，改完记得重装主题或刷新页面。
