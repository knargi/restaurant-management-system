import { UserCircle } from "lucide-react";

type HeaderProps = {
  title: string;
  subtitle: string;
  role: "ADMIN" | "CASHIER";
};

function Header({ title, subtitle, role }: HeaderProps) {
  const isAdmin = role === "ADMIN";

  return (
    <header
      dir="rtl"
      className="flex h-20 items-center justify-between border-b border-gray-200 bg-white px-8"
    >
      <div>
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
        <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3 border-r border-gray-200 pr-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600">
          <UserCircle size={25} />
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-800">
            {isAdmin ? "Admin" : "Cashier"}
          </p>
          <p className="text-xs text-gray-500">
            {isAdmin ? "مدير النظام" : "الكاشير"}
          </p>
        </div>
      </div>
    </header>
  );
}

export default Header;
