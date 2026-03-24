import {createBrowserRouter} from 'react-router';
import Home from '../pages/Home';
import FishPool from '../pages/FishPool';
import Train from '../pages/Train';
import SpineBoy from "../pages/spineBoy";
import Motion from "../pages/motion";
import Gsap from "../pages/gsap";
import MotionFirst from "../pages/motion/First";
import GsapFirst from "../pages/gsap/First";

export const router = createBrowserRouter([
    {
        path: '/',
        Component: Home,
    },
    {
        path: '/fishpool',
        Component: FishPool,
    },
    {
        path: '/train',
        Component: Train,
    },
    {
        path: '/spineBoy',
        Component: SpineBoy,
    },
    {
        path: '/motion',
        Component: Motion,
        children: [
            {
                path: 'first',
                Component: MotionFirst,
            }
        ]
    },
    {
        path: '/gsap',
        Component: Gsap,
        children: [
            {
                path: 'first',
                Component: GsapFirst,
            }
        ]
    }

]);