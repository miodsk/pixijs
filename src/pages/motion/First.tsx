import {useState, useEffect, useRef} from "react"
import {motion, AnimatePresence, animate, useMotionValue, useTransform} from "motion/react"
import {Button as ShadcnButton} from "../../components/ui/button.tsx";

const MotionShadcnButton = motion.create(ShadcnButton)

function SpringBox() {
    const [state, setState] = useState(false)

    return (
        <div className="p-4">
            <motion.div
                className="box bg-blue-300 w-40 h-40 rounded-2xl mb-4"
                // 初始状态
                initial={{opacity: 0, scale: 0.96}}
                // 响应 state 的变化（这就是 GSAP 之前做的事）
                animate={{
                    opacity: state ? 0.5 : 1,
                    x: state ? 32 : 0,
                    scale: 1
                }}
                // 悬停交互
                whileHover={{y: -4, scale: 1.02}}
                whileTap={{scale: 0.98}}
                // 统一配置弹性动画
                transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 20
                }}
            />

            <button
                className="bg-blue-300 px-2 py-1 mt-4 rounded-2xl"
                onClick={() => setState(!state)}
            >
                Toggle position
            </button>
        </div>
    )
}

function DragBox() {
    return (
        <motion.div
            className="box bg-red-300 w-40 h-40 rounded-2xl mb-4"
            drag
            dragConstraints={{left: 0, right: 0, top: 0, bottom: 0}}
            whileHover={{scale: 1.05}}
            whileTap={{scale: 0.95, backgroundColor: '#ff0000'}}
        />
    )
}

function FadeInBox() {
    return (
        <motion.div
            className="box bg-green-300 w-40 h-40 rounded-2xl mb-4"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            transition={{
                duration: 0.4,
                scale: {type: "spring", visualDuration: 0.4, bounce: 0.5},
            }}
            exit={{opacity: 0}}
        />
    )
}

function NumBox() {
    const num = useMotionValue(0)
    const rounded = useTransform(() => Math.round(num.get()))
    useEffect(() => {
        const controls = animate(num, 100, {duration: 5})
        return () => controls.stop()
    }, [])
    return (
        <motion.pre>{rounded}</motion.pre>
    )
}

function Keyframes() {
    return (
        <motion.div
            className="box bg-purple-300 w-40 h-40 rounded-2xl mb-4"
            animate={{
                scale: [1, 2, 2, 1, 1],
                rotate: [0, 0, 180, 180, 0],
                borderRadius: ["0%", "0%", "50%", "50%", "10%"],
                transition: {
                    duration: 2,
                    ease: "easeInOut",
                    times: [0, 0.2, 0.5, 0.8, 1],
                    repeat: Infinity,
                    repeatDelay: 1,
                }
            }}
        />
    )
}

export default function First() {
    const [show, setShow] = useState(false)

    return (
        <div className="p-4 h-screen"> {/* 没必要在最外层套 AnimatePresence */}
            <h1 className="text-2xl font-bold mb-4">Framer Motion 示例</h1>
            <motion.button
                className="bg-blue-500 text-white px-4 py-2 rounded-2xl mb-4"
                onClick={() => setShow(!show)}
                whileHover={{scale: 1.05}}
                whileTap={{scale: 0.95}}
            >
                切换
            </motion.button>

            <SpringBox/>

            {/* 关键：AnimatePresence 必须直接包裹条件渲染语句 */}
            <AnimatePresence>
                {show && <FadeInBox key="fade-box"/>}
            </AnimatePresence>
            <DragBox/>
            <MotionShadcnButton
                className="mb-4"
                whileHover={{scale: 1.05}}

            >
                Hello
            </MotionShadcnButton>
            <NumBox/>
            <Keyframes></Keyframes>
        </div>
    )
}