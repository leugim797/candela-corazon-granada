# Candela y el Corazón de Granada

Aventura de misterio y puzles para navegador, ambientada en una Granada steampunk de finales del siglo XIX.

**[Jugar](https://leugim797.github.io/candela-corazon-granada/)** · En ordenador y con ratón · Unos 30 minutos · La partida se guarda sola

![Menú principal, con Candela mirando la Alhambra](capturas/menu.jpg)

Una noche las farolas se apagan en cadena, la fuente de Plaza Nueva se para y Don Aurelio, el ingeniero jefe, desaparece. Todos le culpan. Todos menos Candela, su aprendiza.

## El juego

- 9 puzles y dos finales, según cómo aproveches lo que descubres.
- Personajes que reaccionan distinto a cada pista u objeto que les enseñas.
- Un cuaderno con pistas, inventario, personajes y mapa. Algunas pistas no se apuntan: hay que recordarlas.
- Escenas que cambian cuando vuelves a ellas.

| Plaza Nueva | Primer puzle |
|---|---|
| ![Plaza Nueva, con varios personajes](capturas/plaza-nueva.jpg) | ![Puzle de los engranajes de la farola](capturas/puzle.jpg) |

## De dónde sale

Empezó como un ejercicio de clase: adivinar la combinación de una caja fuerte. Quise llevarlo más lejos y acabó siendo una aventura completa.

## Cómo está hecho

HTML, CSS y JavaScript, sin frameworks ni compilación. También funciona con doble clic en `index.html`.

- `js/datos/`: diálogos, escenas, puzles y textos.
- `js/logica/`: las reglas del juego, separadas de la pantalla.
- `js/interfaz/`: lo que se ve y se oye.
- `pruebas/`: 171 pruebas automáticas, entre ellas una partida completa.
- `herramientas/`: comprueban que los textos del juego coinciden con el guion y que las tres partes no se mezclan.

```
node --test pruebas/*.test.js
```

`GUION-DIALOGOS.md` y `GUION-VIDEOS.md` contienen el guion completo, **finales incluidos**.

## Uso de la IA

Proyecto dirigido con IA. La historia, los puzles y la dirección del arte y la música son decisiones mías, y monté los vídeos. El código lo escribió El Panteón, mi equipo de agentes para Claude Code, a partir de mi documento de diseño y por etapas que fui aprobando.

## Estado

En fase final: se puede jugar de principio a fin. Faltan los efectos de sonido y retoques de calidad de juego.

## Créditos

- **Autor:** Miguel Ángel Herrera Serrano
- **Imágenes, vídeos y música:** generados con Gemini
- **Narrador:** ElevenLabs
- **Tipografías (licencia SIL OFL):** Cinzel Decorative, Alegreya, Alegreya SC y Caveat. Los textos de las licencias están en `assets/fuentes/`
