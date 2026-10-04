import React from "react";
import {
  User,
  Shield,
  Phone,
  Mail,
  Building,
  Bell,
  CheckCircle2,
  X,
  CreditCard,
  UserCheck,
} from "lucide-react";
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
  allUserProfiles,
  onSwitchRole,
  onUpdatePreferences,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden space-y-5">
        {/* Header */}
        <div className="p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-400 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-mono">
                CAMPUS SHIELD USER PROFILE & CREDENTIALS
              </h3>
              <p className="text-xs text-slate-400 font-sans">
                Active Role: <span className="font-mono text-indigo-400 font-bold">{currentUser.role}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Persona / Role Quick Switcher */}
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold text-slate-300 block uppercase">
              SWITCH DEMO USER PERSONA & ROLE:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
              {(["STUDENT", "STAFF", "SECURITY", "ADMIN"] as UserRole[]).map((role) => (
                <button
                  key={role}
                  onClick={() => onSwitchRole(role)}
                  className={`p-2 rounded-xl text-center border transition-all ${
                    currentUser.role === role
                      ? "bg-indigo-600 text-white border-indigo-400 shadow-md font-bold"
                      : "bg-slate-950 text-slate-400 border-slate-800 hover:text-white"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Profile Card */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center gap-3">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-700"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300">
                  <UserCheck className="w-6 h-6" />
                </div>
              )}
              <div>
                <h4 className="text-sm font-bold text-white font-mono">{currentUser.name}</h4>
                <p className="text-xs text-slate-400 font-mono">
                  ID: {currentUser.rollOrEmployeeId} • {currentUser.department}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-slate-900">
              <div className="flex items-center gap-2 text-slate-300">
                <Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="truncate">{currentUser.email}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Phone className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>{currentUser.phone}</span>
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <span className="text-xs font-mono font-bold text-slate-300 block">
              DESIGNATED EMERGENCY CONTACT:
            </span>
            <div className="flex items-center justify-between text-xs font-mono">
              <div>
                <span className="text-white font-bold block">{currentUser.emergencyContact.name}</span>
                <span className="text-[11px] text-slate-400">
                  Relationship: {currentUser.emergencyContact.relation}
                </span>
              </div>
              <span className="text-rose-400 font-bold">{currentUser.emergencyContact.phone}</span>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <span className="text-xs font-mono font-bold text-slate-300 block">
              EMERGENCY NOTIFICATION PREFERENCES:
            </span>
            <div className="space-y-2 text-xs font-mono">
              <label className="flex items-center justify-between text-slate-300 cursor-pointer">
                <span>In-App Urgent Alarm Audio (Sirens & Chirps)</span>
                <input
                  type="checkbox"
                  checked={currentUser.notificationPreferences.push}
                  onChange={(e) =>
                    onUpdatePreferences({
                      ...currentUser.notificationPreferences,
                      push: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-indigo-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between text-slate-300 cursor-pointer">
                <span>High-Priority Push / Screen Banner Alerts</span>
                <input
                  type="checkbox"
                  checked={currentUser.notificationPreferences.sms}
                  onChange={(e) =>
                    onUpdatePreferences({
                      ...currentUser.notificationPreferences,
                      sms: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-indigo-600 rounded"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold text-xs"
          >
            Close Settings
          </button>
        </div>
      </div>
    </div>
  );
};
