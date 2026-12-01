# START HERE — Maple Time Frontend (Web)

跟后端一样的玩法:**一次一个阶段,测试先行,每步验证。**
后端已完成(Phase 0–6);这个仓库把它变成能看能点的 Web 界面。

## 1. 先验证环境(解压后)

```bash
npm install
npm test            # 应看到 3 个测试通过 ✅(Phase 0 已做好)
npm run typecheck   # 应干净
```

需要 Node.js ≥ 18。

## 2. 把这段贴给 Codex 开始

> 请先完整读取 `AGENTS.md`、`docs/ROADMAP.md` 和 `docs/API.md`,然后只实现
> `docs/ROADMAP.md` 里第一个未完成的阶段(Phase 1,API client),严格测试先行:
> 先写验收测试、让它失败,再写最少的代码让测试通过。跑 `npm test` 全绿、
> `npm run typecheck` 干净后,在 ROADMAP 打勾,给我简短总结,然后停下,
> 不要开始下一个阶段。

## 3. 每个阶段之后(跟后端一样的循环)

1. 你自己跑 `npm test`,确认全绿(看 `Tests X passed`,没有 failed)
2. 绿了就说:

> 继续 `docs/ROADMAP.md` 里下一个未完成的阶段,同样规则。

一路做到 Phase 5(等级页)—— 那时你就能在浏览器里**打开 Maple Time、
发摊位、下单、看等级涨**。Phase 6 把它接上你真实的后端。

## 阶段一览

```
Phase 0  骨架 + 主题 + ApiClient 接口   ✅ 已做好
Phase 1  HTTP API client(对接后端合约)
Phase 2  App 外壳 + 买/卖模式切换
Phase 3  卖家流程:开村 + 发摊位
Phase 4  买家流程:浏览 + 下单 + 完成 + 评价
Phase 5  等级页(整个循环看得见)
Phase 6  接上真实后端,浏览器里走通全程
```

## 想先看看长什么样?

```bash
npm run dev
```
浏览器打开提示的地址,能看到 Phase 0 的品牌外壳(后面每个阶段做完都可以
这样随时打开看)。

## 重要文件

```
AGENTS.md        ← Codex 自动读的规则(栈、TDD、设计语言)
docs/ROADMAP.md  ← 分阶段计划 + 每阶段验收测试
docs/API.md      ← 后端接口合约(前端照这个调)
src/shared/      ← 主题色、ApiClient 接口、FakeApiClient(测试用)
```
