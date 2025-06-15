from sqlalchemy import create_engine

DB_USER = "root"
DB_PASSWORD = "1234"
DB_HOST = "localhost"
DB_PORT = "3306"
DB_NAME = "TechTrabajo"

engine = create_engine(
    f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}")

try:
    with engine.connect() as connection:
        print("Conexión a la imagen de Docker exitosa.")
except Exception as e:
    print("Error al conectar a la imagen de Docker:", e)
    raise e    