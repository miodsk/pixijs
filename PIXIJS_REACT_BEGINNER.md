# PixiJS v8 + @pixi/react 初学者教程

这份文档依据 `PixiJS v8` 和 `@pixi/react v8` 官方文档整理，目标是帮助初学者先建立正确心智模型，再开始写代码。

适用版本：

- `pixi.js@8.x`
- `@pixi/react@8.x`

如果你只想先记住一句话：

> `PixiJS` 是 2D 渲染引擎，`@pixi/react` 是它的 React 薄封装，让你可以用 JSX 写 Pixi 场景。

## 先建立最重要的脑图

```text
Assets -> Texture -> Sprite

Application
  -> renderer
  -> ticker
  -> stage (根 Container)
      -> Container
          -> Graphics / Sprite / Text / ...
```

把这张图翻译成人话：

- `Application` 是应用入口。
- `stage` 是根场景节点，本质上是一个 `Container`。
- `Container` 用来分组和组织层级。
- `Graphics` 画图形，`Sprite` 画图片，`Text` 画文字。
- `Assets` 负责加载资源。
- `Texture` 是图片内容本身。
- `Sprite` 用 `Texture` 把图片显示出来。
- `ticker` 负责每帧更新。

## `PixiJS` 和 `@pixi/react` 是什么关系

根据 `@pixi/react` 官方文档：

- 它是 PixiJS 的 thin wrapper。
- 理论上 PixiJS 里能做的事，在 `@pixi/react` 里都能做。
- 它不是另一套渲染引擎，只是换了一种写法。

例如：

```tsx
<pixiSprite x={100} y={80} texture={texture} />
```

底层仍然对应 PixiJS 的 `Sprite`。

## 先认识这些核心概念

下面这张表尽量覆盖你入门最常遇到的对象。

| 概念 | 官方定位 | 初学者怎么理解 | `@pixi/react` 对应 |
| --- | --- | --- | --- |
| `Application` | 应用入口，管理 renderer、stage、ticker | 整个 Pixi 世界的启动器 | `<Application>` |
| `renderer` | 真正把内容画到 canvas 的渲染器 | 画图机器 | 一般由 `<Application>` 封装 |
| `stage` | 根显示容器 | 最外层场景根节点 | `<Application>` 的子组件可以理解为挂在这里 |
| `Container` | 通用容器，持有 children，并支持 transform、mask、filter | 分组盒子 / 图层节点 | `<pixiContainer />` |
| `Graphics` | 绘制线、圆、矩形、路径，也常用于 mask 和 hit area | 代码画图 | `<pixiGraphics />` |
| `Sprite` | 最常用的显示对象之一，用纹理渲染图片 | 图片精灵 | `<pixiSprite />` |
| `Text` | 普通文本显示对象 | 文字节点 | `<pixiText />` |
| `BitmapText` | 位图字体文本 | 更偏性能型文字 | `<pixiBitmapText />` |
| `AnimatedSprite` | 多帧纹理动画 | 帧动画精灵 | `<pixiAnimatedSprite />` |
| `TilingSprite` | 平铺纹理的显示对象 | 背景平铺很好用 | `<pixiTilingSprite />` |
| `Texture` | 表示一张图或图的一部分；自身不负责加载 | 图片内容 / 纹理切片 | 作为普通对象传给 `texture` prop |
| `Spritesheet` | 图集，包含一批命名纹理 | 一张大图切很多小图 | 普通对象 |
| `Assets` | 全局单例，负责加载、缓存、卸载资源 | 资源加载器 + 缓存仓库 | 直接调用 `Assets.load()` |
| `Ticker` | 每帧更新循环 | 动画时钟 | `useTick()` 或 `app.ticker` |
| `eventMode` | 控制交互行为 | 这个对象能不能点、怎么点 | 同名 prop |
| `mask` | 限制可见区域 | 遮罩 | `mask` prop |
| `filters` | 过滤和后处理效果 | 模糊、发光、颜色处理 | `filters` prop |
| `RenderTexture` | 离屏渲染结果纹理 | 先渲染成图再复用 | 普通对象 |
| `ParticleContainer` | 大量对象的高性能容器 | 粒子 / 大量 sprite 优化 | 需要 `extend` 后使用 |

