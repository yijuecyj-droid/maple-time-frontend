# 前端部署(Vercel)

先部署后端(见后端 `docs/DEPLOY.md`),拿到后端网址,再部署前端。

## 步骤

1. 把本项目推到 GitHub。
2. Vercel → **Add New → Project** → 导入这个仓库。
3. Vercel 会自动识别 **Vite**,保持默认:
   - Build Command:`npm run build`
   - Output Directory:`dist`
4. **Environment Variables** 添加一项:

   | 名称 | 值 |
   |---|---|
   | `VITE_API_BASE` | 后端网址,如 `https://maple-time-api-xxxx.onrender.com` |

   (末尾有没有 `/` 都可以,程序会自动处理。)
5. 点 **Deploy**,得到前端网址,如 `https://maple-time.vercel.app`。
6. **回到 Render**,把后端的 `CORS_ORIGIN` 改成这个前端网址 → Save → 后端会自动重新部署。

> 改了 `VITE_API_BASE` 之后必须在 Vercel 重新部署一次才会生效(它是构建时写进网页的)。

## 上线验收(用手机)

1. 打开前端网址 → 切「卖」→ 开村 → 发一个摊位。
2. **换另一台手机**打开同一个网址 → 「买」页面应该能看到刚才的摊位 → 预约 → 完成 → 打 5 星。
3. 回到第一台手机,**刷新页面**,切「卖」→ 村庄还在(身份保存在浏览器里)。
4. 打开等级页:EXP 要等延迟期(默认 7 天)+ 下一次自动结算才到账。
   演示时可在 Render 把 `HOLD_DAYS` 设为 `0`、`SETTLEMENT_INTERVAL_MINUTES` 设为 `5`。

## 常见问题

- **页面显示"这条小路暂时走不通" / 浏览器报 CORS 错误**:后端的 `CORS_ORIGIN`
  和你打开的前端网址不完全一致(注意 `https://`)。多个网址用逗号分隔。
- **第一次打开很慢**:Render 冷启动,等几秒即可(付费 Starter 不会休眠)。
- **换了浏览器/手机看不到自己的村庄**:身份目前只存在当前浏览器里;
  正式登录系统(手机号 / Google 登录)是下一阶段的功能。
