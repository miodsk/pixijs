import { Application, useApplication,useTick } from '@pixi/react'
import { Container, Assets,Ticker } from 'pixi.js'
import { extend } from '@pixi/react'
import { useEffect, useRef, useState } from 'react'
import { Live2DModel } from 'untitled-pixi-live2d-engine/cubism-legacy'
extend({ Live2DModel, Container })

export default function Live2D() {
    return (
        <Application
            background={0x1099bb}
            resizeTo={window}
            preference="webgl"
        >
            <Live2DLayer />
        </Application>
    )
}

function Live2DLayer() {
    const { app } = useApplication()
    // 创建一个 ref 来存储 model 实例
    const modelRef = useRef<Live2DModel | null>(null)

    useEffect(() => {

        async function loadLive2DModel() {
            const model = await Live2DModel.from('/341_casual-2023/model.json')
            model.eventMode = 'static';
            model.cursor = 'pointer';
            model.scale.set(0.2)
            model.anchor.set(0.5)
            model.position.set(app.screen.width / 2, app.screen.height /2 )
            app.stage.addChild(model)
            model.on('hit', async (hitAreas) => {
                console.log('hitAreas', hitAreas);
                console.log('model',model.elapsedTime)
                const success  = await model.motion('bye01', 0, 3);
            });
            // 将 model 实例保存到 ref
            modelRef.current = model
        }
        void loadLive2DModel()
        // 清理函数：组件卸载时移除 model 并释放资源
        return () => {
            if (modelRef.current) {
                app.stage.removeChild(modelRef.current)
                modelRef.current.destroy?.() // 根据实际库的 API 调用销毁方法
                modelRef.current = null
            }
        }
    }, [app])

    return (
        <pixiContainer label="live2d-layer">

        </pixiContainer>
    )
}