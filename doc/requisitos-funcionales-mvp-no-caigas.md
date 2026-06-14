# Requisitos funcionales del MVP — No Caigas

## 1. Contexto del producto

**No Caigas** es una app cubana de prevención comunitaria contra estafas digitales. Su objetivo principal es permitir que una persona consulte un número sospechoso antes de responder, transferir dinero, comprar, alquilar o compartir información personal.

La app no debe presentarse como una plataforma de denuncias policiales ni como una herramienta para acusar legalmente a personas. Su función principal es preventiva y comunitaria:

> **No caigas. Revisa primero.**

El MVP debe enfocarse en tres acciones esenciales:

1. Consultar un número.
2. Reportar un número sospechoso.
3. Compartir una alerta preventiva.

---

## 2. Objetivo del MVP

El MVP debe validar si las personas necesitan y usan una herramienta rápida para consultar números sospechosos asociados a posibles estafas en Cuba.

El flujo principal del producto es:

> Me escribió un número raro → copio el número → lo busco en No Caigas → veo si tiene reportes → decido si confiar o no → si tengo información, lo reporto para proteger a otros.

---

## 3. Alcance funcional del MVP

El MVP incluye:

- consulta de números sospechosos;
- creación de reportes comunitarios;
- visualización de cantidad de reportes;
- visualización de tipos de posible estafa;
- descripción moderada de casos;
- evidencia visual enviada por usuarios;
- votos de utilidad;
- alerta compartible por WhatsApp;
- panel básico de moderación.

El MVP no incluye:

- perfiles públicos;
- chat entre usuarios;
- ranking de usuarios;
- foro;
- noticias;
- denuncias policiales;
- verificación avanzada de identidad;
- mapa de estafas;
- monetización;
- múltiples imágenes por reporte;
- sistema de reputación complejo.

---

# 4. Requisitos funcionales

## 4.1 Consulta de número sospechoso

### RF-01 — Buscar número telefónico

El sistema debe permitir que el usuario consulte un número telefónico para saber si ha sido reportado previamente.

#### Criterios funcionales

- El usuario debe poder escribir o pegar un número.
- El sistema debe limpiar espacios, guiones, paréntesis y caracteres innecesarios.
- El sistema debe reconocer números cubanos con o sin prefijo internacional.
- El sistema debe buscar coincidencias en la base de datos.
- El sistema debe mostrar un resultado aunque el número no tenga reportes.

#### Resultado esperado

Si el número no tiene reportes, el sistema debe mostrar un mensaje preventivo:

> Este número no tiene reportes todavía. Igual actúa con cuidado.

Si el número tiene reportes, el sistema debe mostrar un resumen de alerta.

---

### RF-02 — Mostrar resumen del número consultado

Cuando un número tenga reportes aprobados, el sistema debe mostrar una vista resumida.

#### Información a mostrar

- Número consultado.
- Cantidad total de reportes aprobados.
- Nivel de alerta.
- Tipos de estafa asociados.
- Tipo de denuncia más frecuente.
- Fecha del último reporte aprobado.
- Botón para ver detalles.
- Botón para reportar también.
- Botón para compartir alerta.

#### Ejemplo de visualización

```text
Número: +53 5XXXXXXX
Alerta: Alta
Reportes: 8
Principal motivo: Venta falsa
Último reporte: hace 3 días
```

---

## 4.2 Reporte de número sospechoso

### RF-03 — Crear reporte

El sistema debe permitir que un usuario cree un reporte sobre un número sospechoso.

#### Campos del formulario

1. Número a reportar.
2. Tipo de denuncia.
3. Descripción de lo ocurrido.
4. Imagen de evidencia.

---

### RF-04 — Seleccionar tipo de denuncia

El sistema debe permitir que el usuario seleccione el motivo del reporte desde una lista cerrada.

#### Tipos iniciales de denuncia

- Venta falsa.
- Alquiler falso.
- Transferencia sospechosa.
- Perfil falso.
- Suplantación de identidad.
- Estafa por WhatsApp.
- Pedido de dinero sospechoso.
- Otro.

#### Criterios funcionales

- El campo debe ser obligatorio.
- Solo se puede seleccionar un tipo principal en el MVP.
- Si el usuario selecciona “Otro”, debe poder explicar el caso en la descripción.

---

### RF-05 — Escribir descripción del caso

El sistema debe permitir que el usuario describa lo ocurrido.

#### Criterios funcionales

- La descripción debe ser obligatoria.
- Debe tener un mínimo de 20 caracteres.
- Debe tener un máximo de 1000 caracteres.
- El sistema debe mostrar una advertencia para evitar publicar datos personales innecesarios.
- La descripción no debe publicarse automáticamente sin moderación.

