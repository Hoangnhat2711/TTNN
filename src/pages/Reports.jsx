import React, { useState, useMemo } from 'react';

// Helper function to get the start of the week for a given date
const getWeekStart = (date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
  return new Date(d.setDate(diff));
};

const getWeekLabel = (date) => {
  const startOfWeek = getWeekStart(date);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(endOfWeek.getDate() + 6);
  const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
  return `Từ ${startOfWeek.toLocaleDateString('vi-VN', options)} đến ${endOfWeek.toLocaleDateString('vi-VN', options)}`;
};

const Reports = ({ orders }) => {
  const [viewMode, setViewMode] = useState('daily'); // daily, weekly, monthly
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedWeek, setSelectedWeek] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [activePeriod, setActivePeriod] = useState(null);

  const { salesData, dateOptions } = useMemo(() => {
    const salesData = { daily: {}, weekly: {}, monthly: {} };
    
    orders.forEach(order => {
        const date = new Date(order.date);
        const dailyKey = date.toISOString().slice(0, 10);
        const weeklyKey = getWeekLabel(date);
        const monthlyKey = date.toISOString().slice(0, 7);

        salesData.daily[dailyKey] = (salesData.daily[dailyKey] || 0) + order.total;
        salesData.weekly[weeklyKey] = (salesData.weekly[weeklyKey] || 0) + order.total;
        salesData.monthly[monthlyKey] = (salesData.monthly[monthlyKey] || 0) + order.total;
    });

    const dateOptions = {
      daily: [...new Set(orders.map(o => new Date(o.date).toISOString().slice(0, 10)))].sort((a,b) => b.localeCompare(a)),
      weekly: [...new Set(orders.map(o => getWeekLabel(new Date(o.date))))].sort((a, b) => new Date(a.split(' ')[1].split('/').reverse().join('-')) - new Date(b.split(' ')[1].split('/').reverse().join('-'))),
      monthly: [...new Set(orders.map(o => new Date(o.date).toISOString().slice(0, 7)))].sort((a,b) => b.localeCompare(a))
    };

    return { salesData, dateOptions };
  }, [orders]);
  
  const displayedData = useMemo(() => {
    let data;
    if (viewMode === 'daily') {
        data = selectedDate ? { [selectedDate]: salesData.daily[selectedDate] } : salesData.daily;
        return Object.entries(data).filter(([, total]) => total).map(([date, total]) => ({ key: date, label: new Date(date).toLocaleDateString('vi-VN'), total }));
    }
    if (viewMode === 'weekly') {
        const weekLabelToFilter = selectedWeek ? getWeekLabel(new Date(selectedWeek)) : null;
        data = weekLabelToFilter ? { [weekLabelToFilter]: salesData.weekly[weekLabelToFilter] } : salesData.weekly;
        return Object.entries(data).filter(([, total]) => total).map(([week, total]) => ({ key: week, label: week, total }));
    }
    if (viewMode === 'monthly') {
        data = selectedMonth ? { [selectedMonth]: salesData.monthly[selectedMonth] } : salesData.monthly;
        return Object.entries(data).filter(([, total]) => total).map(([month, total]) => ({ key: month, label: new Date(month).toLocaleString('vi-VN', { month: 'long', year: 'numeric' }), total }));
    }
    return [];
  }, [salesData, viewMode, selectedDate, selectedWeek, selectedMonth]);

  const bestSellingProducts = useMemo(() => {
    if (!activePeriod) return [];

    let filteredOrders = [];
    if (viewMode === 'daily') {
        filteredOrders = orders.filter(order => new Date(order.date).toISOString().slice(0, 10) === activePeriod);
    } else if (viewMode === 'weekly') {
        const startDateString = activePeriod.split(' ')[1].split('/').reverse().join('-');
        const endDateString = activePeriod.split(' ')[3].split('/').reverse().join('-');
        const startDate = new Date(startDateString);
        const endDate = new Date(endDateString);
        endDate.setHours(23, 59, 59, 999);
        filteredOrders = orders.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate >= startDate && orderDate <= endDate;
        });
    } else if (viewMode === 'monthly') {
        const [year, month] = activePeriod.split('-');
        filteredOrders = orders.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate.getFullYear() === parseInt(year) && orderDate.getMonth() + 1 === parseInt(month);
        });
    }

    const productSales = filteredOrders.reduce((acc, order) => {
        order.items.forEach(item => {
            acc[item.name] = (acc[item.name] || 0) + item.quantity;
        });
        return acc;
    }, {});

    return Object.entries(productSales)
        .map(([name, quantity]) => ({ name, quantity }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 10);
  }, [activePeriod, orders, viewMode]);

  const handleViewChange = (mode) => {
    setViewMode(mode);
    setSelectedDate('');
    setSelectedWeek('');
    setSelectedMonth('');
    setActivePeriod(null);
  }

  const handlePeriodClick = (periodKey) => {
    setActivePeriod(periodKey);
  };

  const renderFilter = () => {
    if (viewMode === 'daily') {
        return <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="px-3 py-1.5 border border-slate-300 rounded-lg"/>
    }
    const options = viewMode === 'weekly' ? dateOptions.weekly : dateOptions.monthly;
    return (
        <select value={selectedDate || selectedWeek || selectedMonth} onChange={e => {
            if (viewMode === 'daily') setSelectedDate(e.target.value);
            else if (viewMode === 'weekly') setSelectedWeek(e.target.value);
            else if (viewMode === 'monthly') setSelectedMonth(e.target.value);
        }} className="px-3 py-2 border border-slate-300 rounded-lg">
            <option value="">Chọn {viewMode === 'daily' ? 'Ngày' : viewMode === 'weekly' ? 'Tuần' : 'Tháng'}</option>
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
    );
  }

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Báo cáo</h1>
        <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              {viewMode === 'daily' && (
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setActivePeriod(null);
                  }}
                  className="p-2 border rounded-md bg-white shadow-sm"
                />
              )}
              {viewMode === 'weekly' && (
                <input
                  type="date"
                  value={selectedWeek}
                  onChange={(e) => {
                    setSelectedWeek(e.target.value);
                    setActivePeriod(null);
                  }}
                  className="p-2 border rounded-md bg-white shadow-sm"
                  placeholder="Chọn ngày trong tuần"
                />
              )}
              {viewMode === 'monthly' && (
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => {
                    setSelectedMonth(e.target.value);
                    setActivePeriod(null);
                  }}
                  className="p-2 border rounded-md bg-white shadow-sm"
                />
              )}
            </div>
            <div className="flex items-center p-1 bg-slate-200 rounded-lg space-x-1">
                <button onClick={() => handleViewChange('daily')} className={`px-3 py-1 rounded-md text-sm font-semibold ${viewMode === 'daily' ? 'bg-white shadow' : 'text-slate-600'}`}>Ngày</button>
                <button onClick={() => handleViewChange('weekly')} className={`px-3 py-1 rounded-md text-sm font-semibold ${viewMode === 'weekly' ? 'bg-white shadow' : 'text-slate-600'}`}>Tuần</button>
                <button onClick={() => handleViewChange('monthly')} className={`px-3 py-1 rounded-md text-sm font-semibold ${viewMode === 'monthly' ? 'bg-white shadow' : 'text-slate-600'}`}>Tháng</button>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sales Data Table */}
            <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-4 text-slate-700">
                Doanh thu theo {viewMode === 'daily' ? 'Ngày' : viewMode === 'weekly' ? 'Tuần' : 'Tháng'}
              </h3>
              <div className="overflow-y-auto max-h-96">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="py-2 px-4 text-left font-semibold text-slate-500 uppercase">{viewMode === 'daily' ? 'Ngày' : viewMode === 'weekly' ? 'Tuần' : 'Tháng'}</th>
                      <th className="py-2 px-4 text-right font-semibold text-slate-500 uppercase">Tổng doanh thu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedData.length > 0 ? (
                      displayedData.map((item) => (
                        <tr 
                          key={item.key} 
                          onClick={() => handlePeriodClick(item.key)}
                          className={`cursor-pointer hover:bg-slate-100 ${activePeriod === item.key ? 'bg-blue-100' : ''}`}
                        >
                          <td className="p-3">{item.label}</td>
                          <td className="p-3 text-right font-medium">{item.total.toLocaleString('vi-VN')} VNĐ</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="2" className="p-3 text-center text-slate-500">Không có dữ liệu để hiển thị.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Best Selling Products */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-4 text-slate-700">
                Sản phẩm bán chạy nhất
              </h3>
              <div>
                {bestSellingProducts.length > 0 ? (
                  <ul className="space-y-3">
                    {bestSellingProducts.map((product, index) => (
                      <li key={index} className="flex justify-between items-center text-sm">
                        <span>{index + 1}. {product.name}</span>
                        <span className="font-semibold bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{product.quantity}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-center text-slate-500">
                    {activePeriod ? 'Không có dữ liệu bán chạy cho khoảng thời gian này.' : 'Nhấp vào một dòng trong bảng doanh thu để xem sản phẩm bán chạy.'}
                  </p>
                )}
              </div>
            </div>
        </div>
    </div>
  );
};

export default Reports; 