# Motion + GSAP 在 React 19 + Tailwind CSS v4 里的动画入门

这份文档是写给动画初学者的。

目标不是一上来把 API 全背下来，而是先帮你建立一个足够清晰的心智模型：

- `React` 负责组件结构和状态。
- `Tailwind CSS v4` 负责静态样式。
- `Motion` 或 `GSAP` 负责“从 A 变到 B 的过程”。

适用版本：

- `react@19.x`
- `react-dom@19.x`
- `tailwindcss@4.x`
- `motion@12.x`
- `gsap@3.x`
- `@gsap/react@2.x`

如果你只想先记住一句话：

> `Motion` 更像“用 React props 写动画”，`GSAP` 更像“用时间轴直接控制动画”。

## 先分清 3 个角色

很多初学者一开始会把这三者混在一起。

你可以这样理解：

| 工具 | 它主要负责什么 | 你应该拿它做什么 |
| --- | --- | --- |
| `React` | 组件、状态、渲染 | 决定页面上有什么 |
| `Tailwind CSS v4` | 样式工具类 | 决定元素长什么样 |
| `Motion` / `GSAP` | 动画过程 | 决定元素怎么动 |

例如一个按钮：

- 用 `Tailwind` 写按钮的宽高、圆角、背景色。
- 用 `Motion` 写 hover 放大。
- 或用 `GSAP` 写它进入页面时的弹跳时间轴。

也就是说：

- `Tailwind` 不负责复杂动画编排。
- `Motion` / `GSAP` 不负责页面结构。
- `React state` 也不适合每一帧都拿来硬算动画。

## 什么时候用 Motion，什么时候用 GSAP

这是新手最常问的问题。

| 场景 | 更推荐 |
| --- | --- |
| 按钮 hover、卡片入场、弹窗出现、列表切换 | `Motion` |
| 和 React 组件状态强相关的动画 | `Motion` |
| 时间轴编排、多段连续动画 | `GSAP` |
| 精细控制 SVG、Canvas、数字补间、第三方对象 | `GSAP` |
| 需要非常强的编排能力和成熟生态 | `GSAP` |

你可以先这样选：

- 页面微交互、组件动画，先用 `Motion`。
- 复杂编排、滚动叙事、时间轴控制，优先 `GSAP`。
- 同一个项目里可以同时存在两者。
- 但不要让它们同时控制同一个元素的同一个属性。

## 在 React 19 + Tailwind v4 里先把环境接好

如果你的项目还没安装依赖，可以这样装：

```bash
npm install motion gsap @gsap/react
npm install tailwindcss @tailwindcss/vite
```

### Tailwind CSS v4 的最小接入

`vite.config.ts`：

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

`src/tailwind.css`：

```css
@import "tailwindcss";
```

`src/main.tsx`：

```tsx
import './tailwind.css'
```

对初学者来说，`Tailwind v4` 最方便的一点是：

- 简单项目通常不需要先写一堆配置。
- 直接引入后就能在 `className` 里用工具类。

### Motion 的导入方式

当前项目安装的是 `motion` 包，所以 React 里通常这样导入：

```tsx
import { motion } from 'motion/react'
```

注意，这里不是：

```tsx
import { motion } from 'framer-motion'
```

因为你装的是 `motion`，不是旧写法里的 `framer-motion`。

### GSAP 的导入方式

```tsx
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
```

在 React 项目里，建议配合 `@gsap/react` 使用，因为它会更好地处理：

- 生命周期
- 清理动画
- 作用域选择器
- React 开发环境里的重复执行问题

## Motion：最适合初学者先上手的动画库

`Motion` 的思路非常像 React：

- 你声明一个元素一开始长什么样。
- 再声明它最终要变成什么样。
- 动画库帮你把这个变化过程补出来。

### 最小例子：让卡片淡入并上浮

```tsx
import { motion } from 'motion/react'

export default function MotionCard() {
  return (
    <motion.div
      className="mx-auto mt-10 w-72 rounded-2xl bg-slate-900 p-6 text-white shadow-xl"
      initial={{ opacity: 0, y: 32, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      我是一个会动的卡片
    </motion.div>
  )
}
```

