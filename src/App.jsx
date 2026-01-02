import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Dashboard from './pages/Dashboard';
import Navbar from './components/Navbar';
import AddMeds from './pages/AddMeds';
import Inventory from './pages/Inventory';
import BillProcess from './pages/BillProcess';
import Setting from './pages/Setting';
import Billing from './pages/Billing';

function App() {
  return (
    <div className='min-h-screen bg-[#F3F4F6]'>
      <Navbar/>
      <Toaster 
        position="top-right" 
        reverseOrder={false} 
        containerClassName="no-print" 
      />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/add-meds" element={<AddMeds />} />
        <Route path='/inventory' element={<Inventory/>}/>
        <Route path="/bill-process" element={<BillProcess />} />
        <Route path='/setting' element={<Setting/>}/>
        <Route path="/billing" element={<Billing />} />

      </Routes>
    </div>
  );
}

export default App;