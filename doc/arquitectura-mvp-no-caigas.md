# Arquitectura del MVP — No Caigas

## 1. Visión general

**No Caigas** es una app móvil cubana de prevención comunitaria contra estafas digitales. El MVP estará construido con **Ionic + Angular** en el frontend y **Supabase** como backend principal.

La arquitectura debe ser simple, barata, segura y preparada para moderación desde el inicio.

```txt
App móvil Ionic
   ↓
Supabase Auth / Sesión anónima
   ↓
Supabase Database
   ↓
Supabase Storage
   ↓
Supabase Edge Functions
   ↓
Panel Admin / Moderación
```

La idea principal de la arquitectura es:

- **Ionic + Angular** maneja la app móvil.
- **Supabase Auth** identifica usuarios de forma anónima.
- **PostgreSQL / Supabase Database** guarda números, reportes, votos y moderación.
- **Supabase Storage** guarda evidencias.
- **Supabase Edge Functions** procesan lógica sensible.
- **Panel Admin** permite aprobar o rechazar reportes antes de hacerlos públicos.

---

## 2. Principios arquitectónicos

La arquitectura del MVP debe seguir estos principios:

1. **Prevención antes que acusación**  
   La app no debe presentar información como una acusación legal, sino como reportes comunitarios preventivos.

2. **Moderación antes de publicación**  
   Ningún reporte enviado por usuarios debe mostrarse públicamente sin revisión.

3. **Privacidad por defecto**  
   La identidad del reportante y las evidencias no deben ser públicas.

4. **Baja fricción**  
   El usuario debe poder consultar y reportar sin crear una cuenta pública.

5. **Costos bajos**  
   El MVP debe evitar infraestructura innecesaria.

6. **Seguridad desde el inicio**  
   Row Level Security, funciones controladas y almacenamiento privado deben estar presentes desde el primer diseño.

---

## 3. Arquitectura por capas

## 3.1 Capa cliente

### App móvil Ionic

La app móvil será desarrollada con:

```txt
Ionic + Angular
```

Pantallas principales del MVP:

- Inicio / Buscar número.
- Resultado de búsqueda.
- Detalle del número.
- Crear reporte.
- Confirmación de reporte.
- Panel Admin, solo para moderadores o administradores.

En el MVP, el panel de administración puede estar dentro de la misma app protegida por roles.

Más adelante, si el producto crece, el panel admin puede separarse en una web independiente.

---

## 3.2 Capa de autenticación

Para el MVP no se recomienda obligar al usuario a crear una cuenta.

La app debe usar:

```txt
Supabase Anonymous Auth
```

Esto permite que cada usuario tenga un identificador interno sin pedir correo ni contraseña.

### Usos de la sesión anónima

- Evitar votos repetidos.
- Limitar reportes abusivos.
- Saber qué usuario creó un reporte.
- Mantener privacidad.
- No mostrar identidad pública.

### Flujo de autenticación

```txt
Usuario abre la app
   ↓
Si no tiene sesión, se crea sesión anónima
   ↓
Supabase devuelve user_id
   ↓
Ese user_id se usa internamente
```

---

## 3.3 Capa de datos

La capa de datos estará basada en:

```txt
Supabase PostgreSQL
```

Aquí se almacenan:

- números reportados;
- reportes;
- votos útiles;
- perfiles internos;
- logs de moderación;
- eventos de abuso.

Todas las tablas deben tener **Row Level Security** activado.

---

## 3.4 Capa de almacenamiento

Las evidencias se guardarán en:

```txt
Supabase Storage
```

Se debe usar un bucket privado:

```txt
report-evidence
```

Las imágenes de evidencia no deben ser públicas por defecto.

---

## 3.5 Capa de lógica sensible

La lógica sensible debe estar en:

```txt
Supabase Edge Functions
```

Estas funciones permiten controlar operaciones críticas como:

- crear reportes;
- votar reportes;
- moderar reportes;
- generar URLs firmadas para evidencias;
- aplicar reglas de abuso;
- recalcular niveles de alerta.

---

# 4. Módulos principales

## 4.1 Módulo de consulta

### Responsabilidad

Permitir que el usuario consulte si un número ha sido reportado.

### Funciones

- Normalizar número.
- Buscar número en la base de datos.
- Mostrar resultado sin reportes.
- Mostrar resumen si tiene reportes.
- Mostrar nivel de alerta.
- Mostrar tipos de denuncia asociados.
- Permitir abrir detalle.
- Permitir compartir alerta.

