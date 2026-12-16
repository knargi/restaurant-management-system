import { useEffect, useState } from "react";
import { Eye, RefreshCw, Printer } from "lucide-react";
import api from "../services/api";

type Order = {
  id: number;
  order_type: string;
  status: string;
  payment_method: string | null;
  customer_id: number | null;
  delivery_address: string | null;
  total_amount: number;
  created_at: string;
  items: {
    id: number;
    product_id: number;
    product_name: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
  }[];
};

export default function OrdersHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("all");

  async function loadOrders() {
    try {
      setLoading(true);
      setError("");
      const response = await api.get<Order[]>("/orders/");
      setOrders(response.data);
    } catch {
      setError("حدث خطأ أثناء تحميل الطلبات");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const orderTypeLabel = (type: string) => {
    if (type === "dine_in") return "داخل المطعم";
    if (type === "takeaway") return "تيك أواي";
    if (type === "delivery") return "دليفري";
    return type;
  };

  const filteredOrders = orders.filter((order) => {
    // البحث برقم الطلب
    const matchesSearch = order.id.toString().includes(searchTerm.trim());

    const orderDate = new Date(order.created_at);
    const now = new Date();

    // بداية اليوم الحالي
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // فلتر التاريخ
    let matchesDate = true;

    if (dateFilter === "today") {
      matchesDate = orderDate >= today;
    } else if (dateFilter === "week") {
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);

      matchesDate = orderDate >= lastWeek;
    }

    return matchesSearch && matchesDate;
  });

  const filteredTotal = filteredOrders.reduce(
    (sum, order) => sum + Number(order.total_amount),
    0,
  );

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">سجل الطلبات</h2>
          <p className="mt-1 text-sm text-gray-500">
            جميع الطلبات المسجلة في النظام
          </p>
        </div>

        <button
          onClick={loadOrders}
          className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2"
        >
          <RefreshCw size={18} />
          تحديث
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-red-600">{error}</div>
      )}

      <div className="flex flex-col gap-4 rounded-2xl border bg-white p-4 md:flex-row">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="ابحث برقم الطلب..."
          className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-500"
        />

        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-xl border px-4 py-3 outline-none focus:border-blue-500"
        >
          <option value="all">كل الطلبات</option>
          <option value="today">طلبات اليوم</option>
          <option value="week">آخر 7 أيام</option>
        </select>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">عدد الطلبات</p>
          <p className="mt-2 text-2xl font-bold text-gray-800">
            {filteredOrders.length}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">إجمالي المبيعات</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {filteredTotal.toFixed(2)} جنيه
          </p>
        </div>
      </div>

      {loading ? (
        <p className="py-10 text-center text-gray-500">جاري تحميل الطلبات...</p>
      ) : filteredOrders.length === 0 ? (
        <p className="rounded-xl bg-white p-10 text-center text-gray-500">
          لا توجد طلبات تطابق البحث أو الفلتر المحدد{" "}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-white">
          <table className="w-full text-right">
            <thead className="bg-gray-50 text-sm text-gray-600">
              <tr>
                <th className="p-4">رقم الطلب</th>
                <th className="p-4">التاريخ والوقت</th>
                <th className="p-4">نوع الطلب</th>
                <th className="p-4">طريقة الدفع</th>
                <th className="p-4">الإجمالي</th>
                <th className="p-4">الحالة</th>
                <th className="p-4">التفاصيل</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-t text-sm">
                  <td className="p-4 font-bold">#{order.id}</td>
                  <td className="p-4">
                    {new Date(order.created_at).toLocaleString("ar-EG")}
                  </td>

                  <td className="p-4">{orderTypeLabel(order.order_type)}</td>
                  <td className="p-4">
                    {order.payment_method === "cash"
                      ? "نقدي"
                      : order.payment_method === "card"
                        ? "بطاقة"
                        : "غير محدد"}
                  </td>
                  <td className="p-4 font-bold">
                    {Number(order.total_amount).toFixed(2)} جنيه
                  </td>
                  <td className="p-4">{order.status}</td>
                  <td className="p-4">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-blue-700"
                    >
                      <Eye size={16} />
                      عرض
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-bold">
                تفاصيل الطلب #{selectedOrder.id}
              </h3>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg bg-gray-100 px-4 py-2"
              >
                إغلاق
              </button>
            </div>

            <p className="mb-4 text-sm text-gray-500">
              {new Date(selectedOrder.created_at).toLocaleString("ar-EG")}
            </p>

            {selectedOrder.order_type === "delivery" && (
              <div className="my-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <h4 className="mb-3 font-bold text-gray-800">
                  بيانات عميل الدليفري
                </h4>

                <p className="mb-2 text-sm text-gray-700">
                  رقم العميل: {selectedOrder.customer_id ?? "غير مسجل"}
                </p>

                <p className="text-sm text-gray-700">
                  عنوان التوصيل: {selectedOrder.delivery_address || "غير محدد"}
                </p>
              </div>
            )}

            {selectedOrder.items.map((item) => (
              <div key={item.id} className="flex justify-between border-b py-3">
                <span>
                  {item.product_name} × {item.quantity}
                </span>
                <span>{Number(item.subtotal).toFixed(2)} جنيه</span>
              </div>
            ))}

            <div className="mt-4 text-xl font-bold">
              الإجمالي: {Number(selectedOrder.total_amount).toFixed(2)} جنيه
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
