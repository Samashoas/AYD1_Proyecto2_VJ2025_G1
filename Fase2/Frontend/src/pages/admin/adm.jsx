import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PeopleFill, Building, CheckCircle, XCircle, List, FileEarmarkBarGraph, Gear, BoxArrowRight, Envelope, Telephone, GeoAlt, Briefcase, PersonX, ExclamationTriangle, StarFill, Star, PencilSquare, Eye, EyeFill, Shield } from 'react-bootstrap-icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { empresasApi, usuariosApi, reportesApi } from '../../services/adminApi';
import { Modal, Button as BootstrapButton, Spinner, Alert, Card, Row, Col, Form, Badge, InputGroup, Table, Image } from 'react-bootstrap';
import { FaUser, FaBuilding, FaCamera, FaSave, FaTimes } from 'react-icons/fa';

// Giros de negocio (catálogo completo)
const girosNegocio = [
  { id: 1, nombre: 'Tecnología' },
  { id: 2, nombre: 'Comercio' },
  { id: 3, nombre: 'Servicios' },
  { id: 4, nombre: 'Manufactura' },
  { id: 5, nombre: 'Construcción' },
  { id: 6, nombre: 'Salud' },
  { id: 7, nombre: 'Educación' },
  { id: 8, nombre: 'Finanzas' },
  { id: 9, nombre: 'Turismo' },
  { id: 10, nombre: 'Agricultura' }
];

const ActionButton = ({ icon: Icon, label, variant = 'primary', onClick, disabled = false, size = 'sm' }) => (
  <button 
    className={`btn btn-${variant} btn-${size} d-flex align-items-center me-2`}
    onClick={onClick}
    disabled={disabled}
  >
    <Icon className="me-1" /> {label}
  </button>
);

// Modal de confirmación
const ConfirmModal = ({ show, title, message, onConfirm, onCancel, confirmVariant = 'danger' }) => (
  <Modal show={show} onHide={onCancel} centered>
    <Modal.Header closeButton>
      <Modal.Title className="d-flex align-items-center">
        <ExclamationTriangle className="me-2 text-warning" />
        {title}
      </Modal.Title>
    </Modal.Header>
    <Modal.Body>
      <p>{message}</p>
    </Modal.Body>
    <Modal.Footer>
      <BootstrapButton variant="secondary" onClick={onCancel}>
        Cancelar
      </BootstrapButton>
      <BootstrapButton variant={confirmVariant} onClick={onConfirm}>
        Confirmar
      </BootstrapButton>
    </Modal.Footer>
  </Modal>
);

// Modal para ver imagen de empresa
const ImageModal = ({ show, onHide, imageUrl, empresaNombre }) => (
  <Modal show={show} onHide={onHide} size="lg" centered>
    <Modal.Header closeButton>
      <Modal.Title>Instalaciones de {empresaNombre}</Modal.Title>
    </Modal.Header>
    <Modal.Body className="text-center">
      {imageUrl ? (
        <img 
          src={imageUrl} 
          alt={`Instalaciones de ${empresaNombre}`}
          className="img-fluid rounded"
          style={{ maxHeight: '500px', width: 'auto' }}
        />
      ) : (
        <div className="py-5">
          <p className="text-muted">No hay imagen disponible</p>
        </div>
      )}
    </Modal.Body>
  </Modal>
);

