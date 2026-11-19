// Las piezas se leen de la base Supabase de Francisco por dos consultas públicas de solo lectura:
// museum-catalog (de Francisco, piezas del museo) y tienda-catalog (nuestra, en supabase/functions/).
// Se cargan desde el panel de Francisco; nuestro panel y carga no guardan.

// Valor exacto de la opción "Venta" del campo destino.
const DESTINO_VENTA = "Venta";

const SUPABASE = "https://wgtircsltokentekqgdq.supabase.co/functions/v1/";
const PAGINA_SUPABASE = 250;   // cada consulta devuelve de a 250 piezas, ordenadas por código
// Consulta -> destino de sus piezas (las piezas con destino "otros" no salen en ninguna)
const DESTINOS = { "museum-catalog": "Museo", "tienda-catalog": DESTINO_VENTA };
// Campos de las piezas de Supabase, con la forma de categorias.campos
const CAMPOS = [
  { clave: "marca", etiqueta: "Marca", tipo: "termino", filtro: true },
  { clave: "modelo", etiqueta: "Modelo", tipo: "termino", filtro: true },
  { clave: "tipo", etiqueta: "Tipo", tipo: "termino", filtro: true },
  { clave: "numero_original", etiqueta: "Número original", tipo: "texto" },
];

// Las listas del formulario de carga (categorías, colecciones, términos) siguen en la copia fija de datos/
async function demo(archivo) {
  // "no-cache": GitHub Pages deja guardar los archivos 10 minutos; así siempre se confirma que sean los últimos
  const r = await fetch(`datos/${archivo}.json`, { cache: "no-cache" });
  if (!r.ok) throw new Error("Falta datos/" + archivo + ".json");
  return r.json();
}

// Todas las páginas de una consulta pública
async function leerSupabase(consulta) {
  const items = [];
  for (let desde = ""; ;) {
    const r = await fetch(SUPABASE + consulta + (desde ? "?desde=" + desde : ""));
    if (!r.ok) throw new Error("Catálogo no disponible (" + r.status + ")");
    const d = await r.json();
    items.push(...d.items);
    if (d.items.length < PAGINA_SUPABASE || !d.next) return items;
    desde = d.next;
  }
}

// Una pieza de Supabase con la forma que usan las páginas
function piezaDe(it, consulta) {
  const fecha = it.manufacture_date || "";
  const anios = (fecha.match(/\d{4}/g) || []).map(Number);   // "ca. 1935-1945" -> 1935 a 1945
  // shortcut: se ignora photo_crop (el recorte que marca Francisco) y la foto se ve entera; aplicarlo si se ven bordes de más
  return {
    id: it.code, inventario: it.code, categoria: it.category, fecha,
    titulo: [it.brand, it.model].filter(Boolean).join(" ") || it.category,
    anio_desde: anios[0], anio_hasta: anios.at(-1),
    destino: DESTINOS[consulta],
    _consulta: consulta,   // las fotos se piden a la misma consulta
    visible: true,
    ficha: it.original_number ? { numero_original: it.original_number } : {},
    imagenes: Array.from({ length: it.photo_count || 1 }, (_, i) => String(i + 1)),
    _colec: null,
    _terminos: [["marca", it.brand], ["modelo", it.model], ["tipo", it.type]]
      .filter(([, v]) => v).map(([tipo, nombre]) => ({ id: tipo + ":" + nombre, tipo, nombre })),
  };
}

// Categorías y piezas, ya relacionadas: cada pieza trae _cat (su categoría), _colec (null) y _terminos.
// soloVenta: solo las piezas de la tienda (destino Venta).
async function cargarCatalogo({ soloVenta = false } = {}) {
  const consultas = soloVenta ? ["tienda-catalog"] : Object.keys(DESTINOS);
  const piezas = (await Promise.all(consultas.map(async c => (await leerSupabase(c)).map(it => piezaDe(it, c))))).flat();
  const categorias = [...new Set(piezas.map(p => p.categoria))].sort((a, b) => a.localeCompare(b, "es"))
    .map((nombre, orden) => ({ id: nombre, nombre, orden, slug: normalizar(nombre).replace(/[^a-z0-9]+/g, "_"), campos: CAMPOS }));
  const cats = Object.fromEntries(categorias.map(c => [c.id, c]));
  piezas.forEach(p => p._cat = cats[p.categoria]);
  return { categorias, piezas };
}

// Una pieza, con sus relaciones (para la ficha y el formulario)
async function obtenerPieza(id) {
  const p = (await cargarCatalogo()).piezas.find(x => x.id === id);
  if (!p) throw new Error("No existe la pieza " + id);
  return p;
}

// Campos propios de la categoría de una pieza (definidos en categorias.campos)
const camposDe = cat => (cat && Array.isArray(cat.campos)) ? cat.campos : [];

// Nombre visible de un término (las firmas de estudio llevan su código adelante)
const nombreTermino = t => t.codigo ? `${t.codigo} · ${t.nombre}` : t.nombre;

// Valores de un campo propio en una pieza, como lista de textos
function valoresCampo(p, campo) {
  if (campo.tipo === "texto") return p.ficha && p.ficha[campo.clave] ? [String(p.ficha[campo.clave])] : [];
  return p._terminos.filter(t => t.tipo === campo.clave).map(nombreTermino);
}

// Período de una pieza ([desde, hasta]) o null si no tiene año
const periodoDe = p => p.anio_desde ? [p.anio_desde, p.anio_hasta || p.anio_desde] : null;

// "imagenes" llega como lista (o como texto si el campo admite un solo archivo)
function archivosDe(p) {
  return Array.isArray(p.imagenes) ? p.imagenes : (p.imagenes ? [p.imagenes] : []);
}

// Qué muestra cada foto (Frente, Reverso...), o "Vista n" si no se indicó
function caraDe(p, i) {
  return (Array.isArray(p.caras) && p.caras[i]) || (archivosDe(p).length > 1 ? `Vista ${i + 1}` : "Imagen principal");
}

// Foto n.º "archivo" (1 = principal, 2 a 8 = extras). Las páginas piden un tamaño (tercer argumento) que hoy no se usa.
function urlImagen(p, archivo) {
  // shortcut: la consulta de Francisco da la foto entera (hasta 150 KB) sin miniaturas ni caché; pedirle miniaturas si la grilla se pone lenta
  return `${SUPABASE}${p._consulta}?foto=${encodeURIComponent(p.id)}${archivo === "1" ? "" : "&imagen=" + archivo}`;
}

// Precio de una pieza en venta; si no tiene, "Consultar precio"
function formatoPrecio(p) {
  const v = p.precio_usd ?? p.precio;
  return v ? "USD " + Number(v).toLocaleString("es-AR") : p.destino === DESTINO_VENTA ? "Consultar precio" : "";
}

// Para buscar sin importar mayúsculas ni tildes
const normalizar = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Todo el texto de una pieza en el que se puede buscar (incluye términos y sus variantes)
function textoDe(p) {
  return normalizar([p.titulo, p.fecha, p.descripcion, p.inscripciones, p.inventario, p._cat.nombre, p._colec?.nombre,
    ...p._terminos.flatMap(t => [t.nombre, t.codigo, t.variantes]), ...Object.values(p.ficha || {})].join(" "));
}

// Los textos vienen de la base de datos: se escapan antes de insertarlos en la página
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
