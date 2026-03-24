import {useApplication, extend} from '@pixi/react'
import {Container, Sprite, Texture} from 'pixi.js'
import {useMemo} from 'react'

extend({Container, Sprite})

function LayerSprite({
    alias,
    bottomOffset = 0,
    widthFactor = 1,
}: {
    alias: 'background' | 'midground' | 'platform'
    bottomOffset?: number
    widthFactor?: number
}) {
    const {app} = useApplication()
    const texture = useMemo(() => Texture.from(alias), [alias])
    const width = app.screen.width * widthFactor
    const height = texture.height * (width / texture.width)

    return (
        <pixiSprite
            texture={texture}
            width={width}
            height={height}
            x={(app.screen.width - width) / 2}
            y={app.screen.height - height - bottomOffset}
        />
    )
}

export default function SkyLayer() {
    const {app} = useApplication()

    return (
        <pixiContainer label="spineboy-backdrop">
            <pixiSprite
                texture={Texture.from('sky')}
                width={app.screen.width}
                height={app.screen.height}
            />
            <LayerSprite alias="background" bottomOffset={80} widthFactor={1.08}/>
            <LayerSprite alias="midground" bottomOffset={30} widthFactor={1.12}/>
            <LayerSprite alias="platform" widthFactor={1.02}/>
        </pixiContainer>
    )
}
