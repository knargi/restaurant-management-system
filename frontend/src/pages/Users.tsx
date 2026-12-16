import { useEffect, useState } from "react";
import { Plus, Trash2, Users as UsersIcon, X, KeyRound } from "lucide-react";
import api from "../services/api";

type User = {
  id: number;
  full_name: string;
  username: string;
  role: string;
  is_active: boolean;
};

function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    username: "",
    password: "",
    role: "cashier",
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get("/users/");
      setUsers(response.data);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      alert("فشل تحميل المستخدمين");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);

      await api.post("/users/", formData);

      alert("تم إضافة المستخدم بنجاح");

      setFormData({
        full_name: "",
        username: "",
        password: "",
        role: "cashier",
      });

      setShowModal(false);
      fetchUsers();
    } catch (error: any) {
      const message = error.response?.data?.detail || "فشل إضافة المستخدم";

      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (user: User) => {
    const confirmed = window.confirm(
      `هل أنت متأكد من حذف المستخدم ${user.full_name}؟`,
    );

    if (!confirmed) return;

    try {
      await api.delete(`/users/${user.id}`);

      alert("تم حذف المستخدم بنجاح");
      fetchUsers();
    } catch (error: any) {
      const message = error.response?.data?.detail || "فشل حذف المستخدم";

      alert(message);
    }
  };
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedUser) return;

    try {
      setSavingPassword(true);

      await api.post(`/users/${selectedUser.id}/reset-password`, {
        new_password: newPassword,
      });

      alert("تم تغيير كلمة المرور بنجاح");

      setShowPasswordModal(false);
      setSelectedUser(null);
      setNewPassword("");
    } catch (error: any) {
      const message = error.response?.data?.detail || "فشل تغيير كلمة المرور";

      alert(message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">إدارة المستخدمين</h2>
          <p className="mt-1 text-sm text-gray-500">
            عرض وإضافة وحذف حسابات المستخدمين
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          إضافة مستخدم
        </button>
      </div>

      {/* Users Count */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <UsersIcon size={25} />
          </div>

          <div>
            <p className="text-sm text-gray-500">إجمالي المستخدمين</p>
            <h3 className="mt-1 text-2xl font-bold text-gray-800">
              {users.length}
            </h3>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h3 className="font-bold text-gray-800">جميع المستخدمين</h3>
        </div>

        {loading ? (
          <div className="p-10 text-center text-gray-500">
            جاري تحميل المستخدمين...
          </div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            لا يوجد مستخدمون حاليًا
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-gray-50 text-sm text-gray-500">
                <tr>
                  <th className="px-6 py-4">المستخدم</th>
                  <th className="px-6 py-4">اسم المستخدم</th>
                  <th className="px-6 py-4">الصلاحية</th>
                  <th className="px-6 py-4">الحالة</th>
                  <th className="px-6 py-4">الإجراءات</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold text-gray-800">
                      {user.full_name}
                    </td>

                    <td className="px-6 py-4 text-gray-600">{user.username}</td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                          user.role.toLowerCase() === "admin"
                            ? "bg-purple-50 text-purple-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {user.role.toLowerCase() === "admin" ? "مدير" : "كاشير"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                          user.is_active
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {user.is_active ? "نشط" : "غير نشط"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setNewPassword("");
                            setShowPasswordModal(true);
                          }}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          title="تغيير كلمة المرور"
                        >
                          <KeyRound size={18} />
                        </button>

                        <button
                          onClick={() => handleDeleteUser(user)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          title="حذف المستخدم"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <h3 className="font-bold text-gray-800">إضافة مستخدم جديد</h3>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddUser} className="space-y-4 p-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  الاسم الكامل
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={150}
                  value={formData.full_name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      full_name: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="أدخل الاسم الكامل"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  اسم المستخدم
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={100}
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      username: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="أدخل اسم المستخدم"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  كلمة المرور
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      password: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="8 أحرف على الأقل"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  الصلاحية
                </label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      role: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="cashier">كاشير</option>
                  <option value="admin">مدير</option>
                </select>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "جاري الإضافة..." : "إضافة المستخدم"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-600 hover:bg-gray-50"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Reset Password Modal */}
      {showPasswordModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <h3 className="font-bold text-gray-800">تغيير كلمة المرور</h3>

              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setSelectedUser(null);
                  setNewPassword("");
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-4 p-5">
              <p className="text-sm text-gray-600">
                تغيير كلمة المرور للمستخدم:{" "}
                <span className="font-bold text-gray-800">
                  {selectedUser.full_name}
                </span>
              </p>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  كلمة المرور الجديدة
                </label>

                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="8 أحرف على الأقل"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="flex-1 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {savingPassword ? "جاري التغيير..." : "تغيير كلمة المرور"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordModal(false);
                    setSelectedUser(null);
                    setNewPassword("");
                  }}
                  className="rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-600 hover:bg-gray-50"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
