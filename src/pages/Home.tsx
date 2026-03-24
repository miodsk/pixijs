import { NavLink } from 'react-router';
export default function Home() {
    return (
        <>
            <div>
                <span>这里是首页</span>
                <NavLink to='/fishpool'>去鱼塘</NavLink>
            </div>
        </>
    )
}