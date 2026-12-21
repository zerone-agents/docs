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

公开内容分为 `zh/`（中文）和 `en/`（英文），每种语言包含首页、`guides/`、`app/`、`hub/`、`runtime/` 和 `sdk/`。共享图片放在 `images/`，语言相关片段放在 `snippets/`。通过 Mintlify 原生语言菜单切换；根入口和旧的无语言前缀地址默认重定向到中文。浏览器语言自动跳转留待后续 Cloudflare Worker 实施。

新增或修改页面时同步维护两种语言、各自导航及内部链接。校验器检查页面对应关系、语言前缀、旧链接重定向及每种语言的产品 Tab。内部协作资料由 `.mintignore` 排除，不得链接进公开导航。`docs/superpowers/` 不进入版本控制。`main` 是发布分支，正式站点为 https://docs.zerone.run。

## 许可

原创文档正文采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)，站点代码和原创示例采用 [MIT](LICENSES/MIT.txt)。转载时请注明 Zerone Docs 和贡献者，附上[原文](https://docs.zerone.run/)及许可链接，并注明改动。

品牌、标志、产品截图、服务协议和隐私政策不在上述授权范围内。其他仓库的摘编内容及第三方图标保留原许可，详见 [LICENSE](LICENSE)。