如果你是刚开始学，先盯住这 7 个：

- `Application`
- `Container`
- `Graphics`
- `Sprite`
- `Texture`
- `Assets`
- `Ticker`

## 每个核心概念的常用属性 / 方法速查

这一节不是完整 API 手册，而是给初学者看的“高频属性速查表”。

你可以先抓住这些最常用的，再去看官方完整文档。

### `Application`

`Application` 是 Pixi 应用入口。它自己既有“实例属性”，也有“初始化配置”。

常见实例属性：

- `canvas`：最终显示内容的 `canvas` 元素。
- `stage`：根场景节点，类型是 `Container`。
- `renderer`：负责真正绘制的渲染器。
- `ticker`：每帧更新循环。
- `screen`：当前可见区域矩形，常用来取屏幕宽高。

原生 PixiJS 初始化时最常见的配置：

- `width`：画布宽度。
- `height`：画布高度。
- `backgroundColor` / `background`：背景色。
- `resizeTo`：让应用自动跟随某个 `HTMLElement` 或 `window` 的尺寸。
- `autoStart`：是否自动开始渲染循环。
- `sharedTicker`：是否使用共享 `Ticker`。
- `preference`：优先使用 `webgl` 还是 `webgpu`。

在 `@pixi/react` 里，这些通常变成 `<Application />` 的 props：

```tsx
<Application width={800} height={600} background={0x1099bb} />
```

### `stage`

`stage` 本质上就是根 `Container`，所以它的大多数属性和 `Container` 一样。

你可以重点把它理解为：

- `children`：它下面挂着整个场景树。
- `x`、`y`：整个场景的偏移量。
- `scale`：整个场景一起缩放。
- `rotation`：整个场景一起旋转。

不过初学阶段，大多数时候你不会频繁直接改 `stage`，而是会在 `stage` 下面再放几个 `Container` 来管理不同图层。

### `Container`

`Container` 是最核心的场景组织对象。它最常见的属性如下：

- `x`：对象在父容器坐标系中的横向位置。
- `y`：对象在父容器坐标系中的纵向位置。
- `position`：同时管理 `x` 和 `y` 的位置对象。
- `scale`：缩放比例；`1` 是原始大小，`2` 是放大两倍，`0.5` 是缩小一半。
- `rotation`：旋转角度，单位是弧度。
- `angle`：旋转角度，单位是角度；它本质上是 `rotation` 的度数写法。
- `skew`：倾斜变换，让矩形看起来像平行四边形。
- `pivot`：变换基准点，旋转和缩放都围绕它进行。
- `width`：期望显示宽度；本质上会影响 `scale.x`，不是“原始宽度字段”。
- `height`：期望显示高度；本质上会影响 `scale.y`。
- `alpha`：透明度；`1` 完全不透明，`0` 完全透明。
- `visible`：是否可见；`false` 时对象不会显示。
- `renderable`：是否参与渲染；和 `visible` 不同，`renderable=false` 时 transform 仍会继续计算。
- `children`：当前容器的子节点数组。
- `zIndex`：同一父容器里的绘制顺序，值越大通常越靠上。
- `sortableChildren`：是否按 `zIndex` 自动排序；不开这个时，`zIndex` 往往不生效。
- `label`：实例标签，v8 里推荐用它来标记对象。
- `eventMode`：交互模式，决定这个对象是否参与事件系统。
- `interactiveChildren`：子节点是否参与交互命中检测。
- `hitArea`：自定义点击区域。
- `mask`：遮罩对象，限制显示区域。
- `filters`：滤镜数组，比如模糊、颜色矩阵、发光。
- `cursor`：鼠标移上去时显示的光标样式。
- `cacheAsTexture`：把当前容器缓存成纹理，适合复杂静态内容的性能优化。

你可以先把 `Container` 记成一句话：

> 它既是“分组盒子”，也是很多显示对象共享的通用变换和交互能力来源。

### `Graphics`

`Graphics` 继承了 `Container` 的很多通用属性，所以它也有：

- `x`、`y`
- `scale`
- `rotation`
- `alpha`
- `visible`
- `eventMode`
- `mask`
- `filters`

`Graphics` 自己最重要的属性 / 方法主要和绘图相关：

