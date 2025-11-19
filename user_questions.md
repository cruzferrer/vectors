```markdown
# Plantilla de preguntas para refinar generación de rutinas

Estas preguntas están diseñadas para que la IA genere rutinas precisas adaptadas al usuario. Deben presentarse en el formulario de la app o en el prompt de entrada.

## Preguntas clave (obligatorias)

- **Días disponibles por semana:** `N` (La IA debe generar exactamente `N` días de entrenamiento o marcar explícitamente qué días son de descanso si propone menos entrenamientos activos).
- **Objetivo principal:** (Fuerza / Hipertrofia / Mixto / Mantenimiento)
- **Nivel:** (Principiante / Intermedio / Avanzado)
- **Equipo disponible:** (Barra, Mancuernas, Máquina, Bandas, Peso corporal)
- **Preferencia de rutina:** (PPL / Full Body / Upper/Lower / Push/Pull/Legs modificada / Personalizada por AI)
- **Ejercicios preferidos o a evitar:** (lista libre — p. ej. "prefiero press con mancuernas, evitar deadlifts")
- **Lesiones o limitaciones:** (detallar)

## Preguntas opcionales (para refinar más)

- **Tiempo por sesión (min):** (ej. 30/45/60)
- **Frecuencia objetivo por grupo muscular por semana:** (ej. 2 veces)
- **¿Prefieres ejercicios básicos o variedad de aislamiento?** (Básicos / Aislados / Mixto)
- **¿Quieres foco en fuerza máxima (1RM) o rep ranges para hipertrofia?**
- **¿Te interesa progresión automática semanal?** (Sí/No)

## Indicaciones para la IA cuando reciba estas respuestas

- **Respetar `Días disponibles` exactamente:** si el usuario indica N, la salida debe contener N entradas de día (pueden incluir días señalados como "Descanso" si la programación lo requiere). No generar más ni menos días activos sin confirmación.
- **Ejercicios de pecho por defecto:** cuando el plan incluya pecho, usar `bench press` / `chest press` como ejercicio principal salvo que el usuario solicite otra cosa.
- **Priorizar `mejores_ejercicios.md`:** Al elegir ejercicios, priorizar Tier S/A; si el usuario solicitó "comodidad", elegir las alternativas cómodas listadas.
```