### Flujo

```txt
Usuario escribe número
   ↓
App normaliza número
   ↓
Consulta en Supabase / Edge Function
   ↓
Si no existe: mostrar “sin reportes”
   ↓
Si existe: mostrar resumen de riesgo
```

---

## 4.2 Módulo de reportes

### Responsabilidad

Permitir que un usuario reporte un número sospechoso.

### Funciones

- Capturar número.
- Capturar tipo de denuncia.
- Capturar descripción.
- Subir imagen de evidencia.
- Guardar reporte en estado pendiente.
- Evitar duplicados básicos.
- Aplicar límites de abuso.

### Flujo

```txt
Usuario reporta número
   ↓
App valida campos
   ↓
Crea sesión anónima si no existe
   ↓
Crea reporte pendiente
   ↓
Sube evidencia al Storage privado
   ↓
El reporte NO aparece públicamente
   ↓
Admin lo revisa
```

---

## 4.3 Módulo de moderación

### Responsabilidad

Permitir que administradores o moderadores revisen reportes antes de publicarlos.

### Funciones

- Ver reportes pendientes.
- Ver detalle del reporte.
- Ver evidencia mediante URL firmada.
- Editar descripción pública moderada.
- Aprobar reporte.
- Rechazar reporte.
- Ocultar reporte.
- Marcar reporte para revisión.
- Registrar acción en logs.

### Flujo

```txt
Admin abre reportes pendientes
   ↓
Lee descripción y revisa evidencia
   ↓
Puede editar descripción pública
   ↓
Aprueba o rechaza
   ↓
Si aprueba, el reporte afecta el riesgo del número
```

---

## 4.4 Módulo de votos útiles

### Responsabilidad

Permitir que los usuarios indiquen si un reporte les fue útil.

### Funciones

- Marcar reporte como útil.
- Evitar votos repetidos.
- Mostrar cantidad de votos útiles.
- Usar votos como señal interna de calidad.

### Flujo

```txt
Usuario ve reporte aprobado
   ↓
Presiona “Me fue útil”
   ↓
Sistema revisa si ya votó
   ↓
Si no votó, registra voto
```

---

## 4.5 Módulo de compartir alerta

### Responsabilidad

Permitir que el usuario comparta una alerta por WhatsApp u otras apps.

### Funciones

- Generar mensaje preventivo.
- Incluir número.
- Incluir cantidad de reportes.
- Incluir tipo principal de denuncia.
- Abrir share nativo o WhatsApp.

### Ejemplo de mensaje

```txt
Alerta de No Caigas:
El número +53 5XXXXXXX tiene reportes comunitarios por posible venta falsa.
Revisa antes de confiar.
```

---

# 5. Arquitectura de datos

## 5.1 Tabla `reported_numbers`

Guarda los números que han sido reportados.

### Campos recomendados

```txt
id uuid primary key
phone_raw text
phone_normalized text unique
country_code text default 'CU'
risk_level text
total_reports int default 0
approved_reports_count int default 0
last_report_at timestamp
created_at timestamp
updated_at timestamp
```

### Notas

- `phone_raw`: número como lo escribió el usuario.
- `phone_normalized`: número limpio para buscar.
- `risk_level`: puede ser `none`, `low`, `medium` o `high`.

---

## 5.2 Tabla `reports`

Guarda cada reporte individual.

### Campos recomendados

```txt
id uuid primary key
reported_number_id uuid references reported_numbers(id)
created_by uuid references profiles(id)
report_type text
description text
moderated_description text
evidence_path text
status text
useful_votes_count int default 0
created_at timestamp
reviewed_at timestamp
reviewed_by uuid references profiles(id)
rejection_reason text
```

### Estados posibles

```txt
pending
approved
rejected
hidden
needs_review
```

### Tipos de denuncia

```txt
fake_sale
fake_rental
suspicious_transfer
fake_profile
identity_impersonation
whatsapp_scam
money_request
other
```

---

## 5.3 Tabla `useful_votes`

Guarda los votos de utilidad.

### Campos recomendados

```txt
id uuid primary key
report_id uuid references reports(id)
user_id uuid references profiles(id)
created_at timestamp
```

### Regla importante

Un usuario solo puede votar una vez por reporte.

### Índice único recomendado

```sql
unique(report_id, user_id)
```

---

## 5.4 Tabla `profiles`

Aunque los usuarios sean anónimos, conviene tener una tabla interna de perfiles.

### Campos recomendados

