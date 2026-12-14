# Digital Arcade · 像素霓虹工作台

DeepSeek Harness Web GUI 的可选外观：以深蓝色为底，用像素人物、青蓝霓虹、街机菜单与粒子反馈装饰日常 AI 工作界面。对话、代码与输入控件保留 Harness 的功能。

![像素霓虹工作台首页：01 开始输入、02 工作区、03 模式菜单和鲸鱼娘人物卡](preview/workbench-home.jpg)

> 首页人物、三项菜单和统计 HUD 来自可选源码集成。普通插件可以独立使用霓虹皮肤和详情窗口。完整工作台补丁仍针对下文指定的源码版本。

## v0.5.0 · 潮汐

![用发光方块绘制的鲸鱼从蓝色光环前游过，海面由透视排列的粒子构成](preview/tide.webp)

选择「像素霓虹」后，详情浮窗会沿标题栏展开，聚焦输入框时边缘会出现一束流光。启用系统的减少动态效果选项可以保留静态画面。

集成版首页会先显示粒子鲸，再显现原来的角色。轻触角色卡可以重播，切换菜单会改变光环的颜色。在带有兼容软件管理面板的环境里，选择项目和空白会话也能看到这条鲸鱼。页面显示会话正文后，画布会自动移除。

皮肤只增强现有界面。普通安装不会添加软件管理、账号或额度接口，也不会自动安装首页源码补丁。动效在浏览器内绘制，无需连接外部服务。

## v0.4.1 · 窗口与手机适配

![小屏思考详情工具栏](preview/controls-mobile.jpg)

拖动详情窗口的四条边或四个角可调整尺寸。最大化时拖动手柄会隐藏，还原后重新出现。流式输出刷新时，如果工具栏、关闭按钮或拖动手柄被移除，皮肤会在下一帧补回控件，保留已调整的窗口尺寸。

思考详情和手动展开的工具输出带有常驻工具栏。用减号、加号调整大小，方框切换最大化和还原，叉号收起原始详情。可以拖动标题，键盘焦点在面板内时按 Esc 关闭。面板跟随可见区域调整，正文独立滚动。启用系统减少动效后会停止新加的阵列动画。新版适配在 0.2.2-rc.5 的本机集成环境中验证。

## 展示

### 外观选择

![外观设置：独立的颜色模式与互斥的界面风格卡片](preview/appearance-settings.jpg)

颜色模式保留浅色、深色与跟随系统。界面风格单独选择默认、像素霓虹或数码控制台；数码控制台由可选插件提供，未安装时不显示。两种自定义风格使用深色配色，切回默认后恢复记住的颜色模式。

### 03 · MODE SELECT

![首页 03 菜单展开，显示标准、PTC、极简与创造模式](preview/workbench-mode-menu.jpg)

首页菜单使用 Harness 的现有控件：**01 GAME START** 聚焦输入，**02 WORKSPACE SELECT** 选择工作区，**03 MODE SELECT** 选择新会话的 Agent 预设。模式列表随 Harness 的预设配置变化；运行中的会话保留开始时的预设。

### 手机布局

<table>
  <tr>
    <td align="center"><img src="preview/workbench-mobile.jpg" width="300" alt="390 像素宽手机首页，完整显示 01/02/03 菜单、人物卡和输入区"></td>
    <td align="center"><img src="preview/appearance-mobile.jpg" width="300" alt="手机外观设置，顶部横向导航和两列风格卡片"></td>
  </tr>
  <tr><td align="center">手机首页</td><td align="center">手机外观设置</td></tr>
</table>

截图说明见 [preview/README.md](preview/README.md)。公开截图隐藏会话列表，不包含私人对话正文、密钥或远程主机地址。静态截图仅展示动画中的一帧。

## 安装方式与功能范围

| 使用方式 | 提供的内容 | 要求 |
|---|---|---|
| 普通皮肤插件 | 可选像素霓虹样式、本地字体和精灵、光标反馈、详情浮窗 | 已安装 Harness Web GUI；无需单独编译本插件 |
| 完整工作台源码集成 | 首页 01/02/03、鲸鱼娘人物卡与名字输入、页面转场、输入区网格、会话统计 HUD、整合后的外观设置 | 指定 Harness 源码基线、补丁与前端构建 |
| 可选数码控制台 | Rizen Signal Console 编辑器风格，作为独立的界面风格卡片 | 先完成当前 Git 版源码集成，再安装配套控制台插件 |

### 普通插件安装

```sh
dsh plugin --profile web add https://github.com/RizenHNT/dsh-skin-digital-arcade

# 或安装已下载的本地目录
dsh plugin --profile web add /path/to/dsh-skin-digital-arcade
```

安装或更新后，重启当前 Web 服务并刷新页面，在设置 → 外观中选择「像素霓虹」。启动时继续使用原来的数据目录、配置、监听地址与端口；源码版 CLI 需先按 Harness 官方文档完成构建。安装插件不会自动应用源码补丁。

卸载命令：

```sh
dsh plugin --profile web remove dsh-skin-digital-arcade
```

卸载移除插件的资源路由与注入。完整工作台的源码修改需要通过集成前的源码备份单独回退。

