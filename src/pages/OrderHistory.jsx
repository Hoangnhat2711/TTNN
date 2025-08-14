import { useState, useMemo, useRef } from 'react';
import { FiEye, FiChevronUp, FiChevronDown, FiX, FiPrinter, FiDownload } from 'react-icons/fi';
import { useReactToPrint } from 'react-to-print';
import PrintableInvoice from '../components/PrintableInvoice';
import { CSVLink } from 'react-csv';

// Reusable sorting hook and header component
const useSortableData = (items, config = null) => {
    const [sortConfig, setSortConfig] = useState(config);
    const sortedItems = useMemo(() => {
      let sortableItems = [...items];
      if (sortConfig !== null) {
        sortableItems.sort((a, b) => {
          if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'ascending' ? -1 : 1;
          if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'ascending' ? 1 : -1;
          return 0;
        });
      }
      return sortableItems;
    }, [items, sortConfig]);
    const requestSort = (key) => {
      let direction = 'ascending';
      if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') direction = 'descending';
      setSortConfig({ key, direction });
    };
    return { items: sortedItems, requestSort, sortConfig };
};
const SortableHeader = ({ name, label, sortConfig, requestSort, className = '' }) => {
    const isSorted = sortConfig && sortConfig.key === name;
    return (
        <th className={`py-3 px-4 font-semibold text-slate-500 uppercase tracking-wider cursor-pointer ${className}`} onClick={() => requestSort(name)}>
            <div className={`flex items-center ${className.includes('text-right') ? 'justify-end' : ''}`}>
                <span>{label}</span>
                <span className="ml-2 w-4">{isSorted ? (sortConfig.direction === 'ascending' ? <FiChevronUp /> : <FiChevronDown />) : <div className="w-4" />}</span>
            </div>
        </th>
    );
};

function OrderHistory({ orders, settings }) {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filterDate, setFilterDate] = useState({ start: '', end: '' });
  const invoiceRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => invoiceRef.current,
    documentTitle: `HoaDon-${selectedOrder?.id}`,
  });

  const filteredOrders = useMemo(() => orders.filter(order => {
    const orderDate = new Date(order.date);
    const startDate = filterDate.start ? new Date(filterDate.start) : null;
    const endDate = filterDate.end ? new Date(filterDate.end) : null;
    if (startDate) startDate.setHours(0, 0, 0, 0);
    if (endDate) endDate.setHours(23, 59, 59, 999);
    if (startDate && orderDate < startDate) return false;
    if (endDate && orderDate > endDate) return false;
    return true;
  }), [orders, filterDate]);
  
  const { items: sortedOrders, requestSort, sortConfig } = useSortableData(filteredOrders, { key: 'date', direction: 'descending' });

  const csvHeaders = [
      { label: "ID Đơn hàng", key: "id" },
      { label: "Ngày tạo", key: "date" },
      { label: "Số lượng mặt hàng", key: "itemCount" },
      { label: "Tổng tiền", key: "total" }
  ];

  const csvData = sortedOrders.map(order => ({
      ...order,
      itemCount: order.items.length
  }));

  return (
    <div>
        <h1 className="text-3xl font-bold text-slate-800 mb-6">Lịch sử đơn hàng</h1>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="mb-4 flex items-center space-x-4">
                <div className="flex-1">
                    <label className="text-sm font-medium text-slate-600">Từ ngày</label>
                    <input type="date" value={filterDate.start} onChange={(e) => setFilterDate({ ...filterDate, start: e.target.value })} className="mt-1 px-4 py-2 border border-slate-300 rounded-lg w-full"/>
                </div>
                <div className="flex-1">
                    <label className="text-sm font-medium text-slate-600">Đến ngày</label>
                    <input type="date" value={filterDate.end} onChange={(e) => setFilterDate({ ...filterDate, end: e.target.value })} className="mt-1 px-4 py-2 border border-slate-300 rounded-lg w-full"/>
                </div>
                 <CSVLink
                    data={csvData}
                    headers={csvHeaders}
                    filename={"lich-su-don-hang.csv"}
                    className="flex items-center self-end bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors shadow-sm font-semibold"
                    >
                    <FiDownload className="mr-2"/>
                    Xuất CSV
                </CSVLink>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                <thead>
                    <tr className="border-b border-slate-200">
                        <th className="py-3 px-4 text-left font-semibold text-slate-500 uppercase tracking-wider">ID</th>
                        <SortableHeader name="date" label="Ngày tạo" sortConfig={sortConfig} requestSort={requestSort} className="text-left" />
                        <th className="py-3 px-4 text-center font-semibold text-slate-500 uppercase tracking-wider">Số mặt hàng</th>
                        <SortableHeader name="total" label="Tổng tiền" sortConfig={sortConfig} requestSort={requestSort} className="text-right" />
                        <th className="py-3 px-4 text-center font-semibold text-slate-500 uppercase tracking-wider">Hành động</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                    {sortedOrders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-medium text-blue-600">#{order.id}</td>
                        <td className="py-3 px-4 text-slate-600">{new Date(order.date).toLocaleString('vi-VN')}</td>
                        <td className="py-3 px-4 text-center text-slate-600">{order.items.length}</td>
                        <td className="py-3 px-4 text-right font-semibold">{order.total.toLocaleString('vi-VN')} đ</td>
                        <td className="py-3 px-4 text-center">
                            <button onClick={() => setSelectedOrder(order)} className="text-slate-500 hover:text-blue-600"><FiEye size={16}/></button>
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
        </div>
        {selectedOrder && (
            <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4">
                <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-2xl relative">
                    <button onClick={() => setSelectedOrder(null)} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800"><FiX size={24} /></button>
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-2">Chi tiết đơn hàng #{selectedOrder.id}</h2>
                        <p className="text-sm text-slate-500 mb-6">Ngày: {new Date(selectedOrder.date).toLocaleString('vi-VN')}</p>
                      </div>
                      <button onClick={handlePrint} className="flex items-center bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors shadow-sm font-semibold">
                          <FiPrinter className="mr-2"/>
                          In hóa đơn
                      </button>
                    </div>
                    <div className="overflow-y-auto max-h-80 pr-2 -mr-2">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="border-b-2 border-slate-200">
                                    <th className="py-2 px-4 text-left font-semibold text-slate-500">Sản phẩm</th>
                                    <th className="py-2 px-4 text-center font-semibold text-slate-500">Số lượng</th>
                                    <th className="py-2 px-4 text-right font-semibold text-slate-500">Đơn giá</th>
                                    <th className="py-2 px-4 text-right font-semibold text-slate-500">Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {selectedOrder.items.map(item => (
                                <tr key={item.id}>
                                    <td className="py-2 px-4 font-medium">{item.name}</td>
                                    <td className="py-2 px-4 text-center">{item.quantity}</td>
                                    <td className="py-2 px-4 text-right">{item.price.toLocaleString('vi-VN')} đ</td>
                                    <td className="py-2 px-4 text-right font-semibold">{(item.price * item.quantity).toLocaleString('vi-VN')} đ</td>
                                </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
                        <h3 className="text-lg font-bold">Tổng cộng: {selectedOrder.total.toLocaleString('vi-VN')} đ</h3>
                    </div>
                    <div style={{ display: 'none' }}>
                        <PrintableInvoice ref={invoiceRef} order={selectedOrder} settings={settings} />
                    </div>
                </div>
            </div>
        )}
    </div>
  );
}

export default OrderHistory; 