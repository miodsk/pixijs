import {useQuery} from '@tanstack/react-query'
import {Application, extend, useApplication, useTick} from '@pixi/react'
import {
    AtlasAttachmentLoader,
    SkeletonBinary,
    SkeletonJson,
    Spine,
    type SkeletonData,
} from '@esotericsoftware/spine-pixi-v8'
import SkyLayer from "./Sky.tsx";
import {Assets, Container} from 'pixi.js'
import type {Ticker} from 'pixi.js'
import {useCallback, useEffect, useMemo, useRef} from 'react'

extend({Container, Spine})

const SPINEBOY_ASSET_ALIASES = {
    atlas: 'spineboyAtlas',
    background: 'background',
    midground: 'midground',
    platform: 'platform',
    skeleton: 'spineboyData',
    sky: 'sky',
} as const

const SPINEBOY_ASSETS = [
    {
        alias: SPINEBOY_ASSET_ALIASES.skeleton,
        src: 'https://raw.githubusercontent.com/pixijs/spine-v8/main/examples/assets/spineboy-pro.skel',
    },
    {
        alias: SPINEBOY_ASSET_ALIASES.atlas,
        src: 'https://raw.githubusercontent.com/pixijs/spine-v8/main/examples/assets/spineboy-pma.atlas',
    },
    {
        alias: SPINEBOY_ASSET_ALIASES.sky,
        src: 'https://pixijs.com/assets/tutorials/spineboy-adventure/sky.png',
    },
    {
        alias: SPINEBOY_ASSET_ALIASES.background,
        src: 'https://pixijs.com/assets/tutorials/spineboy-adventure/background.png',
    },
    {
        alias: SPINEBOY_ASSET_ALIASES.midground,
        src: 'https://pixijs.com/assets/tutorials/spineboy-adventure/midground.png',
    },
    {
        alias: SPINEBOY_ASSET_ALIASES.platform,
        src: 'https://pixijs.com/assets/tutorials/spineboy-adventure/platform.png',
    },
] as const

type AnimationDefinition = {
    loop?: boolean
    name: string
    timeScale?: number
}

const ANIMATION_MAP = {
    idle: {
        loop: true,
        name: 'idle',
    },
    walk: {
        loop: true,
        name: 'walk',
    },
    run: {
        loop: true,
        name: 'run',
    },
    jump: {
        name: 'jump',
        timeScale: 1.5,
    },
    hover: {
        loop: true,
        name: 'hoverboard',
    },
    spawn: {
        name: 'portal',
    },
} as const satisfies Record<string, AnimationDefinition>

type AnimationKey = keyof typeof ANIMATION_MAP
type ActionAnimationKey = Extract<AnimationKey, 'jump' | 'spawn'>
type KeyControls = {
    down: { pressed: boolean }
    jump: { pressed: boolean }
    left: { pressed: boolean }
    right: { pressed: boolean }
    shift: { pressed: boolean }
    spawn: { pressed: boolean }
}

let areSpineAssetsRegistered = false

function registerSpineBoyAssets() {
    if (areSpineAssetsRegistered) {
        return
    }

    SPINEBOY_ASSETS.forEach((asset) => {
        Assets.add({
            alias: asset.alias,
            src: asset.src,
        })
    })

    areSpineAssetsRegistered = true
}

async function loadSpineBoyAssets() {
    registerSpineBoyAssets()

    return Assets.load(SPINEBOY_ASSETS.map((asset) => asset.alias))
}

function createSpineBoySkeletonData(scale = 1): SkeletonData {
    const skeletonAsset = Assets.get(SPINEBOY_ASSET_ALIASES.skeleton)
    const atlasAsset = Assets.get(SPINEBOY_ASSET_ALIASES.atlas)
    const attachmentLoader = new AtlasAttachmentLoader(atlasAsset)
    const parser = skeletonAsset instanceof Uint8Array
        ? new SkeletonBinary(attachmentLoader)
        : new SkeletonJson(attachmentLoader)

    parser.scale = scale

    return parser.readSkeletonData(skeletonAsset)
}


