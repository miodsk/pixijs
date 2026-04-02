import { Container, Graphics, Sprite } from 'pixi.js'; // 移除 type，因为下面 typeof 需要实体类
import { type PixiReactElementProps } from '@pixi/react';
import { Spine } from '@esotericsoftware/spine-pixi-v8';
import { Live2DModel } from 'untitled-pixi-live2d-engine/cubism-legacy'; // 移除 type

declare module '@pixi/react' {
    interface PixiElements {
        // 自定义组件：必须声明
        pixiSpine: PixiReactElementProps<typeof Spine>;
        pixiLive2DModel: PixiReactElementProps<typeof Live2DModel>;

        // 内置组件：可选声明（如果你想覆盖或确保特定版本属性，可以保留）
        // 但通常 @pixi/react 已经帮你写好了 pixiContainer, pixiSprite 等
        pixiContainer: PixiReactElementProps<typeof Container>;
        pixiGraphics: PixiReactElementProps<typeof Graphics>;
        pixiSprite: PixiReactElementProps<typeof Sprite>;
    }
}