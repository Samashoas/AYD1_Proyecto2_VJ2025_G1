from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from sqlalchemy import create_engine
from sqlalchemy import func
from datetime import datetime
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