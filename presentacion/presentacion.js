/* Escribir historia — animaciones ligadas al scroll, sin dependencias. Los datos vienen de datos.js (armar.py). */
(() => {
  const D = window.DATOS;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const tramo = (p, a, b) => clamp((p - a) / (b - a));
  const suave = t => t * t * (3 - 2 * t);
  const fmt = n => n.toLocaleString('es-AR');
  const ORO = Math.PI * (3 - Math.sqrt(5)); // ángulo áureo: reparte puntos parejo en un disco
  let semilla = 11; // azar con semilla: la composición es la misma en cada visita
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const mezclar = lista => {
    const b = lista.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  };
  const porCodigo = Object.fromEntries(D.objetos.map(o => [o.c, o]));
  const elemento = (tag, clase, texto) => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
  };
  const miniatura = o => {
    const im = new Image();
    im.src = `img/mini/${o.c}.webp`;
    im.alt = '';
    im.decoding = 'async';
    im.dataset.c = o.c;
    return im;
  };
  const capitalizar = s => s.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  /* Motor: cada escena recibe su avance p (0 a 1) mientras su escenario está fijo en pantalla. */
  const escenas = [];
  const escena = (id, fn) => escenas.push({ el: document.getElementById(id), fn });
  const secciones = $$('main > section');
  const ficha = $('#ficha');
  let fondoActual;

  function mover() {
    const vh = innerHeight;
    for (const e of escenas) {
      const r = e.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      e.fn(clamp(-r.top / Math.max(1, r.height - vh)));
    }
    // El color de fondo lo marca la sección que ocupa el centro de la pantalla.
    const sec = secciones.find(s => { const r = s.getBoundingClientRect(); return r.top <= vh / 2 && r.bottom > vh / 2; });
    if (sec !== fondoActual) {
      fondoActual = sec;
      ficha.hidden = sec?.classList.contains('cierre') ?? false; // en el cierre tapaba la lista de objetos
      document.body.style.setProperty('--fondo', sec?.dataset.fondo || 'var(--papel)');
      document.body.style.setProperty('--tinta', sec?.dataset.tinta || 'var(--tinta-base)');
    }
  }
  let pedido = false;
  const pedir = () => {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(() => { pedido = false; mover(); });
  };

  /* 1. Portada: una ola de objetos entre las dos palabras, que se dispersa al bajar. */
  $('#portada-cifras').textContent = `${fmt(D.total)} objetos · ${D.anios[0]}–${D.anios[1]}`;
  const ola = $('#ola');
  const enOla = mezclar(D.objetos).slice(0, 48).map(o => {
    const im = miniatura(o);
    ola.append(im);
    return { el: im, dx: azar() * 2 - 1, dy: azar() * 2 - 1 };
  });
  const izq = $('.portada-izq'), der = $('.portada-der'), portadaTexto = $('.portada-texto'), deslizar = $('.deslizar');
  let pPortada = 0, fase = 0;

  function dibujarOla() {
    const w = ola.clientWidth, h = ola.clientHeight;
    const disperso = suave(tramo(pPortada, .12, .55));
    enOla.forEach((it, i) => {
      const u = (i / enOla.length + fase) % 1;
      const x = (u - .5) * w + it.dx * disperso * w * .9;
      const y = -Math.sin(u * Math.PI * 2) * h * .34 + it.dy * disperso * h * 1.4;
      const giro = -Math.cos(u * Math.PI * 2) * 8;
      it.el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) rotateY(-32deg) rotate(${giro}deg)`;
      it.el.style.opacity = 1 - disperso;
      it.el.style.zIndex = Math.round(u * 100);
    });
  }

  escena('portada', p => {
    pPortada = p;
    const sale = suave(tramo(p, .08, .45));
    izq.style.transform = `translate(${-sale * 30}vw, -50%)`;
    der.style.transform = `translate(${sale * 30}vw, -50%)`;
    izq.style.opacity = der.style.opacity = 1 - sale;
    const entra = suave(tramo(p, .42, .72));
    portadaTexto.style.opacity = entra;
    portadaTexto.style.transform = `translate(-50%, calc(-50% + ${(1 - entra) * 24}px))`;
    deslizar.style.opacity = 1 - tramo(p, 0, .1);
    dibujarOla();
  });

  if (!quieto) {
    let previo;
    const girar = t => {
      const dt = Math.min(50, t - (previo ?? t));
      previo = t;
      if (pPortada < .6 && $('#portada').getBoundingClientRect().bottom > 0) {
        fase = (fase + dt * .000018) % 1;
        dibujarOla();
      }
      requestAnimationFrame(girar);
    };
    requestAnimationFrame(girar);
  }

  /* Objetos que flotan alrededor: suben a distintas velocidades y vuelven a entrar por abajo. */
  function flotantes(contenedor, cantidad, huecos) {
    const items = [];
    const ubicar = (el, ancho, alto) => {
      let x = azar() * 100;
      if (x > 34 && x < 66 && azar() < .8) x += x < 50 ? -30 : 30; // casi siempre lejos del centro
      Object.assign(el.style, { left: `${x}%`, width: `${ancho}px`, height: `${alto}px`, marginLeft: `${-ancho / 2}px` });
      items.push({ el, y: azar() * 160, vel: .6 + azar() * .9 });
      contenedor.append(el);
    };
    mezclar(D.objetos).slice(0, cantidad).forEach(o => {
      const ancho = 60 + azar() * 70;
      ubicar(miniatura(o), ancho, ancho / o.r);
    });
    for (let i = 0; i < huecos; i++) {
      const ancho = 70 + azar() * 90;
      ubicar(elemento('div', 'hueco'), ancho, ancho * (.7 + azar() * .6));
    }
    return p => items.forEach(it => {
      const y = (((it.y - p * 100 * it.vel) % 160) + 160) % 160 - 30;
      it.el.style.transform = `translateY(${y}vh)`;
    });
  }

  /* 2. El viaje de la máquina */
  const viaje = $('#viaje');
  const flotarViaje = flotantes($('.flotantes', viaje), 18, 9);
  const pasos = $$('.paso', viaje), fotos = $$('.pieza-fotos img', viaje), hitos = $$('.linea li', viaje);
  const avance = $('.linea-avance span', viaje);
  let pasoActual = -1;
  escena('viaje', p => {
    flotarViaje(p * 3);
    const i = Math.min(pasos.length - 1, Math.floor(p * pasos.length));
    if (i !== pasoActual) {
      pasoActual = i;
      const { foto, hito } = pasos[i].dataset;
      pasos.forEach((el, k) => el.classList.toggle('activa', k === i));
      fotos.forEach((el, k) => el.classList.toggle('activa', k === +foto));
      hitos.forEach((el, k) => el.classList.toggle('activa', k === +hito));
    }
    avance.style.width = `${p * 100}%`;
  });

  /* 3. Transición */
  const mundo = $('#mundo');
  const flotarMundo = flotantes($('.flotantes', mundo), 16, 8);
  const mundoTitulo = $('.mundo-titulo');
  escena('mundo', p => {
    flotarMundo(p * 1.5);
    const e = suave(tramo(p, .05, .5));
    mundoTitulo.style.opacity = e * (1 - tramo(p, .85, 1));
    mundoTitulo.style.transform = `translate(-50%, -50%) scale(${.85 + .15 * e})`;
  });

  /* 4. Nombres alrededor de un objeto, y nombres detrás de un objeto */
  const mostrarPieza = (sec, p) => {
    const pieza = $('.nombres-pieza', sec), detalle = $('.nombres-detalle', sec), nota = $('.nota', sec);
    const e = suave(tramo(p, .05, .35));
    pieza.style.opacity = e;
    pieza.style.transform = `translateX(-50%) scale(${.92 + .08 * e})`;
    if (detalle) {
      const f = suave(tramo(p, .3, .55));
      detalle.style.opacity = f;
      detalle.style.transform = `translateY(${(1 - f) * 30}px)`;
    }
    const n = suave(tramo(p, .4, .6));
    nota.style.opacity = n;
    nota.style.transform = `translate(-50%, ${(1 - n) * 16}px)`;
  };
  $$('.nombres').forEach(sec => {
    const arriba = $('.nombre-arriba', sec), abajo = $('.nombre-abajo', sec);
    escena(sec.id, p => {
      const d = p - .5;
      arriba.style.transform = `translateX(calc(-50% + ${-d * 40}vw))`;
      abajo.style.transform = `translateX(calc(-50% + ${d * 40}vw))`;
      mostrarPieza(sec, p);
    });
  });
  $$('.detras').forEach(sec => {
    const nombre = $('.detras-nombre', sec);
    escena(sec.id, p => {
      nombre.style.transform = `translate(calc(-50% + ${(.5 - p) * 50}vw), -50%)`;
      mostrarPieza(sec, p);
    });
  });
  const frase = $('#florida .frase-texto');
  escena('florida', p => {
    const e = suave(tramo(p, .1, .4)) * (1 - suave(tramo(p, .75, 1)));
    frase.style.opacity = e;
    frase.style.transform = `translate(-50%, calc(-50% + ${(1 - e) * 20}px))`;
  });

  /* 5. Marcas: un racimo por marca, con miniaturas en proporción a la cantidad de máquinas. */
  const racimos = $('#marcas .racimos');
  const marcasTexto1 = $('#marcas-texto-1'), marcasTexto2 = $('#marcas .lateral-2');
  marcasTexto1.append('Entre las ', elemento('b', '', fmt(D.maquinas)),
    ' máquinas de escribir del archivo, unas pocas marcas aparecen una y otra vez.');
  const porMiniatura = D.marcas[0][1] / D.objetos.filter(o => o.g === D.marcas[0][0]).length;
  const grupos = D.marcas.map(([nombre, total]) => {
    const cuantas = Math.max(4, Math.round(total / porMiniatura));
    const imgs = D.objetos.filter(o => o.g === nombre).slice(0, cuantas).map(o => {
      const im = miniatura(o);
      racimos.append(im);
      return { el: im, sx: azar(), sy: azar() };
    });
    const rotulo = elemento('p', 'racimo-nombre', capitalizar(nombre));
    rotulo.append(elemento('span', '', `${fmt(total)} máquinas`));
    racimos.append(rotulo);
    return { imgs, rotulo };
  });

  function medirRacimos() {
    const w = racimos.clientWidth, h = racimos.clientHeight, angosto = w < 760;
    const cx = angosto ? w / 2 : w * .64, cy = angosto ? h * .4 : h * .52;
    const R = Math.min(angosto ? w * .25 : w * .22, h * .27);
    const lado = angosto ? 10 : Math.round(clamp(h / 42, 14, 20));
    grupos.forEach((g, k) => {
      const a = -Math.PI / 2 + k * 2 * Math.PI / grupos.length;
      const gx = cx + R * Math.cos(a), gy = cy + R * Math.sin(a);
      g.imgs.forEach((it, j) => {
        const r = lado * .62 * Math.sqrt(j), t = j * ORO;
        Object.assign(it, { tx: gx + r * Math.cos(t) - lado / 2, ty: gy + r * Math.sin(t) - lado / 2, ox: it.sx * w, oy: it.sy * h });
        it.el.style.width = it.el.style.height = `${lado}px`;
      });
      const radio = lado * .62 * Math.sqrt(g.imgs.length) + lado;
      g.rotulo.style.transform = `translate(${gx + (radio + 20) * Math.cos(a)}px, ${gy + (radio + 16) * Math.sin(a)}px) translate(-50%, -50%)`;
    });
  }

  escena('marcas', p => {
    const e = suave(tramo(p, .05, .45)), segunda = suave(tramo(p, .55, .7));
    grupos.forEach((g, k) => {
      const atenuar = k === 0 ? 1 : 1 - .7 * segunda; // en el segundo texto se destaca Olivetti
      g.imgs.forEach(it => {
        it.el.style.transform = `translate(${it.ox + (it.tx - it.ox) * e}px, ${it.oy + (it.ty - it.oy) * e}px)`;
        it.el.style.opacity = (.25 + .75 * e) * atenuar;
      });
      g.rotulo.style.opacity = tramo(p, .35, .5) * atenuar;
    });
    marcasTexto1.style.opacity = 1 - segunda;
    marcasTexto2.style.opacity = segunda;
  });

  /* 6. Fondos: todas las miniaturas forman una esfera que gira con el scroll. */
  const esfera = $('#fondos .esfera');
  const enEsfera = mezclar(D.objetos).map((o, j, todos) => {
    const im = miniatura(o);
    esfera.append(im);
    const rho = Math.sqrt((j + .5) / todos.length);
    return { el: im, sx: azar(), sy: azar(), rho, t: j * ORO, z: Math.sqrt(1 - rho * rho) };
  });
  const proporcion = D.enColecciones / D.total, decimos = Math.round(proporcion * 10);
  const prefijo = proporcion < decimos / 10 ? 'Casi ' : proporcion > decimos / 10 ? 'Más de ' : '';
  $('#fondos-texto').append(prefijo, elemento('b', '', `${decimos} de cada 10`),
    ` objetos del archivo (${fmt(D.enColecciones)} de ${fmt(D.total)}) pertenecen a dos fondos: la Colección Underwood y la Colección Bixio.`);
  const NOMBRES = {
    'Máquina de escribir': 'Máquinas de escribir', 'Fotografía': 'Fotografías', 'Postal': 'Postales', 'Libro': 'Libros',
    'Graficas': 'Gráficas', 'Otros tipos de máquinas': 'Otras máquinas', 'Otro material de fotografía o arte': 'Material de fotografía o arte',
  };
  const lista = $('#categorias');
  D.categorias.forEach(([nombre, total]) => {
    const li = elemento('li', '', NOMBRES[nombre] || nombre);
    li.append(elemento('span', '', fmt(total)));
    lista.append(li);
  });
  let esferaGeo = {};

  function medirEsfera() {
    const w = esfera.clientWidth, h = esfera.clientHeight, angosto = w < 760;
    esferaGeo = { w, h, cx: angosto ? w / 2 : w * .53, cy: angosto ? h * .55 : h / 2, R: Math.min(angosto ? w * .38 : w * .17, h * .34) };
    const lado = angosto ? 12 : 18;
    enEsfera.forEach(it => {
      it.lado = lado * (.55 + .75 * it.z);
      it.el.style.width = it.el.style.height = `${it.lado}px`;
      it.el.style.zIndex = Math.round(it.z * 100);
    });
  }

  escena('fondos', p => {
    const { w, h, cx, cy, R } = esferaGeo;
    const e = suave(tramo(p, .05, .5)), giro = p * 1.6;
    enEsfera.forEach(it => {
      const x = cx + R * it.rho * Math.cos(it.t + giro) - it.lado / 2, y = cy + R * it.rho * Math.sin(it.t + giro) - it.lado / 2;
      it.el.style.transform = `translate(${it.sx * w + (x - it.sx * w) * e}px, ${it.sy * h + (y - it.sy * h) * e}px)`;
      it.el.style.opacity = (.35 + .65 * it.z) * (.3 + .7 * e);
    });
    const visibles = Math.round(tramo(p, .4, .75) * lista.children.length);
    [...lista.children].forEach((li, k) => li.classList.toggle('visible', k < visibles));
  });

  /* 7. Lo pendiente: un cuadrado por objeto; se llenan los que ya tienen notas de investigación. */
  const lienzo = $('#pendientes canvas'), ctx = lienzo.getContext('2d');
  $('#pendientes-texto').append('Cada objeto guarda una historia. Hoy, ', elemento('b', '', fmt(D.conNotas)),
    ` tienen notas de investigación; los otros ${fmt(D.total - D.conNotas)} todavía esperan la suya.`);
  const puntos = Array.from({ length: D.total }, (_, j) => ({ sx: azar(), sy: azar(), rho: Math.sqrt((j + .5) / D.total), t: j * ORO, rango: Infinity }));
  mezclar(puntos).slice(0, D.conNotas).forEach((pt, k) => { pt.rango = k; });
  let nube = {};

  function medirNube() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = lienzo.clientWidth, h = lienzo.clientHeight, angosto = w < 760;
    lienzo.width = w * dpr;
    lienzo.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const R = Math.min(angosto ? w * .42 : w * .21, h * .36);
    nube = { w, h, R, cx: angosto ? w / 2 : w * .67, cy: angosto ? h * .4 : h / 2, lado: Math.max(3, R * Math.sqrt(Math.PI / D.total) * .78) };
  }

  escena('pendientes', p => {
    const { w, h, R, cx, cy, lado } = nube;
    const e = suave(tramo(p, .05, .45)), llenos = tramo(p, .45, .8) * D.conNotas;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ctx.strokeStyle = getComputedStyle(document.body).color;
    ctx.lineWidth = 1;
    for (const pt of puntos) {
      const x = cx + R * pt.rho * Math.cos(pt.t), y = cy + R * pt.rho * Math.sin(pt.t);
      const px = pt.sx * w + (x - pt.sx * w) * e - lado / 2, py = pt.sy * h + (y - pt.sy * h) * e - lado / 2;
      if (pt.rango < llenos) {
        ctx.globalAlpha = 1;
        ctx.fillRect(px, py, lado, lado);
      } else {
        ctx.globalAlpha = .3;
        ctx.strokeRect(px + .5, py + .5, lado - 1, lado - 1);
      }
    }
    ctx.globalAlpha = 1;
  });

  /* 8. Cierre: la palabra que cambia */
  if (!quieto) {
    const palabras = ['social', 'tecnológica', 'económica', 'comercial', 'personal'];
    const giratoria = $('#giratoria');
    let k = 0;
    setInterval(() => {
      giratoria.style.opacity = 0;
      setTimeout(() => { k = (k + 1) % palabras.length; giratoria.textContent = palabras[k]; giratoria.style.opacity = 1; }, 350);
    }, 2200);
  }

  /* Ficha: al hacer clic en una miniatura se muestra qué objeto es. */
  document.addEventListener('click', ev => {
    const o = porCodigo[ev.target.closest?.('img[data-c]')?.dataset.c];
    if (!o) return;
    ficha.replaceChildren(elemento('b', '', o.t), `${o.a ? `${o.a} · ` : ''}Inv. ${o.c}`);
  });

  const medir = () => { medirRacimos(); medirEsfera(); medirNube(); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', () => { medir(); mover(); dibujarOla(); });
  medir();
  mover();
  dibujarOla();
})();
