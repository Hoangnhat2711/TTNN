import { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';

function MedicineModal({ medicine, onClose, onSave, suppliers }) {
  const [formData, setFormData] = useState({
    name: '', category: '', price: '', stock: '', expiryDate: '', supplierId: ''
  });

  useEffect(() => {
    if (medicine) {
      setFormData({ ...medicine, expiryDate: medicine.expiryDate.split('T')[0] });
    } else {
      setFormData({
        name: '', category: '', price: '', stock: '', expiryDate: '',
        supplierId: suppliers.length > 0 ? suppliers[0].id : ''
      });
    }
  }, [medicine, suppliers]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800">
            <FiX size={24} />
        </button>
        <h2 className="text-2xl font-bold text-slate-800 mb-6">{medicine ? 'Sửa thông tin thuốc' : 'Thêm thuốc mới'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-600">Tên thuốc</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600">Loại thuốc</label>
              <input type="text" name="category" value={formData.category} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
             <div>
                <label className="block text-sm font-medium text-slate-600">Nhà cung cấp</label>
                <select name="supplierId" value={formData.supplierId} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600">Giá</label>
                <input type="number" name="price" value={formData.price} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600">Tồn kho</label>
                <input type="number" name="stock" value={formData.stock} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600">Hạn sử dụng</label>
              <input type="date" name="expiryDate" value={formData.expiryDate} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
          <div className="flex justify-end mt-8 space-x-3">
            <button type="button" onClick={onClose} className="bg-slate-200 text-slate-800 px-5 py-2 rounded-lg hover:bg-slate-300 transition-colors font-semibold">Hủy</button>
            <button type="submit" className="bg-blue-500 text-white px-5 py-2 rounded-lg hover:bg-blue-600 transition-colors font-semibold shadow-sm">Lưu</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MedicineModal; 