import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Store,
  Users,
  CheckCircle2,
  XCircle,
  Plus,
  X,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";

export default function AdminDashboard() {
  const { logout, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [shops, setShops] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newShop, setNewShop] = useState({
    shopName: "",
    ownerName: "",
    ownerEmail: "",
    ownerPassword: "ChangeMe123!",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const [shopsResponse, usersResponse] = await Promise.all([
        api.get("/admin/shops"),
        api.get("/admin/users"),
      ]);
      setShops(shopsResponse.data);
      setUsers(usersResponse.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const toggleShopStatus = async (shopId) => {
    try {
      await api.patch(`/admin/shops/${shopId}/toggle-status`);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update shop status");
    }
  };

  const toggleUserStatus = async (userId) => {
    try {
      await api.patch(`/admin/users/${userId}/toggle-status`);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update user status");
    }
  };

  const handleCreateShop = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      await api.post("/admin/shops", newShop);
      setIsModalOpen(false);
      setNewShop({
        shopName: "",
        ownerName: "",
        ownerEmail: "",
        ownerPassword: "ChangeMe123!",
      });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create shop and user");
    } finally {
      setIsSubmitting(false);
    }
  };

  const ToggleSwitch = ({ isActive, onToggle }) => (
    <button
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-4 focus:ring-brand-light ${
        isActive ? "bg-brand" : "bg-black/15"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          isActive ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );

  const activeShopCount = shops.filter((s) => s.isActive).length;

  return (
    <div className="min-h-screen bg-canvas">
      {/* Top bar */}
      <div className="bg-white border-b border-border">
        <div className="mx-auto max-w-6xl px-6 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-brand font-bold text-lg tracking-tight">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
              <Store size={17} />
            </div>
            shopCore
            <span className="ml-2 inline-flex items-center gap-1 text-xs font-bold text-accent-hover bg-accent-light px-2 py-0.5 rounded-full">
              <ShieldCheck size={12} /> Admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-ink/50 hidden sm:inline">{user?.email}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm font-semibold text-danger hover:bg-danger-light px-3 py-2 rounded-lg transition-colors"
            >
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 md:p-8">
        <div className="mx-auto max-w-6xl space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">Platform administration</h1>
            <p className="mt-1 text-sm text-ink/55">
              {shops.length} shop{shops.length !== 1 ? 's' : ''} · {activeShopCount} active · {users.length} user{users.length !== 1 ? 's' : ''}
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-3 rounded-lg bg-danger-light p-4 border border-danger/15 text-danger">
              <AlertCircle size={18} />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Shops Table */}
            <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden flex flex-col">
              <div className="px-6 py-5 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-brand-light text-brand rounded-lg">
                    <Store size={18} />
                  </div>
                  <h2 className="text-sm font-bold text-ink">Registered shops</h2>
                </div>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center gap-1.5 bg-brand hover:bg-brand-hover text-white px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors"
                >
                  <Plus size={16} /> New shop
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-canvas text-ink/50 font-semibold border-b border-border">
                    <tr>
                      <th className="px-6 py-3">Name</th>
                      <th className="px-6 py-3">Owner</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Access</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {loading && [...Array(3)].map((_, i) => (
                      <tr key={i}>
                        <td className="px-6 py-4"><div className="h-4 w-24 bg-black/5 rounded animate-pulse" /></td>
                        <td className="px-6 py-4"><div className="h-4 w-20 bg-black/5 rounded animate-pulse" /></td>
                        <td className="px-6 py-4"><div className="h-6 w-16 bg-black/5 rounded-full animate-pulse" /></td>
                        <td className="px-6 py-4" />
                      </tr>
                    ))}
                    {!loading && shops.map((shop) => (
                      <tr key={shop.id} className="hover:bg-canvas/60 transition-colors">
                        <td className="px-6 py-4 font-semibold text-ink">{shop.name}</td>
                        <td className="px-6 py-4 text-ink/60">{shop.owner?.name || "—"}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                              shop.isActive ? "bg-success-light text-success" : "bg-danger-light text-danger"
                            }`}
                          >
                            {shop.isActive ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                            {shop.isActive ? "Active" : "Suspended"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <ToggleSwitch isActive={shop.isActive} onToggle={() => toggleShopStatus(shop.id)} />
                        </td>
                      </tr>
                    ))}
                    {!loading && shops.length === 0 && (
                      <tr>
                        <td colSpan="4" className="px-6 py-12 text-center text-ink/40 text-sm">
                          No shops yet. Create the first one.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden flex flex-col">
              <div className="px-6 py-5 border-b border-border flex items-center gap-3">
                <div className="p-2 bg-accent-light text-accent-hover rounded-lg">
                  <Users size={18} />
                </div>
                <h2 className="text-sm font-bold text-ink">System users</h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-canvas text-ink/50 font-semibold border-b border-border">
                    <tr>
                      <th className="px-6 py-3">User</th>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3 text-right">Access</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {loading && [...Array(3)].map((_, i) => (
                      <tr key={i}>
                        <td className="px-6 py-4"><div className="h-4 w-32 bg-black/5 rounded animate-pulse" /></td>
                        <td className="px-6 py-4"><div className="h-5 w-16 bg-black/5 rounded animate-pulse" /></td>
                        <td className="px-6 py-4" />
                      </tr>
                    ))}
                    {!loading && users.map((u) => (
                      <tr key={u.id} className="hover:bg-canvas/60 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-ink">{u.name}</div>
                          <div className="text-ink/50 text-xs mt-0.5">{u.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-md bg-black/[0.04] text-ink/70 text-xs font-semibold">
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <ToggleSwitch isActive={u.isActive} onToggle={() => toggleUserStatus(u.id)} />
                        </td>
                      </tr>
                    ))}
                    {!loading && users.length === 0 && (
                      <tr>
                        <td colSpan="3" className="px-6 py-12 text-center text-ink/40 text-sm">
                          No users found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Shop & Owner Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <h3 className="text-base font-bold text-ink">Create shop & owner</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-ink/40 hover:text-ink transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateShop} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-ink/70 mb-1.5">Shop name</label>
                <input
                  type="text"
                  required
                  value={newShop.shopName}
                  onChange={(e) => setNewShop({ ...newShop, shopName: e.target.value })}
                  className="block w-full rounded-lg border border-border px-3.5 py-2.5 text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                  placeholder="e.g. Downtown Electronics"
                />
              </div>

              <hr className="border-border" />

              <div>
                <label className="block text-sm font-semibold text-ink/70 mb-1.5">Owner full name</label>
                <input
                  type="text"
                  required
                  value={newShop.ownerName}
                  onChange={(e) => setNewShop({ ...newShop, ownerName: e.target.value })}
                  className="block w-full rounded-lg border border-border px-3.5 py-2.5 text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                  placeholder="e.g. Jane Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink/70 mb-1.5">Owner email (login ID)</label>
                <input
                  type="email"
                  required
                  value={newShop.ownerEmail}
                  onChange={(e) => setNewShop({ ...newShop, ownerEmail: e.target.value })}
                  className="block w-full rounded-lg border border-border px-3.5 py-2.5 text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                  placeholder="jane@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink/70 mb-1.5">Temporary password</label>
                <input
                  type="text"
                  required
                  value={newShop.ownerPassword}
                  onChange={(e) => setNewShop({ ...newShop, ownerPassword: e.target.value })}
                  className="block w-full rounded-lg border border-border px-3.5 py-2.5 text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                />
                <p className="mt-1.5 text-xs text-ink/45">The shop owner can change this after logging in.</p>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 rounded-lg bg-black/5 px-4 py-2.5 text-sm font-semibold text-ink/70 hover:bg-black/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? "Creating…" : "Create account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
