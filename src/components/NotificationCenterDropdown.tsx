import React from "react";
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Megaphone,
  Radio,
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
  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "SOS":
        return <ShieldAlert className="w-4 h-4 text-rose-500" />;
      case "INCIDENT_UPDATE":
        return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case "SAFETY_ALERT":
        return <Megaphone className="w-4 h-4 text-sky-400" />;
      default:
        return <Bell className="w-4 h-4 text-indigo-400" />;
    }
  };

  return (
    <div className="absolute right-0 top-full mt-2 w-96 max-w-[90vw] rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl z-50 overflow-hidden animate-in slide-in-from-top-2">
      {/* Header */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-mono font-bold text-white uppercase">
            NOTIFICATIONS ({unreadCount} UNREAD)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={onMarkAllAsRead}
              className="text-[10px] font-mono text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1"
            >
              <CheckCheck className="w-3 h-3" />
              <span>Mark All Read</span>
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="max-h-96 overflow-y-auto divide-y divide-slate-800/80">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 font-mono">
            No notifications logged.
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => {
                onMarkAsRead(notif.id);
                if (notif.linkTab) {
                  onNavigateTab(notif.linkTab);
                  onClose();
                }
              }}
              className={`p-3.5 flex items-start gap-3 transition-colors cursor-pointer group ${
                notif.read ? "bg-slate-900/60 opacity-80" : "bg-slate-900 hover:bg-slate-800/80"
              }`}
            >
              <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 shrink-0 mt-0.5">
                {getCategoryIcon(notif.category)}
              </div>

              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-1 text-xs">
                  <h4 className="font-bold text-white font-mono group-hover:text-indigo-300">
                    {notif.title}
                  </h4>
                  {!notif.read && (
                    <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                  )}
                </div>

                <p className="text-xs text-slate-300 font-sans line-clamp-2">
                  {notif.message}
                </p>

                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-0.5">
                  <span>{notif.timestamp}</span>
                  {notif.linkTab && (
                    <span className="text-indigo-400 font-semibold flex items-center gap-0.5">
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
