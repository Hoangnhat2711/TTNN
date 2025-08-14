import StatCard from '../components/StatCard';
import { FiDollarSign, FiShoppingBag, FiArchive, FiAlertTriangle } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

function Dashboard({ orders, medicines }) {
  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
  const totalOrders = orders.length;
  
  const now = new Date();
  const last24Hours = new Date(now.getTime() - (24 * 60 * 60 * 1000));
  const revenueLast24h = orders
    .filter(order => new Date(order.date) > last24Hours)
    .reduce((sum, order) => sum + order.total, 0);

  const lowStockMedicines = medicines.filter(med => med.stock < 10).length;

  // Data for Sales Chart
  const getSalesLast7Days = () => {
    const salesData = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayKey = d.toLocaleDateString('vi-VN');
      const name = i === 0 ? 'Hôm nay' : d.toLocaleDateString('vi-VN', { weekday: 'short' });
      const dailyRevenue = orders
        .filter(order => new Date(order.date).toLocaleDateString('vi-VN') === dayKey)
        .reduce((sum, order) => sum + order.total, 0);
      return { name, DoanhThu: dailyRevenue };
    }).reverse();
    return salesData;
  };
  const salesData = getSalesLast7Days();
  
  // Data for Category Chart
  const categoryData = medicines.reduce((acc, med) => {
    const category = med.category || 'Không xác định';
    if (!acc[category]) {
      acc[category] = 0;
    }
    acc[category] += med.stock;
    return acc;
  }, {});
  
  const pieData = Object.keys(categoryData).map(key => ({ name: key, value: categoryData[key] }));
  const COLORS = ['#06b6d4', '#ec4899', '#8b5cf6', '#f59e0b', '#10b981'];

  const stats = [
    { icon: <FiDollarSign className="text-primary-dark" />, title: "Tổng doanh thu", value: `${totalRevenue.toLocaleString('vi-VN')} đ`, color: "bg-primary-light/50" },
    { icon: <FiShoppingBag className="text-secondary-dark" />, title: "Doanh thu (24h)", value: `${revenueLast24h.toLocaleString('vi-VN')} đ`, color: "bg-secondary-light/50" },
    { icon: <FiArchive className="text-purple-600" />, title: "Sản phẩm trong kho", value: medicines.length, color: "bg-purple-200" },
    { icon: <FiAlertTriangle className="text-amber-600" />, title: "Sắp hết hàng", value: lowStockMedicines, color: "bg-amber-200" },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800 mb-6">Tổng quan</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => <StatCard key={index} {...stat} />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold text-slate-700 mb-4">Doanh thu 7 ngày gần nhất</h2>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={salesData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${(value / 1000).toLocaleString('vi-VN')}k`} />
              <Tooltip
                contentStyle={{ borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}
                formatter={(value) => [`${value.toLocaleString('vi-VN')} đ`, 'Doanh thu']}
                labelFormatter={(label) => <span className="font-bold">{label}</span>}
              />
              <Bar dataKey="DoanhThu" fill="#06b6d4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        {/* Category Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">Tỷ lệ tồn kho theo loại</h2>
            <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" labelLine={false} outerRadius={100} fill="#8884d8" dataKey="value" nameKey="name">
                        {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value, name) => [value, name]} />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default Dashboard; 