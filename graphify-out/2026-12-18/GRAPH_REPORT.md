# Graph Report - prodigo  (2026-11-19)

## Corpus Check
- 11 files · ~22,121 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 2)

## Summary
- 209 nodes · 293 edges · 16 communities (10 shown, 6 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `51cc9613`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Arquitectura y documentación
- Idea 3: Índice a pantalla completa + barra flotante
- Funciones compartidas api.js
- pintarPropuesta() (diseño nuevo)
- Panel y formulario de carga
- steps
- pages.yml
- index.ts
- Sesión de editores
- Prototipos: funciones comunes
- Prototipos: datos de ejemplo
- Reglas de graphify
- Encabezado y paletas
- Hook de años (documentado)
- Inventario oculto (documentado)
- Proyecto Pródigo

## God Nodes (most connected - your core abstractions)
1. `Guardar pieza (submit POST/PATCH piezas)` - 11 edges
2. `HOJA_DE_RUTA.txt - Hoja de ruta por etapas` - 9 edges
3. `limpiarFormulario()` - 9 edges
4. `pintarLista()` - 8 edges
5. `cargarPieza()` - 8 edges
6. `cargarCatalogo()` - 7 edges
7. `api.js - funciones compartidas (pbTodos, cargarCatalogo, obtenerPieza...)` - 7 edges
8. `cargar.html - formulario interno de carga de piezas` - 7 edges
9. `iniciar() (ficha de pieza)` - 7 edges
10. `steps` - 6 edges

## Surprising Connections (you probably didn't know these)
- `abrirPanel()` --calls--> `cargarCatalogo()`  [EXTRACTED]
  tienda/admin.html → tienda/api.js
- `iniciar() (tienda)` --calls--> `cargarCatalogo()`  [EXTRACTED]
  tienda/tienda.html → tienda/api.js
- `pintarFiltros()` --calls--> `periodoDe()`  [EXTRACTED]
  tienda/tienda.html → tienda/api.js
- `mostrarListo()` --calls--> `urlImagen()`  [EXTRACTED]
  tienda/cargar.html → tienda/api.js
- `pintarCats()` --semantically_similar_to--> `pintarCategorias()`  [INFERRED] [semantically similar]
  tienda/admin.html → tienda/tienda.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Tres ideas de menú alternativas para la tienda** — ideas_dise_os_index_galeria_ideas, ideas_dise_os_1_menu_lateral_idea_menu_lateral, ideas_dise_os_2_megamenu_idea_megamenu, ideas_dise_os_3_menu_pantalla_completa_idea_indice [EXTRACTED 1.00]
- **Provisorio de las 219 fotos en Venta y su reversión** — documentacion_fotografias_importadas, documentacion_venta_js_hook, hoja_de_ruta_revertir_provisorio_venta, documentacion_exportar_demo [EXTRACTED 1.00]
- **Flujo de guardado de pieza en PocketBase** — tienda_cargar_guardar_pieza, tienda_cargar_revisar, tienda_cargar_coleccionelegida, tienda_cargar_leerficha, tienda_cargar_terminoid, tienda_cargar_crearregistro, tienda_cargar_mostrarlisto [EXTRACTED 1.00]
- **Ingreso de editores con sesión compartida (sesion.js)** — tienda_admin, tienda_cargar, tienda_sesion_ingresar, tienda_sesion_recordarsesion, tienda_sesion_sesionvigente [EXTRACTED 1.00]
- **Flujo de la propuesta de panel escalable** — ideas_dise_os_panel_30_categorias_elegircat, ideas_dise_os_panel_30_categorias_pintarcats, ideas_dise_os_panel_30_categorias_pintarpropuesta, ideas_dise_os_panel_30_categorias_pintarlistado, ideas_dise_os_panel_30_categorias_estados [INFERRED 0.85]
- **Páginas públicas que consumen el catálogo de api.js** — tienda_tienda_iniciar, tienda_pieza_iniciar, tienda_admin_abrirpanel, tienda_api_cargarcatalogo, tienda_api_obtenerpieza [INFERRED 0.85]

## Communities (16 total, 6 thin omitted)

### Community 0 - "Arquitectura y documentación"
Cohesion: 0.08
Nodes (35): DOCUMENTACION.txt - Documentación del proyecto Pródigo, admin.html - panel de administración, api.js - funciones compartidas (pbTodos, cargarCatalogo, obtenerPieza...), cabecera.js - encabezado común y lista SECCIONES, cargar.html - formulario interno de carga de piezas, categorias.campos (campos propios por categoría), colecciones (fondos de origen: F. Bixio y Cia., Bixio y Castiglioni), Campo destino (Venta / Museo Miranda / Museo Ezeiza / Sin Definir) (+27 more)

### Community 1 - "Idea 3: Índice a pantalla completa + barra flotante"
Cohesion: 0.29
Nodes (5): clonar() filter sets clone, hoja() open/close sheet, menu() open/close index, pintarHoja() bottom sheet, pintarIndice()

### Community 2 - "Funciones compartidas api.js"
Cohesion: 0.09
Nodes (35): pintarLista(), archivosDe(), CAMPOS, camposDe(), caraDe(), cargarCatalogo(), demo(), DESTINOS (+27 more)

### Community 3 - "pintarPropuesta() (diseño nuevo)"
Cohesion: 0.08
Nodes (25): cajon() drawer toggle, pintar() (menú lateral), movil() media query check, panel(slug) megamenu panel, pintar() (megamenú), pintarMenu(), pintar() (pantalla completa), Ideas de diseño: Tres ideas de menú (galería) (+17 more)

### Community 4 - "Panel y formulario de carga"
Cohesion: 0.11
Nodes (28): Eliminar pieza desde el listado (DELETE piezas), ESTADOS (filtros rápidos del panel), pintarCats(), pintarTodo(), pintarTotales(), actualizarBloques(), agregarFotos(), coleccionElegida() (+20 more)

### Community 5 - "steps"
Cohesion: 0.15
Nodes (13): name, url, jobs, publicar, environment, runs-on, steps, id (+5 more)

### Community 6 - "pages.yml"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, name, permissions, contents, id-token, pages (+4 more)

### Community 8 - "Sesión de editores"
Cohesion: 0.31
Nodes (8): admin.html (Panel de administración), abrirPanel(), iniciar() (admin), cargar.html (Cargar / modificar pieza), ingresar(), recordarSesion(), SESION_DEMO, sesionVigente()

### Community 10 - "Prototipos: funciones comunes"
Cohesion: 0.31
Nodes (4): esc(), nombreCat(), precio(), tarjeta()

### Community 13 - "Prototipos: datos de ejemplo"
Cohesion: 0.50
Nodes (3): CATEGORIAS, FILTROS, PIEZAS

## Knowledge Gaps
- **16 isolated node(s):** `colecciones (fondos de origen: F. Bixio y Cia., Bixio y Castiglioni)`, `Colección editores (cuentas de carga)`, `Adaptar catalogador de Francisco para guardar directo en PocketBase`, `Etapa 7 - Más adelante (pago online, inglés, export)`, `Respaldos automáticos de pb_data, fotos y TIF` (+11 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 60 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `pintarLista()` connect `Funciones compartidas api.js` to `Sesión de editores`, `Panel y formulario de carga`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **What connects `colecciones (fondos de origen: F. Bixio y Cia., Bixio y Castiglioni)`, `Colección editores (cuentas de carga)`, `Adaptar catalogador de Francisco para guardar directo en PocketBase` to the rest of the system?**
  _16 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Arquitectura y documentación` be split into smaller, more focused modules?**
  _Cohesion score 0.07948717948717948 - nodes in this community are weakly interconnected._
- **Why does `urlImagen()` connect `Funciones compartidas api.js` to `Panel y formulario de carga`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `Funciones compartidas api.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08717948717948718 - nodes in this community are weakly interconnected._
- **Should `pintarPropuesta() (diseño nuevo)` be split into smaller, more focused modules?**
  _Cohesion score 0.0846774193548387 - nodes in this community are weakly interconnected._
- **Should `Panel y formulario de carga` be split into smaller, more focused modules?**
  _Cohesion score 0.10591133004926108 - nodes in this community are weakly interconnected._