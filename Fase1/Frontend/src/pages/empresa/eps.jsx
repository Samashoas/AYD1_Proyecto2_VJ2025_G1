// esta es la pagina principal de la empresa
import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { FaBuilding, FaChartLine, FaUsers, FaFileAlt, FaCog } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const EpsPage = () => {
  const navigate = useNavigate();

  return (
    <Container fluid className="px-0">
      {/* Hero Section */}
      <div className="bg-primary text-white py-5">
        <Container>
          <Row className="align-items-center">
            <Col md={8}>
              <h1 className="display-4 fw-bold">
                <FaBuilding className="me-3" />
                ¡Bienvenida Empresa!
              </h1>
              <p className="lead">
                Ahora puedes gestionar tus ofertas de empleo y encontrar el mejor talento
              </p>
            </Col>
            <Col md={4} className="text-md-end">
              <Button 
                variant="light" 
                size="lg"
                onClick={() => navigate('/crear-oferta')} // Ajusta la ruta según necesites
                className="rounded-pill px-4"
              >
                Crear Oferta
              </Button>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Features Section */}
      <Container className="py-5 my-4">
        <h2 className="text-center mb-5 fw-bold">¿Qué puedes hacer en tu panel?</h2>
        
        <Row className="g-4">
          <Col md={4}>
            <Card className="h-100 border-0 shadow-sm hover-shadow">
              <Card.Body className="text-center p-4">
                <div className="icon-lg bg-primary-light rounded-circle mb-3 mx-auto">
                  <FaFileAlt className="text-primary fs-3" />
                </div>
                <h4>Gestionar Ofertas</h4>
                <p className="text-muted">
                  Publica, edita y administra tus ofertas de empleo
                </p>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={4}>
            <Card className="h-100 border-0 shadow-sm hover-shadow">
              <Card.Body className="text-center p-4">
                <div className="icon-lg bg-primary-light rounded-circle mb-3 mx-auto">
                  <FaUsers className="text-primary fs-3" />
                </div>
                <h4>Candidatos</h4>
                <p className="text-muted">
                  Revisa y contacta a los candidatos interesados
                </p>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={4}>
            <Card className="h-100 border-0 shadow-sm hover-shadow">
              <Card.Body className="text-center p-4">
                <div className="icon-lg bg-primary-light rounded-circle mb-3 mx-auto">
                  <FaChartLine className="text-primary fs-3" />
                </div>
                <h4>Estadísticas</h4>
                <p className="text-muted">
                  Visualiza el desempeño de tus publicaciones
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Recent Activity Section */}
      <Container className="py-5 bg-light rounded-3 mb-5">
        <h3 className="fw-bold mb-4">Actividad Reciente</h3>
        <Card className="border-0 shadow-sm">
          <Card.Body>
            <div className="d-flex align-items-center mb-3">
              <div className="bg-success bg-opacity-10 p-2 rounded me-3">
                <FaFileAlt className="text-success" />
              </div>
              <div>
                <h6 className="mb-0">Nueva oferta publicada</h6>
                <small className="text-muted">Hace 2 horas</small>
              </div>
            </div>
            <div className="d-flex align-items-center mb-3">
              <div className="bg-info bg-opacity-10 p-2 rounded me-3">
                <FaUsers className="text-info" />
              </div>
              <div>
                <h6 className="mb-0">5 nuevos candidatos</h6>
                <small className="text-muted">Hoy</small>
              </div>
            </div>
            <div className="d-flex align-items-center">
              <div className="bg-warning bg-opacity-10 p-2 rounded me-3">
                <FaCog className="text-warning" />
              </div>
              <div>
                <h6 className="mb-0">Completa tu perfil empresarial</h6>
                <small className="text-muted">Recomendado</small>
              </div>
            </div>
          </Card.Body>
        </Card>
      </Container>

      {/* Call to Action */}
      <Container className="text-center py-5">
        <h3 className="fw-bold mb-3">¿Necesitas ayuda?</h3>
        <p className="lead text-muted mb-4">
          Consulta nuestro centro de ayuda o contacta a nuestro equipo de soporte
        </p>
        <Button variant="outline-primary" size="lg" className="px-4 me-2">
          Centro de Ayuda
        </Button>
        <Button variant="primary" size="lg" className="px-4">
          Contactar Soporte
        </Button>
      </Container>
    </Container>
  );
};

export default EpsPage;