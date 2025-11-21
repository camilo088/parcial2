# Preparcial – API NestJS para planificación de viajes

API construida con NestJS que permite:

- Consultar información de países desde **RestCountries** y almacenarlos en caché en PostgreSQL.
- Crear y listar **planes de viaje** asociados a un país.

La aplicación se organiza en dos módulos principales:

- `CountriesModule`: gestión de países y lógica de caché.
- `TravelPlansModule`: gestión de planes de viaje.

---

## 1. Cómo ejecutar el proyecto

### 1.1. Requisitos

- Node.js 20+ y npm
- Docker Desktop (para levantar PostgreSQL)
- Git (si clonas el repositorio)

### 1.2. Clonar e instalar dependencias

```bash
git clone <https://github.com/camilo088/parcial2.git>
cd template-p2-master  
npm install
```

### 1.3. Configurar la base de datos
En el proyecto usa PostgreSQL en un contenedor Docker definido docker-compose.yml

1. Copoar el archivo de variables de entorno
  cp .env.template .env

2. Levantar la base de datos con Docker
  docker compose up -d

  Esto creará un contenedor dev-estudio con PostgreSQL 14.3 escuchando en el puerto 5434.

### 1.4. Ejecutar la API
Con la base de datos arriba:
  npm run start:dev

La API quedará disponible en:
  http://localhost:3000/api

## 2. Descripción mínima de la API
La API expone dos módulos principales:

### 2.1. CountriesModule
Responsable de gestionar países:
  * Mantiene una tabla countries en PostgreSQL.
  * Cada país se identifica por su código alfa-3 (por ejemplo, COL, USA).
  * Implementa una lógica de caché:
      - Si el país está en la base de datos, se retorna desde allí.
      - Si no existe, se consulta la API externa RestCountries, se     transforma la respuesta y se guarda en la base de datos antes de responder.

### 2.2. TravelPlansModule
Responsable de gestionar planes de viaje:
* Cada plan de viaje se asocia a un país (ManyToOne con Country).
* Valida las fechas de inicio y fin del viaje y permite registrar notas del viaje.
* Reutiliza el módulo de países:
  - Antes de guardar un plan, se asegura de que el país existe (si no existe, se trae y se cachea usando la misma lógica que CountriesModule).

## 3. Modelo de datos
### 3.1. Country
Entidad definida en src/countries/country.entity.ts.

Campos principales:
| Campo        | Tipo   | Descripción                            |
| ------------ | ------ | -------------------------------------- |
| `code`       | string | Código alfa-3 (PK), por ejemplo `COL`. |
| `name`       | string | Nombre común del país.                 |
| `region`     | string | Región (ej. `Americas`).               |
| `subregion`  | string | Subregión (ej. `South America`).       |
| `capital`    | string | Capital principal.                     |
| `population` | number | Población aproximada.                  |
| `flagUrl`    | string | URL de la bandera (SVG/PNG).           |
| `createdAt`  | Date   | Fecha de creación del registro.        |
| `updatedAt`  | Date   | Fecha de última actualización.         |

### 3.2. TravelPlan
Campos principales: 
| Campo       | Tipo          | Descripción                      |
| ----------- | ------------- | -------------------------------- |
| `id`        | string (UUID) | Identificador del plan de viaje. |
| `title`     | string        | Título o nombre del viaje.       |
| `startDate` | Date          | Fecha de inicio del viaje.       |
| `endDate`   | Date          | Fecha de fin del viaje.          |
| `notes`     | string | null | Notas o comentarios opcionales.  |
| `country`   | Country       | País asociado al viaje.          |
| `createdAt` | Date          | Fecha de creación del registro.  |
| `updatedAt` | Date          | Fecha de última actualización.   |

## 4. Documentación de endpoints y ejemplos de uso
  Todas las rutas están bajo el prefijo /api configurado en main.ts.
### 4.1. Countries
  GET /api/countries
  Lista todos los países que ya están cacheados en la base de datos.

  Respuesta 200 (ejemplo)
  [
  {
    "code": "COL",
    "name": "Colombia",
    "region": "Americas",
    "subregion": "South America",
    "capital": "Bogotá",
    "population": 50882884,
    "flagUrl": "https://flagcdn.com/co.svg",
    "createdAt": "2025-11-20T18:30:00.000Z",
    "updatedAt": "2025-11-20T18:30:00.000Z"
  }
]

  GET /api/countries/:code
  Busca un país por su código alfa-3.
  Si no está en la base de datos, se consulta en RestCountries, se guarda y se retorna.

  Ejemplo de petición:
    GET /api/countries/COL

  Respuesta 200 (ejemplo)
    {
    "source": "api",
    "country": {
      "code": "COL",
      "name": "Colombia",
      "region": "Americas",
      "subregion": "South America",
      "capital": "Bogotá",
      "population": 50882884,
      "flagUrl": "https://flagcdn.com/co.svg",
      "createdAt": "2025-11-20T18:30:00.000Z",
      "updatedAt": "2025-11-20T18:30:00.000Z"
    }
  }
  En llamadas posteriores al mismo país, el campo source será "cache"

### 4.2. TravelPlans
POST /api/travel-plans
Crea un nuevo plan de viaje asociado a un país.

