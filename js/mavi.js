(() => {
    'use strict';

    const motor = window.MAVIConversacion;
    const temas = window.MAVIMenu;
    if (!motor || !temas || !window.MAVIGuias) return;

    const $ = selector => document.querySelector(selector);
    const pagina = /^([a-z]+)\.html$/i.exec(location.pathname.split('/').at(-1) || '')?.[1] || 'index';
    const paginas = { index: 'Inicio', servicios: 'Servicios', nosotros: 'Nosotros', proceso: 'Proceso', cotizacion: 'Cotización', contacto: 'Contacto', reclamaciones: 'Libro de Reclamaciones' };
    const key = 'mv-mavi-sesion-v1';
    const interno = new Set(motor.accionesInternas);
    const formatos = new Set(['m²', 'm lineal', 'metro lineal', 'punto', 'und.', 'unidad', 'visita']);
    const monedas = nuevo => Number(nuevo).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const slug = valor => typeof valor === 'string' && /^[a-z0-9-]{1,48}$/i.test(valor) ? valor : undefined;
    const positivo = (valor, max = 10000000) => Number.isFinite(valor) && valor > 0 && valor <= max ? valor : undefined;
    const empresa = new Set(['Albañilería y Obra Civil', 'Pintura y Acabados', 'Carpintería', 'Electricidad e Iluminación', 'Vidriería y Ventanería', 'Diseño de Interiores', 'Mobiliario personalizado', 'Obras menores', 'Mantenimiento']);
    const categorias = new Set(['Baño', 'Cocina', 'Dormitorio', 'Sala', 'Oficina', 'Otro ambiente']);
    const trabajos = new Set(['Pintar paredes', 'Renovar piso', 'Añadir un armario', 'Mueble de cocina', 'Mejorar la distribución', 'Mejorar la iluminación', 'Cambiar una ventana', 'Revisar humedad', 'Reparar o adecuar']);
    const acabados = new Set(['Tonos claros', 'Pintura lavable', 'Cerámico', 'Laminado']);
    const listaSegura = (lista, validos) => Array.isArray(lista) ? [...new Set(lista.filter(valor => validos.has(valor)))].slice(0, 10) : [];
    function dimensiones(datos) {
        const medidas = ['largo', 'ancho', 'alto'].flatMap(eje => positivo(datos?.[eje], 100) ? [[eje, datos[eje]]] : []);
        if (datos?.aberturas === 0 || positivo(datos?.aberturas, 2000)) medidas.push(['aberturas', datos.aberturas]);
        return medidas.length ? Object.fromEntries(medidas) : undefined;
    }

    function limpiarEstimador(datos) {
        const servicio = empresa.has(datos?.servicio) ? datos.servicio : undefined;
        return { servicio, id: slug(datos?.id), cantidad: positivo(datos?.cantidad), unidad: formatos.has(datos?.unidad) ? datos.unidad : undefined, medidas: dimensiones(datos?.medidas) };
    }

    function guardarPropuesta(datos, tipo) {
        const p = datos || {};
        if (tipo === 'cotizar') {
            return {
                ambiente: categorias.has(p.ambiente) ? p.ambiente : undefined,
                proyecto: 'Remodelación', medidas: dimensiones(p.medidas), monto: positivo(p.monto),
                trabajos: listaSegura(p.trabajos, trabajos), servicios: listaSegura(p.servicios, empresa), materiales: listaSegura(p.materiales, acabados)
            };
        }
        const superficies = ['piso', 'techo', 'fondo', 'frente', 'lateral', 'derecha'];
        const opciones = Object.fromEntries(superficies.flatMap(id => {
            const acabado = p.acabados?.[id];
            if (typeof acabado?.trabajo !== 'string') return [];
            const [servicio, nombre, tercero] = acabado.trabajo.split('/');
            if (!empresa.has(servicio) || !slug(nombre) || tercero !== undefined) return [];
            const color = /^#[0-9a-f]{6}$/i.test(acabado.color || '') ? acabado.color : undefined;
            return [[id, { trabajo: `${servicio}/${nombre}`, color, incluir: acabado.incluir === true }]];
        }));
        return { categoria: categorias.has(p.categoria) ? p.categoria : undefined, medidas: dimensiones(p.medidas),
            modelo: ['bano', 'cocina', 'dormitorio', 'personalizado'].includes(p.modelo) ? p.modelo : undefined,
            objetos: Array.isArray(p.objetos) ? p.objetos.filter(slug).slice(0, 12) : [], acabados: opciones,
            preferencia: ['practica', 'minimalista', 'almacenamiento'].includes(p.preferencia) ? p.preferencia : undefined };
    }

    function limpiarTarea(tarea) {
        if (!Object.hasOwn(paginas, tarea?.pagina)) return null;
        const { accion, pagina, datos = {} } = tarea;
        let datosSeguros;
        switch (accion) {
            case 'estimar': datosSeguros = limpiarEstimador(datos); break;
            case 'detalle-servicio': datosSeguros = { servicio: empresa.has(datos.servicio) ? datos.servicio : undefined }; break;
            case 'plan-seccion': datosSeguros = { panel: slug(datos.panel) }; break;
            case 'guia': datosSeguros = { ...limpiarEstimador(datos), id: slug(datos.id), idTrabajo: slug(datos.idTrabajo), indice: Number.isInteger(datos.indice) && datos.indice >= 0 && datos.indice < 12 ? datos.indice : undefined }; break;
            case 'comparar': datosSeguros = { opciones: Array.isArray(datos.opciones) ? datos.opciones.slice(0, 4).map(limpiarEstimador) : [], cantidad: positivo(datos.cantidad), unidad: formatos.has(datos.unidad) ? datos.unidad : undefined }; break;
            case 'diseno': case 'cotizar': datosSeguros = { propuesta: guardarPropuesta(datos.propuesta, accion), modo: datos.modo === 'actualizar' ? 'actualizar' : 'crear' }; break;
            case 'organizar': datosSeguros = { monto: positivo(datos.monto) }; break;
            case 'revisar': datosSeguros = {}; break;
            case 'visor': datosSeguros = { operacion: slug(datos.operacion) }; break;
            default: return null;
        }
        return { pagina, accion, datos: datosSeguros };
    }

    function leerSesion() {
        try { return JSON.parse(sessionStorage.getItem(key) || '{}') || {}; }
        catch { return {}; }
    }

    const anterior = leerSesion();
    let estado = motor.persistir?.(anterior.estado) || {};
    let pendiente = limpiarTarea(anterior.pendiente);
    let guiaAnterior = limpiarTarea(anterior.guia);
    let confirmacion = null;
    let iniciado = false;
    let expandido = false;
    let accesoActivo = null;
    let firmaContexto = '';
    let pantalla = null;
    let servicioGaleria = null;
    let tarjetaActiva = null;
    const anteriores = [];
    const temasActualizables = new Set(['estimador-medidas', 'estimador-importe', 'estimador-materiales', 'estimador-plazo',
        'plano-costos', 'plano-bloqueo', 'etapas-resultado', 'propuesta-actual']);
    let iaDisponible = null;
    let preguntaPendienteIA = '';
    let consultaIA = null;

    function guardar() {
        try { sessionStorage.setItem(key, JSON.stringify({ estado: motor.persistir?.(estado), pendiente, guia: guiaAnterior })); }
        catch { /* El asistente funciona con los datos de la página actual. */ }
    }

    const plantilla = document.createElement('template');
    plantilla.innerHTML = `
        <div class="mavi-raiz" id="mavi-raiz">
            <div id="mavi-panel" class="mavi-panel" role="region" aria-labelledby="mavi-titulo" tabindex="-1" hidden>
                <div class="mavi-cabecera"><img class="mavi-avatar" src="img/mavi.svg" alt="" width="38" height="38"><div class="mavi-identidad"><strong id="mavi-titulo">MAVI</strong><span class="mavi-contexto" id="mavi-contexto"></span></div>
                    <div class="mavi-controles"><button type="button" data-mavi-accion="cerrar" aria-label="Cerrar MAVI" title="Cerrar">×</button></div>
                </div>
                <div class="mavi-contenido">
                    <div class="mavi-log" role="log" aria-live="polite" aria-relevant="additions" aria-label="Orientación de MAVI">
                        <details class="mavi-ia" hidden>
                            <summary>Más orientación sobre este tema</summary>
                            <p>Esta consulta comparte la pregunta seleccionada y la sección del sitio con Google Gemini.</p>
                            <button id="mavi-consultar-gemini" type="button">Consultar a Gemini</button>
                            <p class="mavi-ia-estado" role="status"></p>
                        </details>
                    </div>
                    <div class="mavi-opciones" aria-label="Elige cómo continuar" role="group"></div>
                </div>
                <div class="mavi-pie"><button type="button" data-mavi-accion="atras" hidden>Volver</button><button type="button" data-mavi-accion="menu">Ayuda de esta sección</button><button type="button" data-mavi-accion="navegar">Ir a otra sección</button></div>
            </div>
            <section class="mavi-guia" aria-label="Guía de MAVI" hidden>
                <div class="mavi-guia-cabecera"><strong data-guia-titulo></strong><small data-guia-progreso></small></div><p data-guia-texto role="status" aria-live="polite"></p>
                <div class="mavi-guia-acciones"><button type="button" data-guia-atras>Atrás</button><button type="button" class="mavi-primario" data-guia-seguir>Siguiente</button><button type="button" data-guia-cerrar>Salir de la guía</button></div>
            </section>
            <button type="button" class="mavi-lanzador" aria-label="Abrir MAVI, asistente virtual" aria-controls="mavi-panel" aria-expanded="false"><img src="img/mavi.svg" width="34" height="34" alt=""><span>MAVI</span></button>
        </div>`;
    document.body.append(plantilla.content);

    const raiz = $('#mavi-raiz');
    const panel = $('#mavi-panel');
    const tarjetaGuia = $('.mavi-guia');
    const launcher = $('.mavi-lanzador');
    const contenido = $('.mavi-contenido');
    const log = $('.mavi-log');
    const opciones = $('.mavi-opciones');
    const botonAtras = $('[data-mavi-accion="atras"]');
    const panelIA = $('.mavi-ia');
    const consultarIA = $('#mavi-consultar-gemini');
    const avisoIA = $('.mavi-ia-estado');
    const portales = new Map();
    const accesos = new Map();

    function nodo(etiqueta, texto, clase) {
        const elemento = document.createElement(etiqueta);
        if (texto !== undefined) elemento.textContent = texto;
        if (clase) elemento.className = clase;
        return elemento;
    }

    function modalActual() {
        return document.activeElement?.closest('dialog[open]') || [...document.querySelectorAll('dialog[open]')].at(-1) || null;
    }

    function botonAyuda(clase) {
        const boton = nodo('button', undefined, clase);
        boton.type = 'button';
        boton.setAttribute('aria-controls', panel.id);
        boton.setAttribute('aria-expanded', 'false');
        const icono = nodo('img');
        icono.src = 'img/mavi.svg';
        icono.alt = '';
        icono.width = icono.height = 24;
        boton.append(icono, document.createTextNode('Ayuda MAVI'));
        boton.addEventListener('click', () => alternar(boton));
        return boton;
    }

    function registrarPortal(selector, cabecera, posicion, lateral) {
        const dialogo = typeof selector === 'string' ? $(selector) : selector;
        const herramientas = dialogo?.querySelector(cabecera);
        const referencia = dialogo?.querySelector(posicion);
        if (!herramientas || !referencia || portales.has(dialogo)) return;
        const boton = botonAyuda('mavi-acceso-modal');
        herramientas.append(boton);
        const columna = lateral && dialogo.querySelector(lateral);
        const destino = nodo('div', undefined, `mavi-dentro${columna ? ' mavi-dentro-lateral' : ''}`);
        const destinoGuia = nodo('div', undefined, 'mavi-dentro');
        destino.hidden = true;
        destinoGuia.hidden = true;
        if (columna) columna.prepend(destino);
        else referencia.before(destino);
        referencia.before(destinoGuia);
        portales.set(dialogo, { boton, destino, destinoGuia });
        dialogo.addEventListener('close', () => {
            if (expandido && dialogo.contains(accesoActivo)) {
                expandido = false;
                cancelarIA();
            }
            acoplar();
        });
    }

    function registrarAcceso(selector, zona) {
        const contenedor = $(selector);
        if (!contenedor) return;
        const boton = botonAyuda('mavi-acceso-seccion');
        boton.dataset.maviZona = zona;
        contenedor.prepend(boton);
        accesos.set(zona, boton);
    }

    registrarPortal('#visual3d-modal', '.visual3d-modal-toolbar', '.visual3d-modal-area', '.visual3d-modal-sidebar');
    registrarPortal('#estimador-servicio-modal', '.est-encabezado', '.est-contenido');
    registrarPortal('#remodelacion-dialogo', '.remodelacion-cabecera > div', '.remodelacion-contenido');
    registrarAcceso('#visualizador-3d .visual3d-content', 'plano');
    registrarAcceso('#plan-presupuesto .modulo-contenido', 'etapas');

    function acoplar() {
        const abierto = modalActual();
        if (abierto?.matches('.modal-mv')) registrarPortal(abierto, '.modal-mv-cabecera > div', '.modal-mv-descripcion');
        const portal = portales.get(abierto);
        const destino = portal?.destino || raiz;
        const movido = panel.parentElement !== destino;
        if (movido) destino.prepend(panel);
        const destinoGuia = portal?.destinoGuia || raiz;
        if (tarjetaGuia.parentElement !== destinoGuia) destinoGuia.insertBefore(tarjetaGuia, destinoGuia === raiz ? launcher : null);
        launcher.hidden = Boolean(abierto);
        launcher.setAttribute('aria-expanded', String(expandido && !abierto));
        panel.hidden = !expandido || Boolean(abierto && !portal);
        for (const registro of portales.values()) {
            const activo = registro === portal;
            registro.boton.setAttribute('aria-expanded', String(activo && expandido));
            registro.destino.hidden = !activo || !expandido;
            registro.destinoGuia.hidden = !activo || tarjetaGuia.hidden;
        }
        for (const boton of accesos.values()) boton.setAttribute('aria-expanded', String(expandido && !abierto && accesoActivo === boton));
        if (movido && expandido) contenido.scrollTop = 0;
        actualizarContexto();
    }

    function seccionEnVista() {
        const cabecera = document.querySelector('header')?.getBoundingClientRect().bottom || 0;
        const umbral = cabecera + Math.min(150, innerHeight * .22);
        return [...document.querySelectorAll('main > section[id], main > article[id]')].find(seccion => {
            const r = seccion.getBoundingClientRect();
            return r.top <= umbral && r.bottom > umbral;
        })?.id || '';
    }

    function contexto(conDatos = true) {
        const plano = conDatos ? window.MAVIPlano?.contexto() : undefined;
        const estimador = conDatos ? window.MVEstimarServicios?.estadoAsistido?.() : undefined;
        const activo = modalActual();
        const galeria = activo?.matches('.modal-mv');
        const seccion = galeria && pagina === 'index' ? 'proyectos' : seccionEnVista();
        const zonasModal = { 'visual3d-modal': 'plano', 'estimador-servicio-modal': 'estimador', 'remodelacion-dialogo': 'propuesta' };
        let zona = zonasModal[activo?.id] || (galeria && pagina === 'servicios' && servicioGaleria ? 'servicio' : 'pagina');
        if (!activo && pagina === 'cotizacion') {
            const umbral = $('body > header')?.getBoundingClientRect().bottom || 0;
            const detalleVisible = [...accesos.entries()].flatMap(([nombre, boton]) => {
                const detalle = boton.closest('details');
                if (!detalle?.open) return [];
                const tieneFoco = detalle.contains(document.activeElement);
                if (nombre === 'plano' && !$('#cotizacion-opciones')?.open) return [];
                if (nombre === 'etapas' && accesoActivo !== boton && !tieneFoco) return [];
                const rect = detalle.getBoundingClientRect();
                if (rect.bottom <= umbral || rect.top >= innerHeight) return [];
                return [{ nombre, boton, distancia: Math.abs(rect.top - umbral) + (rect.top > umbral + 90 ? 10 : 0), tieneFoco }];
            }).sort((a, b) => Number(b.tieneFoco) - Number(a.tieneFoco) || a.distancia - b.distancia);
            const actual = detalleVisible.find(item => item.boton === accesoActivo) || detalleVisible[0];
            if (actual) zona = actual.nombre;
        }
        if (!activo && pagina === 'servicios' && tarjetaActiva?.isConnected && !tarjetaActiva.hidden) {
            const rect = tarjetaActiva.getBoundingClientRect();
            if (rect.bottom > 0 && rect.top < innerHeight) zona = 'servicio';
        }
        const servicio = zona === 'estimador' ? (estimador?.servicio || $('#est-servicio')?.textContent?.trim())
            : zona === 'servicio' ? (galeria ? servicioGaleria : tarjetaActiva?.dataset.servicio) : undefined;
        const nombre = ({ propuesta: 'Remodelación personalizada', estimador: servicio ? `Estimador · ${servicio}` : 'Estimador de servicios',
            plano: 'Planificador 3D', etapas: 'Organiza tu presupuesto', servicio })[zona]
            || (pagina === 'index' && seccion === 'proyectos' ? 'Portafolio' : paginas[pagina] || 'MV Arquitectura');
        const montoEtapas = Number($('#presupuesto-maximo')?.value);
        const etapas = conDatos && zona === 'etapas' ? { monto: montoEtapas > 0 ? montoEtapas : null, comparacion: window.MVCotizacion?.estadoPresupuesto?.(),
            plan: montoEtapas > 0 ? $('#resultado-presupuesto')?.innerText.trim().slice(0, 460) || '' : '' } : undefined;
        return { pagina, nombre, seccion, zona, servicio, plano, estimador, etapas, enPlano: zona === 'plano', avisoPlano: plano?.aviso,
            totalPlano: plano?.presupuesto?.total, importePlano: plano?.presupuesto?.importe, remodelacion: conDatos ? contextoRemodelacion() : undefined };
    }

    function contextoRemodelacion() {
        const proyecto = window.MVProyectoRemodelacion;
        if (!proyecto?.estado().ambiente) return undefined;
        const resultado = proyecto.calcular();
        return { ambiente: resultado.ambiente?.nombre, estilo: resultado.estilo?.nombre, parcial: resultado.parcial,
            importe: resultado.partidas.some(partida => !partida.parcial || partida.total > 0) ? moneda(resultado.total) : '',
            alternativa: resultado.alternativas[0]?.texto };
    }

    function actualizarContexto() {
        if (!expandido) return;
        const actual = contexto(false);
        const firma = [actual.pagina, actual.zona, actual.servicio, actual.zona === 'pagina' ? actual.seccion : ''].join('|');
        panel.dataset.maviZona = actual.zona;
        if ($('#mavi-contexto').textContent !== actual.nombre) $('#mavi-contexto').textContent = actual.nombre;
        if (iniciado && firma !== firmaContexto) {
            const focoEnOpciones = panel.contains(document.activeElement);
            firmaContexto = firma;
            inicioContextual();
            if (focoEnOpciones && !panel.hidden) enfocarOpciones();
        } else firmaContexto = firma;
    }

    function expresar(texto) {
        if (!texto) return;
        const mensaje = nodo('p', String(texto).slice(0, 1800), 'mavi-mensaje');
        log.append(mensaje);
    }

    function actualizarOfertaIA() {
        panelIA.hidden = !iaDisponible || !preguntaPendienteIA || !expandido;
        if (!panelIA.hidden) log.append(panelIA);
    }

    function comprobarIA() {
        if (iaDisponible !== null) return;
        iaDisponible = false;
        if (location.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(location.hostname)) return;
        const controlador = new AbortController();
        const limite = setTimeout(() => controlador.abort(), 2500);
        fetch('/api/mavi', { headers: { Accept: 'application/json' }, cache: 'no-store', redirect: 'error', signal: controlador.signal })
            .then(respuesta => respuesta.ok ? respuesta.json() : null)
            .then(datos => { iaDisponible = datos?.disponible === true; actualizarOfertaIA(); })
            .catch(() => { /* MAVI local sigue disponible en cualquier alojamiento estático. */ })
            .finally(() => clearTimeout(limite));
    }

    function preguntaCompartible(pregunta) {
        if (pagina === 'reclamaciones' || pregunta.length > 240) return false;
        const texto = pregunta.normalize('NFKC');
        const palabras = texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
        if (/\S+@\S+|https?:\/\/|\b(?:\d[\s().-]*){7,}|[a-z\d_-]{28,}/i.test(texto)) return false;
        if (/\b(?:dni|pasaporte|ruc|reclamo|reclamacion|queja|contrasena|credencial|token|clave api|api key|telefono|celular|whatsapp|correo|direccion|domicilio|me llamo|mi nombre|soy|vivo en)\b/.test(palabras)) return false;
        if (/gas.*(fuga|olor)|(fuga|olor).*gas|cortocircuito|corto circuito|chispas|descarga electrica|grieta estructural|hundimiento|filtracion importante|inundaci/.test(palabras)) return false;
        return !/\b(?:av(?:enida)?|calle|jiron|jr|pasaje|manzana|urbanizacion)\.?\s+\S.{0,45}\d/.test(palabras);
    }

    function cancelarIA() {
        consultaIA?.abort();
        consultaIA = null;
        preguntaPendienteIA = '';
        consultarIA.disabled = false;
        avisoIA.textContent = '';
        panelIA.open = false;
        actualizarOfertaIA();
    }

    async function enviarPreguntaIA() {
        if (!iaDisponible || !expandido || !preguntaPendienteIA || consultaIA || !preguntaCompartible(preguntaPendienteIA)) return;
        const pregunta = preguntaPendienteIA;
        const controlador = new AbortController();
        consultaIA = controlador;
        consultarIA.disabled = true;
        avisoIA.textContent = 'Consultando a Gemini…';
        const limite = setTimeout(() => controlador.abort(), 10500);
        try {
            const respuesta = await fetch('/api/mavi', {
                method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({ pregunta, pagina }), cache: 'no-store', redirect: 'error', signal: controlador.signal
            });
            if (!respuesta.ok) throw Error();
            const datos = await respuesta.json();
            const texto = typeof datos.respuesta === 'string' ? datos.respuesta.trim() : '';
            if (!texto) throw Error();
            if (consultaIA === controlador) {
                expresar(`Orientación de Gemini\n${texto}`);
                cancelarIA();
                enfocarOpciones();
            }
        } catch {
            if (consultaIA === controlador) avisoIA.textContent = 'Gemini no respondió. La orientación de MAVI sigue disponible arriba.';
        } finally {
            clearTimeout(limite);
            if (consultaIA === controlador) {
                consultaIA = null;
                consultarIA.disabled = false;
            }
        }
    }

    const opcion = (label, accion, datos) => ({ label, accion, datos });
    const menu = () => opcion('Menú principal', 'menu');

    function pintarOpciones(lista = []) {
        opciones.replaceChildren();
        for (const item of lista.filter(item => item.accion !== 'menu').slice(0, 9)) {
            if (item.enlace) {
                const enlace = nodo('a', item.label);
                enlace.href = item.enlace;
                enlace.target = '_blank';
                enlace.rel = 'noopener noreferrer';
                opciones.append(enlace);
                continue;
            }
            const boton = nodo('button', item.label);
            boton.type = 'button';
            boton.dataset.maviOpcion = item.accion;
            if (item.accion === 'tema' && item.datos?.id) boton.dataset.maviTema = item.datos.id;
            if (item.accion === 'confirmar') boton.className = 'mavi-primario';
            boton.addEventListener('click', () => elegir(item));
            opciones.append(boton);
        }
    }

    function enfocarOpciones() {
        (opciones.querySelector('button, a') || panel.querySelector('[data-mavi-accion="menu"]')).focus({ preventScroll: true });
    }

    function responder(texto, lista = [menu()]) {
        pantalla = { texto, opciones: lista };
        log.replaceChildren(panelIA);
        expresar(texto);
        pintarOpciones(lista);
        botonAtras.hidden = anteriores.length === 0;
        contenido.scrollTop = 0;
    }

    function recibir(salida) {
        if (!salida) { responder('Esa opción no está disponible aquí.'); return; }
        if (salida.estado !== undefined) estado = salida.estado || {};
        responder(salida.texto, salida.opciones);
        guardar();
    }

    function refrescarRespuesta() {
        if (!expandido || panel.hidden || !pantalla?.tema) return;
        const { tema } = pantalla;
        const actual = temas.seleccionar(tema.id, tema, contexto());
        if (actual.texto === pantalla.texto && JSON.stringify(actual.opciones) === JSON.stringify(pantalla.opciones)) return;
        const enBoton = opciones.contains(document.activeElement);
        const posicion = contenido.scrollTop;
        responder(actual.texto, actual.opciones);
        pantalla.tema = tema;
        contenido.scrollTop = posicion;
        if (enBoton) enfocarOpciones();
    }

    let refresco = 0;
    function programarRespuesta() {
        if (!pantalla?.tema || !expandido || refresco) return;
        refresco = requestAnimationFrame(() => { refresco = 0; refrescarRespuesta(); });
    }

    function soltarConfirmacion() {
        confirmacion?.cancelar?.();
        confirmacion = null;
    }

    function confirmar(texto, label, aplicar, cancelar, adicionales = []) {
        soltarConfirmacion();
        confirmacion = { aplicar, cancelar };
        responder(texto, [opcion(label, 'confirmar'), ...adicionales, opcion('Cancelar', 'cancelar')]);
    }

    function inicioContextual() {
        cancelarIA();
        soltarConfirmacion();
        anteriores.length = 0;
        const inicio = temas.inicio(contexto());
        const extras = [];
        if (pendiente?.pagina === pagina) extras.push(opcion('Continuar con la acción', 'continuar-accion'));
        if (guiaAnterior) extras.push(opcion('Continuar la guía', 'guia', guiaAnterior.datos));
        const principales = (inicio.opciones || []).filter(item => !['navegar', 'navegacion'].includes(item.datos?.id));
        responder(inicio.texto, [...extras, ...principales]);
    }

    function abrir(acceso = launcher) {
        if (guia.activa()) guia.detener(false, false);
        accesoActivo = acceso;
        expandido = true;
        comprobarIA();
        acoplar();
        if (!iniciado) {
            iniciado = true;
            inicioContextual();
        }
        enfocarOpciones();
        if (acceso !== launcher && matchMedia('(max-width: 760px)').matches) panel.scrollIntoView({ block: 'nearest' });
    }

    function cerrar(devolver = true) {
        expandido = false;
        cancelarIA();
        acoplar();
        if (devolver) (portales.get(modalActual())?.boton || (accesoActivo?.isConnected && !accesoActivo.hidden ? accesoActivo : launcher)).focus({ preventScroll: true });
    }

    function alternar(acceso) {
        if (expandido && accesoActivo === acceso) cerrar();
        else abrir(acceso);
    }

    function desplegar(destino) {
        if (!destino) return;
        if (destino.matches('details')) destino.open = true;
        for (let detalle = destino.parentElement?.closest('details'); detalle; detalle = detalle.parentElement?.closest('details')) detalle.open = true;
    }

    function resaltar(destino, enfocar = false) {
        if (!destino || destino.hidden) return false;
        desplegar(destino);
        const modal = modalActual();
        if (modal && !modal.contains(destino) && portales.has(modal)) modal.close();
        cerrar(false);
        destino.scrollIntoView({ block: 'center', inline: 'nearest' });
        destino.classList.add('mavi-destacado');
        window.setTimeout(() => destino.classList.remove('mavi-destacado'), 1500);
        if (enfocar) destino.focus({ preventScroll: true });
        return true;
    }

    function navegar(destino, ancla, tarea = null) {
        const nombre = destino === 'inicio' ? 'index' : destino;
        if (!Object.hasOwn(paginas, nombre)) return false;
        const id = slug(ancla);
        if (nombre === pagina) {
            const objetivo = id ? document.getElementById(id) : document.querySelector('main');
            if (pagina === 'servicios' && objetivo?.matches('[data-servicio]')) mostrarServicio(objetivo.dataset.servicio);
            return resaltar(objetivo, Boolean(objetivo?.tabIndex >= 0));
        }
        if (tarea) pendiente = limpiarTarea({ ...tarea, pagina: nombre });
        guardar();
        location.href = `${nombre}.html${id ? `#${id}` : ''}`;
        return true;
    }

    function tarjeta(servicio) {
        return [...document.querySelectorAll('.servicio-card[data-servicio]')].find(item => item.dataset.servicio === servicio);
    }

    function mostrarServicio(servicio) {
        const item = tarjeta(servicio);
        if (item?.hidden) $('[data-filtro="todos"]')?.click();
        return item;
    }

    function abrirEstimador(datos) {
        const q = limpiarEstimador(datos);
        if (!q.servicio) return { ok: false, motivo: 'Elige una especialidad para abrir su estimador.' };
        const item = mostrarServicio(q.servicio);
        const resultado = window.MVEstimarServicios?.abrirAsistido?.(q, item?.querySelector('.estimar-servicio'));
        if (resultado?.ok) actualizarContexto();
        return resultado || { ok: false, motivo: 'Abre el estimador desde Servicios.' };
    }

    const guia = window.MAVIGuias.crear({
        pagina, tarjeta, mostrarServicio, desplegar, estimador: abrirEstimador, modal: modalActual, acoplar,
        cambio(datos) {
            guiaAnterior = datos ? limpiarTarea({ pagina, accion: 'guia', datos }) : null;
            guardar();
            acoplar();
        },
        fin(terminado) {
            abrir(portales.get(modalActual())?.boton || launcher);
            responder(terminado ? 'Terminó la guía. Puedes seguir usando la herramienta a tu ritmo.' : 'Cerré la guía. Puedes volver a iniciarla desde MAVI.');
        }
    }, tarjetaGuia);

    function moneda(valor, soles = false) {
        if (!Number.isFinite(valor)) return 'por definir';
        const usd = !soles && window.MVMoneda?.get() === 'USD';
        return `${usd ? 'US$' : 'S/'} ${monedas(usd ? valor / window.MVMoneda.tasa() : valor)}`;
    }

    function mostrarResultadoPlano(preparado) {
        if (!preparado?.ok) { responder(preparado?.mensaje || 'La propuesta no está disponible para este ambiente.'); return; }
        if (!preparado.token) { responder(preparado.mensaje || 'La vista quedó ajustada.'); return; }
        const h = preparado.habitacion;
        const medidas = h ? `${h.largo} × ${h.ancho} × ${h.alto} m` : '';
        const detalle = preparado.presupuesto?.partidas?.length ? ` Estimación del ambiente ${preparado.presupuesto.importe || moneda(preparado.presupuesto.total)}.` : '';
        const omisiones = (preparado.omitidos || []).map(o => typeof o === 'string' ? o : o.mensaje || o.nombre || o.tipo).filter(Boolean);
        const texto = [preparado.mensaje, h && `${h.nombre || h.categoria} · ${medidas} · ${h.objetos?.length || 0} elementos.${detalle}`,
            omisiones.length ? `Por revisar: ${omisiones.join(', ')}.` : ''].filter(Boolean).join('\n');
        confirmar(texto || 'Revisa estos cambios antes de aplicarlos al diseño.', 'Aplicar al diseño', () => {
            const resultado = window.MAVIPlano.aplicar(preparado.token);
            responder(resultado.mensaje || (resultado.ok ? 'Ya está en el diseñador. Puedes seguir editándolo.' : 'Revisa el diseño antes de intentarlo de nuevo.'), resultado.ok ? [opcion('Mostrar diseño', 'ir-campo', { id: 'visualizador-3d' }), opcion('Ver presupuesto', 'visor', { operacion: 'presupuesto' }), menu()] : [menu()]);
        }, () => window.MAVIPlano.cancelar?.(preparado.token));
    }

    function revisar() {
        if (window.MVFichaCotizacion) {
            const modal = modalActual();
            const disparador = $('#revisar-cotizacion') || launcher;
            cerrar(false);
            if (modal && portales.has(modal)) modal.close();
            if (window.MVFichaCotizacion.abrir(disparador)) return;
            abrir(launcher);
        }
        const datos = window.MVCotizacion?.revisarMavi?.();
        if (!datos) { responder('Abre Cotización para revisar la solicitud.'); return; }
        const mensajes = [];
        const campos = datos.campos || [];
        if (campos.length) mensajes.push(`Campos por revisar · ${campos.map(campo => campo.etiqueta || campo.id).join(', ')}.`);
        for (const pendiente of (datos.incompletas || []).slice(0, 4)) mensajes.push(`${pendiente.trabajo || 'Partida pendiente'}${pendiente.causa ? ` · ${pendiente.causa}` : ''}.`);
        if (datos.pendientesDiseno?.length) mensajes.push('Hay trabajos del diseño con datos o precios por definir.');
        if (datos.diferenciasDiseno?.length) mensajes.push('Hay cambios del diseño que todavía puedes revisar antes de incorporarlos a la solicitud.');
        for (const coincidencia of (datos.coincidencias || []).slice(0, 3)) mensajes.push(`Posible coincidencia · ${coincidencia.trabajo} y ${coincidencia.otro}.`);
        if (datos.incorporadas) mensajes.push(`Importe incorporado ${datos.importe || moneda(datos.total)}${datos.parcial ? ' · Estimación parcial' : ''}.`);
        const acciones = campos.slice(0, 3).map(campo => opcion(`Ir a ${campo.etiqueta || 'campo pendiente'}`, 'ir-campo', { id: campo.id }));
        if (datos.diferenciasDiseno?.length || datos.pendientesDiseno?.length) acciones.push(opcion('Revisar diseño', 'navegar', { pagina: 'cotizacion', ancla: 'planificador-remodelacion' }));
        if (datos.incorporadas) acciones.push(opcion('Ver partidas', 'ir-campo', { id: 'est-importado' }));
        if (!campos.length) acciones.push(opcion('Mostrar botón de envío', 'ir-campo', { id: 'enviar-cotizacion' }));
        responder([mensajes.length ? '' : 'Los campos obligatorios están completos. Puedes revisar la solicitud antes de enviarla.', ...mensajes].filter(Boolean).join('\n'), [...acciones, menu()]);
    }

    const rutas = {
        estimar: ['servicios', 'servicios'], comparar: ['servicios', 'servicios'], revisar: ['cotizacion', 'formulario-cotizacion'],
        'detalle-servicio': ['servicios', 'servicios'], 'plan-seccion': ['cotizacion', 'planificador-remodelacion'],
        cotizar: ['cotizacion', 'formulario-cotizacion'], diseno: ['cotizacion', 'planificador-remodelacion'], visor: ['cotizacion', 'planificador-remodelacion'], organizar: ['cotizacion', 'plan-presupuesto']
    };
    const vistas = new Set(['planta', 'girar', 'centrar', 'ampliar', 'presupuesto', 'mostrar-bloqueo', 'seleccionar-objeto', 'seleccionar-pared']);
    const cambiosPlano = { deshacer: 'Deshacer cambio', 'anadir-objeto': 'Añadir elemento', 'mover-pared': 'Mover a otra pared', 'aplicar-cotizacion': 'Añadir a Cotización', 'cambiar-medidas': 'Revisar cambio de medidas', 'acabado-visual': 'Revisar acabado', 'buscar-espacio': 'Revisar ubicación' };

    const acciones = {
        navegar(datos) { if (!navegar(datos.pagina, datos.ancla)) responder('Esa sección no está disponible desde aquí.'); },
        'detalle-servicio'(datos) {
            const item = empresa.has(datos.servicio) && mostrarServicio(datos.servicio);
            const boton = item?.querySelector?.('.ver-detalle-servicio');
            if (!boton) { responder('Elige un servicio del catálogo para ver sus detalles.'); return; }
            if (modalActual()?.matches('.modal-mv') && servicioGaleria === datos.servicio) { cerrar(); return; }
            const modal = modalActual();
            if (modal && portales.has(modal)) modal.close();
            cerrar(false);
            boton.click();
        },
        'plan-seccion'(datos) {
            if (!['elementos', 'acabados', 'trabajos', 'presupuesto'].includes(datos.panel)) return;
            const vista = $('#visual3d-modal')?.open ? 'modal' : 'principal';
            const destino = $(`[data-plan-ui="${vista}"] [data-plan-accion="${datos.panel}"]`);
            if (!destino || destino.hidden) {
                responder('Este control depende del modo actual del planificador. Puedes revisar el tipo de trabajo en «¿Qué quieres planificar?».',
                    [opcion('Ir al modo del planificador', 'ir-campo', { id: vista === 'modal' ? 'visual3d-modal-modo' : 'visual3d-modo' })]);
                return;
            }
            desplegar(destino);
            destino.click();
            resaltar(destino, true);
        },
        remodelacion(datos) {
            const proyecto = window.MVProyectoRemodelacion;
            const asistente = window.MVRemodelacion;
            if (!proyecto || !asistente) {
                if (pagina === 'reclamaciones') return;
                const destino = new URL('servicios.html', location.href);
                destino.searchParams.set('remodelacion', 'abrir');
                if (datos.ambiente) destino.searchParams.set('ambiente', datos.ambiente);
                if (datos.estilo) destino.searchParams.set('estilo', datos.estilo);
                if (datos.presupuesto) destino.searchParams.set('presupuesto', datos.presupuesto);
                location.href = destino.href;
                return;
            }
            const anterior = proyecto.estado();
            const sugerencias = Object.fromEntries(['ambiente', 'estilo', 'presupuesto'].filter(campo => anterior[campo] == null && datos[campo] != null).map(campo => [campo, datos[campo]]));
            proyecto.editar(sugerencias);
            if (datos.vista && proyecto.estado().alcance && pagina !== 'cotizacion') { proyecto.enviar(datos.vista); return; }
            const modal = modalActual();
            if (modal && portales.has(modal)) modal.close();
            cerrar(false);
            const preparado = proyecto.estado();
            asistente.abrir(datos.vista && preparado.alcance ? { paso: 5, vista: datos.vista } : {});
        },
        estimar(datos) {
            const abierto = modalActual();
            if (empresa.has(datos.servicio) && abierto && abierto.id !== 'estimador-servicio-modal' && portales.has(abierto)) abierto.close();
            const resultado = abrirEstimador(datos);
            if (resultado.ok) {
                const aviso = $('#est-aviso');
                if (aviso && resultado.motivo) aviso.textContent = resultado.motivo;
                cerrar(false);
            } else {
                responder(resultado.motivo, [opcion('Guía del estimador', 'guia', { ...datos, idTrabajo: datos.id, id: 'estimador' }), menu()]);
            }
        },
        guia(datos) {
            const destino = window.MAVIGuias.zona(datos.id);
            const ancla = destino === 'servicios' ? 'servicios' : ({ presupuesto: 'plan-presupuesto', organizar: 'plan-presupuesto', cotizacion: 'formulario-cotizacion', formulario: 'formulario-cotizacion' })[datos.id] || 'planificador-remodelacion';
            if (!destino) { responder('Esa guía no está disponible.'); return; }
            if (destino !== pagina) navegar(destino, ancla, { accion: 'guia', datos: { ...datos, idTrabajo: datos.idTrabajo || (datos.id === 'estimador' ? undefined : datos.id) } });
            else {
                cerrar(false);
                guia.iniciar(datos);
            }
        },
        diseno(datos) {
            const resultado = window.MAVIPlano?.preparar(datos.propuesta, datos.modo === 'actualizar' ? 'actual' : 'nuevo');
            mostrarResultadoPlano(resultado);
        },
        visor(datos) {
            const op = datos.operacion === 'conflicto' ? 'mostrar-bloqueo' : datos.operacion;
            const ejecutar = async () => {
                const resultado = await window.MAVIPlano?.ejecutar(op, datos);
                if (resultado?.token) { mostrarResultadoPlano(resultado); return; }
                if (!resultado?.ok) { responder(resultado?.mensaje || 'Ese control todavía no está disponible en este ambiente.'); return; }
                if (['ampliar', 'planta', 'centrar', 'girar', 'presupuesto', 'mostrar-bloqueo', 'seleccionar-objeto'].includes(op)) cerrar(false);
                responder(resultado.mensaje || 'El diseñador ya muestra el resultado.');
            };
            if (vistas.has(op)) return ejecutar();
            else if (Object.hasOwn(cambiosPlano, op)) confirmar('Confirma qué quieres hacer en el planificador.', cambiosPlano[op], ejecutar);
            else responder('No encontré esa herramienta en el diseñador.');
        },
        cotizar(datos) {
            const previa = window.MVCotizacion?.prepararMavi?.(datos.propuesta);
            if (!previa?.ok) { responder(previa?.motivo || 'Todavía faltan datos del proyecto para resumir la solicitud.'); return; }
            confirmar(`Esto se incorporaría a tu ficha\n${previa.texto}`, 'Incorporar a mi solicitud', () => {
                const resultado = window.MVCotizacion.aplicarMavi(previa, { modo: 'actualizar' });
                responder(resultado?.motivo || (resultado?.ok ? 'Añadí el alcance a tu ficha. Ya puedes revisar la solicitud.' : 'La solicitud cambió. Revisa los datos antes de volver a incorporar.'), [opcion('Revisar mi cotización', 'revisar'), opcion('Ir a mis observaciones', 'ir-campo', { id: 'detalle' }), menu()]);
            }, null, [opcion('Editar en el formulario', 'ir-campo', { id: 'detalle' }), opcion('Conservar mis datos', 'cancelar')]);
        },
        revisar,
        organizar(datos) {
            const monto = positivo(datos.monto);
            if (!monto) { responder('Indica el monto disponible en el organizador para ver qué trabajos caben en la primera etapa.', [opcion('Ir al monto disponible', 'ir-campo', { id: 'presupuesto-maximo' }), opcion('Guía del organizador', 'guia', { id: 'presupuesto' })]); return; }
            confirmar(`¿Quieres usar ${moneda(monto, true)} como monto disponible para la primera etapa?`, 'Usar este monto', () => {
                const plan = window.MVCotizacion?.organizarMavi?.(monto, { confirmado: true });
                const notas = plan?.ok ? [plan.resumen, plan.faltante > 0 && `Monto restante para completar los trabajos · ${moneda(plan.faltante)}.`].filter(Boolean).join('\n') : plan?.motivo;
                responder(notas || 'Incluye las partidas de tu proyecto para poder organizar las etapas.', [opcion('Ver organizador', 'navegar', { pagina: 'cotizacion', ancla: 'plan-presupuesto' }), opcion('Revisar trabajos pendientes', 'revisar'), menu()]);
            });
        },
        comparar(datos) {
            const alternativas = Array.isArray(datos.opciones) ? datos.opciones.slice(0, 4).map(limpiarEstimador) : [];
            const abrir = alternativas.map(alternativa => {
                const trabajo = window.MVEstimarServicios?.listar?.(alternativa.servicio)?.find(item => item.id === alternativa.id);
                return opcion(trabajo?.nombre || alternativa.servicio || 'Abrir estimador', 'estimar', { ...alternativa, cantidad: datos.cantidad, unidad: datos.unidad });
            });
            if (!positivo(datos.cantidad)) { responder(`Indica la cantidad${datos.unidad ? ` en ${datos.unidad}` : ''} para comparar importes. Puedes abrir cualquiera de los estimadores y completarla allí.`, [...abrir, menu()]); return; }
            const comparacion = window.MVEstimarServicios?.comparar?.({ opciones: alternativas, cantidad: datos.cantidad, unidad: datos.unidad });
            if (!comparacion?.ok) { responder(comparacion?.motivo || 'Todavía no hay suficientes datos para comparar estos trabajos.', [...abrir, menu()]); return; }
            const resultado = comparacion.resultados.map(item => [item.nombre || item.trabajo || item.servicio, moneda(item.total), item.diasTotales ? `${item.diasTotales} días aprox.` : '', item.nota].filter(Boolean).join(' · '));
            responder(resultado.join('\n'), [...abrir, menu()]);
        },
        contactar(datos) {
            if (datos.canal !== 'whatsapp') { navegar('contacto', 'formulario-contacto'); return; }
            const destino = $('.whatsapp-flotante[href]');
            if (!destino) { navegar('contacto', 'contacto'); return; }
            const url = new URL(destino.href);
            if (url.protocol !== 'https:' || url.hostname !== 'wa.me' || !/^\/\d{7,18}$/.test(url.pathname)) { navegar('contacto', 'contacto'); return; }
            const resumen = typeof datos.resumen === 'string' ? datos.resumen.slice(0, 320) : '';
            url.searchParams.set('text', ['Hola, MV Arquitectura. Quisiera información sobre mi proyecto.', resumen].filter(Boolean).join('\n'));
            responder(`Puedes revisar este resumen antes de enviarlo por WhatsApp.${resumen ? `\n${resumen}` : ''}`, [{ label: 'Abrir WhatsApp y revisar', enlace: url.href }, opcion('Ver otros canales', 'navegar', { pagina: 'contacto', ancla: 'contacto' })]);
        },
        tema(datos) {
            const selector = $('#tema-mv');
            if (!selector || !['dia', 'noche', 'auto'].includes(datos.modo)) { responder('Usa el selector Apariencia en el encabezado.'); return; }
            selector.value = datos.modo;
            selector.dispatchEvent(new Event('change', { bubbles: true }));
            responder('Apariencia actualizada.');
        },
        'ir-campo'(datos) {
            const destino = datos.id === 'enviar-cotizacion' ? $('#revisar-cotizacion') : document.getElementById(slug(datos.id));
            if (!resaltar(destino, true)) responder('Ese campo no está disponible en la sección actual.');
        },
        resaltar(datos) { acciones['ir-campo'](datos); },
        confirmar() {
            const actual = confirmacion;
            confirmacion = null;
            if (actual) return actual.aplicar();
            else responder('Abre una propuesta antes de confirmar.');
        },
        cancelar() { soltarConfirmacion(); responder('Conservé los datos actuales.'); },
        'continuar-accion'() {
            const actual = pendiente;
            pendiente = null;
            guardar();
            if (actual?.pagina === pagina) ejecutar(actual.accion, actual.datos);
            else responder('Ya puedes elegir qué quieres hacer en esta página.');
        }
    };

    function ejecutar(accion, datos = {}) {
        if (!Object.hasOwn(acciones, accion)) { responder('Esa acción no está disponible.'); return; }
        const destino = rutas[accion];
        if (destino && destino[0] !== pagina && !(accion === 'comparar' && window.MVEstimarServicios?.comparar)) {
            navegar(destino[0], destino[1], { accion, datos });
            return;
        }
        const respuesta = acciones[accion](datos);
        respuesta?.catch?.(() => responder('No pude completar esa acción. Puedes seguir en la herramienta original.'));
    }

    function elegir(item) {
        cancelarIA();
        if (item.accion === 'menu') { inicioContextual(); enfocarOpciones(); return; }
        if (item.accion !== 'confirmar' && item.accion !== 'cancelar') {
            if (!confirmacion && pantalla) {
                anteriores.push(pantalla);
                if (anteriores.length > 12) anteriores.shift();
            }
            soltarConfirmacion();
        }
        if (item.accion === 'tema' && item.datos?.id) {
            recibir(temas.seleccionar(item.datos.id, item.datos, contexto()));
            if (temasActualizables.has(item.datos.id)) pantalla.tema = item.datos;
            if (typeof item.preguntaIA === 'string' && preguntaCompartible(item.preguntaIA)) {
                preguntaPendienteIA = item.preguntaIA;
                actualizarOfertaIA();
            }
        } else if (interno.has(item.accion)) recibir(motor.elegir(item, estado, contexto()));
        else ejecutar(item.accion, item.datos);
        if (expandido && !panel.hidden && !panel.contains(document.activeElement)) enfocarOpciones();
    }

    botonAtras.addEventListener('click', () => {
        cancelarIA();
        soltarConfirmacion();
        const anterior = anteriores.pop();
        anterior ? responder(anterior.texto, anterior.opciones) : inicioContextual();
        if (anterior?.tema) { pantalla.tema = anterior.tema; refrescarRespuesta(); }
        enfocarOpciones();
    });

    consultarIA.addEventListener('click', enviarPreguntaIA);
    panelIA.addEventListener('toggle', () => {
        if (panelIA.open) consultarIA.scrollIntoView({ block: 'nearest' });
    });
    launcher.addEventListener('click', () => alternar(launcher));
    panel.querySelector('[data-mavi-accion="cerrar"]').addEventListener('click', () => cerrar());
    panel.querySelector('[data-mavi-accion="menu"]').addEventListener('click', () => elegir(menu()));
    panel.querySelector('[data-mavi-accion="navegar"]').addEventListener('click', () => elegir(opcion('Ir a otra sección', 'tema', { id: 'navegar' })));

    document.addEventListener('keydown', evento => {
        if (evento.key !== 'Escape') return;
        if (expandido && panel.contains(document.activeElement)) {
            evento.preventDefault();
            cerrar();
        } else if (guia.activa() && tarjetaGuia.contains(document.activeElement)) {
            evento.preventDefault();
            guia.detener(false);
        }
    });

    const observar = new MutationObserver(acoplar);
    document.querySelectorAll('dialog').forEach(dialogo => observar.observe(dialogo, { attributes: true, attributeFilter: ['open'] }));
    document.addEventListener('click', evento => {
        const item = evento.target.closest?.('.servicio-card[data-servicio]');
        if (!item) return;
        tarjetaActiva = item;
        if (evento.target.closest('.ver-detalle-servicio, .galeria-tarjeta')) {
            servicioGaleria = item.dataset.servicio;
            queueMicrotask(acoplar);
        }
        actualizarContexto();
    }, true);
    document.addEventListener('focusin', evento => {
        const item = evento.target.closest?.('.servicio-card[data-servicio]');
        if (item) tarjetaActiva = item;
        if (evento.target.closest?.('dialog.modal-mv[open]')) acoplar();
        else actualizarContexto();
    });
    document.addEventListener('toggle', evento => {
        if (evento.target.matches?.('dialog.modal-mv')) acoplar();
        else if (evento.target.matches?.('#cotizacion-opciones, #visualizador-3d, #plan-presupuesto, #presupuesto-etapas')) actualizarContexto();
    }, true);
    document.addEventListener('mv:plano-cambiado', actualizarContexto);
    document.addEventListener('mv:plano-cambiado', programarRespuesta);
    ['input', 'change'].forEach(evento => document.addEventListener(evento, cambio => {
        if (cambio.target.closest?.('#estimador-servicio-modal, #plan-presupuesto')) programarRespuesta();
    }));
    window.addEventListener('mv:moneda-cambiada', programarRespuesta);
    window.addEventListener('mv:remodelacion-cambiada', programarRespuesta);
    window.addEventListener('hashchange', actualizarContexto);
    window.addEventListener('pagehide', cancelarIA);
    let cuadro = 0;
    window.addEventListener('scroll', () => {
        if (!expandido || cuadro) return;
        cuadro = requestAnimationFrame(() => { cuadro = 0; actualizarContexto(); });
    }, { passive: true });

    acoplar();
    window.MAVIProyecto = { consultar() {
        const dialogo = modalActual();
        const acceso = dialogo && portales.get(dialogo)?.boton;
        abrir(acceso || launcher);
        elegir(opcion('Ver mi propuesta actual', 'tema', { id: 'propuesta-actual' }));
        return !panel.hidden;
    } };
    if (pendiente?.pagina === pagina && ['estimar', 'guia', 'detalle-servicio', 'plan-seccion', 'revisar'].includes(pendiente.accion)) {
        const actual = pendiente;
        pendiente = null;
        guardar();
        requestAnimationFrame(() => ejecutar(actual.accion, actual.datos));
    }
})();
