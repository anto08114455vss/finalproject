const KEY = 'libros_v1', WA = '51902684010', CLAVE = 'admin123';
const SEED = [
    { id: 1, t: 'El Imperio de los Incas', a: 'R. Quispe', c: 'Perú', p: 59.9, s: 12, i: 'media/libro1.jpg' },
    { id: 2, t: 'Independencia del Perú', a: 'M. Paredes', c: 'Perú', p: 49.9, s: 8, i: 'media/libro2.jpg' },
    { id: 3, t: 'Roma: auge y caída', a: 'L. Valerio', c: 'Antigua', p: 69.9, s: 10, i: 'media/libro3.jpg' },
    { id: 4, t: 'Egipto, tierra de faraones', a: 'A. Nasser', c: 'Antigua', p: 64.5, s: 7, i: 'media/libro4.svg' },
    { id: 5, t: 'La Primera Guerra Mundial', a: 'H. Brandt', c: 'Mundial', p: 74.9, s: 9, i: 'media/libro5.jpg' },
    { id: 6, t: 'La Guerra del Pacífico', a: 'C. Salazar', c: 'Perú', p: 54.9, s: 11, i: 'media/libro6.jpg' },
    { id: 7, t: 'La Revolución Francesa', a: 'J. Moreau', c: 'Mundial', p: 62, s: 6, i: 'media/libro7.svg' },
    { id: 8, t: 'Moche y Chimú', a: 'E. Castillo', c: 'Perú', p: 57.5, s: 5, i: 'media/libro8.jpg' },
    { id: 9, t: 'Sapiens: De animales a dioses', a: 'Yuval Noah Harari', c: 'Mundial', p: 79.9, s: 15, i: 'https://covers.openlibrary.org/b/isbn/9788499926223-M.jpg' },
    { id: 10, t: 'Historia del Perú', a: 'Jorge Basadre Grohmann', c: 'Perú', p: 89.9, s: 6, i: 'https://covers.openlibrary.org/b/isbn/9788476302378-M.jpg' },
    { id: 11, t: 'Los comentarios reales de los Incas', a: 'Inca Garcilaso de la Vega', c: 'Perú', p: 55.0, s: 9, i: 'https://covers.openlibrary.org/b/isbn/9788437604183-M.jpg' },
    { id: 12, t: 'Breve historia del mundo', a: 'Ernst H. Gombrich', c: 'Mundial', p: 52.9, s: 11, i: 'https://covers.openlibrary.org/b/isbn/9788484325246-M.jpg' },
    { id: 13, t: 'La conquista del Perú', a: 'William H. Prescott', c: 'Perú', p: 68.0, s: 7, i: 'https://covers.openlibrary.org/b/isbn/9788420672113-M.jpg' },
    { id: 14, t: 'El arte de la guerra', a: 'Sun Tzu', c: 'Antigua', p: 39.9, s: 20, i: 'https://covers.openlibrary.org/b/isbn/9788497597777-M.jpg' },
    { id: 15, t: 'Civilizaciones perdidas de los Andes', a: 'María Rostworowski', c: 'Perú', p: 61.5, s: 8, i: 'https://covers.openlibrary.org/b/isbn/9789972510434-M.jpg' },
    { id: 16, t: 'La caída del Imperio Romano', a: 'Peter Heather', c: 'Antigua', p: 72.0, s: 5, i: 'https://covers.openlibrary.org/b/isbn/9788498923315-M.jpg' },
    { id: 17, t: 'La Segunda Guerra Mundial', a: 'Antony Beevor', c: 'Mundial', p: 84.9, s: 10, i: 'https://covers.openlibrary.org/b/isbn/9780670887934-M.jpg' },
    { id: 18, t: 'Alejandro Magno y el mundo helenístico', a: 'Pierre Briant', c: 'Antigua', p: 66.0, s: 6, i: 'https://covers.openlibrary.org/b/isbn/9780520219823-M.jpg' }];
