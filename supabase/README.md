# Supabase - No Caigas

Backend del MVP: base de datos, RLS, Storage privado y Edge Functions.

## Requisitos

- Supabase CLI instalada en el proyecto (`supabase` en `devDependencies`).
- Docker para pruebas locales.
- `SUPABASE_ACCESS_TOKEN` o `supabase login` para desplegar al proyecto cloud.

## Local

```bash
npm run supabase:start
npm run supabase:reset
```

La configuración local activa Auth anónimo en `supabase/config.toml`.

## Cloud

```bash
npx supabase login
npx supabase link --project-ref lboqckrbqycoftbzjjoe
npm run supabase:push
npm run supabase:deploy:functions
```

En el Dashboard de Supabase, confirma que **Anonymous sign-ins** esté activo en Auth. La app usa sesiones anónimas para crear reportes, subir evidencia y votar sin perfil público.

## Edge Functions

- `search-number`: consulta segura de números y reportes aprobados.
- `create-report`: crea reportes pendientes con validación, deduplicación y límites básicos.
- `attach-evidence`: asocia una imagen ya subida al bucket privado.
- `vote-useful`: registra votos únicos sobre reportes aprobados.

## Storage

Bucket privado:

```txt
report-evidence
```

Ruta usada por la app:

```txt
{user_id}/reports/{report_id}/evidence.{ext}
```
