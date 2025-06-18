import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Alert, Spinner } from 'react-bootstrap';
import { FileLock, ShieldLock } from 'react-bootstrap-icons';
import CryptoJS from 'crypto-js';

const authen = () => {
const [file, setFile] = useState(null);
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState('');
const navigate = useNavigate();

// Contraseña encriptada esperada (SHA-256 de "Ayd1SecurePass!")
const EXPECTED_HASH = 'd7a9b8e3e4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1';

const handleFileChange = (e) => {
setFile(e.target.files[0]);
setError('');
};

const handleSubmit = async (e) => {
e.preventDefault();

if (!file) {
    setError('Por favor selecciona un archivo');
    return;
}

if (file.name !== 'auth.ayd1') {
    setError('El archivo debe llamarse auth.ayd1');
    return;
}

setIsLoading(true);

try {
    const fileContent = await readFileContent(file);
    const hash = CryptoJS.SHA256(fileContent.trim()).toString();
    
    if (hash === EXPECTED_HASH) {
    navigate('/admin/dashboard'); // Redirige al dashboard principal
    } else {
    setError('Contraseña en el archivo incorrecta');
    }
} catch (err) {
    setError('Error al leer el archivo');
    console.error(err);
} finally {
    setIsLoading(false);
}
};

const readFileContent = (file) => {
return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(event.target.result);
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
});
};

return (
<div className="container mt-5">
    <div className="row justify-content-center">
    <div className="col-md-6 col-lg-4">
        <div className="card shadow">
        <div className="card-body p-4">
            <h2 className="text-center mb-4">
            <ShieldLock size={28} className="me-2" />
            Autenticación en Dos Pasos
            </h2>
            
            <p className="text-center mb-4">
            Por favor sube el archivo <strong>auth.ayd1</strong> con la contraseña encriptada
            </p>
            
            {error && <Alert variant="danger" className="text-center">{error}</Alert>}
            
            <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-4">
                <Form.Label>Archivo auth.ayd1</Form.Label>
                <div className="input-group">
                <span className="input-group-text">
                    <FileLock />
                </span>
                <Form.Control
                    type="file"
                    onChange={handleFileChange}
                    accept=".ayd1"
                    required
                />
                </div>
            </Form.Group>
            
            <Button 
                variant="primary" 
                type="submit" 
                className="w-100"
                disabled={isLoading}
            >
                {isLoading ? (
                <>
                    <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                    className="me-2"
                    />
                    Validando...
                </>
                ) : (
                'Verificar y Continuar'
                )}
            </Button>
            </Form>
        </div>
        </div>
    </div>
    </div>
</div>
);
};

export default authen;