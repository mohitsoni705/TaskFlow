import { Outlet } from "react-router-dom";
import { useState } from "react";
import { CalendarCheckIcon, Menu } from "lucide-react";
import Sidebar from "../components/Sidebar";

export const AppLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Mobile Top Navbar */}
      <header className="flex items-center justify-between md:hidden bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 py-3">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          aria-label="Open sidebar"
        >
          <Menu size={21} />
        </button>
        <div className="flex items-center gap-2 font-bold text-lg text-gray-900 dark:text-gray-100">
          <span className="text-purple-600 dark:text-purple-400">
            <CalendarCheckIcon size={20} />
          </span>
          <span>TaskFlow</span>
        </div>
        <div className="h-10 w-10" aria-hidden="true" />
      </header>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            className="absolute inset-0 h-full w-full bg-black/40"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close sidebar"
          />
          <div className="relative h-dvh w-1/2 shadow-xl">
            <Sidebar
              className="h-dvh w-full"
              onNavigate={() => setIsSidebarOpen(false)}
              onClose={() => setIsSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Sidebar (Desktop only) */}
      <div className="hidden h-screen shrink-0 md:sticky md:top-0 md:block">
        <Sidebar />
      </div>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};