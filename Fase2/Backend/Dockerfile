# Imagen
FROM python:3.11-alpine

# Evita problemas al compilar dependencias como bcrypt
RUN apk add --no-cache gcc musl-dev libffi-dev openssl-dev python3-dev build-base

# Directorio de trabajo
WORKDIR /app

# Copiar requirements
COPY requirements.txt .

# Instalar dependencias
RUN pip install --upgrade pip && pip install -r requirements.txt

# Copia el código fuente
COPY ./main.py /app/main.py

# Directorio de código fuente
WORKDIR /app/

EXPOSE 5000

CMD ["python", "main.py"]