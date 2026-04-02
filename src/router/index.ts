import {createBrowserRouter} from 'react-router';
import Home from '../pages/Home';
import FishPool from '../pages/FishPool';
import Train from '../pages/Train';
import SpineBoy from "../pages/spineBoy";
import Motion from "../pages/motion";
import Gsap from "../pages/gsap";
import MotionFirst from "../pages/motion/First";
import GsapFirst from "../pages/gsap/First";
import MotionSecond from "../pages/motion/Second";
import Live2d from '../pages/live2D'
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
        path: '/live2D',
        Component: Live2d,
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
            },
            {
                path: 'second',
                Component: MotionSecond,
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