import {type Container, type Graphics, type Sprite} from 'pixi.js';
import {type PixiReactElementProps} from '@pixi/react';
import {Spine} from '@esotericsoftware/spine-pixi-v8'; // 必须引入这个类

declare module '@pixi/react' {
    interface PixiElements {
        // 使用 typeof Spine 让 TS 知道这个组件拥有 Spine 类的所有属性
        pixiSpine: PixiReactElementProps<typeof Spine>
        pixiContainer: PixiReactElementProps<typeof Container>
        pixiGraphics: PixiReactElementProps<typeof Graphics>
        pixiSprite: PixiReactElementProps<typeof Sprite>
    }
}