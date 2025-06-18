import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom'; // Quitamos BrowserRouter
import NavBar from './components/NavBar';
import LoginAdmin from './pages/admin/loginad';
import LoginUsuario from './pages/usuario/loginusr';
import LoginEmpresa from './pages/empresa/logineps';
import Inicio from './pages/inicio/inicio';

function App() {
  const [rol, setRol] = useState('guest');
  
  return (
    // Eliminamos <Router> porque ya está en main.jsx
    <>
      
      <Routes>
        <Route path="/loginad" element={<LoginAdmin />} />
        <Route path="/loginusr" element={<LoginUsuario />} />
        <Route path="/logineps" element={<LoginEmpresa />} />
        <Route path="/" element={<Inicio rol={rol} setRol={setRol} />} />
      </Routes>
    </>
  );
}

export default App;