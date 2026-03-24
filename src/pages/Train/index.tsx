import {Application, extend, useTick} from '@pixi/react'
import {Container, Graphics,} from 'pixi.js'
import {type RefObject, useCallback, useMemo, useRef} from 'react'
import type {Ticker} from 'pixi.js'
import {useSceneMetrics} from '../../hooks/useSceneMetrics'
import AllTrain from './AllTrain'

extend({Container, Graphics})

const NIGHT_BACKGROUND = '#021f4b'
const STAR_COUNT = 20
const GROUND_HEIGHT = 20
const TREE_WIDTH = 200
const TREE_SPACING = 15
const TREE_BASE_HEIGHT = 225
const TREE_RANDOM_HEIGHT = 50
const TREE_SCROLL_SPEED = 3
const MOUNTAIN_SCROLL_SPEED = 2
const MOON_OFFSET_X = 150
const MOON_Y = 110
const MOON_RADIUS = 46

function Star({index}: { index: number }) {
    const {width, height} = useSceneMetrics()

    const starProps = useMemo(() => {
        const x = (index * 0.78695 * width) % width
        const y = (index * 0.9382 * height) % height
        const radius = 2 + Math.random() * 3
        const rotation = Math.random() * Math.PI * 2

        return {x, y, radius, rotation, alpha: radius / 5}
    }, [height, index, width])

    const drawStar = useCallback((graphics: Graphics) => {
        graphics.clear()
        graphics.star(
            starProps.x,
            starProps.y,
            5,
            starProps.radius,
            0,
            starProps.rotation,
        ).fill({
            color: 0xffdf00,
            alpha: starProps.alpha,
        })
    }, [starProps])

    return <pixiGraphics draw={drawStar}/>
}

function Moon() {
    const {width} = useSceneMetrics()

    const moonProps = useMemo(() => ({
        x: width - MOON_OFFSET_X,
        y: MOON_Y,
        radius: MOON_RADIUS,
    }), [width])

    const drawMoon = useCallback((graphics: Graphics) => {
        graphics.clear()

        graphics.circle(0, 0, moonProps.radius + 10).fill({
            color: 0xf6efc1,
            alpha: 0.12,
        })

        graphics.circle(0, 0, moonProps.radius).fill({
            color: 0xf8f0c5,
        })

        graphics.circle(18, -8, moonProps.radius * 0.82).fill({
            color: 0x021f4b,
            alpha: 0.96,
        })

        graphics.circle(-18, -12, 4).fill({
            color: 0xe1d7a7,
            alpha: 0.4,
        })

        graphics.circle(-10, 10, 6).fill({
            color: 0xe1d7a7,
            alpha: 0.28,
        })

        graphics.circle(4, 20, 3).fill({
            color: 0xe1d7a7,
            alpha: 0.3,
        })
    }, [moonProps.radius])

    return (
        <pixiGraphics
            x={moonProps.x}
            y={moonProps.y}
            draw={drawMoon}
        />
    )
}

