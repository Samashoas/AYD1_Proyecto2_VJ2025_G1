from functools import wraps
import hashlib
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

class EMPLEO(db.Model):
    __tablename__ = 'EMPLEO'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    nombre_puesto = db.Column(db.String(50), nullable=False)
    sueldo = db.Column(db.Float, nullable=False)
    descripcion = db.Column(db.Text, nullable=False)
    id_TipoContrato = db.Column(db.Integer, db.ForeignKey('TIPO_CONTRATO.id'), nullable=False)
    id_JornadaLaboral = db.Column(db.Integer, db.ForeignKey('JORNADA_LABORAL.id'), nullable=False)
    id_ModalidadTrabajo = db.Column(db.Integer, db.ForeignKey('MODALIDAD_TRABAJO.id'), nullable=False)
    id_Empresa = db.Column(db.Integer, db.ForeignKey('EMPRESA.id'), nullable=False)

class REQUERIMIENTOS(db.Model):
    __tablename__ = 'REQUERIMIENTOS'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    requerimiento = db.Column(db.String(50), nullable=False)

class EMPLEO_REQUERIMINETO(db.Model):
    __tablename__ = 'EMPLEO_REQUERIMINETO'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    id_Empleo = db.Column(db.Integer, db.ForeignKey('EMPLEO.id'), nullable=False)
    id_Requerimiento = db.Column(db.Integer, db.ForeignKey('REQUERIMIENTOS.id'), nullable=False)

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
                data['genero'], 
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
        
        # Crear token JWT
        token_data = {
            'user_id': usuario.id,
            'info_user_id': info_usuario.id,
            'correo': info_usuario.correo,
            'nombre_completo': f"{usuario.nombre} {usuario.apellido}"
        }
        
        access_token = create_access_token(identity=token_data)
        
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
        
        # Crear token JWT
        token_data = {
            'empresa_id': empresa.id,
            'correo': empresa.correo,
            'nombre_empresa': empresa.nombre
        }
        
        access_token = create_access_token(identity=token_data)
        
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
            # Llamar al stored procedure para dar de baja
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

# Endpoint para obtener todos los usuarios activos
@app.route('/api/admin/usuarios', methods=['GET'])
@admin_required
def obtener_usuarios(current_user):
    try:
        # Consulta SQL para obtener la info de los usuarios, cambiar con el sp cuando esté
        query = """SELECT nombre, apellido, cui, genero, direccion, estado FROM USUARIOS"""
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute(query)
            usuarios = cursor.fetchall()
            usuarios_list = []
            for usuario in usuarios:
                usuarios_list.append({
                    "nombre": usuario[0],
                    "apellido": usuario[1],
                    "cui": usuario[2],
                    "genero": usuario[3],
                    "direccion": usuario[4],
                    "estado": "activo" if usuario[5] else "inactivo"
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

# Endpoint para dar de baja un usuario
@app.route('/api/admin/usuarios/<int:usuario_id>/dar-baja', methods=['PUT'])
@admin_required
def dar_baja_usuario(current_user, usuario_id):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        try:
            cursor.execute("SELECT COUNT(*) FROM USUARIOS WHERE id = %s", (usuario_id,))
            exists = cursor.fetchone()[0]
            if exists == 0:
                return jsonify({'error': 'El usuario especificado no existe'}), 404
            
            cursor.execute("UPDATE USUARIOS SET estado = FALSE WHERE id = %s", (usuario_id,))
            conn.commit()
            return jsonify({
                "message": "Usuario dado de baja exitosamente",
                "usuario_id": usuario_id,
                "estado": "inactivo"
            }), 200
            
        except Exception as e:
            conn.rollback()
            return jsonify({'error': f'Error al dar de baja: {str(e)}'}), 400
            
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