const $ = s => document.querySelector(s);
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || SEED } catch (e) { return SEED } };
const save = b => { try { localStorage.setItem(KEY, JSON.stringify(b)) } catch (e) { } };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const normalizarUrlImagen = url => {
    let u = String(url || '').trim();
    if (!u) return '';
    if (u.startsWith('data:image/') || u.startsWith('media/') || u.startsWith('/')) return u;
    const driveFile = u.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (driveFile) return `https://lh3.googleusercontent.com/d/${driveFile[1]}`;
    const driveOpen = u.match(/drive\.google\.com\/(?:open|uc)\?.*id=([a-zA-Z0-9_-]+)/);
    if (driveOpen) return `https://lh3.googleusercontent.com/d/${driveOpen[1]}`;
    if (!/^https?:\/\//i.test(u) && /^[\w.-]+\.[a-z]{2,}/i.test(u)) u = 'https://' + u;
    return u;
};
const cover = b => {
    let h = 0; for (const ch of b.t) h = (h * 31 + ch.charCodeAt(0)) % 360;
    const imgUrl = normalizarUrlImagen(b.i);
    return `<div class="cover" style="background-color:hsl(${h},45%,28%)"><span class="cover-title">${esc(b.t)}</span>${imgUrl ? `<img src="${esc(imgUrl)}" alt="${esc(b.t)}" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</div>`
};
const card = b => `<article class="card">${cover(b)}<div class="info"><strong>${esc(b.t)}</strong><small>${esc(b.a)} · ${esc(b.c)}</small><span class="price">S/ ${(+b.p).toFixed(2)}</span><small>${b.s > 0 ? 'Stock: ' + b.s : 'Agotado'}</small><a class="btn" target="_blank" href="https://wa.me/${WA}?text=${encodeURIComponent('¡Hola! 👋 Estoy interesado en el siguiente libro:\n\n📖 *' + b.t + '*\n✍️ Autor: ' + b.a + '\n💰 Precio: S/ ' + (+b.p).toFixed(2) + '\n\n¿Está disponible? Me gustaría comprarlo 😊')}">Pedir por WhatsApp</a></div></article>`;

const pg = document.body.dataset.p;
const P = [['index', 'Inicio'], ['nosotros', 'Nosotros'], ['catalogo', 'Catálogo'], ['multimedia', 'Multimedia'], ['contacto', 'Contacto']];
$('header').innerHTML = `<nav><a class="brand" href="index.html"><img src="media/logo-192.png" alt="Logo de Crónicas &amp; Pergaminos" width="44" height="44"><b>Crónicas &amp; Pergaminos</b></a>${P.map(([f, n]) => `<a href="${f}.html" class="${f == pg ? 'on' : ''}">${n}</a>`).join('')}</nav>`;
$('footer').innerHTML = `
<p>© 2026 Crónicas &amp; Pergaminos · Piura, Perú</p>
<p style="display:flex;align-items:center;justify-content:center;gap:18px;flex-wrap:wrap">
  <a href="https://www.facebook.com/PlanetadeLibrosPeru/" target="_blank" title="Facebook" style="color:#f3e6c8;display:inline-flex;align-items:center;transition:opacity .2s" onmouseover="this.style.opacity='.6'" onmouseout="this.style.opacity='1'">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3l-.5 3H13v6.8c4.56-.93 8-4.96 8-9.8z"/></svg>
  </a>
  <a href="https://www.instagram.com/cro_ypergaminos?cnvx=MnZwYzRsNTc0d29w" target="_blank" title="Instagram" style="color:#f3e6c8;display:inline-flex;align-items:center;transition:opacity .2s" onmouseover="this.style.opacity='.6'" onmouseout="this.style.opacity='1'">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.334 3.608 1.308.975.975 1.246 2.242 1.308 3.608.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.062 1.366-.333 2.633-1.308 3.608-.975.975-2.242 1.246-3.608 1.308-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.062-2.633-.333-3.608-1.308C2.497 19.483 2.226 18.216 2.164 16.85 2.106 15.584 2.094 15.204 2.094 12s.012-3.584.07-4.85C2.226 5.784 2.497 4.517 3.472 3.542c.975-.975 2.242-1.246 3.608-1.308C8.416 2.175 8.796 2.163 12 2.163zm0-2.163C8.741 0 8.332.014 7.052.072 5.197.157 3.355.673 2.014 2.014.673 3.355.157 5.197.072 7.052.014 8.332 0 8.741 0 12c0 3.259.014 3.668.072 4.948.085 1.855.601 3.697 1.942 5.038 1.341 1.341 3.183 1.857 5.038 1.942C8.332 23.986 8.741 24 12 24s3.668-.014 4.948-.072c1.855-.085 3.697-.601 5.038-1.942 1.341-1.341 1.857-3.183 1.942-5.038C23.986 15.668 24 15.259 24 12s-.014-3.668-.072-4.948c-.085-1.855-.601-3.697-1.942-5.038C20.645.673 18.803.157 16.948.072 15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
  </a>
  <a href="https://www.tiktok.com/@planetadelibrospe" target="_blank" title="TikTok" style="color:#f3e6c8;display:inline-flex;align-items:center;transition:opacity .2s" onmouseover="this.style.opacity='.6'" onmouseout="this.style.opacity='1'">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.75a8.26 8.26 0 0 0 4.83 1.55V6.86a4.85 4.85 0 0 1-1.06-.17z"/></svg>
  </a>
  <a href="https://wa.me/${WA}" target="_blank" title="WhatsApp" style="color:#f3e6c8;display:inline-flex;align-items:center;transition:opacity .2s" onmouseover="this.style.opacity='.6'" onmouseout="this.style.opacity='1'">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
  </a>
  <span style="color:#666;margin:0 4px">·</span>
  <a href="admin.html" style="color:#f3e6c8;font-size:.8rem;opacity:.6">Admin</a>
</p>`;

if (pg == 'index') $('#dest').innerHTML = load().slice(0, 4).map(card).join('');

if (pg == 'catalogo') {
    const f = () => {
        const q = $('#q').value.toLowerCase(), c = $('#cat').value;
        $('#lista').innerHTML = load().filter(b => (!c || b.c == c) && (b.t + b.a).toLowerCase().includes(q)).map(card).join('') || '<p>Sin resultados.</p>'
    };
    $('#q').oninput = $('#cat').onchange = f; f()
}

if (pg == 'admin') {
    const K = ['t', 'a', 'c', 'p', 's', 'i'];
    const ok = () => sessionStorage.getItem('adm') == '1';
    const actualizarPreview = raw => {
        const box = $('#f_preview_box'), img = $('#f_preview'), msg = $('#f_preview_msg');
        const url = normalizarUrlImagen(raw);
        if (!url) { box.hidden = true; img.removeAttribute('src'); msg.textContent = ''; return; }
        box.hidden = false;
        msg.textContent = 'Cargando imagen…';
        msg.style.color = '#666';
        img.onload = () => { msg.textContent = '✅ Imagen lista para mostrar'; msg.style.color = '#155724'; };
        img.onerror = () => { msg.textContent = '❌ No se pudo cargar esta URL (prueba otra o sube una imagen)'; msg.style.color = '#721c24'; };
        img.src = url;
    };
    const tabla = () => { $('#filas').innerHTML = load().map(b => `<tr><td>${esc(b.t)}</td><td>${esc(b.c)}</td><td>S/ ${(+b.p).toFixed(2)}</td><td>${b.s}</td><td><button class="btn sec" data-e="${b.id}">Editar</button> <button class="btn sec" data-d="${b.id}">Borrar</button></td></tr>`).join('') };
    const vista = () => {
        $('#login').hidden = ok(); $('#panel').hidden = !ok();
        if (ok()) { tabla(); cargarMensajes(); }
    };
    $('#entrar').onclick = () => { if ($('#clave').value == CLAVE) { sessionStorage.setItem('adm', '1'); vista() } else alert('Clave incorrecta') };
    $('#salir').onclick = () => { sessionStorage.removeItem('adm'); vista() };
    $('#f_i').addEventListener('input', e => actualizarPreview(e.target.value));
    $('#f_file').addEventListener('change', e => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            const img = new Image();
            img.onload = () => {
                const max = 420, ratio = Math.min(1, max / Math.max(img.width, img.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * ratio);
                canvas.height = Math.round(img.height * ratio);
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
                $('#f_i').value = dataUrl;
                actualizarPreview(dataUrl);
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    });
    $('#filas').onclick = e => {
        const d = e.target.dataset, l = load();
        if (d.d && confirm('¿Eliminar este libro?')) { save(l.filter(b => b.id != d.d)); tabla() }
        if (d.e) {
            const b = l.find(x => x.id == d.e);
            K.forEach(k => $('#f_' + k).value = b[k] || '');
            $('#f_id').value = b.id;
            actualizarPreview(b.i || '');
            scrollTo(0, 0);
        }
    };
    $('#form').onsubmit = e => {
        e.preventDefault(); const l = load(), id = +$('#f_id').value, b = { id: id || Date.now() };
        K.forEach(k => b[k] = $('#f_' + k).value.trim());
        b.i = normalizarUrlImagen(b.i);
        b.p = +b.p; b.s = +b.s;
        save(id ? l.map(x => x.id == id ? b : x) : [...l, b]);
        e.target.reset(); $('#f_id').value = ''; actualizarPreview(''); tabla();
    };

    // ── Mensajes de contacto ──────────────────────────────────
    const MSG_API = (location.hostname === 'localhost' && location.pathname.includes('/libreria-historia'))
        ? 'mensajes.php'
        : '/api/mensajes';
    let mensajesCache = [];
    let filtroMsg = 'todos';

    document.querySelectorAll('.msg-filter').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.msg-filter').forEach(b => b.classList.remove('on'));
            btn.classList.add('on');
            filtroMsg = btn.dataset.filtro;
            renderMensajes();
        });
    });
    $('#btn_refrescar_msg').addEventListener('click', () => cargarMensajes());

    function renderMensajes() {
        const noLeidos = mensajesCache.filter(m => !m.leido).length;
        const badge = $('#badge_msg');
        if (noLeidos > 0) { badge.style.display = 'inline'; badge.textContent = noLeidos + ' nuevo' + (noLeidos > 1 ? 's' : ''); }
        else { badge.style.display = 'none'; }

        const lista = mensajesCache.filter(m => {
            if (filtroMsg === 'noleidos') return !m.leido;
            if (filtroMsg === 'respondidos') return Array.isArray(m.respuestas) && m.respuestas.length > 0;
            return true;
        });

        if (!lista.length) {
            $('#lista_msg').innerHTML = `<p style="color:#888">${mensajesCache.length ? 'No hay mensajes en esta categoría.' : 'No hay mensajes aún.'}</p>`;
            return;
        }
        $('#lista_msg').innerHTML = lista.map(m => {
            const resps = Array.isArray(m.respuestas) ? m.respuestas : [];
            const respHtml = resps.length ? `<div class="reply-history">${resps.map(r => `<div class="reply-item"><strong>↩️ Respuesta enviada</strong> <small style="color:#555">(${esc(r.fecha || '')})</small><div style="white-space:pre-wrap;margin-top:4px">${esc(r.texto)}</div></div>`).join('')}</div>` : '';
            return `
            <div class="box" style="margin-bottom:12px;border-left:4px solid ${m.leido ? (resps.length ? '#2e7d32' : '#ccc') : '#e74c3c'};padding:14px 18px">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap">
                <div>
                  <strong>${esc(m.nombre)}</strong>
                  ${m.leido ? '' : '<span style="background:#e74c3c;color:#fff;border-radius:10px;font-size:11px;padding:1px 8px;margin-left:6px">Nuevo</span>'}
                  ${resps.length ? '<span style="background:#2e7d32;color:#fff;border-radius:10px;font-size:11px;padding:1px 8px;margin-left:6px">Respondido</span>' : ''}
                  <br><small style="color:#888">${esc(m.correo)} · ${esc(m.fecha)}</small>
                </div>
                <div style="display:flex;gap:6px;flex-shrink:0;flex-wrap:wrap">
                  <button type="button" class="btn sec" style="font-size:13px;padding:4px 10px" onclick="toggleReply('${esc(m.id)}')">✉️ Responder</button>
                  ${!m.leido ? `<button type="button" class="btn sec" style="font-size:13px;padding:4px 10px" onclick="marcarLeido('${esc(m.id)}')">Marcar leído</button>` : ''}
                  <button type="button" class="btn sec" style="font-size:13px;padding:4px 10px;background:#c0392b;color:#fff" onclick="borrarMsg('${esc(m.id)}')">Borrar</button>
                </div>
              </div>
              <p style="margin:10px 0 0;white-space:pre-wrap">${esc(m.mensaje)}</p>
              ${respHtml}
              <div id="reply_box_${esc(m.id)}" class="reply-box" hidden>
                <textarea id="reply_txt_${esc(m.id)}" rows="3" placeholder="Escribe tu respuesta para ${esc(m.nombre)} (${esc(m.correo)})…"></textarea>
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                  <button type="button" class="btn" id="reply_btn_${esc(m.id)}" style="font-size:13px;padding:6px 14px" onclick="enviarRespuesta('${esc(m.id)}')">Enviar respuesta por correo</button>
                  <button type="button" class="btn sec" style="font-size:13px;padding:6px 12px" onclick="toggleReply('${esc(m.id)}')">Cancelar</button>
                  <span id="reply_status_${esc(m.id)}" style="font-size:13px"></span>
                </div>
              </div>
            </div>`;
        }).join('');
    }

    function cargarMensajes() {
        fetch(`${MSG_API}?accion=listar`)
            .then(r => r.json())
            .then(msgs => {
                mensajesCache = Array.isArray(msgs) ? msgs : [];
                renderMensajes();
            })
            .catch(() => { $('#lista_msg').innerHTML = '<p style="color:#c00">No se pudo conectar con el servidor.</p>'; });
    }

    window.toggleReply = id => {
        const box = document.getElementById(`reply_box_${id}`);
        if (!box) return;
        box.hidden = !box.hidden;
        if (!box.hidden) document.getElementById(`reply_txt_${id}`)?.focus();
    };

    window.enviarRespuesta = id => {
        const m = mensajesCache.find(x => String(x.id) === String(id));
        const txt = document.getElementById(`reply_txt_${id}`);
        const btn = document.getElementById(`reply_btn_${id}`);
        const st = document.getElementById(`reply_status_${id}`);
        if (!m || !txt) return;
        const respuesta = txt.value.trim();
        if (!respuesta) { st.style.color = '#c00'; st.textContent = 'Escribe una respuesta primero.'; return; }

        btn.disabled = true;
        btn.textContent = 'Enviando…';
        st.textContent = '';

        fetch(`${MSG_API}?accion=responder`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: m.id,
                correo: m.correo,
                nombre: m.nombre,
                asunto: 'Re: Tu consulta en Crónicas & Pergaminos',
                respuesta,
            }),
        })
            .then(r => r.json())
            .then(d => {
                if (d.ok) {
                    st.style.color = '#155724';
                    st.textContent = '✅ ' + d.msg;
                    setTimeout(() => cargarMensajes(), 600);
                } else {
                    st.style.color = '#c00';
                    st.textContent = '❌ ' + (d.msg || 'Error al enviar.');
                    btn.disabled = false;
                    btn.textContent = 'Enviar respuesta por correo';
                }
            })
            .catch(() => {
                st.style.color = '#c00';
                st.textContent = '❌ Error de conexión al enviar.';
                btn.disabled = false;
                btn.textContent = 'Enviar respuesta por correo';
            });
    };

    window.marcarLeido = id => {
        fetch(`${MSG_API}?accion=leer&id=${encodeURIComponent(id)}`)
            .then(() => cargarMensajes());
    };
    window.borrarMsg = id => {
        if (confirm('¿Eliminar este mensaje?'))
            fetch(`${MSG_API}?accion=borrar&id=${encodeURIComponent(id)}`)
                .then(() => cargarMensajes());
    };
    vista();
}
