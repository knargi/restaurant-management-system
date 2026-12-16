import { useEffect, useState } from "react";
import { Plus, Minus, ShoppingCart, Printer } from "lucide-react";
import api from "../services/api";

type Product = {
  id: number;
  category_id: number;
  name: string;
  base_price: string;
  is_active: boolean;
};
type Category = {
  id: number;
  name: string;
  display_order: number;
  is_active: boolean;
};

type CartItem = {
  product: Product;
  quantity: number;
};

export default function Orders() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | "all">(
    "all",
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderType, setOrderType] = useState("takeaway");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentStatus, setPaymentStatus] = useState("paid");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [customerFound, setCustomerFound] = useState(false);
  const [searchingCustomer, setSearchingCustomer] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [createdOrder, setCreatedOrder] = useState<any>(null);
  useEffect(() => {
    async function loadData() {
      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          api.get<Product[]>("/products/"),
          api.get<Category[]>("/categories/"),
        ]);

        setProducts(
          productsResponse.data.filter((product) => product.is_active),
        );

        setCategories(
          categoriesResponse.data
            .filter((category) => category.is_active)
            .sort((a, b) => a.display_order - b.display_order),
        );
      } catch (error) {
        console.error("Failed to load products and categories:", error);
        setError("حدث خطأ أثناء تحميل المنتجات والتصنيفات");
      }
    }

    loadData();
  }, []);

  const addToCart = (product: Product) => {
    setCart((current) => {
      const existing = current.find((item) => item.product.id === product.id);

      if (existing) {
        return current.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...current, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: number, change: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + change }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const total = cart.reduce(
    (sum, item) => sum + Number(item.product.base_price) * item.quantity,
    0,
  );
  const filteredProducts =
    selectedCategory === "all"
      ? products
      : products.filter((product) => product.category_id === selectedCategory);

  async function searchCustomer(phone: string) {
    if (phone.trim().length < 7) {
      setCustomerFound(false);
      setCustomerName("");
      setDeliveryAddress("");
      return;
    }

    setCustomerFound(false);
    setCustomerName("");
    setDeliveryAddress("");

    try {
      setSearchingCustomer(true);

      const response = await api.get("/customers/search", {
        params: { phone: phone.trim() },
      });

      setCustomerName(response.data.full_name || "");
      setDeliveryAddress(response.data.address || "");
      setCustomerFound(true);
    } catch (error: any) {
      if (error.response?.status === 404) {
        setCustomerName("");
        setDeliveryAddress("");
        setCustomerFound(false);
      } else {
        console.error("Customer search failed:", error);
      }
    } finally {
      setSearchingCustomer(false);
    }
  }
  async function handleCreateOrder() {
    if (cart.length === 0) {
      setError("أضف منتجات إلى الطلب أولاً");
      return;
    }

    if (
      orderType === "delivery" &&
      (!customerPhone.trim() || !deliveryAddress.trim())
    ) {
      setError("من فضلك أدخل رقم التليفون وعنوان التوصيل");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      let customerId = null;

      if (orderType === "delivery") {
        let customer;

        try {
          const customerResponse = await api.get("/customers/search", {
            params: { phone: customerPhone.trim() },
          });

          customer = customerResponse.data;
        } catch (customerError: any) {
          if (customerError.response?.status !== 404) {
            throw customerError;
          }

          const newCustomerResponse = await api.post("/customers/", {
            full_name: customerName.trim() || null,
            phone: customerPhone.trim(),
            address: deliveryAddress.trim(),
          });

          customer = newCustomerResponse.data;
        }

        customerId = customer.id;
      }

      const response = await api.post("/orders/", {
        order_type: orderType,
        payment_method: paymentMethod,
        payment_status: paymentStatus,
        customer_id: customerId,
        delivery_address:
          orderType === "delivery" ? deliveryAddress.trim() : null,
        items: cart.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
      });

      setCreatedOrder(response.data);
      setSuccess(`تم إنشاء الطلب بنجاح. رقم الطلب: ${response.data.id}`);
      setCart([]);

      if (orderType === "delivery") {
        setCustomerPhone("");
        setCustomerName("");
        setDeliveryAddress("");
      }
    } catch (error: any) {
      setError(error.response?.data?.detail || "حدث خطأ أثناء إنشاء الطلب");
    } finally {
      setSaving(false);
    }
  }

  function handlePrintInvoice() {
    window.print();
  }
  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold">إنشاء طلب جديد</h2>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-5 flex flex-wrap gap-3">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`rounded-xl px-5 py-3 font-bold ${
                selectedCategory === "all"
                  ? "bg-blue-600 text-white"
                  : "border bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              الكل
            </button>

            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`rounded-xl px-5 py-3 font-bold ${
                  selectedCategory === category.id
                    ? "bg-blue-600 text-white"
                    : "border bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                className="rounded-xl border bg-white p-4 text-right shadow-sm hover:border-blue-400"
              >
                <div className="mb-3 text-3xl">🍗</div>
                <p className="font-bold">{product.name}</p>
                <p className="mt-2 text-blue-600">
                  {Number(product.base_price).toFixed(2)} جنيه
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-bold">
            <ShoppingCart />
            سلة الطلب
          </h3>

          {cart.map((item) => (
            <div
              key={item.product.id}
              className="mb-4 flex items-center justify-between border-b pb-3"
            >
              <div>
                <p className="font-semibold">{item.product.name}</p>
                <p className="text-sm text-gray-500">
                  {Number(item.product.base_price) * item.quantity} جنيه
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => updateQuantity(item.product.id, -1)}>
                  <Minus size={16} />
                </button>

                <span>{item.quantity}</span>

                <button onClick={() => addToCart(item.product)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ))}

          <div className="mt-5 space-y-4 border-t pt-4">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                نوع الطلب
              </label>
              <select
                value={orderType}
                onChange={(e) => setOrderType(e.target.value)}
                className="w-full rounded-lg border p-3"
              >
                <option value="dine_in">داخل المطعم</option>
                <option value="takeaway">تيك أواي</option>
                <option value="delivery">دليفري</option>
              </select>
            </div>
            {orderType === "delivery" && (
              <div className="space-y-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <h4 className="font-bold text-gray-800">
                  بيانات عميل الدليفري
                </h4>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    رقم تليفون العميل
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      setCustomerFound(false);
                    }}
                    onBlur={() => searchCustomer(customerPhone)}
                    placeholder="01xxxxxxxxx"
                    className="w-full rounded-lg border p-3"
                  />

                  {searchingCustomer && (
                    <p className="mt-2 text-sm text-blue-600">
                      جاري البحث عن العميل...
                    </p>
                  )}

                  {customerFound && (
                    <p className="mt-2 text-sm text-green-600">
                      تم العثور على العميل بنجاح ✓
                    </p>
                  )}
                  {customerPhone.trim().length >= 7 &&
                    !customerFound &&
                    !searchingCustomer && (
                      <p className="mt-2 text-sm text-orange-600">
                        عميل جديد - سيتم تسجيله تلقائيًا عند تأكيد الطلب
                      </p>
                    )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    اسم العميل (اختياري)
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="اسم العميل"
                    className="w-full rounded-lg border p-3"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    عنوان التوصيل
                  </label>
                  <textarea
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="اكتب عنوان التوصيل بالتفصيل"
                    className="w-full rounded-lg border p-3"
                    rows={3}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold">
                طريقة الدفع
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-lg border p-3"
              >
                <option value="cash">كاش</option>
                <option value="card">فيزا</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold">
                حالة الدفع
              </label>

              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full rounded-lg border p-3"
              >
                <option value="paid">مدفوع</option>
                <option value="unpaid">غير مدفوع</option>
              </select>
            </div>

            <div className="flex justify-between text-xl font-bold">
              <span>الإجمالي</span>
              <span>{total.toFixed(2)} جنيه</span>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            {success && <p className="text-sm text-green-600">{success}</p>}

            <button
              onClick={handleCreateOrder}
              disabled={saving || cart.length === 0}
              className="w-full rounded-lg bg-blue-600 p-3 font-bold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "جاري إنشاء الطلب..." : "تأكيد وإنشاء الطلب"}
            </button>
          </div>
        </div>
      </div>
      {createdOrder && (
        <div className="invoice-print mt-6 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold text-gray-800">الفاتورة</h2>

          <p>رقم الطلب: {createdOrder.id}</p>
          <p>نوع الطلب: {createdOrder.order_type}</p>
          <p>طريقة الدفع: {createdOrder.payment_method}</p>
          {createdOrder.order_type === "delivery" && (
            <div className="my-4 rounded-xl bg-gray-50 p-4">
              <h3 className="mb-3 font-bold">بيانات عميل الدليفري</h3>

              <p>رقم العميل: {createdOrder.customer_id}</p>

              <p>عنوان التوصيل: {createdOrder.delivery_address}</p>
            </div>
          )}

          <div className="my-4 border-t pt-4">
            {createdOrder.items.map((item: any) => (
              <div key={item.id} className="flex justify-between border-b py-3">
                <span>
                  {item.product_name} × {item.quantity}
                </span>

                <span>{Number(item.subtotal).toFixed(2)} جنيه</span>
              </div>
            ))}
          </div>

          <div className="text-xl font-bold">
            الإجمالي: {Number(createdOrder.total_amount).toFixed(2)} جنيه
          </div>
          <button
            onClick={handlePrintInvoice}
            className="no-print mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-bold text-white hover:bg-blue-700"
          >
            <Printer size={20} />
            طباعة الفاتورة
          </button>
        </div>
      )}
    </div>
  );
}
