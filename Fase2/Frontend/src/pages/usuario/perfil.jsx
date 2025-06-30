import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Container, Row, Col, Form, Button, Alert, Spinner, 
  Card, Image, Modal 
} from 'react-bootstrap';
import { FaUser, FaEdit, FaSave, FaTimes, FaCamera, FaArrowLeft } from 'react-icons/fa';
import { usuarioApi } from '../../services/usrApi';

const Perfil = () => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState({
    nombre: '',
    apellido: '',
    cui: '',
    genero: '',
    direccion: '',
    telefono: '',
    fechaNacimiento: '',
    correo: '',
    foto: '',
    dpi: '',
    estado_correo: false
  });
  const [editando, setEditando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const [showConfirmar, setShowConfirmar] = useState(false);
  const [nuevaFoto, setNuevaFoto] = useState(null);
  const [previewFoto, setPreviewFoto] = useState(null);
  const [estadisticas, setEstadisticas] = useState({
    total_aplicaciones: 0,
    veces_finalista: 0,
    aplicaciones_en_proceso: 0
  });

  // Cargar datos del usuario al montar el componente
  useEffect(() => {
    const cargarPerfil = async () => {
      try {
        setCargando(true);
        const response = await usuarioApi.obtenerPerfil();
        
        if (!response.perfil) {
          throw new Error('No se encontraron datos del perfil');
        }

        const perfil = response.perfil;
        
        setUsuario({
          nombre: perfil.datos_personales.nombre,
          apellido: perfil.datos_personales.apellido,
          cui: perfil.datos_personales.cui,
          genero: perfil.datos_personales.genero,
          direccion: perfil.datos_personales.direccion,
          telefono: perfil.informacion_contacto.telefono,
          fechaNacimiento: perfil.datos_personales.fecha_nacimiento,
          correo: perfil.informacion_contacto.correo,
          foto: perfil.documentos.foto_perfil_base64,
          dpi: perfil.documentos.dpi_base64,
          estado_correo: perfil.estado_cuenta.correo_verificado
        });

        setEstadisticas({
          total_aplicaciones: perfil.estadisticas.total_aplicaciones,
          veces_finalista: perfil.estadisticas.veces_finalista,
          aplicaciones_en_proceso: perfil.estadisticas.aplicaciones_en_proceso
        });
        
        // Si hay foto, crear URL para previsualización
        if (perfil.documentos.foto_perfil_base64) {
          setPreviewFoto(`data:image/jpeg;base64,${perfil.documentos.foto_perfil_base64}`);
        }
        
      } catch (err) {
        setError(err.message || 'Error al cargar el perfil');
        if (err.message.includes('401') || err.message.includes('403')) {
          navigate('/login');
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
        // Eliminar el prefijo (data:image/jpeg;base64,) y quedarse solo con el base64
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
        // Convertir a base64
        const fotoBase64 = await convertirImagenABase64(archivo);
        setNuevaFoto(fotoBase64);
        
        // Crear URL temporal para previsualización
        setPreviewFoto(`data:image/jpeg;base64,${fotoBase64}`);
      } catch (error) {
        setError('Error al procesar la imagen');
      }
    }
  };

  // Manejar cambios en los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setUsuario(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Activar modo edición
  const activarEdicion = () => {
    setEditando(true);
  };

  // Cancelar edición
  const cancelarEdicion = () => {
    setEditando(false);
    setNuevaFoto(null);
    setPreviewFoto(usuario.foto ? `data:image/jpeg;base64,${usuario.foto}` : null);
  };

  // Guardar cambios
  const guardarCambios = async () => {
    try {
      setCargando(true);
      setError(null);
      
      // Preparar datos para enviar
      const datosActualizacion = {
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        cui: usuario.cui,
        genero: usuario.genero,
        direccion: usuario.direccion,
        telefono: usuario.telefono,
        fecha_nacimiento: usuario.fechaNacimiento,
        dpi: usuario.dpi
      };
      
      // Si hay una nueva foto, agregarla
      if (nuevaFoto) {
        datosActualizacion.foto = nuevaFoto;
      }
      
      // Llamar a la API
      const response = await usuarioApi.actualizarPerfil(datosActualizacion);
      
      setMensaje('Perfil actualizado correctamente');
      setEditando(false);
      setNuevaFoto(null);
      
      // Actualizar el estado con la respuesta
      if (response.usuario_actualizado) {
        setUsuario(prev => ({
          ...prev,
          nombre: response.usuario_actualizado.nombre,
          apellido: response.usuario_actualizado.apellido,
          cui: response.usuario_actualizado.cui,
          genero: response.usuario_actualizado.genero,
          direccion: response.usuario_actualizado.direccion,
          telefono: response.usuario_actualizado.telefono,
          fechaNacimiento: response.usuario_actualizado.fecha_nacimiento,
          dpi: response.usuario_actualizado.dpi
        }));
        
        // Actualizar la foto si fue modificada
        if (response.archivos_actualizados.foto_actualizada && nuevaFoto) {
          setUsuario(prev => ({ ...prev, foto: nuevaFoto }));
          setPreviewFoto(`data:image/jpeg;base64,${nuevaFoto}`);
        }
      }
      
    } catch (err) {
      setError(err.message || 'Error al actualizar el perfil');
      
      // Manejar errores específicos
      if (err.message.includes('CUI ya está registrado')) {
        setError('El número de CUI ya está registrado por otro usuario');
      } else if (err.message.includes('Formato de fecha inválido')) {
        setError('La fecha de nacimiento debe tener el formato YYYY-MM-DD');
      }
      
    } finally {
      setCargando(false);
      setTimeout(() => setMensaje(null), 5000);
    }
  };

  // Formatear fecha para input date
  const formatFechaInput = (fecha) => {
    if (!fecha) return '';
    return fecha.split('T')[0];
  };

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
                    onClick={() => navigate('/usuario/usr')}
                    title="Volver al menú principal"
                  >
                    <FaArrowLeft className="me-1" /> Volver
                  </Button>
                  <h3 className="m-0">Mi Perfil</h3>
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
              
              {cargando && !editando ? (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" />
                  <p className="mt-3">Cargando perfil...</p>
                </div>
              ) : (
                <>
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
                            <FaUser size={80} className="text-secondary" />
                          </div>
                        )}
                        
                        {editando && (
                          <>
                            <input
                              type="file"
                              id="fotoPerfil"
                              accept="image/*"
                              onChange={handleFotoChange}
                              style={{ display: 'none' }}
                            />
                            <label 
                              htmlFor="fotoPerfil"
                              className="position-absolute bottom-0 end-0 bg-primary rounded-circle p-2 cursor-pointer"
                              style={{ transform: 'translate(-25%, -25%)' }}
                              title="Cambiar foto"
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
                            setPreviewFoto(usuario.foto ? `data:image/jpeg;base64,${usuario.foto}` : null);
                          }}
                        >
                          Eliminar foto
                        </Button>
                      )}
                    </Col>
                    
                    {/* Columna derecha - Datos del usuario */}
                    <Col md={8}>
                      <Form>
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Nombre</Form.Label>
                              <Form.Control
                                type="text"
                                name="nombre"
                                value={usuario.nombre || ''}
                                onChange={handleChange}
                                readOnly={!editando}
                              />
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Apellido</Form.Label>
                              <Form.Control
                                type="text"
                                name="apellido"
                                value={usuario.apellido || ''}
                                onChange={handleChange}
                                readOnly={!editando}
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                        
                        <Form.Group className="mb-3">
                          <Form.Label>Correo electrónico</Form.Label>
                          <Form.Control
                            type="email"
                            value={usuario.correo || ''}
                            readOnly
                            className="bg-light"
                          />
                          {!usuario.estado_correo && (
                            <Form.Text className="text-danger">
                              Correo no verificado. Por favor verifica tu correo electrónico.
                            </Form.Text>
                          )}
                        </Form.Group>
                        
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>CUI</Form.Label>
                              <Form.Control
                                type="text"
                                name="cui"
                                value={usuario.cui || ''}
                                onChange={handleChange}
                                readOnly={!editando}
                              />
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>DPI</Form.Label>
                              <Form.Control
                                type="text"
                                name="dpi"
                                value={usuario.dpi || ''}
                                onChange={handleChange}
                                readOnly={!editando}
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                        
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Género</Form.Label>
                              <Form.Select
                                name="genero"
                                value={usuario.genero || ''}
                                onChange={handleChange}
                                disabled={!editando}
                              >
                                <option value="">Seleccionar...</option>
                                <option value="masculino">Masculino</option>
                                <option value="femenino">Femenino</option>
                                <option value="otro">Otro</option>
                              </Form.Select>
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Fecha de nacimiento</Form.Label>
                              <Form.Control
                                type="date"
                                name="fechaNacimiento"
                                value={formatFechaInput(usuario.fechaNacimiento) || ''}
                                onChange={handleChange}
                                readOnly={!editando}
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                        
                        <Form.Group className="mb-3">
                          <Form.Label>Dirección</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={2}
                            name="direccion"
                            value={usuario.direccion || ''}
                            onChange={handleChange}
                            readOnly={!editando}
                          />
                        </Form.Group>
                        
                        <Form.Group className="mb-3">
                          <Form.Label>Teléfono</Form.Label>
                          <Form.Control
                            type="tel"
                            name="telefono"
                            value={usuario.telefono || ''}
                            onChange={handleChange}
                            readOnly={!editando}
                          />
                        </Form.Group>
                      </Form>
                    </Col>
                  </Row>
                  
                 
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <Modal show={showConfirmar} onHide={() => setShowConfirmar(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirmar cambios</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          ¿Estás seguro de que deseas guardar los cambios en tu perfil?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirmar(false)}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={guardarCambios}>
            Confirmar
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Perfil;