function Mountain({graphicsRef, xPos}: { graphicsRef: RefObject<Graphics | null>, xPos?: number }) {
    const {width, height} = useSceneMetrics()

    const mountainConfig = useMemo(() => {
        return {
            width: width / 2,
            startY: height,
            startXLeft: 0,
            startXMiddle: width / 4,
            startXRight: width / 2,
            heightLeft: height / 2,
            heightMiddle: (height * 4) / 5,
            heightRight: (height * 2) / 3,
            colorLeft: 0xc1c0c2,
            colorMiddle: 0x7e818f,
            colorRight: 0x8c919f,
        }
    }, [height, width])

    return (
        <pixiGraphics
            ref={graphicsRef}
            x={xPos ?? 0}
            draw={(g) => {
                g.clear()
                const cfg = mountainConfig

                g.moveTo(cfg.startXMiddle, cfg.startY)
                    .bezierCurveTo(
                        cfg.startXMiddle + cfg.width / 2,
                        cfg.startY - cfg.heightMiddle,
                        cfg.startXMiddle + cfg.width / 2,
                        cfg.startY - cfg.heightMiddle,
                        cfg.startXMiddle + cfg.width,
                        cfg.startY
                    )
                    .fill({color: cfg.colorMiddle})

                g.moveTo(cfg.startXLeft, cfg.startY)
                    .bezierCurveTo(
                        cfg.startXLeft + cfg.width / 2,
                        cfg.startY - cfg.heightLeft,
                        cfg.startXLeft + cfg.width / 2,
                        cfg.startY - cfg.heightLeft,
                        cfg.startXLeft + cfg.width,
                        cfg.startY
                    )
                    .fill({color: cfg.colorLeft})

                g.moveTo(cfg.startXRight, cfg.startY)
                    .bezierCurveTo(
                        cfg.startXRight + cfg.width / 2,
                        cfg.startY - cfg.heightRight,
                        cfg.startXRight + cfg.width / 2,
                        cfg.startY - cfg.heightRight,
                        cfg.startXRight + cfg.width,
                        cfg.startY
                    )
                    .fill({color: cfg.colorRight})
            }}
        />
    )
}

function MountainLayer() {
    const {width} = useSceneMetrics()
    const mountain1 = useRef<Graphics>(null)
    const mountain2 = useRef<Graphics>(null)
    const segmentWidth = width

    const animateMountain = useCallback((ticker: Ticker) => {
        const mountainOne = mountain1.current
        const mountainTwo = mountain2.current

        if (mountainOne && mountainTwo) {
            const dx = ticker.deltaTime * MOUNTAIN_SCROLL_SPEED

            mountainOne.x -= dx
            mountainTwo.x -= dx

            // 哪一座山完全移出屏幕左侧，就把它接到另一座山的右边，
            // 这样两段山脉会连续滚动，而不是突然跳回屏幕中间。
            if (mountainOne.x <= -segmentWidth) {
                mountainOne.x = mountainTwo.x + segmentWidth
            }

            if (mountainTwo.x <= -segmentWidth) {
                mountainTwo.x = mountainOne.x + segmentWidth
            }
        }

    }, [segmentWidth])

    useTick(animateMountain)

    return (
        <pixiContainer label="mountain-layer">
            <Mountain graphicsRef={mountain1}/>
            <Mountain graphicsRef={mountain2} xPos={segmentWidth}/>
        </pixiContainer>
    )
}

type TreeProps = {
    height: number
    treeRef: (node: Graphics | null) => void
    width: number
    x: number
    y: number
}

function Tree({height, treeRef, width, x, y}: TreeProps) {
    const drawTree = useCallback((graphics: Graphics) => {
        graphics.clear()

        const trunkWidth = 30
        const trunkHeight = height / 4
        const trunkColor = 0x563929
        const crownHeight = height - trunkHeight
        const crownLevels = 4
        const crownLevelHeight = crownHeight / crownLevels
        const crownWidthIncrement = width / crownLevels
        const crownColor = 0x264d3d

        graphics
            .rect(-trunkWidth / 2, -trunkHeight, trunkWidth, trunkHeight)
            .fill({color: trunkColor})

        for (let index = 0; index < crownLevels; index++) {
            const levelY = -trunkHeight - crownLevelHeight * index
            const levelWidth = width - crownWidthIncrement * index
            const offset = index < crownLevels - 1 ? crownLevelHeight / 2 : 0

            graphics
                .moveTo(-levelWidth / 2, levelY)
                .lineTo(0, levelY - crownLevelHeight - offset)
                .lineTo(levelWidth / 2, levelY)
                .fill({color: crownColor})
        }
    }, [height, width])

    return (
        <pixiGraphics
            ref={treeRef}
            x={x}
            y={y}
            draw={drawTree}
        />
    )
}