#### Texto de ayuda sugerido

> Describe qué pasó. No publiques direcciones, nombres completos, carnets de identidad ni datos privados de otras personas.

---

### RF-06 — Subir imagen de evidencia

El sistema debe permitir que el usuario suba una imagen como evidencia del reporte.

#### Tipos de evidencia permitidos

- Captura de chat.
- Captura de transferencia.
- Captura de publicación falsa.
- Foto relacionada con el caso.
- Otra imagen útil para revisar el reporte.

#### Criterios funcionales

- Permitir archivos JPG, PNG o WEBP.
- Permitir máximo 1 imagen por reporte en el MVP.
- Definir un límite de tamaño por imagen.
- La imagen debe almacenarse de forma privada o no pública hasta ser revisada.
- La imagen no debe mostrarse públicamente sin moderación.

---

### RF-07 — Confirmar antes de enviar reporte

Antes de enviar el reporte, el sistema debe mostrar una pantalla o modal de confirmación.

#### Información a mostrar

- Número reportado.
- Tipo de denuncia.
- Descripción.
- Imagen adjunta.
- Aviso comunitario/legal.

#### Mensaje sugerido

> Este reporte será revisado antes de mostrarse públicamente. No Caigas es una plataforma comunitaria de prevención, no una autoridad policial.

---

### RF-08 — Enviar reporte para revisión

Cuando el usuario confirme el envío, el sistema debe guardar el reporte con estado inicial `pendiente`.

#### Estados posibles del reporte

- `pendiente`
- `aprobado`
- `rechazado`
- `oculto`
- `marcado_para_revision`

#### Criterios funcionales

- Los reportes nuevos no deben mostrarse públicamente hasta ser aprobados.
- El usuario debe recibir una confirmación visual después de enviar.
- El sistema debe evitar reportes vacíos o incompletos.

#### Mensaje de éxito sugerido

> Reporte enviado. Será revisado antes de mostrarse públicamente.

---

## 4.3 Visualización de detalles del número

### RF-09 — Ver detalle de un número reportado

El sistema debe permitir abrir una pantalla de detalle para un número consultado.

#### Información a mostrar

- Número.
- Nivel de alerta.
- Total de reportes aprobados.
- Tipos de denuncia acumulados.
- Listado de reportes aprobados.
- Fecha relativa de cada reporte.
- Botón “Me fue útil”.
- Botón “Reportar también”.
- Botón “Compartir alerta”.

---

### RF-10 — Mostrar reportes aprobados

El sistema debe mostrar únicamente reportes aprobados por moderación.

#### Información visible por reporte

- Tipo de denuncia.
- Descripción moderada.
- Fecha del reporte.
- Indicador de evidencia revisada, si aplica.
- Cantidad de votos útiles.

#### Recomendación para el MVP

En el MVP no se recomienda mostrar directamente la imagen de evidencia al público. En su lugar, puede mostrarse un indicador:

> Este reporte incluye evidencia revisada.

---

## 4.4 Nivel de alerta

### RF-11 — Calcular nivel de alerta

El sistema debe calcular un nivel de alerta para cada número según sus reportes aprobados.

#### Niveles iniciales

| Condición | Nivel |
|---|---|
| 0 reportes | Sin alerta |
| 1 reporte | Alerta baja |
| 2 a 4 reportes | Alerta media |
| 5 o más reportes | Alerta alta |

#### Reglas adicionales

- Si el número tiene reportes recientes con evidencia aprobada, el nivel puede subir.
- El cálculo debe basarse solo en reportes aprobados.
- Los reportes rechazados u ocultos no deben afectar el nivel público.

---

### RF-12 — Mostrar advertencia responsable

El sistema debe evitar afirmaciones legales directas contra una persona.

#### Frases no recomendadas

- “Este número es de un estafador.”
- “Esta persona cometió una estafa.”
- “Este número es culpable.”

#### Frases recomendadas

- “Este número ha sido reportado por la comunidad como sospechoso.”
- “Existen reportes asociados a este número.”
- “Actúa con precaución antes de transferir dinero o compartir información.”

---

## 4.5 Votos de utilidad

### RF-13 — Marcar reporte como útil

El sistema debe permitir que un usuario marque un reporte como útil.

#### Criterios funcionales

- Cada usuario/dispositivo solo puede votar una vez por reporte.
- El sistema debe mostrar la cantidad de votos útiles.
- No se incluyen votos negativos en el MVP.
- El voto debe servir como señal interna de calidad del reporte.

#### Texto del botón

