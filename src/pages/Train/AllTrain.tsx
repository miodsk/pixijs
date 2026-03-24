import {extend, useTick} from '@pixi/react'
import {Container, Graphics} from 'pixi.js'
import type {Ticker} from 'pixi.js'
import {type RefObject, useCallback, useRef} from 'react'
import {useSceneMetrics} from '../../hooks/useSceneMetrics'
import AllSmoke from './Smoke'

extend({Container, Graphics})

const SCENE_GROUND_HEIGHT = 20
const TRACK_HEIGHT = 15
const TRAIN_SCALE = 0.75
const TRAIN_SHAKE_DISTANCE = 3
const TRAIN_BOB_SPEED = 0.5

const HEAD_FRONT_HEIGHT = 100
const HEAD_FRONT_WIDTH = 140
const HEAD_FRONT_RADIUS = HEAD_FRONT_HEIGHT / 2

const HEAD_CABIN_HEIGHT = 200
const HEAD_CABIN_WIDTH = 150
const HEAD_CABIN_RADIUS = 15

const CHIMNEY_BASE_WIDTH = 30
const CHIMNEY_TOP_WIDTH = 50
const CHIMNEY_HEIGHT = 70
const CHIMNEY_DOME_HEIGHT = 25
const CHIMNEY_TOP_OFFSET = (CHIMNEY_TOP_WIDTH - CHIMNEY_BASE_WIDTH) / 2
const CHIMNEY_START_X = HEAD_CABIN_WIDTH + HEAD_FRONT_WIDTH - HEAD_FRONT_RADIUS - CHIMNEY_BASE_WIDTH
const CHIMNEY_START_Y = -HEAD_FRONT_HEIGHT

const HEAD_ROOF_HEIGHT = 25
const HEAD_ROOF_EXCESS = 20

const DOOR_WIDTH = HEAD_CABIN_WIDTH * 0.7
const DOOR_HEIGHT = HEAD_CABIN_HEIGHT * 0.7
const DOOR_START_X = (HEAD_CABIN_WIDTH - DOOR_WIDTH) * 0.5
const DOOR_START_Y = -(HEAD_CABIN_HEIGHT - DOOR_HEIGHT) * 0.5 - DOOR_HEIGHT

const WINDOW_WIDTH = DOOR_WIDTH * 0.8
const WINDOW_HEIGHT = DOOR_HEIGHT * 0.4
const WINDOW_OFFSET = (DOOR_WIDTH - WINDOW_WIDTH) / 2

const BIG_WHEEL_RADIUS = 55
const SMALL_WHEEL_RADIUS = 35
const HEAD_WHEEL_GAP = 5
const HEAD_WHEEL_OFFSET_Y = 5
const WHEEL_ROTATION_SPEED = 0.15
const HEAD_TOTAL_WIDTH = HEAD_FRONT_WIDTH + HEAD_CABIN_WIDTH
const HEAD_BOTTOM_OFFSET = HEAD_WHEEL_OFFSET_Y + BIG_WHEEL_RADIUS

const CARRIAGE_HEIGHT = 125
const CARRIAGE_WIDTH = 200
const CARRIAGE_RADIUS = 15
const CARRIAGE_EDGE_HEIGHT = 25
const CARRIAGE_EDGE_EXCESS = 20
const CARRIAGE_CONNECTOR_WIDTH = 30
const CARRIAGE_CONNECTOR_HEIGHT = 10
const CARRIAGE_CONNECTOR_GAP = 10
const CARRIAGE_CONNECTOR_OFFSET_Y = 20
const CARRIAGE_WHEEL_RADIUS = 35
const CARRIAGE_WHEEL_GAP = 40
const CARRIAGE_WHEEL_Y = 25
const CARRIAGE_TOTAL_WIDTH = CARRIAGE_WIDTH + CARRIAGE_EDGE_EXCESS / 2 + CARRIAGE_CONNECTOR_WIDTH

