# 5 分钟免费部署指南：Cloudflare Worker + KV 访客同步 & GitHub Pages 上线

本指南帮助您将 **3D 地球仪历史访客坐标 + 真实全站点击量/访客数** 接入免费 Cloudflare Worker + KV，并将整个个人主页部署到 `https://longma319.github.io/`。全程网页点选、**\$0 免费、不需要绑定信用卡**。

---

## 第一部分：部署 Cloudflare Worker + KV（约 5 分钟）

### 第 1 步：注册/登录 Cloudflare 免费账号
1. 打开 [https://dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up)，用邮箱注册免费账号并完成邮箱验证（**不需要填写信用卡**，如看到付费计划引导页直接跳过或选 **Free**）。

### 第 2 步：创建免费 KV 数据库
1. 登录进入 Cloudflare 控制台后，在左侧菜单点击 **Storage & Databases（存储和数据库）→ Workers KV**。
2. 点击右上角 **Create a namespace（创建命名空间）**。
3. 名称填写：`longma-visitor-kv`，点击 **Add（添加）**。

### 第 3 步：创建 Worker 并粘贴代码
1. 在左侧菜单点击 **Compute (Workers) → Workers & Pages**。
2. 点击 **Create（创建）→ Create Worker**。
3. 给 Worker 起一个好记的名字，例如：`longma-visitors`，点击 **Deploy（部署）**（先部署默认 Hello World 模板）。
4. 部署完成后点击右上角 **Edit code（编辑代码）**。
5. 清空编辑器里的默认代码，将本项目中的 `cloudflare/visitor-worker.js` **全部内容完整复制粘贴**进去。
   - *可选（保留/承接已有历史访问数）*：如果您在旧主页 Google Analytics 里已经有历史访问量（例如 3,200 次浏览、1,500 位访客），把代码第 22–23 行的 `INITIAL_VIEWS` 和 `INITIAL_VISITORS` 改成对应数字即可。
   - *可选（初始地区点位）*：如果想在第 1 天就有初始点位（如香港、大连），可取消代码第 28 行 `SEED_PINS` 的注释并按同样格式填写。
6. 点击右上角 **Deploy（部署）** 保存上线。

### 第 4 步：将 KV 绑定到 Worker（最关键一步）
1. 点击左上角返回 Worker 详情页，切换到 **Settings（设置）→ Bindings（绑定）**。
2. 点击 **Add（添加）→ KV namespace**。
3. **Variable name（变量名称）** 必须严格填写为：
   ```text
   VISITOR_KV
   ```
4. **KV namespace** 下拉框选择第 2 步创建的 `longma-visitor-kv`。
5. 点击 **Deploy / Save** 保存绑定。

### 第 5 步：测试接口是否正常
1. 在 Worker 详情页顶部复制您的 Worker 网址，形如：
   ```text
   https://longma-visitors.你的子域名.workers.dev
   ```
2. 在浏览器新标签页打开 `https://longma-visitors.你的子域名.workers.dev/stats`。
3. 看到类似如下 JSON 输出即表示服务端 100% 部署成功：
   ```json
   {"views":0,"visitors":0,"regions":0,"current":{"city":"Hong Kong",...},"pins":[],"updatedAt":"..."}
   ```

### 第 6 步：把 Worker 网址填进前端 `globe.js`
1. 打开本项目根目录的 `globe.js`，找到第 18 行：
   ```js
   const VISITOR_API_URL = "";
   ```
2. 把刚才复制的网址填进去（末尾**不要**带 `/`）：
   ```js
   const VISITOR_API_URL = "https://longma-visitors.你的子域名.workers.dev";
   ```
3. 保存文件。现在本地刷新 `http://127.0.0.1:8765/` 就能立刻测试联调（`ALLOWED_ORIGINS` 已默认放行 `https://longma319.github.io` 和 `http://127.0.0.1:8765`）。

---

## 第二部分：部署到 GitHub Pages & 开启谷歌学术自动同步

### 第 7 步：推送到 `longma319.github.io` 仓库
将以下文件和文件夹全部上传/覆盖推送到您的 GitHub 仓库 `https://github.com/longma319/longma319.github.io`（`main` 或 `master` 分支）：
- `index.html`、`styles.css`、`script.js`、`publications.js`、`globe.js`、`favicon.svg`
- `Long_Ma_CV.pdf`
- `images/`（头像与 14 张高清论文配图）
- `data/scholar.json`
- `scripts/update_scholar.py`
- `.github/workflows/update-scholar.yml`
- `README.md`（以及可选保留 `cloudflare/` 备份）

> 上传后等待 1–2 分钟，访问 `https://longma319.github.io/` 即可看到全新主页；每次访问都会自动在 Cloudflare KV 中累计 Views、Visitors 和全球访客城市坐标，并实时呈现在 3D 地球仪上。

### 第 8 步：开启谷歌学术自动更新权限（可选，1 分钟）
1. 进入 `longma319.github.io` 仓库页面 → **Settings → Actions → General**。
2. 向下找到 **Workflow permissions**，勾选 **Read and write permissions** 并点击 **Save**。
3. 切换到仓库顶部的 **Actions → Update Google Scholar Metrics**，可点击 **Run workflow** 立即手动测试一次；之后每周一 UTC 02:00 会自动同步最新引用数与 h-index 到 `data/scholar.json`。

---

## 常见问题说明
- **是否会超出免费额度扣费？** 不会。Cloudflare 免费版不绑定信用卡，提供每天 100,000 次读 / 1,000 次写；即使某天访问量激增触达上限，也只会暂停当天写入、绝不会扣费，次日 UTC 0:00 自动恢复。
- **部分网络访问 `*.workers.dev` 较慢或超时怎么办？** 前端 `globe.js` 已内置 5 秒超时与本地缓存无感降级机制：正常访问过一次后会缓存最新数据，即使临时超时也会平滑回退到本地缓存或备用定位服务，绝不影响主页打开速度和正常浏览。
- **隐私安全吗？** Worker 仅使用加盐 SHA-256 匿名哈希做访客去重，**绝不存储任何访客的真实 IP 地址**，仅记录城市级经纬度。
