# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).
# Movilidad Cúcuta 🚦

Aplicación móvil para la gestión y visualización de cierres viales en Cúcuta, desarrollada con React Native + Expo y Firebase.

---

## 🏗️ Arquitectura Hexagonal

El proyecto implementa arquitectura hexagonal (Ports & Adapters) con las siguientes capas:

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

---
## estructura de carpetas
src/
├── domain/                  # Núcleo de negocio — sin dependencias externas
│   ├── models/              # Entidades: Cierre, Usuario
│   ├── exceptions/          # Excepciones de dominio
│   └── usecases/            # Casos de uso: CierreUseCase, AuthUseCase
├── infrastructure/          # Adaptadores de salida
│   ├── config/              # Configuración de Firebase
│   ├── adapters/firebase/   # FirebaseCierreRepository, FirebaseAuthRepository
│   ├── adapters/storage/    # ImgBBStorageRepository
│   └── security/            # TokenService, SecurityGuard (JWT)
├── application/
│   └── dto/                 # Data Transfer Objects
└── di/
└── container.js         # Inyección de dependencias

## 🔐 Seguridad JWT

Equivalente a Spring Security implementado en tres niveles:

| Spring Security | Implementación |
|---|---|
| `JWT Token` | Firebase ID Token |
| `@PreAuthorize("isAuthenticated()")` | `SecurityGuard.requireAuth()` |
| `@PreAuthorize("hasRole('ADMIN')")` | `SecurityGuard.requireAdmin()` |
| `@PreAuthorize("#id == principal.id")` | `SecurityGuard.requireOwner(uid)` |

---

## ✅ Pruebas Unitarias

**50 pruebas** implementadas con Jest cubriendo:

- Modelos de dominio (`Cierre`, `Usuario`)
- Excepciones de dominio
- Casos de uso con mocks
- DTOs
- SecurityGuard con mock de TokenService

### Ejecutar pruebas

```bash
cd client
npx jest --watchAll=false
```

---

## 🚀 Ejecutar la aplicación

```bash
cd client
npx expo start
```

---

## 🛠️ Tecnologías

- React Native + Expo
- Firebase (Auth + Firestore)
- ImgBB (almacenamiento de imágenes)
- Jest (pruebas unitarias)
- Arquitectura Hexagonal (Ports & Adapters)

---

## 📬 Pruebas en Postman

Importar la colección y configurar las variables de entorno:

| Variable | Valor |
|---|---|
| `api_key` | Tu Firebase API Key |
| `project_id` | `movilidad-cucuta` |
| `id_token` | Se genera automáticamente al hacer login |

### Endpoints disponibles

| # | Nombre | Método | Descripción |
|---|---|---|---|
| 1 | Login - Obtener JWT | POST | Autentica y obtiene el token |
| 2 | GET Cierres Aprobados | GET | Lista cierres con token válido |
| 3 | POST Crear Reporte | POST | Crea reporte como usuario autenticado |
| 4 | GET Sin Token | GET | Verifica que sin JWT retorna 401 |
| 5 | PATCH Aprobar Reporte | PATCH | Aprueba reporte como admin |

---

## 👥 Autor may

Desarrollado como proyecto de Ingeniería de Software III
## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