把它翻译成人话：

- `initial`：刚出现时的状态。
- `animate`：动画结束后的状态。
- `whileHover`：鼠标移上去时的临时状态。
- `transition`：动画怎么过渡，比如时长、缓动。

### 你最常用的 Motion API

| API | 作用 | 初学者怎么理解 |
| --- | --- | --- |
| `motion.div` | 可动画的元素 | 给普通标签加动画能力 |
| `initial` | 初始状态 | 刚出场时长什么样 |
| `animate` | 目标状态 | 最后要变成什么样 |
| `exit` | 离场状态 | 组件卸载前怎么离开 |
| `transition` | 过渡设置 | 动得多快、什么节奏 |
| `whileHover` | hover 动画 | 鼠标移上去时怎么变 |
| `whileTap` | 按下动画 | 点击按住时怎么变 |
| `whileInView` | 进入视口时动画 | 滚动到可见区域再触发 |
| `layout` | 布局过渡 | 布局变化时自动补动画 |
| `AnimatePresence` | 离场动画容器 | 让消失也能有动画 |
| `useScroll` | 读滚动进度 | 做滚动进度条很常用 |
| `useSpring` | 给值加弹性 | 让数值变化更顺滑 |

### 最常见的两个交互动画

```tsx
import { motion } from 'motion/react'

export default function ActionButton() {
  return (
    <motion.button
      className="rounded-full bg-emerald-500 px-5 py-3 font-medium text-white"
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 380, damping: 22 }}
    >
      点我
    </motion.button>
  )
}
```

这个例子很适合初学者，因为它几乎就是“把按钮变得更有手感”的标准写法。

### 例子：列表依次进入

当你想让多个卡片不要一起出现，而是一个接一个地出现时，`variants` 很好用。

```tsx
import { motion } from 'motion/react'

const listVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
}

const items = ['React', 'Tailwind', 'Motion']

export default function MotionList() {
  return (
    <motion.ul
      className="space-y-3"
      variants={listVariants}
      initial="hidden"
      animate="show"
    >
      {items.map((item) => (
        <motion.li
          key={item}
          className="rounded-xl bg-white/80 p-4 shadow"
          variants={itemVariants}
        >
          {item}
        </motion.li>
      ))}
    </motion.ul>
  )
}
```

这里的重点不是把 `variants` 背下来，而是先理解：

- 父元素负责“编排节奏”。
- 子元素负责“每个元素自己怎么动”。

### 例子：滚动进度条

这类效果很适合 `Motion`，因为它提供了现成的滚动值读取能力。

```tsx
import { motion, useScroll, useSpring } from 'motion/react'

export default function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    restDelta: 0.001,
  })

  return (
    <motion.div
      className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-sky-500"
      style={{ scaleX }}
    />
  )
}
```

这个例子里：

- `useScroll()` 给你滚动进度。
- `scrollYProgress` 的值在 `0` 到 `1` 之间。
- `useSpring()` 让进度变化更丝滑，不会硬邦邦地跳。
- `origin-left` 很重要，因为进度条需要从左向右长出来。

### Motion 更适合什么

当你遇到这些需求时，先想到 `Motion` 往往没错：

- 页面进入动画
- 按钮 hover / tap
- 弹窗出现和消失
- 列表切换
- 组件重排时的平滑过渡

## GSAP：更像动画引擎和时间轴工具

如果说 `Motion` 是“声明式”，那 `GSAP` 更像“命令式”。

你会更常这样想：

- 我要让谁动？
- 从哪里动到哪里？
- 什么时候开始？
- 几个动画谁先谁后？

### React 里最推荐的 GSAP 基本写法

```tsx
import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

export default function GsapCards() {
  const scope = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    gsap.from('.card', {
      y: 32,
      opacity: 0,
      duration: 0.6,
      stagger: 0.12,
      ease: 'power3.out',
    })
  }, { scope })

  return (
    <section ref={scope} className="mx-auto mt-10 max-w-md space-y-4">
      <div className="card rounded-2xl bg-amber-200 p-4">卡片 1</div>
      <div className="card rounded-2xl bg-emerald-200 p-4">卡片 2</div>
      <div className="card rounded-2xl bg-sky-200 p-4">卡片 3</div>
    </section>
  )
}
```

