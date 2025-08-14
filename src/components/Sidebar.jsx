import { NavLink } from 'react-router-dom';
import { FiHome, FiArchive, FiShoppingCart, FiList, FiBarChart2, FiTruck, FiSettings } from 'react-icons/fi';

const navLinks = [
  { to: "/", icon: <FiHome />, text: "Bảng điều khiển" },
  { to: "/inventory", icon: <FiArchive />, text: "Quản lý kho" },
  { to: "/suppliers", icon: <FiTruck />, text: "Nhà cung cấp" },
  { to: "/pos", icon: <FiShoppingCart />, text: "Bán hàng (POS)" },
  { to: "/orders", icon: <FiList />, text: "Lịch sử đơn hàng" },
  { to: "/reports", icon: <FiBarChart2 />, text: "Báo cáo" },
];

const settingsLink = { to: "/settings", icon: <FiSettings />, text: "Cài đặt" };

function Sidebar({ settings }) {
  const baseLinkClasses = 'flex items-center px-3 py-2 text-slate-600 transition-colors duration-200 transform rounded-lg';
  const hoverLinkClasses = 'hover:bg-slate-200 hover:text-slate-800';
  const activeLinkClasses = 'bg-blue-500 text-white shadow-md';

  return (
    <div className="flex flex-col w-64 h-screen px-4 py-8 bg-white border-r border-slate-200">
      <div className="flex items-center justify-center">
        <h2 className="text-2xl font-bold text-slate-800">{settings.pharmacyName}</h2>
      </div>
      <div className="flex flex-col justify-between flex-1 mt-8">
        <nav className="space-y-2">
          {navLinks.map(({ to, icon, text }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `${baseLinkClasses} ${isActive ? activeLinkClasses : hoverLinkClasses}`}
              end={to === "/"}
            >
              <span className="text-lg">{icon}</span>
              <span className="mx-4 font-medium">{text}</span>
            </NavLink>
          ))}
        </nav>
        <nav>
            <NavLink
              to={settingsLink.to}
              className={({ isActive }) => `${baseLinkClasses} ${isActive ? activeLinkClasses : hoverLinkClasses}`}
            >
              <span className="text-lg">{settingsLink.icon}</span>
              <span className="mx-4 font-medium">{settingsLink.text}</span>
            </NavLink>
        </nav>
      </div>
    </div>
  );
}

export default Sidebar; 