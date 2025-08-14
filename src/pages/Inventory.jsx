import { useState, useMemo } from 'react';
import MedicineModal from '../components/MedicineModal';
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiChevronUp, FiChevronDown, FiDownload } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { CSVLink } from 'react-csv';

// Reusable hook for sorting (already updated in previous steps, kept for context)
const useSortableData = (items, config = null) => {
  const [sortConfig, setSortConfig] = useState(config);

  const sortedItems = useMemo(() => {
    let sortableItems = [...items];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [items, sortConfig]);

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  return { items: sortedItems, requestSort, sortConfig };
};

// Reusable component for sortable table headers
const SortableHeader = ({ name, label, sortConfig, requestSort, className = '' }) => {
    const isSorted = sortConfig && sortConfig.key === name;
    return (
        <th className={`py-3 px-4 font-semibold text-slate-500 uppercase tracking-wider cursor-pointer ${className}`} onClick={() => requestSort(name)}>
            <div className={`flex items-center ${className.includes('text-right') ? 'justify-end' : ''} ${className.includes('text-center') ? 'justify-center' : ''}`}>
                <span>{label}</span>
                <span className="ml-2 w-4">
                    {isSorted ? (sortConfig.direction === 'ascending' ? <FiChevronUp /> : <FiChevronDown />) : <div className="w-4" />}
                </span>
            </div>
        </th>
    );
};


function Inventory({ medicines, onUpdateMedicines, suppliers }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);

  const categories = useMemo(() => ['all', ...new Set(medicines.map(m => m.category))], [medicines]);

  const handleOpenModal = (medicine = null) => {
    setSelectedMedicine(medicine);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedMedicine(null);
    setIsModalOpen(false);
  };

  const handleSaveMedicine = (formData) => {
    let updatedMedicines;
    if (selectedMedicine) {
      updatedMedicines = medicines.map(med => (med.id === selectedMedicine.id ? { ...med, ...formData, price: Number(formData.price), stock: Number(formData.stock), supplierId: Number(formData.supplierId) } : med));
    } else {
      const newId = medicines.length > 0 ? Math.max(...medicines.map(m => m.id)) + 1 : 1;
      updatedMedicines = [...medicines, { ...formData, id: newId, price: Number(formData.price), stock: Number(formData.stock), supplierId: Number(formData.supplierId) }];
    }
    onUpdateMedicines(updatedMedicines);
    handleCloseModal();
  };
  
  const handleDeleteMedicine = (id) => {
    toast(
      ({ closeToast }) => (
        <div>
          <p className="font-semibold">Bạn có chắc chắn muốn xóa thuốc này?</p>
          <p className="text-sm text-slate-500 mt-1">Hành động này không thể hoàn tác.</p>
          <div className="flex justify-end mt-3 space-x-2">
            <button
              onClick={() => {
                const updatedMedicines = medicines.filter(med => med.id !== id);
                onUpdateMedicines(updatedMedicines);
                toast.success('Đã xóa thuốc thành công.');
                closeToast();
              }}
              className="px-3 py-1 text-sm text-white bg-red-500 rounded hover:bg-red-600"
            >
              Xóa
            </button>
            <button
              onClick={closeToast}
              className="px-3 py-1 text-sm bg-slate-200 rounded hover:bg-slate-300"
            >
              Hủy
            </button>
          </div>
        </div>
      ),
      {
        position: 'top-center',
        autoClose: false,
        closeOnClick: false,
        draggable: false,
      }
    );
  };

  const filteredMedicines = useMemo(() => medicines.filter(med =>
    med.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filterCategory === 'all' || med.category === filterCategory)
  ), [medicines, searchTerm, filterCategory]);
  
  const { items: sortedMedicines, requestSort, sortConfig } = useSortableData(filteredMedicines, { key: 'name', direction: 'ascending' });

  const getStockStatus = (stock) => {
    if (stock === 0) return <span className="px-2 py-1 text-xs font-semibold text-red-800 bg-red-200 rounded-full">Hết hàng</span>;
    if (stock < 10) return <span className="px-2 py-1 text-xs font-semibold text-amber-800 bg-amber-200 rounded-full">Sắp hết</span>;
    return <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-200 rounded-full">Còn hàng</span>;
  };

  const csvHeaders = [
    { label: "ID", key: "id" },
    { label: "Tên thuốc", key: "name" },
    { label: "Loại thuốc", key: "category" },
    { label: "Giá", key: "price" },
    { label: "Tồn kho", key: "stock" },
    { label: "Ngày hết hạn", key: "expiryDate" },
    { label: "ID Nhà cung cấp", key: "supplierId" }
  ];

  return (
    <div>
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-slate-800">Quản lý kho thuốc</h1>
            <button onClick={() => handleOpenModal()} className="flex items-center bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg transition-colors shadow-sm font-semibold">
                <FiPlus className="mr-2"/>
                Thêm thuốc mới
            </button>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="mb-4 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                <div className="relative w-full md:w-1/3">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3"><FiSearch className="text-slate-400" /></span>
                    <input type="text" placeholder="Tìm kiếm thuốc..." className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
                <div className="w-full md:w-1/4">
                    <select className="px-4 py-2 border border-slate-300 rounded-lg w-full" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                        <option value="all">Tất cả loại thuốc</option>
                        {categories.slice(1).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>
                 <CSVLink 
                    data={sortedMedicines} 
                    headers={csvHeaders}
                    filename={"danh-sach-thuoc.csv"}
                    className="flex items-center bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors shadow-sm font-semibold"
                    >
                    <FiDownload className="mr-2"/>
                    Xuất CSV
                </CSVLink>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                <thead>
                    <tr className="border-b border-slate-200">
                        <SortableHeader name="name" label="Tên thuốc" sortConfig={sortConfig} requestSort={requestSort} className="text-left" />
                        <th className="py-3 px-4 text-left font-semibold text-slate-500 uppercase tracking-wider">Loại thuốc</th>
                        <SortableHeader name="price" label="Giá" sortConfig={sortConfig} requestSort={requestSort} className="text-right" />
                        <SortableHeader name="stock" label="Tồn kho" sortConfig={sortConfig} requestSort={requestSort} className="text-center" />
                        <th className="py-3 px-4 text-left font-semibold text-slate-500 uppercase tracking-wider">Trạng thái</th>
                        <th className="py-3 px-4 text-center font-semibold text-slate-500 uppercase tracking-wider">Hành động</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                    {sortedMedicines.map(med => (
                    <tr key={med.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-medium">{med.name}</td>
                        <td className="py-3 px-4 text-slate-600">{med.category}</td>
                        <td className="py-3 px-4 text-right text-slate-600">{med.price.toLocaleString('vi-VN')} đ</td>
                        <td className="py-3 px-4 text-center text-slate-600">{med.stock}</td>
                        <td className="py-3 px-4"><div className="flex justify-start">{getStockStatus(med.stock)}</div></td>
                        <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center space-x-4">
                                <button onClick={() => handleOpenModal(med)} className="text-slate-500 hover:text-primary"><FiEdit size={16} /></button>
                                <button onClick={() => handleDeleteMedicine(med.id)} className="text-slate-500 hover:text-secondary"><FiTrash2 size={16} /></button>
                            </div>
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
        </div>

        {isModalOpen && <MedicineModal medicine={selectedMedicine} onClose={handleCloseModal} onSave={handleSaveMedicine} suppliers={suppliers} />}
    </div>
  );
}

export default Inventory; 