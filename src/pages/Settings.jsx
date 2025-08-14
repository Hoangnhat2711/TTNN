import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

function Settings({ settings, onUpdateSettings }) {
    const [formData, setFormData] = useState(settings);

    useEffect(() => {
        setFormData(settings);
    }, [settings]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onUpdateSettings(formData);
        toast.success('Đã lưu cài đặt thành công!');
    };

  return (
    <div>
        <h1 className="text-3xl font-bold text-slate-800 mb-6">Cài đặt nhà thuốc</h1>
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 max-w-2xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="pharmacyName" className="block text-sm font-medium text-slate-600">Tên nhà thuốc</label>
                    <input type="text" id="pharmacyName" name="pharmacyName" value={formData.pharmacyName} onChange={handleChange} className="mt-1 block w-full px-4 py-2 border border-slate-300 rounded-lg shadow-sm"/>
                </div>
                <div>
                    <label htmlFor="address" className="block text-sm font-medium text-slate-600">Địa chỉ</label>
                    <input type="text" id="address" name="address" value={formData.address} onChange={handleChange} className="mt-1 block w-full px-4 py-2 border border-slate-300 rounded-lg shadow-sm"/>
                </div>
                <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-slate-600">Số điện thoại</label>
                    <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} className="mt-1 block w-full px-4 py-2 border border-slate-300 rounded-lg shadow-sm"/>
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-600">Email</label>
                    <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} className="mt-1 block w-full px-4 py-2 border border-slate-300 rounded-lg shadow-sm"/>
                </div>
                <div className="flex justify-end items-center pt-4">
                    <button type="submit" className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors font-semibold shadow-sm">Lưu thay đổi</button>
                </div>
            </form>
        </div>
    </div>
  );
}

export default Settings; 