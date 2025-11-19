```markdown
# Template de Prompt para generador de rutinas (usar con motor de IA)

Usar este prompt como plantilla para asegurar que las reglas definidas en `mejores_ejercicios.md` y `user_questions.md` sean respetadas.

Instrucciones para la IA:

1. Lee las respuestas del usuario (campos): `dias_disponibles`, `objetivo`, `nivel`, `equipo`, `preferencias_ejercicios`, `lesiones`, `tiempo_por_sesion`.
2. RESPETA exactamente `dias_disponibles`: genera una lista con exactamente N entradas (día 1..N). Si decides que algún día será descanso, indícalo como `Día X: Descanso` explícitamente.
3. Prioriza ejercicios listados en `mejores_ejercicios.md` (Tier S/A). Si el usuario pide "comodidad" o tiene limitaciones, usa las alternativas marcadas como "alternativa cómoda".
4. Cuando el plan incluya pecho, utiliza por defecto `bench press` / `chest press` (barra o mancuerna según equipo) como ejercicio principal de empuje, salvo que el usuario solicite otra cosa.
5. Para cada día, incluye: objetivo del día (fuerza/hipertrofia), lista de ejercicios (con sets x reps o rango y RPE/RIR recomendado), tiempo estimado y notas de progresión semanal.
6. Si el usuario pidió un split (ej. PPL), adapta la distribución clásica cuando `dias_disponibles` coincida con 3 o 6. Si no coincide, rota o combina días y marca descansos según sea necesario.

Formato de salida (ejemplo resumido):

- Día 1 (Push - Fuerza):
  - Bench Press (barra): 4x3 @ 85% 1RM (RPE 8)
  - Overhead Press: 3x5 @ RPE 7
  - Tríceps pushdown: 3x10

... (hasta Día N)

Notas:

- No inventes ni omitas la información del usuario; si falta algún dato obligatorio, solicita aclaración en lugar de asumir valores por defecto (excepto por alternativas cómodas cuando el usuario marca "comodidad").
```
