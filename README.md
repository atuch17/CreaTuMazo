# 🃏 CreaTuMazo

Diseña tu propio juego de cartas en el navegador, míralo girando en 3D e imprímelo en casa.

**Web:** https://atuch17.github.io/CreaTuMazo/

## Qué puedes hacer

- Crear cartas con título, tipo, coste, texto, emoji o tu propia imagen.
- Elegir entre 8 plantillas (fantasía, fiesta, minimal, retro, neón, bosque, océano y dulce), rareza con brillo holográfico, copias por carta y color del coste.
- Dorso común editable o dorso distinto por carta.
- Tocar una carta para girarla en 3D y ver frente y dorso; modo presentación para enseñar el mazo.
- Ver el folio A4 en vivo: cartas por folio, hueco para recortar, margen, marcas de corte y tamaño de carta (póker, euro o mini).
- Descargar el PDF listo para imprimir, el test de alineación de tu impresora y hasta la caja del mazo.
- Exportar/importar tu mazo en JSON y compartirlo por enlace. Se guarda solo en tu navegador, sin cuentas.

## Cómo imprimir

1. Descarga el PDF.
2. Imprímelo **a doble cara, girando por el borde largo, a tamaño real (100%)**, mejor en cartulina de 250–300 g.
3. El dorso ya va espejado para que cada dorso caiga detrás de su carta.
4. Recorta por las marcas… ¡y a jugar! Si tu impresora desplaza el dorso, imprime antes el test de alineación.

## Desarrollo

```bash
npm install
npm run dev     # desarrollo
npm run build   # producción (dist/, listo para GitHub Pages)
```

React + Vite + TypeScript, CSS propio, sin backend. El PDF se genera en el navegador con jsPDF.

## Estilos de carta

El mazo puede vestirse con cinco diseños completos, no solo colores:

- **Coleccionable**: coste, rareza y caja de texto, como las cartas de colección.
- **Baraja**: número y palo en las esquinas, figura central y fondo claro.
- **Explosivo**: color plano intenso, título enorme y dibujo gigante.
- **Fiesta / preguntas**: la pregunta manda, centrada y en grande.
- **Minimal**: blanco, tipografía elegante y mucho aire.

Al cambiar de estilo, el editor oculta los campos que no aplican (coste, rareza…).

## Dorso con margen

El dorso (común o propio de cada carta) puede llevar **margen sin / fino / ancho**:
con margen, la imagen queda dentro de un marco con borde y patrón alrededor,
como en una baraja de verdad, en la vista 3D, en el folio y en el PDF.
Por defecto viene el margen fino.
