# TimeLetter v0.1.1 — 2026-12-18 发布验收报告

## 本轮范围
原始 ZIP 中为 Next.js 16.5.3 / React 19.3.1 / Tailwind 4.3.3 / TypeScript 本地草稿前端原型。恢复源码及原 Git 历史后新增修复版。目标账号经用户核对为 LT-12345；MIT 已授权；最新选择为**完整保留 Git 历史，暂时私有发布，另行审核后再公开**。

## 已完成修复
- UTC 日期转换导致 UTC+8 凌晨日期提前：采用本地日历格式、严格日期解析及月末/闰年回归。
- 草稿快速关闭丢失防抖更新：关闭时同步保存，pagehide 尝试补写。
- 损坏 / 重复 ID / 超长本地记录：拒绝覆盖，提示检查；写入前读取已有记录。
- 列表只显示 4 条：展示所有草稿。
- 清洁构建中的 LayoutProps：typecheck 脚本先执行 next typegen。
- 移除旧模板视觉文件，新增品牌图标、基础响应头、权限策略及 CI。
- 形成 MIT、自有资产台账、依赖许可证清单、项目截图和 CSDN 技术稿。

## 实际验证
Linux, Node v24.24.0 / npm 11.21.3 / Chromium 158.0.8127.0 / Python Playwright 1.62.0。
浏览器正式下载受当前网络限制，通过独立、固定版本的 @sparticuz/chromium 158.0.1 测试工具运行；浏览器二进制和工具不随项目分发。
| 项目 | 命令/证据 | 结果 |
|---|---|---|
| 锁文件安装 | npm ci | PASS |
| Lint | npm run lint | PASS |
| 类型 | npm run typecheck | PASS |
| 单元测试 | TZ=Asia/Shanghai npm test | 17/17 PASS |
| 单元测试 | TZ=America/Los_Angeles npm test | 17/17 PASS |
| 生产编译 | npm run build | PASS |
| 实际端到端 | scripts/browser_smoke.py | 14 组 PASS |
| npm 全量 | npm audit --registry=https://registry.npmjs.org | 0 项已知漏洞 / exit 0 |
| npm 生产 | npm audit --omit=dev --registry=https://registry.npmjs.org | 0 项已知漏洞 / exit 0 |
| 依赖许可 | docs/dependency-licenses.tsv | 460 条锁文件元数据；source-only 核验 |
| 素材及截图 | ASSET_LICENSES.md | 真实截图、合成测试内容，模板图标已移除 |
| Git 和敏感信息 | 发布前 staged 及历史常见密钥模式扫描 | 见交接报告/verification |
| GitHub | 连接账号已核验，私有目标仓库，CLI 授权与推送待执行 | BLOCKED |
| GitHub CI | 已提交工作流定义，远程运行待核验 | NOT_RUN |
| CSDN | docs/tutorials/project-overview.md 审核稿 | 待本人发布 |
| 公网正式部署 | 账号、生产基础设施均待独立配置 | NOT_RUN |

## 适用范围
当前适合私有代码仓库与个人学习演示。真实私人信件、付费商业运营、云端账号、邮箱投递、生产数据隔离均需要另行实现和验收。Git 历史含非 noreply 提交邮箱及旧模板素材，按用户选择保持私有；公开前由用户确认历史范围并核验权属与隐私。依赖许可元数据并非全面法律审核，若分发编译产物、二进制或启动正式运营，需补齐相应的 NOTICE、源代码/归属义务审查和商标、域名、隐私政策等专业审核。
