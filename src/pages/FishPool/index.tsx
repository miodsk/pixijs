import {Application, extend, useApplication, useTick} from '@pixi/react'
import {
    Assets,
    Container,
    Graphics,
    Sprite,
    Texture,
    TilingSprite,
    DisplacementFilter,
} from 'pixi.js'
import type {FederatedPointerEvent, Ticker} from 'pixi.js'
import {useCallback, useEffect, useRef, useState, useMemo} from 'react'

// 让 @pixi/react 知道我们准备在 JSX 里使用哪些 PixiJS 类。
extend({Container, Graphics, Sprite, TilingSprite, DisplacementFilter})

// 这组资源会被 Assets 统一加载并缓存。
// 加载完成后，我们就可以通过 Texture.from(alias) 取出对应纹理。
const POND_ASSETS = [
    {alias: 'background', src: 'https://pixijs.com/assets/tutorials/fish-pond/pond_background.jpg'},
    {alias: 'fish1', src: 'https://pixijs.com/assets/tutorials/fish-pond/fish1.png'},
    {alias: 'fish2', src: 'https://pixijs.com/assets/tutorials/fish-pond/fish2.png'},
    {alias: 'fish3', src: 'https://pixijs.com/assets/tutorials/fish-pond/fish3.png'},
    {alias: 'fish4', src: 'https://pixijs.com/assets/tutorials/fish-pond/fish4.png'},
    {alias: 'fish5', src: 'https://pixijs.com/assets/tutorials/fish-pond/fish5.png'},
    {alias: 'overlay', src: 'https://pixijs.com/assets/tutorials/fish-pond/wave_overlay.png'},
    {alias: 'displacement', src: 'https://pixijs.com/assets/tutorials/fish-pond/displacement_map.png'},
];

const FISH_ALIASES = new Array(5).fill(0).map((_, i) => `fish${i + 1}`)
const FISH_SCALE = 1

function BackgroundLayer() {
    const {app} = useApplication()

    return (
        <pixiContainer label="background-layer">
            {/*
              这是一张普通背景图：
              - texture 决定显示哪张图片
              - width / height 让背景铺满当前画布
            */}
            <pixiSprite
                texture={Texture.from('background')}
                width={app.screen.width}
                height={app.screen.height}
            />
        </pixiContainer>
    )
}

function CenterGuide() {
    const {app} = useApplication()

    const drawGuide = useCallback((graphics: Graphics) => {
        // 每次重绘前先 clear，避免旧图形叠加。
        graphics.clear()

        // 画一个小圆点，帮助初学者观察“场景中心点”在哪里。
        graphics.circle(0, 0, 6)
        graphics.fill({color: 0xff6b6b})

        // 再画一个描边圆，方便观察鱼群围绕中心分布。
        graphics.circle(0, 0, 36)
        graphics.stroke({width: 2, color: 0xffffff, alpha: 0.6})
    }, [])

    return (
        <pixiContainer x={app.screen.width / 2} y={app.screen.height / 2} label="guide-layer">
            {/*
              pixiGraphics 适合做入门练习：
              不需要图片素材，直接用代码画图形。
            */}
            <pixiGraphics draw={drawGuide}/>
        </pixiContainer>
    )
}

type FishSpriteProps = {
    alias: string
    index: number
    total: number
}

