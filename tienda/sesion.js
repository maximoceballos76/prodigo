// Sesión de editores y administradores, compartida por cargar.html y admin.html.
// Sin base de datos conectada (ver api.js) no hay cuentas: se entra sin contraseña y nada se guarda.
// Al conectar la base nueva, ingresar() y sesionVigente() tienen que validar contra el servidor.
const CLAVE_SESION = "prodigo-sesion";

function recordarSesion(s) {
  try { s ? localStorage.setItem(CLAVE_SESION, JSON.stringify(s)) : localStorage.removeItem(CLAVE_SESION); } catch (_) {}
}

const SESION_DEMO = { nombre: "Demostración" };
document.body.insertAdjacentHTML("afterbegin",
  `<p class="aviso-demo">Versión de demostración: podés recorrer el panel y el formulario, pero los cambios no se guardan.</p>`);

async function ingresar() { return SESION_DEMO; }

async function sesionVigente() { return SESION_DEMO; }
