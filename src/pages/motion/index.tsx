import {NavLink, useLocation, useOutlet} from "react-router";
import {AnimatePresence, motion} from "motion/react";

export default function Motion() {
    const location = useLocation();
    const outlet = useOutlet();
    return (
        <div>
            <NavLink to="first">去 first</NavLink>
            <NavLink to="second">去 second</NavLink>
            <AnimatePresence mode="wait">
                {outlet && (
                    <motion.div
                        key={location.pathname}
                        initial={{opacity: 0, x: 20}}
                        animate={{opacity: 1, x: 0}}
                        exit={{opacity: 0, x: -20}}
                    >
                        {outlet}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}