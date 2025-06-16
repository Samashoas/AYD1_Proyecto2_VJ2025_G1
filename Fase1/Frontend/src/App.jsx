import React, { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Inicio from './pages/inicio/inicio'

function App() {
  const [rol, setRol] = useState('guest') // Estado para controlar el rol

  return (
    <Routes>
      <Route path="/" element={<Inicio rol={rol} setRol={setRol} />} />
      {/* Aquí agregarás después tus otras rutas */}
    </Routes>
  )
}

export default App