- `context`：底层 `GraphicsContext`，表示这份图形的绘制上下文。
- `fillStyle`：当前填充样式。
- `strokeStyle`：当前描边样式。
- `clear()`：清空之前画出来的内容。
- `rect(x, y, w, h)`：画矩形路径。
- `circle(x, y, r)`：画圆形路径。
- `moveTo(x, y)`：把画笔移动到起点。
- `lineTo(x, y)`：画一条线到目标点。
- `fill(...)`：按当前路径进行填充。
- `stroke(...)`：按当前路径进行描边。
- `roundRect(...)`：画圆角矩形。

在 `@pixi/react` 里，`Graphics` 最常见写法是：

- `draw`：特殊 prop，传入一个回调，在里面写绘图逻辑。

例如：

```tsx
<pixiGraphics draw={(g) => {
  g.clear()
  g.rect(0, 0, 100, 100)
  g.fill({ color: 0xff0000 })
}} />
```

### `Sprite`

`Sprite` 是最常用的图片显示对象。它除了继承 `Container` 的通用属性外，还有几个特别重要的属性：

- `texture`：这个精灵要显示的纹理内容。
- `anchor`：锚点；决定图片以哪个点对齐到 `x/y`。`0,0` 是左上角，`0.5,0.5` 是中心。
- `x`、`y`：精灵在父容器里的位置。
- `width`、`height`：精灵最终显示尺寸。
- `scale`：缩放比例。
- `rotation` / `angle`：旋转角度。
- `pivot`：旋转与缩放的基准点。
- `alpha`：透明度。
- `visible`：是否显示。
- `tint`：整体染色。
- `eventMode`：交互模式。
- `cursor`：鼠标移上去时的光标样式。
- `roundPixels`：是否让渲染结果更贴近整数像素，做像素风时有时会用到。
- `zIndex`：绘制层级顺序。

初学者最容易混的两个点：

- `anchor` 是贴图对齐点，最常见于 `Sprite` 和文字对象。
- `pivot` 是通用变换原点，很多显示对象都有。

### `Text`

`Text` 用来显示普通文本。它常见的属性有：

- `text`：要显示的文字内容。
- `style`：文本样式对象，通常控制字体、字号、颜色等。
- `x`、`y`：文字位置。
- `anchor`：文字对齐点。
- `scale`：文字缩放。
- `rotation` / `angle`：文字旋转。
- `alpha`：文字透明度。
- `visible`：是否显示。
- `tint`：整体染色。
- `eventMode`：是否参与交互。

`style` 里最常见的字段通常有：

- `fontFamily`：字体。
- `fontSize`：字号。
- `fill`：填充颜色。
- `align`：对齐方式。
- `stroke`：描边颜色。
- `strokeThickness`：描边宽度。

### `BitmapText`

`BitmapText` 也是文字对象，但它依赖位图字体资源，适合做大量文本或更稳定的性能场景。

它最常见的属性可以先记这些：

- `text`：要显示的文本内容。
- `style`：位图文字样式配置。
- `x`、`y`：位置。
- `anchor`：对齐点。
- `scale`：缩放。
- `rotation` / `angle`：旋转。
- `alpha`：透明度。
- `tint`：整体染色。

初学阶段，如果你只是显示简单标题和按钮文本，先用 `Text` 就够了。

### `AnimatedSprite`

`AnimatedSprite` 用来播放多帧纹理动画。它最常见的属性 / 方法有：

- `textures`：一组按顺序播放的纹理帧。
- `animationSpeed`：动画播放速度。
- `loop`：是否循环播放。
- `playing`：当前是否正在播放。
- `currentFrame`：当前播放到第几帧。
- `anchor`：对齐点。
- `x`、`y`：位置。
- `scale`：缩放。
- `rotation`：旋转。
- `play()`：开始播放。
- `stop()`：停止播放。
- `gotoAndPlay(frame)`：跳到某帧并开始播放。
- `gotoAndStop(frame)`：跳到某帧并停止。

### `TilingSprite`

`TilingSprite` 用来把一张纹理重复平铺。它很适合做背景、地面、水面这类连续图案。

最常见属性：

