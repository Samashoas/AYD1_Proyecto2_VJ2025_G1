import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PeopleFill, Building, BoxArrowRight } from 'react-bootstrap-icons';
import { Container, Row, Col, Button, Tab, Tabs } from 'react-bootstrap';
import { empleosEmpresaApi, aplicacionesEmpresaApi } from '../../services/empresaApi';

// Importar los componentes separados
import ApplicationsView from '../empresa/ApplicationView';
import ApplicationDetail from '../empresa/ApplicationDetail';
import JobHistoryView from '../empresa/JobHistoryView';

const EmpresaDashboard = () => {
  const [activeTab, setActiveTab] = useState('aplicaciones');
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('todos');
  const [empresaData, setEmpresaData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [jobsLoading, setJobsLoading] = useState(false);
  const navigate = useNavigate();

  // Función para obtener el token de localStorage
  const getToken = () => {
    return localStorage.getItem('empresa_token');
  };

  useEffect(() => {
    const token = getToken();
    const empresa = localStorage.getItem('empresa_data');
    if (!token || !empresa) {
      navigate('/logineps');
      return;
    }
    
    try {
      setEmpresaData(JSON.parse(empresa));
    } catch (error) {
      console.error('Error parsing empresa data:', error);
      navigate('/logineps');
    }
  }, [navigate]);

  useEffect(() => {
    if (activeTab === 'aplicaciones') {
      cargarAplicaciones();
    } else if (activeTab === 'puestos') {
      cargarHistorialEmpleos();
    }
  }, [activeTab]);

  const cargarAplicaciones = async () => {
    try {
      setLoading(true);
      const token = getToken();
      const response = await aplicacionesEmpresaApi.obtenerAplicaciones(token);
      setApplications(response.aplicaciones || []);
    } catch (error) {
      console.error('Error al cargar aplicaciones:', error);
      // Si hay error de autenticación, redirigir al login
      if (error.message.includes('401') || error.message.includes('Token')) {
        localStorage.removeItem('empresa_token');
        localStorage.removeItem('empresa_data');
        navigate('/logineps');
      }
    } finally {
      setLoading(false);
    }
  };

  const cargarHistorialEmpleos = async () => {
    try {
      setJobsLoading(true);
      const token = getToken();
      const response = await empleosEmpresaApi.obtenerHistorial(token);
      setJobs(response.empleos || []);
    } catch (error) {
      console.error('Error al cargar historial:', error);
      // Si hay error de autenticación, redirigir al login
      if (error.message.includes('401') || error.message.includes('Token')) {
        localStorage.removeItem('empresa_token');
        localStorage.removeItem('empresa_data');
        navigate('/logineps');
      }
    } finally {
      setJobsLoading(false);
    }
  };

  const updateApplicationStatus = async (id, newStatus) => {
    try {
      const token = getToken();
      
      if (newStatus === 'Finalista') {
        const response = await aplicacionesEmpresaApi.marcarFinalista(token, id);
        alert(`✓ ${response.message}`);
      } else if (newStatus === 'Proceso Finalizado') {
        const response = await aplicacionesEmpresaApi.finalizarProceso(token, id);
        alert(`✓ ${response.message}`);
      }
      
      // Actualizar el estado local
      setApplications(prev => 
        prev.map(app => 
          app.id === id ? { ...app, estado: newStatus } : app
        )
      );
      
      // Limpiar la aplicación seleccionada si se estaba viendo
      if (selectedApplication && selectedApplication.id === id) {
        setSelectedApplication(null);
      }
    } catch (error) {
      console.error('Error al actualizar estado de aplicación:', error);
      alert('Error al actualizar el estado de la aplicación');
    }
  };

  const downloadCV = async (id) => {
    try {
      const token = getToken();
      const response = await aplicacionesEmpresaApi.verCV(token, id);
      
      // Crear el blob y descargar
      const blob = new Blob([response], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CV_${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error al descargar CV:', error);
      alert('Error al descargar el CV');
    }
  };

  // Handlers
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (e) => {
    setFilterStatus(e.target.value);
  };

  const handleSelectApplication = (app) => {
    setSelectedApplication(app);
  };

  const handleBackToList = () => {
    setSelectedApplication(null);
  };

  const handleCreateJob = () => {
    navigate('/empresa/PublicarPuesto');
  };

  const handleLogout = () => {
    localStorage.removeItem('empresa_token');
    localStorage.removeItem('empresa_data');
    navigate('/logineps');
  };

  return (
    <Container fluid className="p-4">
      <Row className="mb-4">
        <Col>
          <h1 className="mb-0">Bienvenido, {empresaData?.nombre || 'Empresa'}</h1>
        </Col>
        <Col className="text-end">
          <Button variant="outline-secondary" onClick={handleLogout}>
            <BoxArrowRight className="me-2" /> Cerrar Sesión
          </Button>
        </Col>
      </Row>

      <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-4">
        <Tab eventKey="aplicaciones" title={<><PeopleFill className="me-2" /> Aplicaciones</>}>
          {selectedApplication ? (
            <ApplicationDetail 
              application={selectedApplication} 
              onBack={handleBackToList}
              onUpdateStatus={updateApplicationStatus}
              onDownloadCV={downloadCV}
            />
          ) : (
            <ApplicationsView 
              applications={applications} 
              searchTerm={searchTerm} 
              filterStatus={filterStatus}
              onSearchChange={handleSearchChange}
              onFilterChange={handleFilterChange}
              onSelectApplication={handleSelectApplication}
              loading={loading}
            />
          )}
        </Tab>
        <Tab eventKey="puestos" title={<><Building className="me-2" /> Puestos</>}>
          <JobHistoryView 
            jobs={jobs} 
            onCreateJob={handleCreateJob} 
            loading={jobsLoading} 
          />
        </Tab>
      </Tabs>
    </Container>
  );
};

export default EmpresaDashboard;