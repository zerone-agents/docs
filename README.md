# Zerone Docs

Zerone App、Agent Hub、Agent Runtime 和 Agent SDK 的统一 Mintlify 文档站。

## 本地预览

需要 Node.js 24.21.0。安装依赖后启动预览：

```bash
npm ci
npm run dev
```

## 验证

```bash
npm run validate
```

公开内容位于仓库根目录的 `index.mdx`、`app/`、`hub/`、`runtime/` 和 `sdk/`。内部协作资料由 `.mintignore` 排除，不得链接进公开导航。`main` 是发布分支；正式域名与 Mintlify 项目信息在上线前记录到部署证据中。