- `texture`：要平铺的纹理。
- `width`、`height`：平铺区域的显示尺寸。
- `tilePosition`：纹理在平铺区域内的偏移量。
- `tileScale`：纹理平铺的缩放比例。
- `x`、`y`：整个对象的位置。
- `alpha`：透明度。
- `tint`：整体染色。

其中最重要的两个是：

- `tilePosition`：改它会让“纹理图案在流动”。
- `tileScale`：改它会让平铺纹理看起来变大或变小。

### `Texture`

`Texture` 不是显示对象，它表示图像内容或图像的一部分。

它最常见的属性 / 方法有：

- `width`：纹理宽度。
- `height`：纹理高度。
- `frame`：这张纹理在源图像里对应的矩形区域。
- `source`：底层纹理源；v8 里它相当于旧版本常说的 `baseTexture` 概念延伸。
- `defaultAnchor`：如果用这张纹理去创建 `Sprite`，默认锚点是多少。
- `label`：调试标签。
- `update()`：当纹理数据发生变化时，通知更新。
- `destroy()`：销毁这张纹理。
- `Texture.from(...)`：从已存在的资源或 source 创建 / 取得纹理。

这里再强调一次：

- `Texture` 不负责加载。
- 官方推荐用 `Assets` 去加载。

### `Spritesheet`

`Spritesheet` 是图集对象。它最常见的内容不是“位置属性”，而是“图集解析结果”：

- `textures`：图集中每一帧对应的纹理字典。
- `animations`：按名字分组好的动画帧数组。
- `data`：图集 JSON 原始数据。

你最常用的写法通常是：

```ts
const sheet = await Assets.load('/sheet.json')
const runFrames = sheet.animations.run
const heroTexture = sheet.textures.hero
```

### `Assets`

`Assets` 是全局单例，重点不在“实例属性”，而在常用方法：

- `load(...)`：加载一个或多个资源；最常用。
- `get(...)`：从缓存里直接取已加载资源；如果没加载过就拿不到。
- `add(...)`：先注册 alias 和资源地址。
- `addBundle(...)`：注册一个资源包。
- `loadBundle(...)`：按 bundle 一次加载一组资源。
- `backgroundLoad(...)`：后台慢慢预加载资源。
- `backgroundLoadBundle(...)`：后台预加载资源包。
- `unload(...)`：卸载资源，释放内存。
- `unloadBundle(...)`：卸载整个 bundle。
- `init(...)`：初始化资源系统配置；可选，不是每次都必须手动调用。

你可以把这些方法理解成：

- `load`：真正加载
- `get`：只取缓存
- `add`：先登记
- `unload`：释放资源

### `Ticker`

`Ticker` 是逐帧更新循环。它最常见的属性 / 方法有：

- `add(callback)`：把一个回调加入每帧执行列表。
- `addOnce(callback)`：只在下一帧执行一次。
- `remove(callback)`：移除某个回调。
- `start()`：开始 ticker。
- `stop()`：停止 ticker。
- `deltaTime`：相对时间倍率，动画里经常用来做速度修正。
- `deltaMS`：距离上一帧过去了多少毫秒。
- `FPS`：当前帧率。

如果你在 `@pixi/react` 里，通常是通过 `useTick()` 间接使用它。

### `eventMode`

`eventMode` 不是一个类，而是很多显示对象上的交互属性。

它常见的取值代表：

- `'none'`：自己和子节点都不参与交互。
- `'passive'`：自己不发事件，但交互子节点仍可工作；这是常见默认模式。
- `'auto'`：自己不主动发事件，但如果父级可交互，会参与命中测试。
- `'static'`：普通可交互对象，适合按钮、卡片、精灵点击。
- `'dynamic'`：适合移动中的对象，会接收更多动态事件行为。

一个最常见组合是：

```tsx
<pixiSprite eventMode="static" cursor="pointer" onPointerTap={...} />
```

### `mask`

`mask` 也不是独立类名，而是显示对象上的一个属性。

它表示：

- 当前对象只在遮罩区域内显示。

最常见用法：

- `sprite.mask = graphics`
- 或 JSX 里传 `mask={maskRef.current}`

初学者先记住：

- `mask` 常用 `Graphics` 或 `Sprite` 来做。
- 它的作用是“裁切显示区域”。

