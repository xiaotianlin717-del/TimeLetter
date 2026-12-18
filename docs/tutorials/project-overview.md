# Next.js + TypeScript 项目实战：从零实现 TimeLetter 未来来信与本地草稿原型

本文基于 TimeLetter v0.1.1 的真实代码和实际验证结果整理。部分代码与文章经过 AI 辅助生成；发布前由作者本人核验，并按平台要求设置 AI 内容标识。

## 1. 项目背景与功能范围

TimeLetter 让用户为未来的自己写一封信，选择一个纪念日期，并保存在当前浏览器中。本版定位为可复现的前端交互原型，重点是书信式界面、草稿生命周期和日期规则。界面包含原创 CSS 信封设计、六套主题预览、六种写作灵感、编辑弹窗和本地草稿列表。

![真实首页截图](../screenshots/home.png)

截图来自实际生产构建，测试文案为合成内容。当前主题属于视觉预览；账号、数据库、可信服务端时间锁、邮件提醒和支付属于后续模块。

## 2. 技术架构与目录

项目采用 Next.js 16.5.3、React 19.3.1、TypeScript、Tailwind CSS 4.3.3，交互层使用客户端组件，浏览器存储使用 localStorage。页面由 App Router 构建，生产构建输出静态页面。

```text
src/app/page.tsx
    └─ TimeLetterHome (Client Component)
        ├─ src/lib/letter-rules.ts  日期与校验
        ├─ src/lib/local-drafts.ts 本地草稿解析与合并
        └─ browser localStorage
tests/                             Node.js test runner
scripts/browser_smoke.py           Playwright 实际界面回归
.github/workflows/quality.yml      持续集成定义
```

在这个规模的产品原型中，日期规则、存储逻辑和视觉组件分离，可以降低测试成本，也让未来迁移到后端时更容易辨别客户端与真实安全边界。

## 3. 关键实现一：避免 UTC 日期偏移

日期输入框使用日历日期，例如 2026-12-19。JavaScript 的 toISOString() 输出 UTC 时间，UTC+8 凌晨时把时间截取为日期可能提前一天。本版在 src/lib/letter-rules.ts 中采用本地年月日格式化：

```typescript
export function toLocalDateString(date: Date): string {
  return [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
```

月份和年份快捷选项采用日历运算，月末及闰日按目标月份的最后一天收敛。日期解析还会通过格式化后的值与原值比较，防止 2 月 30 日被运行时自动归一到 3 月。测试覆盖北京时间凌晨和 America/Los_Angeles。

## 4. 关键实现二：草稿自动保存与异常保护

编辑器采用 650 毫秒防抖自动保存。保存前读取最新的本地记录，并使用稳定 ID 合并，而非依据页面上可能过期的数组覆盖存储。

```typescript
export function upsertDraft(drafts: LetterDraft[], draft: LetterDraft): LetterDraft[] {
  return [draft, ...drafts.filter((item) => item.id !== draft.id)]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
```

代码位置：src/lib/local-drafts.ts。

此前快速关闭弹窗可能导致防抖任务被取消。修复后，关闭动作会同步保存尚未持久化的内容；页面离开时尝试补写。读取存储时检查字段、长度、ID 唯一性和时间戳；损坏的 JSON 或记录触发错误提示，保留原数据。草稿列表显示全部记录，删除动作只针对指定 ID。

![真实编辑器截图（合成文案）](../screenshots/composer.png)

用户仍需主动备份重要内容。本地存储可能被浏览器清理，同一设备的不同标签也没有数据库事务级并发保证。

## 5. 关键实现三：隐私与基础 Web 安全

本版无需 API Key 或登录。交互测试没有产生外部 HTTP 请求。信件字段以 React 文本渲染，实际浏览器检查了含 HTML 标签的合成标题，页面只显示文字。生产服务器还返回 nosniff、禁止嵌入、Referrer-Policy 和部分 CSP 等基础响应头。

需要特别区分：localStorage 是本机的未加密存储，日期状态只是展示与输入校验，真实信件权限和内容解锁需要数据库权威时间、身份认证与服务端授权。

## 6. 移动端与实际测试

![390px 移动端视口](../screenshots/mobile.png)

2026-12-18，Linux、Node v24.24.0、npm v11.21.3、Chromium 158.0.8127.0：

| 检查 | 结果 |
|---|---|
| npm ci | 通过 |
| ESLint / TypeScript | 通过 |
| Node 单元测试 | 17/17，上海、洛杉矶时区分别通过 |
| 生产构建 | 通过 |
| 浏览器验收 | 14 组通过，包括编辑、恢复、删除、异常输入、响应头和四种视口 |
| 官方 npm 全量 / 生产审计 | 各报告 0 项已知漏洞 |

依赖锁中有 460 个包路径条目，许可证清单已生成。第三方组件适用各自许可，公开发布与商业部署另行审核。

## 7. 本地复现

Node.js 24 和 npm：

```powershell
npm ci
npm run dev
```

浏览器打开 http://localhost:3000。

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm audit --registry=https://registry.npmjs.org
npm audit --omit=dev --registry=https://registry.npmjs.org
```

## 8. 后续开发

下一步考虑用户认证、PostgreSQL 权限策略、真实时间锁、后台持久化任务、邮件投递、私有附件和长期备份策略；每项独立设计和验证。

当前目标仓库为私有，远程上传与 CI 状态待实际验证；在线服务待部署。最终文章发布时仅添加经核验且获准公开的链接。自有代码 MIT 授权，第三方资源沿用原许可。

本文记录的是实际可运行的前端原型和工程修复过程，准确披露当前功能与安全边界，是后续研发的基础。
