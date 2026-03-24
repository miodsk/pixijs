import {useRef} from 'react';
import gsap from 'gsap';
import {useGSAP} from '@gsap/react';
import {useImmer} from 'use-immer'

type ObjectType = {
    num: number,
    color: string
}
gsap.registerPlugin(useGSAP); // register the hook to avoid React version discrepancies

export default function First() {
    const container = useRef(null);
    const [obj, setObj] = useImmer<ObjectType>({num: 0, color: 'red'});

    useGSAP(() => {
        // 1. 创建一个临时的代理对象，初始值和 state 一样
        const proxy = {num: 0, color: 'red'};
        // 2. 让 GSAP 操纵这个代理对象
        gsap.to(proxy, {
            num: 100,
            color: 'blue', // 注意：GSAP 处理颜色字符串需要额外插件或符合格式
            duration: 2,
            ease: 'bounce.out',
            yoyo: true,
            repeat: -1,
            onUpdate: () => {
                // 3. 在每一帧，将代理对象的值同步给 Immer
                setObj(draft => {
                    draft.num = Math.floor(proxy.num);
                    draft.color = proxy.color;
                });
            }
        });
    }, {scope: container});

    return (
        <div ref={container}>
            <div style={{color: obj.color}}>
                数字：{obj.num} <br/>
                颜色：{obj.color}
            </div>
        </div>
    );
}