function TreeLayer() {
    const {groundHeight, groundY, width} = useSceneMetrics(GROUND_HEIGHT)
    const baseY = groundY - groundHeight
    const treeRefs = useRef<Array<Graphics | null>>([])

    const treeConfigs = useMemo(() => {
        const count = Math.ceil(width / (TREE_WIDTH + TREE_SPACING)) + 1

        return Array.from({length: count}, (_, index) => ({
            height: TREE_BASE_HEIGHT + Math.random() * TREE_RANDOM_HEIGHT,
            key: `tree_${index}`,
            x: index * (TREE_WIDTH + TREE_SPACING),
        }))
    }, [width])

    const handleTreeRef = useCallback((index: number) => (node: Graphics | null) => {
        treeRefs.current[index] = node
    }, [])

    const animateTrees = useCallback((ticker: Ticker) => {
        const dx = ticker.deltaTime * TREE_SCROLL_SPEED
        const resetThreshold = -(TREE_WIDTH / 2 + TREE_SPACING)
        const resetDistance = treeConfigs.length * (TREE_WIDTH + TREE_SPACING) + TREE_SPACING * 3

        treeRefs.current.forEach((tree) => {
            if (!tree) {
                return
            }

            tree.x -= dx

            if (tree.x <= resetThreshold) {
                tree.x += resetDistance
            }
        })
    }, [treeConfigs.length])

    useTick(animateTrees)

    return (
        <pixiContainer label="tree-layer">
            {treeConfigs.map((tree, index) => (
                <Tree
                    key={tree.key}
                    height={tree.height}
                    treeRef={handleTreeRef(index)}
                    width={TREE_WIDTH}
                    x={tree.x}
                    y={baseY}
                />
            ))}
        </pixiContainer>
    )
}

function SnowLayer() {
    const {groundHeight, groundY, width} = useSceneMetrics(GROUND_HEIGHT)

    return (
        <pixiGraphics
            draw={(g) => {
                g.clear()
                g.rect(0, groundY - groundHeight, width, groundHeight).fill({color: 0xffffff})
            }}
        ></pixiGraphics>
    )
}

function Rail() {
    const {groundHeight, groundY, width} = useSceneMetrics(GROUND_HEIGHT)
    const trackHeight = 15
    const plankWidth = 50
    const plankHeight = trackHeight / 2
    const plankGap = 20
    const plankCount = width / (plankWidth + plankGap) + 1
    const plankY = groundY - groundHeight
    const railHeight = trackHeight / 2
    const railY = plankY - plankHeight

    return (
        <pixiGraphics
            draw={(g) => {
                g.clear()
                // 绘制轨道
                g.rect(0, plankY - trackHeight, width, trackHeight).fill({color: 0x555555})

                // 绘制枕木
                for (let i = 0; i < plankCount; i++) {
                    const plankX = i * (plankWidth + plankGap)
                    g.rect(plankX, plankY - trackHeight - plankHeight, plankWidth, plankHeight).fill({color: 0x333333})
                }

                // 绘制铁轨
                g.rect(0, railY - railHeight, width, railHeight).fill({color: 0x777777})
            }}
        ></pixiGraphics>
    )
}

function AllLayer() {
    return (
        <pixiContainer label="all-layer">
            <SnowLayer/>
            <Rail></Rail>
            <AllTrain/>
        </pixiContainer>
    )
}

function NightLayer() {
    return (
        <pixiContainer label="night-layer">
            {new Array(STAR_COUNT).fill(0).map((_, index) => (
                <Star index={index} key={`star_${index}`}/>
            ))}
            <Moon/>
            <MountainLayer/>
            <TreeLayer/>
            <AllLayer/>
        </pixiContainer>
    )
}


export default function Train() {
    return (
        <Application background={NIGHT_BACKGROUND} resizeTo={window}>
            <NightLayer/>
        </Application>
    )
}
