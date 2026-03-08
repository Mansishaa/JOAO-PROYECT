# Gestor de Notas y Promedios

Aplicación web simple para registrar cursos, ponderar evaluaciones y calcular promedios de forma automática.

Ideal para estudiantes que quieren estimar su desempeño general y tener un control claro por curso.

## Vista rápida

- Registro de cursos con peso/créditos.
- Registro de evaluaciones por curso (nota + ponderación).
- Cálculo de promedio por curso en tiempo real.
- Cálculo de promedio general ponderado.
- Cálculo de promedio simple (sin ponderación por créditos).
- Estimación de puesto según escala y número de alumnos.
- Guardado automático en navegador (`localStorage`).
- Botón rápido para crear 7 cursos.

## Demo local

No requiere instalación ni dependencias.

1. Descarga o clona el repositorio.
2. Abre `index.html` en tu navegador.

## Estructura del proyecto

```text
.
├── index.html   # Interfaz principal
├── styles.css   # Estilos de la aplicación
└── app.js       # Lógica de cálculos y estado
```

## Cómo usar

1. Configura la escala máxima de nota (ejemplo: `20` o `100`).
2. Configura el total de alumnos para estimar puesto.
3. Agrega cursos manualmente o usa `Crear 7 cursos`.
4. Dentro de cada curso, agrega evaluaciones con:
   - Nombre
   - Nota
   - Peso (%)
5. Revisa el resumen:
   - Promedio general
   - Promedio simple
   - Puesto estimado
   - Promedio por curso

## Fórmulas utilizadas

Promedio por curso:

```text
sum(nota * peso_evaluacion) / sum(peso_evaluacion)
```

Promedio general ponderado:

```text
sum(promedio_curso * peso_curso) / sum(peso_curso)
```

Promedio simple:

```text
sum(promedio_curso) / numero_de_cursos
```

Puesto estimado:

```text
rank = round((1 - (promedio_general / escala_maxima)) * (total_alumnos - 1) + 1)
```

## Notas importantes

- Si la ponderación total de un curso no suma `100%`, la app lo marca como advertencia.
- Los datos se guardan localmente en tu navegador.
- No se envía información a servidores externos.

## Publicación en GitHub Pages (opcional)

1. Sube este proyecto a un repositorio.
2. Ve a `Settings > Pages`.
3. En **Source**, selecciona la rama principal y carpeta raíz (`/root`).
4. Guarda y espera el enlace público.

## Posibles mejoras futuras

- Exportar datos a Excel/CSV.
- Modo oscuro.
- Histórico por ciclo académico.
- Simulador de “qué nota necesito”.

## Licencia

Puedes usar este proyecto libremente para fines personales o académicos.
