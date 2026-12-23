# vue-mobile-cli

一个精简的 H5 移动端模板，基于 Vue 3 + Vite + Vant + UnoCSS + Pinia + TypeScript。

## 快速开始

> 需要 Node `>=22.23.0`、pnpm `>=12.11.2`

```bash
pnpm dlx tiged TwelveFarewell/vue-mobile-cli my-app
cd my-app
pnpm i
pnpm dev
```

启动后访问 <http://localhost:3000>。

拿到模板后建议先改这几处：

- `package.json` 中的 `name`、`description`、`author`、`repository`
- `src/locales/*.json` 中的 `app.name`（页面标题）
- `build/vite/index.ts` 中 PWA 的 `name` / `short_name`
- `public/` 下的 favicon 与 PWA 图标
- `LICENSE` 中的作者名

## 常用命令

| 命令                          | 说明                                 |
| ----------------------------- | ------------------------------------ |
| `pnpm dev`                    | 本地开发（含 Mock 服务）             |
| `pnpm build:dev`              | 类型检查 + 以 `development` 模式构建 |
| `pnpm build:pro`              | 类型检查 + 以 `production` 模式构建  |
| `pnpm preview`                | 预览构建产物                         |
| `pnpm lint` / `pnpm lint:fix` | ESLint 检查 / 自动修复               |
| `pnpm typecheck`              | `vue-tsc` 类型检查                   |
| `pnpm release`                | 使用 bumpp 升级版本号并打 tag 推送   |

