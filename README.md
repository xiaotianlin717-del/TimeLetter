# TimeLetter · 写一封信，寄给未来的自己

**v0.1.1｜Next.js + React + TypeScript + Tailwind CSS**

一个关于时间与记忆的中文响应式 Web 前端原型，帮助用户记录未来寄语、设定纪念日期并在当前浏览器管理草稿。

> 演示隐私提示：草稿保存在本机浏览器 localStorage 中，属于未加密的本地演示。请使用虚构内容；清除浏览器站点数据会删除草稿。真实账号、服务端时间锁、邮件投递和云端备份属于未来的生产阶段。

![实际首页](docs/screenshots/home.png)

## 已实现功能

- 响应式中文首页、原创信封插画、六种主题预览和写信灵感；
- 信件输入、日期快捷选择、自动保存、手动保存、刷新恢复、删除和完整草稿列表；
- 本地日历日期处理、月末和闰年规则，输入验证、异常草稿防覆盖；
- 浏览器文本渲染与基础 HTTP 安全响应头。

![实际写信页面](docs/screenshots/composer.png)

![390px 移动端视口](docs/screenshots/mobile.png)

## 本地运行

Node.js 24、npm；本轮使用 Node v24.24.0、npm v11.21.3。

```powershell
npm ci
npm run dev
```

打开 http://localhost:3000。生产版本运行：`npm run build`，再执行 `npm run start`。

## 工程验证

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm audit --registry=https://registry.npmjs.org
npm audit --omit=dev --registry=https://registry.npmjs.org
```

本轮 2026-12-18：17 项单元测试在 Asia/Shanghai 和 America/Los_Angeles 分别通过；14 组 Chromium 实际浏览器验收通过；Lint、TypeScript、生产构建通过；官方 npm 全量与生产依赖审计分别报告 0 项已知漏洞。证据与适用范围见 [验证报告](docs/PROJECT_STATUS.md)。

浏览器回归脚本（另需 Python 及 Playwright 1.62.0）：

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install playwright==1.62.0
.\.venv\Scripts\python.exe -m playwright install chromium
# 在独立终端启动：npm run start -- --port 3456
.\.venv\Scripts\python.exe scripts/browser_smoke.py
```

CI 工作流已编写，远程运行结果待 GitHub 同步后验证。

## 工程结构

- src/app：App Router 页面、元数据、样式与品牌图标
- src/components/timeletter-home.tsx：首页和互动编辑器
- src/lib：日历规则与本地草稿数据处理
- tests：Node.js 原生测试
- scripts/browser_smoke.py：生产构建浏览器回归
- docs：设计、合规、技术教程、截图与测试证据
- .github/workflows/quality.yml：CI 检查

## 文档与许可

- [架构](docs/ARCHITECTURE.md) · [产品范围](docs/PRD.md) · [安全与隐私](docs/SECURITY.md)
- [素材授权](ASSET_LICENSES.md) · [第三方声明](THIRD_PARTY_NOTICES.md) · [依赖清单](docs/dependency-licenses.tsv)
- [本地运行及部署](docs/DEPLOYMENT.md) · [CSDN 技术稿](docs/tutorials/project-overview.md) · [变更记录](CHANGELOG.md)

项目自有代码采用 [MIT](LICENSE)，第三方组件各自遵守原许可证。品牌名称、商标、正式商业运营和生产部署按实际用途独立审核。

GitHub 目标为私有仓库，远端提交与 CI 状态待验证；CSDN 文章为审核稿；线上体验地址待部署。
