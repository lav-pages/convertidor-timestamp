# Plan: Convertidor de Timestamp (Unix)

## Objetivo
Convertir:
- Fecha humana -> timestamp Unix
- Timestamp Unix -> fecha humana legible

## Alcance MVP (una sola página)
- Input de fecha/hora.
- Input de timestamp.
- Botones de conversión en ambos sentidos.
- Resultado visible y copiable.

## Flujo de usuario (1 paso)
1. El usuario pega fecha o timestamp.
2. Ejecuta conversión y obtiene resultado inmediato.

## Requisitos funcionales
- Soportar segundos y milisegundos.
- Mostrar zona horaria usada (local y UTC).
- Validar entradas inválidas con mensaje claro.

## Requisitos no funcionales
- Conversión precisa.
- Sin dependencias de backend.
- UI clara para evitar confusión de unidades.

## Implementación sugerida
- Fecha -> timestamp: `Date.parse`/`new Date(...)`.
- Timestamp -> fecha:
  - detectar longitud (10 = segundos, 13 = ms)
  - mostrar:
    - ISO (`toISOString`)
    - local (`toLocaleString`)

## Criterios de aceptación
- Conversión correcta para fechas comunes.
- Diferencia clara entre segundos y milisegundos.
- Errores de formato se informan correctamente.

## Tareas de ejecución
1. Diseñar UI de doble conversión.
2. Implementar parseo de fecha.
3. Implementar parseo de timestamp.
4. Mostrar resultados en UTC y local.
5. Probar casos límite y valores inválidos.
