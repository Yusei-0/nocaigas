# No Caigas — UX.md

## 1. Objetivo de experiencia

La experiencia de **No Caigas** debe sentirse extremadamente rápida, clara y protectora.

La app no debe comportarse como una red social, un sistema policial ni una base de datos pesada. Debe sentirse como una herramienta de respuesta inmediata:

> **Abrir → pegar número → ver riesgo → decidir.**

La UX debe estar diseñada para una persona que está en una situación de duda o presión: alguien le escribió por WhatsApp, le pidieron una transferencia, le ofrecieron una venta, un alquiler, un premio o una oportunidad sospechosa.

La misión de la experiencia es simple:

> **Revisar debe ser más fácil que arriesgarse.**

---

## 2. Principio UX central

### No pienso → pego → entiendo → actúo

No Caigas debe reducir al máximo la carga mental del usuario. El usuario no debe tener que aprender cómo funciona la app para usarla.

La experiencia principal debe permitir:

1. Abrir la app.
2. Pegar o escribir un número.
3. Ver una respuesta clara.
4. Decidir si confiar, evitar, reportar o compartir.

Todo lo que no ayude a este flujo debe ser secundario.

---

## 3. Experiencia núcleo

### Flujo principal

```text
Me escribió un número raro
→ copio el número
→ abro No Caigas
→ la app detecta el número
→ reviso el riesgo
→ decido qué hacer
```

Este flujo debe ser el centro de todo el producto.

La app debe abrir siempre en la pantalla de búsqueda, no en una home genérica, no en noticias, no en perfil y no en un feed social.

---

## 4. Métrica UX principal

La métrica más importante del producto es:

> **Tiempo desde abrir la app hasta entender el riesgo de un número.**

Objetivo ideal:

```text
Menos de 7 segundos
```

Métricas secundarias:

```text
Tiempo para enviar un reporte útil: menos de 45 segundos.
Porcentaje de búsquedas que terminan en una decisión clara.
Porcentaje de usuarios que usan “Pegar número”.
Porcentaje de reportes guardados offline y enviados luego.
```

---

## 5. Arquitectura de navegación

Para el MVP, la navegación recomendada es una tab bar inferior con 4 secciones:

```text
Buscar
Reportes
Alertas
Perfil / Más
```

### 5.1 Buscar

Es la pantalla principal y debe abrirse por defecto.

Función:

- consultar números;
- pegar desde portapapeles;
- ver búsquedas recientes;
- acceder rápido a reportar.

### 5.2 Reportes

Función:

- ver reportes comunitarios;
- ver mis reportes;
- consultar historial;
- revisar estados.

No debe sentirse como un feed de chisme.

### 5.3 Alertas

Función:

- ver consejos de seguridad;
- ver alertas destacadas;
- aprender señales de estafa;
- compartir recomendaciones.

### 5.4 Perfil / Más

Función:

- privacidad;
- ayuda;
- términos;
- configuración;
- contacto;
- información sobre la app.

---

## 6. Pantalla principal: Buscar

La pantalla de búsqueda debe sentirse como una herramienta inmediata.

### Estructura recomendada

```text
No caigas. Revisa primero.

[Buscar número de teléfono o WhatsApp]

[Pegar número copiado]
[Revisar número]

Búsquedas recientes
Consejo útil
Reportar número sospechoso
```

### Reglas

- El input debe ser el elemento visual dominante.
- El teclado debe abrirse rápido cuando el usuario toque el input.
- La app debe permitir pegar un número de forma evidente.
- No pedir login antes de buscar.
- No pedir permisos innecesarios.
- No mostrar tutoriales largos antes de permitir buscar.

---

## 7. Detección de número copiado

Esta es una de las interacciones que más puede elevar la sensación de fluidez.

Si el usuario tiene un número en el portapapeles, la app debe mostrar una acción inmediata:

```text
¿Quieres revisar este número?

+53 5 123 4567

[Revisar ahora]
[No, buscar otro]
```

### Reglas

- No debe sentirse invasivo.
- No debe leer el portapapeles constantemente.
- Debe mostrar la acción solo cuando detecte un posible número.
- Debe limpiar formatos automáticamente.

Formatos aceptados:

```text
+53 5 123 4567
+5351234567
5351234567
5 123 4567
tel:+5351234567
```

