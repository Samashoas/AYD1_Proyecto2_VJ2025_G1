import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Container, Row, Col, Form, Button, Alert, Spinner, 
  Card, Image, Modal, Badge
} from 'react-bootstrap';
import { FaBuilding, FaEdit, FaSave, FaTimes, FaCamera, FaArrowLeft, FaChartBar } from 'react-icons/fa';
import { empresaAuth, girosNegocio } from '../../services/empresaApi';

const PerfilEmp = () => {
  const navigate = useNavigate();
  
  // Estado inicial basado en la estructura del endpoint
  const [empresa, setEmpresa] = useState({
    id: '',
    nombre: '',
    nit: '',
    correo: '',
    direccion: '',
    telefono: '',
    giro_negocio: {
      id: '',
      tipo: ''
    }
  });

  const [estadisticas, setEstadisticas] = useState({
    empleos_publicados: 0,
    aplicaciones_recibidas: 0,
    finalistas_seleccionados: 0
  });

  const [estadoCuenta, setEstadoCuenta] = useState({
    correo_verificado: false,
    aceptada: false,
    activa: true
  });

  const [fotoBase64, setFotoBase64] = useState('');
  const [editando, setEditando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const [nuevaFoto, setNuevaFoto] = useState(null);
  const [previewFoto, setPreviewFoto] = useState(null);

  // Cargar datos de la empresa al montar el componente
  useEffect(() => {
    const cargarPerfil = async () => {
      try {
        setCargando(true);
        setError(null);
        
        const response = await empresaAuth.obtenerPerfil();
        const { perfil } = response;
        
        // Mapear datos del perfil
        setEmpresa({
          id: perfil.datos_empresa.id,
          nombre: perfil.datos_empresa.nombre,
          nit: perfil.datos_empresa.nit,
          correo: perfil.datos_empresa.correo,
          direccion: perfil.datos_empresa.direccion,
          telefono: perfil.datos_empresa.telefono,
          giro_negocio: {
            id: perfil.datos_empresa.giro_negocio.id,
            tipo: perfil.datos_empresa.giro_negocio.tipo
          }
        });

        setEstadisticas({
          empleos_publicados: perfil.estadisticas.empleos_publicados,
          aplicaciones_recibidas: perfil.estadisticas.aplicaciones_recibidas,
          finalistas_seleccionados: perfil.estadisticas.finalistas_seleccionados
        });

        setEstadoCuenta({
          correo_verificado: perfil.estado_cuenta.correo_verificado,
          aceptada: perfil.estado_cuenta.aceptada,
          activa: perfil.estado_cuenta.activa
        });
        
        // Configurar foto
        const foto = perfil.documentos.foto_instalaciones_base64;
        setFotoBase64(foto);
        if (foto) {
          setPreviewFoto(`data:image/jpeg;base64,${foto}`);
        }
        
      } catch (err) {
        console.error('Error al cargar perfil:', err);
        setError(err.message || 'Error al cargar el perfil');
        if (err.message.includes('401') || err.message.includes('403')) {
          localStorage.removeItem('empresa_token');
          localStorage.removeItem('empresa_data');
          navigate('/logineps');
        }
      } finally {
        setCargando(false);
      }
    };

    cargarPerfil();
  }, [navigate]);

  // Convertir imagen a base64
  const convertirImagenABase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result.split(',')[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // Manejar cambio de archivo de foto
  const handleFotoChange = async (e) => {
    const archivo = e.target.files[0];
    if (archivo) {
      try {
        const fotoBase64 = await convertirImagenABase64(archivo);
        setNuevaFoto(fotoBase64);
        setPreviewFoto(`data:image/jpeg;base64,${fotoBase64}`);
      } catch (error) {
        setError('Error al procesar la imagen');
      }
    }
  };

  // Manejar cambios en los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'giro_negocio_id') {
      const giroSeleccionado = girosNegocio.find(g => g.id.toString() === value);
      setEmpresa(prev => ({
        ...prev,
        giro_negocio: {
          id: parseInt(value),
          tipo: giroSeleccionado ? giroSeleccionado.nombre : ''
        }
      }));
    } else {
      setEmpresa(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Activar modo edición
  const activarEdicion = () => {
    setEditando(true);
  };

  // Cancelar edición
  const cancelarEdicion = () => {
    setEditando(false);
    setNuevaFoto(null);
    setPreviewFoto(fotoBase64 ? `data:image/jpeg;base64,${fotoBase64}` : null);
  };

  // Guardar cambios
  const guardarCambios = async () => {
    try {
      setCargando(true);
      setError(null);
      
      // Preparar datos para enviar
      const datosActualizacion = {
        nombre: empresa.nombre,
        nit: parseInt(empresa.nit),
        direccion: empresa.direccion,
        telefono: empresa.telefono,
        id_GiroNegocio: empresa.giro_negocio.id
      };
      
      // Agregar foto si hay una nueva
      if (nuevaFoto) {
        datosActualizacion.foto = nuevaFoto;
      }
      
      const response = await empresaAuth.actualizarPerfil(datosActualizacion);
      
      setMensaje('Perfil actualizado correctamente');
      setEditando(false);
      
      // Actualizar foto base64 si se cambió
      if (nuevaFoto) {
        setFotoBase64(nuevaFoto);
      }
      setNuevaFoto(null);
      
      // Actualizar datos en localStorage si es necesario
      const empresaData = JSON.parse(localStorage.getItem('empresa_data') || '{}');
      localStorage.setItem('empresa_data', JSON.stringify({
        ...empresaData,
        nombre: empresa.nombre
      }));
      
    } catch (err) {
      console.error('Error al actualizar perfil:', err);
      setError(err.message || 'Error al actualizar el perfil');
      
      if (err.message.includes('NIT ya está registrado')) {
        setError('El número de NIT ya está registrado por otra empresa');
      }
      
    } finally {
      setCargando(false);
      setTimeout(() => setMensaje(null), 5000);
    }
  };

  // Obtener badge para estado de la empresa
  const getEstadoBadge = () => {
    if (!estadoCuenta.aceptada) return 'warning';
    if (!estadoCuenta.activa) return 'danger';
    return 'success';
  };

  // Obtener texto para estado de la empresa
  const getEstadoTexto = () => {
    if (!estadoCuenta.aceptada) return 'Pendiente de aprobación';
    if (!estadoCuenta.activa) return 'Suspendido';
    return 'Activo';
  };

  if (cargando && !editando) {
    return (
      <Container className="my-4">
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Cargando perfil...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="my-4">
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header className="bg-primary text-white">
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center">
                  <Button 
                    variant="light" 
                    size="sm" 
                    className="me-2" 
                    onClick={() => navigate('/empresa/eps')}
                    title="Volver al dashboard"
                  >
                    <FaArrowLeft className="me-1" /> Volver
                  </Button>
                  <h3 className="m-0">Perfil de Empresa</h3>
                </div>
                {!editando ? (
                  <Button variant="light" size="sm" onClick={activarEdicion}>
                    <FaEdit className="me-1" /> Editar
                  </Button>
                ) : (
                  <div>
                    <Button variant="light" size="sm" className="me-2" onClick={guardarCambios} disabled={cargando}>
                      {cargando ? (
                        <Spinner size="sm" animation="border" />
                      ) : (
                        <>
                          <FaSave className="me-1" /> Guardar
                        </>
                      )}
                    </Button>
                    <Button variant="secondary" size="sm" onClick={cancelarEdicion}>
                      <FaTimes className="me-1" /> Cancelar
                    </Button>
                  </div>
                )}
              </div>
            </Card.Header>
            
            <Card.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              {mensaje && <Alert variant="success">{mensaje}</Alert>}
              
              <Row>
                {/* Columna izquierda - Foto de perfil */}
                <Col md={4} className="text-center mb-4 mb-md-0">
                  <div className="position-relative">
                    {previewFoto ? (
                      <Image 
                        src={previewFoto} 
                        roundedCircle 
                        fluid 
                        style={{ width: '200px', height: '200px', objectFit: 'cover' }}
                      />
                    ) : (
                      <div 
                        className="d-flex align-items-center justify-content-center bg-light rounded-circle mx-auto" 
                        style={{ width: '200px', height: '200px' }}
                      >
                        <FaBuilding size={80} className="text-secondary" />
                      </div>
                    )}
                    
                    {editando && (
                      <>
                        <input
                          type="file"
                          id="fotoEmpresa"
                          accept="image/*"
                          onChange={handleFotoChange}
                          style={{ display: 'none' }}
                        />
                        <label 
                          htmlFor="fotoEmpresa"
                          className="position-absolute bottom-0 end-0 bg-primary rounded-circle p-2 cursor-pointer"
                          style={{ transform: 'translate(-25%, -25%)', cursor: 'pointer' }}
                          title="Cambiar logo"
                        >
                          <FaCamera className="text-white" />
                        </label>
                      </>
                    )}
                  </div>
                  
                  {editando && nuevaFoto && (
                    <Button 
                      variant="link" 
                      size="sm" 
                      className="text-danger mt-2"
                      onClick={() => {
                        setNuevaFoto(null);
                        setPreviewFoto(fotoBase64 ? `data:image/jpeg;base64,${fotoBase64}` : null);
                      }}
                    >
                      Restablecer logo
                    </Button>
                  )}
                </Col>
                
                {/* Columna derecha - Datos de la empresa */}
                <Col md={8}>
                  <Form>
                    <Form.Group className="mb-3">
                      <Form.Label>Nombre de la empresa</Form.Label>
                      <Form.Control
                        type="text"
                        name="nombre"
                        value={empresa.nombre || ''}
                        onChange={handleChange}
                        readOnly={!editando}
                      />
                    </Form.Group>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>NIT</Form.Label>
                          <Form.Control
                            type="text"
                            name="nit"
                            value={empresa.nit || ''}
                            onChange={handleChange}
                            readOnly={!editando}
                            maxLength={9}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Giro de negocio</Form.Label>
                          {editando ? (
                            <Form.Select
                              name="giro_negocio_id"
                              value={empresa.giro_negocio.id || ''}
                              onChange={handleChange}
                            >
                              <option value="">Seleccionar giro...</option>
                              {girosNegocio.map(giro => (
                                <option key={giro.id} value={giro.id}>
                                  {giro.nombre}
                                </option>
                              ))}
                            </Form.Select>
                          ) : (
                            <Form.Control
                              type="text"
                              value={empresa.giro_negocio.tipo || 'No especificado'}
                              readOnly
                            />
                          )}
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Correo electrónico</Form.Label>
                      <Form.Control
                        type="email"
                        value={empresa.correo || ''}
                        readOnly
                        className="bg-light"
                      />
                      {!estadoCuenta.correo_verificado && (
                        <Form.Text className="text-danger">
                          Correo no verificado. Por favor verifica tu correo electrónico.
                        </Form.Text>
                      )}
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Dirección</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        name="direccion"
                        value={empresa.direccion || ''}
                        onChange={handleChange}
                        readOnly={!editando}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Teléfono</Form.Label>
                      <Form.Control
                        type="tel"
                        name="telefono"
                        value={empresa.telefono || ''}
                        onChange={handleChange}
                        readOnly={!editando}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Estado</Form.Label>
                      <div>
                        <Badge bg={getEstadoBadge()} className="fs-6">
                          {getEstadoTexto()}
                        </Badge>
                      </div>
                    </Form.Group>
                  </Form>
                </Col>
              </Row>
              
              {/* Estadísticas */}
              <Card className="mt-4">
                <Card.Header className="bg-light">
                  <div className="d-flex align-items-center">
                    <FaChartBar className="me-2" />
                    <h5 className="m-0">Estadísticas</h5>
                  </div>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={4}>
                      <div className="text-center p-3 border rounded bg-light">
                        <h3 className="text-primary">{estadisticas.empleos_publicados}</h3>
                        <p className="mb-0">Empleos publicados</p>
                      </div>
                    </Col>
                    <Col md={4}>
                      <div className="text-center p-3 border rounded bg-light">
                        <h3 className="text-primary">{estadisticas.aplicaciones_recibidas}</h3>
                        <p className="mb-0">Aplicaciones recibidas</p>
                      </div>
                    </Col>
                    <Col md={4}>
                      <div className="text-center p-3 border rounded bg-light">
                        <h3 className="text-primary">{estadisticas.finalistas_seleccionados}</h3>
                        <p className="mb-0">Finalistas seleccionados</p>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default PerfilEmp;