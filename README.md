# LogiTrack Express — Estación Industrial de Clasificación de Paquetes

Aplicación híbrida móvil/tablet desarrollada con **Ionic Framework + Angular Standalone Components + Angular Signals**, diseñada bajo patrón **Component-Driven Architecture / MVVM** y cumplimiento normativo **WCAG 2.1 AA** para entornos logísticos de baja luminosidad.

## Despliegues

- **Producción (Vercel):** `https://logitrack-express-one.vercel.app`
- **Local Contenedorizado (Docker + AWS LocalStack):** `http://localhost:8080`
- **Emulador AWS LocalStack (S3 + DynamoDB):** `http://localhost:4566`

## Flujo de Ramas Git

- `main`: Rama de producción desplegada en Vercel.
- `develop`: Rama de integración continua.
- `feature/domain-signals`: Modelo `WarehousePackage`, `PackageService` reactivo con `signal()` / `computed()` y adaptador `AwsAuditService`.
- `feature/custom-component-wcag`: Componente reutilizable `PackageCardComponent`, vista declarativa `HomePage` y remediación WCAG 2.1 AA (Lighthouse 100/100).
- `feature/docker-localstack-cicd`: `Dockerfile` multi-etapa, Nginx reverse proxy, LocalStack S3/DynamoDB y pipeline GitHub Actions.

## Comandos Principales

```bash
npm install
npm start                # Servidor de desarrollo local (http://localhost:8100)
npm run typecheck        # Verificación estricta TypeScript (strict: true)
npm test                 # Tests unitarios con Vitest
npm run build            # Build de producción PWA en www/
docker compose up -d --build   # Stack local Nginx + AWS LocalStack (S3 + DynamoDB)
```
