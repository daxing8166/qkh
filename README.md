# 邱克洪大师酒品牌推广页

深色东方美学响应式单页，使用原生 HTML、CSS、JavaScript 与 Vite。适用于 GitHub Pages，已包含自动部署工作流。

## 页面内容

- 大师与产品首屏
- 品牌缘起：川菜与川酒文化
- 产品特点：大师酿造、纯粮固态、醇柔净爽
- 产品美学与图片放大预览
- 家宴、小酌、礼赠场景
- 品鉴／团购预定表单：字段校验、本机保存、复制与下载
- 手机端导航、键盘操作及减少动态效果适配

## 预定信息处理

本版本按“微信／电话人工对接”设计：

1. 客户填写姓名、手机号、预定类型、数量、期望用酒日期与备注。
2. 页面在客户本机生成预订单，不会自动上传到服务器。
3. 客户点击“复制预订单”或“下载预订单”，再主动通过微信或电话发送给品牌客服。
4. 最近一份预订单仅暂存在当前浏览器的 `localStorage` 中，清除浏览器数据即可删除。

页面未预设未经提供的客服微信或电话号码，也未接入支付、第三方表单或外部数据接口。

## 本地预览

需要 Node.js 22.12 或更新版本。

```bash
npm install
npm run dev
```

打开终端显示的本地地址。构建静态文件：

```bash
npm run build
```

构建结果位于 `dist/`。

## 部署到 GitHub Pages

当前仓库使用 GitHub Pages 的 `main` 分支根目录作为发布源。页面直接加载 `src/style.css` 和 `src/main.js`；`images/` 与 `favicon.svg` 是从 `public/` 同步到根目录的静态资源。推送到 `main` 后由 Pages 自动发布。

修改产品图片或图标后，在项目根目录同步静态资源：

```bash
cp -R public/images/. images/
cp public/favicon.svg favicon.svg
```

可运行 `npm ci && npm run build` 验证页面构建。提交并推送到 `main` 分支后，GitHub Pages 会自动更新。项目仓库的访问地址通常为 `https://<用户名>.github.io/<仓库名>/`。

## 修改内容

- 品牌文案与页面结构：`index.html`
- 颜色、字体与响应式布局：`src/style.css`
- 菜单、图片预览等交互：`src/main.js`
- 产品图片：`public/images/`
- 部署设置：`.github/workflows/deploy.yml`

图片使用相对路径，因此无需根据仓库名额外修改资源地址。

## 素材说明

两张产品图片及品牌资料均由用户提供；页面未使用第三方图片、在线字体或外部脚本。产品具体参数请以实物标签及官方信息为准。
