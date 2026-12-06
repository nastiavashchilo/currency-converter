import { NavLink } from "react-router-dom";

function Header() {
    return(
        <header className="flex items-center justify-between bg-white px-6 py-4 shadow-sm">
            <h1 className="text-2xl font-bold text-blue-900"> Currency Converter </h1>
            <nav className="flex items-center gap-6">
                <NavLink to="/" className={
                    ({ isActive }) => isActive 
                    ? "font-semibold text-blue-600"
                    : "text-gray-600 transition-colors hover:text-blue-600"} > 
                    Converter
                </NavLink>
                <NavLink to="/rates" className={
                    ({ isActive }) => isActive 
                    ? "font-semibold text-blue-600"
                     : "text-gray-600 transition-colors hover:text-blue-600"}> 
                    Rates 
                </NavLink>
            </nav>
        </header>
    )
}

export default Header;