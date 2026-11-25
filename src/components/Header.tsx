import React, { useState } from "react";
import {
  ShieldAlert,
  Volume2,
  VolumeX,
  Clock,
  Bell,
  User,
  Menu,
  Sun,
  Moon,
} from "lucide-react";
import { soundService } from "../services/audioAlarm";
import { UserProfile } from "../types";
import { NotificationCenterDropdown } from "./NotificationCenterDropdown";
import { NAV_ITEMS, NavigationTab } from "./Sidebar";

export type { NavigationTab };

interface HeaderProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  onToggleSidebar: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  activeSOSCount: number;
  unreadNotificationsCount: number;
  notifications: any[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  currentUser: UserProfile;
  onOpenProfileModal: () => void;
  onOpenSOSModal: () => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  hasActiveLockdown: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onToggleSidebar,
  theme,
  onToggleTheme,
  activeSOSCount,
  unreadNotificationsCount,
  notifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  currentUser,
  onOpenProfileModal,
  onOpenSOSModal,
  isMuted,
  setIsMuted,
  hasActiveLockdown,
}) => {
  const [timeString, setTimeString] = React.useState<string>("");
  const [isNotifDropdownOpen, setIsNotifDropdownOpen] = useState(false);

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(
        now.toLocaleTimeString([], {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleSound = () => {
    const newMuted = !isMuted;
    soundService.isMuted = newMuted;
    setIsMuted(newMuted);
    if (!newMuted) {
      soundService.playRadioChirp();
    }
  };

  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md">
      {/* Top emergency lockdown bar if active */}
      {hasActiveLockdown && (
        <div className="bg-rose-600 text-white text-xs font-mono font-bold py-1.5 px-4 text-center tracking-wider flex items-center justify-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>CAMPUS SECURITY LOCKDOWN ACTIVE: ALL PEDESTRIAN GATES ARMED & ACCESS CONTROL RESTRICTED</span>
        </div>
      )}

      <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: Mobile Menu Button + Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            id="btn-mobile-sidebar"
            onClick={onToggleSidebar}
            aria-label="Open navigation menu"
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700 lg:hidden cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <span className="hidden sm:inline">{currentNav.group}</span>
              <span className="hidden sm:inline">/</span>
              <span className="text-blue-700 dark:text-blue-400 font-bold truncate">
                {currentNav.label}
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate font-display">
              {currentNav.label}
            </h1>
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Local Time Readout */}
          <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-700 dark:text-slate-300 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>{timeString}</span>
          </div>

          {/* Light / Dark Theme Toggle */}
          <button
            id="btn-theme-toggle"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-500 text-xs font-semibold transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <>
                <Sun className="w-4 h-4 text-emerald-400" />
                <span className="hidden md:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-blue-600" />
                <span className="hidden md:inline">Dark</span>
              </>
            )}
          </button>

          {/* Audio Siren Toggle */}
          <button
            id="btn-toggle-sound"
            onClick={toggleSound}
            title={isMuted ? "Unmute security sirens" : "Mute security sirens"}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
              isMuted
                ? "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700"
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden md:inline">Audio On</span>
              </>
            )}
          </button>

          {/* Notification Bell Dropdown */}
          <div className="relative">
            <button
              id="header-btn-notifications"
              onClick={() => setIsNotifDropdownOpen((prev) => !prev)}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 relative transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-mono font-bold tabular-nums flex items-center justify-center border border-white dark:border-slate-900">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            <NotificationCenterDropdown
              isOpen={isNotifDropdownOpen}
              onClose={() => setIsNotifDropdownOpen(false)}
              notifications={notifications}
              onMarkAsRead={onMarkNotificationRead}
              onMarkAllAsRead={onMarkAllNotificationsRead}
              onNavigateTab={(tab) => {
                setActiveTab(tab as NavigationTab);
                setIsNotifDropdownOpen(false);
              }}
            />
          </div>

          {/* User Persona Switcher */}
          <button
            id="header-btn-profile"
            onClick={onOpenProfileModal}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 border border-blue-200 dark:border-slate-700 text-xs font-mono transition-colors text-slate-800 dark:text-slate-100 cursor-pointer"
            title="Switch user role & settings"
          >
            <User className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span className="font-bold hidden sm:inline">{currentUser.name.split(" ")[0]}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-600 text-white font-bold">
              {currentUser.role}
            </span>
          </button>

          {/* Emergency SOS Quick-Launcher Button */}
          <button
            id="header-btn-sos"
            onClick={onOpenSOSModal}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-bold rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-sm transition-colors cursor-pointer"
            title="Immediate Emergency SOS"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">SOS</span>
            {activeSOSCount > 0 && (
              <span className="px-1.5 py-0.2 rounded bg-rose-800 text-[10px] font-bold tabular-nums">
                {activeSOSCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
