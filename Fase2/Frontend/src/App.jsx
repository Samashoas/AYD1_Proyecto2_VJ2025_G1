import React, { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar';
import LoginAdmin from './pages/admin/loginad';
import LoginUsuario from './pages/usuario/loginusr';
import LoginEmpresa from './pages/empresa/logineps';
import Inicio from './pages/inicio/inicio';
import Usr from './pages/usuario/usr';
import RegisterUsuario from './pages/usuario/registerusr';  
import RegistrarEmpresa from './pages/empresa/registereps'; 
import Eps from './pages/empresa/eps'; 
import PublicarPuesto from './pages/empresa/PublicarPuesto'; // VERIFICAR IMPORTACIÓN
import Adm from './pages/admin/adm'; 
import Haxd from './pages/admin/hash';
import RecuperarPassword from './pages/inicio/usrRecuperarContra';
import CambiarPassword from './pages/inicio/usrCambiarContra';
import RecuperarPasswordEmpresa from './pages/inicio/empRecuperarContra';
import CambiarPasswordEmpresa from './pages/inicio/empCambiarContra';
import Perfil from './pages/usuario/perfil'; // Asegúrate de que este componente exista


function App() {
  const [rol, setRol] = useState('guest');
  const location = useLocation();

  // Rutas donde la NavBar debe estar oculta - CORREGIR RUTA
  const hideNavbarPaths = [
    '/empresa/eps',
    '/empresa/publicar-puesto', // CAMBIAR ESTA LÍNEA (era '/empresa/PublicarPuesto')
    '/usuario/usr',
    '/admin/adm',
  ];

  const showNavbar = !hideNavbarPaths.includes(location.pathname);

  return (
    <div className="app-container">
      {showNavbar && <NavBar rol={rol} setRol={setRol} />}
      
      <Routes>
        <Route path="/loginad" element={<LoginAdmin setRol={setRol} />} />
        <Route path="/loginusr" element={<LoginUsuario setRol={setRol} />} />
        <Route path="/logineps" element={<LoginEmpresa setRol={setRol} />} />
        <Route path="/" element={<Inicio />} />
        <Route path="/usuario/usr" element={<Usr />} />
        <Route path="/usuario/registerusr" element={<RegisterUsuario />} />
        <Route path="/empresa/registereps" element={<RegistrarEmpresa />} />
        <Route path="/empresa/eps" element={<Eps />} />
        <Route path="/empresa/publicar-puesto" element={<PublicarPuesto />} /> {/* CORREGIR RUTA */}
        <Route path="/admin/adm" element={<Adm />} />
        <Route path="/admin/hash" element={<Haxd />} />
        <Route path="/usuario/recuperar-password" element={<RecuperarPassword />} />
        <Route path="/usuario/cambiar-password" element={<CambiarPassword />} />
        <Route path="/empresa/recuperar-password" element={<RecuperarPasswordEmpresa />} />
        <Route path="/empresa/cambiar-password" element={<CambiarPasswordEmpresa />} />
        <Route path="/usuario/perfil" element={<Perfil />} /> {/* Asegúrate de que este componente exista */}
      </Routes>
    </div>
  );
}

export default App;