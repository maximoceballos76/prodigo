// Consulta pública de solo lectura de las piezas con destino "tienda", para el sitio de Pródigo.
// Es una copia de museum-catalog (de Francisco) con otro filtro. No modifica tablas, permisos ni el bucket:
// lee con la clave de servicio del lado del servidor y al público solo le manda estos campos.
// Se publica con "Verify JWT" desactivado, igual que museum-catalog, para que los visitantes no necesiten clave.
const fields = 'code,category,brand,model,manufacture_date,type,original_number,photo_crop,extra_photos';
const pageSize = 250;
const isCode = value => /^P[0-9]{6}$/.test(value);
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};
const json = (value, status = 200) => Response.json(value, { status, headers });

Deno.serve(async request => {
  if (request.method !== 'GET') return json({ error: 'Método no permitido.' }, 405);
  const params = new URL(request.url).searchParams;
  const photo = params.get('foto');
  const image = params.get('imagen');
  const after = params.get('desde');
  if ((photo !== null && !isCode(photo)) || (after !== null && !isCode(after))) {
    return json({ error: 'Código inválido.' }, 400);
  }
  if (image !== null && (!photo || !/^[2-8]$/.test(image))) return json({ error: 'Número de foto inválido.' }, 400);

  try {
    const root = Deno.env.get('SUPABASE_URL');
    const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const secret = legacy || JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default;
    if (!root || !secret) throw Error('Configuración incompleta');
    const auth = legacy ? { apikey: legacy, Authorization: 'Bearer ' + legacy } : { apikey: secret };
    const query = new URL('rest/v1/inventory_items', root);
    query.searchParams.set('destination', 'eq.tienda');

    if (photo) {
      query.searchParams.set('select', 'photo_path,extra_photos');
      query.searchParams.set('code', 'eq.' + photo);
      const record = await fetch(query, { headers: auth });
      if (!record.ok) throw Error('Error de consulta');
      const [row] = await record.json();
      const storedPath = image ? row?.extra_photos?.[Number(image) - 2] : row?.photo_path;
      if (!storedPath) return json({ error: 'Foto no disponible.' }, 404);
      const path = storedPath.split('/').map(encodeURIComponent).join('/');
      const file = await fetch(new URL('storage/v1/object/authenticated/inventory-photos/' + path, root), { headers: auth });
      if (!file.ok || !file.body) return json({ error: 'Foto no disponible.' }, file.status < 500 ? 404 : 503);
      return new Response(file.body, { headers: { ...headers, 'Content-Type': 'image/jpeg' } });
    }

    query.searchParams.set('select', fields);
    query.searchParams.set('order', 'code.asc');
    query.searchParams.set('limit', String(pageSize));
    if (after) query.searchParams.set('code', 'gt.' + after);
    const result = await fetch(query, { headers: auth });
    if (!result.ok) throw Error('Error de consulta');
    // Al público se le manda cuántas fotos hay, nunca las rutas del bucket privado.
    const items = (await result.json()).map(({ extra_photos, ...item }) => extra_photos?.length
      ? { ...item, photo_count: 1 + extra_photos.length } : item);
    return json({ items, next: items.length ? items.at(-1).code : null });
  } catch {
    return json({ error: 'Catálogo no disponible.' }, 503);
  }
});
