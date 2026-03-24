import {useApplication} from '@pixi/react'

export function useSceneMetrics(groundHeight = 0) {
    const {app} = useApplication()
    const width = app.screen.width
    const height = app.screen.height

    return {
        app,
        groundHeight,
        groundY: height,
        height,
        width,
    }
}
