import React from 'react'
import { Navbar, Container, Nav, Button } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'

const NavBar = ({ rol, setRol }) => {
  const navigate = useNavigate()

  const handleRoleChange = (nuevoRol) => {
    setRol(nuevoRol)
    
    // Redirigir según el rol seleccionado
    switch(nuevoRol) {
      case 'admin':
        navigate('/loginad')
        break
      case 'usuario':
        navigate('/loginusr')
        break
      case 'empresa':
        navigate('/logineps')
        break
      default:
        navigate('/')
    }
    
    console.log(`Redirigiendo a login de ${nuevoRol}`)
  }

  return (
    <Navbar bg="dark" variant="dark" expand="lg">
      <Container>
        <Navbar.Brand href="/">TechTrabajo</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link href="/">Inicio</Nav.Link>
          </Nav>
          <div className="d-flex gap-2">
            {['usuario', 'empresa', 'admin'].map((role) => (
              <Button
                key={role}
                variant="outline-light"
                onClick={() => handleRoleChange(role)}
              >
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </Button>
            ))}
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}

export default NavBar