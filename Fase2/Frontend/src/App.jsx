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
import PublicarPuesto from './pages/empresa/PublicarPuesto';
import Adm from './pages/admin/adm'; 
import Haxd from './pages/admin/hash';
import RecuperarPassword from './pages/inicio/usrRecuperarContra';
import CambiarPassword from './pages/inicio/usrCambiarContra';
import RecuperarPasswordEmpresa from './pages/inicio/empRecuperarContra';
import CambiarPasswordEmpresa from './pages/inicio/empCambiarContra';
import Perfil from './pages/usuario/perfil'; 
import Empi from './pages/empresa/perfile'; // Importar el componente de perfil de empresa


function App() {
  const [rol, setRol] = useState('guest');
  const location = useLocation();

  // Rutas donde se debe mostrar la NavBar
  const showNavbarPaths = [
    '/loginad',
    '/loginusr',
    '/logineps',
    '/',
    '/usuario/registerusr',
    '/empresa/registereps',
    '/admin/adm',
    '/admin/hash',
    '/usuario/recuperar-password',
    '/usuario/cambiar-password',
    '/empresa/recuperar-password',
    '/empresa/cambiar-password'
  ];

  const showNavbar = showNavbarPaths.includes(location.pathname);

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
        <Route path="/empresa/publicar-puesto" element={<PublicarPuesto />} />
        <Route path="/admin/adm" element={<Adm />} />
        <Route path="/admin/hash" element={<Haxd />} />
        <Route path="/usuario/recuperar-password" element={<RecuperarPassword />} />
        <Route path="/usuario/cambiar-password" element={<CambiarPassword />} />
        <Route path="/empresa/recuperar-password" element={<RecuperarPasswordEmpresa />} />
        <Route path="/empresa/cambiar-password" element={<CambiarPasswordEmpresa />} />
        <Route path="/usuario/perfil" element={<Perfil />} />
        <Route path="/empresa/perfile" element={<Empi />} /> {/* Ruta para el perfil de empresa */}
        {/* Puedes agregar más rutas aquí según sea necesario */}
        
        
      </Routes>
    </div>
  );
}

export default App;
