import {useRef} from "react"
import {motion, useScroll, useTransform} from "motion/react"

const notes = [
    "`scrollY` 是页面滚动的像素值。",
    "背景层位移更小，所以看起来更稳。",
    "前景层位移更大，所以会更有冲出来的感觉。",
    "这就是最基础的视差滚动。",
]

const horizontalPanels = [
    {
        title: "Step 01",
        text: "页面继续向下滚，但这一屏会先停住。",
        tone: "from-amber-200 via-orange-100 to-stone-50",
    },
    {
        title: "Step 02",
        text: "在 sticky 区域里，把纵向滚动进度映射成 x。",
        tone: "from-sky-200 via-cyan-100 to-stone-50",
    },
    {
        title: "Step 03",
        text: "于是你向下滚的时候，卡片组会向左横着移动。",
        tone: "from-emerald-200 via-lime-100 to-stone-50",
    },
    {
        title: "Step 04",
        text: "外层越高，横向移动就会显得越慢、越从容。",
        tone: "from-rose-200 via-pink-100 to-stone-50",
    },
]

export default function Second() {
    const horizontalSectionRef = useRef<HTMLElement | null>(null)
    const {scrollY} = useScroll()
    const {scrollYProgress: horizontalProgress} = useScroll({
        target: horizontalSectionRef,
        offset: ["start start", "end end"],
    })

    const backgroundY = useTransform(scrollY, [0, 1000], [0, 120])
    const foregroundY = useTransform(scrollY, [0, 1000], [0, 280])
    const horizontalX = useTransform(horizontalProgress, [0, 1], ["0%", "-72%"])

    return (
        <div className="min-h-screen bg-stone-100 text-slate-900">
            <section className="relative flex h-screen items-center justify-center overflow-hidden px-6">
                <div className="absolute inset-0 bg-gradient-to-b from-orange-50 via-stone-100 to-stone-200"/>

                <motion.div className="absolute inset-0" style={{y: backgroundY}}>
                    <div className="absolute left-[8%] top-[14%] h-48 w-48 rounded-full bg-amber-300/45 blur-3xl"/>
                    <div className="absolute right-[10%] top-[20%] h-72 w-72 rounded-full bg-sky-300/35 blur-3xl"/>
                    <div className="absolute bottom-[18%] left-[20%] h-64 w-64 rounded-full bg-rose-200/45 blur-3xl"/>
                </motion.div>

                <motion.div
                    className="relative z-10 mx-auto w-full max-w-3xl rounded-[32px] border border-white/60 bg-white/70 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.15)] backdrop-blur"
                    style={{y: foregroundY}}
                >
                    <span className="inline-flex rounded-full bg-slate-900 px-4 py-1 text-sm font-medium text-white">
                        Motion 视差示例
                    </span>
                    <h1 className="mt-6 text-5xl font-semibold tracking-tight md:text-7xl">
                        Parallax Hero
                    </h1>
                    <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
                        向下滚动时，背景层只移动一小段，前景卡片移动得更明显，因此会产生层次和景深。
                    </p>
                    <div className="mt-8 flex flex-wrap gap-4 text-sm text-slate-500">
                        <span className="rounded-full bg-stone-200 px-4 py-2">backgroundY: 0 -&gt; 120</span>
                        <span className="rounded-full bg-stone-200 px-4 py-2">foregroundY: 0 -&gt; 280</span>
                    </div>
                    <div className="mt-10 animate-bounce text-sm text-slate-500">继续向下滚动看效果</div>
                </motion.div>
            </section>

            <section className="mx-auto grid max-w-5xl gap-6 px-6 py-20 md:grid-cols-2">
                {notes.map((note) => (
                    <div
                        key={note}
                        className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
                    >
                        <p className="text-lg leading-8 text-slate-700">{note}</p>
                    </div>
                ))}
            </section>

            <section ref={horizontalSectionRef} className="relative h-[300vh]">
                <div className="sticky top-0 flex h-screen items-center overflow-hidden bg-slate-950">
                    <div
                        className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.22),_transparent_30%),radial-gradient(circle_at_80%_20%,_rgba(56,189,248,0.2),_transparent_28%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)]"/>

                    <div className="relative z-10 w-full px-6">
                        <div className="mx-auto mb-8 max-w-6xl text-white">
                            <span
                                className="inline-flex rounded-full border border-white/15 bg-white/8 px-4 py-1 text-sm">
                                纵向滚动驱动横向移动
                            </span>
                            <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-5xl">
                                Scroll down, move sideways
                            </h2>
                            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
                                这一段没有真的让页面横向滚动，而是把当前区域的纵向滚动进度映射成了卡片容器的 x 位移。
                            </p>
                        </div>

                        <motion.div className="flex gap-6 will-change-transform" style={{x: horizontalX}}>
                            {horizontalPanels.map((panel) => (
                                <article
                                    key={panel.title}
                                    className={`flex h-[60vh] w-[78vw] shrink-0 flex-col justify-between rounded-[32px] border border-white/50 bg-gradient-to-br ${panel.tone} p-8 text-slate-900 shadow-[0_28px_80px_rgba(2,6,23,0.35)] md:w-[32rem]`}
                                >
                                    <div>
                                        <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
                                            {panel.title}
                                        </p>
                                        <h3 className="mt-4 text-3xl font-semibold md:text-4xl">横向滚动段落</h3>
                                    </div>
                                    <p className="max-w-md text-lg leading-8 text-slate-700">{panel.text}</p>
                                </article>
                            ))}
                        </motion.div>
                    </div>
                </div>
            </section>
            
        </div>
    )
}
