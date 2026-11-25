import React from "react";
import { User, Phone, Mail, X, UserCheck } from "lucide-react";
import { UserProfile, UserRole } from "../types";

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  allUserProfiles: Record<UserRole, UserProfile>;
  onSwitchRole: (role: UserRole) => void;
  onUpdatePreferences: (prefs: UserProfile["notificationPreferences"]) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSwitchRole,
  onUpdatePreferences,
}) => {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-mono">
                CAMPUS SHIELD USER PROFILE
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">
                Active Role:{" "}
                <span className="font-mono text-blue-700 dark:text-blue-400 font-bold">
                  {currentUser.role}
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close settings"
            className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto cs-scroll">
          {/* Persona / Role Quick Switcher */}
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 block uppercase">
              SWITCH USER PERSONA & ROLE:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
              {(["STUDENT", "STAFF", "SECURITY", "ADMIN"] as UserRole[]).map((role) => (
                <button
                  key={role}
                  onClick={() => onSwitchRole(role)}
                  className={`p-2 rounded-xl text-center border transition-colors cursor-pointer ${
                    currentUser.role === role
                      ? "bg-blue-600 text-white border-blue-600 shadow-sm font-bold"
                      : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-blue-400"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Profile Card */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-3">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-300 dark:border-slate-700"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-slate-800 flex items-center justify-center text-blue-700 dark:text-slate-300">
                  <UserCheck className="w-6 h-6" />
                </div>
              )}
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white font-mono">
                  {currentUser.name}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  ID: {currentUser.rollOrEmployeeId} • {currentUser.department}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-slate-200 dark:border-slate-900">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span className="truncate">{currentUser.email}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="tabular-nums">{currentUser.phone}</span>
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 block">
              DESIGNATED EMERGENCY CONTACT:
            </span>
            <div className="flex items-center justify-between text-xs font-mono">
              <div>
                <span className="text-slate-900 dark:text-white font-bold block">
                  {currentUser.emergencyContact.name}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Relationship: {currentUser.emergencyContact.relation}
                </span>
              </div>
              <span className="text-rose-600 dark:text-rose-400 font-bold tabular-nums">
                {currentUser.emergencyContact.phone}
              </span>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
            <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 block">
              EMERGENCY NOTIFICATION PREFERENCES:
            </span>
            <div className="space-y-2 text-xs font-mono">
              <label className="flex items-center justify-between text-slate-700 dark:text-slate-300 cursor-pointer">
                <span>In-App Alarm Audio (Sirens & Chirps)</span>
                <input
                  type="checkbox"
                  checked={currentUser.notificationPreferences.push}
                  onChange={(e) =>
                    onUpdatePreferences({
                      ...currentUser.notificationPreferences,
                      push: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between text-slate-700 dark:text-slate-300 cursor-pointer">
                <span>High-Priority Screen Banner Alerts</span>
                <input
                  type="checkbox"
                  checked={currentUser.notificationPreferences.sms}
                  onChange={(e) =>
                    onUpdatePreferences({
                      ...currentUser.notificationPreferences,
                      sms: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-mono font-bold text-xs cursor-pointer"
          >
            Close Settings
          </button>
        </div>
      </div>
    </div>
  );
};