function SpineCharacter() {
    const {app} = useApplication()
    const spineRef = useRef<Spine>(null)
    const skeletonData = useMemo(() => createSpineBoySkeletonData(), [])

    const animState = useRef({
        current: 'idle' as AnimationKey,
        lockedAction: null as ActionAnimationKey | null,
    })

    const keysRef = useRef<KeyControls>({
        down: {pressed: false},
        jump: {pressed: false},
        left: {pressed: false},
        right: {pressed: false},
        shift: {pressed: false},
        spawn: {pressed: false},
    })

    const keyMap = useMemo(() => new Map([
        ['Space', 'jump'],
        ['KeyA', 'left'], ['ArrowLeft', 'left'],
        ['KeyD', 'right'], ['ArrowRight', 'right'],
        ['KeyS', 'down'], ['ArrowDown', 'down'],
        ['ShiftLeft', 'shift'], ['ShiftRight', 'shift'],
        ['KeyE', 'spawn'],
    ]), [])

    const playAnimation = useCallback((animationKey: AnimationKey) => {
        const spine = spineRef.current

        if (!spine) {
            return null
        }

        const config: AnimationDefinition = ANIMATION_MAP[animationKey]
        const entry = spine.state.setAnimation(0, config.name, config.loop ?? false)

        entry.timeScale = config.timeScale ?? 1
        animState.current.current = animationKey

        return entry
    }, [])

    const getLoopAnimation = useCallback((): AnimationKey => {
        const keys = keysRef.current

        if (keys.down.pressed) {
            return 'hover'
        }

        if (keys.left.pressed || keys.right.pressed) {
            return keys.shift.pressed ? 'walk' : 'run'
        }

        return 'idle'
    }, [])

    const playActionAnimation = useCallback((animationKey: ActionAnimationKey) => {
        if (animState.current.lockedAction) {
            return
        }

        const entry = playAnimation(animationKey)

        if (!entry) {
            return
        }

        animState.current.lockedAction = animationKey

        entry.listener = {
            complete: () => {
                animState.current.lockedAction = null
                playAnimation(getLoopAnimation())
            },
        }
    }, [getLoopAnimation, playAnimation])

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const key = keyMap.get(event.code) as keyof KeyControls | undefined

            if (!key) {
                return
            }

            keysRef.current[key].pressed = true

            if (event.repeat) {
                return
            }

            if (key === 'jump') {
                playActionAnimation('jump')
            }

            if (key === 'spawn') {
                playActionAnimation('spawn')
            }
        }

        const handleKeyUp = (event: KeyboardEvent) => {
            const key = keyMap.get(event.code) as keyof KeyControls | undefined

            if (!key) {
                return
            }

            keysRef.current[key].pressed = false
        }

        window.addEventListener('keydown', handleKeyDown)
        window.addEventListener('keyup', handleKeyUp)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
            window.removeEventListener('keyup', handleKeyUp)
        }
    }, [keyMap, playActionAnimation])

    useEffect(() => {
        const spineBoy = spineRef.current

        if (!spineBoy) {
            return
        }

        spineBoy.state.data.defaultMix = 0.2
        playAnimation('idle')
    }, [playAnimation, skeletonData])

    const updateCharacter = useCallback((ticker: Ticker) => {
        const spineBoy = spineRef.current
        const keys = keysRef.current

        if (!spineBoy) {
            return
        }

        const loopAnimation = getLoopAnimation()
        const moveSpeed = loopAnimation === 'walk' ? 2.2 : loopAnimation === 'run' ? 4 : 0
        let horizontalDirection = 0

        if (keys.left.pressed) {
            horizontalDirection = -1
            spineBoy.scale.x = -0.5
        } else if (keys.right.pressed) {
            horizontalDirection = 1
            spineBoy.scale.x = 0.5
        }

        spineBoy.x += horizontalDirection * moveSpeed * ticker.deltaTime

        if (!animState.current.lockedAction && animState.current.current !== loopAnimation) {
            playAnimation(loopAnimation)
        }
    }, [getLoopAnimation, playAnimation])

    useTick(updateCharacter)

    return (
        <pixiSpine
            ref={spineRef}
            skeletonData={skeletonData}
            ticker={app.ticker}
            x={app.screen.width / 2}
            y={app.screen.height - 80}
            scale={0.5}
        />
    )
}

export default function SpineBoy() {
    const {isError, isLoading} = useQuery({
        queryFn: loadSpineBoyAssets,
        queryKey: ['spineboy-assets'],
        staleTime: Infinity,
    })

    if (isLoading) {
    if (isLoading) {
        return <div>Spine resources loading...</div>
    }

    if (isError) {
        return <div>Spine resources failed to load</div>
    }

    return (
        <div>
            {/*<Controls/>*/}
            <Application background={'#021f4b'} resizeTo={window}>
                <SkyLayer/>
                <SpineCharacter/>
            </Application>
        </div>
    )
}}