### 完整工作台源码集成

补丁针对 Harness 源码基线 `23e3144f405dcb60d9f5231ffe649b8d8af394a6`。先备份当前源码与会话数据，并确认正式服务使用的数据目录。在本皮肤仓库中执行：

```sh
# 只检查兼容性，不写入 Harness
node tools/apply-harness-integration.mjs /path/to/deepseek-harness

# 检查通过后应用，脚本保留被修改源码的备份
node tools/apply-harness-integration.mjs /path/to/deepseek-harness --apply
```

补丁检查失败会停止；不会覆盖冲突改动。脚本应用前端呈现代码并复制本地素材，不读取、迁移或删除 `$DSH_HOME`，不修改模型凭证。源码备份位于 Harness 的 `.tmp-design/arcade-backup-<timestamp>`。

随后在 Harness 源码目录中构建：

```sh
pnpm install
pnpm run build:lib:client
pnpm run build:web
```

保存可回退的前端版本后，使用原启动配置重启 Web 服务。构建证据来自现有定制源码环境；其他 Harness 版本或新安装环境仍需确认补丁兼容性与构建结果。该补丁不含会话存储或模型适配器修改。

数码控制台的安装条件和使用方法见 [配套插件说明](harness-integration/code-console/README.md)。它位于 [harness-integration/code-console](harness-integration/code-console)，仅适用于已应用当前集成补丁的 Harness。

## 视觉与交互

- **蓝色霓虹**：深蓝场景、青蓝光轨与边框，紫色作为点缀；输入区与会话区域用网格、像素角标和 HUD 保持层次。
- **像素元素**：Fusion Pixel 按钮和标题、鲸鱼鳍／喷水／尾鳍头像、人物卡的像素轮廓与局部粒子；对话正文保持可读。
- **动态反馈**：街机菜单指示、页面转场、光标粒子、聚焦扫描与发送反馈。装饰不替代输入、权限或模型选择控件。
- **统计 HUD**：完整源码集成将轮次、耗时、响应、缓存与 token 呈现为带阶梯切角、紧凑编号条和分段刻度的街机仪表条。缓存刻度由真实命中百分比驱动，其余灯带只作装饰；数字保持稳定，减少动态效果时灯带停止。数值来自 Harness，皮肤不生成或改写统计数据。
- **自定义称呼**：角色默认称呼为「大肥鱼」，旧版本存下的「鲸鱼娘」视为未设置，会回落到默认称呼。人物卡名字框允许自定义，最多 24 个字符，只保存在当前浏览器，不改 AI 人设或对话日志。
- **对话页角色存在感**：首页场景之外，对话区保留同一角色的克制痕迹——正文右下的低透明度鲸鱼水印，以及立在输入卡左上角的像素头像（空闲时轻轻跳动，回合进行中改为慢速呼吸）。两者都只做装饰：不参与布局、不遮挡正文、不接收指针事件，减少动态效果时静止。
- **详情浮窗**：思考、工具输出与代码详情可拖动、缩放、固定、最小化或最大化；窗口叠放不压缩对话正文，最大化保留输入区。

## 数据与远程访问

皮肤的字体、图片与脚本通过本地插件资源路由加载，不需要 CDN、遥测或额外模型调用。资源路由包含路径穿越防护。界面风格由 Harness 设置保存；自定义称呼仅在当前浏览器保存，换设备后需单独设置。

手机或 Tailscale 访问应连接保存正式会话的同一个实例。测试实例使用不同数据目录时，不会显示正式会话。更换端口或启动服务时保留原来的 `$DSH_HOME`，不要用空数据目录替换现有工作库。

Tailscale Serve 可将私有 tailnet HTTPS 代理到本机 loopback Web 服务。Harness 启动参数需同时声明准确的 `--trusted-host <tailnet-hostname>` 和 `--trusted-origin https://<tailnet-hostname>`；不使用通配符或关闭请求信任检查。首次远程访问可在设置中选择界面风格。

## 开发

插件通过 [cordis.patch.yml](cordis.patch.yml) 注册 host 半体，由 [index.js](index.js) 提供本地资源路由与 CSS 注入；[lib/client.js](lib/client.js) 提供客户端外观控制和浮窗运行时。客户端与个人主题补丁通过共享标记避免重复注册窗口监听器。

```sh
# 插件 host 和客户端自检
npm test

# 修改客户端源码后重新打包
node build.mjs

# 从定制 Harness 同步生成产物（仅维护时需要）
python tools/gen-skin-css.py /path/to/harness
node tools/gen-skin-client.mjs /path/to/harness
node build.mjs
```

[src/client/index.ts](src/client/index.ts) 是生成产物，不直接手改。使用已提供的 CSS 与客户端 bundle 无需运行生成器。历史修复与版本说明见 [CHANGELOG.md](CHANGELOG.md)。

## 素材与许可

- 本仓库代码、素材包装与文档采用 [MIT](LICENSE)。
- Fusion Pixel © TakWolf，字体采用 [OFL-1.1](assets/fonts/OFL-fusion-pixel.txt)。
- 人物插画基于用户提供的鲸鱼娘参考素材，由图像工具补全；像素头像为项目 SVG。原素材保留。
