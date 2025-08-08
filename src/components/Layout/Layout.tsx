import { useState, ReactNode } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { colors, themeConfig } from "../../theme/colors";
import { useTheme } from "../../hooks/useTheme";

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { isDark } = useTheme();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div
      className="min-h-screen transition-colors duration-200"
      style={{
        backgroundColor: isDark
          ? colors.dark.background.secondary
          : colors.background.secondary,
      }}
    >
      <Header isSidebarOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

      <div className="flex">
        <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

        <main className="flex-1 transition-all duration-300 ease-in-out lg:ml-80 w-full">
          <div className="p-2 sm:p-4 pb-20 lg:pb-4 max-w-full">
            <div className="mx-auto max-w-full">{children}</div>
          </div>
        </main>
      </div>

      <BottomNav />
    </div>
  );
};
