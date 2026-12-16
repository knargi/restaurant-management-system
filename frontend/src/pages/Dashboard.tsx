import { useEffect, useState } from "react";
import { Banknote, ShoppingBag, ArrowUpLeft, Clock } from "lucide-react";
import api from "../services/api";

type SalesSummary = {
  today_sales: number;
  week_sales: number;
  month_sales: number;
  completed_orders: number;
  today_completed_orders: number;
  pending_orders: number;
  unpaid_amount: number;
  today_expenses: number;
  net_today: number;
};

type RecentOrder = {
  id: number;
  customer: string;
  order_type: string;
  total_amount: number;
  status: string;
  created_at: string;
};
type DailySales = {
  date: string;
  total_sales: number;
};
type TopProduct = {
  product_id: number;
  product_name: string;
  total_quantity: number;
  total_sales: number;
};

function Dashboard() {
  const [salesSummary, setSalesSummary] = useState<SalesSummary | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [dailySales, setDailySales] = useState<DailySales[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const getDayName = (date: string) => {
    return new Date(`${date}T12:00:00`).toLocaleDateString("ar-EG", {
      weekday: "long",
    });
  };
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [
          salesResponse,
          ordersResponse,
          dailySalesResponse,
          topProductsResponse,
        ] = await Promise.all([
          api.get("/reports/sales-summary"),
          api.get("/reports/recent-orders"),
          api.get("/reports/sales-last-7-days"),
          api.get("/reports/top-products"),
        ]);
        setSalesSummary(salesResponse.data);
        setRecentOrders(ordersResponse.data);
        setDailySales(dailySalesResponse.data);
        setTopProducts(topProductsResponse.data);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const stats = [
    {
      title: "مبيعات اليوم",
      value: `${(salesSummary?.today_sales ?? 0).toLocaleString("en-US")} ج.م`,
      change: "اليوم",
      icon: Banknote,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "عدد الطلبات اليوم",
      value: salesSummary?.today_completed_orders ?? 0,
      change: "اليوم",
      icon: ShoppingBag,
      color: "bg-blue-100 text-blue-600",
    },
  ];
  return (
    <div dir="rtl" className="space-y-8">
      {loading && (
        <div className="rounded-xl bg-orange-50 p-4 text-center text-sm text-orange-700">
          جاري تحميل بيانات لوحة التحكم...
        </div>
      )}
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          أهلاً بك في لوحة التحكم 👋
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          إليك ملخص أداء المطعم اليوم.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {" "}
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={24} />
                </div>

                <span className="text-sm font-semibold text-green-600">
                  {stat.change}
                </span>
              </div>

              <p className="mt-5 text-sm text-gray-500">{stat.title}</p>

              <h3 className="mt-2 text-2xl font-bold text-gray-800">
                {stat.value}
              </h3>
            </div>
          );
        })}
      </div>

      {/* Sales and Summary */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-800">
                نظرة عامة على المبيعات
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                أداء المبيعات خلال الأسبوع
              </p>
            </div>

            <select className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none">
              <option>آخر 7 أيام</option>
              <option>هذا الشهر</option>
            </select>
          </div>

          <div className="mt-8 flex h-52 items-end justify-around gap-4 border-b border-gray-100 pb-2">
            {dailySales.map((day, index) => {
              const maxSales = Math.max(
                ...dailySales.map((item) => item.total_sales),
                1,
              );

              const height =
                day.total_sales === 0
                  ? 0
                  : Math.max((day.total_sales / maxSales) * 100, 5);

              return (
                <div
                  key={day.date}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="text-xs text-gray-500">
                    {day.total_sales.toLocaleString("en-US")}
                  </span>

                  <div
                    style={{ height: `${height}%` }}
                    className="w-full max-w-12 rounded-t-lg bg-orange-400 transition hover:bg-orange-500"
                  />

                  <span className="text-xs text-gray-400">
                    {getDayName(day.date)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-gray-800">ملخص اليوم</h3>

          <div className="mt-6 space-y-6">
            <div>
              <p className="text-sm text-gray-500">إجمالي الطلبات</p>
              <p className="mt-1 text-xl font-bold text-gray-800">
                {loading
                  ? "..."
                  : `${salesSummary?.today_completed_orders ?? 0} طلب`}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">متوسط قيمة الطلب</p>
              <p className="mt-1 text-xl font-bold text-gray-800">
                {loading
                  ? "..."
                  : `${
                      salesSummary?.today_completed_orders
                        ? (
                            salesSummary.today_sales /
                            salesSummary.today_completed_orders
                          ).toFixed(2)
                        : "0.00"
                    } ج.م`}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">المصروفات</p>
              <p className="mt-1 text-xl font-bold text-gray-800">
                {loading
                  ? "..."
                  : `${(salesSummary?.today_expenses ?? 0).toLocaleString("en-US")} ج.م`}
              </p>
            </div>

            <div className="rounded-xl bg-orange-50 p-4">
              <p className="text-sm text-orange-700">آخر تحديث</p>
              <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-orange-800">
                <Clock size={16} />
                اليوم
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* Top Products */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-gray-800">أكثر المنتجات مبيعًا</h3>

        <p className="mt-1 text-sm text-gray-500">
          المنتجات الأعلى مبيعًا حسب الكمية
        </p>

        <div className="mt-6 space-y-5">
          {topProducts.length === 0 ? (
            <p className="text-sm text-gray-400">
              لا توجد مبيعات مسجلة حتى الآن.
            </p>
          ) : (
            topProducts.map((product, index) => (
              <div
                key={product.product_id}
                className="flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100 font-bold text-orange-600">
                    {index + 1}
                  </span>

                  <div>
                    <p className="font-semibold text-gray-800">
                      {product.product_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {product.total_quantity} قطعة مباعة
                    </p>
                  </div>
                </div>

                <p className="font-bold text-gray-800">
                  {Number(product.total_sales).toLocaleString("en-US")} ج.م
                </p>
              </div>
            ))
          )}
        </div>
      </div>
      {/* Recent Orders */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between p-6">
          <div>
            <h3 className="font-bold text-gray-800">أحدث الطلبات</h3>
            <p className="mt-1 text-sm text-gray-500">
              آخر الطلبات المسجلة في النظام
            </p>
          </div>

          <button className="flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700">
            عرض الكل
            <ArrowUpLeft size={17} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-6 py-4 font-medium">رقم الطلب</th>
                <th className="px-6 py-4 font-medium">العميل</th>
                <th className="px-6 py-4 font-medium">نوع الطلب</th>
                <th className="px-6 py-4 font-medium">الإجمالي</th>
                <th className="px-6 py-4 font-medium">الحالة</th>
              </tr>
            </thead>

            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-t border-gray-100">
                  <td className="px-6 py-4 font-semibold text-gray-800">
                    #{order.id}
                  </td>

                  <td className="px-6 py-4 text-gray-600">{order.customer}</td>

                  <td className="px-6 py-4 text-gray-600">
                    {order.order_type === "dine_in"
                      ? "محلي"
                      : order.order_type === "takeaway"
                        ? "سفري"
                        : order.order_type === "delivery"
                          ? "دليفري"
                          : order.order_type}
                  </td>

                  <td className="px-6 py-4 font-semibold text-gray-800">
                    {Number(order.total_amount).toLocaleString("en-US")} ج.م
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        order.status === "completed"
                          ? "bg-green-100 text-green-700"
                          : order.status === "cancelled"
                            ? "bg-red-100 text-red-700"
                            : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {order.status === "completed"
                        ? "مكتمل"
                        : order.status === "cancelled"
                          ? "ملغي"
                          : "قيد التحضير"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