```txt
id uuid primary key
role text default 'user'
is_blocked boolean default false
created_at timestamp
```

### Roles

```txt
user
moderator
admin
```

---

## 5.5 Tabla `moderation_logs`

Guarda acciones de moderación.

### Campos recomendados

```txt
id uuid primary key
report_id uuid references reports(id)
moderator_id uuid references profiles(id)
action text
previous_status text
new_status text
notes text
created_at timestamp
```

### Acciones posibles

```txt
approved
rejected
hidden
edited_description
marked_needs_review
```

---

## 5.6 Tabla `abuse_events`

Sirve para registrar comportamiento sospechoso.

### Campos recomendados

```txt
id uuid primary key
user_id uuid references profiles(id)
event_type text
target_id uuid
metadata jsonb
created_at timestamp
```

### Eventos posibles

```txt
too_many_reports
duplicate_report_attempt
too_many_votes
blocked_action
```

---

# 6. Diagrama simple de relaciones

```txt
profiles
   └── reports.created_by

reported_numbers
   └── reports.reported_number_id

reports
   ├── useful_votes.report_id
   └── moderation_logs.report_id

profiles
   ├── useful_votes.user_id
   ├── moderation_logs.moderator_id
   └── reports.reviewed_by
```

---

# 7. Políticas de seguridad

## 7.1 Principio general

El cliente móvil no debe poder hacer cualquier cosa directamente en la base de datos.

Regla central:

```txt
Lo público se lee.
Lo sensible se escribe controlado.
Lo privado solo lo ve moderación.
```

---

## 7.2 Lectura pública permitida

Los usuarios normales pueden leer:

- números con reportes aprobados;
- resumen de alerta;
- reportes aprobados;
- votos útiles públicos.

Los usuarios normales no deben leer:

- reportes pendientes;
- reportes rechazados;
- evidencias sin revisar;
- datos internos de usuarios;
- logs de moderación.

---

## 7.3 Escritura permitida para usuarios

Los usuarios normales pueden:

- crear reportes con estado `pending`;
- subir evidencia;
- votar reportes aprobados.

Los usuarios normales no pueden:

- aprobar reportes;
- cambiar estados;
- editar reportes después de enviados;
- ver evidencias privadas;
- cambiar contadores manualmente;
- asignarse rol admin.

---

## 7.4 Acceso de moderadores

Los moderadores pueden:

- ver reportes pendientes;
- ver evidencias;
- aprobar reportes;
- rechazar reportes;
- ocultar reportes;
- editar descripción moderada.

Solo administradores deberían poder:

- asignar roles;
- bloquear usuarios;
- ver logs completos;
- cambiar configuración global.

---

# 8. Uso de Supabase Storage

## 8.1 Bucket de evidencias

Las evidencias deben guardarse en un bucket privado.

```txt
Bucket: report-evidence
Acceso: privado
```

## 8.2 Estructura recomendada

```txt
report-evidence/
   reports/
      {report_id}/
         evidence.webp
```

## 8.3 Reglas

- La imagen no debe ser pública por defecto.
- El admin puede verla mediante URL firmada.
- El usuario común no debe acceder directamente a la evidencia.
- Si en el futuro se muestra evidencia pública, debe ser una versión moderada o censurada.

---

# 9. Edge Functions recomendadas

Aunque Supabase permite hacer muchas cosas directo desde el cliente, para este proyecto conviene usar Edge Functions en las operaciones sensibles.

---

## 9.1 `search-number`

Busca un número normalizado y devuelve un resumen seguro.

### Entrada

```json
{
  "phone": "+53 51234567"
}
```

### Salida

```json
{
  "exists": true,
  "phone": "+5351234567",
  "riskLevel": "high",
  "approvedReportsCount": 8,
  "mainReportType": "fake_sale",
  "lastReportAt": "2026-06-14T00:00:00Z"
}
```

---

## 9.2 `create-report`

Crea un reporte nuevo.

### Responsabilidades

- Normalizar número.
- Crear número si no existe.
- Validar campos.
- Asociar usuario.
- Guardar reporte como `pending`.
- Evitar duplicados.
- Aplicar rate limit básico.

---

## 9.3 `vote-useful`

Registra voto útil.

### Responsabilidades

- Verificar que el reporte existe.
- Verificar que el reporte está aprobado.
- Evitar votos duplicados.
- Incrementar contador.

---

## 9.4 `moderate-report`

Permite aprobar, rechazar u ocultar reportes.

### Responsabilidades

