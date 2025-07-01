from functools import wraps
from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity, get_jwt
from sqlalchemy import create_engine
from sqlalchemy import func
from datetime import datetime, timedelta
from sqlalchemy.exc import IntegrityError
from flask_mail import Mail, Message
from dotenv import load_dotenv
import os
import hashlib  
import secrets  
import base64   

load_dotenv()

# No cambiar, se mandará a un .env cuando terminemos el proyecto
# DB_USER = 'admin'
# DB_PASSWORD = 'AYD1_G1_Proyecto2F2'
# DB_HOST = "techtrabajog1.c3o2y2yem9vz.us-east-2.rds.amazonaws.com"
# DB_PORT = '3306'
# DB_NAME = 'TechTrabajo'

# Variables de Entorno - 1
DB_USER = os.getenv('DB_USER')
DB_PASSWORD = os.getenv('DB_PASSWORD')
DB_HOST = os.getenv('DB_HOST')
DB_PORT = os.getenv('DB_PORT')
DB_NAME = os.getenv('DB_NAME')

engine = create_engine(f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}")

app = Flask(__name__)
CORS(app)
app.config['SQLALCHEMY_DATABASE_URI'] = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'clave_super_secreta'
app.config['MAIL_USERNAME'] = 'techtrabajoayd1g1@gmail.com'
app.config['MAIL_PASSWORD'] = 'rkve gdog atru edlg'
app.config['MAIL_DEFAULT_SENDER'] = 'techtrabajoayd1g1@gmail.com'
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USE_SSL'] = False
db = SQLAlchemy(app)
bcrypt = Bcrypt(app)
jwt = JWTManager(app)
mail = Mail(app)

# ---------- Modelado de tablas ----------
class INFO_USUARIOS(db.Model):
    __tablename__ = 'INFO_USUARIOS'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    telefono = db.Column(db.String(15), nullable=False)
    correo = db.Column(db.String(50), nullable=False, unique=True)
    passw = db.Column(db.String(128), nullable=False, unique=True)
    foto = db.Column(db.Text, nullable=False)
    dpi = db.Column(db.Text, nullable=False)
    estado_correo = db.Column(db.Boolean, nullable=False, default=False)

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
    foto = db.Column(db.Text, nullable=False)
    id_GiroNegocio = db.Column(db.Integer, db.ForeignKey('GIRO_NEGOCIO.id'), nullable=False)
    estado_correo = db.Column(db.Boolean, nullable=False, default=False)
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
    urgente = db.Column(db.Boolean, nullable=False, default=False)
    modificado = db.Column(db.Boolean, nullable=False, default=False)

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

# Modelado de tablas para la fase 2
class CALIFICACION_EMPRESA(db.Model):
    __tablename__ = 'CALIFICACION_EMPRESA'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    calificacion = db.Column(db.Integer, nullable=False)
    descripccion = db.Column(db.Text, nullable=False)
    id_empresa = db.Column(db.Integer, db.ForeignKey('EMPRESA.id'), nullable=False)
    id_aplicacion = db.Column(db.Integer, db.ForeignKey('APLICACION_EMPLEO.id'), nullable=False)
    id_usuario = db.Column(db.Integer, db.ForeignKey('USUARIOS.id'), nullable=False)

class CATEGORIAS_REPORTES_EMPRESAS(db.Model):
    __tablename__ = 'CATEGORIAS_REPORTES_EMPRESAS'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    categoria = db.Column(db.String(30), nullable=True)

class REPORTAR_EMPRESA(db.Model):
    __tablename__ = 'REPORTAR_EMPRESA'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    descripccion = db.Column(db.Text, nullable=True)
    id_Empresa = db.Column(db.Integer, db.ForeignKey('EMPRESA.id'), nullable=False)
    id_CatergoriaReporteE = db.Column(db.Integer, db.ForeignKey('CATEGORIAS_REPORTES_EMPRESAS.id'), nullable=False)
    id_aplicacion = db.Column(db.Integer, db.ForeignKey('APLICACION_EMPLEO.id'), nullable=False)
    id_usuario = db.Column(db.Integer, db.ForeignKey('USUARIOS.id'), nullable=False)

class CATEGORIA_REPORTE_USUARIOS(db.Model):
    __tablename__ = 'CATEGORIA_REPORTE_USUARIOS'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    categoria = db.Column(db.String(30), nullable=True)

class REPORTAR_USUARIOS(db.Model):
    __tablename__ = 'REPORTAR_USUARIOS'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    descripccion = db.Column(db.Text, nullable=True)
    id_usuario = db.Column(db.Integer, db.ForeignKey('USUARIOS.id'), nullable=False)
    id_CatergoriaReporteU = db.Column(db.Integer, db.ForeignKey('CATEGORIA_REPORTE_USUARIOS.id'), nullable=False)

class TOKENS_USUARIOS(db.Model):
    __tablename__ = 'TOKENS_USUARIOS'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    id_info_usuario = db.Column(db.Integer, db.ForeignKey('INFO_USUARIOS.id'), nullable=False)
    token = db.Column(db.String(255), nullable=False, unique=True)
    tipo = db.Column(db.Enum('verificacion_email', 'recuperacion_password'), nullable=False)
    usado = db.Column(db.Boolean, nullable=False, default=False)
    fecha_creacion = db.Column(db.DateTime, nullable=False, default=func.now())
    fecha_expiracion = db.Column(db.DateTime, nullable=False)

class TOKENS_EMPRESAS(db.Model):
    __tablename__ = 'TOKENS_EMPRESAS'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    id_empresa = db.Column(db.Integer, db.ForeignKey('EMPRESA.id'), nullable=False)
    token = db.Column(db.String(255), nullable=False, unique=True)
    tipo = db.Column(db.Enum('verificacion_email', 'recuperacion_password'), nullable=False)
    usado = db.Column(db.Boolean, nullable=False, default=False)
    fecha_creacion = db.Column(db.DateTime, nullable=False, default=func.now())
    fecha_expiracion = db.Column(db.DateTime, nullable=False)

# ---------- Endpoints de registro y autenticación ----------

