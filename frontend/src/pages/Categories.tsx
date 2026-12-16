import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Tags } from "lucide-react";
import api from "../services/api";

type Category = {
  id: number;
  name: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
};
type Product = {
  id: number;
  category_id: number;
};

function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  async function fetchCategories() {
    try {
      setLoading(true);
      setError("");

      const [categoriesResponse, productsResponse] = await Promise.all([
        api.get<Category[]>("/categories/"),
        api.get<Product[]>("/products/"),
      ]);

      setCategories(categoriesResponse.data);
      setProducts(productsResponse.data);
    } catch {
      setError("حدث خطأ أثناء تحميل التصنيفات والمنتجات");
    } finally {
      setLoading(false);
    }
  }
  async function handleAddCategory(event: React.FormEvent) {
    event.preventDefault();

    try {
      setSaving(true);
      setFormError("");

      await api.post("/categories/", {
        name: newName,
        description: newDescription || null,
      });

      setNewName("");
      setNewDescription("");
      setShowForm(false);

      await fetchCategories();
    } catch (error: any) {
      setFormError(
        error.response?.data?.detail || "حدث خطأ أثناء إضافة التصنيف",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateCategory(event: React.FormEvent) {
    event.preventDefault();

    if (!editingCategory) return;

    try {
      setSaving(true);
      setFormError("");

      await api.put(`/categories/${editingCategory.id}`, {
        name: editName,
        description: editDescription || null,
      });

      setEditingCategory(null);
      setEditName("");
      setEditDescription("");

      await fetchCategories();
    } catch (error: any) {
      setFormError(
        error.response?.data?.detail || "حدث خطأ أثناء تعديل التصنيف",
      );
    } finally {
      setSaving(false);
    }
  }
  const handleDeleteCategory = async (id: number) => {
    const confirmed = window.confirm("هل أنت متأكد من حذف هذا التصنيف؟");

    if (!confirmed) return;

    try {
      await api.delete(`/categories/${id}`);
      await fetchCategories();
      alert("تم حذف التصنيف بنجاح");
    } catch (error: any) {
      alert(error.response?.data?.detail || "حدث خطأ أثناء حذف التصنيف");
    }
  };
  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">التصنيفات</h2>
          <p className="mt-2 text-sm text-gray-500">
            إدارة تصنيفات منتجات المطعم
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(true);
            setFormError("");
          }}
          className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
        >
          <Plus size={19} />
          إضافة تصنيف
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-bold text-gray-800">
            إضافة تصنيف جديد
          </h3>

          <form onSubmit={handleAddCategory} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                اسم التصنيف
              </label>

              <input
                type="text"
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                placeholder="مثال: الوجبات الرئيسية"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                الوصف
              </label>

              <textarea
                value={newDescription}
                onChange={(event) => setNewDescription(event.target.value)}
                placeholder="وصف اختياري للتصنيف"
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
              />
            </div>

            {formError && <p className="text-sm text-red-600">{formError}</p>}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
              >
                {saving ? "جاري الحفظ..." : "حفظ التصنيف"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setFormError("");
                }}
                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}
      {editingCategory && (
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-bold text-gray-800">
            تعديل التصنيف: {editingCategory.name}
          </h3>

          <form onSubmit={handleUpdateCategory} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                اسم التصنيف
              </label>

              <input
                type="text"
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                الوصف
              </label>

              <textarea
                value={editDescription}
                onChange={(event) => setEditDescription(event.target.value)}
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            {formError && <p className="text-sm text-red-600">{formError}</p>}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingCategory(null);
                  setEditName("");
                  setEditDescription("");
                  setFormError("");
                }}
                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex h-12 max-w-md items-center gap-3 rounded-xl border border-gray-200 px-4">
          <Search size={19} className="text-gray-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث عن تصنيف..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        {loading ? (
          <p className="py-12 text-center text-gray-500">
            جاري تحميل التصنيفات...
          </p>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-red-500">{error}</p>
            <button
              onClick={fetchCategories}
              className="mt-4 rounded-lg bg-orange-500 px-4 py-2 text-white"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="py-12 text-center">
            <Tags size={38} className="mx-auto text-gray-300" />
            <p className="mt-3 text-gray-500">لا توجد تصنيفات لعرضها</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-medium">رقم</th>
                  <th className="px-5 py-4 font-medium">اسم التصنيف</th>
                  <th className="px-5 py-4 font-medium">الوصف</th>
                  <th className="px-5 py-4 font-medium">عدد المنتجات</th>{" "}
                  <th className="px-5 py-4 font-medium">الحالة</th>
                  <th className="px-5 py-4 font-medium">الإجراءات</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr
                    key={category.id}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 text-gray-500">{category.id}</td>

                    <td className="px-5 py-4 font-semibold text-gray-800">
                      {category.name}
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {category.description || "—"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {
                        products.filter(
                          (product) => product.category_id === category.id,
                        ).length
                      }
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          category.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {category.is_active ? "نشط" : "غير نشط"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingCategory(category);
                            setEditName(category.name);
                            setEditDescription(category.description || "");
                            setFormError("");
                          }}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          title="تعديل"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDeleteCategory(category.id)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          title="حذف"
                        >
                          <Trash2 size={17} />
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
    </div>
  );
}

export default Categories;
