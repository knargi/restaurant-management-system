import { useEffect, useState } from "react";
import api from "../services/api";

type SalesSummary = {
  today_sales: number;
  week_sales: number;
  month_sales: number;
  completed_orders: number;
  pending_orders: number;
  unpaid_amount: number;
};

type TopProduct = {
  product_id: number;
  product_name: string;
  total_quantity: number;
  total_sales: number;
};

type PaymentReport = {
  cash_sales: number;
  card_sales: number;
  paid_orders: number;
  unpaid_orders: number;
};

function Reports() {
  const [sales, setSales] = useState<SalesSummary | null>(null);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [payments, setPayments] = useState<PaymentReport | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        setError("");

        const [salesResponse, productsResponse, paymentsResponse] =
          await Promise.all([
            api.get("/reports/sales-summary"),
            api.get("/reports/top-products"),
            api.get("/reports/payment-methods"),
          ]);

        setSales(salesResponse.data);
        setTopProducts(productsResponse.data);
        setPayments(paymentsResponse.data);
      } catch (err) {
        console.error("Failed to fetch reports:", err);
        setError("حدث خطأ أثناء تحميل التقارير");
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  return (
    <div className="space-y-6" dir="rtl">
      {loading && (
        <p className="text-center text-gray-500">جاري تحميل التقارير...</p>
      )}

      {error && (
        <p className="rounded-lg bg-red-100 p-4 text-red-700">{error}</p>
      )}

      {sales && !loading && (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">مبيعات اليوم</p>
              <h2 className="mt-2 text-2xl font-bold text-green-600">
                {sales.today_sales.toLocaleString()} جنيه
              </h2>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">مبيعات آخر 7 أيام</p>
              <h2 className="mt-2 text-2xl font-bold text-blue-600">
                {sales.week_sales.toLocaleString()} جنيه
              </h2>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">مبيعات الشهر</p>
              <h2 className="mt-2 text-2xl font-bold text-purple-600">
                {sales.month_sales.toLocaleString()} جنيه
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">الطلبات المكتملة</p>
              <h2 className="mt-2 text-2xl font-bold">
                {sales.completed_orders}
              </h2>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">الطلبات المعلقة</p>
              <h2 className="mt-2 text-2xl font-bold text-orange-500">
                {sales.pending_orders}
              </h2>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">المبالغ غير المدفوعة</p>
              <h2 className="mt-2 text-2xl font-bold text-red-600">
                {sales.unpaid_amount.toLocaleString()} جنيه
              </h2>
            </div>
          </div>
        </>
      )}

      {!loading && !error && (
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-bold text-gray-800">
            أفضل المنتجات مبيعًا
          </h2>

          {topProducts.length === 0 ? (
            <p className="text-center text-gray-500">
              لا توجد مبيعات مكتملة حتى الآن
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead>
                  <tr className="border-b text-sm text-gray-500">
                    <th className="p-3">المنتج</th>
                    <th className="p-3">الكمية المباعة</th>
                    <th className="p-3">إجمالي المبيعات</th>
                  </tr>
                </thead>

                <tbody>
                  {topProducts.map((product) => (
                    <tr
                      key={product.product_id}
                      className="border-b last:border-0"
                    >
                      <td className="p-3 font-semibold">
                        {product.product_name}
                      </td>

                      <td className="p-3">{product.total_quantity}</td>

                      <td className="p-3 font-semibold text-green-600">
                        {product.total_sales.toLocaleString()} جنيه
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {payments && !loading && !error && (
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-bold text-gray-800">
            تقرير طرق الدفع
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg bg-green-50 p-5">
              <p className="text-sm text-gray-600">إجمالي المدفوع كاش</p>
              <h3 className="mt-2 text-2xl font-bold text-green-700">
                {payments.cash_sales.toLocaleString()} جنيه
              </h3>
            </div>

            <div className="rounded-lg bg-blue-50 p-5">
              <p className="text-sm text-gray-600">إجمالي المدفوع فيزا</p>
              <h3 className="mt-2 text-2xl font-bold text-blue-700">
                {payments.card_sales.toLocaleString()} جنيه
              </h3>
            </div>

            <div className="rounded-lg bg-gray-50 p-5">
              <p className="text-sm text-gray-600">عدد الطلبات المدفوعة</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-800">
                {payments.paid_orders}
              </h3>
            </div>

            <div className="rounded-lg bg-red-50 p-5">
              <p className="text-sm text-gray-600">عدد الطلبات غير المدفوعة</p>
              <h3 className="mt-2 text-2xl font-bold text-red-700">
                {payments.unpaid_orders}
              </h3>
            </div>
          </div>
        </div>
      )}

      {/* <div>
        <h1 className="text-2xl font-bold text-gray-800">التقارير</h1>
        <p className="mt-1 text-sm text-gray-500">متابعة وتحليل أداء المطعم</p>
      </div> */}
    </div>
  );
}

export default Reports;
