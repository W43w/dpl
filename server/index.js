import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { CONFIG } from "./config.js";
import generateRouter from "./routes/generate.js";
import resolveRouter from "./routes/resolve.js";
import { startDomainHealthCheckJob } from "./services/healthCheck.js";

import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// 中间件配置
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 挂载路由
app.use(resolveRouter);
app.use("/api", generateRouter);

// 静态文件托管（优先匹配 Vite 打包目录 lanuch 或 dist）
const lanuchPath = path.join(__dirname, "../lanuch");
const distPath = fs.existsSync(lanuchPath) ? lanuchPath : path.join(__dirname, "../dist");
app.use("/lanuch", express.static(distPath));
app.use("/reader", express.static(distPath));
app.use(express.static(distPath));

// SPA 单页路由退回兜底
app.get("*", (req, res) => {
  res.sendFile(path.join(distPath, "index.html"), (err) => {
    if (err) {
      res.status(200).send(`
        <!DOCTYPE html>
        <html lang="zh-CN">
        <head><meta charset="UTF-8"><title>数字脉动 · 内容服务平台</title></head>
        <body style="background:#F8FAFC;color:#1E293B;font-family:sans-serif;text-align:center;padding-top:100px;">
          <h2>数字脉动 · 内容服务平台</h2>
          <p>页面资源尚未就绪，请先执行构建后再访问。</p>
        </body>
        </html>
      `);
    }
  });
});

// 启动服务器
app.listen(CONFIG.PORT, () => {
  console.log(`===========================================`);
  console.log(`数字脉动入口服务已启动`);
  console.log(`服务运行端口: http://localhost:${CONFIG.PORT}`);
  console.log(`===========================================`);

  // 启动定时域名健康检测任务
  startDomainHealthCheckJob();
});