function FishSprite({alias, index, total}: FishSpriteProps) {
    const fishRef = useRef<Sprite>(null)
    const speed = 5 + index * 0.3
    const turnSpeed = 0.03 + index * 0.01
    const rotationOffsetRef = useRef(0)
    const initialScaleX = index % 2 === 0 ? FISH_SCALE : -FISH_SCALE
    const initialScaleY = FISH_SCALE

    const directionRef = useRef(Math.random() * Math.PI * 2)
    // 用 ref 记录时间，让每条鱼都有自己的轻微摆动。
    const elapsedRef = useRef(index * 15)
    // 让鱼在 X 轴上平均排开。
    const baseX = (index - (total - 1) / 2) * 110

    // 让鱼的初始高度稍微错开，画面会更自然一点。
    const baseY = index % 2 === 0 ? -18 : 18
    const animateFish = useCallback((ticker: Ticker) => {
        const fish = fishRef.current

        if (!fish) {
            return
        }

        // deltaTime 会随着帧率变化，适合拿来做“速度修正”。
        elapsedRef.current += 0.05 * ticker.deltaTime
        directionRef.current += turnSpeed * ticker.deltaTime
        fish.x += Math.cos(directionRef.current) * speed * ticker.deltaTime
        fish.y += Math.sin(directionRef.current) * speed * ticker.deltaTime
        // rotation 是弧度：
        // - directionRef.current 控制鱼当前朝向
        // - sin 波动提供轻微摆头感
        // - rotationOffsetRef 让点击后的旋转偏移能保留下来
        fish.rotation = directionRef.current + Math.sin(elapsedRef.current) * 0.12 + rotationOffsetRef.current
    }, [speed, turnSpeed])

    // useTick 会把回调挂到 Pixi 的 ticker 上，每一帧都会执行。
    useTick(animateFish)

    const handleFishTap = useCallback((event: FederatedPointerEvent) => {
        const fish = event.currentTarget as Sprite

        // angle 用“角度”更直观；每点击一次就顺时针转 20 度。
        rotationOffsetRef.current += Math.PI / 9
        fish.rotation += Math.PI / 9
    }, [])

    const handleFishEnter = useCallback((event: FederatedPointerEvent) => {
        const fish = event.currentTarget as Sprite

        // 鼠标移入时稍微放大，给用户一个明确的交互反馈。
        fish.scale.set(initialScaleX * 1.15, initialScaleY * 1.15)
    }, [initialScaleX, initialScaleY])

    const handleFishLeave = useCallback((event: FederatedPointerEvent) => {
        const fish = event.currentTarget as Sprite

        // 鼠标移出后恢复原始大小。
        fish.scale.set(initialScaleX, initialScaleY)
    }, [initialScaleX, initialScaleY])

    return (
        <pixiSprite
            ref={fishRef}
            texture={Texture.from(alias)}
            x={baseX}
            y={baseY}
            anchor={0.5}
            scale={{x: initialScaleX, y: initialScaleY}} // 奇数条鱼通过负的 x 缩放实现水平翻转
            eventMode="static"
            cursor="pointer"
            onPointerTap={handleFishTap}
            onPointerEnter={handleFishEnter}
            onPointerLeave={handleFishLeave}
        />
    )
}

function FishSchool() {
    const {app} = useApplication()

    return (
        <pixiContainer
            label="fish-layer"
            x={app.screen.width / 2}
            y={app.screen.height / 2}
        >
            {/*
              这个容器的作用：
              - 把一组鱼放到同一个坐标系里
              - 统一把它们放到画面中心
            */}
            {FISH_ALIASES.map((alias, index) => (
                <FishSprite
                    key={alias}
                    alias={alias}
                    index={index}
                    total={FISH_ALIASES.length}
                />
            ))}
        </pixiContainer>
    )
}

function OverLay() {
    const {app} = useApplication()
    const tilePositionRef = useRef({x: 0, y: 0})
    const tileRef = useRef<TilingSprite>(null)
    const animateOverlay = useCallback((ticker: Ticker) => {
        tilePositionRef.current.x += 0.5 * ticker.deltaTime
        tilePositionRef.current.y += 0.3 * ticker.deltaTime

        if (tileRef.current) {
            tileRef.current.tilePosition.set(tilePositionRef.current.x, tilePositionRef.current.y)
        }
    }, [])

    useTick(animateOverlay)
    return (
        <pixiContainer label="overlay-layer">
            {
                // 这是一张平铺的水波纹叠加图：
                // - texture 决定显示哪张图片
                // - width / height 让它铺满当前画布
                // - tilePosition 用来控制纹理的滚动，从而产生动态水波纹效果。
                <pixiTilingSprite
                    ref={tileRef}
                    texture={Texture.from('overlay')}
                    width={app.screen.width}
                    height={app.screen.height}
                    tilePosition={{x: 0, y: 0}}
                />
            }
        </pixiContainer>
    )
}

function PondLayer() {
    const displacementSprite = useMemo(() => Sprite.from('displacement'), [])
    const animateDisplacement = useCallback((ticker: Ticker) => {
        displacementSprite.x += ticker.deltaTime
        displacementSprite.y += 0.5 * ticker.deltaTime
    }, [displacementSprite])

    useTick(animateDisplacement)

    return (
        <pixiContainer label="pond-layer">
            <BackgroundLayer/>
            <CenterGuide/>
            <FishSchool/>
            <OverLay/>
            <pixiDisplacementFilter
                sprite={displacementSprite}
                scale={{x: 20, y: 20}}
            />
        </pixiContainer>
    )
}

export default function FishPool() {
    const [isLoaded, setIsLoaded] = useState(false)

    useEffect(() => {
        let isMounted = true

        async function loadPondAssets() {
            // Assets.load 会自动缓存资源；重复进入页面时不会重复下载同一份资源。
            await Assets.load(POND_ASSETS)

            if (isMounted) {
                setIsLoaded(true)
            }
        }

        void loadPondAssets()

        return () => {
            isMounted = false
        }
    }, [])

    if (!isLoaded) {
        return <div>正在加载 PixiJS 鱼塘示例...</div>
    }

    return (
        // Application 是整个 Pixi 场景的入口。
        // resizeTo={window} 表示画布尺寸会跟随窗口变化。
        <Application background={0x1099bb} resizeTo={window}>
            {/* PondLayer 会把整个池塘内容包成一层，并把位移滤镜挂在这一层上。 */}
            <PondLayer/>
        </Application>
    )
}
