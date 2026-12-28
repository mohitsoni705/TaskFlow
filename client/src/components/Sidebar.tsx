import { CalendarCheckIcon, KanbanSquare, LayoutDashboard, Settings, Sparkles, X } from "lucide-react";
import { NavLink } from "react-router-dom";

const menuItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "My Boards",
    path: "/boards",
    icon: KanbanSquare,
  },
  {
    name: "Ask Tasky",
    path: "/ask-tasky",
    icon: Sparkles,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
  },
];
interface SidebarProps {
  className?: string;
  onNavigate?: () => void;
  onClose?: () => void;
}

const Sidebar = ({ className = "", onNavigate, onClose }: SidebarProps) => {
  return (
    <aside className={`flex h-screen w-64 shrink-0 flex-col border-r border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 ${className}`}>
      <div>
        <div className="mb-8 flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-2xl font-semibold text-gray-900 dark:text-gray-100">
            <span className="text-purple-600 dark:text-purple-400">
              <CalendarCheckIcon />
            </span>
            TaskFlow
          </h1>
          {onClose && (
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
              aria-label="Close sidebar"
            >
              <X size={18} />
            </button>
          )}
        </div>
        <nav className="space-y-2">
          {menuItems.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={name}
              to={path}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition
                ${
                  isActive
                    ? "bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400"
                    : "text-gray-700 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-600 dark:hover:text-purple-400"
                }`
              }
            >
              <Icon size={20} />
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
