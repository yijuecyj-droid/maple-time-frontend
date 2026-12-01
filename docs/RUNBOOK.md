# Maple Time 本地联调手册

## 准备

- Node.js 18 或以上版本。
- 后端目录：`/Users/nowornever/Downloads/maple-backend`
- 前端目录：`/Users/nowornever/Downloads/maple-frontend`

首次运行时，分别进入两个目录执行一次 `npm install`。

## 启动后端

打开第一个终端：

```bash
cd /Users/nowornever/Downloads/maple-backend
npm run dev
```

看到 `Maple Time API listening at http://localhost:3000` 即表示后端可用。
默认使用进程内存保存数据；停止后端后，本次创建的数据会清空。

## 启动前端

打开第二个终端：

```bash
cd /Users/nowornever/Downloads/maple-frontend
VITE_API_BASE=http://localhost:3000 npm run dev
```

打开 Vite 打印的地址，通常是 <http://localhost:5173>。`VITE_API_BASE` 是必填
配置，前端不会内置 API 地址。

如果后端运行在其他地址，改为对应地址：

```bash
VITE_API_BASE=http://127.0.0.1:4000 npm run dev
```

## 完整点击路径

1. 点击顶部的“卖”，输入名字并点击“开村”。
2. 填写摊位名称、分类和大于 0 的价格，点击“发布摊位”。
3. 确认新摊位出现在“我的摊位”，再点击顶部的“买”。
4. 在“逛逛”找到刚发布的摊位，点击“预约”，页面显示“已下单”。
5. 点击“完成”，页面显示“已完成”并出现 1–5 星评价。
6. 点击第 5 颗星，页面显示“谢谢你的评价！”。
7. 本地演示时，可在第三个终端立即触发开发结算：

   ```bash
   curl -X POST http://localhost:3000/dev/settle
   ```

   返回的 `touchedUserIds` 是本次 EXP 已到账的用户。
8. 切回“卖”，点击“查看等级”，再点击“刷新等级”，即可看到最新 EXP。

等级页按后端返回值展示。完成订单后 EXP 需要等待后端结算，因此刚完成的订单
可能暂时仍显示 0 EXP；页面会提示“完成订单后,经验会在结算后到账”。
`POST /dev/settle` 会把结算时间快进到 hold 期之后，仅由后端开发启动模式注册；
使用 `NODE_ENV=production npm run dev` 时该接口返回 404。

## 验证命令

前端：

```bash
cd /Users/nowornever/Downloads/maple-frontend
npm test
npm run typecheck
```

后端：

```bash
cd /Users/nowornever/Downloads/maple-backend
npm test
```

后端已允许来自 `http://localhost:5173` 和 `http://127.0.0.1:5173` 的本地
前端跨域请求。如果 Vite 自动换到其他端口，请先停止占用 5173 的进程，再重新启动。
