import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  Store,
  Users,
  CheckCircle2,
  XCircle,
  Plus,
  X,
} from "lucide-react";
import api from "../../services/api";

export default function AdminDashboard() {
  const [shops, setShops] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  // Updated State for Shop & Owner Creation Modal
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
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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
      await loadData(); // Refresh the tables to show the new shop and user
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create shop and user");
    } finally {
      setIsSubmitting(false);
    }
  };

  const ToggleSwitch = ({ isActive, onToggle }) => (
    <button
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
        isActive ? "bg-blue-600" : "bg-gray-200"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          isActive ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-8 font-sans text-gray-900">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header Section */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Platform Administration
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage all shops, owners, and system access.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 border border-red-100 text-red-700">
            <AlertCircle size={20} />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Shops Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <Store size={20} />
                </div>
                <h2 className="text-base font-semibold text-gray-900">
                  Registered Shops
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              >
                <Plus size={16} /> New Shop
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">Owner</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Access</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {shops.map((shop) => (
                    <tr
                      key={shop.id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {shop.name}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {shop.owner?.name || "—"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                            shop.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {shop.isActive ? (
                            <CheckCircle2 size={14} />
                          ) : (
                            <XCircle size={14} />
                          )}
                          {shop.isActive ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <ToggleSwitch
                          isActive={shop.isActive}
                          onToggle={() => toggleShopStatus(shop.id)}
                        />
                      </td>
                    </tr>
                  ))}
                  {shops.length === 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-6 py-8 text-center text-gray-400"
                      >
                        No shops found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3">
              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                <Users size={20} />
              </div>
              <h2 className="text-base font-semibold text-gray-900">
                System Users
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3">User</th>
                    <th className="px-6 py-3">Role</th>
                    <th className="px-6 py-3 text-right">Access</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">
                          {user.name}
                        </div>
                        <div className="text-gray-500 text-xs mt-0.5">
                          {user.email}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-100 text-gray-700 text-xs font-medium">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <ToggleSwitch
                          isActive={user.isActive}
                          onToggle={() => toggleUserStatus(user.id)}
                        />
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td
                        colSpan="3"
                        className="px-6 py-8 text-center text-gray-400"
                      >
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

      {/* Create Shop & Owner Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                Create Shop & Owner
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateShop} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Shop Name
                </label>
                <input
                  type="text"
                  required
                  value={newShop.shopName}
                  onChange={(e) =>
                    setNewShop({ ...newShop, shopName: e.target.value })
                  }
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm transition-all"
                  placeholder="e.g. Downtown Electronics"
                />
              </div>

              <hr className=" border-gray-100" />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Owner Full Name
                </label>
                <input
                  type="text"
                  required
                  value={newShop.ownerName}
                  onChange={(e) =>
                    setNewShop({ ...newShop, ownerName: e.target.value })
                  }
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm transition-all"
                  placeholder="e.g. Jane Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Owner Email (Login ID)
                </label>
                <input
                  type="email"
                  required
                  value={newShop.ownerEmail}
                  onChange={(e) =>
                    setNewShop({ ...newShop, ownerEmail: e.target.value })
                  }
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm transition-all"
                  placeholder="jane@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Temporary Password
                </label>
                <input
                  type="text"
                  required
                  value={newShop.ownerPassword}
                  onChange={(e) =>
                    setNewShop({ ...newShop, ownerPassword: e.target.value })
                  }
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm transition-all"
                />
                <p className="mt-1 text-xs text-gray-500">
                  The shop owner can change this after logging in.
                </p>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? "Creating..." : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