你可以这样理解它：

- `useRef`：拿到一个容器。
- `scope`：把选择器限制在这个容器里，避免误伤别的地方。
- `gsap.from()`：从某个状态开始，动回当前状态。
- `stagger`：让多个元素错峰播放。

### `to`、`from`、`fromTo` 是什么

这是 GSAP 最基础的三个方法：

| 方法 | 作用 |
| --- | --- |
| `gsap.to()` | 从当前状态动到目标状态 |
| `gsap.from()` | 从指定初始状态动到当前状态 |
| `gsap.fromTo()` | 明确指定起点和终点 |

例子：

```tsx
gsap.to('.box', { x: 200, duration: 1 })
gsap.from('.box', { opacity: 0, y: 40, duration: 0.6 })
gsap.fromTo('.box', { scale: 0.8 }, { scale: 1, duration: 0.4 })
```

### 例子：时间轴比单个动画更强

GSAP 真正厉害的地方，是时间轴。

```tsx
import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

export default function HeroTimeline() {
  const scope = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const timeline = gsap.timeline()

    timeline
      .from('.title', {
        y: 40,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
      })
      .from('.desc', {
        y: 20,
        opacity: 0,
        duration: 0.5,
      }, '-=0.3')
      .from('.cta', {
        scale: 0.9,
        opacity: 0,
        duration: 0.4,
      }, '-=0.2')
  }, { scope })

  return (
    <section ref={scope} className="space-y-4">
      <h1 className="title text-4xl font-bold">欢迎来到动画页</h1>
      <p className="desc text-slate-600">GSAP 很适合做多段连续编排。</p>
      <button className="cta rounded-full bg-slate-900 px-5 py-3 text-white">
        开始体验
      </button>
    </section>
  )
}
```

上面这个例子里最值得你先记住的是：

- `timeline()` 可以把多个动画串起来。
- `'-=0.3'` 表示“提前 0.3 秒开始”，也就是和上一个动画重叠一点点。
- 这就是 GSAP 很适合做宣传页、首屏编排、叙事动画的原因。

### 例子：动画数字或普通对象

GSAP 不只能动 DOM，也能动普通 JavaScript 对象。

```tsx
import { useState } from 'react'
import gsap from 'gsap'

export default function NumberDemo() {
  const [count, setCount] = useState(0)

  const start = () => {
    const proxy = { value: 0 }

    gsap.to(proxy, {
      value: 100,
      duration: 2,
      ease: 'power1.out',
      onUpdate: () => {
        setCount(Math.floor(proxy.value))
      },
    })
  }

  return (
    <div className="space-y-4">
      <div className="text-3xl font-bold">{count}</div>
      <button onClick={start} className="rounded bg-sky-500 px-4 py-2 text-white">
        开始
      </button>
    </div>
  )
}
```

这个技巧很常见，比如：

- 数字滚动
- 进度百分比
- 颜色值过渡
- 任意对象属性补间

不过要注意一件事：

- 如果你每一帧都把值同步回 React state，组件就会频繁重渲染。
- 只有当 UI 确实要显示这个值时，再这么做。

## Tailwind v4 和动画应该怎么配合

对于初学者，最实用的搭配原则就是一句话：

> `Tailwind` 负责静态外观，`Motion` / `GSAP` 负责动态变化。

### 一个很稳的分工方式

例如你写一个卡片：

```tsx
<motion.div
  className="w-72 rounded-2xl bg-white p-6 shadow-xl"
  initial={{ opacity: 0, y: 24 }}
  animate={{ opacity: 1, y: 0 }}
/>
```

这里：

- `w-72 rounded-2xl bg-white p-6 shadow-xl` 是外观。
- `opacity` 和 `y` 的变化是动画。

### 初学者优先动画这些属性

这几个属性通常更顺滑，也更适合做 UI 动画：

- `opacity`
- `x` / `y`
- `scale`
- `rotate`
- `backgroundColor`

### 初学者先少碰这些

这些不是不能做，而是更容易写得不顺或者更难维护：

