# 《浙江温州中考核心词汇》国内直开使用与部署指南

`zhongkao-cn/index.html` 是**完全独立的单文件离线版**（约 **513 KB**），已完整内嵌：
- 浙江温州中考核心词汇 **1,553 词**（含音标与词频）
- **3 册 16 章**通顺中文三明治故事 + **773 句**逐句英文译文
- 内置 **3D 词云记忆球**（支持按全部 / 分册 / 当前章节 / 🔖 不熟悉词生成，支持拖动旋转、点击发音、标记不熟词）
- 国内直连语音：**有道词典语音** → **系统原生语音**兜底（已彻底移除 Google TTS 和所有国外 CDN）

---

## 方式一：最简单（无需服务器，微信/QQ 直接发送）

直接把 `zhongkao-cn/index.html` 文件通过 **微信 / QQ / 钉钉 / 邮件 / AirDrop** 发给学生、家长或自己：
- **电脑**：双击 `index.html` 用浏览器打开即可使用。
- **手机 / iPad**：点击文件 → 选择「用浏览器打开」（Safari / Chrome / Edge / 夸克等），可添加到主屏幕当作 App 使用。
- 学习进度、艾宾浩斯打卡和「不熟词」会自动保存在当前设备的浏览器本地（`localStorage`）。

---

## 方式二：部署成国内秒开的 `https://` 网址

### 选项 A：腾讯云 EdgeOne Pages（推荐，国内节点极快、免费额度）
1. 登录腾讯云控制台 → 打开 **EdgeOne Pages**。
2. 新建项目 → 选择「直接上传文件」（或绑定本 GitHub 仓库并将发布目录设为 `zhongkao-cn`）。
3. 上传 `zhongkao-cn/` 文件夹（里面只需 `index.html`）。
4. 部署完成后即可获得国内加速访问链接，微信里也能直接点击打开。

### 选项 B：阿里云 OSS / 腾讯云 COS 静态网站托管
1. 新建一个**公共读**存储桶（选择华东/杭州等国内地域）。
2. 将 `zhongkao-cn/index.html` 上传到根目录。
3. 在「静态网站托管」中将默认首页设置为 `index.html`。
4. 绑定已备案的自定义域名即可长期稳定分享。

### 选项 C：国内云服务器（Nginx）
将 `zhongkao-cn/index.html` 放到 `/var/www/zhongkao/index.html`，配置：
```nginx
location /zhongkao/ {
    alias /var/www/zhongkao/;
    index index.html;
    add_header Cache-Control "public, max-age=3600";
}
```