> Me fue útil

---

## 4.6 Compartir alerta por WhatsApp

### RF-14 — Compartir alerta

El sistema debe permitir compartir una alerta por WhatsApp.

#### Información incluida en la alerta

- Número consultado.
- Cantidad de reportes.
- Tipo principal de denuncia.
- Mensaje preventivo.
- Enlace a la consulta, si existe.

#### Mensaje sugerido

```text
Alerta de No Caigas: el número +53 5XXXXXXX tiene reportes comunitarios por posible venta falsa. Revisa antes de confiar.
```

---

## 4.7 Moderación

### RF-15 — Panel básico de moderación

El sistema debe incluir una vista privada para administradores donde puedan revisar reportes pendientes.

#### Acciones disponibles

- Ver reportes pendientes.
- Ver número reportado.
- Ver tipo de denuncia.
- Leer descripción.
- Ver evidencia.
- Aprobar reporte.
- Rechazar reporte.
- Ocultar reporte.
- Marcar reporte para revisión.

---

### RF-16 — Rechazar reportes inválidos

El sistema debe permitir rechazar reportes que no cumplan las reglas mínimas.

#### Motivos de rechazo

- Falta de información.
- Contenido ofensivo.
- Datos personales expuestos.
- Evidencia no relacionada.
- Reporte duplicado sospechoso.
- Acusación grave sin contexto.
- Imagen ilegible o no útil.

---

### RF-17 — Ocultar o editar datos sensibles

El sistema debe permitir que un administrador oculte información sensible antes de aprobar un reporte.

#### Datos que deben evitarse públicamente

- Dirección exacta.
- Carnet de identidad.
- Nombres completos no necesarios.
- Datos bancarios completos.
- Información de menores.
- Amenazas o insultos.
- Información privada de terceros.

#### Ejemplo

Texto original:

```text
Se llama X, vive en X dirección y su carnet es X.
```

Texto moderado:

```text
La persona solicitó una transferencia por una supuesta venta y luego dejó de responder.
```

---

## 4.8 Identificación mínima del usuario

### RF-18 — Identificar usuario por dispositivo o sesión anónima

El sistema debe identificar mínimamente al usuario sin requerir perfil público.

#### Opciones técnicas

- Device ID.
- Sesión anónima de Supabase.
- Token local.
- Identificador interno no público.

#### Uso de esta identificación

- Evitar votos repetidos.
- Limitar reportes abusivos.
- Detectar comportamiento sospechoso.
- Asociar reportes a un origen sin mostrar identidad pública.

---

### RF-19 — Consultar y reportar sin perfil público

El sistema debe permitir consultar y reportar sin que el usuario cree un perfil público.

#### Criterios funcionales

- No debe ser obligatorio crear cuenta para consultar.
- No debe ser obligatorio crear perfil público para reportar.
- El sistema puede usar identificación anónima interna.
- El usuario no debe aparecer públicamente como autor del reporte.

---

## 4.9 Prevención de abuso

### RF-20 — Limitar reportes repetidos

El sistema debe limitar la cantidad de reportes que puede crear un mismo usuario o dispositivo en un período determinado.

#### Reglas iniciales sugeridas

- Máximo de reportes por hora.
- Máximo de reportes por día.
- Bloqueo temporal ante actividad sospechosa.
- Registro de intentos abusivos.

---

### RF-21 — Detectar reportes duplicados

El sistema debe detectar si un usuario intenta reportar el mismo número varias veces.

#### Comportamiento esperado

Si el usuario ya reportó ese número, el sistema debe mostrar un mensaje:

> Ya reportaste este número. Tu reporte será revisado por moderación.

En el MVP no es necesario permitir edición o ampliación del reporte.

---

# 5. Pantallas del MVP

## 5.1 Pantalla de inicio / búsqueda

### Funciones

- Mostrar campo para consultar número.
- Mostrar botón “Buscar”.
- Mostrar botón “Reportar número”.
- Mostrar frase principal de la app.

### Frase sugerida

> No caigas. Revisa primero.

---

## 5.2 Pantalla de resultado sin reportes

### Funciones

- Mostrar que el número no tiene reportes.
- Mostrar advertencia preventiva.
- Permitir reportar si el usuario tiene sospechas.

### Mensaje sugerido

> Este número no tiene reportes todavía. Eso no garantiza que sea confiable. Actúa con cuidado antes de transferir dinero o compartir información.

---

## 5.3 Pantalla de resultado con reportes

### Funciones

- Mostrar nivel de alerta.
- Mostrar cantidad de reportes.
- Mostrar tipo principal de denuncia.
- Mostrar fecha del último reporte.
- Permitir ver detalles.
- Permitir compartir alerta.
- Permitir reportar también.