function TrainHeadBody() {
    const drawBody = useCallback((graphics: Graphics) => {
        graphics.clear()

        graphics.moveTo(CHIMNEY_START_X, CHIMNEY_START_Y)
            .lineTo(CHIMNEY_START_X - CHIMNEY_TOP_OFFSET, CHIMNEY_START_Y - CHIMNEY_HEIGHT + CHIMNEY_DOME_HEIGHT)
            .quadraticCurveTo(
                CHIMNEY_START_X + CHIMNEY_BASE_WIDTH / 2,
                CHIMNEY_START_Y - CHIMNEY_HEIGHT - CHIMNEY_DOME_HEIGHT,
                CHIMNEY_START_X + CHIMNEY_BASE_WIDTH + CHIMNEY_TOP_OFFSET,
                CHIMNEY_START_Y - CHIMNEY_HEIGHT + CHIMNEY_DOME_HEIGHT,
            )
            .lineTo(CHIMNEY_START_X + CHIMNEY_BASE_WIDTH, CHIMNEY_START_Y)
            .fill({color: 0x121212})

            .roundRect(
                HEAD_CABIN_WIDTH - HEAD_FRONT_RADIUS - HEAD_CABIN_RADIUS,
                -HEAD_FRONT_HEIGHT,
                HEAD_FRONT_WIDTH + HEAD_FRONT_RADIUS + HEAD_CABIN_RADIUS,
                HEAD_FRONT_HEIGHT,
                HEAD_FRONT_RADIUS,
            )
            .fill({color: 0x7f3333})

            .roundRect(0, -HEAD_CABIN_HEIGHT, HEAD_CABIN_WIDTH, HEAD_CABIN_HEIGHT, HEAD_CABIN_RADIUS)
            .fill({color: 0x725f19})

            .rect(
                -HEAD_ROOF_EXCESS / 2,
                HEAD_CABIN_RADIUS - HEAD_CABIN_HEIGHT - HEAD_ROOF_HEIGHT,
                HEAD_CABIN_WIDTH + HEAD_ROOF_EXCESS,
                HEAD_ROOF_HEIGHT,
            )
            .fill({color: 0x52431c})

            .roundRect(DOOR_START_X, DOOR_START_Y, DOOR_WIDTH, DOOR_HEIGHT, HEAD_CABIN_RADIUS)
            .stroke({color: 0x52431c, width: 3})

            .roundRect(DOOR_START_X + WINDOW_OFFSET, DOOR_START_Y + WINDOW_OFFSET, WINDOW_WIDTH, WINDOW_HEIGHT, 10)
            .fill({color: 0x848484})
    }, [])

    return <pixiGraphics draw={drawBody}/>
}

function Wheel({graphicRef, radius, x, y}: {
    graphicRef?: RefObject<Graphics | null>
    radius: number
    x: number
    y: number
}) {
    const strokeThickness = radius / 3
    const innerRadius = radius - strokeThickness

    const drawWheel = useCallback((graphics: Graphics) => {
        graphics.clear()

        graphics.circle(0, 0, radius)
            .fill({color: 0x848484})
            .stroke({color: 0x121212, width: strokeThickness, alignment: 1})
            .rect(-strokeThickness / 2, -innerRadius, strokeThickness, innerRadius * 2)
            .rect(-innerRadius, -strokeThickness / 2, innerRadius * 2, strokeThickness)
            .fill({color: 0x4f4f4f})
    }, [innerRadius, radius, strokeThickness])

    return (
        <pixiGraphics
            ref={graphicRef}
            x={x}
            y={y}
            draw={drawWheel}
        />
    )
}

function HeadWheels() {
    const backWheel = useRef<Graphics>(null)
    const midWheel = useRef<Graphics>(null)
    const frontWheel = useRef<Graphics>(null)

    const backWheelX = BIG_WHEEL_RADIUS
    const backWheelY = HEAD_WHEEL_OFFSET_Y
    const midWheelX = backWheelX + BIG_WHEEL_RADIUS + SMALL_WHEEL_RADIUS + HEAD_WHEEL_GAP
    const midWheelY = backWheelY + BIG_WHEEL_RADIUS - SMALL_WHEEL_RADIUS
    const frontWheelX = midWheelX + SMALL_WHEEL_RADIUS * 2 + HEAD_WHEEL_GAP
    const frontWheelY = midWheelY

    const animateWheels = useCallback((ticker: Ticker) => {
        const back = backWheel.current
        const mid = midWheel.current
        const front = frontWheel.current

        if (!back || !mid || !front) {
            return
        }

        const dr = ticker.deltaTime * WHEEL_ROTATION_SPEED

        back.rotation += dr * (SMALL_WHEEL_RADIUS / BIG_WHEEL_RADIUS)
        mid.rotation += dr
        front.rotation += dr
    }, [])

    useTick(animateWheels)

    return (
        <pixiContainer label="head-wheels">
            <Wheel graphicRef={backWheel} radius={BIG_WHEEL_RADIUS} x={backWheelX} y={backWheelY}/>
            <Wheel graphicRef={midWheel} radius={SMALL_WHEEL_RADIUS} x={midWheelX} y={midWheelY}/>
            <Wheel graphicRef={frontWheel} radius={SMALL_WHEEL_RADIUS} x={frontWheelX} y={frontWheelY}/>
        </pixiContainer>
    )
}

