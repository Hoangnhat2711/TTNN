import { useState, useMemo, useEffect } from 'react';
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiChevronUp, FiChevronDown, FiX, FiDownload } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { CSVLink } from 'react-csv';

// Reusable components (included for context)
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
function SupplierModal({ supplier, onClose, onSave }) {
    const [formData, setFormData] = useState({ name: '', contactPerson: '', phone: '', email: '', address: '' });
    useEffect(() => {
        if (supplier) setFormData(supplier);
        else setFormData({ name: '', contactPerson: '', phone: '', email: '', address: '' });
    }, [supplier]);
    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleSubmit = (e) => { e.preventDefault(); onSave(formData); };
    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800"><FiX size={24} /></button>
                <h2 className="text-2xl font-bold text-slate-800 mb-6">{supplier ? 'Sửa thông tin' : 'Thêm nhà cung cấp'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" name="name" placeholder="Tên nhà cung cấp" value={formData.name} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm" required />
                    <input type="text" name="contactPerson" placeholder="Người liên hệ" value={formData.contactPerson} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm" required />
                    <input type="tel" name="phone" placeholder="Số điện thoại" value={formData.phone} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm" required />
                    <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm" required />
                    <input type="text" name="address" placeholder="Địa chỉ" value={formData.address} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm" required />
                    <div className="flex justify-end pt-4 space-x-3">
                        <button type="button" onClick={onClose} className="bg-slate-200 text-slate-800 px-5 py-2 rounded-lg hover:bg-slate-300 font-semibold">Hủy</button>
                        <button type="submit" className="bg-blue-500 text-white px-5 py-2 rounded-lg hover:bg-blue-600 font-semibold shadow-sm">Lưu</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function Suppliers({ suppliers, onUpdateSuppliers }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const handleOpenModal = (supplier = null) => { setSelectedSupplier(supplier); setIsModalOpen(true); };
    const handleCloseModal = () => { setSelectedSupplier(null); setIsModalOpen(false); };
    const handleSaveSupplier = (formData) => {
        let updatedSuppliers;
        if (selectedSupplier) {
            updatedSuppliers = suppliers.map(s => (s.id === selectedSupplier.id ? formData : s));
        } else {
            const newId = suppliers.length > 0 ? Math.max(...suppliers.map(s => s.id)) + 1 : 1;
            updatedSuppliers = [...suppliers, { ...formData, id: newId }];
        }
        onUpdateSuppliers(updatedSuppliers);
        handleCloseModal();
        toast.success(selectedSupplier ? 'Đã cập nhật nhà cung cấp!' : 'Đã thêm nhà cung cấp mới!');
    };
    const handleDeleteSupplier = (id) => {
        toast(
          ({ closeToast }) => (
            <div>
              <p className="font-semibold">Bạn có chắc chắn muốn xóa nhà cung cấp này?</p>
              <div className="flex justify-end mt-3 space-x-2">
                <button
                  onClick={() => {
                    onUpdateSuppliers(suppliers.filter(s => s.id !== id));
                    toast.success('Đã xóa nhà cung cấp.');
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
    const filteredSuppliers = useMemo(() => suppliers.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase())), [suppliers, searchTerm]);
    const { items: sortedSuppliers, requestSort, sortConfig } = useSortableData(filteredSuppliers, { key: 'name', direction: 'ascending' });

    const csvHeaders = [
        { label: "ID", key: "id" },
        { label: "Tên nhà cung cấp", key: "name" },
        { label: "Người liên hệ", key: "contactPerson" },
        { label: "Số điện thoại", key: "phone" },
        { label: "Email", key: "email" },
        { label: "Địa chỉ", key: "address" }
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-slate-800">Quản lý nhà cung cấp</h1>
                <button onClick={() => handleOpenModal()} className="flex items-center bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors shadow-sm">
                    <FiPlus className="mr-2" />
                    Thêm mới
                </button>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex justify-between items-center mb-4">
                    <div className="relative w-full md:w-1/3">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                            <FiSearch className="text-slate-400" />
                        </span>
                        <input type="text" placeholder="Tìm nhà cung cấp..." className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    </div>
                     <CSVLink
                        data={sortedSuppliers}
                        headers={csvHeaders}
                        filename={"danh-sach-nha-cung-cap.csv"}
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
                                <SortableHeader name="name" label="Tên nhà cung cấp" sortConfig={sortConfig} requestSort={requestSort} className="text-left" />
                                <SortableHeader name="contactPerson" label="Người liên hệ" sortConfig={sortConfig} requestSort={requestSort} className="text-left" />
                                <th className="py-3 px-4 text-left font-semibold text-slate-500 uppercase tracking-wider">Thông tin liên hệ</th>
                                <th className="py-3 px-4 text-center font-semibold text-slate-500 uppercase tracking-wider">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {sortedSuppliers.map(s => (
                                <tr key={s.id} className="hover:bg-slate-50">
                                    <td className="py-3 px-4 font-medium">{s.name}</td>
                                    <td className="py-3 px-4 text-slate-600">{s.contactPerson}</td>
                                    <td className="py-3 px-4 text-slate-600">
                                        <div>{s.phone}</div>
                                        <div className="text-xs text-slate-500">{s.email}</div>
                                    </td>
                                    <td className="py-3 px-4 text-center">
                                        <div className="flex items-center justify-center space-x-4">
                                            <button onClick={() => handleOpenModal(s)} className="text-slate-500 hover:text-blue-600"><FiEdit size={16} /></button>
                                            <button onClick={() => handleDeleteSupplier(s.id)} className="text-slate-500 hover:text-red-600"><FiTrash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {isModalOpen && (<SupplierModal supplier={selectedSupplier} onClose={handleCloseModal} onSave={handleSaveSupplier} />)}
        </div>
    );
}

export default Suppliers; 