### `filters`

`filters` 也是显示对象上的属性。

它表示：

- 当前对象要应用哪些滤镜效果。

最常见写法：

- `filters = [new BlurFilter()]`

它常见会配合：

- `filterArea`：指定滤镜作用区域，减少不必要的计算。

### `RenderTexture`

`RenderTexture` 可以把一次渲染结果变成一张纹理，再拿去给别的对象使用。

你可以先把它理解成：

- “离屏渲染后得到的 `Texture`”

因为它本质上也是纹理，所以你最常见的使用方式是：

- 把它传给 `Sprite.texture`
- 或者缓存某些复杂内容的结果

对于初学者来说，先知道它的定位就够了。

### `ParticleContainer`

`ParticleContainer` 是专门为“大量相似对象”准备的高性能容器。

它常见关注点不是某一个单独属性，而是它的用途：

- 用来承载很多粒子 / 精灵。
- 比普通 `Container` 更偏性能优化。
- 功能上会比普通 `Container` 更受限制。

它也有常见容器属性：

- `x`、`y`
- `scale`
- `rotation`
- `alpha`
- `visible`
- `children`

但你应该先记住它的使用场景：

- 当场景里有大量外观相似、逻辑相对简单的对象时，再考虑它。

## 这些概念之间最容易混的地方

### `Texture` 不是显示对象

PixiJS 官方文档里明确说：

- `Texture` 表示图像或图像的一部分。
- 它本身不能直接加到显示列表里。
- 它没有自己的加载机制。
- 官方推荐用 `Assets` 来加载和缓存纹理。

所以正确理解是：

```text
Texture = 图片内容
Sprite = 把图片内容显示出来的对象
```

### `Assets` 负责加载，`Texture` 负责承载内容

最常见链路：

```ts
const texture = await Assets.load('/fish.png')
```

或者：

```ts
await Assets.load({ alias: 'fish', src: '/fish.png' })
const texture = Texture.from('fish')
```

这里要注意一个官方建议：

> `Texture.from(...)` 更适合拿已经准备好的 source 或已经通过 `Assets` 加载过的资源；真正的加载推荐交给 `Assets`。

### `Container` 不只是“分组”，它还是很多对象的基础能力来源

PixiJS 官方文档里，`Container` 是通用显示对象容器，负责：

- children 层级
- transform 变换
- mask
- filters
- 交互事件相关能力

它的常用属性有：

- `x`、`y`
- `scale`
- `rotation`
- `skew`
- `pivot`
- `alpha`
- `visible`
- `zIndex`

如果你刚入门，只要先吃透 `x/y/scale/rotation/alpha` 就够了。

### `Sprite` 是最常见的图片节点

官方文档把 `Sprite` 视为最重要的对象之一。它可以：

- 显示图片
- 响应输入事件
- 做位移、缩放、旋转

最常见属性：

- `texture`
- `x`、`y`
- `width`、`height`
- `scale`
- `rotation`
- `anchor`
- `eventMode`

### `Graphics` 不只是练手，也常用来做 mask 和 hit area

官方文档里，`Graphics` 主要用于绘制：

- 线
- 圆
- 矩形
- 路径

同时它也经常被拿来：

- 做遮罩
- 做自定义交互区域

## `PixiJS v8` 和旧教程最大的区别之一

`Application` 在 v8 里要重点记住这件事：

```ts
const app = new Application()
await app.init({ width: 800, height: 600 })
```

官方 API 文档明确说明：

- 从 `v8.0.0` 开始，推荐使用异步 `init()` 初始化。
- 把配置直接传进构造函数的方式已经被标记为 deprecated。

最小原生例子：

```ts
import { Application, Assets, Sprite } from 'pixi.js'

const app = new Application()

await app.init({
  width: 800,
  height: 600,
  backgroundColor: 0x1099bb,
})

document.body.appendChild(app.canvas)

const texture = await Assets.load('/fish.png')
const sprite = new Sprite(texture)

app.stage.addChild(sprite)
```

如果你用的是 `@pixi/react`，`<Application>` 会帮你做这层初始化封装。

## 在 `@pixi/react` 里最关键的 4 个概念

### 1. `<Application>`

