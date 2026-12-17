# Base para la hackatón

App web lista para construir encima. El plan del día está en [PLAYBOOK.md](PLAYBOOK.md).

```bash
npm install
npm run dev
```

| Dirección | Qué es |
|---|---|
| http://localhost:3000 | Pantalla de ejemplo: datos, formulario e IA |
| http://localhost:3000/estilo | Todas las piezas visuales juntas |
| http://localhost:3000/pitch | Presentación (flechas para avanzar) |

Funciona sin internet y sin clave de IA. Para respuestas reales de Claude, copia `.env.example` como `.env.local`, pon tu clave y reinicia el servidor.

Antes de presentar, `npm run check` revisa todo: tipos, estilo del código, pruebas, compilación y recorrido de la demo.