Internamente todos deben normalizarse.

---

## 8. Input inteligente

El buscador debe corregir y ayudar, no castigar.

### Comportamiento esperado

- Formatear automáticamente el número.
- Eliminar espacios innecesarios.
- Aceptar `+53`, `53` o número nacional.
- Permitir pegar textos con caracteres extra.
- Mostrar error solo cuando realmente no sea posible buscar.
- Activar botón cuando haya longitud suficiente.

### Microcopy de error

Incorrecto:

```text
Número inválido.
```

Mejor:

```text
Revisa el número. Parece que faltan dígitos.
```

---

## 9. Resultado de búsqueda

La pantalla de resultado debe responder una pregunta:

> **¿Debo confiar o no?**

El usuario debe entender el estado en menos de un segundo.

---

## 10. Estados de resultado

### 10.1 Estafa probable

Uso: número con varios reportes, coincidencia de patrones o evidencia moderada.

Mensaje principal:

```text
Estafa probable
Este número tiene reportes de intentos de fraude. Revisa los detalles antes de responder o transferir.
```

Debe mostrar:

- número;
- cantidad de reportes;
- tipos de reportes;
- último reporte;
- nivel de riesgo;
- evidencia/comentarios moderados;
- botón para compartir alerta;
- botón para reportar también.

Acciones principales:

```text
[Ver reportes]
[Compartir alerta]
[Reportar también]
```

No poner “Llamar” como acción principal en este estado.

---

### 10.2 Riesgo medio

Uso: pocos reportes, información incompleta o evidencia limitada.

Mensaje principal:

```text
Riesgo medio
Hay algunos reportes sobre este número, pero la información todavía es limitada. Actúa con cuidado.
```

Acciones:

```text
[Ver detalles]
[Reportar experiencia]
```

---

### 10.3 Reportado

Uso: número con reportes existentes, pero sin suficiente fuerza para clasificarlo como estafa probable.

Mensaje:

```text
Número reportado
La comunidad ha reportado experiencias sospechosas con este número.
```

---

### 10.4 Sin reportes

Uso: no existen reportes asociados al número.

No usar:

```text
Número seguro
```

Usar:

```text
Sin reportes encontrados
No encontramos reportes sobre este número. Esto no garantiza que sea seguro.
```

Acciones:

```text
[Ver consejos]
[Reportar si sospechas]
```

---

## 11. Bottom sheet de resultado rápido

Para que la experiencia se sienta más ágil, la primera respuesta puede aparecer como un bottom sheet antes de abrir la pantalla completa.

Ejemplo:

```text
Estafa probable

+53 5 123 4567
23 reportes · Último hace 2 días

[Ver detalles]
[Compartir alerta]
```

### Beneficio

El usuario recibe respuesta inmediata sin sentir que la app lo mueve de pantalla en pantalla.

---

## 12. Reportar número

Reportar debe ser rápido, pero responsable.

No se recomienda mostrar un formulario largo desde el inicio. Es mejor usar un flujo de 3 pasos.

---

## 13. Wizard de reporte

### Paso 1: Número

```text
¿Qué número quieres reportar?

[+53 5 ___ ____]

[Continuar]
```

### Paso 2: Tipo de estafa

```text
¿Qué pasó?
```

Opciones tipo card:

```text
Venta falsa
Alquiler falso
Premio / oferta falsa
Transferencia engañosa
Perfil falso
Suplantación
Otro
```

### Paso 3: Detalles y evidencia

```text
Cuéntanos brevemente qué ocurrió

[Descripción]

Agregar captura o prueba

[ ] Confirmo que este reporte es real y no contiene datos privados innecesarios.

[Enviar reporte]
```

---

## 14. Tipos de reporte recomendados

Para el MVP:

```text
Venta falsa
Alquiler falso
Premio / oferta falsa
Transferencia engañosa
Perfil falso
Suplantación de identidad
Pedido de código o datos personales
Amenaza / extorsión
Otro
```

---

## 15. Evidencia

La evidencia debe ser opcional, pero recomendada.

Microcopy:

```text
Puedes enviar el reporte sin evidencia, pero una captura ayuda a que sea más útil.
```

Reglas UX:

