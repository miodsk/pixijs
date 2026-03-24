import {extend, useTick} from '@pixi/react'
import {Container, Graphics} from 'pixi.js'
import type {Ticker} from 'pixi.js'
import {useCallback, useMemo, useRef} from 'react'

extend({Container, Graphics})

const GROUP_COUNT = 5
const PARTICLE_COUNT = 7
const SMOKE_BASE_X = 170
const SMOKE_BASE_Y = -120
const SMOKE_SPREAD = 40
const SMOKE_MIN_RADIUS = 20
const SMOKE_RADIUS_RANGE = 20
const SMOKE_RISE_DISTANCE = 135
const SMOKE_DRIFT_DISTANCE = 28
const SMOKE_SCALE_START = 0.55
const SMOKE_SCALE_RANGE = 0.95
const SMOKE_ALPHA = 0.5
const SMOKE_SPEED = 0.01

type SmokeParticle = {
    radius: number
    x: number
    y: number
}

type SmokeGroupConfig = {
    key: string
    particles: SmokeParticle[]
    tickOffset: number
}

function SmokeGroup({
    groupRef,
    particles,
}: {
    groupRef: (node: Graphics | null) => void
    particles: SmokeParticle[]
}) {
    const drawSmoke = useCallback((graphics: Graphics) => {
        graphics.clear()

        particles.forEach((particle) => {
            graphics.circle(particle.x, particle.y, particle.radius)
        })

        graphics.fill({color: 0xc9c9c9, alpha: SMOKE_ALPHA})
    }, [particles])

    return <pixiGraphics ref={groupRef} draw={drawSmoke}/>
}

export default function AllSmoke() {
    const smokeRefs = useRef<Array<Graphics | null>>([])
    const elapsedRef = useRef(0)

    const smokeGroups = useMemo<SmokeGroupConfig[]>(() => {
        return Array.from({length: GROUP_COUNT}, (_, groupIndex) => ({
            key: `smoke_${groupIndex}`,
            particles: Array.from({length: PARTICLE_COUNT}, () => ({
                radius: SMOKE_MIN_RADIUS + Math.random() * SMOKE_RADIUS_RANGE,
                x: (Math.random() * 2 - 1) * SMOKE_SPREAD,
                y: (Math.random() * 2 - 1) * SMOKE_SPREAD,
            })),
            tickOffset: groupIndex * (1 / GROUP_COUNT),
        }))
    }, [])

    const handleSmokeRef = useCallback((index: number) => (node: Graphics | null) => {
        smokeRefs.current[index] = node
    }, [])

    const animateSmoke = useCallback((ticker: Ticker) => {
        elapsedRef.current += ticker.deltaTime * SMOKE_SPEED

        smokeRefs.current.forEach((smoke, index) => {
            const config = smokeGroups[index]

            if (!smoke || !config) {
                return
            }

            const progress = (elapsedRef.current + config.tickOffset) % 1
            const drift = Math.sin((progress + index * 0.2) * Math.PI * 2) * SMOKE_DRIFT_DISTANCE
            const rise = progress * SMOKE_RISE_DISTANCE
            const scale = SMOKE_SCALE_START + progress * SMOKE_SCALE_RANGE

            smoke.x = SMOKE_BASE_X + drift
            smoke.y = SMOKE_BASE_Y - rise
            smoke.scale.set(scale)
            smoke.alpha = (1 - progress) * SMOKE_ALPHA
        })
    }, [smokeGroups])

    useTick(animateSmoke)

    return (
        <pixiContainer label="smoke-layer">
            {smokeGroups.map((group, index) => (
                <SmokeGroup
                    key={group.key}
                    groupRef={handleSmokeRef(index)}
                    particles={group.particles}
                />
            ))}
        </pixiContainer>
    )
}
