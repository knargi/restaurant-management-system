import {
  LayoutDashboard,
  ShoppingCart,
  ClipboardList,
  Package,
  Tags,
  // Warehouse,
  ChartNoAxesCombined,
  Wallet,
  Users,
  // Settings,
  UtensilsCrossed,
  LogOut,
} from "lucide-react";

type SidebarProps = {
  activePage: string;
  onNavigate: (page: string) => void;
  role: "ADMIN" | "CASHIER";
};

const menuItems = [
  { id: "dashboard", label: "الرئيسية", icon: LayoutDashboard },
  { id: "orders", label: "الطلبات", icon: ShoppingCart },
  { id: "orders-history", label: "سجل الطلبات", icon: ClipboardList },
  { id: "products", label: "المنتجات", icon: Package },
  { id: "categories", label: "التصنيفات", icon: Tags },
  // { id: "inventory", label: "المخزون", icon: Warehouse },
  { id: "reports", label: "التقارير", icon: ChartNoAxesCombined },
  { id: "expenses", label: "المصروفات", icon: Wallet },
  { id: "users", label: "المستخدمين", icon: Users },
  // { id: "settings", label: "الإعدادات", icon: Settings },
];

function Sidebar({ activePage, onNavigate, role }: SidebarProps) {
  const visibleItems =
    role === "ADMIN"
      ? menuItems
      : menuItems.filter((item) =>
          ["orders", "orders-history"].includes(item.id),
        );

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    window.location.reload();
  };

  return (
    <aside
      dir="rtl"
      className="flex h-screen w-64 shrink-0 flex-col border-l border-gray-200 bg-white p-5"
    >
      <div className="mb-10 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500 text-white">
          <UtensilsCrossed size={25} />
        </div>

        <div>
          <h1 className="text-lg font-bold text-gray-900">Restaurant POS</h1>
          <p className="text-xs text-gray-500">إدارة المطعم</p>
        </div>
      </div>

      <p className="mb-4 px-3 text-xs font-semibold text-gray-400">
        القائمة الرئيسية
      </p>

      <nav className="flex-1 space-y-2">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-orange-500 text-white shadow-md shadow-orange-100"
                  : "text-gray-600 hover:bg-orange-50 hover:text-orange-600"
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <button
        onClick={handleLogout}
        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50"
      >
        <LogOut size={20} />
        <span>تسجيل الخروج</span>
      </button>
    </aside>
  );
}

export default Sidebar;
