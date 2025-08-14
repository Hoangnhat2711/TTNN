import React from 'react';

const PrintableInvoice = React.forwardRef(({ order, settings }, ref) => {
  if (!order) return null;

  return (
    <div ref={ref} className="p-8 font-sans text-sm text-gray-800">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold">{settings.pharmacyName}</h1>
          <p>{settings.address}</p>
          <p>ĐT: {settings.phone}</p>
          <p>Email: {settings.email}</p>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-semibold text-gray-600">HÓA ĐƠN BÁN LẺ</h2>
          <p className="mt-1">Mã HĐ: #{String(order.id).padStart(6, '0')}</p>
          <p>Ngày: {new Date(order.date).toLocaleString('vi-VN')}</p>
        </div>
      </div>
      
      <div className="mb-8">
        <h3 className="font-bold border-b pb-1 mb-2">Thông tin khách hàng:</h3>
        <p>Khách hàng lẻ</p>
      </div>

      <table className="min-w-full mb-8">
        <thead>
          <tr className="border-b-2 border-gray-400">
            <th className="py-2 px-1 text-left font-bold uppercase tracking-wider">STT</th>
            <th className="py-2 px-4 text-left font-bold uppercase tracking-wider">Sản phẩm</th>
            <th className="py-2 px-4 text-center font-bold uppercase tracking-wider">SL</th>
            <th className="py-2 px-4 text-right font-bold uppercase tracking-wider">Đơn giá</th>
            <th className="py-2 px-4 text-right font-bold uppercase tracking-wider">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, index) => (
            <tr key={item.id} className="border-b">
              <td className="py-2 px-1 text-center">{index + 1}</td>
              <td className="py-2 px-4">{item.name}</td>
              <td className="py-2 px-4 text-center">{item.quantity}</td>
              <td className="py-2 px-4 text-right">{item.price.toLocaleString('vi-VN')}</td>
              <td className="py-2 px-4 text-right font-medium">{(item.price * item.quantity).toLocaleString('vi-VN')}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end">
        <div className="w-1/2">
            <div className="flex justify-between py-1">
                <span className="font-medium">Tổng tiền hàng:</span>
                <span>{order.total.toLocaleString('vi-VN')} đ</span>
            </div>
            <div className="flex justify-between py-1 border-t mt-2 pt-2">
                <span className="font-bold text-lg">TỔNG CỘNG:</span>
                <span className="font-bold text-lg">{order.total.toLocaleString('vi-VN')} đ</span>
            </div>
        </div>
      </div>

      <div className="text-center mt-12">
        <p>Cảm ơn quý khách và hẹn gặp lại!</p>
        <p className="text-xs text-gray-500">Đây là hóa đơn điện tử, không phải hóa đơn GTGT.</p>
      </div>
    </div>
  );
});

export default PrintableInvoice; 