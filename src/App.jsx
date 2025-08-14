import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import POS from './pages/POS';
import OrderHistory from './pages/OrderHistory';
import Reports from './pages/Reports';
import Suppliers from './pages/Suppliers';
import Settings from './pages/Settings';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


import initialMedicines from './data/medicines.json';
import initialOrders from './data/new_orders.json';
import initialSuppliers from './data/suppliers.json';
import initialSettings from './data/settings.json';

function App() {
  const [medicines, setMedicines] = useState(initialMedicines);
  const [orders, setOrders] = useState(initialOrders);
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [settings, setSettings] = useState(initialSettings);

  const handleUpdateMedicines = (updatedMedicines) => {
    setMedicines(updatedMedicines);
  };
  
  const handleUpdateSuppliers = (updatedSuppliers) => {
    setSuppliers(updatedSuppliers);
  };
  
  const handleUpdateSettings = (updatedSettings) => {
    setSettings(updatedSettings);
  };

  const handleNewOrder = (order) => {
    const newOrder = {
      ...order,
      id: orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1,
      date: new Date().toISOString(),
    };
    setOrders([...orders, newOrder]);

    // Update stock
    const newMedicines = [...medicines];
    order.items.forEach(item => {
      const medIndex = newMedicines.findIndex(med => med.id === item.id);
      if (medIndex !== -1) {
        newMedicines[medIndex].stock -= item.quantity;
      }
    });
    setMedicines(newMedicines);
  };

  return (
    <Router>
      <div className="flex">
        <Sidebar settings={settings}/>
        <main className="flex-1 p-8 bg-gray-50 min-h-screen">
          <Routes>
            <Route path="/" element={<Dashboard orders={orders} medicines={medicines} />} />
            <Route path="/inventory" element={<Inventory medicines={medicines} onUpdateMedicines={handleUpdateMedicines} suppliers={suppliers} />} />
            <Route path="/pos" element={<POS medicines={medicines} onNewOrder={handleNewOrder} />} />
            <Route path="/orders" element={<OrderHistory orders={orders} settings={settings} />} />
            <Route path="/reports" element={<Reports orders={orders} />} />
            <Route path="/suppliers" element={<Suppliers suppliers={suppliers} onUpdateSuppliers={handleUpdateSuppliers} />} />
            <Route path="/settings" element={<Settings settings={settings} onUpdateSettings={handleUpdateSettings} />} />
          </Routes>
        </main>
        <ToastContainer
          position="bottom-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </div>
    </Router>
  )
}

export default App 