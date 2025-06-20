from functools import wraps
import hashlib
import base64
import secrets
from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity, get_jwt
from sqlalchemy import create_engine
from sqlalchemy import func
from datetime import datetime, timedelta
from sqlalchemy.exc import IntegrityError

DB_USER = "root"
DB_PASSWORD = "1234"
DB_HOST = "localhost"
DB_PORT = "3306"
DB_NAME = "TechTrabajo"

engine = create_engine(f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}")

app = Flask(__name__)
CORS(app)
app.config['SQLALCHEMY_DATABASE_URI'] = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'clave_super_secreta'
db = SQLAlchemy(app)
bcrypt = Bcrypt(app)
jwt = JWTManager(app)

# ---------- Modelado de tablas ----------
class INFO_USUARIOS(db.Model):
    __tablename__ = 'INFO_USUARIOS'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    telefono = db.Column(db.String(15), nullable=False)
    correo = db.Column(db.String(50), nullable=False, unique=True)
    passw = db.Column(db.String(128), nullable=False, unique=True)

class USUARIOS(db.Model):
    __tablename__ = 'USUARIOS'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    nombre = db.Column(db.String(50), nullable=False)
    apellido = db.Column(db.String(50), nullable=False)
    cui = db.Column(db.Integer, nullable=False, unique=True)
    genero = db.Column(db.String(10), nullable=False)
    direccion = db.Column(db.Text, nullable=False)
    fecha_nacimiento = db.Column(db.Date, nullable=False)
    id_InfoUsuario = db.Column(db.Integer, db.ForeignKey('INFO_USUARIOS.id'), nullable=False)
    estado = db.Column(db.Boolean, nullable=False, default=True)

class GIRO_NEGOCIO(db.Model):
    __tablename__ = 'GIRO_NEGOCIO'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    tipo_negocio = db.Column(db.String(50), nullable=False)

class EMPRESA(db.Model):
    __tablename__ = 'EMPRESA'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    nombre = db.Column(db.String(100), nullable=False)
    nit = db.Column(db.Integer, nullable=False, unique=True)
    direccion = db.Column(db.Text, nullable=False)
    telefono = db.Column(db.String(15), nullable=False)
    correo = db.Column(db.String(50), nullable=False, unique=True)
    passw = db.Column(db.String(100), nullable=False, unique=True)
    id_GiroNegocio = db.Column(db.Integer, db.ForeignKey('GIRO_NEGOCIO.id'), nullable=False)
    aceptado = db.Column(db.Boolean, nullable=False, default=False)
    estado = db.Column(db.Boolean, nullable=False, default=True)

class TIPO_CONTRATO(db.Model):
    __tablename__ = 'TIPO_CONTRATO'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    contrato = db.Column(db.String(15), nullable=False)

class JORNADA_LABORAL(db.Model):
    __tablename__ = 'JORNADA_LABORAL'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    jornada = db.Column(db.String(15), nullable=False)

class MODALIDAD_TRABAJO(db.Model):
    __tablename__ = 'MODALIDAD_TRABAJO'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    modalidad = db.Column(db.String(15), nullable=False)

class AREA_TRABAJO(db.Model):
    __tablename__ = 'AREA_TRABAJO'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    area_trabajo = db.Column(db.String(30), nullable=False)

class EMPLEO(db.Model):
    __tablename__ = 'EMPLEO'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    nombre_puesto = db.Column(db.String(50), nullable=False)
    sueldo = db.Column(db.DECIMAL(16,2), nullable=False) 
    descripccion = db.Column(db.Text, nullable=False)
    id_TipoContrato = db.Column(db.Integer, db.ForeignKey('TIPO_CONTRATO.id'), nullable=False)
    id_JornadaLaboral = db.Column(db.Integer, db.ForeignKey('JORNADA_LABORAL.id'), nullable=False)
    id_ModalidadTrabajo = db.Column(db.Integer, db.ForeignKey('MODALIDAD_TRABAJO.id'), nullable=False)
    id_Empresa = db.Column(db.Integer, db.ForeignKey('EMPRESA.id'), nullable=False)
    id_AreaTrabajo = db.Column(db.Integer, db.ForeignKey('AREA_TRABAJO.id'), nullable=False)

class REQUERIMIENTOS(db.Model):
    __tablename__ = 'REQUERIMIENTOS'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    requerimiento = db.Column(db.String(50), nullable=False)

class EMPLEO_REQUERIMINETO(db.Model):
    __tablename__ = 'EMPLEO_REQUERIMINETO'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    id_empleo = db.Column(db.Integer, db.ForeignKey('EMPLEO.id'), nullable=False)
    id_requerimiento = db.Column(db.Integer, db.ForeignKey('REQUERIMIENTOS.id'), nullable=False)

class APLICACION_EMPLEO(db.Model):
    __tablename__ = 'APLICACION_EMPLEO'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    id_aplicante = db.Column(db.Integer, db.ForeignKey('USUARIOS.id'), nullable=False)
    id_puesto = db.Column(db.Integer, db.ForeignKey('EMPLEO_REQUERIMINETO.id'), nullable=False)
    FechaAplicacion = db.Column(db.DateTime, nullable=False, default=func.now())
    cv_aplicante = db.Column(db.Text, nullable=False)
    EstadoCV = db.Column(db.Enum('no visto', 'visto'), nullable=False, default='no visto')
    EstadoAplicacion = db.Column(db.Enum('en proceso', 'finalista', 'cancelado', 'Finalizado'), nullable=False, default='en proceso') 

# ---------- Endpoints de registro y autenticación ----------

# Endpoint para registrar a un nuevo usuario
@app.route('/api/registro/usuario', methods=['POST'])
def registrar_usuario():
    try:
        data = request.get_json()
        if not data or not all(key in data for key in ['nombre', 'apellido', 'cui', 'genero', 'direccion', 'fecha_nacimiento', 'telefono', 'correo', 'passw']):
            return jsonify({"error": "Datos incompletos"}), 400

        if len(str(data['cui'])) != 13:
            return jsonify({"error": "El CUI debe tener 13 dígitos"}), 400
        
        if data['genero'] not in ['hombre', 'mujer', 'otro']:
            return jsonify({"error": "Género inválido"}), 400
        
        # Encriptar la contraseña
        hashed_password = bcrypt.generate_password_hash(data['passw']).decode('utf-8')

        conn = db.engine.raw_connection()
        cursor = conn.cursor()

        try:
            cursor.callproc('sp_register_new_user', [ 
                data['telefono'],
                data['correo'],  
                hashed_password,
                data['nombre'], 
                data['apellido'], 
                int(data['cui']), 
                data['genero'].lower(), 
                data['direccion'], 
                data['fecha_nacimiento'],
            ]) 
            conn.commit()
            return jsonify({"message": "Usuario registrado correctamente"}), 201
        
        except IntegrityError as e:
            conn.rollback()
            error_msg = str(e.orig)
            
            if 'correo' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'El correo electrónico ya está registrado'}), 400
            elif 'cui' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'El CUI ya está registrado'}), 400
            elif 'passw' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'La contraseña ya está en uso'}), 400
            else:
                return jsonify({'error': 'Error de datos duplicados'}), 400
        
        finally:
            cursor.close()
            conn.close()
    
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Enpoint para registrar a una nueva empresa
@app.route('/api/registro/empresa', methods=['POST'])
def registrar_empresa():
    try:
        data = request.get_json()
        if not data or not all(key in data for key in ['nombre', 'nit', 'direccion', 'correo', 'passw', 'id_GiroNegocio', 'telefono']):
            return jsonify({"error": "Datos incompletos"}), 400
        
        if len(str(data['nit'])) != 9:
            return jsonify({"error": "El NIT debe tener 9 dígitos"}), 400

        # Encriptar la contraseña
        hashed_password = bcrypt.generate_password_hash(data['passw']).decode('utf-8')
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        try:
            cursor.callproc('sp_register_new_company', [
                data['nombre'],
                int(data['nit']),
                data['direccion'],
                data['correo'],
                hashed_password,
                int(data['id_GiroNegocio']),
                data['telefono']
            ])
            conn.commit()
            return jsonify({"message": "Empresa registrada correctamente"}), 201
        
        except IntegrityError as e:
            conn.rollback()
            error_msg = str(e.orig)
            
            if 'correo' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'El correo electrónico ya está registrado'}), 400
            elif 'nit' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'El NIT ya está registrado'}), 400
            elif 'passw' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'La contraseña ya está en uso'}), 400
            elif 'El id del giro de negocio no existe' in error_msg:
                return jsonify({'error': 'El giro de negocio especificado no existe'}), 400
            else:
                return jsonify({'error': 'Error de datos duplicados'}), 400
        
        finally:
            cursor.close()
            conn.close()

    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# ---------- Endpoints de autenticación ----------

