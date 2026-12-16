import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Categories from "./pages/Categories";
import Products from "./pages/Products";
import Orders from "./pages/Orders";
import OrdersHistory from "./pages/OrdersHistory";
import Reports from "./pages/Reports";
import Expenses from "./pages/Expenses";
import Users from "./pages/Users";

type User = {
  id: number;
  username: string;
  full_name: string;
  role: "ADMIN" | "CASHIER";
};

function getStoredUser(): User | null {
  const storedUser = localStorage.getItem("user");

  if (!storedUser) return null;

  try {
    const parsedUser = JSON.parse(storedUser);

    return {
      ...parsedUser,
      role: parsedUser.role?.toUpperCase(),
    } as User;
  } catch {
    return null;
  }
}

const pageInfo: Record<string, { title: string; subtitle: string }> = {
  dashboard: {
    title: "الرئيسية",
    subtitle: "نظرة عامة على أداء المطعم",
  },
  orders: {
    title: "الطلبات",
    subtitle: "إدارة ومتابعة طلبات المطعم",
  },
  "orders-history": {
    title: "سجل الطلبات",
    subtitle: "عرض ومراجعة الطلبات والفواتير السابقة",
  },
  products: {
    title: "المنتجات",
    subtitle: "إدارة منتجات وأسعار المطعم",
  },
  categories: {
    title: "التصنيفات",
    subtitle: "إدارة تصنيفات المنتجات",
  },
  inventory: {
    title: "المخزون",
    subtitle: "متابعة مخزون المطعم",
  },
  reports: {
    title: "التقارير",
    subtitle: "تقارير المبيعات والأرباح",
  },
  expenses: {
    title: "المصروفات",
    subtitle: "إدارة مصروفات المطعم",
  },
  users: {
    title: "المستخدمين",
    subtitle: "إدارة حسابات وصلاحيات المستخدمين",
  },
  settings: {
    title: "الإعدادات",
    subtitle: "إعدادات النظام",
  },
};

function App() {
  const [user, setUser] = useState<User | null>(() => getStoredUser());

  const [isLoggedIn, setIsLoggedIn] = useState(() =>
    Boolean(localStorage.getItem("access_token") && getStoredUser()),
  );

  useEffect(() => {
    if (!isLoggedIn) return;

    const token = localStorage.getItem("access_token");

    if (!token) {
      handleLogout();
      return;
    }

    try {
      const payload = JSON.parse(
        atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
      );

      const expiresAt = payload.exp * 1000;
      const remainingTime = expiresAt - Date.now();

      if (remainingTime <= 0) {
        handleLogout();
        return;
      }

      const timer = setTimeout(() => {
        handleLogout();
      }, remainingTime);

      return () => clearTimeout(timer);
    } catch {
      handleLogout();
    }
  }, [isLoggedIn]);

  const [activePage, setActivePage] = useState(() =>
    getStoredUser()?.role === "CASHIER" ? "orders" : "dashboard",
  );

  const isAdmin = user?.role === "ADMIN";

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    setUser(null);
    setIsLoggedIn(false);
  };

  const handleLogin = () => {
    const loggedInUser = getStoredUser();

    setUser(loggedInUser);
    setIsLoggedIn(true);

    setActivePage(loggedInUser?.role === "CASHIER" ? "orders" : "dashboard");
  };

  const handleNavigate = (page: string) => {
    if (!isAdmin && !["orders", "orders-history"].includes(page)) {
      setActivePage("orders");
      return;
    }

    setActivePage(page);
  };

  if (!isLoggedIn || !user) {
    return <Login onLogin={handleLogin} />;
  }

  const currentPage = pageInfo[activePage] ?? pageInfo.orders;

  return (
    <div dir="rtl" className="flex min-h-screen bg-gray-50">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        role={user.role}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={currentPage.title}
          subtitle={currentPage.subtitle}
          role={user.role}
        />

        <main className="flex-1 overflow-y-auto p-8">
          {activePage === "dashboard" && isAdmin ? (
            <Dashboard />
          ) : activePage === "categories" && isAdmin ? (
            <Categories />
          ) : activePage === "products" && isAdmin ? (
            <Products />
          ) : activePage === "orders" ? (
            <Orders />
          ) : activePage === "orders-history" ? (
            <OrdersHistory />
          ) : activePage === "reports" && isAdmin ? (
            <Reports />
          ) : activePage === "expenses" && isAdmin ? (
            <Expenses />
          ) : activePage === "users" && isAdmin ? (
            <Users />
          ) : (
            <div className="flex min-h-80 items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white">
              <div className="text-center">
                <h2 className="text-xl font-bold text-gray-700">
                  {currentPage.title}
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  هنعمل الصفحة دي في المرحلة القادمة
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
