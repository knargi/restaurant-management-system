import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Wallet } from "lucide-react";
import api from "../services/api";

type Expense = {
  id: number;
  category: string;
  amount: number;
  description: string | null;
  expense_date: string;
  created_at: string;
  created_by_id: number;
};

function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [expenseDate, setExpenseDate] = useState(
    new Date().toISOString().slice(0, 16),
  );
  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      setLoading(true);

      const response = await api.get("/expenses/");

      setExpenses(response.data);
    } catch (error) {
      console.error("Failed to fetch expenses:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleAddExpense = async () => {
    if (!category.trim() || !amount || Number(amount) <= 0) {
      alert("من فضلك أدخل التصنيف والمبلغ بشكل صحيح");
      return;
    }

    try {
      await api.post("/expenses/", {
        category,
        amount: Number(amount),
        description: description.trim() || null,
        expense_date: new Date(expenseDate).toISOString(),
      });

      await fetchExpenses();

      setCategory("");
      setAmount("");
      setDescription("");
      setExpenseDate(new Date().toISOString().slice(0, 16));
      setShowModal(false);

      alert("تم إضافة المصروف بنجاح");
    } catch (error) {
      console.error("Failed to add expense:", error);
      alert("حدث خطأ أثناء إضافة المصروف");
    }
  };
  const handleDeleteExpense = async (expenseId: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا المصروف؟")) {
      return;
    }

    try {
      await api.delete(`/expenses/${expenseId}`);
      await fetchExpenses();

      alert("تم حذف المصروف بنجاح");
    } catch (error) {
      console.error("Failed to delete expense:", error);
      alert("حدث خطأ أثناء حذف المصروف");
    }
  };
  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setCategory(expense.category);
    setAmount(String(expense.amount));
    setDescription(expense.description || "");

    setExpenseDate(new Date(expense.expense_date).toISOString().slice(0, 16));

    setShowModal(true);
  };

  const handleUpdateExpense = async () => {
    if (!editingExpense) return;

    if (!category.trim() || !amount || Number(amount) <= 0) {
      alert("من فضلك أدخل التصنيف والمبلغ بشكل صحيح");
      return;
    }

    try {
      await api.patch(`/expenses/${editingExpense.id}`, {
        category,
        amount: Number(amount),
        description: description.trim() || null,
        expense_date: new Date(expenseDate).toISOString(),
      });

      await fetchExpenses();

      setEditingExpense(null);
      setCategory("");
      setAmount("");
      setDescription("");
      setExpenseDate(new Date().toISOString().slice(0, 16));
      setShowModal(false);

      alert("تم تعديل المصروف بنجاح");
    } catch (error) {
      console.error("Failed to update expense:", error);
      alert("حدث خطأ أثناء تعديل المصروف");
    }
  };

  const today = new Date();

  const todayExpenses = expenses.filter((expense) => {
    const expenseDate = new Date(expense.expense_date);

    return expenseDate.toDateString() === today.toDateString();
  });

  const monthExpenses = expenses.filter((expense) => {
    const expenseDate = new Date(expense.expense_date);

    return (
      expenseDate.getMonth() === today.getMonth() &&
      expenseDate.getFullYear() === today.getFullYear()
    );
  });

  const todayTotal = todayExpenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );

  const monthTotal = monthExpenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0,
  );
  return (
    <div dir="rtl" className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">المصروفات</h1>

        <button
          onClick={() => {
            setEditingExpense(null);
            setCategory("");
            setAmount("");
            setDescription("");
            setExpenseDate(new Date().toISOString().slice(0, 16));
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <Plus size={18} />
          إضافة مصروف
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* مصروفات اليوم */}
        <div className="bg-white rounded-xl border p-5 shadow-sm">
          <p className="text-gray-500 text-sm mb-2">مصروفات اليوم</p>
          <h2 className="text-2xl font-bold text-blue-600">
            {todayTotal.toLocaleString("en-US")} ج.م
          </h2>
        </div>

        {/* مصروفات الشهر */}
        <div className="bg-white rounded-xl border p-5 shadow-sm">
          <p className="text-gray-500 text-sm mb-2">مصروفات الشهر</p>
          <h2 className="text-2xl font-bold text-purple-600">
            {monthTotal.toLocaleString("en-US")} ج.م
          </h2>
        </div>

        {/* عدد المصروفات */}
        <div className="bg-white rounded-xl border p-5 shadow-sm">
          <p className="text-gray-500 text-sm mb-2">عدد المصروفات</p>
          <h2 className="text-2xl font-bold text-green-600">
            {expenses.length}
          </h2>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        {loading ? (
          <p className="text-center p-8">جاري تحميل المصروفات...</p>
        ) : expenses.length === 0 ? (
          <p className="text-center p-8 text-gray-500">
            لا توجد مصروفات حتى الآن
          </p>
        ) : (
          <table className="w-full text-right">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-4">التصنيف</th>
                <th className="p-4">المبلغ</th>
                <th className="p-4">الوصف</th>
                <th className="p-4">التاريخ</th>
                <th className="p-4">الإجراءات</th>
              </tr>
            </thead>

            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id} className="border-t">
                  <td className="p-4 font-semibold">{expense.category}</td>

                  <td className="p-4">
                    {Number(expense.amount).toLocaleString("en-US")} ج.م
                  </td>

                  <td className="p-4">{expense.description || "-"}</td>

                  <td className="p-4">
                    {new Date(expense.expense_date).toLocaleDateString("ar-EG")}
                  </td>

                  <td className="p-4 flex gap-2">
                    <button
                      onClick={() => handleEditExpense(expense)}
                      className="text-blue-600 hover:text-blue-800"
                      title="تعديل المصروف"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => handleDeleteExpense(expense.id)}
                      className="text-red-600 hover:text-red-800"
                      title="حذف المصروف"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingExpense ? "تعديل المصروف" : "إضافة مصروف جديد"}
              </h2>
              <button onClick={() => setShowModal(false)}>
                <X size={22} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  التصنيف
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="مثلاً: إيجار، رواتب، كهرباء"
                  className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  المبلغ
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="أدخل المبلغ"
                  className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  الوصف
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="وصف المصروف (اختياري)"
                  className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                  rows={3}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  تاريخ المصروف
                </label>
                <input
                  type="datetime-local"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setEditingExpense(null);
                    setCategory("");
                    setAmount("");
                    setDescription("");
                  }}
                  className="flex-1 rounded-lg border py-3"
                >
                  إلغاء
                </button>

                <button
                  onClick={
                    editingExpense ? handleUpdateExpense : handleAddExpense
                  }
                  className="flex-1 rounded-lg bg-blue-600 py-3 text-white hover:bg-blue-700"
                >
                  حفظ المصروف
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Expenses;
