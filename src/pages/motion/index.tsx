import {Outlet} from "react-router";
import {NavLink} from "react-router";

export default function Motion() {
    return (
        <>
            <div>
                <span>这里是运动页面</span>
                <NavLink relative="path" to="first">About</NavLink>
                <Outlet/>
            </div>
        </>
    )
}