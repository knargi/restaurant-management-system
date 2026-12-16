import { useEffect, useState } from "react";
import { Search, Package, Plus, Pencil, Trash2 } from "lucide-react";
import api from "../services/api";

type Product = {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  base_price: string;
  image_url: string | null;
  is_active: boolean;
};
type Category = {
  id: number;
  name: string;
};

function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | "all">(
    "all",
  );
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newCategoryId, setNewCategoryId] = useState("");
  const [newIsActive, setNewIsActive] = useState(true);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);

  async function fetchProducts() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get<Product[]>("/products/");
      setProducts(response.data);
      const categoriesResponse = await api.get<Category[]>("/categories/");
      setCategories(categoriesResponse.data);
    } catch (error: any) {
      setError(error.response?.data?.detail || "حدث خطأ أثناء تحميل المنتجات");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddProduct(event: React.FormEvent) {
    event.preventDefault();

    try {
      setSaving(true);
      setFormError("");

      await api.post("/products/", {
        category_id: Number(newCategoryId),
        name: newName,
        description: newDescription || null,
        base_price: Number(newPrice),
        image_url: null,
      });

      setNewName("");
      setNewDescription("");
      setNewPrice("");
      setNewCategoryId("");
      setNewIsActive(true);
      setShowForm(false);

      await fetchProducts();
    } catch (error: any) {
      setFormError(
        error.response?.data?.detail || "حدث خطأ أثناء إضافة المنتج",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateProduct(event: React.FormEvent) {
    event.preventDefault();

    if (!editingProduct) return;

    try {
      setSaving(true);
      setFormError("");

      await api.put(`/products/${editingProduct.id}`, {
        category_id: Number(editCategoryId),
        name: editName,
        description: editDescription || null,
        base_price: Number(editPrice),
        image_url: editingProduct.image_url,
      });

      setEditingProduct(null);
      setEditName("");
      setEditDescription("");
      setEditPrice("");
      setEditCategoryId("");

      await fetchProducts();
    } catch (error: any) {
      setFormError(
        error.response?.data?.detail || "حدث خطأ أثناء تعديل المنتج",
      );
    } finally {
      setSaving(false);
    }
  }
  async function handleDeleteProduct(product: Product) {
    const confirmed = window.confirm(
      `هل أنت متأكد من حذف المنتج "${product.name}"؟`,
    );

    if (!confirmed) return;

    try {
      setError("");

      await api.delete(`/products/${product.id}`);

      await fetchProducts();
    } catch (error: any) {
      setError(error.response?.data?.detail || "حدث خطأ أثناء حذف المنتج");
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" || product.category_id === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">المنتجات</h2>
          <p className="mt-2 text-sm text-gray-500">
            إدارة منتجات وأسعار المطعم
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
        >
          <Plus size={19} />
          إضافة منتج
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-bold text-gray-800">
            إضافة منتج جديد
          </h3>

          <form onSubmit={handleAddProduct} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                اسم المنتج
              </label>
              <input
                type="text"
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                placeholder="مثال: فراخ مشوية"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                التصنيف
              </label>
              <select
                value={newCategoryId}
                onChange={(event) => setNewCategoryId(event.target.value)}
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
              >
                <option value="">اختر التصنيف</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                السعر الأساسي
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={newPrice}
                onChange={(event) => setNewPrice(event.target.value)}
                placeholder="مثال: 120"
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
                placeholder="وصف اختياري للمنتج"
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={newIsActive}
                  onChange={(event) => setNewIsActive(event.target.checked)}
                />
                المنتج نشط
              </label>
            </div>

            {formError && <p className="text-sm text-red-600">{formError}</p>}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
              >
                {saving ? "جاري الحفظ..." : "حفظ المنتج"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}
      {editingProduct && (
        <div className="mb-6 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-bold text-gray-800">
            تعديل المنتج: {editingProduct.name}
          </h3>

          <form onSubmit={handleUpdateProduct} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">
                اسم المنتج
              </label>
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-lg border p-3"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">التصنيف</label>
              <select
                value={editCategoryId}
                onChange={(e) => setEditCategoryId(e.target.value)}
                className="w-full rounded-lg border p-3"
                required
              >
                <option value="">اختر التصنيف</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">السعر</label>
              <input
                type="number"
                step="0.01"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                className="w-full rounded-lg border p-3"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">الوصف</label>
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full rounded-lg border p-3"
              />
            </div>

            {formError && <p className="text-sm text-red-600">{formError}</p>}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
              >
                {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setFormError("");
                }}
                className="rounded-lg bg-gray-100 px-5 py-3 text-gray-700 hover:bg-gray-200"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        {/* Category Filters */}
        <div className="mb-5 flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`rounded-xl px-5 py-2 text-sm font-semibold transition ${
              selectedCategory === "all"
                ? "bg-orange-500 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            الكل
          </button>

          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`rounded-xl px-5 py-2 text-sm font-semibold transition ${
                selectedCategory === category.id
                  ? "bg-orange-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="mb-5 flex h-12 max-w-md items-center gap-3 rounded-xl border border-gray-200 px-4">
          <Search size={19} className="text-gray-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث عن منتج..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        {loading ? (
          <p className="py-12 text-center text-gray-500">
            جاري تحميل المنتجات...
          </p>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-red-500">{error}</p>
            <button
              onClick={fetchProducts}
              className="mt-4 rounded-lg bg-orange-500 px-4 py-2 text-white"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-12 text-center">
            <Package size={38} className="mx-auto text-gray-300" />
            <p className="mt-3 text-gray-500">لا توجد منتجات لعرضها</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-5 py-4">رقم</th>
                  <th className="px-5 py-4">اسم المنتج</th>
                  <th className="px-5 py-4">التصنيف</th>
                  <th className="px-5 py-4">السعر</th>
                  <th className="px-5 py-4">الحالة</th>
                  <th className="px-5 py-4 text-right">الإجراءات</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 text-gray-500">{product.id}</td>

                    <td className="px-5 py-4 font-semibold text-gray-800">
                      {product.name}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {categories.find(
                        (category) => category.id === product.category_id,
                      )?.name || "غير معروف"}
                    </td>

                    <td className="px-5 py-4 font-semibold text-gray-800">
                      {Number(product.base_price).toFixed(2)} جنيه
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          product.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {product.is_active ? "نشط" : "غير نشط"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => {
                          setEditingProduct(product);
                          setEditName(product.name);
                          setEditDescription(product.description || "");
                          setEditPrice(String(product.base_price));
                          setEditCategoryId(String(product.category_id));
                          setEditIsActive(product.is_active);
                          setFormError("");
                        }}
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        title="تعديل المنتج"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product)}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        title="حذف المنتج"
                      >
                        <Trash2 size={18} />
                      </button>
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

export default Products;