// Modal completo para editar empresa (similar al perfil de empresa)
const EditEmpresaModal = ({ show, onHide, empresa, onSave, adminToken }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    nit: '',
    direccion: '',
    telefono: '',
    giro_negocio_id: '',
    giro_negocio_tipo: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [nuevaFoto, setNuevaFoto] = useState(null);
  const [previewFoto, setPreviewFoto] = useState(null);
  const [fotoOriginal, setFotoOriginal] = useState('');

  useEffect(() => {
    if (empresa && show) {
      cargarDatosCompletos();
    }
  }, [empresa, show]);

  const cargarDatosCompletos = async () => {
    try {
      setLoading(true);
      // Cargar datos completos de la empresa incluyendo la foto
      const response = await empresasApi.obtenerPerfilCompleto(adminToken, empresa.id);
      const perfilCompleto = response.empresa;
      
      setFormData({
        nombre: perfilCompleto.nombre || '',
        nit: perfilCompleto.nit || '',
        direccion: perfilCompleto.direccion || '',
        telefono: perfilCompleto.telefono || '',
        giro_negocio_id: perfilCompleto.giro_negocio?.id || '',
        giro_negocio_tipo: perfilCompleto.giro_negocio?.tipo || ''
      });

      // Configurar foto
      const foto = perfilCompleto.foto_instalaciones_base64;
      setFotoOriginal(foto);
      if (foto) {
        setPreviewFoto(`data:image/jpeg;base64,${foto}`);
      }
    } catch (err) {
      setError('Error al cargar los datos completos de la empresa');
    } finally {
      setLoading(false);
    }
  };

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'giro_negocio_id') {
      const giroSeleccionado = girosNegocio.find(g => g.id.toString() === value);
      setFormData(prev => ({
        ...prev,
        giro_negocio_id: value,
        giro_negocio_tipo: giroSeleccionado ? giroSeleccionado.nombre : ''
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const datosActualizacion = {
        nombre: formData.nombre,
        nit: parseInt(formData.nit),
        direccion: formData.direccion,
        telefono: formData.telefono,
        id_GiroNegocio: parseInt(formData.giro_negocio_id)
      };

      // Agregar foto si hay una nueva
      if (nuevaFoto) {
        datosActualizacion.foto = nuevaFoto;
      }

      await onSave(empresa.id, datosActualizacion);
      onHide();
    } catch (err) {
      setError(err.message || 'Error al actualizar la empresa');
    } finally {
      setLoading(false);
    }
  };

  const resetearFoto = () => {
    setNuevaFoto(null);
    setPreviewFoto(fotoOriginal ? `data:image/jpeg;base64,${fotoOriginal}` : null);
  };

  return (
    <Modal show={show} onHide={onHide} size="xl" centered>
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center">
          <FaBuilding className="me-2" />
          Editar Empresa: {empresa?.nombre}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          {loading && !formData.nombre ? (
            <div className="text-center py-4">
              <Spinner animation="border" />
              <p className="mt-2">Cargando datos de la empresa...</p>
            </div>
          ) : (
            <Row>
              {/* Columna izquierda - Foto */}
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
                  
                  <input
                    type="file"
                    id="fotoEmpresaAdmin"
                    accept="image/*"
                    onChange={handleFotoChange}
                    style={{ display: 'none' }}
                  />
                  <label 
                    htmlFor="fotoEmpresaAdmin"
                    className="position-absolute bottom-0 end-0 bg-primary rounded-circle p-2 cursor-pointer"
                    style={{ transform: 'translate(-25%, -25%)', cursor: 'pointer' }}
                    title="Cambiar logo"
                  >
                    <FaCamera className="text-white" />
                  </label>
                </div>
                
                {nuevaFoto && (
                  <BootstrapButton 
                    variant="link" 
                    size="sm" 
                    className="text-danger mt-2"
                    onClick={resetearFoto}
                  >
                    Restablecer logo
                  </BootstrapButton>
                )}
              </Col>
              
              {/* Columna derecha - Datos */}
              <Col md={8}>
                <Form.Group className="mb-3">
                  <Form.Label>Nombre de la empresa</Form.Label>
                  <Form.Control
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>NIT</Form.Label>
                      <Form.Control
                        type="text"
                        name="nit"
                        value={formData.nit}
                        onChange={handleChange}
                        required
                        maxLength={9}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Giro de negocio</Form.Label>
                      <Form.Select
                        name="giro_negocio_id"
                        value={formData.giro_negocio_id}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Seleccionar giro...</option>
                        {girosNegocio.map(giro => (
                          <option key={giro.id} value={giro.id}>
                            {giro.nombre}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
                
                <Form.Group className="mb-3">
                  <Form.Label>Dirección</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    name="direccion"
                    value={formData.direccion}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Teléfono</Form.Label>
                  <Form.Control
                    type="tel"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Correo electrónico</Form.Label>
                  <Form.Control
                    type="email"
                    value={empresa?.correo || ''}
                    readOnly
                    className="bg-light"
                  />
                  <Form.Text className="text-muted">
                    El correo electrónico no se puede modificar
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>
          )}
        </Modal.Body>
        
        <Modal.Footer>
          <BootstrapButton variant="secondary" onClick={onHide} disabled={loading}>
            <FaTimes className="me-1" /> Cancelar
          </BootstrapButton>
          <BootstrapButton variant="primary" type="submit" disabled={loading}>
            {loading ? (
              <Spinner size="sm" animation="border" className="me-1" />
            ) : (
              <FaSave className="me-1" />
            )}
            Guardar Cambios
          </BootstrapButton>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

// Modal completo para editar usuario (similar al perfil de usuario)
const EditUsuarioModal = ({ show, onHide, usuario, onSave, adminToken }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    cui: '',
    telefono: '',
    genero: '',
    direccion: '',
    fecha_nacimiento: '',
    dpi: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [nuevaFoto, setNuevaFoto] = useState(null);
  const [previewFoto, setPreviewFoto] = useState(null);
  const [fotoOriginal, setFotoOriginal] = useState('');

  useEffect(() => {
    if (usuario && show) {
      cargarDatosCompletos();
    }
  }, [usuario, show]);

  const cargarDatosCompletos = async () => {
    try {
      setLoading(true);
      // Cargar datos completos del usuario incluyendo la foto
      const response = await usuariosApi.obtenerPerfilCompleto(adminToken, usuario.id);
      const perfilCompleto = response.usuario;
      
      setFormData({
        nombre: perfilCompleto.nombre || '',
        apellido: perfilCompleto.apellido || '',
        cui: perfilCompleto.cui || '',
        telefono: perfilCompleto.telefono || '',
        genero: perfilCompleto.genero || '',
        direccion: perfilCompleto.direccion || '',
        fecha_nacimiento: formatFechaInput(perfilCompleto.fecha_nacimiento) || '',
        dpi: perfilCompleto.dpi || ''
      });

      // Configurar foto
      const foto = perfilCompleto.foto_perfil_base64;
      setFotoOriginal(foto);
      if (foto) {
        setPreviewFoto(`data:image/jpeg;base64,${foto}`);
      }
    } catch (err) {
      setError('Error al cargar los datos completos del usuario');
    } finally {
      setLoading(false);
    }
  };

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatFechaInput = (fecha) => {
    if (!fecha) return '';
    return fecha.split('T')[0];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const datosActualizacion = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        cui: formData.cui,
        genero: formData.genero,
        direccion: formData.direccion,
        telefono: formData.telefono,
        fecha_nacimiento: formData.fecha_nacimiento,
        dpi: formData.dpi
      };

      // Agregar foto si hay una nueva
      if (nuevaFoto) {
        datosActualizacion.foto = nuevaFoto;
      }

      await onSave(usuario.id, datosActualizacion);
      onHide();
    } catch (err) {
      setError(err.message || 'Error al actualizar el usuario');
    } finally {
      setLoading(false);
    }
  };

  const resetearFoto = () => {
    setNuevaFoto(null);
    setPreviewFoto(fotoOriginal ? `data:image/jpeg;base64,${fotoOriginal}` : null);
  };

  return (
    <Modal show={show} onHide={onHide} size="xl" centered>
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center">
          <FaUser className="me-2" />
          Editar Usuario: {usuario?.nombre} {usuario?.apellido}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          {loading && !formData.nombre ? (
            <div className="text-center py-4">
              <Spinner animation="border" />
              <p className="mt-2">Cargando datos del usuario...</p>
            </div>
          ) : (
            <Row>
              {/* Columna izquierda - Foto */}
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
                  
                  <input
                    type="file"
                    id="fotoUsuarioAdmin"
                    accept="image/*"
                    onChange={handleFotoChange}
                    style={{ display: 'none' }}
                  />
                  <label 
                    htmlFor="fotoUsuarioAdmin"
                    className="position-absolute bottom-0 end-0 bg-primary rounded-circle p-2 cursor-pointer"
                    style={{ transform: 'translate(-25%, -25%)', cursor: 'pointer' }}
                    title="Cambiar foto"
                  >
                    <FaCamera className="text-white" />
                  </label>
                </div>
                
                {nuevaFoto && (
                  <BootstrapButton 
                    variant="link" 
                    size="sm" 
                    className="text-danger mt-2"
                    onClick={resetearFoto}
                  >
                    Restablecer foto
                  </BootstrapButton>
                )}
              </Col>
              
              {/* Columna derecha - Datos */}
              <Col md={8}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Nombre</Form.Label>
                      <Form.Control
                        type="text"
                        name="nombre"
                        value={formData.nombre}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Apellido</Form.Label>
                      <Form.Control
                        type="text"
                        name="apellido"
                        value={formData.apellido}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <Form.Group className="mb-3">
                  <Form.Label>Correo electrónico</Form.Label>
                  <Form.Control
                    type="email"
                    value={usuario?.correo || ''}
                    readOnly
                    className="bg-light"
                  />
                  <Form.Text className="text-muted">
                    El correo electrónico no se puede modificar
                  </Form.Text>
                </Form.Group>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>CUI</Form.Label>
                      <Form.Control
                        type="text"
                        name="cui"
                        value={formData.cui}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>DPI</Form.Label>
                      <Form.Control
                        type="text"
                        name="dpi"
                        value={formData.dpi}
                        onChange={handleChange}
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
                        value={formData.genero}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Seleccionar género</option>
                        <option value="hombre">Hombre</option>
                        <option value="mujer">Mujer</option>
                        <option value="otro">Otro</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Fecha de nacimiento</Form.Label>
                      <Form.Control
                        type="date"
                        name="fecha_nacimiento"
                        value={formData.fecha_nacimiento}
                        onChange={handleChange}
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
                    value={formData.direccion}
                    onChange={handleChange}
                  />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Teléfono</Form.Label>
                  <Form.Control
                    type="tel"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
          )}
        </Modal.Body>
        
        <Modal.Footer>
          <BootstrapButton variant="secondary" onClick={onHide} disabled={loading}>
            <FaTimes className="me-1" /> Cancelar
          </BootstrapButton>
          <BootstrapButton variant="primary" type="submit" disabled={loading}>
            {loading ? (
              <Spinner size="sm" animation="border" className="me-1" />
            ) : (
              <FaSave className="me-1" />
            )}
            Guardar Cambios
          </BootstrapButton>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

// Componente para mostrar estrellas de calificación
const StarRating = ({ rating }) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;

  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars.push(<StarFill key={i} className="text-warning" />);
    } else if (i === fullStars && hasHalfStar) {
      stars.push(<StarFill key={i} className="text-warning" style={{ opacity: 0.5 }} />);
    } else {
      stars.push(<Star key={i} className="text-muted" />);
    }
  }

  return (
    <div className="d-flex align-items-center">
      {stars}
      <span className="ms-2 small text-muted">({rating.toFixed(1)})</span>
    </div>
  );
};

// Vista de empresas pendientes con visor de imagen
const EmpresasPendientesView = ({ empresas, onAprobar, onRechazar, loading, error }) => {
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState({ url: '', nombre: '' });

  const handleVerImagen = (empresa) => {
    setSelectedImage({
      url: empresa.imagen_instalaciones,
      nombre: empresa.nombre
    });
    setShowImageModal(true);
  };

  return (
    <>
      <div className="card mb-4">
        <div className="card-header bg-white">
          <h3 className="mb-0 d-flex align-items-center">
            <List className="me-2" /> Empresas Pendientes de Aprobación
            {loading && <Spinner animation="border" size="sm" className="ms-2" />}
          </h3>
        </div>
        {error && <Alert variant="danger" className="m-3">{error}</Alert>}
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Nombre</th>
                <th>NIT</th>
                <th>Dirección</th>
                <th>Teléfono</th>
                <th>Giro</th>
                <th>Email</th>
                <th>Instalaciones</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-4">
                    <Spinner animation="border" role="status">
                      <span className="visually-hidden">Cargando...</span>
                    </Spinner>
                  </td>
                </tr>
              ) : empresas.length > 0 ? (
                empresas.map(empresa => (
                  <tr key={empresa.id}>
                    <td className="fw-semibold">{empresa.nombre}</td>
                    <td>{empresa.nit}</td>
                    <td>
                      <small className="d-flex align-items-center">
                        <GeoAlt className="me-1" /> {empresa.direccion}
                      </small>
                    </td>
                    <td>
                      <small className="d-flex align-items-center">
                        <Telephone className="me-1" /> {empresa.telefono}
                      </small>
                    </td>
                    <td>
                      <small className="d-flex align-items-center">
                        <Briefcase className="me-1" /> {empresa.tipo_negocio}
                      </small>
                    </td>
                    <td>
                      <small className="d-flex align-items-center">
                        <Envelope className="me-1" /> {empresa.correo}
                      </small>
                    </td>
                    <td>
                      <BootstrapButton
                        variant="outline-info"
                        size="sm"
                        onClick={() => handleVerImagen(empresa)}
                      >
                        <Eye className="me-1" /> Ver Imagen
                      </BootstrapButton>
                    </td>
                    <td>
                      <div className="d-flex">
                        <ActionButton 
                          icon={CheckCircle} 
                          label="Aprobar" 
                          variant="success"
                          onClick={() => onAprobar(empresa)}
                        />
                        <ActionButton 
                          icon={XCircle} 
                          label="Rechazar" 
                          variant="danger"
                          onClick={() => onRechazar(empresa)}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-4 text-muted">
                    No hay empresas pendientes de aprobación
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ImageModal
        show={showImageModal}
        onHide={() => setShowImageModal(false)}
        imageUrl={selectedImage.url}
        empresaNombre={selectedImage.nombre}
      />
    </>
  );
};

// Vista de empresas aprobadas con edición
const EmpresasAprobadasView = ({ empresas, onDarDeBaja, onEditar, loading, error }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const empresasFiltradas = empresas.filter(empresa =>
    empresa.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    empresa.nit.includes(searchTerm) ||
    empresa.tipo_negocio.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="card mb-4">
      <div className="card-header bg-white">
        <Row className="align-items-center">
          <Col>
            <h3 className="mb-0 d-flex align-items-center">
              <Building className="me-2" /> Empresas Aprobadas
              {loading && <Spinner animation="border" size="sm" className="ms-2" />}
            </h3>
          </Col>
          <Col md={4}>
            <InputGroup>
              <InputGroup.Text><List /></InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Buscar empresa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Col>
        </Row>
      </div>
      {error && <Alert variant="danger" className="m-3">{error}</Alert>}
      <div className="table-responsive">
        <table className="table table-hover mb-0">
          <thead className="table-light">
            <tr>
              <th>Nombre</th>
              <th>NIT</th>
              <th>Email</th>
              <th>Teléfono</th>
              <th>Giro</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="text-center py-4">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Cargando...</span>
                  </Spinner>
                </td>
              </tr>
            ) : empresasFiltradas.length > 0 ? (
              empresasFiltradas.map(empresa => (
                <tr key={empresa.id}>
                  <td className="fw-semibold">{empresa.nombre}</td>
                  <td>{empresa.nit}</td>
                  <td>{empresa.correo}</td>
                  <td>{empresa.telefono}</td>
                  <td>{empresa.tipo_negocio}</td>
                  <td>
                    <Badge bg="success">Activa</Badge>
                  </td>
                  <td>
                    <div className="d-flex">
                      <ActionButton 
                        icon={PencilSquare} 
                        label="Editar" 
                        variant="primary"
                        onClick={() => onEditar(empresa)}
                      />
                      <ActionButton 
                        icon={PersonX} 
                        label="Dar de baja" 
                        variant="danger"
                        onClick={() => onDarDeBaja(empresa)}
                      />
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center py-4 text-muted">
                  {searchTerm ? 'No se encontraron empresas con ese criterio' : 'No hay empresas aprobadas'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Vista de usuarios con edición
const UsuariosView = ({ usuarios, onDarDeBaja, onEditar, loading, error }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const usuariosFiltrados = usuarios.filter(usuario =>
    usuario.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    usuario.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
    usuario.correo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    usuario.cui.includes(searchTerm)
  );

  return (
    <div className="card mb-4">
      <div className="card-header bg-white">
        <Row className="align-items-center">
          <Col>
            <h3 className="mb-0 d-flex align-items-center">
              <PeopleFill className="me-2" /> Usuarios Registrados
              {loading && <Spinner animation="border" size="sm" className="ms-2" />}
            </h3>
          </Col>
          <Col md={4}>
            <InputGroup>
              <InputGroup.Text><List /></InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Buscar usuario..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Col>
        </Row>
      </div>
      {error && <Alert variant="danger" className="m-3">{error}</Alert>}
      <div className="table-responsive">
        <table className="table table-hover mb-0">
          <thead className="table-light">
            <tr>
              <th>Nombre</th>
              <th>Email</th>
              <th>CUI</th>
              <th>Teléfono</th>
              <th>Género</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="text-center py-4">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Cargando...</span>
                  </Spinner>
                </td>
              </tr>
            ) : usuariosFiltrados.length > 0 ? (
              usuariosFiltrados.map(usuario => (
                <tr key={usuario.id}>
                  <td className="fw-semibold">{usuario.nombre} {usuario.apellido}</td>
                  <td>{usuario.correo}</td>
                  <td>{usuario.cui}</td>
                  <td>{usuario.telefono}</td>
                  <td className="text-capitalize">{usuario.genero}</td>
                  <td>
                    <Badge bg="success">Activo</Badge>
                  </td>
                  <td>
                    <div className="d-flex">
                      <ActionButton 
                        icon={PencilSquare} 
                        label="Editar" 
                        variant="primary"
                        onClick={() => onEditar(usuario)}
                      />
                      <ActionButton 
                        icon={PersonX} 
                        label="Dar de baja" 
                        variant="danger"
                        onClick={() => onDarDeBaja(usuario)}
                      />
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center py-4 text-muted">
                  {searchTerm ? 'No se encontraron usuarios con ese criterio' : 'No hay usuarios registrados'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ... (Continúa con los demás componentes como ReportesEmpresasView, ReportesUsuariosView, CalificacionesEmpresasView y ReportesView - mantienen el mismo código que tenías)

// Componente principal
const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('empresasPendientes');
  const [empresasPendientes, setEmpresasPendientes] = useState([]);
  const [empresasAprobadas, setEmpresasAprobadas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [adminToken, setAdminToken] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalConfig, setModalConfig] = useState({});
  
  // Estados para modales de edición completos
  const [showEditEmpresaModal, setShowEditEmpresaModal] = useState(false);
  const [showEditUsuarioModal, setShowEditUsuarioModal] = useState(false);
  const [selectedEmpresa, setSelectedEmpresa] = useState(null);
  const [selectedUsuario, setSelectedUsuario] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar autenticación
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/loginad');
      return;
    }
    setAdminToken(token);
  }, [navigate]);

  useEffect(() => {
    if (adminToken) {
      loadData(activeTab);
    }
  }, [activeTab, adminToken]);

  const loadData = async (tab) => {
    if (!adminToken) return;
    
    setLoading(true);
    setError('');
    
    try {
      switch(tab) {
        case 'empresasPendientes':
          const pendientes = await empresasApi.getPendientes(adminToken);
          setEmpresasPendientes(pendientes.empresas || []);
          break;
        case 'empresasAprobadas':
          const aprobadas = await empresasApi.getAceptadas(adminToken);
          setEmpresasAprobadas(aprobadas.empresas || []);
          break;
        case 'usuarios':
          const usuariosData = await usuariosApi.getUsuarios(adminToken);
          setUsuarios(usuariosData.usuarios || []);
          break;
      }
    } catch (err) {
      setError(err.message || 'Error al cargar los datos');
      if (err.message.includes('token') || err.message.includes('autenticación')) {
        localStorage.removeItem('admin_token');
        navigate('/loginad');
      }
    } finally {
      setLoading(false);
    }
  };

  const showConfirmModal = (config) => {
    setModalConfig(config);
    setShowModal(true);
  };

  const hideModal = () => {
    setShowModal(false);
    setModalConfig({});
  };

  const aprobarEmpresa = (empresa) => {
    showConfirmModal({
      title: 'Aprobar Empresa',
      message: `¿Estás seguro de que deseas aprobar la empresa "${empresa.nombre}"?`,
      confirmVariant: 'success',
      onConfirm: async () => {
        try {
          await empresasApi.aprobar(adminToken, empresa.id);
          await loadData('empresasPendientes');
          hideModal();
        } catch (err) {
          setError(err.message || 'Error al aprobar la empresa');
          hideModal();
        }
      }
    });
  };

  const rechazarEmpresa = (empresa) => {
    showConfirmModal({
      title: 'Rechazar Empresa',
      message: `¿Estás seguro de que deseas rechazar la empresa "${empresa.nombre}"?`,
      confirmVariant: 'danger',
      onConfirm: async () => {
        try {
          await empresasApi.rechazar(adminToken, empresa.id);
          await loadData('empresasPendientes');
          hideModal();
        } catch (err) {
          setError(err.message || 'Error al rechazar la empresa');
          hideModal();
        }
      }
    });
  };

  const darDeBajaEmpresa = (empresa) => {
    showConfirmModal({
      title: 'Dar de Baja Empresa',
      message: `¿Estás seguro de que deseas dar de baja la empresa "${empresa.nombre}"? Esta acción no se puede deshacer.`,
      confirmVariant: 'danger',
      onConfirm: async () => {
        try {
          await empresasApi.darDeBaja(adminToken, empresa.id);
          await loadData('empresasAprobadas');
          hideModal();
        } catch (err) {
          setError(err.message || 'Error al dar de baja la empresa');
          hideModal();
        }
      }
    });
  };

  const editarEmpresa = (empresa) => {
    setSelectedEmpresa(empresa);
    setShowEditEmpresaModal(true);
  };

  const guardarEmpresa = async (empresaId, formData) => {
    try {
      await empresasApi.editarCompleto(adminToken, empresaId, formData);
      await loadData('empresasAprobadas');
      setShowEditEmpresaModal(false);
      setSelectedEmpresa(null);
    } catch (err) {
      setError(err.message || 'Error al editar la empresa');
      throw err; // Re-lanzar para que el modal pueda manejarlo
    }
  };

  const darDeBajaUsuario = (usuario) => {
    showConfirmModal({
      title: 'Dar de Baja Usuario',
      message: `¿Estás seguro de que deseas dar de baja el usuario "${usuario.nombre} ${usuario.apellido}"? Esta acción no se puede deshacer.`,
      confirmVariant: 'danger',
      onConfirm: async () => {
        try {
          await usuariosApi.darDeBaja(adminToken, usuario.id);
          await loadData('usuarios');
          hideModal();
        } catch (err) {
          setError(err.message || 'Error al dar de baja el usuario');
          hideModal();
        }
      }
    });
  };

  const editarUsuario = (usuario) => {
    setSelectedUsuario(usuario);
    setShowEditUsuarioModal(true);
  };

  const guardarUsuario = async (usuarioId, formData) => {
    try {
      await usuariosApi.editarCompleto(adminToken, usuarioId, formData);
      await loadData('usuarios');
      setShowEditUsuarioModal(false);
      setSelectedUsuario(null);
    } catch (err) {
      setError(err.message || 'Error al editar el usuario');
      throw err; // Re-lanzar para que el modal pueda manejarlo
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_data');
    navigate('/loginad');
  };

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
        <div className="container">
          <div className="d-flex align-items-center">
            <Gear className="me-2 text-primary" size={24} />
            <span className="navbar-brand fw-bold">Panel de Administrador</span>
          </div>
          
          <div className="d-flex align-items-center">
            <ul className="navbar-nav me-3">
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'empresasPendientes' ? 'active fw-bold' : ''}`}
                  onClick={() => setActiveTab('empresasPendientes')}
                >
                  <List className="me-1" /> Pendientes
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'empresasAprobadas' ? 'active fw-bold' : ''}`}
                  onClick={() => setActiveTab('empresasAprobadas')}
                >
                  <Building className="me-1" /> Empresas
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'usuarios' ? 'active fw-bold' : ''}`}
                  onClick={() => setActiveTab('usuarios')}
                >
                  <PeopleFill className="me-1" /> Usuarios
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'reportesEmpresas' ? 'active fw-bold' : ''}`}
                  onClick={() => setActiveTab('reportesEmpresas')}
                >
                  <Shield className="me-1" /> Rep. Empresas
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'reportesUsuarios' ? 'active fw-bold' : ''}`}
                  onClick={() => setActiveTab('reportesUsuarios')}
                >
                  <Shield className="me-1" /> Rep. Usuarios
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'calificaciones' ? 'active fw-bold' : ''}`}
                  onClick={() => setActiveTab('calificaciones')}
                >
                  <StarFill className="me-1" /> Calificaciones
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === 'reportes' ? 'active fw-bold' : ''}`}
                  onClick={() => setActiveTab('reportes')}
                >
                  <FileEarmarkBarGraph className="me-1" /> Estadísticas
                </button>
              </li>
            </ul>
            
            <button 
              className="btn btn-outline-danger d-flex align-items-center"
              onClick={handleLogout}
            >
              <BoxArrowRight className="me-1" /> Cerrar Sesión
            </button>
          </div>
        </div>
      </nav>

      <main className="container py-4">
        {activeTab === 'empresasPendientes' && (
          <EmpresasPendientesView 
            empresas={empresasPendientes} 
            onAprobar={aprobarEmpresa}
            onRechazar={rechazarEmpresa}
            loading={loading}
            error={error}
          />
        )}
        
        {activeTab === 'empresasAprobadas' && (
          <EmpresasAprobadasView 
            empresas={empresasAprobadas} 
            onDarDeBaja={darDeBajaEmpresa}
            onEditar={editarEmpresa}
            loading={loading}
            error={error}
          />
        )}
        
        {activeTab === 'usuarios' && (
          <UsuariosView 
            usuarios={usuarios} 
            onDarDeBaja={darDeBajaUsuario}
            onEditar={editarUsuario}
            loading={loading}
            error={error}
          />
        )}

        {/* Aquí mantienes las demás vistas que ya tenías */}
      </main>

      {/* Modal de confirmación */}
      <ConfirmModal 
        show={showModal}
        title={modalConfig.title}
        message={modalConfig.message}
        confirmVariant={modalConfig.confirmVariant}
        onConfirm={modalConfig.onConfirm}
        onCancel={hideModal}
      />

      {/* Modal completo de edición de empresa */}
      <EditEmpresaModal
        show={showEditEmpresaModal}
        onHide={() => {
          setShowEditEmpresaModal(false);
          setSelectedEmpresa(null);
        }}
        empresa={selectedEmpresa}
        onSave={guardarEmpresa}
        adminToken={adminToken}
      />

      {/* Modal completo de edición de usuario */}
      <EditUsuarioModal
        show={showEditUsuarioModal}
        onHide={() => {
          setShowEditUsuarioModal(false);
          setSelectedUsuario(null);
        }}
        usuario={selectedUsuario}
        onSave={guardarUsuario}
        adminToken={adminToken}
      />
    </div>
  );
};

export default AdminDashboard;