官方文档说明：`<Application>` 用来包裹整个 `@pixi/react` 应用，并且可以接收 Pixi `ApplicationOptions` 上的大多数参数。

例如：

```tsx
<Application autoStart sharedTicker />
```

它还补充了一些方便的能力，例如：

- `resizeTo` 可以直接接收 React `ref`
- `defaultTextStyle`
- `extensions`
- 卸载时的 destroy 配置

### 2. `extend`

这是 `@pixi/react v8` 最关键的概念之一。

官方文档的核心意思是：

- `@pixi/react` 不会默认把整个 PixiJS 全量打进 JSX catalog
- 你需要通过 `extend` 告诉它，你要用哪些 Pixi 类
- 这样能避免不必要的 bundle 体积

最小写法：

```tsx
import { extend } from '@pixi/react'
import { Container, Graphics, Sprite } from 'pixi.js'

extend({ Container, Graphics, Sprite })
```

然后你才能在 JSX 里写：

```tsx
<pixiContainer />
<pixiGraphics />
<pixiSprite />
```

你也可以用官方提供的 `useExtend()`，但对初学者来说，先理解 `extend()` 就够了。

### 3. `useTick`

官方文档说明：`useTick` 会把回调挂到父级 `Application` 的 `Ticker` 上。

最简单的写法：

```tsx
useTick(() => {
  // 每一帧执行
})
```

它也支持对象形式来传：

- `callback`
- `context`
- `priority`
- `isEnabled`

例如：

```tsx
useTick({
  callback() {
    // 每帧更新
  },
  isEnabled: true,
})
```

非常重要的一条官方警告：

> 传给 `useTick` 的 callback 不会被自动 memoize。

这意味着如果你在 callback 里改 React state，导致组件每帧重渲染，又没有 memoize 回调，就会出现 ticker 回调不断被移除和重新添加的问题。

所以更稳的做法是：

- 高频动画数据优先改 Pixi 对象或 `ref`
- 如果确实要改 state，记得 `useCallback`

### 4. `useApplication`

官方文档明确说明：

- `useApplication()` 只能在 `<Application>` 的子组件里用。
- 不能在创建 `<Application>` 的同一个父组件顶部直接调用。

也就是这样不行：

```tsx
function Bad() {
  const { app } = useApplication()

  return <Application />
}
```

应该这样：

```tsx
function Child() {
  const { app } = useApplication()
  return <pixiContainer />
}

function Good() {
  return (
    <Application>
      <Child />
    </Application>
  )
}
```

## 关于 JSX 组件和 TypeScript，需要校准一个常见误区

很多人第一次接触 `@pixi/react` 会误以为：

- `pixiContainer`
- `pixiSprite`
- `pixiGraphics`

这些内置组件都需要自己写类型声明。

但官方 TypeScript 文档说得很清楚：

- 内置组件的类型本来就已经提供了。
- 你通常只需要为自定义组件做 module augmentation。
- 如果要启用无前缀元素，如 `<container />`，才需要额外把 `UnprefixedPixiElements` 合进来。

所以正确理解是：

- 内置 `pixiXxx` 组件：官方已经带类型。
- 自定义组件：你自己补 `PixiElements`。
- 无前缀组件：额外启用。

当前项目里有 `src/types/type.d.ts`，它是一个项目级显式声明示例，但它不是理解 `@pixi/react` 内置组件类型系统的必需前提。

## 第一个最小例子：先用 `Graphics` 画一个方块

这是最适合新手起步的方式。

```tsx
import { Application, extend } from '@pixi/react'
import { Container, Graphics } from 'pixi.js'
import { useCallback, useRef } from 'react'

extend({ Container, Graphics })

function BlueBox() {
  const draw = useCallback((graphics: Graphics) => {
    graphics.clear()
    graphics.setFillStyle({ color: 0x3b82f6 })
    graphics.rect(0, 0, 120, 120)
    graphics.fill()
  }, [])

  return (
    <pixiContainer x={80} y={80}>
      <pixiGraphics draw={draw} />
    </pixiContainer>
  )
}

export default function Demo() {
  const hostRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={hostRef} style={{ width: '100%', height: 320 }}>
      <Application resizeTo={hostRef}>
        <BlueBox />
      </Application>
    </div>
  )
}
```

