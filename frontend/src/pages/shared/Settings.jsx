import React, { useState } from "react";
import { Shield, Key, CheckCircle2, AlertCircle } from "lucide-react";
import api from "../../services/api";

export default function Settings() {
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    if (passwords.newPassword !== passwords.confirmPassword) {
      return setStatus({
        type: "error",
        message: "New passwords do not match.",
      });
    }

    setIsSubmitting(true);

    try {
      const response = await api.put("/auth/change-password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });

      setStatus({
        type: "success",
        message: response.data.message || "Password updated successfully!",
      });
      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setStatus({
        type: "error",
        message: error.response?.data?.message || "Failed to update password.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Account settings</h1>
          <p className="mt-1 text-sm text-ink/55">Manage your profile and security preferences.</p>
        </div>

        {status.message && (
          <div
            className={`flex items-center gap-3 rounded-lg p-4 border ${
              status.type === "success"
                ? "bg-success-light border-success/15 text-success"
                : "bg-danger-light border-danger/15 text-danger"
            }`}
          >
            {status.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <p className="text-sm font-medium">{status.message}</p>
          </div>
        )}

        {/* Security Card */}
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-border flex items-center gap-3">
            <div className="p-2 bg-brand-light text-brand rounded-lg">
              <Shield size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Security</h2>
              <p className="text-xs text-ink/50 mt-0.5">Update your password to keep your account secure.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="max-w-md">
              <label className="block text-sm font-semibold text-ink/70 mb-1.5">Current password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ink/30">
                  <Key size={15} />
                </div>
                <input
                  type="password"
                  required
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                  className="block w-full rounded-lg border border-border pl-10 pr-3 py-2.5 text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <hr className="border-border max-w-md" />

            <div className="max-w-md">
              <label className="block text-sm font-semibold text-ink/70 mb-1.5">New password</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                className="block w-full rounded-lg border border-border px-3.5 py-2.5 text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                placeholder="At least 6 characters"
              />
            </div>

            <div className="max-w-md">
              <label className="block text-sm font-semibold text-ink/70 mb-1.5">Confirm new password</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                className="block w-full rounded-lg border border-border px-3.5 py-2.5 text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                placeholder="••••••••"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50 transition-all"
              >
                {isSubmitting ? "Updating…" : "Update password"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
