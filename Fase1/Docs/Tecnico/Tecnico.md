## Arquitectura del proyecto
![Arquitectura del Proyecto](.//img/[AYD1]Despliegue.png)
## Base de datos
Se hará uso de docker para poder levantar el host que nos servirá para levantar nuestro servidor, para esto necesitaremos lo siguiente:

* Instalar docker, el cual se puede obtener buscando docker en el navegador, de igual forma aquí hay un video para realizar todo el proceso de instalación:

   [Instalacion de docker](https://www.youtube.com/watch?v=ZyBBv1JmnWQ)

* Buscar la imagen oficial de oracle en docker hub

```bash
$ docker search oracle/database
```

* Descargar la iamgen de Oracle

```bash
$ docker pull mysql
```

* Crear y ejecutar el contenedor

```bash
$ docker run --name some-mysql -e MYSQL_ROOT_PASSWORD=my-secret-pw -d mysql:tag
```
## Backend
### Autenticación y perfil.

1. Registro del usuario:
    - **Ruta:** /api/register
    - **Método:** POST
    - **Parámetros**
    ```json
    {  
    "nombre_completo": "string (requerido) - Nombre y apellidos completos",
    "nombre_usuario": "string (requerido) - Username único",
    "correo": "string (requerido) - Email único",
    "password": "string (requerido) - Contraseña",
    "id_pais": "integer (requerido) - ID del país",
    "numero": "string (requerido) - Número de teléfono",
    "id_extension": "integer (requerido) - ID de la extensión telefónica"
    }
    ```

2. Inicio de sesión:
    - **Ruta:** /api/login
    - **Método:** POST
    - **Parámetros**
    ```json
    {
    "correo": "string (requerido) - Email del usuario",
    "password": "string (requerido) - Contraseña del usuario"
    }
    ```

3. Obtener perfil de usuario:
    - **Ruta:** /api/user/profile
    - **Método:** GET
    - **Headers:** "Authorization" : `"Bearer <token>"`

4. Actualizar perfil de usuario:
    - **Ruta:** /api/user/profile
    - **Método:** PUT
    - **Headers:** "Authorization" : `"Bearer <token>"`
    - **Parámetros**
    ```json
    {
        "nombre": "string (requerido) - Nombre del usuario",
        "apellido": "string (requerido) - Apellido del usuario",
        "correo": "string (requerido) - Email",
        "nombre_usuario": "string (requerido) - Username",
        "id_pais": "integer (requerido) - ID del país",
        "numero": "string (requerido) - Número de teléfono",
        "id_extension": "integer (requerido) - ID de extensión",
        "password": "string (opcional) - Nueva contraseña",
        "verificado": "integer (opcional) - Estado de verificación"
    }    
    ```

5. Verificar email de usuario:
    - **Ruta:** /api/user/verify-email
    - **Método:** POST
    - **Headers:** "Authorization" : `"Bearer <token>"`