这里有两个官方定义里很关键的点：

- `pixiGraphics` 有一个特殊的 `draw` prop。
- 这个 `draw` 回调会在每个 tick 发生绘制。

## 第二个例子：让图形移动起来

```tsx
import { Application, extend, useTick } from '@pixi/react'
import { Container, Graphics } from 'pixi.js'
import { useCallback, useRef } from 'react'

extend({ Container, Graphics })

function MovingDot() {
  const dotRef = useRef<Container>(null)

  const draw = useCallback((graphics: Graphics) => {
    graphics.clear()
    graphics.circle(0, 0, 20)
    graphics.fill({ color: 0xf97316 })
  }, [])

  const tick = useCallback((ticker: { deltaTime: number }) => {
    if (!dotRef.current) return

    dotRef.current.x += 1.5 * ticker.deltaTime

    if (dotRef.current.x > 600) {
      dotRef.current.x = 0
    }
  }, [])

  useTick(tick)

  return (
    <pixiContainer ref={dotRef} x={0} y={120}>
      <pixiGraphics draw={draw} />
    </pixiContainer>
  )
}

export default function Demo() {
  const hostRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={hostRef} style={{ width: '100%', height: 240 }}>
      <Application resizeTo={hostRef}>
        <MovingDot />
      </Application>
    </div>
  )
}
```

这里我特意把 `tick` 用 `useCallback` 包起来，是为了和官方 `useTick` 文档保持一致。

## 第三个例子：加载图片并显示成 `Sprite`

官方建议资源加载走 `Assets`，所以 beginner 例子最好也从这里开始。

```tsx
import { Application, extend } from '@pixi/react'
import { Assets, Container, Sprite, Texture } from 'pixi.js'
import { useEffect, useRef, useState } from 'react'

extend({ Container, Sprite })

function FishSprite() {
  const [texture, setTexture] = useState<Texture | null>(null)

  useEffect(() => {
    void Assets.load<Texture>('/fish.png').then(setTexture)
  }, [])

  if (!texture) return null

  return (
    <pixiSprite
      texture={texture}
      x={180}
      y={120}
      anchor={0.5}
      scale={0.5}
    />
  )
}

export default function Demo() {
  const hostRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={hostRef} style={{ width: '100%', height: 260 }}>
      <Application resizeTo={hostRef}>
        <FishSprite />
      </Application>
    </div>
  )
}
```

这里要记住 4 件事：

- `Assets.load()` 会自动缓存资源。
- `Texture` 自己不加载资源。
- 同一个资源再次 `load()`，通常拿到的是同一份缓存结果。
- 图片真正显示出来是靠 `Sprite`，不是靠 `Texture`。

## 一个最小交互例子

交互在 PixiJS v8 里主要围绕 `eventMode`。

官方 API 文档里常见模式有：

- `'none'`：完全不参与交互。
- `'passive'`：默认值，自己不发事件，但交互子节点仍可工作。
- `'auto'`：自己不发事件，但如果父级可交互，会参与 hit test。
- `'static'`：普通可交互对象，最常用。
- `'dynamic'`：适合移动对象，会接收更多动态交互行为。

最小例子：

```tsx
<pixiSprite
  texture={texture}
  x={220}
  y={140}
  anchor={0.5}
  eventMode="static"
  cursor="pointer"
  onPointerTap={() => {
    console.log('你点到了这条鱼')
  }}
/>
```

## 在你当前项目里，对照着看会更好理解

当前项目已经有一个例子页：`src/pages/FishPool/index.tsx`。

它做的事情，按官方概念翻译一下就是：

1. 用 `Assets.load()` 预加载资源。
2. 用 `<Application>` 创建 Pixi 应用。
3. 用 `pixiContainer` 分背景层和鱼层。
4. 用 `Texture.from('background')` 和 `Texture.from('fish1')` 从已加载资源里取纹理。
5. 用 `pixiSprite` 把纹理显示出来。

这条链路是正确的，因为资源已经先通过 `Assets.load()` 进入缓存了。

## 下面这些说法要特别小心

### 1. “`Texture` 会帮你加载图片”

不准确。

官方文档明确说：`Texture` 本身不包含加载机制，推荐用 `Assets` 加载。