- Validar que el usuario es moderador.
- Actualizar estado.
- Guardar log.
- Actualizar contadores del número.
- Recalcular nivel de alerta.

---

## 9.5 `get-signed-evidence-url`

Devuelve una URL temporal para que el moderador vea evidencia.

### Responsabilidades

- Validar rol de moderador.
- Generar URL firmada.
- Evitar acceso público permanente.

---

# 10. Flujos técnicos principales

## 10.1 Flujo técnico de creación de reporte

```txt
1. Usuario abre formulario.
2. Usuario escribe número.
3. Usuario selecciona tipo de denuncia.
4. Usuario describe el caso.
5. Usuario sube evidencia.
6. App valida campos.
7. App crea sesión anónima si no existe.
8. App llama a create-report.
9. Edge Function normaliza número.
10. Edge Function crea o encuentra reported_number.
11. Edge Function guarda reporte en pending.
12. App sube evidencia o asocia evidencia subida.
13. Usuario ve confirmación.
14. Admin revisa después.
```

---

## 10.2 Variante A — Subir imagen antes de crear reporte

```txt
App sube imagen
   ↓
App llama create-report con evidence_path
```

### Ventaja

Es más simple desde el cliente.

### Desventaja

Pueden quedar imágenes huérfanas si falla el reporte.

---

## 10.3 Variante B — Crear reporte primero y luego subir imagen

```txt
App crea reporte pending
   ↓
App recibe report_id
   ↓
App sube imagen a /reports/{report_id}/evidence.webp
   ↓
App actualiza evidence_path
```

### Ventaja

La estructura es más limpia.

### Desventaja

Requiere manejar reporte creado sin imagen si falla la subida.

### Recomendación

Para el MVP se recomienda la **Variante B**.

---

## 10.4 Flujo técnico de consulta

```txt
1. Usuario escribe número.
2. App normaliza visualmente.
3. App llama search-number.
4. Backend normaliza definitivamente.
5. Busca en reported_numbers.
6. Cuenta solo reportes aprobados.
7. Calcula resumen.
8. Devuelve resultado seguro.
9. App muestra alerta o mensaje sin reportes.
```

---

## 10.5 Flujo técnico de moderación

```txt
1. Moderador entra al panel.
2. Sistema verifica rol.
3. Lista reportes pending.
4. Moderador abre reporte.
5. Sistema genera URL firmada para evidencia.
6. Moderador revisa descripción.
7. Puede editar versión pública.
8. Aprueba o rechaza.
9. Sistema actualiza status.
10. Sistema crea moderation_log.
11. Sistema recalcula contador y riesgo del número.
```

---

# 11. Cálculo de riesgo

Para el MVP no hace falta IA ni algoritmo complejo.

## 11.1 Función inicial

```txt
0 reportes aprobados = none
1 reporte aprobado = low
2-4 reportes aprobados = medium
5+ reportes aprobados = high
```

## 11.2 Regla adicional

Si hay evidencia aprobada reciente, puede subir un nivel.

### Ejemplos

```txt
1 reporte sin evidencia = low
1 reporte con evidencia revisada = medium
3 reportes = medium
5 reportes = high
```

---

# 12. Normalización de números

La normalización es importante para evitar duplicados.

El sistema debe convertir entradas como:

```txt
51234567
+53 51234567
0053 51234567
53 51234567
(53) 5123-4567
```

A una forma única:

```txt
+5351234567
```

## 12.1 Reglas iniciales para Cuba

```txt
Eliminar espacios, guiones y símbolos.
Si empieza con 00, convertir a +.
Si tiene 8 dígitos y empieza con 5, agregar +53.
Si tiene 10 dígitos y empieza con 53, agregar +.
Guardar siempre en formato E.164 cuando sea posible.
```

---

# 13. Estructura recomendada del proyecto Ionic

```txt
src/
  app/
    core/
      services/
        auth.service.ts
        supabase.service.ts
        phone-normalizer.service.ts
        share.service.ts
      guards/
        admin.guard.ts
        auth.guard.ts

    features/
      search/
        pages/
          search-home.page.ts
          search-result.page.ts
          number-detail.page.ts
        services/
          search.service.ts

      reports/
        pages/
          create-report.page.ts
          report-confirmation.page.ts
        services/
          report.service.ts
        components/
          report-type-select.component.ts
          evidence-upload.component.ts

      moderation/
        pages/
          moderation-list.page.ts
          moderation-detail.page.ts
        services/
          moderation.service.ts

      shared/
        components/
          risk-badge.component.ts
          report-card.component.ts
          empty-state.component.ts
          loading-state.component.ts
```