function TrainHead() {
    return (
        <pixiContainer label="train-head">
            <TrainHeadBody/>
            <HeadWheels/>
        </pixiContainer>
    )
}

function TrainCarriageBody() {
    const drawCarriage = useCallback((graphics: Graphics) => {
        graphics.clear()

        graphics
            .roundRect(CARRIAGE_EDGE_EXCESS / 2, -CARRIAGE_HEIGHT, CARRIAGE_WIDTH, CARRIAGE_HEIGHT, CARRIAGE_RADIUS)
            .fill({color: 0x725f19})

            .rect(0, CARRIAGE_RADIUS - CARRIAGE_HEIGHT - CARRIAGE_EDGE_HEIGHT, CARRIAGE_WIDTH + CARRIAGE_EDGE_EXCESS, CARRIAGE_EDGE_HEIGHT)
            .fill({color: 0x52431c})

            .rect(
                CARRIAGE_WIDTH + CARRIAGE_EDGE_EXCESS / 2,
                -CARRIAGE_CONNECTOR_OFFSET_Y - CARRIAGE_CONNECTOR_HEIGHT,
                CARRIAGE_CONNECTOR_WIDTH,
                CARRIAGE_CONNECTOR_HEIGHT,
            )
            .rect(
                CARRIAGE_WIDTH + CARRIAGE_EDGE_EXCESS / 2,
                -CARRIAGE_CONNECTOR_OFFSET_Y - CARRIAGE_CONNECTOR_HEIGHT * 2 - CARRIAGE_CONNECTOR_GAP,
                CARRIAGE_CONNECTOR_WIDTH,
                CARRIAGE_CONNECTOR_HEIGHT,
            )
            .fill({color: 0x121212})
    }, [])

    return <pixiGraphics draw={drawCarriage}/>
}

function CarriageWheels() {
    const backWheel = useRef<Graphics>(null)
    const frontWheel = useRef<Graphics>(null)

    const centerX = (CARRIAGE_WIDTH + CARRIAGE_EDGE_EXCESS) / 2
    const offsetX = CARRIAGE_WHEEL_RADIUS + CARRIAGE_WHEEL_GAP / 2
    const backWheelX = centerX - offsetX
    const frontWheelX = centerX + offsetX

    const animateWheels = useCallback((ticker: Ticker) => {
        const back = backWheel.current
        const front = frontWheel.current

        if (!back || !front) {
            return
        }

        const dr = ticker.deltaTime * WHEEL_ROTATION_SPEED

        back.rotation += dr
        front.rotation += dr
    }, [])

    useTick(animateWheels)

    return (
        <pixiContainer label="carriage-wheels">
            <Wheel graphicRef={backWheel} radius={CARRIAGE_WHEEL_RADIUS} x={backWheelX} y={CARRIAGE_WHEEL_Y}/>
            <Wheel graphicRef={frontWheel} radius={CARRIAGE_WHEEL_RADIUS} x={frontWheelX} y={CARRIAGE_WHEEL_Y}/>
        </pixiContainer>
    )
}

function TrainCarriage() {
    return (
        <pixiContainer label="train-carriage">
            <TrainCarriageBody/>
            <CarriageWheels/>
        </pixiContainer>
    )
}

export default function AllTrain() {
    const {height, width} = useSceneMetrics(SCENE_GROUND_HEIGHT)
    const trainRef = useRef<Container>(null)
    const elapsedRef = useRef(0)

    const baseY = height - (SCENE_GROUND_HEIGHT + TRACK_HEIGHT) - HEAD_BOTTOM_OFFSET * TRAIN_SCALE
    const trainX = width / 2 - (HEAD_TOTAL_WIDTH * TRAIN_SCALE) / 2

    const animateTrain = useCallback((ticker: Ticker) => {
        const train = trainRef.current

        if (!train) {
            return
        }

        elapsedRef.current += ticker.deltaTime

        const offset = (Math.sin(elapsedRef.current * 0.5 * TRAIN_BOB_SPEED) * 0.5 + 0.5) * TRAIN_SHAKE_DISTANCE

        train.y = baseY + offset
    }, [baseY])

    useTick(animateTrain)

    return (
        <pixiContainer
            ref={trainRef}
            label="all-train"
            scale={TRAIN_SCALE}
            x={trainX}
            y={baseY}
        >
            <pixiContainer x={-CARRIAGE_TOTAL_WIDTH}>
                <TrainCarriage/>
            </pixiContainer>
            <AllSmoke/>
            <TrainHead/>
        </pixiContainer>
    )
}