# Endpoint para registrar a un nuevo usuario
@app.route('/api/registro/usuario', methods=['POST'])
def registrar_usuario():
    try:
        data = request.get_json()
        if not data or not all(key in data for key in ['nombre', 'apellido', 'cui', 'genero', 'direccion', 'fechaNacimiento', 'telefono', 'correo', 'password', 'foto', 'dpi']):
            return jsonify({'error': 'Todos los campos son requeridos'}), 400

        # Validar longitud del CUI
        if len(str(data['cui'])) != 13:
            return jsonify({'error': 'El CUI debe tener exactamente 13 dígitos'}), 400
        
        # Validar género
        if data['genero'] not in ['hombre', 'mujer', 'otro']:
            return jsonify({'error': 'Género no válido'}), 400
        
        # Encriptar la contraseña
        hashed_password = bcrypt.generate_password_hash(data['password']).decode('utf-8')

        conn = db.engine.raw_connection()
        cursor = conn.cursor()

        try:
            cursor.callproc('sp_register_new_user', [ 
                data['telefono'],
                data['correo'],
                hashed_password,
                data['foto'],
                data['dpi'],
                data['nombre'],
                data['apellido'],
                int(data['cui']),
                data['genero'].lower(),
                data['direccion'],
                data['fechaNacimiento']
            ]) 
            conn.commit()
            
            # Obtener el ID del usuario recién creado
            cursor.execute("SELECT id FROM INFO_USUARIOS WHERE correo = %s", (data['correo'],))
            info_usuario_id = cursor.fetchone()[0]
            
            # Generar token de verificación
            token_verificacion = generar_token_unico()
            fecha_expiracion = datetime.utcnow() + timedelta(hours=24)
            
            # Guardar token en la base de datos
            cursor.execute("""
                INSERT INTO TOKENS_USUARIOS (id_info_usuario, token, tipo, fecha_expiracion)
                VALUES (%s, %s, 'verificacion_email', %s)
            """, (info_usuario_id, token_verificacion, fecha_expiracion))
            conn.commit()
            
            # Enviar correo de verificación
            nombre_completo = f"{data['nombre']} {data['apellido']}"
            correo_enviado, mensaje_correo = enviar_correo_verificacion(
                data['correo'], 
                nombre_completo, 
                token_verificacion
            )
            
            return jsonify({
                'message': 'Usuario registrado exitosamente. Revisa tu correo para verificar tu cuenta.',
                'usuario': {
                    'nombre': data['nombre'],
                    'apellido': data['apellido'],
                    'correo': data['correo']
                },
                'verificacion': {
                    'correo_enviado': correo_enviado,
                    'mensaje': 'Se ha enviado un código de verificación a tu correo electrónico'
                }
            }), 201
        
        except IntegrityError as e:
            conn.rollback()
            error_msg = str(e.orig)
            
            if 'correo' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'El correo ya está registrado'}), 409
            elif 'cui' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'El CUI ya está registrado'}), 409
            elif 'passw' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'Error en la contraseña (duplicada)'}), 409
            else:
                return jsonify({'error': f'Error de integridad: {error_msg}'}), 400
        
        except Exception as e:
            conn.rollback()
            error_msg = str(e)
            print(f"Error en registro: {error_msg}")
            return jsonify({'error': f'Error al registrar usuario: {error_msg}'}), 500
        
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
        if not data or not all(key in data for key in ['nombre', 'nit', 'direccion', 'correo', 'passw', 'foto', 'id_GiroNegocio', 'telefono']):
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
                data['foto'],
                int(data['id_GiroNegocio']),
                data['telefono']
            ])
            conn.commit()
            # Obtener el ID de la empresa recién creada
            cursor.execute("SELECT id FROM EMPRESA WHERE correo = %s", (data['correo'],))
            empresa_id = cursor.fetchone()[0]
            
            # Generar token de verificación
            token_verificacion = generar_token_unico()
            fecha_expiracion = datetime.utcnow() + timedelta(hours=24)
            
            # Guardar token en la base de datos para empresas
            cursor.execute("""
                INSERT INTO TOKENS_EMPRESAS (id_empresa, token, tipo, fecha_expiracion)
                VALUES (%s, %s, 'verificacion_email', %s)
            """, (empresa_id, token_verificacion, fecha_expiracion))
            conn.commit()
            
            # Enviar correo de verificación
            correo_enviado, mensaje_correo = enviar_correo_verificacion_empresa(
                data['correo'], 
                data['nombre'], 
                token_verificacion
            )
            
            return jsonify({
                "message": "Empresa registrada exitosamente. Revisa tu correo para verificar tu cuenta empresarial.",
                "empresa": {
                    "nombre": data['nombre'],
                    "correo": data['correo'],
                    "nit": data['nit']
                },
                "verificacion": {
                    "correo_enviado": correo_enviado,
                    "mensaje": "Se ha enviado un código de verificación a tu correo electrónico empresarial"
                },
                "nota": "Tu empresa debe ser aprobada por un administrador antes de poder publicar empleos"
            }), 201
        
        except IntegrityError as e:
            conn.rollback()
            error_msg = str(e.orig)
            
            if 'correo' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'El correo electrónico ya está registrado'}), 409
            elif 'nit' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'El NIT ya está registrado'}), 409
            elif 'passw' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'La contraseña ya está en uso'}), 409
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
                'login_time': datetime.utcnow().isoformat(),
                'correo_verificado': info_usuario.estado_correo  # Agregar estado de verificación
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
            },
            "verificacion": {
                "correo_verificado": info_usuario.estado_correo,
                "requiere_verificacion": not info_usuario.estado_correo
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
                'login_time': datetime.utcnow().isoformat(),
                'correo_verificado': empresa.estado_correo  # Agregar estado de verificación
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
            },
            "verificacion": {
                "correo_verificado": empresa.estado_correo,
                "requiere_verificacion": not empresa.estado_correo
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Endpoinst  para la parte del administrador, se hará en dos pasos, el primero
# con corroe y contraseña normal, genera un token temporal y ya lueog hace la desencrpitación.
admin_temp_tokens = {}

# Configuración del administrador
# ADMIN_EMAIL = "admin@gmail.com"
# ADMIN_PASSWORD = "Contra01"
# ADMIN_FILE_PASSWORD = "ContraSegura123"

# Variables de Entorno - 2
ADMIN_EMAIL = os.getenv('ADMIN_EMAIL')
ADMIN_PASSWORD = os.getenv('ADMIN_PASSWORD')
ADMIN_FILE_PASSWORD = os.getenv('ADMIN_FILE_PASSWORD')

# Función de encriptación simple
def encrypt_password(password):
    salt = "ayd1_salt_2025"
    return hashlib.sha256((password + salt).encode()).hexdigest()

def verify_encrypted_password(encrypted_password):
    expected = encrypt_password(ADMIN_FILE_PASSWORD)
    return encrypted_password == expected

# ---------- Endpoints simplificados para admin ----------

@app.route('/api/login/admin/step1', methods=['POST'])
def admin_login_step1():
    try:
        data = request.get_json()
        
        if not data or 'correo' not in data or 'passw' not in data:
            return jsonify({'error': 'Correo y contraseña son requeridos'}), 400
        
        correo = data['correo']
        passw = data['passw']
        
        # Validar credenciales básicas
        if correo != ADMIN_EMAIL or passw != ADMIN_PASSWORD:
            return jsonify({'error': 'Credenciales incorrectas'}), 401
        
        # Generar token temporal simple
        temp_token = secrets.token_urlsafe(32)
        expiry = datetime.utcnow() + timedelta(minutes=10)
        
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
            "next_step": "/api/login/admin/step2"
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error: {str(e)}'}), 500


@app.route('/api/login/admin/step2', methods=['POST'])
def admin_login_step2():
    try:
        # Obtener token temporal del header
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Token temporal requerido'}), 401
        
        temp_token = auth_header.split(' ')[1]
        
        # Verificar token temporal
        if temp_token not in admin_temp_tokens:
            return jsonify({'error': 'Token temporal inválido'}), 401
        
        token_data = admin_temp_tokens[temp_token]
        
        # Verificar expiración
        if datetime.utcnow() > token_data['expires']:
            del admin_temp_tokens[temp_token]
            return jsonify({'error': 'Token temporal expirado'}), 401
        
        # Verificar que sea paso 1
        if token_data['step'] != 1:
            return jsonify({'error': 'Paso inválido'}), 400
        
        # Procesar archivo o contraseña encriptada
        encrypted_password = None
        
        if 'file' in request.files:
            file = request.files['file']
            if file.filename != 'auth.ayd1':
                return jsonify({'error': 'El archivo debe llamarse auth.ayd1'}), 400
            encrypted_password = file.read().decode('utf-8').strip()
            
        elif request.is_json:
            data = request.get_json()
            if 'encrypted_password' not in data:
                return jsonify({'error': 'Contraseña encriptada requerida'}), 400
            encrypted_password = data['encrypted_password']
            
        else:
            return jsonify({'error': 'Archivo o contraseña encriptada requerida'}), 400
        
        # Verificar contraseña encriptada
        if not verify_encrypted_password(encrypted_password):
            return jsonify({'error': 'Contraseña encriptada incorrecta'}), 401
        
        # Limpiar token temporal
        del admin_temp_tokens[temp_token]
        
        # Crear token JWT final
        final_token = create_access_token(
            identity='admin',
            expires_delta=timedelta(hours=8),
            additional_claims={
                'correo': token_data['correo'],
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
        query = """ 
            SELECT emp.id, emp.nombre, emp.nit, emp.correo, emp.direccion, 
                   gn.tipo_negocio, emp.telefono, emp.foto, emp.estado_correo,
                   emp.aceptado, emp.estado, gn.id as giro_id
            FROM EMPRESA emp
            JOIN GIRO_NEGOCIO gn ON emp.id_GiroNegocio = gn.id
            WHERE emp.estado = TRUE AND emp.aceptado = FALSE
            ORDER BY emp.nombre ASC
        """
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute(query)
            empresas = cursor.fetchall()
            empresas_list = []
            for empresa in empresas:
                foto_base64 = empresa[7]
                if isinstance(foto_base64, bytes):
                    foto_base64 = foto_base64.decode('utf-8')
                empresas_list.append({
                    "id": empresa[0],
                    "nombre": empresa[1],
                    "nit": empresa[2],
                    "correo": empresa[3],
                    "direccion": empresa[4],
                    "giro_negocio": {
                        "id": empresa[11],
                        "nombre": empresa[5]
                    },
                    "telefono": empresa[6],
                    "foto": foto_base64,  # Imagen en base64
                    "estado_correo": empresa[8],
                    "aceptado": empresa[9],
                    "estado": empresa[10]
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
        query = """ 
            SELECT emp.id, emp.nombre, emp.nit, emp.correo, emp.direccion, 
                   gn.tipo_negocio, emp.telefono, emp.foto, emp.estado_correo,
                   emp.aceptado, emp.estado, gn.id as giro_id
            FROM EMPRESA emp
            JOIN GIRO_NEGOCIO gn ON emp.id_GiroNegocio = gn.id
            WHERE emp.estado = TRUE AND emp.aceptado = TRUE
            ORDER BY emp.nombre ASC
        """
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute(query)
            empresas = cursor.fetchall()
            empresas_list = []
            for empresa in empresas:
                foto_base64 = empresa[7]
                if isinstance(foto_base64, bytes):
                    foto_base64 = foto_base64.decode('utf-8')
                empresas_list.append({
                    "id": empresa[0],
                    "nombre": empresa[1],
                    "nit": empresa[2],
                    "correo": empresa[3],
                    "direccion": empresa[4],
                    "giro_negocio": {
                        "id": empresa[11],
                        "nombre": empresa[5]
                    },
                    "telefono": empresa[6],
                    "foto": foto_base64,  # Imagen en base64
                    "estado_correo": empresa[8],
                    "aceptado": empresa[9],
                    "estado": empresa[10]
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
        query = """
            SELECT u.id, u.nombre, u.apellido, u.cui, u.genero, u.direccion, 
                   u.fecha_nacimiento, iu.telefono, iu.correo, u.estado,
                   iu.estado_correo, iu.foto, iu.dpi, iu.id as info_usuario_id
            FROM USUARIOS u
            JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
            WHERE u.estado = TRUE
            ORDER BY u.nombre ASC, u.apellido ASC
        """
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute(query)
            usuarios = cursor.fetchall()
            usuarios_list = []
            for usuario in usuarios:
                foto_perfil_base64 = usuario[11]
                dpi_base64 = usuario[12]
                if isinstance(foto_perfil_base64, bytes):
                    foto_perfil_base64 = foto_perfil_base64.decode('utf-8')
                if isinstance(dpi_base64, bytes):
                    dpi_base64 = dpi_base64.decode('utf-8')
                usuarios_list.append({
                    "id": usuario[0],
                    "nombre": usuario[1],
                    "apellido": usuario[2],
                    "nombre_completo": f"{usuario[1]} {usuario[2]}",
                    "cui": usuario[3],
                    "genero": usuario[4],
                    "direccion": usuario[5],
                    "fecha_nacimiento": usuario[6].strftime('%Y-%m-%d') if usuario[6] else None,
                    "telefono": usuario[7],
                    "correo": usuario[8],
                    "estado": "activo" if usuario[9] else "inactivo",
                    "estado_correo": usuario[10],
                    "correo_verificado": usuario[10],
                    "foto_perfil_base64": foto_perfil_base64,  # Foto de perfil en base64
                    "dpi_base64": dpi_base64,  # DPI en base64
                    "info_usuario_id": usuario[13]
                })
            
            return jsonify({
                "message": "Usuarios obtenidos exitosamente",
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
    @jwt_required()
    def wrapper(*args, **kwargs):
        try:
            identity = get_jwt_identity()
            claims = get_jwt()
            
            if not identity or identity != 'empresa':
                return jsonify({'error': 'Token de empresa inválido'}), 401
                
            # Extraer datos de la empresa desde los claims
            empresa_data = {
                'empresa_id': claims.get('empresa_id'),
                'correo': claims.get('correo'),
                'nombre_empresa': claims.get('nombre_empresa'),
                'role': claims.get('role')
            }
            
            return f(empresa_data, *args, **kwargs)
        except Exception as e:
            return jsonify({'error': 'Token inválido'}), 401
    
    return wrapper

# Endpoint para obtener catálogos necesarios para publicar empleo
@app.route('/api/empresa/catalogos', methods=['GET'])
@empresa_required
def obtener_catalogos(empresa_data):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            catalogos = {}
            
            # Obtener tipos de contrato
            cursor.execute("SELECT id, contrato FROM TIPO_CONTRATO")
            catalogos['tipos_contrato'] = [{'id': row[0], 'contrato': row[1]} for row in cursor.fetchall()]
            
            # Obtener jornadas laborales
            cursor.execute("SELECT id, jornada FROM JORNADA_LABORAL")
            catalogos['jornadas_laborales'] = [{'id': row[0], 'jornada': row[1]} for row in cursor.fetchall()]
            
            # Obtener modalidades de trabajo
            cursor.execute("SELECT id, modalidad FROM MODALIDAD_TRABAJO")
            catalogos['modalidades_trabajo'] = [{'id': row[0], 'modalidad': row[1]} for row in cursor.fetchall()]
            
            # Obtener áreas de trabajo
            cursor.execute("SELECT id, area_trabajo FROM AREA_TRABAJO")
            catalogos['areas_trabajo'] = [{'id': row[0], 'area_trabajo': row[1]} for row in cursor.fetchall()]
            
            # Obtener requerimientos
            cursor.execute("SELECT id, requerimiento FROM REQUERIMIENTOS")
            catalogos['requerimientos'] = [{'id': row[0], 'requerimiento': row[1]} for row in cursor.fetchall()]
            
            return jsonify(catalogos), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/empresa/empleo/publicar', methods=['POST'])
@empresa_required
def publicar_empleo(empresa_data):
    try:
        data = request.get_json()
        required_fields = ['nombre_puesto', 'sueldo', 'descripcion', 'id_tipo_contrato', 'id_jornada_laboral', 'id_modalidad_trabajo', 'id_area_trabajo', 'requerimientos']
        if not data or not all(key in data for key in required_fields):
            return jsonify({'error': 'Todos los campos requeridos deben estar presentes'}), 400
        
        if not isinstance(data['sueldo'], (int, float)) or data['sueldo'] <= 0:
            return jsonify({'error': 'El sueldo debe ser un número positivo'}), 400
        
        if not isinstance(data['requerimientos'], list) or len(data['requerimientos']) == 0:
            return jsonify({'error': 'Debe proporcionar al menos un requerimiento'}), 400
        
        urgente = data.get('urgente', False)
        if not isinstance(urgente, bool):
            return jsonify({'error': 'El campo urgente debe ser verdadero o falso'}), 400
        
        empresa_id = empresa_data['empresa_id']
        requerimientos_str = ','.join(map(str, data['requerimientos']))
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                INSERT INTO EMPLEO (
                    nombre_puesto, sueldo, descripccion,
                    id_TipoContrato, id_JornadaLaboral, id_ModalidadTrabajo,
                    id_Empresa, id_AreaTrabajo, urgente
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (
                data['nombre_puesto'],
                data['sueldo'],
                data['descripcion'],
                data['id_tipo_contrato'],
                data['id_jornada_laboral'],
                data['id_modalidad_trabajo'],
                empresa_id,
                data['id_area_trabajo'],
                urgente
            ))
            
            empleo_id = cursor.lastrowid
            
            # Insertar requerimientos
            for req_id in data['requerimientos']:
                cursor.execute("""
                    INSERT INTO EMPLEO_REQUERIMINETO (id_empleo, id_requerimiento)
                    VALUES (%s, %s)
                """, (empleo_id, req_id))
            
            conn.commit()
            
            return jsonify({
                'message': 'Empleo publicado exitosamente',
                'empleo_id': empleo_id,
                'urgente': urgente,
                'nombre_puesto': data['nombre_puesto']
            }), 201
            
        except Exception as e:
            conn.rollback()
            return jsonify({'error': f'Error al publicar empleo: {str(e)}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500
    
# Endpoint para obtener el historial de empleos publicados por la empresa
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
                    e.sueldo,
                    e.descripccion,
                    tc.contrato as tipo_contrato,
                    jl.jornada as jornada_laboral,
                    mt.modalidad as modalidad_trabajo,
                    at.area_trabajo,
                    emp.nombre as empresa_nombre,
                    emp.direccion as ubicacion,
                    COUNT(DISTINCT ae.id) as total_aplicaciones,
                    GROUP_CONCAT(DISTINCT r.requerimiento SEPARATOR ', ') as requerimientos,
                    CASE 
                        WHEN COUNT(DISTINCT ae.id) = 0 THEN 'Sin aplicaciones'
                        WHEN SUM(CASE WHEN ae.EstadoAplicacion = 'finalista' THEN 1 ELSE 0 END) > 0 THEN 'Finalistas seleccionados'
                        WHEN SUM(CASE WHEN ae.EstadoAplicacion = 'Finalizado' THEN 1 ELSE 0 END) = COUNT(DISTINCT ae.id) THEN 'Proceso finalizado'
                        ELSE 'En proceso'
                    END as estado_proceso
                FROM EMPLEO e
                JOIN TIPO_CONTRATO tc ON e.id_TipoContrato = tc.id
                JOIN JORNADA_LABORAL jl ON e.id_JornadaLaboral = jl.id
                JOIN MODALIDAD_TRABAJO mt ON e.id_ModalidadTrabajo = mt.id
                JOIN AREA_TRABAJO at ON e.id_AreaTrabajo = at.id
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                LEFT JOIN EMPLEO_REQUERIMINETO er ON e.id = er.id_empleo
                LEFT JOIN REQUERIMIENTOS r ON er.id_requerimiento = r.id
                LEFT JOIN APLICACION_EMPLEO ae ON er.id = ae.id_puesto AND ae.EstadoAplicacion != 'cancelado'
                WHERE e.id_Empresa = %s
                GROUP BY e.id, e.nombre_puesto, e.sueldo, e.descripccion, tc.contrato, jl.jornada, mt.modalidad, at.area_trabajo, emp.nombre, emp.direccion
                ORDER BY e.id DESC
            """
            
            cursor.execute(query, (empresa_id,))
            empleos = cursor.fetchall()
            
            empleos_list = []
            for empleo in empleos:
                empleos_list.append({
                    "id": empleo[0],
                    "nombre_puesto": empleo[1],
                    "sueldo": float(empleo[2]),
                    "descripcion": empleo[3],
                    "tipo_contrato": empleo[4],
                    "jornada_laboral": empleo[5],
                    "modalidad_trabajo": empleo[6],
                    "area_trabajo": empleo[7],
                    "empresa_nombre": empleo[8],
                    "ubicacion": empleo[9],
                    "total_aplicaciones": empleo[10],
                    "requerimientos": empleo[11] if empleo[11] else "Sin requerimientos",
                    "estado": empleo[12]
                })
            
            return jsonify({
                "message": "Historial obtenido exitosamente",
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
    @jwt_required()
    def decorated_function(*args, **kwargs):
        try:
            identity = get_jwt_identity()
            claims = get_jwt()
            
            if not identity or identity != 'usuario':
                return jsonify({'error': 'Token de usuario inválido'}), 401
                
            # Extraer datos del usuario desde los claims
            usuario_data = {
                'user_id': claims.get('user_id'),
                'info_user_id': claims.get('info_user_id'),
                'correo': claims.get('correo'),
                'nombre_completo': claims.get('nombre_completo'),
                'role': claims.get('role')
            }
            
            return f(usuario_data, *args, **kwargs)
        except Exception as e:
            return jsonify({'error': 'Token inválido'}), 401
    return decorated_function

# ---------- Endpoints para usuarios ----------

# Endpoint para la página principal - Ver todas las ofertas de trabajo activas
# Reemplazar el query en obtener_empleos_disponibles

@app.route('/api/usuario/empleos', methods=['GET'])
@usuario_required
def obtener_empleos_disponibles(usuario_data):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Query actualizada con ORDER BY para priorizar empleos urgentes
            query = """
                SELECT 
                    e.id,
                    e.nombre_puesto,
                    e.sueldo,
                    e.descripccion,
                    e.urgente,
                    tc.contrato,
                    jl.jornada,
                    mt.modalidad,
                    emp.nombre as empresa,
                    emp.direccion,
                    at.area_trabajo,
                    e.fecha_publicacion,
                    GROUP_CONCAT(r.requerimiento SEPARATOR ', ') AS requerimientos
                FROM EMPLEO e
                JOIN TIPO_CONTRATO tc ON e.id_TipoContrato = tc.id
                JOIN JORNADA_LABORAL jl ON e.id_JornadaLaboral = jl.id
                JOIN MODALIDAD_TRABAJO mt ON e.id_ModalidadTrabajo = mt.id
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                JOIN AREA_TRABAJO at ON e.id_AreaTrabajo = at.id
                LEFT JOIN EMPLEO_REQUERIMINETO er ON e.id = er.id_empleo
                LEFT JOIN REQUERIMIENTOS r ON er.id_requerimiento = r.id
                WHERE emp.estado = TRUE AND emp.aceptado = TRUE
                GROUP BY e.id
                ORDER BY e.urgente DESC, e.fecha_publicacion DESC
            """
            
            cursor.execute(query)
            empleos = cursor.fetchall()
            
            empleos_list = []
            for empleo in empleos:
                empleos_list.append({
                    "id": empleo[0],
                    "nombre_puesto": empleo[1],
                    "sueldo": float(empleo[2]),
                    "descripcion": empleo[3],
                    "urgente": bool(empleo[4]),
                    "tipo_contrato": empleo[5],
                    "jornada_laboral": empleo[6],
                    "modalidad_trabajo": empleo[7],
                    "empresa": empleo[8],
                    "direccion": empleo[9],
                    "area_trabajo": empleo[10],
                    "fecha_publicacion": empleo[11].isoformat() if empleo[11] else None,
                    "requerimientos": empleo[12] if empleo[12] else ""
                })
            
            return jsonify({
                "message": "Empleos disponibles obtenidos exitosamente",
                "total": len(empleos_list),
                "empleos": empleos_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Agregar este endpoint después de obtener_empleos_disponibles

@app.route('/api/usuario/areas-trabajo', methods=['GET'])
@usuario_required
def obtener_areas_trabajo(usuario_data):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            query = "SELECT id, area_trabajo FROM AREA_TRABAJO ORDER BY area_trabajo ASC"
            cursor.execute(query)
            areas = cursor.fetchall()
            
            areas_list = []
            for area in areas:
                areas_list.append({
                    "id": area[0],
                    "nombre": area[1]
                })
            
            return jsonify({
                "message": "Áreas de trabajo obtenidas exitosamente",
                "areas": areas_list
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
            return jsonify({'error': 'Contenido debe ser JSON'}), 400
        
        data = request.get_json()
        if not data or 'cv_base64' not in data:
            return jsonify({'error': 'Se requiere el campo cv_base64 con el PDF codificado'}), 400
        
        cv_base64 = data['cv_base64'].strip()
        if not cv_base64:
            return jsonify({'error': 'El CV no puede estar vacío'}), 400
        
        # Validar que sea base64 válido
        try:
            base64.b64decode(cv_base64)
        except Exception:
            return jsonify({'error': 'El CV debe estar en formato base64 válido'}), 400
        
        user_id = usuario_data['user_id']
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que el empleo existe
            cursor.execute("SELECT id FROM EMPLEO WHERE id = %s", (empleo_id,))
            if not cursor.fetchone():
                return jsonify({'error': 'El empleo no existe'}), 404
            
            # CORRECCIÓN: Verificar si ya aplicó a ESTE empleo específico
            cursor.execute("""
                SELECT ae.id 
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                WHERE ae.id_aplicante = %s 
                  AND er.id_empleo = %s
                  AND ae.EstadoAplicacion != 'cancelado'
            """, (user_id, empleo_id))
            
            aplicacion_existente = cursor.fetchone()
            if aplicacion_existente:
                return jsonify({
                    'error': 'Ya has aplicado a este empleo específico',
                    'aplicacion_id': aplicacion_existente[0]
                }), 409
            
            # Obtener el primer requerimiento del empleo para la aplicación
            cursor.execute("""
                SELECT id FROM EMPLEO_REQUERIMINETO 
                WHERE id_empleo = %s 
                LIMIT 1
            """, (empleo_id,))
            
            requerimiento = cursor.fetchone()
            if not requerimiento:
                return jsonify({'error': 'El empleo no tiene requerimientos configurados'}), 400
            
            # Insertar la aplicación
            cursor.execute("""
                INSERT INTO APLICACION_EMPLEO 
                (id_aplicante, id_puesto, cv_aplicante, EstadoCV, EstadoAplicacion)
                VALUES (%s, %s, %s, 'no visto', 'en proceso')
            """, (user_id, requerimiento[0], cv_base64))
            
            conn.commit()
            
            print(f"Usuario {user_id} aplicó exitosamente al empleo {empleo_id}")
            
            return jsonify({
                'message': 'Aplicación enviada exitosamente',
                'aplicacion': {
                    'empleo_id': empleo_id,
                    'estado': 'en proceso',
                    'fecha_aplicacion': datetime.utcnow().isoformat()
                }
            }), 201
            
        except Exception as e:
            conn.rollback()
            print(f"Error al procesar aplicación: {str(e)}")
            return jsonify({'error': f'Error al procesar aplicación: {str(e)}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        print(f"Error en aplicar_a_empleo: {str(e)}")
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
            query = """
                SELECT 
                    ae.id,
                    e.nombre_puesto as puesto,
                    emp.nombre as empresa,
                    emp.direccion as ubicacion,
                    ae.FechaAplicacion as fecha_aplicacion,
                    ae.EstadoCV as estado_cv,
                    ae.EstadoAplicacion as estado_aplicacion
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                WHERE ae.id_aplicante = %s
                ORDER BY ae.FechaAplicacion DESC
            """
            
            cursor.execute(query, (user_id,))
            aplicaciones_raw = cursor.fetchall()
            
            aplicaciones_list = []
            for aplicacion in aplicaciones_raw:
                aplicaciones_list.append({
                    'id': aplicacion[0],
                    'puesto': aplicacion[1],
                    'empresa': aplicacion[2],
                    'ubicacion': aplicacion[3],
                    'fecha_aplicacion': aplicacion[4].isoformat() if aplicacion[4] else None,
                    'estado_cv': aplicacion[5],
                    'estado_aplicacion': aplicacion[6],
                    'estado': aplicacion[6]  # Para compatibilidad con el frontend
                })
            
            return jsonify({
                'message': 'Aplicaciones obtenidas exitosamente',
                'total_aplicaciones': len(aplicaciones_list),
                'aplicaciones': aplicaciones_list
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
                SELECT id, EstadoAplicacion 
                FROM APLICACION_EMPLEO 
                WHERE id = %s AND id_aplicante = %s
            """, (aplicacion_id, user_id))
            
            aplicacion = cursor.fetchone()
            if not aplicacion:
                return jsonify({'error': 'Aplicación no encontrada'}), 404
            
            if aplicacion[1] == 'cancelado':
                return jsonify({'error': 'La aplicación ya está cancelada'}), 400
            
            # Cancelar la aplicación
            cursor.execute("""
                UPDATE APLICACION_EMPLEO 
                SET EstadoAplicacion = 'cancelado'
                WHERE id = %s
            """, (aplicacion_id,))
            
            conn.commit()
            
            return jsonify({
                'message': 'Aplicación cancelada exitosamente',
                'aplicacion_id': aplicacion_id
            }), 200
            
        except Exception as e:
            conn.rollback()
            return jsonify({'error': f'Error al cancelar aplicación: {str(e)}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/usuario/empleo/<int:empleo_id>/verificar-aplicacion', methods=['GET'])
@usuario_required
def verificar_aplicacion_existente(usuario_data, empleo_id):
    try:
        user_id = usuario_data['user_id']
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # CORRECCIÓN: Verificar aplicación para ESTE empleo específico
            cursor.execute("""
                SELECT ae.id, ae.EstadoAplicacion, ae.FechaAplicacion
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                WHERE ae.id_aplicante = %s 
                  AND er.id_empleo = %s
                  AND ae.EstadoAplicacion != 'cancelado'
            """, (user_id, empleo_id))
            
            aplicacion = cursor.fetchone()
            
            if aplicacion:
                print(f"Usuario {user_id} ya aplicó al empleo {empleo_id} - Aplicación ID: {aplicacion[0]}")
                return jsonify({
                    'ya_aplico': True,
                    'aplicacion_id': aplicacion[0],
                    'estado_aplicacion': aplicacion[1],
                    'fecha_aplicacion': aplicacion[2].isoformat() if aplicacion[2] else None
                }), 200
            else:
                print(f"Usuario {user_id} no ha aplicado al empleo {empleo_id}")
                return jsonify({
                    'ya_aplico': False,
                    'estado_aplicacion': None
                }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        print(f"Error en verificar_aplicacion_existente: {str(e)}")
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
            # Query para obtener aplicaciones recibidas ordenadas por fecha más reciente
            query = """
                SELECT 
                    ae.id,
                    ae.FechaAplicacion as fecha,
                    CONCAT(u.nombre, ' ', u.apellido) as nombreCompleto,
                    e.nombre_puesto as puesto,
                    ae.EstadoAplicacion as estado,
                    iu.correo as email,
                    iu.telefono
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN USUARIOS u ON ae.id_aplicante = u.id
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                WHERE e.id_Empresa = %s
                ORDER BY ae.FechaAplicacion DESC
            """
            
            cursor.execute(query, (empresa_id,))
            aplicaciones_raw = cursor.fetchall()
            
            aplicaciones_list = []
            for aplicacion in aplicaciones_raw:
                # Mapear estados del backend a frontend
                estado_map = {
                    'en proceso': 'Pendiente',
                    'finalista': 'Finalista',
                    'cancelado': 'Cancelado',
                    'Finalizado': 'Proceso Finalizado'
                }
                
                aplicaciones_list.append({
                    'id': aplicacion[0],
                    'fecha': aplicacion[1].isoformat() if aplicacion[1] else None,
                    'nombreCompleto': aplicacion[2],
                    'puesto': aplicacion[3],
                    'estado': estado_map.get(aplicacion[4], aplicacion[4]),
                    'email': aplicacion[5],
                    'telefono': aplicacion[6]
                })
            
            return jsonify({
                'message': 'Aplicaciones obtenidas exitosamente',
                'total_aplicaciones': len(aplicaciones_list),
                'aplicaciones': aplicaciones_list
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
            # Verificar que la aplicación pertenece a un empleo de esta empresa y obtener datos del aplicante
            cursor.execute("""
                SELECT 
                    ae.cv_aplicante,
                    CONCAT(u.nombre, ' ', u.apellido) as nombre_completo,
                    e.nombre_puesto
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN USUARIOS u ON ae.id_aplicante = u.id
                WHERE ae.id = %s AND e.id_Empresa = %s
            """, (aplicacion_id, empresa_id))
            
            resultado = cursor.fetchone()
            if not resultado:
                return jsonify({'error': 'Aplicación no encontrada'}), 404
            
            cv_base64 = resultado[0]
            nombre_completo = resultado[1]
            puesto = resultado[2]
            
            # Marcar como visto automáticamente
            cursor.execute("""
                UPDATE APLICACION_EMPLEO 
                SET EstadoCV = 'visto' 
                WHERE id = %s
            """, (aplicacion_id,))
            conn.commit()
            
            return jsonify({
                'message': 'CV obtenido exitosamente',
                'cv_data': {
                    'cv_base64': cv_base64,
                    'nombre_completo': nombre_completo,
                    'puesto': puesto,
                    'aplicacion_id': aplicacion_id
                }
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/empresa/aplicacion/<int:aplicacion_id>/cv/download', methods=['GET'])
@empresa_required
def descargar_cv_aplicante(empresa_data, aplicacion_id):
    try:
        empresa_id = empresa_data['empresa_id']
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que la aplicación pertenece a un empleo de esta empresa
            cursor.execute("""
                SELECT 
                    ae.cv_aplicante,
                    CONCAT(u.nombre, ' ', u.apellido) as nombre_completo
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN USUARIOS u ON ae.id_aplicante = u.id
                WHERE ae.id = %s AND e.id_Empresa = %s
            """, (aplicacion_id, empresa_id))
            
            resultado = cursor.fetchone()
            if not resultado:
                return jsonify({'error': 'Aplicación no encontrada'}), 404
            
            cv_base64 = resultado[0]
            nombre_completo = resultado[1]
            
            # Decodificar base64 y retornar como PDF
            cv_data = base64.b64decode(cv_base64)
            
            # Crear nombre de archivo limpio
            filename = f"CV_{nombre_completo.replace(' ', '_')}_{aplicacion_id}.pdf"
            
            return Response(
                cv_data,
                mimetype='application/pdf',
                headers={
                    'Content-Disposition': f'attachment; filename="{filename}"',
                    'Content-Type': 'application/pdf'
                }
            )
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Función para mandar el correo electrónico a un finalista
def enviar_correo_finalista(correo_destinatario, nombre_destinatario, nombre_puesto, nombre_empresa, direccion_empresa, correo_empresa):
    try:
        # Crear el mensaje
        msg = Message(
            subject=f'¡Felicidades! Fuiste seleccionado como finalista - {nombre_puesto}',
            sender=('TechTrabajo', app.config['MAIL_DEFAULT_SENDER']), 
            recipients=[correo_destinatario],
            reply_to=correo_empresa  
        )
        
        # Contenido del correo en HTML
        msg.html = f"""
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #28a745; color: white; padding: 20px; text-align: center; }}
                .content {{ padding: 20px; background-color: #f8f9fa; }}
                .footer {{ background-color: #343a40; color: white; padding: 15px; text-align: center; }}
                .highlight {{ background-color: #fff3cd; padding: 10px; border-left: 4px solid #ffc107; margin: 15px 0; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>¡Felicidades {nombre_destinatario}!</h1>
                    <h2>🎉 Fuiste seleccionado como finalista</h2>
                </div>
                
                <div class="content">
                    <p><strong>Estimado/a {nombre_destinatario},</strong></p>
                    
                    <p>Nos complace informarte que has sido seleccionado/a como <strong>finalista</strong> para el puesto de:</p>
                    
                    <div class="highlight">
                        <h3>📋 {nombre_puesto}</h3>
                        <p><strong>Empresa:</strong> {nombre_empresa}</p>
                    </div>
                    
                    <p>Para continuar con el proceso de selección, debes acudir a nuestras oficinas ubicadas en:</p>
                    
                    <div class="highlight">
                        <h4>📍 Dirección:</h4>
                        <p><strong>{direccion_empresa}</strong></p>
                    </div>
                    
                    <p>Allí recibirás más indicaciones sobre cómo continuar el proceso de selección.</p>
                    
                    <p><strong>Próximos pasos:</strong></p>
                    <ul>
                        <li>Presenta una identificación válida</li>
                        <li>Menciona que vienes como finalista para el puesto de <strong>{nombre_puesto} o muestra este correo electrónico como prueba</strong></li>
                    </ul>
                    
                    <p>Si tienes alguna pregunta, puedes contactarnos respondiendo a este correo.</p>
                    
                    <p><strong>¡Esperamos verte pronto!</strong></p>
                </div>
                
                <div class="footer">
                    <p><strong>{nombre_empresa}</strong></p>
                    <p>📧 {correo_empresa}</p>
                    <p>📍 {direccion_empresa}</p>
                    <hr style="border-color: #6c757d;">
                    <p><small>Este correo fue enviado a través de la plataforma TechTrabajo</small></p>
                </div>
            </div>
        </body>
        </html>
        """
        
        # Enviar el correo
        mail.send(msg)
        return True, "Correo enviado exitosamente"
        
    except Exception as e:
        print(f"Error enviando correo: {str(e)}")
        return False, f"Error enviando correo: {str(e)}"

@app.route('/api/empresa/aplicacion/<int:aplicacion_id>/finalista', methods=['PUT'])
@empresa_required
def marcar_como_finalista(empresa_data, aplicacion_id):
    try:
        empresa_id = empresa_data['empresa_id']
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que la aplicación pertenece a la empresa
            verificacion_query = """
                SELECT ae.id, ae.id_aplicante, e.nombre_puesto, emp.nombre as nombre_empresa, 
                       emp.direccion, emp.correo as correo_empresa,
                       u.nombre, u.apellido, iu.correo as correo_usuario
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                JOIN USUARIOS u ON ae.id_aplicante = u.id
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                WHERE ae.id = %s AND emp.id = %s AND ae.EstadoAplicacion != 'cancelado'
            """
            
            cursor.execute(verificacion_query, (aplicacion_id, empresa_id))
            aplicacion_info = cursor.fetchone()
            
            if not aplicacion_info:
                return jsonify({'error': 'Aplicación no encontrada o no pertenece a tu empresa'}), 404
            
            # Extraer información para el correo
            _, _, nombre_puesto, nombre_empresa, direccion_empresa, correo_empresa, nombre_usuario, apellido_usuario, correo_usuario = aplicacion_info
            nombre_completo_usuario = f"{nombre_usuario} {apellido_usuario}"
            
            # Actualizar estado a finalista
            cursor.execute("""
                UPDATE APLICACION_EMPLEO 
                SET EstadoAplicacion = 'finalista' 
                WHERE id = %s
            """, (aplicacion_id,))
            
            conn.commit()
            
            # Enviar correo de notificación
            correo_enviado, mensaje_correo = enviar_correo_finalista(
                correo_destinatario=correo_usuario,
                nombre_destinatario=nombre_completo_usuario,
                nombre_puesto=nombre_puesto,
                nombre_empresa=nombre_empresa,
                direccion_empresa=direccion_empresa,
                correo_empresa=correo_empresa
            )
            
            response_data = {
                'message': 'Aplicante marcado como finalista exitosamente',
                'aplicacion_id': aplicacion_id,
                'nuevo_estado': 'finalista',
                'correo_enviado': correo_enviado,
                'mensaje_correo': mensaje_correo,
                'datos_envio': {
                    'destinatario': correo_usuario,
                    'nombre_destinatario': nombre_completo_usuario,
                    'puesto': nombre_puesto,
                    'empresa': nombre_empresa
                }
            }
            
            if not correo_enviado:
                response_data['warning'] = 'El estado se actualizó pero hubo un problema enviando el correo'
            
            return jsonify(response_data), 200
            
        except Exception as e:
            conn.rollback()
            error_msg = str(e)
            print(f"Error en marcar_como_finalista: {error_msg}")
            
            if 'no encontrada' in error_msg:
                return jsonify({'error': 'Aplicación no encontrada'}), 404
            else:
                return jsonify({'error': f'Error actualizando estado: {error_msg}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        print(f"Error general en marcar_como_finalista: {str(e)}")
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
            # Verificar que la aplicación pertenece a esta empresa
            cursor.execute("""
                SELECT ae.id 
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                WHERE ae.id = %s AND e.id_Empresa = %s
            """, (aplicacion_id, empresa_id))
            
            if not cursor.fetchone():
                return jsonify({'error': 'Aplicación no encontrada'}), 404
            
            # Marcar proceso como finalizado
            cursor.execute("""
                UPDATE APLICACION_EMPLEO 
                SET EstadoAplicacion = 'Finalizado', EstadoCV = 'visto'
                WHERE id = %s
            """, (aplicacion_id,))
            conn.commit()
            
            return jsonify({
                'message': 'Proceso marcado como finalizado exitosamente',
                'aplicacion_id': aplicacion_id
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

# ---------- Fase 2 - Endpoints de usuario ----------
# Funciones auxiliares para tokens y correos
def generar_token_unico():
    return str(secrets.randbelow(900000) + 100000)

def enviar_correo_verificacion(correo_destinatario, nombre_destinatario, token):
    try:
        msg = Message(
            subject='Verifica tu correo electrónico - TechTrabajo',
            sender=('TechTrabajo', app.config['MAIL_DEFAULT_SENDER']),
            recipients=[correo_destinatario]
        )
        
        msg.html = f"""
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #007bff; color: white; padding: 20px; text-align: center; }}
                .content {{ padding: 20px; background-color: #f8f9fa; }}
                .token-box {{ background-color: #e9ecef; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; border-radius: 5px; margin: 20px 0; }}
                .footer {{ background-color: #343a40; color: white; padding: 15px; text-align: center; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🔐 TechTrabajo</h1>
                    <h2>Verificación de Correo Electrónico</h2>
                </div>
                
                <div class="content">
                    <p><strong>Hola {nombre_destinatario},</strong></p>
                    
                    <p>¡Bienvenido a TechTrabajo! Para completar tu registro, necesitas verificar tu correo electrónico.</p>
                    
                    <p>Tu código de verificación es:</p>
                    
                    <div class="token-box">
                        {token}
                    </div>
                    
                    <p><strong>Instrucciones:</strong></p>
                    <ul>
                        <li>Inicia sesión en TechTrabajo</li>
                        <li>Ingresa este código cuando se te solicite</li>
                        <li>Este código expira en 24 horas</li>
                    </ul>
                    
                    <p>Si no solicitaste esta verificación, puedes ignorar este correo.</p>
                </div>
                
                <div class="footer">
                    <p><strong>TechTrabajo</strong> - Tu plataforma de empleos</p>
                    <p><small>Este es un correo automático, no responder</small></p>
                </div>
            </div>
        </body>
        </html>
        """
        
        mail.send(msg)
        return True, "Correo de verificación enviado exitosamente"
        
    except Exception as e:
        return False, f"Error enviando correo: {str(e)}"

def enviar_correo_recuperacion_password(correo_destinatario, nombre_destinatario, token):
    try:
        msg = Message(
            subject='Recuperación de Contraseña - TechTrabajo',
            sender=('TechTrabajo', app.config['MAIL_DEFAULT_SENDER']),
            recipients=[correo_destinatario]
        )
        
        msg.html = f"""
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #dc3545; color: white; padding: 20px; text-align: center; }}
                .content {{ padding: 20px; background-color: #f8f9fa; }}
                .token-box {{ background-color: #fff3cd; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; border-radius: 5px; margin: 20px 0; border: 2px solid #ffc107; }}
                .footer {{ background-color: #343a40; color: white; padding: 15px; text-align: center; }}
                .warning {{ background-color: #f8d7da; padding: 10px; border-left: 4px solid #dc3545; margin: 15px 0; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🔒 TechTrabajo</h1>
                    <h2>Recuperación de Contraseña</h2>
                </div>
                
                <div class="content">
                    <p><strong>Hola {nombre_destinatario},</strong></p>
                    
                    <p>Hemos recibido una solicitud para restablecer la contraseña de tu cuenta.</p>
                    
                    <p>Tu código de recuperación es:</p>
                    
                    <div class="token-box">
                        {token}
                    </div>
                    
                    <p><strong>Instrucciones:</strong></p>
                    <ul>
                        <li>Ve a la página de "Recuperar Contraseña" en TechTrabajo</li>
                        <li>Ingresa este código junto con tu nueva contraseña</li>
                        <li>Este código expira en 1 hora por seguridad</li>
                    </ul>
                    
                    <div class="warning">
                        <strong>⚠️ Importante:</strong> Si no solicitaste este cambio, ignora este correo y tu contraseña permanecerá sin cambios.
                    </div>
                </div>
                
                <div class="footer">
                    <p><strong>TechTrabajo</strong> - Tu plataforma de empleos</p>
                    <p><small>Este es un correo automático, no responder</small></p>
                </div>
            </div>
        </body>
        </html>
        """
        
        mail.send(msg)
        return True, "Correo de recuperación enviado exitosamente"
        
    except Exception as e:
        return False, f"Error enviando correo: {str(e)}"

@app.route('/api/auth/solicitar-recuperacion-password', methods=['POST'])
def solicitar_recuperacion_password():
    """Solicitar token de recuperación de contraseña"""
    try:
        data = request.get_json()
        if not data or 'correo' not in data:
            return jsonify({'error': 'El correo electrónico es requerido'}), 400
        
        correo = data['correo'].strip().lower()
        
        # Buscar usuario por correo
        info_usuario = INFO_USUARIOS.query.filter_by(correo=correo).first()
        if not info_usuario:
            # Por seguridad, no revelamos si el correo existe o no
            return jsonify({
                'message': 'Si el correo existe en nuestro sistema, recibirás un código de recuperación'
            }), 200
        
        # Buscar datos del usuario
        usuario = USUARIOS.query.filter_by(id_InfoUsuario=info_usuario.id).first()
        if not usuario or not usuario.estado:
            return jsonify({
                'message': 'Si el correo existe en nuestro sistema, recibirás un código de recuperación'
            }), 200
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Invalidar tokens de recuperación anteriores
            cursor.execute("""
                UPDATE TOKENS_USUARIOS 
                SET usado = TRUE 
                WHERE id_info_usuario = %s AND tipo = 'recuperacion_password' AND usado = FALSE
            """, (info_usuario.id,))
            
            # Generar nuevo token
            token_recuperacion = generar_token_unico()
            fecha_expiracion = datetime.utcnow() + timedelta(hours=1)  # 1 hora de validez
            
            # Guardar nuevo token
            cursor.execute("""
                INSERT INTO TOKENS_USUARIOS (id_info_usuario, token, tipo, fecha_expiracion)
                VALUES (%s, %s, 'recuperacion_password', %s)
            """, (info_usuario.id, token_recuperacion, fecha_expiracion))
            
            conn.commit()
            
            # Enviar correo
            nombre_completo = f"{usuario.nombre} {usuario.apellido}"
            correo_enviado, mensaje_correo = enviar_correo_recuperacion_password(
                correo, 
                nombre_completo, 
                token_recuperacion
            )
            
            return jsonify({
                'message': 'Si el correo existe en nuestro sistema, recibirás un código de recuperación',
                'detalles': {
                    'correo_enviado': correo_enviado,
                    'expiracion': '1 hora'
                }
            }), 200
            
        except Exception as e:
            conn.rollback()
            print(f"Error en solicitar_recuperacion_password: {str(e)}")
            return jsonify({'error': 'Error procesando solicitud'}), 500
            
        finally:
            cursor.close()
            conn.close()
    
    except Exception as e:
        print(f"Error general en solicitar_recuperacion_password: {str(e)}")
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/auth/cambiar-password-con-token', methods=['POST'])
def cambiar_password_con_token():
    """Cambiar contraseña usando token de recuperación"""
    try:
        data = request.get_json()
        required_fields = ['correo', 'token', 'nueva_password', 'confirmar_password']
        
        if not data or not all(key in data for key in required_fields):
            return jsonify({'error': 'Todos los campos son requeridos'}), 400
        
        correo = data['correo'].strip().lower()
        token = data['token'].strip()
        nueva_password = data['nueva_password']
        confirmar_password = data['confirmar_password']
        
        # Validar que las contraseñas coincidan
        if nueva_password != confirmar_password:
            return jsonify({'error': 'Las contraseñas no coinciden'}), 400
        
        # Validar longitud mínima de contraseña
        if len(nueva_password) < 6:
            return jsonify({'error': 'La contraseña debe tener al menos 6 caracteres'}), 400
        
        # Buscar usuario
        info_usuario = INFO_USUARIOS.query.filter_by(correo=correo).first()
        if not info_usuario:
            return jsonify({'error': 'Correo electrónico no encontrado'}), 404
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar token
            cursor.execute("""
                SELECT id, fecha_expiracion 
                FROM TOKENS_USUARIOS 
                WHERE id_info_usuario = %s 
                  AND token = %s 
                  AND tipo = 'recuperacion_password' 
                  AND usado = FALSE
                ORDER BY fecha_creacion DESC 
                LIMIT 1
            """, (info_usuario.id, token))
            
            token_data = cursor.fetchone()
            if not token_data:
                return jsonify({'error': 'Token inválido o ya utilizado'}), 400
            
            token_id, fecha_expiracion = token_data
            
            # Verificar expiración
            if datetime.utcnow() > fecha_expiracion:
                return jsonify({'error': 'El token ha expirado. Solicita uno nuevo.'}), 400
            
            # Encriptar nueva contraseña
            nueva_password_hash = bcrypt.generate_password_hash(nueva_password).decode('utf-8')
            
            # Actualizar contraseña
            cursor.execute("""
                UPDATE INFO_USUARIOS 
                SET passw = %s 
                WHERE id = %s
            """, (nueva_password_hash, info_usuario.id))
            
            # Marcar token como usado
            cursor.execute("""
                UPDATE TOKENS_USUARIOS 
                SET usado = TRUE 
                WHERE id = %s
            """, (token_id,))
            
            conn.commit()
            
            return jsonify({
                'message': 'Contraseña actualizada exitosamente',
                'correo': correo
            }), 200
            
        except Exception as e:
            conn.rollback()
            print(f"Error en cambiar_password_con_token: {str(e)}")
            return jsonify({'error': 'Error actualizando contraseña'}), 500
            
        finally:
            cursor.close()
            conn.close()
    
    except Exception as e:
        print(f"Error general en cambiar_password_con_token: {str(e)}")
        return jsonify({'error': 'Error en el servidor'}), 500
    
@app.route('/api/auth/verificar-correo', methods=['POST'])
def verificar_correo_electronico():
    """Verificar correo electrónico con token"""
    try:
        data = request.get_json()
        if not data or not all(key in data for key in ['correo', 'token']):
            return jsonify({'error': 'Correo y token son requeridos'}), 400
        
        correo = data['correo'].strip().lower()
        token = data['token'].strip()
        
        # Buscar usuario
        info_usuario = INFO_USUARIOS.query.filter_by(correo=correo).first()
        if not info_usuario:
            return jsonify({'error': 'Usuario no encontrado'}), 404
        
        # Verificar si ya está verificado
        if info_usuario.estado_correo:
            return jsonify({'message': 'El correo ya está verificado'}), 200
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar token
            cursor.execute("""
                SELECT id, fecha_expiracion 
                FROM TOKENS_USUARIOS 
                WHERE id_info_usuario = %s 
                  AND token = %s 
                  AND tipo = 'verificacion_email' 
                  AND usado = FALSE
                ORDER BY fecha_creacion DESC 
                LIMIT 1
            """, (info_usuario.id, token))
            
            token_data = cursor.fetchone()
            if not token_data:
                return jsonify({'error': 'Token inválido o ya utilizado'}), 400
            
            token_id, fecha_expiracion = token_data
            
            # Verificar expiración
            if datetime.utcnow() > fecha_expiracion:
                return jsonify({'error': 'El token ha expirado. Contacta soporte para obtener uno nuevo.'}), 400
            
            # Actualizar estado del correo
            cursor.execute("""
                UPDATE INFO_USUARIOS 
                SET estado_correo = TRUE 
                WHERE id = %s
            """, (info_usuario.id,))
            
            # Marcar token como usado
            cursor.execute("""
                UPDATE TOKENS_USUARIOS 
                SET usado = TRUE 
                WHERE id = %s
            """, (token_id,))
            
            conn.commit()
            
            return jsonify({
                'message': 'Correo electrónico verificado exitosamente',
                'correo': correo,
                'verificado': True
            }), 200
            
        except Exception as e:
            conn.rollback()
            print(f"Error en verificar_correo_electronico: {str(e)}")
            return jsonify({'error': 'Error verificando correo'}), 500
            
        finally:
            cursor.close()
            conn.close()
    
    except Exception as e:
        print(f"Error general en verificar_correo_electronico: {str(e)}")
        return jsonify({'error': 'Error en el servidor'}), 500

def enviar_correo_verificacion_empresa(correo_destinatario, nombre_empresa, token):
    try:
        msg = Message(
            subject='Verifica tu correo electrónico - TechTrabajo Empresas',
            sender=('TechTrabajo', app.config['MAIL_DEFAULT_SENDER']),
            recipients=[correo_destinatario]
        )
        
        msg.html = f"""
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #ffc107; color: #333; padding: 20px; text-align: center; }}
                .content {{ padding: 20px; background-color: #f8f9fa; }}
                .token-box {{ background-color: #fff3cd; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; border-radius: 5px; margin: 20px 0; border: 2px solid #ffc107; }}
                .footer {{ background-color: #343a40; color: white; padding: 15px; text-align: center; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🏢 TechTrabajo</h1>
                    <h2>Verificación de Correo Empresarial</h2>
                </div>
                
                <div class="content">
                    <p><strong>Estimados representantes de {nombre_empresa},</strong></p>
                    
                    <p>¡Bienvenidos a TechTrabajo! Para completar el registro de su empresa y comenzar a publicar ofertas de trabajo, necesitan verificar su correo electrónico.</p>
                    
                    <p>Su código de verificación empresarial es:</p>
                    
                    <div class="token-box">
                        {token}
                    </div>
                    
                    <p><strong>Instrucciones:</strong></p>
                    <ul>
                        <li>Inicien sesión en TechTrabajo con su cuenta empresarial</li>
                        <li>Ingresen este código cuando se les solicite</li>
                        <li>Este código expira en 24 horas</li>
                        <li>Una vez verificado, podrán publicar ofertas de trabajo</li>
                    </ul>
                    
                    <p><strong>Importante:</strong> Su empresa debe ser aprobada por un administrador antes de poder publicar empleos.</p>
                    
                    <p>Si no solicitaron esta verificación, pueden ignorar este correo.</p>
                </div>
                
                <div class="footer">
                    <p><strong>TechTrabajo</strong> - Plataforma empresarial de empleos</p>
                    <p><small>Este es un correo automático, no responder</small></p>
                </div>
            </div>
        </body>
        </html>
        """
        
        mail.send(msg)
        return True, "Correo de verificación empresarial enviado exitosamente"
        
    except Exception as e:
        return False, f"Error enviando correo: {str(e)}"

def enviar_correo_recuperacion_password_empresa(correo_destinatario, nombre_empresa, token):
    try:
        msg = Message(
            subject='Recuperación de Contraseña - TechTrabajo Empresas',
            sender=('TechTrabajo', app.config['MAIL_DEFAULT_SENDER']),
            recipients=[correo_destinatario]
        )
        
        msg.html = f"""
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #dc3545; color: white; padding: 20px; text-align: center; }}
                .content {{ padding: 20px; background-color: #f8f9fa; }}
                .token-box {{ background-color: #fff3cd; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; border-radius: 5px; margin: 20px 0; border: 2px solid #ffc107; }}
                .footer {{ background-color: #343a40; color: white; padding: 15px; text-align: center; }}
                .warning {{ background-color: #f8d7da; padding: 10px; border-left: 4px solid #dc3545; margin: 15px 0; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🏢 TechTrabajo</h1>
                    <h2>Recuperación de Contraseña Empresarial</h2>
                </div>
                
                <div class="content">
                    <p><strong>Estimados representantes de {nombre_empresa},</strong></p>
                    
                    <p>Hemos recibido una solicitud para restablecer la contraseña de su cuenta empresarial.</p>
                    
                    <p>Su código de recuperación empresarial es:</p>
                    
                    <div class="token-box">
                        {token}
                    </div>
                    
                    <p><strong>Instrucciones:</strong></p>
                    <ul>
                        <li>Vayan a la página de "Recuperar Contraseña" para empresas en TechTrabajo</li>
                        <li>Ingresen este código junto con su nueva contraseña</li>
                        <li>Este código expira en 1 hora por seguridad</li>
                        <li>Una vez cambiada, podrán acceder normalmente a su panel empresarial</li>
                    </ul>
                    
                    <div class="warning">
                        <strong>⚠️ Importante:</strong> Si no solicitaron este cambio, ignoren este correo y su contraseña permanecerá sin cambios. Por seguridad, contacten con soporte si sospechan actividad no autorizada.
                    </div>
                </div>
                
                <div class="footer">
                    <p><strong>TechTrabajo</strong> - Plataforma empresarial de empleos</p>
                    <p><small>Este es un correo automático, no responder</small></p>
                </div>
            </div>
        </body>
        </html>
        """
        
        mail.send(msg)
        return True, "Correo de recuperación empresarial enviado exitosamente"
        
    except Exception as e:
        return False, f"Error enviando correo: {str(e)}"
    
@app.route('/api/auth/empresa/solicitar-recuperacion-password', methods=['POST'])
def solicitar_recuperacion_password_empresa():
    try:
        data = request.get_json()
        if not data or 'correo' not in data:
            return jsonify({'error': 'El correo electrónico es requerido'}), 400
        correo = data['correo'].strip().lower()
        
        # Buscar empresa por correo
        empresa = EMPRESA.query.filter_by(correo=correo).first()
        if not empresa:
            return jsonify({'message': 'Si el correo existe en nuestro sistema, recibirás un código de recuperación'}), 200
        
        if not empresa.estado:
            return jsonify({'message': 'Si el correo existe en nuestro sistema, recibirás un código de recuperación'}), 200

        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Invalidar tokens de recuperación anteriores
            cursor.execute("UPDATE TOKENS_EMPRESAS SET usado = TRUE WHERE id_empresa = %s AND tipo = 'recuperacion_password' AND usado = FALSE", (empresa.id,))
            
            # Generar nuevo token
            token_recuperacion = generar_token_unico()
            fecha_expiracion = datetime.utcnow() + timedelta(hours=1)  # 1 hora de validez
            
            # Guardar nuevo token
            cursor.execute("INSERT INTO TOKENS_EMPRESAS (id_empresa, token, tipo, fecha_expiracion) VALUES (%s, %s, 'recuperacion_password', %s)", (empresa.id, token_recuperacion, fecha_expiracion))
            conn.commit()
            
            # Enviar correo
            correo_enviado, mensaje_correo = enviar_correo_recuperacion_password_empresa(
                correo, 
                empresa.nombre, 
                token_recuperacion
            )
            
            return jsonify({
                'detalles': {
                    'correo_enviado': correo_enviado,
                    'expiracion': '1 hora'
                }
            }), 200
            
        except Exception as e:
            conn.rollback()
            print(f"Error en solicitar_recuperacion_password_empresa: {str(e)}")
            return jsonify({'error': 'Error procesando solicitud'}), 500
            
        finally:
            cursor.close()
            conn.close()
    
    except Exception as e:
        print(f"Error general en solicitar_recuperacion_password_empresa: {str(e)}")
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/auth/empresa/cambiar-password-con-token', methods=['POST'])
def cambiar_password_con_token_empresa():
    try:
        data = request.get_json()
        required_fields = ['correo', 'token', 'nueva_password', 'confirmar_password']
        
        if not data or not all(key in data for key in required_fields):
            return jsonify({'error': 'Todos los campos son requeridos'}), 400
        
        correo = data['correo'].strip().lower()
        token = data['token'].strip()
        nueva_password = data['nueva_password']
        confirmar_password = data['confirmar_password']
        
        # Validar que las contraseñas coincidan
        if nueva_password != confirmar_password:
            return jsonify({'error': 'Las contraseñas no coinciden'}), 400
        
        # Validar longitud mínima de contraseña
        if len(nueva_password) < 8:
            return jsonify({'error': 'La contraseña debe tener al menos 8 caracteres'}), 400

        # Buscar empresa
        empresa = EMPRESA.query.filter_by(correo=correo).first()
        if not empresa:
            return jsonify({'error': 'Correo electrónico no encontrado'}), 404
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar token
            cursor.execute("""
                SELECT id, fecha_expiracion 
                FROM TOKENS_EMPRESAS 
                WHERE id_empresa = %s 
                  AND token = %s 
                  AND tipo = 'recuperacion_password' 
                  AND usado = FALSE
                ORDER BY fecha_creacion DESC 
                LIMIT 1
            """, (empresa.id, token))
            
            token_data = cursor.fetchone()
            if not token_data:
                return jsonify({'error': 'Token inválido o ya utilizado'}), 400
            
            token_id, fecha_expiracion = token_data
            
            # Verificar expiración
            if datetime.utcnow() > fecha_expiracion:
                return jsonify({'error': 'El token ha expirado. Solicita uno nuevo.'}), 400
            
            # Encriptar nueva contraseña
            nueva_password_hash = bcrypt.generate_password_hash(nueva_password).decode('utf-8')
            
            # Actualizar contraseña
            cursor.execute("UPDATE EMPRESA SET passw = %s WHERE id = %s", (nueva_password_hash, empresa.id))
            
            # Marcar token como usado
            cursor.execute("UPDATE TOKENS_EMPRESAS SET usado = TRUE WHERE id = %s", (token_id,))
            conn.commit()
            
            return jsonify({
                'message': 'Contraseña empresarial actualizada exitosamente',
                'correo': correo
            }), 200
            
        except Exception as e:
            conn.rollback()
            print(f"Error en cambiar_password_con_token_empresa: {str(e)}")
            return jsonify({'error': 'Error actualizando contraseña'}), 500
            
        finally:
            cursor.close()
            conn.close()
    
    except Exception as e:
        print(f"Error general en cambiar_password_con_token_empresa: {str(e)}")
        return jsonify({'error': 'Error en el servidor'}), 500

@app.route('/api/auth/empresa/verificar-correo', methods=['POST'])
def verificar_correo_electronico_empresa():
    try:
        data = request.get_json()
        if not data or not all(key in data for key in ['correo', 'token']):
            return jsonify({'error': 'Correo y token son requeridos'}), 400
        
        correo = data['correo'].strip().lower()
        token = data['token'].strip()
        
        # Buscar empresa
        empresa = EMPRESA.query.filter_by(correo=correo).first()
        if not empresa:
            return jsonify({'error': 'Empresa no encontrada'}), 404
        
        # Verificar si ya está verificado
        if empresa.estado_correo:
            return jsonify({'message': 'El correo empresarial ya está verificado'}), 200
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar token
            cursor.execute("""
                SELECT id, fecha_expiracion 
                FROM TOKENS_EMPRESAS 
                WHERE id_empresa = %s 
                  AND token = %s 
                  AND tipo = 'verificacion_email' 
                  AND usado = FALSE
                ORDER BY fecha_creacion DESC 
                LIMIT 1
            """, (empresa.id, token))
            
            token_data = cursor.fetchone()
            if not token_data:
                return jsonify({'error': 'Token inválido o ya utilizado'}), 400
            
            token_id, fecha_expiracion = token_data
            
            # Verificar expiración
            if datetime.utcnow() > fecha_expiracion:
                return jsonify({'error': 'El token ha expirado. Contacta soporte para obtener uno nuevo.'}), 400
            
            # Actualizar estado del correo
            cursor.execute("UPDATE EMPRESA SET estado_correo = TRUE WHERE id = %s", (empresa.id,))
            
            # Marcar token como usado
            cursor.execute("UPDATE TOKENS_EMPRESAS SET usado = TRUE WHERE id = %s", (token_id,))
            
            conn.commit()
            
            return jsonify({
                'message': 'Correo electrónico empresarial verificado exitosamente',
                'correo': correo,
                'verificado': True,
                'empresa': empresa.nombre
            }), 200
            
        except Exception as e:
            conn.rollback()
            print(f"Error en verificar_correo_electronico_empresa: {str(e)}")
            return jsonify({'error': 'Error verificando correo'}), 500
            
        finally:
            cursor.close()
            conn.close()
    
    except Exception as e:
        print(f"Error general en verificar_correo_electronico_empresa: {str(e)}")
        return jsonify({'error': 'Error en el servidor'}), 500

# ---------- Endpoints de administración Fase 2----------
@app.route('/api/admin/empresas/<int:empresa_id>/detalles', methods=['GET'])
@admin_required
def obtener_detalles_empresa(current_user, empresa_id):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            query = """
                SELECT 
                    emp.id,
                    emp.nombre,
                    emp.nit,
                    emp.correo,
                    emp.direccion,
                    emp.telefono,
                    emp.foto,
                    emp.estado_correo,
                    emp.aceptado,
                    emp.estado,
                    gn.tipo_negocio,
                    gn.id as giro_id
                FROM EMPRESA emp
                JOIN GIRO_NEGOCIO gn ON emp.id_GiroNegocio = gn.id
                WHERE emp.id = %s
            """
            
            cursor.execute(query, (empresa_id,))
            empresa = cursor.fetchone()
            if not empresa:
                return jsonify({'error': 'Empresa no encontrada'}), 404
            
            cursor.execute("SELECT COUNT(*) FROM EMPLEO WHERE id_Empresa = %s", (empresa_id,))
            total_empleos = cursor.fetchone()[0]
            
            # Obtener cantidad de aplicaciones recibidas
            cursor.execute("""
                SELECT COUNT(DISTINCT ae.id)
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                WHERE e.id_Empresa = %s AND ae.EstadoAplicacion != 'cancelado'
            """, (empresa_id,))
            total_aplicaciones = cursor.fetchone()[0]
            
            empresa_detalle = {
                "id": empresa[0],
                "nombre": empresa[1],
                "nit": empresa[2],
                "correo": empresa[3],
                "direccion": empresa[4],
                "telefono": empresa[5],
                "foto": empresa[6],  # Imagen en base64
                "estado_correo": empresa[7],
                "aceptado": empresa[8],
                "estado": empresa[9],
                "giro_negocio": {
                    "id": empresa[11],
                    "nombre": empresa[10]
                },
                "estadisticas": {
                    "empleos_publicados": total_empleos,
                    "aplicaciones_recibidas": total_aplicaciones
                }
            }
            
            return jsonify({
                "message": "Detalles de empresa obtenidos exitosamente",
                "empresa": empresa_detalle
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/admin/empresas/<int:empresa_id>/editar', methods=['PUT'])
@admin_required
def editar_empresa(current_user, empresa_id):
    """Editar información de una empresa (sin correo ni archivos)"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No se proporcionaron datos para actualizar'}), 400
        
        # Campos permitidos para edición
        campos_permitidos = ['nombre', 'nit', 'direccion', 'telefono', 'id_GiroNegocio']
        campos_a_actualizar = {}
        
        for campo in campos_permitidos:
            if campo in data:
                campos_a_actualizar[campo] = data[campo]
        
        if not campos_a_actualizar:
            return jsonify({'error': 'No se proporcionaron campos válidos para actualizar'}), 400
        
        # Validaciones específicas
        if 'nit' in campos_a_actualizar:
            if len(str(campos_a_actualizar['nit'])) != 9:
                return jsonify({'error': 'El NIT debe tener exactamente 9 dígitos'}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que la empresa existe
            cursor.execute("SELECT id FROM EMPRESA WHERE id = %s", (empresa_id,))
            if not cursor.fetchone():
                return jsonify({'error': 'Empresa no encontrada'}), 404
            
            # Verificar que el giro de negocio existe si se está actualizando
            if 'id_GiroNegocio' in campos_a_actualizar:
                cursor.execute("SELECT id FROM GIRO_NEGOCIO WHERE id = %s", (campos_a_actualizar['id_GiroNegocio'],))
                if not cursor.fetchone():
                    return jsonify({'error': 'El giro de negocio especificado no existe'}), 400
            
            # Construir la consulta de actualización
            set_clause = ', '.join([f"{campo} = %s" for campo in campos_a_actualizar.keys()])
            valores = list(campos_a_actualizar.values()) + [empresa_id]
            
            query = f"UPDATE EMPRESA SET {set_clause} WHERE id = %s"
            cursor.execute(query, valores)
            conn.commit()
            
            # Obtener los datos actualizados
            cursor.execute("""
                SELECT e.id, e.nombre, e.nit, e.correo, e.direccion, e.telefono, 
                       g.tipo_negocio, e.estado_correo, e.aceptado, e.estado
                FROM EMPRESA e
                JOIN GIRO_NEGOCIO g ON e.id_GiroNegocio = g.id
                WHERE e.id = %s
            """, (empresa_id,))
            
            empresa_actualizada = cursor.fetchone()
            
            return jsonify({
                'message': 'Empresa actualizada exitosamente',
                'empresa': {
                    'id': empresa_actualizada[0],
                    'nombre': empresa_actualizada[1],
                    'nit': empresa_actualizada[2],
                    'correo': empresa_actualizada[3],
                    'direccion': empresa_actualizada[4],
                    'telefono': empresa_actualizada[5],
                    'giro_negocio': empresa_actualizada[6],
                    'estado_correo': empresa_actualizada[7],
                    'aceptado': empresa_actualizada[8],
                    'estado': empresa_actualizada[9]
                }
            }), 200
            
        except IntegrityError as e:
            conn.rollback()
            error_msg = str(e.orig)
            if 'nit' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'El NIT ya está registrado por otra empresa'}), 409
            else:
                return jsonify({'error': 'Error de integridad de datos'}), 400
                
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/admin/usuarios/<int:usuario_id>/editar', methods=['PUT'])
@admin_required
def editar_usuario(current_user, usuario_id):
    """Editar información de un usuario (sin correo ni archivos)"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No se proporcionaron datos para actualizar'}), 400
        
        # Campos permitidos para edición
        campos_usuario = ['nombre', 'apellido', 'cui', 'genero', 'direccion', 'fecha_nacimiento']
        campos_info = ['telefono']
        
        campos_usuario_actualizar = {}
        campos_info_actualizar = {}
        
        for campo in campos_usuario:
            if campo in data:
                campos_usuario_actualizar[campo] = data[campo]
        
        for campo in campos_info:
            if campo in data:
                campos_info_actualizar[campo] = data[campo]
        
        if not campos_usuario_actualizar and not campos_info_actualizar:
            return jsonify({'error': 'No se proporcionaron campos válidos para actualizar'}), 400
        
        # Validaciones específicas
        if 'cui' in campos_usuario_actualizar:
            if len(str(campos_usuario_actualizar['cui'])) != 13:
                return jsonify({'error': 'El CUI debe tener exactamente 13 dígitos'}), 400
        
        if 'genero' in campos_usuario_actualizar:
            if campos_usuario_actualizar['genero'] not in ['hombre', 'mujer', 'otro']:
                return jsonify({'error': 'Género no válido. Debe ser: hombre, mujer u otro'}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que el usuario existe y obtener id_InfoUsuario
            cursor.execute("""
                SELECT u.id, u.id_InfoUsuario 
                FROM USUARIOS u 
                WHERE u.id = %s
            """, (usuario_id,))
            
            usuario_data = cursor.fetchone()
            if not usuario_data:
                return jsonify({'error': 'Usuario no encontrado'}), 404
            
            id_info_usuario = usuario_data[1]
            
            # Actualizar tabla USUARIOS si hay campos
            if campos_usuario_actualizar:
                set_clause = ', '.join([f"{campo} = %s" for campo in campos_usuario_actualizar.keys()])
                valores = list(campos_usuario_actualizar.values()) + [usuario_id]
                
                query = f"UPDATE USUARIOS SET {set_clause} WHERE id = %s"
                cursor.execute(query, valores)
            
            # Actualizar tabla INFO_USUARIOS si hay campos
            if campos_info_actualizar:
                set_clause = ', '.join([f"{campo} = %s" for campo in campos_info_actualizar.keys()])
                valores = list(campos_info_actualizar.values()) + [id_info_usuario]
                
                query = f"UPDATE INFO_USUARIOS SET {set_clause} WHERE id = %s"
                cursor.execute(query, valores)
            
            conn.commit()
            
            # Obtener los datos actualizados
            cursor.execute("""
                SELECT u.id, u.nombre, u.apellido, u.cui, u.genero, u.direccion, 
                       u.fecha_nacimiento, iu.telefono, iu.correo, u.estado, iu.estado_correo
                FROM USUARIOS u
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                WHERE u.id = %s
            """, (usuario_id,))
            
            usuario_actualizado = cursor.fetchone()
            
            return jsonify({
                'message': 'Usuario actualizado exitosamente',
                'usuario': {
                    'id': usuario_actualizado[0],
                    'nombre': usuario_actualizado[1],
                    'apellido': usuario_actualizado[2],
                    'cui': usuario_actualizado[3],
                    'genero': usuario_actualizado[4],
                    'direccion': usuario_actualizado[5],
                    'fecha_nacimiento': usuario_actualizado[6].strftime('%Y-%m-%d') if usuario_actualizado[6] else None,
                    'telefono': usuario_actualizado[7],
                    'correo': usuario_actualizado[8],
                    'estado': usuario_actualizado[9],
                    'estado_correo': usuario_actualizado[10]
                }
            }), 200
            
        except IntegrityError as e:
            conn.rollback()
            error_msg = str(e.orig)
            if 'cui' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'El CUI ya está registrado por otro usuario'}), 409
            else:
                return jsonify({'error': 'Error de integridad de datos'}), 400
                
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# ---------- Reportes contra empresas --------
@app.route('/api/admin/reportes/empresas', methods=['GET'])
@admin_required
def ver_reportes_empresas(current_user):
    """Ver todos los reportes realizados contra empresas"""
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            query = """
                SELECT 
                    re.id as reporte_id,
                    cre.categoria,
                    re.descripccion as motivo,
                    e.nombre as nombre_empresa,
                    CONCAT(u.nombre, ' ', u.apellido) as nombre_usuario,
                    iu.correo as correo_usuario,
                    e.correo as correo_empresa,
                    DATE_FORMAT(NOW(), '%Y-%m-%d') as fecha_consulta
                FROM REPORTAR_EMPRESA re
                JOIN CATEGORIAS_REPORTES_EMPRESAS cre ON re.id_CatergoriaReporteE = cre.id
                JOIN EMPRESA e ON re.id_Empresa = e.id
                JOIN USUARIOS u ON re.id_Empresa = e.id -- Necesitamos ajustar esto
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                ORDER BY re.id DESC
            """
            
            # Corrección de la consulta - necesitamos el ID del usuario que reportó
            query = """
                SELECT 
                    re.id as reporte_id,
                    cre.categoria,
                    re.descripccion as motivo,
                    e.nombre as nombre_empresa,
                    'Usuario Anónimo' as nombre_usuario,
                    e.correo as correo_empresa
                FROM REPORTAR_EMPRESA re
                JOIN CATEGORIAS_REPORTES_EMPRESAS cre ON re.id_CatergoriaReporteE = cre.id
                JOIN EMPRESA e ON re.id_Empresa = e.id
                ORDER BY re.id DESC
            """
            
            cursor.execute(query)
            reportes = cursor.fetchall()
            
            reportes_list = []
            for reporte in reportes:
                reportes_list.append({
                    'id': reporte[0],
                    'categoria': reporte[1],
                    'motivo': reporte[2] if reporte[2] else 'Sin descripción',
                    'empresa': {
                        'nombre': reporte[3],
                        'correo': reporte[5]
                    },
                    'usuario_reportante': reporte[4]
                })
            
            return jsonify({
                'message': 'Reportes de empresas obtenidos exitosamente',
                'total_reportes': len(reportes_list),
                'reportes': reportes_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/admin/reportes/usuarios', methods=['GET'])
@admin_required
def ver_reportes_usuarios(current_user):
    """Ver todos los reportes realizados contra usuarios"""
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            query = """
                SELECT 
                    ru.id as reporte_id,
                    cru.categoria,
                    ru.descripccion as motivo,
                    CONCAT(u.nombre, ' ', u.apellido) as nombre_usuario,
                    iu.correo as correo_usuario,
                    'Empresa Anónima' as nombre_empresa
                FROM REPORTAR_USUARIOS ru
                JOIN CATEGORIA_REPORTE_USUARIOS cru ON ru.id_CatergoriaReporteU = cru.id
                JOIN USUARIOS u ON ru.id_usuario = u.id
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                ORDER BY ru.id DESC
            """
            
            cursor.execute(query)
            reportes = cursor.fetchall()
            
            reportes_list = []
            for reporte in reportes:
                reportes_list.append({
                    'id': reporte[0],
                    'categoria': reporte[1],
                    'motivo': reporte[2] if reporte[2] else 'Sin descripción',
                    'usuario': {
                        'nombre': reporte[3],
                        'correo': reporte[4]
                    },
                    'empresa_reportante': reporte[5]
                })
            
            return jsonify({
                'message': 'Reportes de usuarios obtenidos exitosamente',
                'total_reportes': len(reportes_list),
                'reportes': reportes_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/admin/calificaciones/empresas', methods=['GET'])
@admin_required
def ver_calificaciones_empresas(current_user):
    """Ver calificaciones promedio de todas las empresas activas"""
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            query = """
                SELECT 
                    e.id,
                    e.nombre as nombre_empresa,
                    gn.tipo_negocio,
                    COALESCE(AVG(ce.calificacion), 0) as promedio_calificacion,
                    COUNT(ce.id) as total_calificaciones,
                    e.correo,
                    e.direccion
                FROM EMPRESA e
                JOIN GIRO_NEGOCIO gn ON e.id_GiroNegocio = gn.id
                LEFT JOIN CALIFICACION_EMPRESA ce ON e.id = ce.id_empresa
                WHERE e.estado = TRUE AND e.aceptado = TRUE
                GROUP BY e.id, e.nombre, gn.tipo_negocio, e.correo, e.direccion
                ORDER BY promedio_calificacion DESC, total_calificaciones DESC, e.nombre ASC
            """
            
            cursor.execute(query)
            calificaciones = cursor.fetchall()
            
            calificaciones_list = []
            for cal in calificaciones:
                calificaciones_list.append({
                    'empresa_id': cal[0],
                    'nombre_empresa': cal[1],
                    'tipo_negocio': cal[2],
                    'promedio_calificacion': round(float(cal[3]), 2),
                    'total_calificaciones': cal[4],
                    'correo': cal[5],
                    'direccion': cal[6]
                })
            
            return jsonify({
                'message': 'Calificaciones de empresas obtenidas exitosamente',
                'total_empresas': len(calificaciones_list),
                'calificaciones': calificaciones_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# Reportes finalizados:
@app.route('/api/admin/reportes/empresas-mejor-puntuacion', methods=['GET'])
@admin_required
def reporte_empresas_mejor_puntuacion(current_user):
    """Top 3 empresas con mejor calificación promedio"""
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            query = """
                SELECT 
                    e.nombre as nombre_empresa,
                    gn.tipo_negocio,
                    COALESCE(AVG(ce.calificacion), 0) as promedio_calificacion,
                    COUNT(ce.id) as total_calificaciones
                FROM EMPRESA e
                JOIN GIRO_NEGOCIO gn ON e.id_GiroNegocio = gn.id
                LEFT JOIN CALIFICACION_EMPRESA ce ON e.id = ce.id_empresa
                WHERE e.estado = TRUE AND e.aceptado = TRUE
                GROUP BY e.id, e.nombre, gn.tipo_negocio
                HAVING total_calificaciones > 0
                ORDER BY promedio_calificacion DESC, total_calificaciones DESC
                LIMIT 3
            """
            
            cursor.execute(query)
            empresas = cursor.fetchall()
            
            empresas_list = []
            for i, empresa in enumerate(empresas, 1):
                empresas_list.append({
                    'posicion': i,
                    'nombre_empresa': empresa[0],
                    'tipo_negocio': empresa[1],
                    'promedio_calificacion': round(float(empresa[2]), 2),
                    'total_calificaciones': empresa[3]
                })
            
            return jsonify({
                'message': 'Top 3 empresas con mejor puntuación obtenido exitosamente',
                'empresas': empresas_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/admin/reportes/usuarios-mas-activos', methods=['GET'])
@admin_required
def reporte_usuarios_mas_activos(current_user):
    """Top 5 usuarios con más aplicaciones a empleos"""
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            query = """
                SELECT 
                    CONCAT(u.nombre, ' ', u.apellido) as nombre_completo,
                    iu.correo,
                    COUNT(ae.id) as total_aplicaciones,
                    COUNT(CASE WHEN ae.EstadoAplicacion = 'finalista' THEN 1 END) as veces_finalista
                FROM USUARIOS u
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                JOIN APLICACION_EMPLEO ae ON u.id = ae.id_aplicante
                WHERE u.estado = TRUE AND ae.EstadoAplicacion != 'cancelado'
                GROUP BY u.id, nombre_completo, iu.correo
                ORDER BY total_aplicaciones DESC, veces_finalista DESC
                LIMIT 5
            """
            
            cursor.execute(query)
            usuarios = cursor.fetchall()
            
            usuarios_list = []
            for i, usuario in enumerate(usuarios, 1):
                usuarios_list.append({
                    'posicion': i,
                    'nombre_completo': usuario[0],
                    'correo': usuario[1],
                    'total_aplicaciones': usuario[2],
                    'veces_finalista': usuario[3]
                })
            
            return jsonify({
                'message': 'Top 5 usuarios más activos obtenido exitosamente',
                'usuarios': usuarios_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/admin/reportes/modalidades-mas-populares', methods=['GET'])
@admin_required
def reporte_modalidades_mas_populares(current_user):
    """Modalidades de trabajo más populares en ofertas de empleo"""
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            query = """
                SELECT 
                    mt.modalidad,
                    COUNT(e.id) as total_empleos,
                    ROUND((COUNT(e.id) * 100.0 / (SELECT COUNT(*) FROM EMPLEO)), 2) as porcentaje
                FROM MODALIDAD_TRABAJO mt
                JOIN EMPLEO e ON mt.id = e.id_ModalidadTrabajo
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                WHERE emp.estado = TRUE AND emp.aceptado = TRUE
                GROUP BY mt.id, mt.modalidad
                ORDER BY total_empleos DESC
            """
            
            cursor.execute(query)
            modalidades = cursor.fetchall()
            
            modalidades_list = []
            for modalidad in modalidades:
                modalidades_list.append({
                    'modalidad': modalidad[0].title(),
                    'total_empleos': modalidad[1],
                    'porcentaje': float(modalidad[2])
                })
            
            return jsonify({
                'message': 'Modalidades de trabajo más populares obtenidas exitosamente',
                'modalidades': modalidades_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/admin/reportes/estado-aplicaciones', methods=['GET'])
@admin_required
def reporte_estado_aplicaciones(current_user):
    """Distribución de estados de aplicaciones a empleos"""
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            query = """
                SELECT 
                    ae.EstadoAplicacion as estado,
                    COUNT(*) as total,
                    ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM APLICACION_EMPLEO)), 2) as porcentaje
                FROM APLICACION_EMPLEO ae
                GROUP BY ae.EstadoAplicacion
                ORDER BY total DESC
            """
            
            cursor.execute(query)
            estados = cursor.fetchall()
            
            estados_list = []
            total_aplicaciones = sum([estado[1] for estado in estados])
            
            for estado in estados:
                estados_list.append({
                    'estado': estado[0].title(),
                    'total': estado[1],
                    'porcentaje': float(estado[2])
                })
            
            return jsonify({
                'message': 'Distribución de estados de aplicaciones obtenida exitosamente',
                'total_aplicaciones': total_aplicaciones,
                'estados': estados_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/admin/reportes/resumen-general', methods=['GET'])
@admin_required
def reporte_resumen_general(current_user):
    """Resumen general de estadísticas de la plataforma"""
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Usuarios totales y activos
            cursor.execute("SELECT COUNT(*) FROM USUARIOS WHERE estado = TRUE")
            usuarios_activos = cursor.fetchone()[0]
            
            # Empresas totales, pendientes y aceptadas
            cursor.execute("SELECT COUNT(*) FROM EMPRESA WHERE estado = TRUE AND aceptado = TRUE")
            empresas_aceptadas = cursor.fetchone()[0]
            
            cursor.execute("SELECT COUNT(*) FROM EMPRESA WHERE estado = TRUE AND aceptado = FALSE")
            empresas_pendientes = cursor.fetchone()[0]
            
            # Empleos totales publicados
            cursor.execute("""
                SELECT COUNT(*) FROM EMPLEO e 
                JOIN EMPRESA emp ON e.id_Empresa = emp.id 
                WHERE emp.estado = TRUE AND emp.aceptado = TRUE
            """)
            empleos_publicados = cursor.fetchone()[0]
            
            # Aplicaciones totales
            cursor.execute("SELECT COUNT(*) FROM APLICACION_EMPLEO")
            aplicaciones_totales = cursor.fetchone()[0]
            
            # Aplicaciones este mes
            cursor.execute("""
                SELECT COUNT(*) FROM APLICACION_EMPLEO 
                WHERE MONTH(FechaAplicacion) = MONTH(NOW()) AND YEAR(FechaAplicacion) = YEAR(NOW())
            """)
            aplicaciones_mes = cursor.fetchone()[0]
            
            # Empresas con mejor rating promedio
            cursor.execute("""
                SELECT AVG(ce.calificacion) as promedio_general
                FROM CALIFICACION_EMPRESA ce
                JOIN EMPRESA e ON ce.id_empresa = e.id
                WHERE e.estado = TRUE AND e.aceptado = TRUE
            """)
            rating_result = cursor.fetchone()
            rating_promedio = round(float(rating_result[0]), 2) if rating_result[0] else 0
            
            resumen = {
                'usuarios': {
                    'activos': usuarios_activos,
                    'con_correo_verificado': 0  # Calculamos abajo
                },
                'empresas': {
                    'aceptadas': empresas_aceptadas,
                    'pendientes': empresas_pendientes,
                    'total': empresas_aceptadas + empresas_pendientes
                },
                'empleos': {
                    'publicados': empleos_publicados
                },
                'aplicaciones': {
                    'totales': aplicaciones_totales,
                    'este_mes': aplicaciones_mes
                },
                'calificaciones': {
                    'promedio_general': rating_promedio
                }
            }
            
            # Usuarios con correo verificado
            cursor.execute("""
                SELECT COUNT(*) FROM USUARIOS u 
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id 
                WHERE u.estado = TRUE AND iu.estado_correo = TRUE
            """)
            usuarios_verificados = cursor.fetchone()[0]
            resumen['usuarios']['con_correo_verificado'] = usuarios_verificados
            
            return jsonify({
                'message': 'Resumen general obtenido exitosamente',
                'fecha_consulta': datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S'),
                'resumen': resumen
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/admin/empresas/todas', methods=['GET'])
@admin_required
def obtener_todas_empresas(current_user):
    """Obtener todas las empresas (pendientes y aceptadas) con información completa"""
    try:
        query = """ 
            SELECT emp.id, emp.nombre, emp.nit, emp.correo, emp.direccion, 
                   gn.tipo_negocio, emp.telefono, emp.foto, emp.estado_correo,
                   emp.aceptado, emp.estado, gn.id as giro_id
            FROM EMPRESA emp
            JOIN GIRO_NEGOCIO gn ON emp.id_GiroNegocio = gn.id
            WHERE emp.estado = TRUE
            ORDER BY emp.aceptado DESC, emp.nombre ASC
        """
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute(query)
            empresas = cursor.fetchall()
            
            empresas_pendientes = []
            empresas_aceptadas = []
            
            for empresa in empresas:
                foto_base64 = empresa[7]
                if isinstance(foto_base64, bytes):
                    foto_base64 = foto_base64.decode('utf-8')
                empresa_data = {
                    "id": empresa[0],
                    "nombre": empresa[1],
                    "nit": empresa[2],
                    "correo": empresa[3],
                    "direccion": empresa[4],
                    "giro_negocio": {
                        "id": empresa[11],
                        "nombre": empresa[5]
                    },
                    "telefono": empresa[6],
                    "foto_instalaciones_base64": foto_base64,  # Imagen en base64
                    "estado_correo": empresa[8],
                    "aceptado": empresa[9],
                    "estado": empresa[10],
                    "estado_texto": "Aceptada" if empresa[9] else "Pendiente"
                }
                
                if empresa[9]:  # Si está aceptada
                    empresas_aceptadas.append(empresa_data)
                else:  # Si está pendiente
                    empresas_pendientes.append(empresa_data)
            
            return jsonify({
                "message": "Todas las empresas obtenidas exitosamente",
                "total": len(empresas),
                "resumen": {
                    "total_empresas": len(empresas),
                    "empresas_aceptadas": len(empresas_aceptadas),
                    "empresas_pendientes": len(empresas_pendientes)
                },
                "empresas": {
                    "aceptadas": empresas_aceptadas,
                    "pendientes": empresas_pendientes
                }
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

# ---------- Funcionalidades de Usuario --------
@app.route('/api/usuario/perfil', methods=['GET'])
@usuario_required
def obtener_perfil_usuario(usuario_data):
    """Obtener toda la información del perfil del usuario"""
    try:
        user_id = usuario_data['user_id']
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        try:
            # Obtener información completa del usuario
            query = """
                SELECT 
                    u.id,
                    u.nombre,
                    u.apellido,
                    u.cui,
                    u.genero,
                    u.direccion,
                    u.fecha_nacimiento,
                    iu.telefono,
                    iu.correo,
                    iu.foto,
                    iu.dpi,
                    iu.estado_correo,
                    u.estado,
                    iu.id as info_usuario_id
                FROM USUARIOS u
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                WHERE u.id = %s AND u.estado = TRUE
            """
            
            cursor.execute(query, (user_id,))
            usuario = cursor.fetchone()
            
            if not usuario:
                return jsonify({'error': 'Usuario no encontrado'}), 404
            
            # Convertir bytes a string para las imágenes
            foto_base64 = usuario[9]
            if isinstance(foto_base64, bytes):
                foto_base64 = foto_base64.decode('utf-8')
            elif foto_base64 is None:
                foto_base64 = ""
            
            dpi_base64 = usuario[10]
            if isinstance(dpi_base64, bytes):
                dpi_base64 = dpi_base64.decode('utf-8')
            elif dpi_base64 is None:
                dpi_base64 = ""
            
            # Calcular estadísticas del usuario
            cursor.execute("""
                SELECT COUNT(*) FROM APLICACION_EMPLEO 
                WHERE id_aplicante = %s AND EstadoAplicacion != 'cancelado'
            """, (user_id,))
            total_aplicaciones = cursor.fetchone()[0]
            
            cursor.execute("""
                SELECT COUNT(*) FROM APLICACION_EMPLEO 
                WHERE id_aplicante = %s AND EstadoAplicacion = 'finalista'
            """, (user_id,))
            veces_finalista = cursor.fetchone()[0]
            
            cursor.execute("""
                SELECT COUNT(*) FROM APLICACION_EMPLEO 
                WHERE id_aplicante = %s AND EstadoAplicacion = 'en proceso'
            """, (user_id,))
            aplicaciones_proceso = cursor.fetchone()[0]
            
            perfil_completo = {
                "datos_personales": {
                    "id": usuario[0],
                    "nombre": usuario[1],
                    "apellido": usuario[2],
                    "nombre_completo": f"{usuario[1]} {usuario[2]}",
                    "cui": usuario[3],
                    "genero": usuario[4],
                    "direccion": usuario[5],
                    "fecha_nacimiento": usuario[6].strftime('%Y-%m-%d') if usuario[6] else None
                },
                "informacion_contacto": {
                    "telefono": usuario[7],
                    "correo": usuario[8],  # Solo lectura
                    "correo_verificado": usuario[11]
                },
                "documentos": {
                    "foto_perfil_base64": foto_base64,
                    "dpi_base64": dpi_base64
                },
                "estado_cuenta": {
                    "activa": usuario[12],
                    "correo_verificado": usuario[11],
                    "info_usuario_id": usuario[13]
                },
                "estadisticas": {
                    "total_aplicaciones": total_aplicaciones,
                    "veces_finalista": veces_finalista,
                    "aplicaciones_en_proceso": aplicaciones_proceso
                }
            }
            
            return jsonify({
                'message': 'Perfil de usuario obtenido exitosamente',
                'perfil': perfil_completo
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/usuario/perfil', methods=['PUT'])
@usuario_required
def actualizar_perfil_usuario(usuario_data):
    """Actualizar información del perfil del usuario (excepto correo electrónico)"""
    try:
        user_id = usuario_data['user_id']
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No se proporcionaron datos para actualizar'}), 400
        
        # Campos permitidos para edición en tabla USUARIOS
        campos_usuario_permitidos = ['nombre', 'apellido', 'cui', 'genero', 'direccion', 'fecha_nacimiento']
        # Campos permitidos para edición en tabla INFO_USUARIOS (excepto correo)
        campos_info_permitidos = ['telefono', 'foto', 'dpi']
        
        campos_usuario_actualizar = {}
        campos_info_actualizar = {}
        
        # Separar campos por tabla
        for campo in campos_usuario_permitidos:
            if campo in data:
                campos_usuario_actualizar[campo] = data[campo]
        
        for campo in campos_info_permitidos:
            if campo in data:
                campos_info_actualizar[campo] = data[campo]
        
        # Verificar que se proporcionó al menos un campo válido
        if not campos_usuario_actualizar and not campos_info_actualizar:
            return jsonify({'error': 'No se proporcionaron campos válidos para actualizar'}), 400
        
        # Validaciones específicas
        if 'cui' in campos_usuario_actualizar:
            if len(str(campos_usuario_actualizar['cui'])) != 13:
                return jsonify({'error': 'El CUI debe tener exactamente 13 dígitos'}), 400
        
        if 'genero' in campos_usuario_actualizar:
            genero = str(campos_usuario_actualizar['genero']).lower().strip()
            if genero not in ['hombre', 'mujer', 'otro']:
                return jsonify({'error': 'Género no válido. Debe ser: hombre, mujer u otro'}), 400
            campos_usuario_actualizar['genero'] = genero
        
        if 'fecha_nacimiento' in campos_usuario_actualizar:
            try:
                from datetime import datetime
                fecha_str = campos_usuario_actualizar['fecha_nacimiento']
                if isinstance(fecha_str, str):
                    datetime.strptime(fecha_str, '%Y-%m-%d')
            except ValueError:
                return jsonify({'error': 'Formato de fecha inválido. Use YYYY-MM-DD'}), 400
        
        # Validar que las imágenes en base64 sean válidas si se proporcionan
        if 'foto' in campos_info_actualizar:
            try:
                if campos_info_actualizar['foto']:
                    base64.b64decode(campos_info_actualizar['foto'])
            except Exception:
                return jsonify({'error': 'La foto debe estar en formato base64 válido'}), 400
        
        if 'dpi' in campos_info_actualizar:
            try:
                if campos_info_actualizar['dpi']:
                    base64.b64decode(campos_info_actualizar['dpi'])
            except Exception:
                return jsonify({'error': 'El DPI debe estar en formato base64 válido'}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que el usuario existe y obtener id_InfoUsuario
            cursor.execute("SELECT u.id, u.id_InfoUsuario FROM USUARIOS u WHERE u.id = %s AND u.estado = TRUE", (user_id,))
            usuario_data_db = cursor.fetchone()
            if not usuario_data_db:
                return jsonify({'error': 'Usuario no encontrado'}), 404
            
            id_info_usuario = usuario_data_db[1]
            
            # Actualizar tabla USUARIOS si hay campos
            if campos_usuario_actualizar:
                set_clause = ', '.join([f"{campo} = %s" for campo in campos_usuario_actualizar.keys()])
                valores = list(campos_usuario_actualizar.values()) + [user_id]
                
                query_usuarios = f"UPDATE USUARIOS SET {set_clause} WHERE id = %s"
                cursor.execute(query_usuarios, valores)
            
            # Actualizar tabla INFO_USUARIOS si hay campos
            if campos_info_actualizar:
                set_clause = ', '.join([f"{campo} = %s" for campo in campos_info_actualizar.keys()])
                valores = list(campos_info_actualizar.values()) + [id_info_usuario]
                
                query_info = f"UPDATE INFO_USUARIOS SET {set_clause} WHERE id = %s"
                cursor.execute(query_info, valores)
            
            conn.commit()
            
            cursor.execute("""
                SELECT 
                    u.id, u.nombre, u.apellido, u.cui, u.genero, u.direccion, 
                    u.fecha_nacimiento, iu.telefono, iu.correo, iu.estado_correo, u.estado,
                    CASE WHEN iu.foto IS NOT NULL AND iu.foto != '' THEN TRUE ELSE FALSE END as tiene_foto,
                    CASE WHEN iu.dpi IS NOT NULL AND iu.dpi != '' THEN TRUE ELSE FALSE END as tiene_dpi
                FROM USUARIOS u
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                WHERE u.id = %s
            """, (user_id,))
            
            usuario_actualizado = cursor.fetchone()
            
            usuario_response = {
                'id': usuario_actualizado[0],
                'nombre': usuario_actualizado[1],
                'apellido': usuario_actualizado[2],
                'nombre_completo': f"{usuario_actualizado[1]} {usuario_actualizado[2]}",
                'cui': usuario_actualizado[3],
                'genero': usuario_actualizado[4],
                'direccion': usuario_actualizado[5],
                'fecha_nacimiento': usuario_actualizado[6].strftime('%Y-%m-%d') if usuario_actualizado[6] else None,
                'telefono': usuario_actualizado[7],
                'correo': usuario_actualizado[8],
                'correo_verificado': usuario_actualizado[9],
                'estado': usuario_actualizado[10],
                'tiene_foto': usuario_actualizado[11],
                'tiene_dpi': usuario_actualizado[12]
            }
            
            return jsonify({
                'message': 'Perfil actualizado exitosamente',
                'usuario_actualizado': usuario_response,
                'campos_modificados': {
                    'tabla_usuarios': list(campos_usuario_actualizar.keys()),
                    'tabla_info_usuarios': list(campos_info_actualizar.keys())
                },
                'archivos_actualizados': {
                    'foto_actualizada': 'foto' in campos_info_actualizar,
                    'dpi_actualizado': 'dpi' in campos_info_actualizar
                }
            }), 200
            
        except IntegrityError as e:
            conn.rollback()
            error_msg = str(e.orig)
            if 'cui' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'El CUI ya está registrado por otro usuario'}), 409
            else:
                return jsonify({'error': 'Error de integridad de datos'}), 400
                
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500
    
@app.route('/api/usuario/calificar-empresa', methods=['POST'])
@usuario_required
def calificar_empresa(usuario_data):
    try:
        user_id = usuario_data['user_id']
        data = request.get_json()
        
        required_fields = ['aplicacion_id', 'calificacion', 'descripcion']
        if not data or not all(key in data for key in required_fields):
            return jsonify({'error': 'Todos los campos son requeridos'}), 400
        
        aplicacion_id = data['aplicacion_id']
        calificacion = data['calificacion']
        descripcion = data['descripcion'].strip()
        
        # Validar calificación
        if not isinstance(calificacion, int) or calificacion < 0 or calificacion > 5:
            return jsonify({'error': 'La calificación debe ser un entero entre 0 y 5'}), 400
        
        # Validar descripción
        if not descripcion or len(descripcion) < 10:
            return jsonify({'error': 'La descripción debe tener al menos 10 caracteres'}), 400
        
        if len(descripcion) > 500:
            return jsonify({'error': 'La descripción no puede exceder 500 caracteres'}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que la aplicación existe, pertenece al usuario y está en estado válido
            cursor.execute("""
                SELECT ae.id, ae.EstadoAplicacion, e.id_Empresa, e.nombre_puesto, emp.nombre as nombre_empresa
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                WHERE ae.id = %s AND ae.id_aplicante = %s
            """, (aplicacion_id, user_id))
            
            aplicacion_info = cursor.fetchone()
            if not aplicacion_info:
                return jsonify({'error': 'Aplicación no encontrada'}), 404
            
            _, estado_aplicacion, empresa_id, nombre_puesto, nombre_empresa = aplicacion_info
            
            # Verificar que el estado permite calificar
            if estado_aplicacion not in ['finalista', 'Finalizado']:
                return jsonify({
                    'error': 'Solo puedes calificar empresas cuando tu aplicación esté como "finalista" o "Finalizado"'
                }), 400
            
            # Verificar que no haya calificado ya esta empresa por esta aplicación
            cursor.execute("""
                SELECT ce.id 
                FROM CALIFICACION_EMPRESA ce 
                WHERE ce.id_empresa = %s 
                  AND ce.id_aplicacion = %s
            """, (empresa_id, aplicacion_id))
            
            if cursor.fetchone():
                return jsonify({'error': 'Ya has calificado a esta empresa por esta aplicación'}), 409
            
            # Insertar la calificación
            cursor.execute("""
                INSERT INTO CALIFICACION_EMPRESA (calificacion, descripccion, id_empresa, id_aplicacion, id_usuario)
                VALUES (%s, %s, %s, %s, %s)
            """, (calificacion, descripcion, empresa_id, aplicacion_id, user_id))
            
            conn.commit()
            
            return jsonify({
                'message': 'Calificación enviada exitosamente',
                'calificacion': {
                    'empresa': nombre_empresa,
                    'puesto': nombre_puesto,
                    'calificacion': calificacion,
                    'descripcion': descripcion
                }
            }), 201
            
        except Exception as e:
            conn.rollback()
            return jsonify({'error': f'Error al procesar calificación: {str(e)}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/usuario/empresa/<int:empresa_id>/calificaciones', methods=['GET'])
@usuario_required
def ver_calificaciones_empresa(usuario_data, empresa_id):
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que la empresa existe y está activa
            cursor.execute("""
                SELECT nombre, correo, direccion 
                FROM EMPRESA 
                WHERE id = %s AND estado = TRUE AND aceptado = TRUE
            """, (empresa_id,))
            
            empresa_info = cursor.fetchone()
            if not empresa_info:
                return jsonify({'error': 'Empresa no encontrada o no disponible'}), 404
            
            nombre_empresa, correo_empresa, direccion_empresa = empresa_info
            
            # Obtener calificaciones con información del usuario y puesto
            cursor.execute("""
                SELECT 
                    ce.calificacion,
                    ce.descripccion,
                    CONCAT(u.nombre, ' ', u.apellido) as nombre_usuario,
                    e.nombre_puesto,
                    ce.id,
                    DATE_FORMAT(NOW(), '%Y-%m-%d') as fecha_calificacion
                FROM CALIFICACION_EMPRESA ce
                JOIN USUARIOS u ON ce.id_usuario = u.id
                JOIN APLICACION_EMPLEO ae ON ce.id_aplicacion = ae.id
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                WHERE ce.id_empresa = %s
                ORDER BY ce.id DESC
                LIMIT 50
            """, (empresa_id,))
            
            calificaciones_raw = cursor.fetchall()
            
            # Calcular estadísticas
            if calificaciones_raw:
                calificaciones = [cal[0] for cal in calificaciones_raw]
                promedio = sum(calificaciones) / len(calificaciones)
                total_calificaciones = len(calificaciones)
                
                # Distribución por estrellas
                distribucion = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
                for cal in calificaciones:
                    if cal in distribucion:
                        distribucion[cal] += 1
            else:
                promedio = 0
                total_calificaciones = 0
                distribucion = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
            
            # Formatear calificaciones para respuesta
            calificaciones_list = []
            for cal in calificaciones_raw:
                calificaciones_list.append({
                    'calificacion': cal[0],
                    'descripcion': cal[1],
                    'usuario': cal[2],
                    'puesto': cal[3],
                    'id': cal[4],
                    'fecha': cal[5]
                })
            
            return jsonify({
                'message': 'Calificaciones obtenidas exitosamente',
                'empresa': {
                    'id': empresa_id,
                    'nombre': nombre_empresa,
                    'correo': correo_empresa,
                    'direccion': direccion_empresa
                },
                'estadisticas': {
                    'promedio_calificacion': round(promedio, 2),
                    'total_calificaciones': total_calificaciones,
                    'distribucion_estrellas': distribucion
                },
                'calificaciones': calificaciones_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/usuario/reportar-empresa', methods=['POST'])
@usuario_required
def reportar_empresa(usuario_data):
    """Reportar una empresa por mal comportamiento durante el proceso de selección"""
    try:
        user_id = usuario_data['user_id']
        data = request.get_json()
        
        required_fields = ['aplicacion_id', 'categoria_reporte_id', 'descripcion']
        if not data or not all(key in data for key in required_fields):
            return jsonify({'error': 'Todos los campos son requeridos'}), 400
        
        aplicacion_id = data['aplicacion_id']
        categoria_reporte_id = data['categoria_reporte_id']
        descripcion = data['descripcion'].strip()
        
        # Validar descripción
        if not descripcion or len(descripcion) < 20:
            return jsonify({'error': 'La descripción debe tener al menos 20 caracteres'}), 400
        
        if len(descripcion) > 1000:
            return jsonify({'error': 'La descripción no puede exceder 1000 caracteres'}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que la aplicación existe, pertenece al usuario y está finalizada
            cursor.execute("""
                SELECT ae.id, ae.EstadoAplicacion, e.id_Empresa, e.nombre_puesto, emp.nombre as nombre_empresa
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN EMPRESA emp ON e.id_Empresa = emp.id
                WHERE ae.id = %s AND ae.id_aplicante = %s
            """, (aplicacion_id, user_id))
            
            aplicacion_info = cursor.fetchone()
            if not aplicacion_info:
                return jsonify({'error': 'Aplicación no encontrada'}), 404
            
            _, estado_aplicacion, empresa_id, nombre_puesto, nombre_empresa = aplicacion_info
            
            # Verificar que el proceso haya finalizado
            if estado_aplicacion not in ['Finalizado', 'finalista']:
                return jsonify({
                    'error': 'Solo puedes reportar empresas cuando tu proceso de selección haya finalizado o seas finalista'
                }), 400
            
            # Verificar que la categoría de reporte existe
            cursor.execute("""
                SELECT categoria 
                FROM CATEGORIAS_REPORTES_EMPRESAS 
                WHERE id = %s
            """, (categoria_reporte_id,))
            
            categoria_info = cursor.fetchone()
            if not categoria_info:
                return jsonify({'error': 'Categoría de reporte no válida'}), 400
            
            categoria_nombre = categoria_info[0]
            
            # Verificar que no haya reportado ya esta empresa por esta aplicación
            cursor.execute("""
                SELECT re.id 
                FROM REPORTAR_EMPRESA re 
                WHERE re.id_Empresa = %s 
                  AND re.id_aplicacion = %s
                  AND re.id_usuario = %s
            """, (empresa_id, aplicacion_id, user_id))
            
            if cursor.fetchone():
                return jsonify({'error': 'Ya has reportado a esta empresa por esta aplicación'}), 409
            
            # Insertar el reporte
            cursor.execute("""
                INSERT INTO REPORTAR_EMPRESA (descripccion, id_Empresa, id_CatergoriaReporteE, id_aplicacion, id_usuario)
                VALUES (%s, %s, %s, %s, %s)
            """, (descripcion, empresa_id, categoria_reporte_id, aplicacion_id, user_id))
            
            conn.commit()
            
            return jsonify({
                'message': 'Reporte enviado exitosamente',
                'reporte': {
                    'empresa': nombre_empresa,
                    'puesto': nombre_puesto,
                    'categoria': categoria_nombre,
                    'descripcion': descripcion
                },
                'nota': 'Tu reporte será revisado por el equipo de administración'
            }), 201
            
        except Exception as e:
            conn.rollback()
            return jsonify({'error': f'Error al procesar reporte: {str(e)}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/usuario/categorias-reportes-empresas', methods=['GET'])
@usuario_required
def obtener_categorias_reportes_empresas(usuario_data):
    """Obtener todas las categorías disponibles para reportar empresas"""
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT id, categoria 
                FROM CATEGORIAS_REPORTES_EMPRESAS 
                ORDER BY categoria ASC
            """)
            
            categorias_raw = cursor.fetchall()
            
            categorias_list = []
            for categoria in categorias_raw:
                categorias_list.append({
                    'id': categoria[0],
                    'nombre': categoria[1]
                })
            
            return jsonify({
                'message': 'Categorías de reportes obtenidas exitosamente',
                'categorias': categorias_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/empresa/empleo/<int:empleo_id>/modificar', methods=['PUT'])
@empresa_required
def modificar_empleo(empresa_data, empleo_id):
    """Modificar un empleo (solo permitido una vez)"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No se proporcionaron datos para actualizar'}), 400
        
        empresa_id = empresa_data['empresa_id']
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("SELECT modificado, nombre_puesto FROM EMPLEO WHERE id = %s AND id_Empresa = %s", (empleo_id, empresa_id))
            empleo_info = cursor.fetchone()
            if not empleo_info:
                return jsonify({'error': 'Empleo no encontrado o no pertenece a su empresa'}), 404
            
            ya_modificado, nombre_puesto_actual = empleo_info
            if ya_modificado:
                return jsonify({'error': 'Este empleo ya ha sido modificado. No se permiten más cambios.'}), 409
            
            # Campos que se pueden modificar
            campos_permitidos = [
                'nombre_puesto', 'sueldo', 'descripccion', 'id_TipoContrato', 
                'id_JornadaLaboral', 'id_ModalidadTrabajo', 'id_AreaTrabajo', 'urgente'
            ]
            
            campos_a_actualizar = {}
            for campo in campos_permitidos:
                if campo == 'descripcion' and 'descripcion' in data:
                    campos_a_actualizar['descripccion'] = data['descripcion']
                elif campo == 'id_tipo_contrato' and 'id_tipo_contrato' in data:
                    campos_a_actualizar['id_TipoContrato'] = data['id_tipo_contrato']
                elif campo == 'id_jornada_laboral' and 'id_jornada_laboral' in data:
                    campos_a_actualizar['id_JornadaLaboral'] = data['id_jornada_laboral']
                elif campo == 'id_modalidad_trabajo' and 'id_modalidad_trabajo' in data:
                    campos_a_actualizar['id_ModalidadTrabajo'] = data['id_modalidad_trabajo']
                elif campo == 'id_area_trabajo' and 'id_area_trabajo' in data:
                    campos_a_actualizar['id_AreaTrabajo'] = data['id_area_trabajo']
                elif campo in data:
                    campos_a_actualizar[campo] = data[campo]
            
            if 'sueldo' in campos_a_actualizar:
                if not isinstance(campos_a_actualizar['sueldo'], (int, float)) or campos_a_actualizar['sueldo'] <= 0:
                    return jsonify({'error': 'El sueldo debe ser un número positivo'}), 400
                
            if 'urgente' in campos_a_actualizar:
                if not isinstance(campos_a_actualizar['urgente'], bool):
                    return jsonify({'error': 'El campo urgente debe ser verdadero o falso'}), 400
            
            # Actualizar empleo si hay campos a modificar
            if campos_a_actualizar:
                campos_a_actualizar['modificado'] = True
                set_clause = ', '.join([f"{campo} = %s" for campo in campos_a_actualizar.keys()])
                valores = list(campos_a_actualizar.values()) + [empleo_id]
                query = f"UPDATE EMPLEO SET {set_clause} WHERE id = %s"
                cursor.execute(query, valores)
            
            # Actualizar requerimientos si se proporcionan
            if 'requerimientos' in data:
                if not isinstance(data['requerimientos'], list) or len(data['requerimientos']) == 0:
                    return jsonify({'error': 'Debe proporcionar al menos un requerimiento'}), 400
                
                # Eliminar requerimientos existentes
                cursor.execute("DELETE FROM EMPLEO_REQUERIMINETO WHERE id_empleo = %s", (empleo_id,))
                
                # Insertar nuevos requerimientos
                for req_id in data['requerimientos']:
                    cursor.execute("""
                        INSERT INTO EMPLEO_REQUERIMINETO (id_empleo, id_requerimiento)
                        VALUES (%s, %s)
                    """, (empleo_id, req_id))
            
            conn.commit()
            
            return jsonify({
                'message': 'Empleo modificado exitosamente',
                'empleo_id': empleo_id,
                'nota': 'Este empleo ya no puede ser modificado nuevamente',
                'campos_modificados': list(campos_a_actualizar.keys())
            }), 200
            
        except Exception as e:
            conn.rollback()
            return jsonify({'error': f'Error al modificar empleo: {str(e)}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/empresa/perfil', methods=['GET'])
@empresa_required
def obtener_perfil_empresa(empresa_data):
    try:
        empresa_id = empresa_data['empresa_id']
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("""
                SELECT 
                    e.id,
                    e.nombre,
                    e.nit,
                    e.direccion,
                    e.telefono,
                    e.correo,
                    e.foto,
                    e.estado_correo,
                    e.aceptado,
                    e.estado,
                    gn.id as giro_id,
                    gn.tipo_negocio
                FROM EMPRESA e
                JOIN GIRO_NEGOCIO gn ON e.id_GiroNegocio = gn.id
                WHERE e.id = %s
            """, (empresa_id,))
            
            empresa = cursor.fetchone()
            if not empresa:
                return jsonify({'error': 'Empresa no encontrada'}), 404
            
            # Convertir foto a string si es necesario
            foto_base64 = empresa[6]
            if isinstance(foto_base64, bytes):
                foto_base64 = foto_base64.decode('utf-8')
            elif foto_base64 is None:
                foto_base64 = ""
            
            # Calcular estadísticas de la empresa
            cursor.execute("""
                SELECT COUNT(*) FROM EMPLEO WHERE id_Empresa = %s
            """, (empresa_id,))
            total_empleos = cursor.fetchone()[0]
            
            cursor.execute("""
                SELECT COUNT(DISTINCT ae.id)
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                WHERE e.id_Empresa = %s AND ae.EstadoAplicacion != 'cancelado'
            """, (empresa_id,))
            total_aplicaciones = cursor.fetchone()[0]
            
            cursor.execute("""
                SELECT COUNT(DISTINCT ae.id)
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                WHERE e.id_Empresa = %s AND ae.EstadoAplicacion = 'finalista'
            """, (empresa_id,))
            total_finalistas = cursor.fetchone()[0]
            
            perfil_completo = {
                "datos_empresa": {
                    "id": empresa[0],
                    "nombre": empresa[1],
                    "nit": empresa[2],
                    "direccion": empresa[3],
                    "telefono": empresa[4],
                    "correo": empresa[5],  # Solo lectura
                    "giro_negocio": {
                        "id": empresa[10],
                        "tipo": empresa[11]
                    }
                },
                "documentos": {
                    "foto_instalaciones_base64": foto_base64
                },
                "estado_cuenta": {
                    "correo_verificado": empresa[7],
                    "aceptada": empresa[8],
                    "activa": empresa[9]
                },
                "estadisticas": {
                    "empleos_publicados": total_empleos,
                    "aplicaciones_recibidas": total_aplicaciones,
                    "finalistas_seleccionados": total_finalistas
                }
            }
            
            return jsonify({
                'message': 'Perfil de empresa obtenido exitosamente',
                'perfil': perfil_completo
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/empresa/perfil', methods=['PUT'])
@empresa_required
def actualizar_perfil_empresa(empresa_data):
    try:
        empresa_id = empresa_data['empresa_id']
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No se proporcionaron datos para actualizar'}), 400
        
        campos_permitidos = ['nombre', 'nit', 'direccion', 'telefono', 'id_GiroNegocio', 'foto']
        campos_a_actualizar = {}
        
        for campo in campos_permitidos:
            if campo in data:
                campos_a_actualizar[campo] = data[campo]
        
        if not campos_a_actualizar:
            return jsonify({'error': 'No se proporcionaron campos válidos para actualizar'}), 400
        
        if 'nit' in campos_a_actualizar:
            if len(str(campos_a_actualizar['nit'])) != 9:
                return jsonify({'error': 'El NIT debe tener exactamente 9 dígitos'}), 400
        
        if 'foto' in campos_a_actualizar:
            try:
                if campos_a_actualizar['foto']:
                    base64.b64decode(campos_a_actualizar['foto'])
            except Exception:
                return jsonify({'error': 'La foto debe estar en formato base64 válido'}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("SELECT id FROM EMPRESA WHERE id = %s", (empresa_id,))
            if not cursor.fetchone():
                return jsonify({'error': 'Empresa no encontrada'}), 404
            
            if 'id_GiroNegocio' in campos_a_actualizar:
                cursor.execute("SELECT id FROM GIRO_NEGOCIO WHERE id = %s", (campos_a_actualizar['id_GiroNegocio'],))
                if not cursor.fetchone():
                    return jsonify({'error': 'El giro de negocio especificado no existe'}), 400
            
            # Construir la consulta de actualización
            set_clause = ', '.join([f"{campo} = %s" for campo in campos_a_actualizar.keys()])
            valores = list(campos_a_actualizar.values()) + [empresa_id]
            
            query = f"UPDATE EMPRESA SET {set_clause} WHERE id = %s"
            cursor.execute(query, valores)
            conn.commit()
            
            # Obtener los datos actualizados (sin incluir la foto completa por tamaño)
            cursor.execute("""
                SELECT e.nombre, e.nit, e.correo, e.direccion, e.telefono, 
                       gn.tipo_negocio, e.estado_correo, e.aceptado, e.estado,
                       CASE WHEN e.foto IS NOT NULL AND e.foto != '' THEN TRUE ELSE FALSE END as tiene_foto
                FROM EMPRESA e
                JOIN GIRO_NEGOCIO gn ON e.id_GiroNegocio = gn.id
                WHERE e.id = %s
            """, (empresa_id,))
            
            empresa_actualizada = cursor.fetchone()
            
            return jsonify({
                'message': 'Perfil de empresa actualizado exitosamente',
                'empresa_actualizada': {
                    'nombre': empresa_actualizada[0],
                    'nit': empresa_actualizada[1],
                    'correo': empresa_actualizada[2],
                    'direccion': empresa_actualizada[3],
                    'telefono': empresa_actualizada[4],
                    'giro_negocio': empresa_actualizada[5],
                    'correo_verificado': empresa_actualizada[6],
                    'aceptada': empresa_actualizada[7],
                    'activa': empresa_actualizada[8],
                    'tiene_foto': empresa_actualizada[9]
                },
                'campos_modificados': list(campos_a_actualizar.keys()),
                'foto_actualizada': 'foto' in campos_a_actualizar
            }), 200
            
        except IntegrityError as e:
            conn.rollback()
            error_msg = str(e.orig)
            if 'nit' in error_msg and 'UNIQUE' in error_msg:
                return jsonify({'error': 'El NIT ya está registrado por otra empresa'}), 409
            else:
                return jsonify({'error': 'Error de integridad de datos'}), 400
                
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/empresa/empleo/<int:empleo_id>/finalizar-proceso', methods=['PUT'])
@empresa_required
def finalizar_proceso_completo(empresa_data, empleo_id):
    try:
        empresa_id = empresa_data['empresa_id']
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que el empleo existe y pertenece a la empresa
            cursor.execute("SELECT nombre_puesto FROM EMPLEO WHERE id = %s AND id_Empresa = %s", (empleo_id, empresa_id))
            
            empleo_info = cursor.fetchone()
            if not empleo_info:
                return jsonify({'error': 'Empleo no encontrado o no pertenece a su empresa'}), 404
            
            nombre_puesto = empleo_info[0]
            
            # Obtener información de la empresa para el correo
            cursor.execute("SELECT nombre, direccion, correo FROM EMPRESA WHERE id = %s", (empresa_id,))
            empresa_info = cursor.fetchone()
            nombre_empresa, direccion_empresa, correo_empresa = empresa_info
            
            # Obtener todos los aplicantes que están en proceso o finalistas
            cursor.execute("""
                SELECT 
                    ae.id,
                    CONCAT(u.nombre, ' ', u.apellido) as nombre_completo,
                    iu.correo,
                    ae.EstadoAplicacion
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                JOIN USUARIOS u ON ae.id_aplicante = u.id
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                WHERE e.id = %s 
                  AND ae.EstadoAplicacion IN ('en proceso', 'finalista')
                  AND u.estado = TRUE
            """, (empleo_id,))
            
            aplicantes = cursor.fetchall()
            
            if not aplicantes:
                return jsonify({
                    'message': 'No hay aplicantes activos para finalizar',
                    'empleo': nombre_puesto
                }), 200
            
            # Actualizar todos los estados a 'Finalizado'
            cursor.execute("""
                UPDATE APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO e ON er.id_empleo = e.id
                SET ae.EstadoAplicacion = 'Finalizado'
                WHERE e.id = %s 
                  AND ae.EstadoAplicacion IN ('en proceso', 'finalista')
            """, (empleo_id,))
            
            aplicantes_finalizados = cursor.rowcount
            conn.commit()
            
            # Enviar correos a todos los aplicantes
            correos_enviados = 0
            correos_fallidos = []
            
            for aplicante in aplicantes:
                aplicacion_id, nombre_completo, correo_aplicante, estado_anterior = aplicante
                
                exito = enviar_correo_proceso_finalizado(
                    correo_aplicante,
                    nombre_completo,
                    nombre_puesto,
                    nombre_empresa,
                    estado_anterior
                )
                
                if exito:
                    correos_enviados += 1
                else:
                    correos_fallidos.append(correo_aplicante)
            
            return jsonify({
                'message': 'Proceso de selección finalizado exitosamente',
                'detalles': {
                    'empleo': nombre_puesto,
                    'aplicantes_finalizados': aplicantes_finalizados,
                    'correos_enviados': correos_enviados,
                    'correos_fallidos': len(correos_fallidos),
                    'lista_correos_fallidos': correos_fallidos
                }
            }), 200
            
        except Exception as e:
            conn.rollback()
            return jsonify({'error': f'Error al finalizar proceso: {str(e)}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

def enviar_correo_proceso_finalizado(correo_destinatario, nombre_destinatario, nombre_puesto, nombre_empresa, estado_anterior):
    """Enviar correo informando que el proceso de selección ha finalizado"""
    try:
        mensaje_estado = "candidato" if estado_anterior == "en proceso" else "finalista"
        
        msg = Message(
            subject=f'Proceso de selección finalizado - {nombre_puesto}',
            sender=('TechTrabajo', app.config['MAIL_DEFAULT_SENDER']),
            recipients=[correo_destinatario]
        )
        
        msg.html = f"""
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #dc3545; color: white; padding: 20px; text-align: center; }}
                .content {{ padding: 20px; background-color: #f8f9fa; }}
                .footer {{ background-color: #343a40; color: white; padding: 15px; text-align: center; }}
                .highlight {{ background-color: #fff3cd; padding: 10px; border-left: 4px solid #ffc107; margin: 15px 0; }}
                .thanks {{ background-color: #d1ecf1; padding: 15px; border-left: 4px solid #bee5eb; margin: 15px 0; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>📋 Proceso de Selección Finalizado</h1>
                    <h2>{nombre_empresa}</h2>
                </div>
                
                <div class="content">
                    <p><strong>Estimado/a {nombre_destinatario},</strong></p>
                    
                    <p>Queremos informarte que el proceso de selección para el puesto de <strong>{nombre_puesto}</strong> en <strong>{nombre_empresa}</strong> ha finalizado.</p>
                    
                    <div class="highlight">
                        <h3>📋 Detalles del proceso:</h3>
                        <p><strong>Puesto:</strong> {nombre_puesto}</p>
                        <p><strong>Empresa:</strong> {nombre_empresa}</p>
                        <p><strong>Tu estado:</strong> {mensaje_estado.title()}</p>
                    </div>
                    
                    <p>Lamentablemente, en esta ocasión no has sido seleccionado/a para continuar con el proceso. Sin embargo, queremos agradecerte sinceramente por tu interés en formar parte de nuestro equipo.</p>
                    
                    <div class="thanks">
                        <h4>🙏 Agradecimiento</h4>
                        <p>Valoramos el tiempo que dedicaste a postularte y participar en nuestro proceso de selección. Tu perfil y experiencia fueron considerados cuidadosamente.</p>
                    </div>
                    
                    <p><strong>Te invitamos a:</strong></p>
                    <ul>
                        <li>Seguir revisando nuestras nuevas ofertas de trabajo</li>
                        <li>Postularte a futuras vacantes que se ajusten a tu perfil</li>
                        <li>Mantener tu CV actualizado en la plataforma</li>
                    </ul>
                    
                    <p>¡Te deseamos mucho éxito en tu búsqueda laboral!</p>
                </div>
                
                <div class="footer">
                    <p><strong>{nombre_empresa}</strong></p>
                    <hr style="border-color: #6c757d;">
                    <p><small>Este correo fue enviado a través de la plataforma TechTrabajo</small></p>
                </div>
            </div>
        </body>
        </html>
        """
        
        mail.send(msg)
        return True
        
    except Exception as e:
        print(f"Error enviando correo de proceso finalizado: {str(e)}")
        return False

@app.route('/api/empresa/reportar-usuario', methods=['POST'])
@empresa_required
def reportar_usuario(empresa_data):
    """Reportar un usuario por mal comportamiento durante el proceso de selección"""
    try:
        empresa_id = empresa_data['empresa_id']
        data = request.get_json()
        
        required_fields = ['aplicacion_id', 'categoria_reporte_id', 'descripcion']
        if not data or not all(key in data for key in required_fields):
            return jsonify({'error': 'Todos los campos son requeridos'}), 400
        
        aplicacion_id = data['aplicacion_id']
        categoria_reporte_id = data['categoria_reporte_id']
        descripcion = data['descripcion'].strip()
        
        # Validar descripción
        if not descripcion or len(descripcion) < 20:
            return jsonify({'error': 'La descripción debe tener al menos 20 caracteres'}), 400
        
        if len(descripcion) > 1000:
            return jsonify({'error': 'La descripción no puede exceder 1000 caracteres'}), 400
        
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            # Verificar que la aplicación existe, pertenece a la empresa y está finalizada
            cursor.execute("""
                SELECT 
                    ae.id,
                    ae.EstadoAplicacion,
                    ae.id_aplicante,
                    u.nombre,
                    u.apellido,
                    iu.correo,
                    e.nombre_puesto
                FROM APLICACION_EMPLEO ae
                JOIN EMPLEO_REQUERIMINETO er ON ae.id_puesto = er.id
                JOIN EMPLEO emp ON er.id_empleo = emp.id
                JOIN USUARIOS u ON ae.id_aplicante = u.id
                JOIN INFO_USUARIOS iu ON u.id_InfoUsuario = iu.id
                WHERE ae.id = %s AND emp.id_Empresa = %s
            """, (aplicacion_id, empresa_id))
            
            aplicacion_info = cursor.fetchone()
            if not aplicacion_info:
                return jsonify({'error': 'Aplicación no encontrada o no pertenece a su empresa'}), 404
            
            _, estado_aplicacion, usuario_id, nombre_usuario, apellido_usuario, correo_usuario, nombre_puesto = aplicacion_info
            
            # Verificar que el proceso haya finalizado
            if estado_aplicacion not in ['Finalizado', 'finalista']:
                return jsonify({
                    'error': 'Solo puede reportar usuarios cuando el proceso de selección haya finalizado o sea finalista'
                }), 400
            
            # Verificar que la categoría de reporte existe
            cursor.execute("SELECT categoria FROM CATEGORIA_REPORTE_USUARIOS WHERE id = %s", (categoria_reporte_id,))
            categoria_info = cursor.fetchone()
            if not categoria_info:
                return jsonify({'error': 'Categoría de reporte no válida'}), 400
            
            categoria_nombre = categoria_info[0]
            
            # Verificar que no haya reportado ya este usuario por esta aplicación
            cursor.execute("""
                SELECT ru.id 
                FROM REPORTAR_USUARIOS ru 
                WHERE ru.id_usuario = %s 
                  AND ru.id_aplicacion = %s
                  AND ru.id_empresa = %s
            """, (usuario_id, aplicacion_id, empresa_id))
            
            if cursor.fetchone():
                return jsonify({'error': 'Ya ha reportado a este usuario por esta aplicación'}), 409
            
            # Insertar el reporte
            cursor.execute("""
                INSERT INTO REPORTAR_USUARIOS (descripccion, id_usuario, id_CatergoriaReporteU, id_aplicacion, id_empresa)
                VALUES (%s, %s, %s, %s, %s)
            """, (descripcion, usuario_id, categoria_reporte_id, aplicacion_id, empresa_id))
            
            conn.commit()
            
            return jsonify({
                'message': 'Reporte enviado exitosamente',
                'reporte': {
                    'usuario': f"{nombre_usuario} {apellido_usuario}",
                    'correo_usuario': correo_usuario,
                    'puesto': nombre_puesto,
                    'categoria': categoria_nombre,
                    'descripcion': descripcion
                },
                'nota': 'Su reporte será revisado por el equipo de administración'
            }), 201
            
        except Exception as e:
            conn.rollback()
            return jsonify({'error': f'Error al procesar reporte: {str(e)}'}), 500
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

@app.route('/api/empresa/categorias-reportes-usuarios', methods=['GET'])
@empresa_required
def obtener_categorias_reportes_usuarios(empresa_data):
    """Obtener todas las categorías disponibles para reportar usuarios"""
    try:
        conn = db.engine.raw_connection()
        cursor = conn.cursor()
        
        try:
            cursor.execute("SELECT id, categoria FROM CATEGORIA_REPORTE_USUARIOS ORDER BY categoria ASC")
            categorias_raw = cursor.fetchall()
            
            categorias_list = []
            for categoria in categorias_raw:
                categorias_list.append({
                    'id': categoria[0],
                    'nombre': categoria[1]
                })
            
            return jsonify({
                'message': 'Categorías de reportes obtenidas exitosamente',
                'categorias': categorias_list
            }), 200
            
        finally:
            cursor.close()
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Error en el servidor: {str(e)}'}), 500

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