import { Link, NavLink } from "react-router-dom";
import { LogOut, Settings, User } from "lucide-react";
import Logo from "./Logo.jsx";
import { useAuthStore } from "../store/useAuthStore.js";

const linkClass = ({ isActive }) => `btn btn-ghost btn-sm gap-2 ${isActive ? "bg-base-200" : ""}`;

export default function Navbar() {
  const authUser = useAuthStore((s) => s.authUser);
  const logout = useAuthStore((s) => s.logout);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-base-300 bg-base-100 px-4">
      <Link to="/" aria-label="Pulse home">
        <Logo />
      </Link>

      <nav className="flex items-center gap-1" aria-label="Main">
        <NavLink to="/settings" className={linkClass}>
          <Settings className="size-4" />
          <span className="hidden sm:inline">Settings</span>
        </NavLink>
        {authUser && (
          <>
            <NavLink to="/profile" className={linkClass}>
              <User className="size-4" />
              <span className="hidden sm:inline">Profile</span>
            </NavLink>
            <button type="button" className="btn btn-ghost btn-sm gap-2" onClick={logout}>
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