- Permitir subir una imagen.
- Mostrar preview.
- Permitir eliminar la imagen.
- Comprimir imagen antes de subir.
- Informar que se deben evitar datos privados innecesarios.
- Si no hay conexión, guardar la evidencia localmente hasta poder enviar.

---

## 16. Privacidad dentro del flujo

La privacidad debe sentirse visible en el momento de reportar.

Texto recomendado:

```text
Tu identidad es confidencial. Reporta solo información verdadera y evita compartir datos personales innecesarios.
```

En confirmación:

```text
Tu reporte será revisado para evitar abusos y proteger a la comunidad.
```

---

## 17. Confirmación de reporte

Después de enviar un reporte, no usar textos fríos como:

```text
Formulario enviado exitosamente.
```

Usar:

```text
Reporte enviado
Gracias. Tu reporte puede ayudar a que otra persona no caiga.
```

Acciones:

```text
[Compartir alerta]
[Volver a buscar]
```

---

## 18. Experiencia offline y baja conectividad

Esto es crítico para Cuba.

La app debe sentirse funcional incluso con internet lento o intermitente.

### Requisitos UX

- Cachear últimas búsquedas.
- Cachear últimos resultados vistos.
- Guardar reportes pendientes offline.
- Mostrar estado “pendiente de enviar”.
- Usar skeletons en vez de spinners eternos.
- No bloquear toda la app por una petición lenta.
- Enviar reportes automáticamente cuando vuelva la conexión.
- Mostrar mensajes claros.

### Mensajes

```text
Sin conexión
Puedes seguir usando tus búsquedas recientes.
```

```text
Reporte guardado
Lo enviaremos cuando vuelva la conexión.
```

```text
Reporte enviado
Tu reporte ya está disponible para ayudar a otros.
```

---

## 19. Loaders y skeletons

Evitar spinners largos.

Preferir:

- skeleton de card de resultado;
- skeleton de lista;
- placeholder del input;
- estado de carga breve.

Regla:

```text
Si la carga dura menos de 500 ms, no mostrar loader fuerte.
Si dura más, mostrar skeleton.
Si falla, mostrar acción de reintentar.
```

---

## 20. Microinteracciones

La fluidez no depende de animaciones grandes. Depende de pequeñas respuestas inmediatas.

### Recomendaciones

```text
Tap feedback: 80–120 ms
Transición de pantalla: 180–240 ms
Bottom sheet: 220–280 ms
Error/alerta: 150–200 ms
Entrada de cards: fade + translateY 8 px
Botón al tocar: scale(0.98)
```

### Vibración

Usar vibración ligera solo en momentos relevantes:

- alerta de riesgo alto;
- reporte enviado;
- error importante.

No abusar.

---

## 21. Microcopy

La voz de la app debe ser directa, humana y protectora.

### Correcto

```text
Revisa antes de confiar.
Este número tiene reportes de la comunidad.
Reportar ayuda a proteger a otros.
No encontramos reportes, pero mantente alerta.
Tu identidad es confidencial.
```

### Evitar

```text
Este número es un estafador.
Denuncia criminal.
Atrapa al culpable.
Número 100% seguro.
Usuario verificado totalmente.
```

La app no debe hacer acusaciones absolutas. Debe hablar de reportes, riesgo y prevención.

---

## 22. Onboarding

El onboarding debe tener máximo 3 pantallas y debe poder saltarse.

### Pantalla 1

```text
No caigas. Revisa primero.
Consulta números sospechosos antes de confiar.
```

### Pantalla 2

```text
Reporta para proteger a otros.
Tu experiencia puede evitar que alguien más pierda dinero.
```

### Pantalla 3

```text
Tu privacidad importa.
No mostramos tu identidad en los reportes públicos.
```

Botones:

```text
[Empezar]
[Saltar]
```

---

## 23. Compartir alerta

Compartir es clave para crecimiento y prevención.

### Canales

```text
WhatsApp
WhatsApp Business
Copiar texto
Compartir enlace
Más opciones
```

### Mensaje recomendado

```text
⚠️ Alerta comunitaria - No Caigas

Este número tiene reportes de posible estafa:
+53 5 123 4567

Revisa antes de confiar o transferir.
No caigas. Revisa primero.
```

---

## 24. Reportes de la comunidad

Esta sección debe sentirse como una base de alertas, no como un feed social.