- 每一帧都改 React state
- 同时改很多布局属性
- 用两个库同时控制同一个元素的 `transform`
- 上来就做很复杂的滚动叙事场景

### 一个很有用的小原则

能用 `transform` 解决的动画，尽量先别直接去推布局。

比如：

- 优先 `y: 20 -> 0`
- 而不是先想着改 `margin-top`

因为前者通常更符合 UI 动画的常见写法，也更容易获得平滑效果。

## Motion 和 GSAP 的思维差异

这部分特别重要，因为它决定了你写代码时的大脑方式。

### Motion 的思路

你更多是在描述状态：

- 初始是什么
- 目标是什么
- 某个交互时变成什么

你写起来通常像这样：

```tsx
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  whileHover={{ scale: 1.05 }}
/>
```

### GSAP 的思路

你更多是在发出动画指令：

- 选中谁
- 让它动到哪里
- 什么时间动
- 后面再接什么动画

你写起来通常像这样：

```tsx
gsap.to('.box', {
  opacity: 1,
  scale: 1.05,
  duration: 0.5,
})
```

所以可以简单记忆成：

- `Motion`：更像 React 风格。
- `GSAP`：更像动画导演台。

## 初学者最容易踩的坑

### 1. 同一个元素不要同时交给两个库控制同一个属性

例如：

- `Motion` 在控制某个元素的 `scale`
- `GSAP` 也在控制这个元素的 `scale`

这时很容易打架。

你可以这样做：

- 一个元素只交给一个动画库控制核心属性。
- 如果必须同时用，尽量拆成父子两层元素分别控制。

### 2. GSAP 在 React 里尽量配合 `useGSAP`

不要一开始就自己手写一堆 `useEffect + cleanup`。

对初学者来说，`useGSAP` 最大的好处是：

- 更符合 React 组件生命周期
- 自动处理上下文清理
- 写起来更稳

### 3. 不要把动画全塞进 React state

错误思路通常是：

- 每一帧 `setState`
- 再靠组件重渲染推进视觉变化

更常见的正确思路是：

- DOM 或数值补间交给动画库
- 业务状态仍然交给 React state

### 4. 先做小动画，再做大场景

很多少年一上来就想做：

- 视差滚动
- 长篇故事叙事页
- 一堆元素联动的 Hero 区

但最稳的学习顺序其实是：

1. 按钮 hover
2. 卡片入场
3. 列表错峰
4. 弹窗出现/消失
5. 时间轴编排

## 如果你是新手，我建议这样学

### 第一阶段：先学 Motion

先练这几个就够了：

- `initial`
- `animate`
- `transition`
- `whileHover`
- `whileTap`
- `whileInView`

因为这些非常贴近日常业务页面。

### 第二阶段：再学 GSAP 基础

重点先学：

- `gsap.to()`
- `gsap.from()`
- `gsap.fromTo()`
- `stagger`
- `timeline()`
- `useGSAP`

### 第三阶段：再碰更复杂的滚动和编排

比如：

- 多段首屏编排
- 数字滚动
- SVG 路径动画
- 滚动驱动场景

## 在这个项目里你可以直接看的例子

当前项目里已经有两个基础示例页面：

- `src/pages/motion/First.tsx`
- `src/pages/gsap/First.tsx`

对应路由在：

- `src/router/index.ts`

如果本地开发服务已经跑起来，可以直接访问：

- `/motion/first`
- `/gsap/first`

同时，当前项目的 Tailwind v4 接入文件也可以直接参考：

- `vite.config.ts`
- `src/tailwind.css`
- `src/main.tsx`

## 最后给你一个最实用的选择口诀

如果你只想在实际开发里快速做选择，就记这几条：

- 组件动画、交互动效，先选 `Motion`。
- 多段编排、强时间轴控制，先选 `GSAP`。
- `Tailwind` 负责样式，动画库负责变化。
- 不要让两个动画库同时抢同一个属性。
- 初学阶段先把 `opacity`、`x/y`、`scale` 用熟。

如果你学完这份文档还只记住一句话，那就记住这个：

> 先用 `Tailwind` 把东西“摆出来”，再用 `Motion` 或 `GSAP` 让它“动起来”。