### 2. “`@pixi/react` 的内置组件都要自己补类型”

不准确。

官方 TypeScript 文档说：

- built-in components 已经有类型。
- custom components 才需要扩展 `PixiElements`。

### 3. “`useTick` 可以随便直接写内联 state 更新”

不严谨。

官方文档明确警告：`useTick` 的 callback 不会自动 memoize。

### 4. “PixiJS v8 还是像旧版那样直接在构造函数传所有配置”

不推荐。

官方 API 文档已经把这种用法标成 deprecated，推荐 `await app.init(...)`。

## 初学者最容易踩的坑

### 1. 忘了 `extend`

运行时 catalog 没注册，对应 JSX 组件就不能正常工作。

### 2. 外层容器没有高度

`canvas` 可能已经创建了，但你看不到。

最稳的写法通常是：

```tsx
<div style={{ width: '100%', height: 320 }}>
```

### 3. 搞混 `Texture` 和 `Sprite`

- `Texture` 是内容
- `Sprite` 是显示对象

### 4. 在高频动画里每帧都让 React 重渲染

如果动画是逐帧位移、旋转、缩放，优先直接改 Pixi 对象或 `ref`。

### 5. 资源路径写错

如果素材在 `public/`，通常这样写：

- 正确：`/fish.png`
- 错误：`./public/fish.png`

### 6. 误以为 `useApplication()` 哪里都能调

它必须运行在 `<Application>` 的子组件上下文里。

## 推荐学习顺序

如果你是第一次接触 PixiJS，我建议按这个顺序：

1. 先学 `Application`、`stage`、`Container`。
2. 用 `Graphics` 画矩形和圆。
3. 用 `useTick` 做简单位移动画。
4. 用 `Assets` 加载一张图。
5. 用 `Sprite` 显示图片。
6. 给 `Sprite` 加 `eventMode` 和点击事件。
7. 再去学 `Text`、`Spritesheet`、`filters`、`mask`、`RenderTexture`。

## 你现在最该记住的 10 句话

1. `Application` 是 Pixi 应用入口。
2. `stage` 是根容器。
3. `Container` 负责层级和变换。
4. `Graphics` 最适合做第一个练习。
5. `Sprite` 是最常见的图片显示对象。
6. `Texture` 不是显示对象，也不负责加载。
7. `Assets` 才是官方推荐的加载和缓存入口。
8. `@pixi/react` 是 React 写法，不是另一套引擎。
9. `extend` 是 `@pixi/react v8` 的关键步骤。
10. `useTick` 的回调要注意 memoization。

## 官方资料

- PixiJS Guides: `https://pixijs.com/8.x/guides/`
- PixiJS `Application`: `https://pixijs.download/release/docs/app.Application.html`
- PixiJS `Container`: `https://pixijs.download/release/docs/scene.Container.html`
- PixiJS `Graphics`: `https://pixijs.download/release/docs/scene.Graphics.html`
- PixiJS `Sprite`: `https://pixijs.download/release/docs/scene.Sprite.html`
- PixiJS `Texture`: `https://pixijs.download/release/docs/rendering.Texture.html`
- PixiJS `Assets`: `https://pixijs.download/release/docs/assets.Assets.html`
- `@pixi/react` Getting Started: `https://react.pixijs.io/getting-started/`
- `@pixi/react` Application: `https://react.pixijs.io/components/application/`
- `@pixi/react` Pixi Components: `https://react.pixijs.io/components/pixi-components/`
- `@pixi/react` `extend`: `https://react.pixijs.io/extend/`
- `@pixi/react` `useApplication`: `https://react.pixijs.io/hooks/useApplication/`
- `@pixi/react` `useTick`: `https://react.pixijs.io/hooks/useTick/`
- `@pixi/react` TypeScript: `https://react.pixijs.io/typescript/`

## 一句话总结

入门 PixiJS 最稳的路线，是先把这条链路真正跑通：

```text
Assets.load -> Texture -> Sprite -> Container -> stage -> Application
```

再记住在 React 里要补上一层：

```text
extend + <Application> + useTick
```

这样你就不是“会抄示例”，而是真的开始理解 `PixiJS v8 + @pixi/react` 了。