---

## 5.4 Pantalla de formulario de reporte

### Funciones

- Capturar número.
- Seleccionar tipo de denuncia.
- Escribir descripción.
- Subir imagen de evidencia.
- Confirmar envío.

---

## 5.5 Pantalla de confirmación

### Funciones

- Confirmar que el reporte fue enviado.
- Explicar que será revisado.
- Permitir volver al inicio.
- Permitir consultar otro número.

---

## 5.6 Pantalla de detalle del número

### Funciones

- Mostrar resumen general del número.
- Mostrar reportes aprobados.
- Mostrar votos útiles.
- Permitir marcar reportes como útiles.
- Permitir compartir alerta.
- Permitir crear otro reporte sobre el número.

---

## 5.7 Panel de administración

### Funciones

- Listar reportes pendientes.
- Revisar detalle de reporte.
- Ver evidencia.
- Aprobar reporte.
- Rechazar reporte.
- Ocultar reporte.
- Marcar reporte para revisión.
- Editar u ocultar datos sensibles antes de aprobar.

---

# 6. Modelo básico de entidades

## 6.1 Entidad: Número reportado

### Campos sugeridos

- `id`
- `phone_number`
- `normalized_phone_number`
- `country_code`
- `total_reports`
- `risk_level`
- `last_report_at`
- `created_at`
- `updated_at`

---

## 6.2 Entidad: Reporte

### Campos sugeridos

- `id`
- `reported_number_id`
- `report_type`
- `description`
- `moderated_description`
- `evidence_url`
- `status`
- `useful_votes_count`
- `created_by_device_id`
- `created_at`
- `reviewed_at`
- `reviewed_by`

---

## 6.3 Entidad: Voto útil

### Campos sugeridos

- `id`
- `report_id`
- `device_id`
- `created_at`

---

## 6.4 Entidad: Moderador

### Campos sugeridos

- `id`
- `email`
- `role`
- `created_at`

---

# 7. Reglas de negocio principales

## RB-01 — Solo reportes aprobados afectan el riesgo

Los reportes pendientes, rechazados u ocultos no deben afectar el nivel de alerta público.

---

## RB-02 — No afirmar culpabilidad

La app debe usar lenguaje preventivo, no acusatorio.

Correcto:

> Este número ha sido reportado como sospechoso.

Incorrecto:

> Este número pertenece a un estafador.

---

## RB-03 — El reporte debe pasar por moderación

Ningún reporte debe mostrarse públicamente sin revisión previa.

---

## RB-04 — La evidencia debe protegerse

Las imágenes subidas como evidencia no deben ser públicas automáticamente.

---

## RB-05 — No mostrar identidad del reportante

El usuario que reporta no debe aparecer públicamente.

---

## RB-06 — Evitar duplicados abusivos

El sistema debe impedir que una misma persona genere múltiples reportes repetidos sobre el mismo número.

---

# 8. Prioridad de implementación

## Prioridad alta

- Buscar número.
- Crear reporte.
- Seleccionar tipo de denuncia.
- Escribir descripción.
- Subir evidencia.
- Guardar reporte como pendiente.
- Panel básico de moderación.
- Aprobar/rechazar reportes.
- Mostrar reportes aprobados.
- Calcular nivel de alerta.
- Compartir por WhatsApp.

## Prioridad media

- Votos útiles.
- Detección básica de duplicados.
- Límite de reportes por dispositivo.
- Edición de descripción moderada.
- Indicador de evidencia revisada.

## Prioridad baja

- Estadísticas internas.
- Filtros avanzados.
- Historial de consultas.
- Notificaciones.
- Múltiples evidencias.
- Apelaciones o correcciones públicas.

---

# 9. Criterio de éxito del MVP

El MVP puede considerarse validado si logra demostrar que:

- las personas consultan números antes de confiar;
- los usuarios reportan números sospechosos;
- otros usuarios encuentran valor en esos reportes;
- las alertas se comparten por WhatsApp;
- la moderación permite mantener calidad y reducir abusos;
- la app ayuda a prevenir decisiones riesgosas antes de transferir dinero o compartir información.

---

# 10. Resumen final

El MVP de **No Caigas** debe resolver una acción central:

> Antes de confiar en un número desconocido, lo busco en No Caigas.

Todo el diseño funcional debe proteger esa idea. La app debe ser rápida, clara, preventiva y comunitaria. No debe prometer castigo ni justicia legal. Debe ayudar a que menos personas caigan en estafas digitales mediante información compartida y revisada.
