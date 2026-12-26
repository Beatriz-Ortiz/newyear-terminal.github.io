# 🎆 Terminal de Año Nuevo 2027 ✨

Una terminal interactiva (y bastante sarcástica) con aspecto de monitor CRT de los 80 en Nochevieja, que te guía por una historia llena de bromas y sustos falsos para instalar el año 2027 (el 2026 no se quiere ir y lo ha secuestrado).

**▶️ Demo:** https://beatriz-ortiz.github.io/newyear-terminal.github.io/

## 🌟 Características

- 🖥️ **Monitor CRT vintage**: carcasa beige, cristal curvo, líneas de escaneo, fósforo verde (terminal) y ámbar (tú), y encendido/apagado con el efecto del tubo
- 🎄 **Ambiente navideño**: guirnalda de bombillas, nieve cayendo y una ramita de acebo
- 💬 **Ritmo de conversación**: la terminal "piensa", teclea a velocidad humana y te deja leer
- 🎭 **Historia con decisiones** basada en una máquina de estados; tu actitud cambia el análisis y el final
- 📋 **Aventura de opciones**: todo se juega eligiendo respuestas en formularios absurdos. Cinco expedientes (la centralita, la cena de Nochevieja, los regalos, la logística polar y el 2026 en persona) para recuperar el año nuevo
- 🗣️ **Un color por voz**: verde la terminal, ámbar tú y azul los demás personajes
- 🔗 **Compartir**: al final puedes copiar el enlace o mandarlo por WhatsApp
- 🏅 **Final a medida**: el expediente final te recuerda lo que hiciste y te da un diploma según tu forma de decidir
- 🖼️ **Memes animados en pixel art**, originales y dibujados en SVG (el cuñado, la abuela y sus croquetas, el gato y la bola…)
- 💥 **Sustos falsos**: alarmas, glitches, temblores, apagones y una explosión a pantalla completa
- 🔊 **Sonido sintetizado** (Web Audio, sin archivos): teclas, pitidos, explosión y *Jingle Bells*
- ⌨️ **Teclado**: 1–9 para elegir, Enter/Espacio para saltar, M para silenciar
- 🔘 **Mandos físicos**: RESET, POWER y SONIDO en la carcasa

## 🚀 Tecnologías

- **Vue 3** - Framework progresivo con Composition API
- **TypeScript** - Tipado estático para mayor robustez
- **Vite** - Build tool ultrarrápido
- **CSS3** - Animaciones y efectos visuales avanzados

## 📦 Instalación

```bash
# Clonar el repositorio
git clone https://github.com/Beatriz-Ortiz/newyear-terminal.github.io.git

# Navegar al directorio
cd newyear-terminal.github.io

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# Construir para producción
npm run build
```

## 🎮 Uso

1. Abre el proyecto en tu navegador (en desarrollo, `npm run dev` indica la URL)
2. La historia comenzará automáticamente con efecto de escritura
3. Haz clic o pulsa **Enter**/**Espacio** para saltar la línea que se está escribiendo
4. Haz clic en una opción o pulsa su número (**1–9**) para elegir
5. Tus decisiones cambian el final. Algo de consecuencias tenía que tener.

## 🎨 Personalización

El proyecto está diseñado de forma modular:

- **Historia**: Modifica `src/story/machine.json` para cambiar la narrativa
- **Estilos**: Ajusta los colores y animaciones en `src/ui/components/TerminalView.vue`
- **Runner**: La lógica del sistema de estados está en `src/runner/TerminalStoryRunner.ts`

## 🏗️ Estructura del Proyecto

```
src/
├── runner/
│   └── TerminalStoryRunner.ts    # Máquina de estados
├── story/
│   └── machine.json               # Definición de la historia
├── ui/
│   ├── components/
│   │   ├── TerminalView.vue       # Componente principal de la terminal
│   │   └── LoadingScreen.vue      # Pantalla de carga entre expedientes
│   └── scenes/
│       ├── StoryPicture.vue       # Ilustraciones
│       └── MemePicture.vue        # Memes animados
├── App.vue
└── main.ts
```

## 🎯 Características Técnicas

- **Sistema de promesas** para control asíncrono de la escritura
- **Cola de impresión** para serializar la salida de texto
- **Escritura basada en tiempo** (no en frames): sigue al mismo ritmo aunque el navegador vaya a pocos fps
- **Efectos de transición** con Vue `<transition-group>`
- **Accesible**: manejable con teclado, anuncia cada línea completa a lectores de pantalla y respeta `prefers-reduced-motion`
- **Tema navideño personalizado** con paleta de colores festivos

## 🚢 Despliegue

Cada push a `main` compila y publica en GitHub Pages mediante [el workflow](.github/workflows/deploy.yml). Requisitos:

- En **Settings → Pages → Build and deployment → Source** debe estar seleccionado **GitHub Actions** (no "Deploy from a branch").
- `base` en [`vite.config.ts`](vite.config.ts) debe coincidir con el nombre del repositorio (`/newyear-terminal.github.io/`), porque GitHub lo sirve como *project page* en un subdirectorio.

## 📝 Licencia

Este proyecto es de código abierto y está disponible bajo la [licencia MIT](LICENSE).

## 👤 Autor

**Beatriz Ortiz**

- GitHub: [@Beatriz-Ortiz](https://github.com/Beatriz-Ortiz)

## 🎉 Contribuciones

¡Las contribuciones son bienvenidas! Si tienes ideas para mejorar la terminal o añadir nuevas características, no dudes en abrir un issue o enviar un pull request.

---

_¡Feliz Año Nuevo! 🎉_
