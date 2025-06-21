# 📖 Manual de Usuario - TechTrabajo

El manual de usuario será de utilidad para el usuario de como puede usar y gestionar el programa correctamente
asi mismo este manual tecnico es del grupo#1 de Analisis y diseño de sistemas 1 conformado por

- Jose Daniel Guzmán Hernández - 202111612  
- Luis Antonio Castro Padilla  - 202109750
- Juan Pablo Samayoa Ruiz      - 202109705


---

## 📋 Índice

- [1. Introducción](#1-introducción)
- [2. Requisitos](#2-requisitos)
- [3. Instalación y acceso](#3-instalación-y-acceso)
- [4. Roles y permisos](#4-roles-y-permisos)
- [5. Uso del sistema](#5-uso-del-sistema)
  - [5.1 Usuario](#51-inicio-de-sesión)
  - [5.2 Empresa](#52-Dashboard)
  - [5.3 Administrador](#53-dashboard_admin)
- [6. Preguntas frecuentes (FAQ)](#6-preguntas-frecuentes-faq)
- [7. Soporte y contacto](#7-soporte-y-contacto)

---

## 1. Introducción

El sistema de TechTrabajo busca gestionar empresas para que puedan generar puestos de trabajos y se pueda gestionar los aplicantes en la misma aplicación para que la empresa pueda marcarlo como finalista o no.

---

## 2. Requisitos

- Navegador web actualizado (Chrome, Firefox, Edge)
- Conexión a Internet
- Usuario registrado en el sistema

---

## 3. Instalación y acceso

 Para la instalación del programa solo es necesario meterse a la ruta donde esta el programa y ejecutar una terminal con los siguientes comandos

- npm install
- npm run dev

De esta manera se ejecutara el programa de manera local para posteriormente poderse subiri a un servidor para que los usuarios puedan hacer uso del servicio

de manera local se debe de abrir un puerto como esta imagen 

![alt text](.//img/loc.png)


## 4. Roles y Permisos

El presente programa tiene dos tipos de Roles el de usuario y administrador, en este caso solo se tiene un usuario de administrador quemado con credenciales admin@gmail.com y contraseña 123456 

El rol de usuario se puede probar ingresando un nuevo usuario desde el panel de administrador 

## 5. Uso del sistema

En esta parte se explicara detalladamente como es el flujo del sistema y las diferentes partes que se tiene tanto como las vistas del usuario y la vista de administrador 


- ## 5.1 Pagina de inicio 
>Cuando se ejecuta el programa lo primero que se ve es el Pagina de inicio 

>![Pagina de inicio](.//img/inicio.jpg)



>Aqui se tienen una pagina donde el centro esta una imagen de bienvenida y en la parte superior una navbar donde se tiene el inicio, Usuario, Empresa y Admin

- ## 5.1.1 Login Usuario
>Aqui el usuario puede logearse y al mismo tiempo si no tiene cuenta el mismo se puede crear una 
>![alt text](.//img/LogU.png)


- ## 5.1.2 Registro Usuario  
>Este apartado se podra registrar un usuario si no se tiene el mismo usuario, correo, numero de telefono el usuario podra registrarse correctamente

>![alt text](.//img/regU.png)

- ## 5.1.3 Panel Usuario
>El usuario una vez logeado el mismo puede ver el incio de su dashboard donde el mismo puede ver los puestos disponibles a los cuales puede aplicar

>![alt text](.//img/IniU.png)


- ## 5.2.1 Login de Empresa

>Cuando se da click al boton de login de empresa se puede acceder al siguiente menú en el cual la empresa tiene que meter el correo y contraseña si ambos son correctos se manda al menu principal de empresa

>![alt text](.//img/Lemp.png)

- ## 5.2.2 Registro de Empresa

>Una empresa si desea usar la aplicación se puede registrar se tiene que tomar encuenta que necesita ser aprobada antes de poder usar la aplicación ya que tiene que tener un visto bueno por parte del administrador

>![alt text](.//img/Remp.png)

- ## 5.2.3 Panel de Empresa

>Cuando la empresa es aprobada por un administrador puede acceder a un panel en el cual puede ver las aplicaciones recibidas, de estas mismas puede visualizar los CV de los postulantes y asi mismo puede rechazarlos o ponerlos para finalistas, tambien se tiene un apartado para generar un nuevo puesto

>![alt text](.//img/Pemp.png)

- ## 5.3.1 Login de Administrador 

>En este apartado el administrador puede logearse usando el siguiente correo a@gmail.com y contraseña 123

>![alt text](.//img/Lad.png)


- ## 5.3.2 Autenticación de Administrador

>Cuando el correo y contraseña son correctos, recalco que se pueden cambiar en cualquier momento, una vez aclarado esto se tiene que cargar un archivo donde se tiene la contraseña hasheada y si coincide se pasa al panel de administrador

>![alt text](.//img/Auth.jpg)

- ## 5.3.3 Panel de Administrador

>Cuando se pasan por los dos tipos de verificación se accede al panel de administrador donde se ven las empresa pendientes, empresas aprobadas donde las puede dar de baja si pasa algo extraño, Usuarios para ver los usuarios activos asi mismo se pueden dar de baja si se sube algo no debido se puede cancelar el servicio y sera baneado completamente de la plataforma, y el panel de reportes donde se ven las metricas generadas por el adminstrador.

>![alt text](.//img/Pad.png)


