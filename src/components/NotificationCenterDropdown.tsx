import React, { useEffect, useRef } from "react";
import {
  Bell,
  AlertTriangle,
  ShieldAlert,
  Megaphone,
  CheckCheck,
  X,
  ExternalLink,
} from "lucide-react";
import { CampusNotification } from "../types";

interface NotificationCenterDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: CampusNotification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onNavigateTab: (tab: string) => void;
}

export const NotificationCenterDropdown: React.FC<NotificationCenterDropdownProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onNavigateTab,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "SOS":
        return <ShieldAlert className="w-4 h-4 text-rose-500" />;
      case "INCIDENT_UPDATE":
        return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      case "SAFETY_ALERT":
        return <Megaphone className="w-4 h-4 text-blue-500" />;
      default:
        return <Bell className="w-4 h-4 text-emerald-500" />;
    }
  };

  return (
    <div
      ref={containerRef}
      className="absolute right-0 top-full mt-2 w-96 max-w-[90vw] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl z-50 overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span className="text-xs font-mono font-bold text-slate-900 dark:text-white uppercase tabular-nums">
            NOTIFICATIONS ({unreadCount} UNREAD)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={onMarkAllAsRead}
              className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
            >
              <CheckCheck className="w-3 h-3" />
              <span>Mark All Read</span>
            </button>
          )}
          <button
            onClick={onClose}
            aria-label="Close notifications"
            className="p-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="max-h-96 overflow-y-auto cs-scroll divide-y divide-slate-200 dark:divide-slate-800/80">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 font-mono">
            No notifications logged.
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => {
                onMarkAsRead(notif.id);
                if (notif.linkTab) {
                  onNavigateTab(notif.linkTab === "incidents" ? "incident_manager" : notif.linkTab);
                  onClose();
                }
              }}
              className={`p-3.5 flex items-start gap-3 transition-colors cursor-pointer group ${
                notif.read
                  ? "bg-slate-50/70 dark:bg-slate-900/60 opacity-80"
                  : "bg-white dark:bg-slate-900 hover:bg-blue-50/60 dark:hover:bg-slate-800/80"
              }`}
            >
              <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0 mt-0.5">
                {getCategoryIcon(notif.category)}
              </div>

              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-1 text-xs">
                  <h4 className="font-bold text-slate-900 dark:text-white font-mono group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    {notif.title}
                  </h4>
                  {!notif.read && (
                    <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 font-sans line-clamp-2">
                  {notif.message}
                </p>

                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 pt-0.5 tabular-nums">
                  <span>{notif.timestamp}</span>
                  {notif.linkTab && (
                    <span className="text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-0.5">
                      <span>View</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
