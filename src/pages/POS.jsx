import { useState } from 'react';
import { FiSearch, FiTrash2, FiPlusCircle, FiMinusCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';

function POS({ medicines, onNewOrder }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);

  const addToCart = (medicine) => {
    if (medicine.stock <= 0) return;

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === medicine.id);
      if (existingItem) {
        if (existingItem.quantity >= medicine.stock) return prevCart;
        return prevCart.map(item =>
          item.id === medicine.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...medicine, quantity: 1 }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart(prevCart => {
      const itemToUpdate = prevCart.find(item => item.id === id);
      if (!itemToUpdate) return prevCart;

      const newQuantity = itemToUpdate.quantity + delta;
      
      if (newQuantity <= 0) {
        return prevCart.filter(item => item.id !== id);
      }
      if (newQuantity > itemToUpdate.stock) {
        return prevCart;
      }
      return prevCart.map(item => item.id === id ? { ...item, quantity: newQuantity } : item);
    });
  };
  
  const handleCheckout = () => {
    if (cart.length === 0) return;
    const order = { items: cart, total };
    onNewOrder(order);
    setCart([]);
    toast.success('Thanh toán thành công!');
  };

  const clearCart = () => {
    if (cart.length > 0) {
      toast(
        ({ closeToast }) => (
          <div>
            <p className="font-semibold">Bạn có chắc chắn muốn xóa giỏ hàng?</p>
            <div className="flex justify-end mt-3 space-x-2">
              <button
                onClick={() => {
                  setCart([]);
                  toast.info('Giỏ hàng đã được xóa.');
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
    }
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const filteredMedicines = medicines.filter(med =>
    med.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-[calc(100vh-4rem)]">
      {/* Medicine List */}
      <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="relative mb-4">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <FiSearch className="text-slate-400" />
          </span>
          <input
            type="text"
            placeholder="Tìm kiếm thuốc..."
            className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto h-[calc(100vh-14rem)] pr-2">
          {filteredMedicines.map(med => (
            <div key={med.id} onClick={() => addToCart(med)} 
                 className={`border p-3 rounded-lg transition-all shadow-sm flex flex-col justify-between ${med.stock > 0 ? 'bg-white cursor-pointer hover:border-blue-500 hover:shadow-md' : 'bg-slate-100 opacity-50 cursor-not-allowed'}`}>
              <div>
                <h3 className="font-semibold text-slate-800 text-sm leading-tight">{med.name}</h3>
                <p className={`text-xs mt-1 ${med.stock > 10 ? 'text-slate-400' : 'text-red-500 font-medium'}`}>Tồn kho: {med.stock}</p>
              </div>
              <p className="text-sm text-blue-600 font-bold mt-2 text-right">{med.price.toLocaleString('vi-VN')} đ</p>
            </div>
          ))}
        </div>
      </div>

      {/* Cart */}
      <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col">
        <div className="flex justify-between items-center pb-4 border-b border-slate-200">
            <h2 className="text-xl font-bold text-slate-800">Đơn hàng hiện tại</h2>
            <button onClick={clearCart} className="text-slate-500 hover:text-red-600 disabled:opacity-50" disabled={cart.length === 0}>
                <FiTrash2 size={20} />
            </button>
        </div>
        <div className="flex-grow overflow-y-auto my-4 -mr-3 pr-3 space-y-3">
          {cart.length === 0 ? (
            <p className="text-slate-400 text-center mt-20">Chưa có sản phẩm nào trong giỏ hàng.</p>
          ) : (
              cart.map(item => (
                <div key={item.id} className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
                  <div className="w-2/5">
                    <p className="font-semibold text-slate-800 text-sm truncate">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.price.toLocaleString('vi-VN')} đ</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button onClick={() => updateQuantity(item.id, -1)} className="text-slate-500 hover:text-red-600"><FiMinusCircle /></button>
                    <span className="w-6 text-center font-medium">{item.quantity}</span>
                     <button onClick={() => updateQuantity(item.id, 1)} className="text-slate-500 hover:text-blue-600"><FiPlusCircle /></button>
                  </div>
                  <p className="w-1/4 text-right font-semibold text-sm">{(item.price * item.quantity).toLocaleString('vi-VN')} đ</p>
                </div>
              ))
          )}
        </div>
        <div className="mt-auto pt-4 border-t border-slate-200">
          <div className="flex justify-between font-bold text-slate-800 text-lg mb-4">
            <span>Tổng cộng:</span>
            <span>{total.toLocaleString('vi-VN')} đ</span>
          </div>
          <button onClick={handleCheckout} className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors disabled:bg-slate-400 font-bold text-lg shadow-sm" disabled={cart.length === 0}>
            Thanh toán
          </button>
        </div>
      </div>
    </div>
  );
}

export default POS; 