### Lista de reporte

Cada item debe mostrar:

```text
+53 5 123 4567
Estafa probable
Venta falsa · 12 reportes · hace 1 día
```

### Filtros

```text
Más recientes
Más reportados
Tipo de estafa
Provincia
Riesgo alto
```

### Reglas

- No mostrar nombres de denunciantes.
- No permitir comentarios sociales sin moderación.
- No incentivar linchamiento.
- No usar lenguaje acusatorio.
- No convertirlo en foro.

---

## 25. Empty states

No debe haber pantallas vacías sin explicación.

### Sin búsquedas recientes

```text
Todavía no tienes búsquedas recientes.
Cuando copies un número sospechoso, vuelve aquí para revisarlo rápido.
```

### Sin reportes propios

```text
Aún no has reportado números.
Si ves algo sospechoso, tu reporte puede proteger a otros.
```

### Sin conexión

```text
Estás sin conexión.
Puedes revisar búsquedas recientes y crear reportes que se enviarán luego.
```

---

## 26. Errores

Los errores deben ser útiles.

### Error de búsqueda

```text
No pudimos revisar este número.
Verifica tu conexión o intenta de nuevo.
```

Botón:

```text
[Reintentar]
```

### Error al enviar reporte

```text
No pudimos enviar el reporte ahora.
Lo guardamos para intentarlo más tarde.
```

### Error de imagen

```text
No pudimos cargar esta imagen.
Prueba con otra captura o continúa sin evidencia.
```

---

## 27. UX emocional

No Caigas debe cuidar la dignidad de la víctima.

Nunca debe hacer sentir tonto al usuario.

### Evitar

```text
Te estafaron por no revisar.
```

### Usar

```text
Estas cosas pasan. Reportarlo puede ayudar a otros.
```

La app debe transmitir:

```text
No estás solo.
Tu experiencia puede proteger a otros.
Revisar es prevenir.
```

---

## 28. UX de confianza

La app debe explicar por qué clasifica un número con cierto riesgo.

Ejemplo:

```text
¿Por qué aparece como riesgo alto?

23 reportes recibidos.
18 reportes coinciden en el mismo tipo de estafa.
Último reporte hace 2 días.
Hay evidencias moderadas.
```

Esto ayuda a que el usuario confíe sin que la app prometa certeza absoluta.

---

## 29. Componentes UX principales

```text
Search input inteligente
Bottom sheet de resultado rápido
Card de número
Card de alerta
Chip de estado
Wizard de reporte
Upload de evidencia
Historial de búsquedas
Lista de reportes
Banner educativo
Toast de confirmación
Sheet de compartir
Empty states
Skeleton loaders
```

---

## 30. Detalles que harán que se sienta premium

- Abrir directamente en búsqueda.
- Input visible desde el primer segundo.
- Detección de número copiado.
- Pegar en un toque.
- Buscar sin login.
- Resultados con decisión clara.
- Skeletons en vez de spinners.
- Reportes guardados offline.
- Historial local.
- Botones grandes.
- Microcopy humano.
- Estados de riesgo bien diferenciados.
- Compartir alerta en un toque.
- Formularios divididos en pasos.
- Confirmaciones tranquilas.
- Privacidad visible.
- No pedir permisos innecesarios.
- No usar pantallas vacías.

---

## 31. Reglas finales de UX

1. La búsqueda siempre es el centro.
2. No pedir login antes de buscar.
3. No poner una home genérica.
4. No convertir reportes en red social.
5. No acusar directamente a personas.
6. No decir “seguro” cuando solo significa “sin reportes”.
7. No usar loaders largos.
8. No perder reportes por falta de conexión.
9. No hacer formularios intimidantes.
10. No ocultar la privacidad.
11. No usar demasiadas acciones primarias.
12. No mostrar información legal como obstáculo inicial.
13. No usar lenguaje policial.
14. No juzgar a la víctima.
15. No olvidar que la app debe sentirse como una acción de 5 segundos.

---

## 32. Concepto final de experiencia

No Caigas debe sentirse como una linterna:

> La abres, ilumina el riesgo y te deja actuar.

La experiencia correcta no es “explorar una app”.

La experiencia correcta es:

> **Tengo una duda → reviso → entiendo → me protejo → ayudo a otros.**
