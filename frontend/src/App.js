import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from './Common/Home';
import Login from './Auth/Login';
import Signup from './Auth/Signup';
import RegisterMedicine from './Common/RegisterMedicine';
import QrSets from './Common/QrSets';
import MedicalShopRegister from './Common/MedicalShopRegister';
import PrivateRoutes from './Common/PrivateRoutes';
import VerifyUsers from './Auth/VerifyUsers';


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Login />} />
        <Route path='/signup' element={<Signup />} />

        {/* Protected Routes */}
        <Route element={<PrivateRoutes />}>
          <Route path='/home' element={<Home />} />
          <Route path="/addmed" element={<RegisterMedicine />} />
          <Route path="/qrpage" element={<QrSets />} />
          <Route path="/addshop" element={<MedicalShopRegister />} />
          <Route path="/verify-users" element={<VerifyUsers />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
