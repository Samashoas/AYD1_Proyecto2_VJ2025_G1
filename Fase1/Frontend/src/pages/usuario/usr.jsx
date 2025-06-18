// Este es la pagina principal del usuario
import React from 'react';
import { Container } from 'react-bootstrap';

const usr = () => {
  return (
    <Container className="text-center mt-5">
      <h1>¡Bienvenido Usuario!</h1>
      <p className="lead">Has iniciado sesión correctamente en TechTrabajo</p>
    </Container>
  );
};

export default usr;