# Endpoint para login de usuarios
@app.route('/api/login/usuario', methods=['POST'])
def login_usuario():
    try:
        data = request.get_json()
        if not data or not all(key in data for key in ['correo', 'passw']):
            return jsonify({"error": "Correo y contraseña son requeridos"}), 400
        
        correo = data['correo']
        passw = data['passw']
        
        info_usuario = INFO_USUARIOS.query.filter_by(correo=correo).first()
        
        if not info_usuario:
            return jsonify({"error": "Usuario no encontrado"}), 401
        
        if not bcrypt.check_password_hash(info_usuario.passw, passw):
            return jsonify({"error": "Contraseña incorrecta"}), 401
        
        # Buscar datos completos del usuario
        usuario = USUARIOS.query.filter_by(id_InfoUsuario=info_usuario.id).first()
        
        if not usuario:
            return jsonify({"error": "Datos de usuario incompletos"}), 401
        
        # Verificar que el usuario esté activo
        if not usuario.estado:
            return jsonify({"error": "Usuario desactivado"}), 401
        
        access_token = create_access_token(
            identity='usuario',
            expires_delta=timedelta(hours=8),
            additional_claims={
                'user_id': usuario.id,
                'info_user_id': info_usuario.id,
                'correo': info_usuario.correo,
                'nombre_completo': f"{usuario.nombre} {usuario.apellido}",
                'role': 'usuario',
                'login_time': datetime.utcnow().isoformat()
            }
        )
        
        return jsonify({
            "message": "Login exitoso",
            "access_token": access_token,
            "token_type": "Bearer",
            "user_data": {
                "id": usuario.id,
                "nombre": usuario.nombre,
                "apellido": usuario.apellido,
                "correo": info_usuario.correo,
                "telefono": info_usuario.telefono
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500
    
@app.route('/api/login/empresa', methods=['POST'])
def login_empresa():
    try:
        data = request.get_json()
        if not data or not all(key in data for key in ['correo', 'passw']):
            return jsonify({"error": "Correo y contraseña son requeridos"}), 400
        
        correo = data['correo']
        passw = data['passw']
        
        empresa = EMPRESA.query.filter_by(correo=correo).first()
        
        if not empresa:
            return jsonify({"error": "Empresa no encontrada"}), 401
        if not bcrypt.check_password_hash(empresa.passw, passw):
            return jsonify({"error": "Contraseña incorrecta"}), 401
        
        # Verificar que la empresa esté activa
        if not empresa.estado:
            return jsonify({"error": "Empresa desactivada"}), 401
        
        if not empresa.aceptado:
            return jsonify({"error": "Empresa no aceptada"}), 401
        
        access_token = create_access_token(
            identity='empresa',
            expires_delta=timedelta(hours=8),
            additional_claims={
                'empresa_id': empresa.id,
                'correo': empresa.correo,
                'nombre_empresa': empresa.nombre,
                'role': 'empresa',
                'login_time': datetime.utcnow().isoformat()
            }
        )
        
        return jsonify({
            "message": "Login exitoso",
            "access_token": access_token,
            "token_type": "Bearer",
            "empresa_data": {
                "id": empresa.id,
                "nombre": empresa.nombre,
                "correo": empresa.correo,
                "telefono": empresa.telefono
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoinst  para la parte del administrador, se hará en dos pasos, el primero
# con corroe y contraseña normal, genera un token temporal y ya lueog hace la desencrpitación.
admin_temp_tokens = {}

# Configuración del administrador
ADMIN_EMAIL = "admin@gmail.com"
ADMIN_PASSWORD = "Contra01"
ADMIN_FILE_PASSWORD = "ContraSegura123"

# Función de encriptación simple
def encrypt_password(password):
    salt = "ayd1_salt_2025"
    return hashlib.sha256((password + salt).encode()).hexdigest()

def verify_encrypted_password(encrypted_password):
    expected = encrypt_password(ADMIN_FILE_PASSWORD)
    return encrypted_password == expected

# ---------- Endpoints simplificados para admin ----------

@app.route('/api/admin/login/step1', methods=['POST'])
def admin_login_step1():
    try:
        data = request.get_json()
        
        if not data or 'correo' not in data or 'passw' not in data:
            return jsonify({"error": "correo y contraseña son requeridos"}), 400
        
        correo = data['correo']
        passw = data['passw']
        
        # Validar credenciales básicas
        if correo != ADMIN_EMAIL or passw != ADMIN_PASSWORD:
            return jsonify({"error": "Credenciales incorrectas"}), 401
        
        # Generar token temporal simple
        temp_token = secrets.token_urlsafe(32)
        expiry = datetime.utcnow() + timedelta(minutes=55)
        
        # Guardar en almacén temporal
        admin_temp_tokens[temp_token] = {
            'correo': correo,
            'step': 1,
            'expires': expiry
        }
        
        return jsonify({
            "message": "Primer paso completado. Suba el archivo auth.ayd1",
            "temp_token": temp_token,
            "expires_in": "10 minutos",
            "next_step": "/api/admin/login/step2"
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error: {str(e)}'}), 500

@app.route('/api/admin/login/step2', methods=['POST'])
def admin_login_step2():
    try:
        # Obtener token temporal del header
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({"error": "Token temporal requerido"}), 401
        
        temp_token = auth_header.split(' ')[1]
        
        # Verificar token temporal
        if temp_token not in admin_temp_tokens:
            return jsonify({"error": "Token temporal inválido"}), 401
        
        token_data = admin_temp_tokens[temp_token]
        
        # Verificar expiración
        if datetime.utcnow() > token_data['expires']:
            del admin_temp_tokens[temp_token]
            return jsonify({"error": "Token temporal expirado"}), 401
        
        # Verificar que sea paso 1
        if token_data['step'] != 1:
            return jsonify({"error": "Paso inválido"}), 401
        
        # Procesar archivo o contraseña encriptada
        encrypted_password = None
        
        if 'file' in request.files:
            file = request.files['file']
            if file.filename != 'auth.ayd1':
                return jsonify({"error": "El archivo debe llamarse 'auth.ayd1'"}), 400
            encrypted_password = file.read().decode('utf-8').strip()
            
        elif request.is_json:
            data = request.get_json()
            if 'encrypted_password' not in data:
                return jsonify({"error": "Se requiere 'encrypted_password' o archivo"}), 400
            encrypted_password = data['encrypted_password']
            
        else:
            return jsonify({"error": "Se requiere archivo auth.ayd1 o encrypted_password"}), 400
        
        # Verificar contraseña encriptada
        if not verify_encrypted_password(encrypted_password):
            return jsonify({"error": "Contraseña del archivo incorrecta"}), 401
        
        # Limpiar token temporal
        del admin_temp_tokens[temp_token]
        
        # Crear token JWT final (más simple)
        admin_data = {
            'correo': token_data['correo'],
            'role': 'admin',
            'authenticated': True
        }
        
        final_token = create_access_token(
            identity='admin',  # Antes metía un objeto y ahora solo un string
            expires_delta=timedelta(hours=8),
            additional_claims={  # <- DATOS ADICIONALES VAN AQUÍ
                'correo': admin_data['correo'],
                'role': 'admin',
                'authenticated': True,
                'login_time': datetime.utcnow().isoformat()
            }
        )
        
        return jsonify({
            "message": "Autenticación completada exitosamente",
            "access_token": final_token,
            "token_type": "Bearer",
            "admin_data": {
                "correo": token_data['correo'],
                "role": "admin",
                "expires_in": "8 horas"
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error: {str(e)}'}), 500

# Esta se puede borrar después, sólo es para progbar en postman.
@app.route('/api/admin/get-encrypted-password', methods=['GET'])
def get_encrypted_password():
    try:
        encrypted_password = encrypt_password("ContraSegura123")    
        return jsonify({
            "encrypted_password": encrypted_password,
            "original_password": "ContraSegura123",
            "note": "Guarda esta contraseña encriptada en el archivo auth.ayd1"
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error generando contraseña: {str(e)}'}), 500

# ---------- Endpoints de administrador ----------
def admin_required(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        try:
            from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity, get_jwt
            verify_jwt_in_request()
            current_user_identity = get_jwt_identity()
            if current_user_identity != 'admin':
                return jsonify({"error": "Acceso denegado. No es administrador."}), 403
            
            # Obtener claims adicionales
            claims = get_jwt()
            if not claims.get('authenticated'):
                return jsonify({"error": "Autenticación incompleta."}), 403
            
            # Crear datos del admin
            admin_data = {
                'identity': current_user_identity,
                'email': claims.get('email', ''),
                'role': claims.get('role', ''),
                'authenticated': claims.get('authenticated', False)
            }
            
            return f(admin_data, *args, **kwargs)
            
        except Exception as e:
            error_msg = str(e)
            if 'Invalid payload string' in error_msg:
                return jsonify({"error": "Token JWT corrupto. Vuelva a iniciar sesión."}), 401
            elif 'utf-8' in error_msg:
                return jsonify({"error": "Error de codificación en token. Vuelva a iniciar sesión."}), 401
            elif 'decode' in error_msg:
                return jsonify({"error": "Token inválido. Vuelva a iniciar sesión."}), 401
            else:
                return jsonify({"error": f"Error de autenticación: {error_msg}"}), 401
    
    return wrapper

# Endpoint para obtener empresas pendientes de aprobación
@app.route('/api/admin/empresas/pendientes', methods=['GET'])
@admin_required
def obtener_empresas_pendientes(current_user):
    try:
        # Usar la vista para obtener empresas no aceptadas
        query = """ SELECT id, nombre, nit, correo, direccion, tipo_negocio FROM vw_NON_accepted_companies ORDER BY nombre ASC"""
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute(query)
            empresas = cursor.fetchall()
            # Obtener teléfonos de las empresas (no está en la vista)
            empresas_list = []
            for empresa in empresas:
                # Obtener teléfono de la tabla EMPRESA
                cursor.execute("SELECT telefono FROM EMPRESA WHERE id = %s", (empresa[0],))
                telefono_result = cursor.fetchone()
                telefono = telefono_result[0] if telefono_result else "No disponible"
                empresas_list.append({
                    "id": empresa[0],
                    "nombre": empresa[1],
                    "nit": empresa[2],
                    "correo": empresa[3],
                    "direccion": empresa[4],
                    "giro_negocio": empresa[5],
                    "telefono": telefono
                })
            
            return jsonify({
                "message": "Empresas pendientes obtenidas exitosamente",
                "total": len(empresas_list),
                "empresas": empresas_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500


# Endpoint para aceptar o rechazar empresa
@app.route('/api/admin/empresas/<int:empresa_id>/aprobar', methods=['PUT'])
@admin_required
def aprobar_empresa(current_user, empresa_id):
    try:
        data = request.get_json()
        if not data or 'aceptar' not in data:
            return jsonify({"error": "Se requiere el campo 'aceptar' (true/false)"}), 400
        
        aceptar = data['aceptar']
        if not isinstance(aceptar, bool):
            return jsonify({"error": "El campo 'aceptar' debe ser true o false"}), 400
        
        # Convertir boolean a int para el stored procedure
        aceptar_int = 1 if aceptar else 0
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.callproc('sp_accept_company', [empresa_id, aceptar_int])
            conn.commit()
            accion = "aceptada" if aceptar else "rechazada"
            return jsonify({
                "message": f"Empresa {accion} exitosamente",
                "empresa_id": empresa_id,
                "aceptada": aceptar
            }), 200
            
        except Exception as e:
            conn.rollback()
            error_msg = str(e)
            
            if 'La empresa no existe' in error_msg:
                return jsonify({'error': 'La empresa especificada no existe'}), 404
            else:
                return jsonify({'error': f'Error al procesar solicitud: {str(e)}'}), 400
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoint para obtener las empresas aceptadas
@app.route('/api/admin/empresas/aceptadas', methods=['GET'])
@admin_required
def obtener_empresas_aceptadas(current_user):
    try:
        query = """ SELECT id, nombre, nit, correo, direccion, tipo_negocio FROM vw_accepted_companies ORDER BY nombre ASC"""
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute(query)
            empresas = cursor.fetchall()
            # Obtener teléfonos de las empresas porque no está en la vista
            empresas_list = []
            for empresa in empresas:
                # Obtener teléfono de la tabla EMPRESA
                cursor.execute("SELECT telefono FROM EMPRESA WHERE id = %s", (empresa[0],))
                telefono_result = cursor.fetchone()
                telefono = telefono_result[0] if telefono_result else "No disponible"
                empresas_list.append({
                    "id": empresa[0],
                    "nombre": empresa[1],
                    "nit": empresa[2],
                    "correo": empresa[3],
                    "direccion": empresa[4],
                    "giro_negocio": empresa[5],
                    "telefono": telefono
                })
            
            return jsonify({
                "message": "Empresas aceptadas obtenidas exitosamente",
                "total": len(empresas_list),
                "empresas": empresas_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoint para dar de baja una empresa (usando stored procedure existente)
@app.route('/api/admin/empresas/<int:empresa_id>/dar-baja', methods=['PUT'])
@admin_required
def dar_baja_empresa(current_user, empresa_id):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.callproc('sp_delete_company', [empresa_id])
            conn.commit()
            
            return jsonify({
                "message": "Empresa dada de baja exitosamente",
                "empresa_id": empresa_id,
                "estado": "inactiva"
            }), 200
            
        except Exception as e:
            conn.rollback()
            error_msg = str(e)
            
            if 'La empresa no existe' in error_msg:
                return jsonify({'error': 'La empresa especificada no existe'}), 404
            else:
                return jsonify({'error': f'Error al dar de baja: {str(e)}'}), 400
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoint para obtener todos los usuarios activos (usando la nueva vista)
@app.route('/api/admin/usuarios', methods=['GET'])
@admin_required
def obtener_usuarios(current_user):
    try:
        query = """SELECT id, nombre, apellido, cui, genero, direccion, fecha_nacimiento, telefono, correo FROM vw_registered_users ORDER BY nombre ASC"""
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute(query)
            usuarios = cursor.fetchall()
            usuarios_list = []
            for usuario in usuarios:
                usuarios_list.append({
                    "id": usuario[0],
                    "nombre": usuario[1],
                    "apellido": usuario[2],
                    "cui": usuario[3],
                    "genero": usuario[4],
                    "direccion": usuario[5],
                    "fecha_nacimiento": usuario[6].strftime('%Y-%m-%d') if usuario[6] else None,
                    "telefono": usuario[7],
                    "correo": usuario[8],
                    "estado": "activo"
                })
            
            return jsonify({
                "total": len(usuarios_list),
                "usuarios": usuarios_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoint para dar de baja un usuario (usando el stored procedure corregido)
@app.route('/api/admin/usuarios/<int:usuario_id>/dar-baja', methods=['PUT'])
@admin_required
def dar_baja_usuario(current_user, usuario_id):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        try:
            cursor.callproc('sp_delete_user', [usuario_id])
            conn.commit()
            return jsonify({
                "message": "Usuario dado de baja exitosamente",
                "usuario_id": usuario_id,
                "estado": "inactivo"
            }), 200
            
        except Exception as e:
            conn.rollback()
            error_msg = str(e)
            if 'El usuario no existe' in error_msg:
                return jsonify({'error': 'El usuario especificado no existe'}), 404
            else:
                return jsonify({'error': f'Error al dar de baja: {str(e)}'}), 400
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# 1. Histograma: Top 3 empresas con más empleos publicados
@app.route('/api/admin/reportes/empresas-mas-empleos', methods=['GET'])
@admin_required
def reporte_empresas_mas_empleos(admin_data):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        try:
            query = """
                SELECT 
                    emp.nombre as empresa,
                    COUNT(e.id) as total_empleos,
                    emp.id as empresa_id,
                    gn.tipo_negocio
                FROM EMPRESA emp
                LEFT JOIN EMPLEO e ON emp.id = e.id_Empresa
                JOIN GIRO_NEGOCIO gn ON emp.id_GiroNegocio = gn.id
                WHERE emp.estado = TRUE AND emp.aceptado = TRUE
                GROUP BY emp.id, emp.nombre, gn.tipo_negocio
                ORDER BY total_empleos DESC
                LIMIT 3
            """
            
            cursor.execute(query)
            resultados = cursor.fetchall()
            datos_grafico = []
            for resultado in resultados:
                datos_grafico.append({
                    "empresa": resultado[0],
                    "total_empleos": resultado[1],
                    "empresa_id": resultado[2],
                    "giro_negocio": resultado[3]
                })
            
            return jsonify({
                "titulo": "Top 3 Empresas con Más Empleos Publicados",
                "tipo_grafico": "histograma",
                "datos": datos_grafico,
                "total_empresas_evaluadas": len(datos_grafico)
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/admin/reportes/areas-mas-buscadas', methods=['GET'])
@admin_required
def reporte_areas_mas_buscadas(admin_data):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            query = """
                SELECT 
                    at.area_trabajo,
                    COUNT(ae.id) as total_aplicaciones,
                    at.id as area_id,
                    COUNT(DISTINCT e.id) as empleos_disponibles
                FROM AREA_TRABAJO at
                JOIN EMPLEO e ON at.id = e.id_AreaTrabajo
                JOIN EMPLEO_REQUERIMINETO er ON e.id = er.id_empleo
                JOIN APLICACION_EMPLEO ae ON er.id = ae.id_puesto
                WHERE ae.EstadoAplicacion != 'cancelado'
                GROUP BY at.id, at.area_trabajo
                ORDER BY total_aplicaciones DESC
                LIMIT 5
            """
            
            cursor.execute(query)
            resultados = cursor.fetchall()
            datos_grafico = []
            for resultado in resultados:
                datos_grafico.append({
                    "area_trabajo": resultado[0],
                    "total_aplicaciones": resultado[1],
                    "area_id": resultado[2],
                    "empleos_disponibles": resultado[3]
                })
            
            return jsonify({
                "titulo": "Top 5 Áreas de Trabajo Más Buscadas",
                "tipo_grafico": "histograma",
                "datos": datos_grafico,
                "descripcion": "Basado en el número de aplicaciones recibidas"
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# 3. Gráfica de pie: Empresas aprobadas vs no aprobadas
@app.route('/api/admin/reportes/estado-empresas', methods=['GET'])
@admin_required
def reporte_estado_empresas(admin_data):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Contar empresas aprobadas
            cursor.execute("""
                SELECT COUNT(*) FROM EMPRESA 
                WHERE estado = TRUE AND aceptado = TRUE
            """)
            empresas_aprobadas = cursor.fetchone()[0]
            
            # Contar empresas pendientes
            cursor.execute("""
                SELECT COUNT(*) FROM EMPRESA 
                WHERE estado = TRUE AND aceptado = FALSE
            """)
            empresas_pendientes = cursor.fetchone()[0]
            
            # Contar empresas rechazadas/inactivas
            cursor.execute("""
                SELECT COUNT(*) FROM EMPRESA 
                WHERE estado = FALSE
            """)
            empresas_inactivas = cursor.fetchone()[0]
            
            total_empresas = empresas_aprobadas + empresas_pendientes + empresas_inactivas
            
            datos_grafico = [
                {
                    "estado": "Aprobadas",
                    "cantidad": empresas_aprobadas,
                    "porcentaje": round((empresas_aprobadas / total_empresas * 100) if total_empresas > 0 else 0, 2),
                    "color": "#28a745"
                },
                {
                    "estado": "Pendientes",
                    "cantidad": empresas_pendientes,
                    "porcentaje": round((empresas_pendientes / total_empresas * 100) if total_empresas > 0 else 0, 2),
                    "color": "#ffc107"
                },
                {
                    "estado": "Inactivas/Rechazadas",
                    "cantidad": empresas_inactivas,
                    "porcentaje": round((empresas_inactivas / total_empresas * 100) if total_empresas > 0 else 0, 2),
                    "color": "#dc3545"
                }
            ]
            
            return jsonify({
                "titulo": "Estado de las Empresas en el Sistema",
                "tipo_grafico": "pie",
                "datos": datos_grafico,
                "total_empresas": total_empresas,
                "resumen": {
                    "aprobadas": empresas_aprobadas,
                    "pendientes": empresas_pendientes,
                    "inactivas": empresas_inactivas
                }
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# 4. Histograma: Top 3 empleos con más aplicaciones
@app.route('/api/admin/reportes/empleos-mas-aplicaciones', methods=['GET'])
@admin_required
def reporte_empleos_mas_aplicaciones(admin_data):
    """Obtener los 3 empleos con más aplicaciones recibidas"""
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            query = """
                SELECT 
                    e.nombre_puesto,
                    emp.nombre as empresa,
                    COUNT(ae.id) as total_aplicaciones,
                    e.sueldo,
                    at.area_trabajo,
                    tc.contrato as tipo_contrato,
                    e.id as empleo_id
                FROM EMPLEO e
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                JOIN AREA_TRABAJO at ON e.id_AreaTrabajo = at.id
                JOIN TIPO_CONTRATO tc ON e.id_TipoContrato = tc.id
                JOIN EMPLEO_REQUERIMINETO er ON e.id = er.id_empleo
                JOIN APLICACION_EMPLEO ae ON er.id = ae.id_puesto
                WHERE emp.estado = TRUE 
                    AND emp.aceptado = TRUE 
                    AND ae.EstadoAplicacion != 'cancelado'
                GROUP BY e.id, e.nombre_puesto, emp.nombre, e.sueldo, at.area_trabajo, tc.contrato
                ORDER BY total_aplicaciones DESC
                LIMIT 3
            """
            
            cursor.execute(query)
            resultados = cursor.fetchall()
            
            datos_grafico = []
            for resultado in resultados:
                datos_grafico.append({
                    "nombre_puesto": resultado[0],
                    "empresa": resultado[1],
                    "total_aplicaciones": resultado[2],
                    "sueldo": float(resultado[3]),
                    "area_trabajo": resultado[4],
                    "tipo_contrato": resultado[5],
                    "empleo_id": resultado[6]
                })
            
            return jsonify({
                "titulo": "Top 3 Empleos con Más Aplicaciones",
                "tipo_grafico": "histograma",
                "datos": datos_grafico,
                "descripcion": "Empleos más populares entre los usuarios"
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# ---------- Endpoints de empresa Parte 1 ----------
# Decorator para verificar que sea una empresa autenticada
def empresa_required(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        try:
            from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity, get_jwt
            verify_jwt_in_request()
            
            current_user_identity = get_jwt_identity()
            
            # Verificar que el identity sea 'empresa'
            if current_user_identity != 'empresa':
                return jsonify({"error": "Acceso denegado. Se requiere autenticación de empresa."}), 403
            
            # Obtener los claims adicionales
            claims = get_jwt()
            
            # Verificar que tenga empresa_id
            if not claims.get('empresa_id'):
                return jsonify({"error": "Token de empresa inválido."}), 403
            
            # Crear datos de la empresa
            empresa_data = {
                'identity': current_user_identity,
                'empresa_id': claims.get('empresa_id'),
                'correo': claims.get('correo'),
                'nombre_empresa': claims.get('nombre_empresa'),
                'role': claims.get('role')
            }
            
            return f(empresa_data, *args, **kwargs)
            
        except Exception as e:
            error_msg = str(e)
            if 'Invalid payload string' in error_msg:
                return jsonify({"error": "Token JWT corrupto. Vuelva a iniciar sesión."}), 401
            elif 'utf-8' in error_msg:
                return jsonify({"error": "Error de codificación en token. Vuelva a iniciar sesión."}), 401
            elif 'decode' in error_msg:
                return jsonify({"error": "Token inválido. Vuelva a iniciar sesión."}), 401
            else:
                return jsonify({"error": f"Token inválido: {str(e)}"}), 401
    
    return wrapper

# Endpoint para obtener catálogos necesarios para publicar empleo
@app.route('/api/empresa/catalogos', methods=['GET'])
@empresa_required
def obtener_catalogos(empresa_data):
    """Obtener catálogos necesarios para el formulario de publicar empleo"""
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            catalogos = {}
            
            # Obtener tipos de contrato
            cursor.execute("SELECT id, contrato FROM TIPO_CONTRATO")
            catalogos['tipos_contrato'] = [{'id': row[0], 'nombre': row[1]} for row in cursor.fetchall()]
            
            # Obtener jornadas laborales
            cursor.execute("SELECT id, jornada FROM JORNADA_LABORAL")
            catalogos['jornadas_laborales'] = [{'id': row[0], 'nombre': row[1]} for row in cursor.fetchall()]
            
            # Obtener modalidades de trabajo
            cursor.execute("SELECT id, modalidad FROM MODALIDAD_TRABAJO")
            catalogos['modalidades_trabajo'] = [{'id': row[0], 'nombre': row[1]} for row in cursor.fetchall()]
            
            # Obtener áreas de trabajo
            cursor.execute("SELECT id, area_trabajo FROM AREA_TRABAJO")
            catalogos['areas_trabajo'] = [{'id': row[0], 'nombre': row[1]} for row in cursor.fetchall()]
            
            # Obtener requerimientos
            cursor.execute("SELECT id, requerimiento FROM REQUERIMIENTOS")
            catalogos['requerimientos'] = [{'id': row[0], 'nombre': row[1]} for row in cursor.fetchall()]
            
            return jsonify({
                "message": "Catálogos obtenidos exitosamente",
                "catalogos": catalogos
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Publicar un puesto de trabajo
@app.route('/api/empresa/empleo/publicar', methods=['POST'])
@empresa_required
def publicar_empleo(empresa_data):
    try:
        data = request.get_json()
        required_fields = ['nombre_puesto', 'sueldo', 'descripcion', 'id_tipo_contrato', 'id_jornada_laboral', 'id_modalidad_trabajo', 'id_area_trabajo', 'requerimientos']
        if not data or not all(key in data for key in required_fields):
            return jsonify({"error": "Todos los campos son requeridos"}), 400
        if not isinstance(data['sueldo'], (int, float)) or data['sueldo'] <= 0:
            return jsonify({"error": "El sueldo debe ser un número positivo"}), 400
        if not isinstance(data['requerimientos'], list) or len(data['requerimientos']) == 0:
            return jsonify({"error": "Debe especificar al menos un requerimiento"}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        try:
            empresa_id = empresa_data['empresa_id']
            cursor.execute("""
                SELECT direccion FROM EMPRESA 
                WHERE id = %s AND estado = TRUE AND aceptado = TRUE
            """, (empresa_id,))
            
            empresa_result = cursor.fetchone()
            if not empresa_result:
                return jsonify({"error": "Empresa no encontrada o no autorizada"}), 403
            direccion_empresa = empresa_result[0]  # Esta será la ubicación física
            catalogos_validar = [
                ('TIPO_CONTRATO', data['id_tipo_contrato']),
                ('JORNADA_LABORAL', data['id_jornada_laboral']),
                ('MODALIDAD_TRABAJO', data['id_modalidad_trabajo']),
                ('AREA_TRABAJO', data['id_area_trabajo'])
            ]
            
            for tabla, id_valor in catalogos_validar:
                cursor.execute(f"SELECT COUNT(*) FROM {tabla} WHERE id = %s", (id_valor,))
                if cursor.fetchone()[0] == 0:
                    return jsonify({"error": f"ID inválido para {tabla}"}), 400
            
            # Validar requerimientos
            for req_id in data['requerimientos']:
                cursor.execute("SELECT COUNT(*) FROM REQUERIMIENTOS WHERE id = %s", (req_id,))
                if cursor.fetchone()[0] == 0:
                    return jsonify({"error": f"Requerimiento con ID {req_id} no existe"}), 400
            
            insert_empleo = """
                INSERT INTO EMPLEO (
                    nombre_puesto, sueldo, descripccion,
                    id_TipoContrato, id_JornadaLaboral, id_ModalidadTrabajo,
                    id_Empresa, id_AreaTrabajo
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """
            
            cursor.execute(insert_empleo, (
                data['nombre_puesto'],
                float(data['sueldo']),
                data['descripcion'],
                data['id_tipo_contrato'],
                data['id_jornada_laboral'],
                data['id_modalidad_trabajo'],
                empresa_id,
                data['id_area_trabajo']
            ))
            
            empleo_id = cursor.lastrowid
            for req_id in data['requerimientos']:
                cursor.execute(
                    "INSERT INTO EMPLEO_REQUERIMINETO (id_empleo, id_requerimiento) VALUES (%s, %s)",
                    (empleo_id, req_id)
                )
            conn.commit()
            
            return jsonify({
                "message": "Puesto de trabajo publicado exitosamente",
                "empleo_id": empleo_id,
                "nombre_puesto": data['nombre_puesto'],
                "ubicacion_fisica": direccion_empresa,  # Mostrar la dirección de la empresa
                "empresa_id": empresa_id
            }), 201
            
        except Exception as e:
            conn.rollback()
            return jsonify({'error': f'Error al publicar empleo: {str(e)}'}), 400
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoint para obtener el historial de empleos publicados por la empresa (CORREGIDO)
@app.route('/api/empresa/empleos/historial', methods=['GET'])
@empresa_required
def obtener_historial_empleos(empresa_data):
    try:
        empresa_id = empresa_data['empresa_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            query = """
                SELECT 
                    e.id,
                    e.nombre_puesto,
                    emp.direccion as ubicacion_fisica,
                    e.sueldo,
                    e.descripccion as descripcion,
                    tc.contrato as tipo_contrato,
                    jl.jornada as jornada_laboral,
                    mt.modalidad as modalidad_trabajo,
                    at.area_trabajo,
                    emp.nombre as nombre_empresa,
                    COUNT(ae.id) as total_aplicaciones
                FROM EMPLEO e
                JOIN TIPO_CONTRATO tc ON e.id_TipoContrato = tc.id
                JOIN JORNADA_LABORAL jl ON e.id_JornadaLaboral = jl.id
                JOIN MODALIDAD_TRABAJO mt ON e.id_ModalidadTrabajo = mt.id
                JOIN AREA_TRABAJO at ON e.id_AreaTrabajo = at.id
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                LEFT JOIN APLICACION_EMPLEO ae ON e.id = ae.id_puesto
                WHERE e.id_Empresa = %s
                GROUP BY e.id, e.nombre_puesto, emp.direccion, e.sueldo, e.descripccion,
                         tc.contrato, jl.jornada, mt.modalidad, at.area_trabajo, emp.nombre
                ORDER BY e.id DESC
            """
            
            cursor.execute(query, (empresa_id,))
            empleos = cursor.fetchall()
            
            empleos_list = []
            for empleo in empleos:
                empleo_id = empleo[0]
                
                # Obtener requerimientos para este empleo
                cursor.execute("""
                    SELECT r.id, r.requerimiento 
                    FROM REQUERIMIENTOS r
                    JOIN EMPLEO_REQUERIMINETO er ON r.id = er.id_requerimiento
                    WHERE er.id_empleo = %s
                """, (empleo_id,))
                
                requerimientos = [{'id': req[0], 'nombre': req[1]} for req in cursor.fetchall()]
                
                empleos_list.append({
                    "id": empleo[0],
                    "nombre_puesto": empleo[1],
                    "ubicacion_fisica": empleo[2],  # Dirección de la empresa
                    "sueldo": float(empleo[3]),
                    "descripcion": empleo[4],
                    "tipo_contrato": empleo[5],
                    "jornada_laboral": empleo[6],
                    "modalidad_trabajo": empleo[7],
                    "area_trabajo": empleo[8],
                    "nombre_empresa": empleo[9],
                    "total_aplicaciones": empleo[10],
                    "requerimientos": requerimientos
                })
            
            return jsonify({
                "message": "Historial de empleos obtenido exitosamente",
                "total": len(empleos_list),
                "empleos": empleos_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# ---------- Endpoints de usuarios ----------
# Decorator para verificar que sea un usuario autenticado
def usuario_required(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        try:
            from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity, get_jwt
            verify_jwt_in_request()
            
            current_user_identity = get_jwt_identity()
            
            # Verificar que el identity sea 'usuario'
            if current_user_identity != 'usuario':
                return jsonify({"error": "Acceso denegado. Se requiere autenticación de usuario."}), 403
            
            # Obtener los claims adicionales
            claims = get_jwt()
            
            # Verificar que tenga user_id
            if not claims.get('user_id'):
                return jsonify({"error": "Token de usuario inválido."}), 403
            
            # Crear datos del usuario
            usuario_data = {
                'identity': current_user_identity,
                'user_id': claims.get('user_id'),
                'info_user_id': claims.get('info_user_id'),
                'correo': claims.get('correo'),
                'nombre_completo': claims.get('nombre_completo'),
                'role': claims.get('role')
            }
            
            return f(usuario_data, *args, **kwargs)
            
        except Exception as e:
            error_msg = str(e)
            if 'Invalid payload string' in error_msg:
                return jsonify({"error": "Token JWT corrupto. Vuelva a iniciar sesión."}), 401
            elif 'utf-8' in error_msg:
                return jsonify({"error": "Error de codificación en token. Vuelva a iniciar sesión."}), 401
            elif 'decode' in error_msg:
                return jsonify({"error": "Token inválido. Vuelva a iniciar sesión."}), 401
            else:
                return jsonify({"error": f"Token inválido: {str(e)}"}), 401
    
    return wrapper

# ---------- Endpoints para usuarios ----------

# Endpoint para la página principal - Ver todas las ofertas de trabajo activas
@app.route('/api/usuario/empleos', methods=['GET'])
@usuario_required
def obtener_empleos_disponibles(usuario_data):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Query para obtener todos los empleos activos con la información requerida
            query = """
                SELECT 
                    e.id,
                    e.nombre_puesto,
                    emp.nombre as nombre_empresa,
                    emp.direccion as ubicacion,
                    e.sueldo
                FROM EMPLEO e
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                WHERE emp.estado = TRUE AND emp.aceptado = TRUE
                ORDER BY e.id DESC
            """
            
            cursor.execute(query)
            empleos = cursor.fetchall()
            
            empleos_list = []
            for empleo in empleos:
                empleos_list.append({
                    "id": empleo[0],
                    "nombre_puesto": empleo[1],
                    "empresa": empleo[2],
                    "ubicacion": empleo[3],
                    "sueldo": float(empleo[4]),
                })
            
            return jsonify({
                "message": "Ofertas de trabajo obtenidas exitosamente",
                "total_empleos": len(empleos_list),
                "empleos": empleos_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoint para buscar empleos por área de trabajo usando ID del área en la ruta
@app.route('/api/usuario/empleos/area/<int:area_id>', methods=['GET'])
@usuario_required
def buscar_empleos_por_area_id(usuario_data, area_id):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("SELECT area_trabajo FROM AREA_TRABAJO WHERE id = %s", (area_id,))
            area_result = cursor.fetchone()
            if not area_result:
                return jsonify({"error": "Área de trabajo no encontrada"}), 404
            
            area_nombre = area_result[0]
            query = """
                SELECT 
                    e.id,
                    e.nombre_puesto,
                    emp.nombre as nombre_empresa,
                    emp.direccion as ubicacion,
                    e.sueldo,
                    at.area_trabajo
                FROM EMPLEO e
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                JOIN AREA_TRABAJO at ON e.id_AreaTrabajo = at.id
                WHERE emp.estado = TRUE 
                    AND emp.aceptado = TRUE 
                    AND at.id = %s
                ORDER BY e.id DESC
            """
            
            cursor.execute(query, (area_id,))
            empleos = cursor.fetchall()
            empleos_list = []
            for empleo in empleos:
                empleos_list.append({
                    "id": empleo[0],
                    "nombre_puesto": empleo[1],
                    "empresa": empleo[2],
                    "ubicacion": empleo[3],
                    "sueldo": float(empleo[4]),
                    "area_trabajo": empleo[5]
                })
            
            return jsonify({
                "message": f"Empleos encontrados en el área '{area_nombre}'",
                "area_filtrada": {
                    "id": area_id,
                    "nombre": area_nombre
                },
                "total_resultados": len(empleos_list),
                "empleos": empleos_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoint para obtener detalles completos de una oferta de empleo
@app.route('/api/usuario/empleo/<int:empleo_id>/detalle', methods=['GET'])
@usuario_required
def obtener_detalle_empleo_completo(usuario_data, empleo_id):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("SELECT COUNT(*) FROM EMPLEO e JOIN EMPRESA emp ON e.id_Empresa = emp.id WHERE e.id = %s AND emp.estado = TRUE AND emp.aceptado = TRUE", (empleo_id,))
            if cursor.fetchone()[0] == 0:
                return jsonify({"error": "Oferta de trabajo no encontrada o no disponible"}), 404
            
            # Obtener información completa del empleo
            query = """
                SELECT 
                    e.id,
                    e.nombre_puesto,
                    emp.nombre as nombre_empresa,
                    emp.direccion as ubicacion_empresa,
                    e.sueldo,
                    tc.contrato as tipo_contrato,
                    jl.jornada as jornada_laboral,
                    mt.modalidad as modalidad_trabajo,
                    at.area_trabajo,
                    e.descripccion as descripcion_extendida
                FROM EMPLEO e
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                JOIN TIPO_CONTRATO tc ON e.id_TipoContrato = tc.id
                JOIN JORNADA_LABORAL jl ON e.id_JornadaLaboral = jl.id
                JOIN MODALIDAD_TRABAJO mt ON e.id_ModalidadTrabajo = mt.id
                JOIN AREA_TRABAJO at ON e.id_AreaTrabajo = at.id
                WHERE e.id = %s
            """
            
            cursor.execute(query, (empleo_id,))
            empleo = cursor.fetchone()
            if not empleo:
                return jsonify({"error": "Empleo no encontrado"}), 404
            
            # Obtener requerimientos del empleo
            cursor.execute("""
                SELECT r.id, r.requerimiento 
                FROM REQUERIMIENTOS r
                JOIN EMPLEO_REQUERIMINETO er ON r.id = er.id_requerimiento
                WHERE er.id_empleo = %s
                ORDER BY r.requerimiento ASC
            """, (empleo_id,))
            
            requerimientos = [{'id': req[0], 'descripcion': req[1]} for req in cursor.fetchall()]
            cursor.execute("SELECT COUNT(*) FROM APLICACION_EMPLEO ae JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id WHERE er.id_empleo = %s AND ae.id_aplicante = %s", (empleo_id, usuario_data['user_id']))
            ya_aplico = cursor.fetchone()[0] > 0
            
            # Estructurar la respuesta
            empleo_detalle = {
                "id": empleo[0],
                "nombre_puesto": empleo[1],
                "empresa": {
                    "nombre": empleo[2],
                    "ubicacion": empleo[3]
                },
                "oferta": {
                    "sueldo_mensual": float(empleo[4]),
                    "tipo_contrato": empleo[5],
                    "jornada_laboral": empleo[6],
                    "modalidad_trabajo": empleo[7],
                    "area_trabajo": empleo[8],
                    "descripcion_extendida": empleo[9]
                },
                "requerimientos_empresa": requerimientos,
                "aplicacion": {
                    "ya_aplico": ya_aplico,
                    "puede_aplicar": not ya_aplico
                }
            }
            
            return jsonify({
                "message": "Detalles del empleo obtenidos exitosamente",
                "empleo": empleo_detalle
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoint para aplicar a un empleo (subir CV en base64)
@app.route('/api/usuario/empleo/<int:empleo_id>/aplicar', methods=['POST'])
@usuario_required
def aplicar_a_empleo(usuario_data, empleo_id):
    try:
        if not request.is_json:
            return jsonify({"error": "Se requiere JSON con el CV en base64"}), 400
        data = request.get_json()
        if not data or 'cv_base64' not in data:
            return jsonify({"error": "Se requiere el campo 'cv_base64' con el PDF codificado"}), 400
        
        cv_base64 = data['cv_base64'].strip()
        if not cv_base64:
            return jsonify({"error": "El CV no puede estar vacío"}), 400
        try:
            # Decodificar el CV de base64
            cv_bytes = base64.b64decode(cv_base64)
            
            # Validar que sea un PDF (los PDFs empiezan con %PDF)
            if not cv_bytes.startswith(b'%PDF'):
                return jsonify({"error": "El archivo debe ser un PDF válido"}), 400
                
        except Exception:
            return jsonify({"error": "El CV debe estar codificado en base64 válido"}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que el empleo existe y está disponible
            cursor.execute("SELECT e.id, e.nombre_puesto, emp.nombre as nombre_empresa FROM EMPLEO e JOIN EMPRESA emp ON e.id_Empresa = emp.id WHERE e.id = %s AND emp.estado = TRUE AND emp.aceptado = TRUE", (empleo_id,))
            
            empleo_info = cursor.fetchone()
            if not empleo_info:
                return jsonify({"error": "Oferta de trabajo no encontrada o no disponible"}), 404
    
            # Verificar si el usuario ya ha aplicado a este empleo
            cursor.execute("""
                SELECT COUNT(*) FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                WHERE er.id_empleo = %s AND ae.id_aplicante = %s
            """, (empleo_id, usuario_data['user_id']))
            
            if cursor.fetchone()[0] > 0:
                return jsonify({"error": "Ya has aplicado a esta oferta de trabajo"}), 400
            
            # Verificar que el usuario existe y está activo
            cursor.execute("""
                SELECT u.nombre, u.apellido FROM USUARIOS u
                WHERE u.id = %s AND u.estado = TRUE
            """, (usuario_data['user_id'],))
            
            usuario_info = cursor.fetchone()
            if not usuario_info:
                return jsonify({"error": "Usuario no encontrado o inactivo"}), 403
            
            # Obtener el ID del requerimiento de empleo
            cursor.execute("""
                SELECT er.id FROM EMPLEO_REQUERIMINETO er
                WHERE er.id_empleo = %s
            """, (empleo_id,))
            
            empleo_req_result = cursor.fetchone()
            if not empleo_req_result:
                return jsonify({"error": "No se encontraron requerimientos para este empleo"}), 400
            empleo_req_id = empleo_req_result[0]
            
            insert_aplicacion = """
                INSERT INTO APLICACION_EMPLEO (
                    id_aplicante, 
                    id_puesto, 
                    cv_aplicante, 
                    FechaAplicacion,
                    EstadoCV,
                    EstadoAplicacion
                ) VALUES (%s, %s, %s, NOW(), 'no visto', 'en proceso')
            """
            
            cursor.execute(insert_aplicacion, (
                usuario_data['user_id'],
                empleo_req_id,  # ID de EMPLEO_REQUERIMINETO
                cv_base64
            ))
            
            aplicacion_id = cursor.lastrowid
            conn.commit()
            
            return jsonify({
                "message": "¡Aplicación enviada exitosamente!",
                "aplicacion": {
                    "id": aplicacion_id,
                    "empleo": {
                        "id": empleo_info[0],
                        "nombre_puesto": empleo_info[1],
                        "empresa": empleo_info[2]
                    },
                    "aplicante": f"{usuario_info[0]} {usuario_info[1]}",
                    "fecha_aplicacion": datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                    "estado_cv": "no visto",
                    "estado_aplicacion": "en proceso"
                }
            }), 201
            
        except Exception as e:
            conn.rollback()
            return jsonify({'error': f'Error al enviar aplicación: {str(e)}'}), 400
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoint auxiliar para convertir PDF a base64
@app.route('/api/utils/pdf-to-base64', methods=['POST'])
def pdf_to_base64():
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No se encontró archivo"}), 400
        file = request.files['file']
        if file.filename == '':
            return jsonify({"error": "No se seleccionó archivo"}), 400
        if not file.filename.lower().endswith('.pdf'):
            return jsonify({"error": "Solo se permiten archivos PDF"}), 400
        
        file_content = file.read()
        
        # Validar que sea PDF
        if not file_content.startswith(b'%PDF'):
            return jsonify({"error": "El archivo no es un PDF válido"}), 400
        
        base64_content = base64.b64encode(file_content).decode('utf-8')
        
        return jsonify({
            "message": "PDF convertido a base64 exitosamente",
            "filename": file.filename,
            "size_bytes": len(file_content),
            "cv_base64": base64_content
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error al procesar archivo: {str(e)}'}), 500

# Endpoint para obtener las aplicaciones del usuario
@app.route('/api/usuario/mis-aplicaciones', methods=['GET'])
@usuario_required
def obtener_mis_aplicaciones(usuario_data):
    try:
        user_id = usuario_data['user_id']
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Query para obtener todas las aplicaciones del usuario con información completa
            query = """
                SELECT 
                    ae.id as aplicacion_id,
                    e.nombre_puesto,
                    emp.nombre as nombre_empresa,
                    emp.direccion as direccion_empresa,
                    ae.FechaAplicacion,
                    ae.EstadoCV,
                    ae.EstadoAplicacion
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                WHERE ae.id_aplicante = %s AND ae.EstadoAplicacion != 'cancelado'
                ORDER BY ae.FechaAplicacion DESC
            """
            
            cursor.execute(query, (user_id,))
            aplicaciones = cursor.fetchall()
            
            aplicaciones_list = []
            for aplicacion in aplicaciones:
                # Formatear la fecha
                fecha_aplicacion = aplicacion[4]
                if isinstance(fecha_aplicacion, datetime):
                    fecha_str = fecha_aplicacion.strftime('%Y-%m-%d %H:%M:%S')
                else:
                    fecha_str = str(fecha_aplicacion)
                
                aplicaciones_list.append({
                    "aplicacion_id": aplicacion[0],
                    "nombre_puesto": aplicacion[1],
                    "empresa": {
                        "nombre": aplicacion[2],
                        "direccion": aplicacion[3]
                    },
                    "aplicacion": {
                        "fecha_aplicacion": fecha_str,
                        "estado_cv": aplicacion[5],
                        "estado_aplicacion": aplicacion[6]
                    }
                })
            
            return jsonify({
                "message": "Aplicaciones obtenidas exitosamente",
                "aplicaciones": aplicaciones_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoint para eliminar/cancelar una aplicación del usuario
@app.route('/api/usuario/aplicacion/<int:aplicacion_id>/cancelar', methods=['DELETE'])
@usuario_required
def cancelar_aplicacion(usuario_data, aplicacion_id):
    try:
        user_id = usuario_data['user_id']
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que la aplicación existe y pertenece al usuario
            cursor.execute("""
                SELECT ae.id, e.nombre_puesto, emp.nombre as nombre_empresa, ae.EstadoAplicacion
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                WHERE ae.id = %s AND ae.id_aplicante = %s
            """, (aplicacion_id, user_id))
            
            aplicacion_info = cursor.fetchone()
            if not aplicacion_info:
                return jsonify({"error": "Aplicación no encontrada o no autorizada"}), 404
            
            estado_actual = aplicacion_info[3]
            if estado_actual in ['cancelado', 'Finalizado']:
                return jsonify({
                    "error": f"No se puede cancelar una aplicación que ya está en estado '{estado_actual}'"
                }), 400
            
            # Actualizar el estado de la aplicación a "cancelado"
            cursor.execute("""
                UPDATE APLICACION_EMPLEO 
                SET EstadoAplicacion = 'cancelado'
                WHERE id = %s AND id_aplicante = %s
            """, (aplicacion_id, user_id))
            
            # Verificar que se actualizó correctamente
            if cursor.rowcount == 0:
                return jsonify({"error": "No se pudo cancelar la aplicación"}), 500
            
            conn.commit()
            
            return jsonify({
                "message": "Aplicación cancelada exitosamente",
                "aplicacion_cancelada": {
                    "id": aplicacion_info[0],
                    "nombre_puesto": aplicacion_info[1],
                    "nombre_empresa": aplicacion_info[2],
                    "estado_actual": "cancelado"
                }
            }), 200
            
        except Exception as e:
            conn.rollback()
            return jsonify({'error': f'Error al cancelar aplicación: {str(e)}'}), 400
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# ---------- Endpoints de empresa Parte 2 ----------
# Endpoint para obtener todas las aplicaciones recibidas por la empresa
@app.route('/api/empresa/aplicaciones', methods=['GET'])
@empresa_required
def obtener_aplicaciones_recibidas(empresa_data):
    try:
        empresa_id = empresa_data['empresa_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Query para obtener todas las aplicaciones a empleos de esta empresa
            query = """
                SELECT 
                    ae.id as aplicacion_id,
                    ae.FechaAplicacion,
                    CONCAT(u.nombre, ' ', u.apellido) as nombre_completo,
                    e.nombre_puesto,
                    iu.correo,
                    ae.EstadoCV,
                    ae.EstadoAplicacion,
                    e.id as empleo_id,
                    u.id as usuario_id
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN USUARIOS u ON ae.id_aplicante = u.id
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                WHERE e.id_Empresa = %s AND ae.EstadoAplicacion != 'cancelado'
                ORDER BY ae.FechaAplicacion DESC
            """
            
            cursor.execute(query, (empresa_id,))
            aplicaciones = cursor.fetchall()
            
            aplicaciones_list = []
            for aplicacion in aplicaciones:
                # Formatear la fecha
                fecha_aplicacion = aplicacion[1]
                if isinstance(fecha_aplicacion, datetime):
                    fecha_str = fecha_aplicacion.strftime('%Y-%m-%d %H:%M:%S')
                else:
                    fecha_str = str(fecha_aplicacion)
                
                aplicaciones_list.append({
                    "aplicacion_id": aplicacion[0],
                    "fecha_aplicacion": fecha_str,
                    "aplicante": {
                        "id": aplicacion[8],
                        "nombre_completo": aplicacion[2],
                        "correo": aplicacion[4]
                    },
                    "puesto": {
                        "id": aplicacion[7],
                        "nombre_puesto": aplicacion[3]
                    },
                    "estados": {
                        "estado_cv": aplicacion[5],
                        "estado_aplicacion": aplicacion[6]
                    }
                })
            
            return jsonify({
                "message": "Aplicaciones recibidas obtenidas exitosamente",
                "aplicaciones": aplicaciones_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# 1. Endpoint para ver CV (automáticamente marca como visto)
@app.route('/api/empresa/aplicacion/<int:aplicacion_id>/cv', methods=['GET'])
@empresa_required
def ver_cv_aplicante(empresa_data, aplicacion_id):
    try:
        empresa_id = empresa_data['empresa_id']
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que la aplicación pertenece a un empleo de esta empresa
            query_verificar = """
                SELECT 
                    ae.id,
                    ae.cv_aplicante,
                    ae.EstadoCV,
                    ae.EstadoAplicacion,
                    CONCAT(u.nombre, ' ', u.apellido) as nombre_completo,
                    e.nombre_puesto,
                    emp.nombre as nombre_empresa,
                    iu.correo as correo_aplicante
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                JOIN USUARIOS u ON ae.id_aplicante = u.id
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                WHERE ae.id = %s AND emp.id = %s
            """
            
            cursor.execute(query_verificar, (aplicacion_id, empresa_id))
            aplicacion_info = cursor.fetchone()
            if not aplicacion_info:
                return jsonify({"error": "Aplicación no encontrada o no autorizada"}), 404
            
            cv_base64 = aplicacion_info[1]
            estado_cv_actual = aplicacion_info[2]
            
            # Si el CV no ha sido visto, marcarlo como visto automáticamente
            if estado_cv_actual == 'no visto':
                cursor.execute("""
                    UPDATE APLICACION_EMPLEO 
                    SET EstadoCV = 'visto'
                    WHERE id = %s
                """, (aplicacion_id,))
                conn.commit()
                estado_cv_nuevo = 'visto'
            else:
                estado_cv_nuevo = estado_cv_actual
            
            return jsonify({
                "message": "CV obtenido exitosamente",
                "aplicacion": {
                    "id": aplicacion_info[0],
                    "nombre_aplicante": aplicacion_info[4],
                    "puesto": aplicacion_info[5],
                    "empresa": aplicacion_info[6],
                    "correo_aplicante": aplicacion_info[7],
                    "estado_cv": estado_cv_nuevo,
                    "estado_aplicacion": aplicacion_info[3],
                    "cv_base64": str(cv_base64),
                    "accion_realizada": "CV marcado como visto" if estado_cv_actual == 'no visto' else "CV ya había sido visto anteriormente"
                }
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/empresa/aplicacion/<int:aplicacion_id>/finalista', methods=['PUT'])
@empresa_required
def marcar_como_finalista(empresa_data, aplicacion_id):
    """Marcar aplicación como finalista"""
    try:
        empresa_id = empresa_data['empresa_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que la aplicación pertenece a la empresa y obtener info
            query_verificar = """
                SELECT 
                    ae.id,
                    ae.EstadoAplicacion,
                    CONCAT(u.nombre, ' ', u.apellido) as nombre_completo,
                    e.nombre_puesto,
                    iu.correo
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                JOIN USUARIOS u ON ae.id_aplicante = u.id
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                WHERE ae.id = %s AND emp.id = %s
            """
            
            cursor.execute(query_verificar, (aplicacion_id, empresa_id))
            aplicacion_info = cursor.fetchone()
            
            if not aplicacion_info:
                return jsonify({"error": "Aplicación no encontrada o no autorizada"}), 404
            
            estado_actual = aplicacion_info[1]
            
            # Verificar que el estado permita cambiar a finalista
            if estado_actual in ['cancelado', 'Finalizado']:
                return jsonify({
                    "error": f"No se puede marcar como finalista una aplicación que está '{estado_actual}'"
                }), 400
            
            if estado_actual == 'finalista':
                return jsonify({
                    "message": "El aplicante ya está marcado como finalista",
                    "aplicacion": {
                        "id": aplicacion_info[0],
                        "nombre_aplicante": aplicacion_info[2],
                        "puesto": aplicacion_info[3],
                        "correo": aplicacion_info[4],
                        "estado_actual": estado_actual
                    }
                }), 200
            
            # Actualizar estado a finalista
            cursor.execute("""
                UPDATE APLICACION_EMPLEO 
                SET EstadoAplicacion = 'finalista'
                WHERE id = %s
            """, (aplicacion_id,))
            
            if cursor.rowcount == 0:
                return jsonify({"error": "No se pudo actualizar el estado"}), 500
            
            conn.commit()
            
            return jsonify({
                "message": "Aplicante marcado como finalista exitosamente",
                "aplicacion": {
                    "id": aplicacion_info[0],
                    "nombre_aplicante": aplicacion_info[2],
                    "puesto": aplicacion_info[3],
                    "correo": aplicacion_info[4],
                    "estado_anterior": estado_actual,
                    "estado_actual": "finalista"
                }
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# 3. Endpoint para marcar aplicante como no apto (finalizado)
@app.route('/api/empresa/aplicacion/<int:aplicacion_id>/finalizar', methods=['PUT'])
@empresa_required
def marcar_proceso_finalizado(empresa_data, aplicacion_id):
    try:
        empresa_id = empresa_data['empresa_id']
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que la aplicación pertenece a la empresa y obtener info
            query_verificar = """
                SELECT 
                    ae.id,
                    ae.EstadoAplicacion,
                    CONCAT(u.nombre, ' ', u.apellido) as nombre_completo,
                    e.nombre_puesto,
                    iu.correo
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                JOIN USUARIOS u ON ae.id_aplicante = u.id
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                WHERE ae.id = %s AND emp.id = %s
            """
            
            cursor.execute(query_verificar, (aplicacion_id, empresa_id))
            aplicacion_info = cursor.fetchone()
            if not aplicacion_info:
                return jsonify({"error": "Aplicación no encontrada o no autorizada"}), 404
            
            estado_actual = aplicacion_info[1]
            
            # Verificar que el estado permita finalizar
            if estado_actual == 'cancelado':
                return jsonify({
                    "error": "No se puede finalizar una aplicación que fue cancelada por el aplicante"
                }), 400
            
            if estado_actual == 'Finalizado':
                return jsonify({
                    "message": "El proceso ya había sido finalizado anteriormente",
                    "aplicacion": {
                        "id": aplicacion_info[0],
                        "nombre_aplicante": aplicacion_info[2],
                        "puesto": aplicacion_info[3],
                        "correo": aplicacion_info[4],
                        "estado_actual": estado_actual
                    }
                }), 200
            
            # Actualizar estado a finalizado
            cursor.execute("""
                UPDATE APLICACION_EMPLEO 
                SET EstadoAplicacion = 'Finalizado'
                WHERE id = %s
            """, (aplicacion_id,))
            
            if cursor.rowcount == 0:
                return jsonify({"error": "No se pudo actualizar el estado"}), 500
            
            conn.commit()
            
            return jsonify({
                "message": "Proceso finalizado exitosamente - Aplicante marcado como no apto",
                "aplicacion": {
                    "id": aplicacion_info[0],
                    "nombre_aplicante": aplicacion_info[2],
                    "puesto": aplicacion_info[3],
                    "correo": aplicacion_info[4],
                    "estado_anterior": estado_actual,
                    "estado_actual": "Finalizado"
                }
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoint adicional: Obtener detalles completos de una aplicación
@app.route('/api/empresa/aplicacion/<int:aplicacion_id>/detalles', methods=['GET'])
@empresa_required
def obtener_detalles_aplicacion(empresa_data, aplicacion_id):
    """Obtener detalles completos de una aplicación sin mostrar el CV"""
    try:
        empresa_id = empresa_data['empresa_id']
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Query para obtener detalles completos
            query = """
                SELECT 
                    ae.id as aplicacion_id,
                    ae.FechaAplicacion,
                    ae.EstadoCV,
                    ae.EstadoAplicacion,
                    CONCAT(u.nombre, ' ', u.apellido) as nombre_completo,
                    iu.correo,
                    iu.telefono,
                    u.cui,
                    u.genero,
                    u.direccion,
                    u.fecha_nacimiento,
                    e.nombre_puesto,
                    e.sueldo,
                    e.descripccion as descripcion_puesto,
                    emp.nombre as nombre_empresa
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                JOIN USUARIOS u ON ae.id_aplicante = u.id
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                WHERE ae.id = %s AND emp.id = %s
            """
            
            cursor.execute(query, (aplicacion_id, empresa_id))
            aplicacion = cursor.fetchone()
            if not aplicacion:
                return jsonify({"error": "Aplicación no encontrada o no autorizada"}), 404
            
            # Formatear fecha
            fecha_aplicacion = aplicacion[1]
            if isinstance(fecha_aplicacion, datetime):
                fecha_str = fecha_aplicacion.strftime('%Y-%m-%d %H:%M:%S')
            else:
                fecha_str = str(fecha_aplicacion)
            
            detalles = {
                "aplicacion_id": aplicacion[0],
                "fecha_aplicacion": fecha_str,
                "estados": {
                    "cv": aplicacion[2],
                    "aplicacion": aplicacion[3]
                },
                "aplicante": {
                    "nombre_completo": aplicacion[4],
                    "correo": aplicacion[5],
                    "telefono": aplicacion[6],
                    "cui": aplicacion[7],
                    "genero": aplicacion[8],
                    "direccion": aplicacion[9]
                },
                "puesto": {
                    "nombre": aplicacion[11],
                    "sueldo": float(aplicacion[12]),
                    "descripcion": aplicacion[13]
                },
                "empresa": aplicacion[14]
            }
            
            return jsonify({
                "message": "Detalles de aplicación obtenidos exitosamente",
                "aplicacion": detalles
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# ---------- Endpoints extras ----------
@app.route('/api/state', methods=['GET'])
def get_state():
    return jsonify({"status": "API is running"}), 200

# ----------
# Ejecución de la aplicación
# ----------

if __name__ == '__main__':
    with app.app_context():
        try:
            db.create_all()
            print("Base de datos creada correctamente.")
        except Exception as e:
            print(f"Error al crear la base de datos: {e}")
    app.run(debug=True, host='0.0.0.0', port=5000)