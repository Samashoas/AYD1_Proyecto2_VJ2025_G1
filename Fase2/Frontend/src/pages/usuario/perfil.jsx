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
    estado_correo: true
  });
  const [editando, setEditando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const [showConfirmar, setShowConfirmar] = useState(false);
  const [nuevaFoto, setNuevaFoto] = useState(null);
  const [previewFoto, setPreviewFoto] = useState(null);

  // Cargar datos del usuario al montar el componente
  useEffect(() => {
    const cargarPerfil = async () => {
      try {
        setCargando(true);
        const response = await usuarioApi.obtenerPerfil();
        setUsuario(response.usuario);
        
        // Si hay foto, crear URL para previsualización
        if (response.usuario.foto) {
          setPreviewFoto(`data:image/jpeg;base64,${response.usuario.foto}`);
        }
        
      } catch (err) {
        setError(err.message || 'Error al cargar el perfil');
      } finally {
        setCargando(false);
      }
    };

    cargarPerfil();
  }, []);

  // Manejar cambio de archivo de foto
  const handleFotoChange = (e) => {
    const archivo = e.target.files[0];
    if (archivo) {
      setNuevaFoto(archivo);
      
      // Crear URL temporal para previsualización
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewFoto(reader.result);
      };
      reader.readAsDataURL(archivo);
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
      
      const formData = new FormData();
      
      // Agregar campos modificables
      formData.append('nombre', usuario.nombre);
      formData.append('apellido', usuario.apellido);
      formData.append('cui', usuario.cui);
      formData.append('genero', usuario.genero);
      formData.append('direccion', usuario.direccion);
      formData.append('telefono', usuario.telefono);
      formData.append('fechaNacimiento', usuario.fechaNacimiento);
      formData.append('dpi', usuario.dpi);
      
      // Agregar foto si hay una nueva
      if (nuevaFoto) {
        formData.append('foto', nuevaFoto);
      }
      
      const response = await usuarioApi.actualizarPerfil(formData);
      
      setMensaje('Perfil actualizado correctamente');
      setEditando(false);
      setNuevaFoto(null);
      
      // Actualizar la foto en el estado si se subió una nueva
      if (response.usuario.foto) {
        setUsuario(prev => ({
          ...prev,
          foto: response.usuario.foto
        }));
        setPreviewFoto(`data:image/jpeg;base64,${response.usuario.foto}`);
      }
      
    } catch (err) {
      setError(err.message || 'Error al actualizar el perfil');
    } finally {
      setCargando(false);
      setTimeout(() => setMensaje(null), 5000);
    }
  };

  // Formatear fecha para input date
  const formatFechaInput = (fecha) => {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toISOString().split('T')[0];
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