Body (JSON)
{
  "countryCode": "COL",
  "title": "Viaje a Colombia",
  "startDate": "2025-12-01",
  "endDate": "2025-12-15",
  "notes": "Visitar Bogotá y Medellín"
}
* countryCode debe ser el código alfa-3 del país.
* startDate y endDate deben ser fechas válidas en formato ISO (YYYY-MM-DD).
* Si endDate es anterior a startDate, el servicio lanza 400 Bad Request.

Respuesta 201 (ejemplo)
{
  "id": "09c39f58-8a6b-4c65-92f2-4b39d0c03f84",
  "title": "Viaje a Colombia",
  "startDate": "2025-12-01",
  "endDate": "2025-12-15",
  "notes": "Visitar Bogotá y Medellín",
  "country": {
    "code": "COL",
    "name": "Colombia",
    "region": "Americas",
    "subregion": "South America",
    "capital": "Bogotá",
    "population": 50882884,
    "flagUrl": "https://flagcdn.com/co.svg"
  },
  "createdAt": "2025-11-20T18:40:00.000Z",
  "updatedAt": "2025-11-20T18:40:00.000Z"
}

GET /api/travel-plans
Devuelve la lista de todos los planes de viaje ordenados por fecha de inicio.

GET /api/travel-plans/:id
Devuelve el detalle de un plan de viaje específico por id.

## 5. Provider externo: RestCountries
La consulta a la API externa se encapsula en RestCountriesProvider, ubicado en:
* src/countries/country-info.provider.ts

Este provider:
1. Usa HttpService de @nestjs/axios para llamar a la API:
  https://restcountries.com/v3.1/alpha/{code}?fields=cca3,name,region,subregion,capital,population,flags
2. Transforma la respuesta de RestCountries al tipo interno CountryInfo con los campos:
  code, name, region, subregion, capital, population, flagUrl.
3. Es expuesto mediante un token de inyección COUNTRY_INFO_PROVIDER y es usado por CountriesService.

Lógica de caché en CountriesService
1. Buscar el país en la base de datos por su código.
2. Si existe → devolver { country, source: 'cache' }.
3. Si no existe:
  * Llamar al provider (RestCountriesProvider).
  * Crear un Country con la información devuelta.
  * Guardarlo en la base de datos.
  * Devolver { country, source: 'api' }.

## 6. Pruebas unitarias
Para este preparcial se implementan pruebas unitarias básicas para:
* Verificar la lógica de caché en CountriesService.
* Verificar la creación de un plan de viaje válido en TravelPlansService y la validación de fechas.

### 6.1. Ejecutar las pruebas
npm test

### 6.2. CountriesService – pruebas de caché
Archivo: src/countries/countries.service.spec.ts
* Caso 1: cuando el país existe en la base de datos, se retorna con source: 'cache' y no se llama al provider externo.

* Caso 2: cuando el país no existe en la base de datos, se consulta a RestCountries, se crea el país en la base de datos y se retorna con source: 'api'.

### 6.3. TravelPlansService – pruebas de creación de plan
Archivo: src/travel-plans/travel-plans.service.spec.ts

* Caso 1: crear un plan de viaje válido → se llama a CountriesService.findByCodeOrFetch, se crea el plan y se guarda.

* Caso 2: si endDate es anterior a startDate, el servicio debe lanzar BadRequestException.

## 7. Extensión del parcial: borrado protegido, guard y middleware

En el parcial se amplió la API del preparcial reutilizando los módulos existentes (CountriesModule y TravelPlansModule).  
Se añadió un endpoint para borrar países de la caché (DELETE /api/countries/:code), protegido por un **guard** que valida un token enviado en el header x-delete-token.  
Además, se implementó un **middleware de logging** que registra en consola las peticiones realizadas a las rutas de países y planes de viaje, incluyendo método, ruta, código de estado y tiempo de respuesta.

### 7.1. Endpoint protegido y guard
El endpoint de borrado se expone en:

- `DELETE /api/countries/:code`

Comportamiento:

- Solo permite la operación si la petición incluye el header:

  ```http
  x-delete-token: parcial-delete-token
  ```

* Si el token no está presente o es incorrecto → respuesta 401 Unauthorized.

* Si el país no existe en la base de datos → respuesta 404 Not Found.

* Si el país tiene planes de viaje asociados → respuesta 400 Bad Request con un mensaje indicando que no se puede borrar.

* Si no hay planes asociados → se elimina el país de la tabla countries y se retorna un mensaje de confirmación.

Para validar el guard:

1. Intentar borrar un país sin el header o con un valor incorrecto → la API debe responder con 401.

2. Volver a intentar con el header correcto (x-delete-token: parcial-delete-token) → ahora la lógica de borrado se ejecuta (404, 400 o éxito según el estado del país).

### 7.2 Middleware de logging
Se creó el middleware LoggingMiddleware y se aplicó desde AppModule a las rutas:

/countries

/travel-plans

Cada petición a estas rutas registra en consola una línea como:
[LOG] GET /api/countries/COL -> 200 (45ms)
donde se puede ver:

* Método HTTP (GET, POST, DELETE, etc.).

* Ruta solicitada.

* Código de estado devuelto.

* Tiempo total de procesamiento.

Para validar el middleware:
1. Con la aplicación ejecutándose, hacer algunas peticiones a:
* GET /api/countries/COL

* POST /api/travel-plans

* DELETE /api/countries/COL (con token correcto)

Revisar la consola del servidor NestJS y verificar que se imprimen los logs correspondientes con método, ruta, código y tiempo.
