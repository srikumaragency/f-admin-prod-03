import { User, Moon, Sun, Menu, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.tsx";
import { useTheme } from "../../hooks/useTheme.tsx";
import { colors, themeConfig } from "../../theme/colors";

interface HeaderProps {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const Header = ({ isSidebarOpen, toggleSidebar }: HeaderProps) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <header
      className="shadow-sm border-b w-full transition-colors duration-200"
      style={{
        backgroundColor: isDark
          ? colors.dark.background.primary
          : colors.background.primary,
        borderColor: isDark
          ? colors.dark.border.primary
          : colors.border.primary,
      }}
    >
      <div className="mx-auto px-2 sm:px-4 lg:px-8 max-w-full">
        <div className="flex justify-between items-center h-14 sm:h-16">
          {/* Left section - Logo and menu toggle */}
          <div className="flex items-center space-x-2 sm:space-x-4 min-w-0 flex-1">
            <button
              onClick={toggleSidebar}
              className="lg:hidden p-1.5 sm:p-2 rounded-md transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
              style={{
                color: isDark
                  ? colors.dark.text.secondary
                  : colors.text.secondary,
              }}
            >
              {isSidebarOpen ? (
                <X size={20} className="sm:w-6 sm:h-6" />
              ) : (
                <Menu size={20} className="sm:w-6 sm:h-6" />
              )}
            </button>

            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
              <div
                className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center font-bold text-sm sm:text-base flex-shrink-0"
                style={{
                  backgroundColor: colors.primary.medium,
                  color: colors.text.inverse,
                }}
              >
                C
              </div>
              <div className="min-w-0 flex-1">
                <h1
                  className="text-base sm:text-xl font-bold truncate"
                  style={{
                    color: isDark
                      ? colors.dark.text.primary
                      : colors.text.primary,
                  }}
                >
                  <span className="hidden sm:inline">Crackers Admin</span>
                  <span className="sm:hidden">Admin</span>
                </h1>
                <p
                  className="text-xs hidden sm:block"
                  style={{
                    color: isDark ? colors.dark.text.muted : colors.text.muted,
                  }}
                >
                  Only for Administration Purpose
                </p>
              </div>
            </div>
          </div>

          {/* Right section - Admin info and controls */}
          <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-1.5 sm:p-2 rounded-lg transition-colors hover:bg-gray-200 dark:hover:bg-gray-600"
              style={{
                backgroundColor: isDark
                  ? colors.dark.background.accent
                  : colors.neutral.gray[100],
                color: isDark
                  ? colors.dark.text.secondary
                  : colors.text.secondary,
              }}
            >
              {isDark ? (
                <Sun size={18} className="sm:w-5 sm:h-5" />
              ) : (
                <Moon size={18} className="sm:w-5 sm:h-5" />
              )}
            </button>

            {/* Admin info */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div
                className="w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center flex-shrink-0"
                style={{
                  backgroundColor: colors.primary.dark,
                  color: colors.text.inverse,
                }}
              >
                <User size={14} className="sm:w-4 sm:h-4" />
              </div>
              <div className="hidden md:block min-w-0">
                <p
                  className="text-sm font-medium truncate max-w-[120px] lg:max-w-none"
                  style={{
                    color: isDark
                      ? colors.dark.text.primary
                      : colors.text.primary,
                  }}
                >
                  {user?.email}
                </p>
                {user?.branch && (
                  <p
                    className="text-xs truncate"
                    style={{
                      color: isDark
                        ? colors.dark.text.muted
                        : colors.text.muted,
                    }}
                  >
                    Branch: {user.branch}
                  </p>
                )}
              </div>
              <button
                onClick={logout}
                className="text-xs sm:text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 whitespace-nowrap transition-colors"
              >
                <span className="hidden sm:inline">Logout</span>
                <span className="sm:hidden">Exit</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