---

# 14. Estructura recomendada en Supabase

```txt
supabase/
  migrations/
    001_create_profiles.sql
    002_create_reported_numbers.sql
    003_create_reports.sql
    004_create_useful_votes.sql
    005_create_moderation_logs.sql
    006_create_abuse_events.sql
    007_rls_policies.sql

  functions/
    search-number/
    create-report/
    vote-useful/
    moderate-report/
    get-signed-evidence-url/
```

---

# 15. Decisión importante: directo a DB o Edge Functions

Para una app simple se podría consultar directo a Supabase desde Ionic.

Pero para **No Caigas**, se recomienda una mezcla.

## 15.1 Lecturas públicas simples

Pueden ir directo a vistas públicas o RPC seguras.

Ejemplos:

```txt
Buscar resumen de número.
Ver reportes aprobados.
```

## 15.2 Operaciones sensibles

Deben pasar por Edge Functions.

Ejemplos:

```txt
Crear reporte.
Votar.
Moderar.
Generar URL de evidencia.
```

Esto evita que el cliente tenga demasiada lógica sensible.

---

# 16. Vistas públicas recomendadas

Para evitar exponer tablas completas, se pueden crear vistas públicas.

---

## 16.1 Vista `public_number_summary`

Devuelve resumen público de cada número.

### Campos

```txt
phone_normalized
risk_level
approved_reports_count
main_report_type
last_report_at
```

---

## 16.2 Vista `public_approved_reports`

Devuelve solo reportes aprobados.

### Campos

```txt
report_id
phone_normalized
report_type
moderated_description
useful_votes_count
created_at
has_evidence
```

### No debe devolver

```txt
created_by
evidence_path
description original
reviewed_by
logs internos
```

---

# 17. Seguridad con RLS

Hay que activar RLS en todas las tablas.

---

## 17.1 Tabla `reports`

### Usuario normal puede

```txt
Insertar reporte propio con status pending.
Leer solo reportes approved mediante vista pública.
```

### Usuario normal no puede

```txt
Leer reportes pending.
Actualizar status.
Ver evidence_path.
```

### Moderador puede

```txt
Leer pending.
Actualizar status.
Editar moderated_description.
```

---

## 17.2 Tabla `reported_numbers`

### Usuario normal puede

```txt
Leer resumen público.
```

### Usuario normal no debe

```txt
Actualizar total_reports.
Actualizar risk_level.
```

Esos valores deben actualizarse desde una función segura.

---

## 17.3 Tabla `useful_votes`

### Usuario normal puede

```txt
Insertar voto propio.
```

Con restricción:

```txt
unique(report_id, user_id)
```

---

# 18. Arquitectura visual resumida

```txt
┌─────────────────────────┐
│      Ionic App           │
│  Consulta / Reporte      │
└───────────┬─────────────┘
            │
            ↓
┌─────────────────────────┐
│   Supabase Auth          │
│   Anonymous session      │
└───────────┬─────────────┘
            │
            ↓
┌─────────────────────────┐
│  Edge Functions          │
│  create-report           │
│  vote-useful             │
│  moderate-report         │
└───────────┬─────────────┘
            │
            ↓
┌─────────────────────────┐
│  PostgreSQL              │
│  numbers / reports       │
│  votes / moderation      │
└───────────┬─────────────┘
            │
            ↓
┌─────────────────────────┐
│  Supabase Storage        │
│  private evidence files  │
└─────────────────────────┘
```

---

# 19. Stack recomendado

## Frontend

```txt
Ionic + Angular
```

## Backend

```txt
Supabase
```

## Autenticación

```txt
Supabase Anonymous Auth
```

## Base de datos

```txt
PostgreSQL con RLS activado
```

## Storage

```txt
Supabase Storage con bucket privado
```

## Lógica sensible

```txt
Supabase Edge Functions
```

## Moderación

```txt
Panel interno protegido por roles
```

## Deploy

```txt
Supabase Cloud + Android App
```

---

# 20. Recomendación final

La arquitectura del MVP de **No Caigas** debe construirse sobre una regla central:

> Nada enviado por usuarios se publica directamente. Todo reporte pasa primero por moderación.

Y sobre una segunda regla igual de importante:

> La app no acusa personas; muestra reportes comunitarios preventivos.

Con esta arquitectura, el MVP queda técnicamente viable, barato, moderable y más seguro desde el punto de vista legal y operativo.