提交代码时会通过 git hooks 自动执行 `eslint --fix`，并用 commitlint 校验提交信息（[Conventional Commits](https://www.conventionalcommits.org/) 规范，如 `feat: xxx`、`fix: xxx`）。

## 目录结构

```text
├─ build/vite/          # Vite 插件配置（index.ts）、依赖预构建（optimize.ts）、vConsole
├─ mock/                # 本地 Mock 接口
├─ public/              # 静态资源（favicon、PWA 图标）
├─ src/
│  ├─ api/              # 接口定义
│  ├─ assets/           # 需要经过构建处理的资源
│  ├─ components/       # 全局组件（自动注册）
│  ├─ composables/      # 组合式函数（自动导入）
│  ├─ config/routes.ts  # 根路由列表（隐藏导航栏返回按钮）
│  ├─ locales/          # 国际化语言包
│  ├─ pages/            # 页面，文件即路由
│  ├─ router/           # 路由实例与全局守卫
│  ├─ stores/           # Pinia 状态
│  ├─ styles/           # 全局样式、Vant 主题变量
│  ├─ types/            # 类型声明（部分为自动生成）
│  └─ utils/            # 请求封装、i18n、页面标题等工具
├─ .env*                # 环境变量
├─ postcss.config.ts    # 移动端适配（px → vw）
├─ uno.config.ts        # UnoCSS 配置
└─ vite.config.ts       # Vite 主配置（端口、代理、别名）
```

## 页面尺寸与适配

模板使用 [postcss-mobile-forever](https://github.com/wswmsword/postcss-mobile-forever)，在构建时把 CSS 中的 `px` 转成 `vw`。**开发时直接按设计稿写 `px` 即可**。在桌面浏览器中，页面会被限制在最大宽度内并居中显示。

配置在 [postcss.config.ts](./postcss.config.ts)：

```ts
export default {
  plugins: {
    'postcss-mobile-forever': {
      appSelector: '#app',
      viewportWidth: 375, // 设计稿宽度
      maxDisplayWidth: 600, // 页面最大显示宽度，超过后不再放大
      border: true, // 桌面端显示时两侧是否加边框
      rootContainingBlockSelectorList, // 需要按视口定位的 fixed 元素
    },
  },
}
```

- **调整设计稿宽度**：修改 `viewportWidth`。注意 Vant 组件按 375 设计，并且也会被转换，所以如果设计稿是 750，**建议保持 375，把设计稿上的尺寸除以 2 再写**。否则 Vant 组件会整体缩小一半。
- **调整最大宽度**：修改 `maxDisplayWidth`。
- **fixed 元素**：在桌面端，`position: fixed` 的元素需要相对 `#app` 而不是整个视口定位。如果你自己写了底部栏、悬浮按钮等 fixed 元素，请把它的选择器加到 `rootContainingBlockSelectorList` 里。
- 修改 `postcss.config.ts` 后**需要重启** dev 服务。

**行内样式**不会经过 PostCSS 处理，需要手动转换：

```vue
<script setup lang="ts">
import vw from '@/utils/inline-px-to-vw'
</script>

<template>
  <div :style="{ marginTop: vw(16) }" />
</template>
```

如果修改了 `viewportWidth` / `maxDisplayWidth`，记得同步修改 [src/utils/inline-px-to-vw.ts](./src/utils/inline-px-to-vw.ts) 中的 `idealWidth` / `maxWidth`。

UnoCSS 已配置为把 `rem` 输出成 `px`（见 [uno.config.ts](./uno.config.ts)），所以 `p-4`、`text-sm` 等原子类同样会被转换成 `vw`。

## 路由

### 新增页面

路由由 Vue Router 根据 `src/pages` 目录自动生成，不需要手动注册：

| 文件                        | 路由        |
| --------------------------- | ----------- |
| `src/pages/index.vue`       | `/`         |
| `src/pages/about/index.vue` | `/about`    |
| `src/pages/user/[id].vue`   | `/user/:id` |
| `src/pages/[...all].vue`    | 404 兜底    |

每个页面用 `<route>` 自定义块声明路由名和 meta：

```vue
<route lang="json5">
{
  name: 'About',
  meta: {
    keepAlive: false,
  },
}
</route>
```

`name` 同时会用于页面标题。导航栏标题和 `document.title` 都读取语言包里的 `navbar.<路由名>`，所以新增页面时要在 `src/locales/*.json` 中补上：

```json
{
  "navbar": {
    "About": "关于"
  }
}
```

路由类型（`src/types/route-map.d.ts`）会在 dev 时自动生成，`router.push({ name: 'About' })` 有完整的类型提示。

### 根页面（隐藏返回按钮）

在 [src/config/routes.ts](./src/config/routes.ts) 中声明的路由名，导航栏不会显示左侧返回箭头：

```ts
export const rootRouteList: readonly string[] = [
  'Home',
]
```

### KeepAlive 页面缓存

需要两步：

1. 在 `<route>` 块中开启 `keepAlive`；
2. 用 `defineOptions` 设置组件 `name`，**必须与路由 `name` 完全一致**。`<keep-alive :include>` 匹配的是组件名。

```vue
<script setup lang="ts">
defineOptions({
  name: 'List',
})
</script>

<route lang="json5">
{
  name: 'List',
  meta: {
    keepAlive: true,
  },
}
</route>
```

实现原理：全局前置守卫（[src/router/index.ts](./src/router/index.ts)）在进入页面时，把 `meta.keepAlive` 为 `true` 的路由名写入 [routeCache store](./src/stores/modules/routeCache.ts)，`App.vue` 再把这个列表传给 `<keep-alive :include>`。

如果需要在某个时机清除缓存，可以在 store 里加一个移除方法，从 `routeCaches` 中删掉对应路由名。

### 全局守卫

[src/router/index.ts](./src/router/index.ts) 中的 `beforeEach` 负责进度条、页面缓存和页面标题，登录校验之类的逻辑也加在这里。

## 网络请求

[src/utils/request.ts](./src/utils/request.ts) 封装了 axios：

- `baseURL` 读取环境变量 `VITE_APP_API_BASE_URL`
- 请求拦截器会把 `localStorage` 中 `access_token` 的值放到请求头 `Access-Token` 中（键名见 `REQUEST_TOKEN_KEY` 和 `src/stores/mutation-type.ts`）
- 响应拦截器直接返回 `response.data`
- 403 / 401 时会弹出 Vant `Notify` 提示

在 `src/api/` 中定义接口：

```ts
import request from '@/utils/request'

interface Item {
  id: number
}

export function getList(params: { page: number }) {
  return request.get<Item[]>('/list', { params })
}
```

### 开发代理

在 [vite.config.ts](./vite.config.ts) 的 `server.proxy` 中填写后端地址，`/api` 前缀会在转发时去掉：

```ts
const server = {
  proxy: {
    '/api': {
      target: 'http://your-backend.com',
      changeOrigin: true,
      rewrite: path => path.replace(/^\/api/, ''),
    },
  },
}
```

## Mock

使用 [vite-plugin-mock-dev-server](https://github.com/pengzhanbo/vite-plugin-mock-dev-server)，仅在 `pnpm dev` 时生效。在 `mock/modules/` 下新建 `xxx.mock.ts`：

```ts
import { defineMock } from 'vite-plugin-mock-dev-server'
import { builder } from '../util'

export default defineMock({
  url: '/api/list',
  delay: 300,
  body: () => builder([{ id: 1 }]),
})
```

匹配到 Mock 的请求会直接返回 Mock 数据，没有匹配到的请求才会走上面的代理。

## 环境变量

| 文件               | 生效场景                     |
| ------------------ | ---------------------------- |
| `.env`             | 所有模式                     |
| `.env.development` | `pnpm dev`、`pnpm build:dev` |
| `.env.production`  | `pnpm build:pro`             |

| 变量                    | 说明                                                                             |
| ----------------------- | -------------------------------------------------------------------------------- |
| `VITE_APP_PUBLIC_PATH`  | 部署的公共路径（Vite `base` 和路由 history 的 base），部署在子目录时改为 `/sub/` |
| `VITE_APP_API_BASE_URL` | 接口请求前缀                                                                     |
| `VITE_APP_OUT_DIR`      | 构建输出目录，默认 `dist`                                                        |
| `VITE_APP_VCONSOLE`     | 是否启用 vConsole 调试面板                                                       |

新增的变量必须以 `VITE_` 开头，才能在代码中通过 `import.meta.env.VITE_XXX` 读取。

## vConsole

在真机上调试时，把 `.env`（或对应模式的 env 文件）中的 `VITE_APP_VCONSOLE` 改为 `true`，然后重启。vConsole 的主题会跟随深色模式自动切换。

## 深色模式

[src/composables/dark.ts](./src/composables/dark.ts) 导出的函数已被自动导入，可以直接使用：

```ts
isDark.value // 当前是否为深色
toggleDark() // 切换深色 / 浅色
```

- 默认跟随系统设置，用户手动切换后会记在 `localStorage` 中
- `App.vue` 通过 `<van-config-provider :theme>` 让 Vant 组件同步切换
- UnoCSS 中可以使用 `dark:` 前缀，例如 `class="bg-white dark:bg-black"`
- `index.html` 中的内联脚本会在页面加载前设置 `dark` 类，避免页面闪烁

## 主题与样式

- 全局样式：[src/styles/app.less](./src/styles/app.less)
- Vant 主题变量覆盖：[src/styles/var.less](./src/styles/var.less)，写在 `:root:root` 下以提高优先级，可用变量见 [Vant 主题定制](https://vant-ui.github.io/vant/#/zh-CN/config-provider)
- 原子化 CSS：[UnoCSS](https://unocss.dev/)（Wind4 预设，兼容 Tailwind 写法），支持 attributify 写法；图标使用 `i-carbon:xxx`，图标库为 [Carbon](https://icones.js.org/collection/carbon)

## 国际化

- 语言包在 `src/locales/`，默认提供 `zh-CN`、`en-US`、`ko-KR`
- 可选语言列表和默认语言在 [src/utils/i18n.ts](./src/utils/i18n.ts) 中配置（`languageColumns`、`FALLBACK_LOCALE`），Vant 组件的语言会同步切换
- 模板中使用 `$t('key')`，脚本中使用 `const { t } = useI18n()`
- 切换语言：`locale.value = 'en-US'`（`locale` 已被自动导入）

**不需要多语言时**：可以从 `languageColumns` 和 `vantLocales` 中删掉多余的语言，并删除对应的 json 文件。

## 自动导入

以下内容可以直接使用，无需 `import`：

- `vue`、`vue-router`、`@vueuse/core`、`vue-i18n`（`useI18n`）、`@unhead/vue`（`useHead` 等）的 API
- `src/composables/` 下导出的函数
- `src/components/` 下的组件，以及所有 Vant 组件（`<van-button>` 等）

> Vant 中以函数形式调用的组件（`showToast`、`showDialog`、`showNotify`、`showImagePreview`）的样式已在 `src/main.ts` 中手动引入。

## 状态管理

`src/stores/modules/` 下新建 store，在 [src/stores/index.ts](./src/stores/index.ts) 中导出。已集成 [pinia-plugin-persistedstate](https://prazdevs.github.io/pinia-plugin-persistedstate/zh/)，需要持久化时在 store 的第三个参数中加上 `{ persist: true }`。

## 部署

执行 `pnpm build:pro`，产物在 `dist/` 中。路由使用 history 模式，服务器需要把所有路径回退到 `index.html`，以 Nginx 为例：

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

## License

[MIT](./LICENSE)
