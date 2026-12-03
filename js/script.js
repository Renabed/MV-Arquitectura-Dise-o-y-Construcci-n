(() => {
    'use strict';

    const dinero = valor => {
        const moneda=window.MVMoneda?.get()||'PEN', tasa=window.MVMoneda?.tasa()||3.465;
        return `${moneda==='USD'?'US$':'S/'} ${Number(moneda==='USD'?valor/tasa:valor).toLocaleString('es-PE', {minimumFractionDigits:2, maximumFractionDigits:2})}`;
    };
    const decimal = (valor, digitos = 2) => Number(valor).toLocaleString('es-PE', { maximumFractionDigits: digitos });
    const normalizar = texto => String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

    const cabecera = document.querySelector('header');
    if (cabecera) {
        const actualizarAltura = () => document.documentElement.style.setProperty('--altura-cabecera', `${cabecera.offsetHeight}px`);
        actualizarAltura();
        window.addEventListener('resize', actualizarAltura, { passive: true });
        if ('ResizeObserver' in window) new ResizeObserver(actualizarAltura).observe(cabecera);
        const menu = document.getElementById('menu-toggle');
        cabecera.querySelectorAll('nav a').forEach(enlace => enlace.addEventListener('click', () => {
            if (menu) menu.checked = false;
        }));
    }

    const nombrePagina = decodeURIComponent(location.pathname.split('/').pop() || 'index.html');
    const enlacesMenu = [...document.querySelectorAll('header nav a')];
    function marcarSeccionActual() {
        const enInicio = nombrePagina === 'index.html';
        const contactoInicio = enInicio ? document.getElementById('contacto') : null;
        const seVeContacto = contactoInicio && contactoInicio.getBoundingClientRect().top <= innerHeight * .55
            && contactoInicio.getBoundingClientRect().bottom > (cabecera?.offsetHeight || 0);
        const paginaActual = seVeContacto ? 'contacto.html' : nombrePagina;
        enlacesMenu.forEach(enlace => {
            const destino = new URL(enlace.getAttribute('href'), location.href);
            const nombreDestino = destino.pathname.split('/').pop() || 'index.html';
            const esContacto = enlace.textContent.trim() === 'Contacto';
            const coincide = paginaActual === 'contacto.html' ? esContacto : nombreDestino === paginaActual && !esContacto;
            enlace.classList.toggle('enlace-actual', coincide);
            if (coincide) enlace.setAttribute('aria-current', 'page');
            else enlace.removeAttribute('aria-current');
        });
        const enlaceLibro = document.querySelector('.pie-libro-enlace');
        if (nombrePagina === 'reclamaciones.html') enlaceLibro?.setAttribute('aria-current', 'page');
    }
    marcarSeccionActual();
    if (nombrePagina === 'index.html') {
        let pendiente = false;
        window.addEventListener('scroll', () => {
            if (pendiente) return;
            pendiente = true;
            requestAnimationFrame(() => { marcarSeccionActual(); pendiente = false; });
        }, { passive: true });
    }
    window.addEventListener('hashchange', marcarSeccionActual);

    if (!window.MVFormularios) {
        document.querySelectorAll('input[data-telefono-numerico]').forEach(campo => {
            campo.addEventListener('input', () => {
                let digitos = campo.value.replace(/\D/g, '');
                if (digitos.length === 11 && digitos.startsWith('51')) digitos = digitos.slice(2);
                campo.value = digitos.slice(0, campo.maxLength);
            });
        });
        document.querySelectorAll('input[type="email"], input[required][type="text"], textarea[required]').forEach(campo => {
            campo.addEventListener('blur', () => { campo.value = campo.value.trim(); });
        });
    }

    const indice = [
        { titulo: 'Inicio', tipo: 'Sección', detalle: 'Presentación de MV Arquitectura y Construcción.', palabras: 'inicio portada hogar arquitectura', url: 'index.html' },
        { titulo: 'Servicios', tipo: 'Sección', detalle: 'Especialidades de remodelación y construcción.', palabras: 'servicios que ofrecemos trabajos', url: 'servicios.html' },
        { titulo: 'Nosotros', tipo: 'Sección', detalle: 'Conoce nuestro equipo y compromisos.', palabras: 'empresa nosotros mision equipo', url: 'nosotros.html' },
        { titulo: 'Proceso de trabajo', tipo: 'Sección', detalle: 'Visita técnica, ejecución y entrega.', palabras: 'proceso etapas metodologia visitas supervision', url: 'proceso.html' },
        { titulo: 'Cotización', tipo: 'Sección', detalle: 'Solicita un presupuesto personalizado por WhatsApp.', palabras: 'cotizar solicitar precio formulario whatsapp', url: 'cotizacion.html#formulario-cotizacion' },
        { titulo: 'Nuestros proyectos', tipo: 'Sección', detalle: 'Portafolio de obras y acabados.', palabras: 'proyectos galeria portafolio fotos ejemplos', url: 'index.html#proyectos' },
        { titulo: 'Contacto', tipo: 'Sección', detalle: 'Teléfono, ubicación, correo y WhatsApp.', palabras: 'contacto direccion ubicacion horario telefono', url: 'index.html#contacto' },
        { titulo: 'Libro de Reclamaciones', tipo: 'Trámite', detalle: 'Prepara una hoja de reclamo o queja para descargar y enviar.', palabras: 'reclamar reclamaciones queja reclamo consumidor incidencia libro atencion', url: 'reclamaciones.html' },
        { titulo: 'Formulario de contacto', tipo: 'Herramienta', detalle: 'Envíanos una consulta.', palabras: 'mensaje consulta escribir correo', url: 'contacto.html#formulario-contacto' },
        { titulo: 'Planificador de remodelación 3D', tipo: 'Herramienta', detalle: 'Diseña ambientes, elige trabajos y estima el presupuesto.', palabras: 'calculadora calcular 3d modelo baño cocina dormitorio medidas areas m2 metros pintura ceramicos presupuesto estimador diseño visual largo ancho', url: 'cotizacion.html#planificador-remodelacion' },
        { titulo: 'Presupuesto por prioridades', tipo: 'Herramienta', detalle: 'Organiza los trabajos según cuánto puedes invertir.', palabras: 'prioridades presupuesto etapas dinero fases ahorrar planificador', url: 'cotizacion.html#plan-presupuesto' },
        { titulo: 'Albañilería y Obra Civil', tipo: 'Servicio', detalle: 'Demolición, muros, tarrajeo, nivelación, cerámicos y porcelanatos.', palabras: 'construccion ladrillos muro cemento enchapado azulejo piso losa', url: 'servicios.html#servicio-albanileria', servicio: 'Albañilería y Obra Civil' },
        { titulo: 'Pintura y Acabados', tipo: 'Servicio', detalle: 'Empastado, pintura interior, exterior, microcemento e impermeabilización.', palabras: 'pintar pared humedad fachada techo sellador', url: 'servicios.html#servicio-pintura', servicio: 'Pintura y Acabados' },
        { titulo: 'Carpintería', tipo: 'Servicio', detalle: 'Clósets, cocinas, puertas, zócalos y muebles a medida.', palabras: 'muebles melamina madera laminado gabinetes armarios', url: 'servicios.html#servicio-carpinteria', servicio: 'Carpintería' },
        { titulo: 'Electricidad e Iluminación', tipo: 'Servicio', detalle: 'Cableado, tableros, conexiones y luminarias LED.', palabras: 'electrica enchufe foco luces puntos corriente interruptor', url: 'servicios.html#servicio-electricidad', servicio: 'Electricidad e Iluminación' },
        { titulo: 'Vidriería y Ventanería', tipo: 'Servicio', detalle: 'Mamparas, barandas, espejos y ventanas de aluminio o PVC.', palabras: 'vidrio templado ventanas divisiones', url: 'servicios.html#servicio-vidrieria', servicio: 'Vidriería y Ventanería' },
        { titulo: 'Diseño de Interiores', tipo: 'Servicio', detalle: 'Distribución de espacios, acabados, iluminación y mobiliario.', palabras: 'interiorismo decoracion diseño salas dormitorios cocina', url: 'servicios.html#servicio-interiores', servicio: 'Diseño de Interiores' },
        { titulo: 'Mobiliario personalizado', tipo: 'Servicio', detalle: 'Cocinas, clósets y muebles a medida.', palabras: 'muebles melamina almacenamiento repisas armarios', url: 'servicios.html#servicio-mobiliario', servicio: 'Mobiliario personalizado' },
        { titulo: 'Obras menores', tipo: 'Servicio', detalle: 'Resanes, divisiones y adecuaciones puntuales.', palabras: 'drywall remodelacion reparar muro tarrajeo pequeñas obras', url: 'servicios.html#servicio-obras-menores', servicio: 'Obras menores' },
        { titulo: 'Mantenimiento', tipo: 'Servicio', detalle: 'Mantenimiento preventivo e impermeabilización.', palabras: 'humedad filtracion electricidad reparaciones revision techos', url: 'servicios.html#servicio-mantenimiento', servicio: 'Mantenimiento' }
    ];

    const cajaBusqueda = document.querySelector('.busqueda-sitio');
    if (cajaBusqueda) {
        const campo = cajaBusqueda.querySelector('input');
        const resultados = cajaBusqueda.querySelector('.resultados-busqueda');
        let sugerencias = [];
        let activo = -1;

        function cerrar() {
            resultados.hidden = true;
            campo.setAttribute('aria-expanded', 'false');
            activo = -1;
        }

        function marcarActivo() {
            resultados.querySelectorAll('.resultado-enlace').forEach((enlace, indiceEnlace) => {
                enlace.classList.toggle('resaltado', indiceEnlace === activo);
            });
        }

        function pintar() {
            const consulta = normalizar(campo.value);
            if (!consulta) {
                sugerencias = ['Planificador de remodelación 3D', 'Presupuesto por prioridades', 'Libro de Reclamaciones', 'Servicios', 'Cotización'].map(titulo => indice.find(item => item.titulo === titulo));
            } else {
                const palabras = consulta.split(' ');
                sugerencias = indice.map(item => {
                    const titulo = normalizar(item.titulo);
                    const texto = normalizar(`${item.titulo} ${item.detalle} ${item.palabras} ${item.tipo}`);
                    const coincide = palabras.every(p => texto.includes(p));
                    const puntuacion = (titulo === consulta ? 50 : 0) + (titulo.startsWith(consulta) ? 25 : 0) + (titulo.includes(consulta) ? 12 : 0) + palabras.filter(p => titulo.includes(p)).length * 4;
                    return { ...item, coincide, puntuacion };
                }).filter(item => item.coincide).sort((a, b) => b.puntuacion - a.puntuacion).slice(0, 7);
            }
            activo = -1;
            resultados.replaceChildren();
            if (!sugerencias.length) {
                const sinResultados = document.createElement('p');
                sinResultados.className = 'busqueda-vacia';
                sinResultados.textContent = 'No encontramos coincidencias. Prueba con «pintura», «cocina» o «presupuesto».';
                resultados.append(sinResultados);
            }
            sugerencias.forEach(item => {
                const fila = document.createElement('div');
                fila.className = 'resultado-fila';
                const enlace = document.createElement('a');
                enlace.href = item.url;
                enlace.className = 'resultado-enlace';
                enlace.setAttribute('role', 'option');
                enlace.setAttribute('aria-selected', 'false');
                const tipo = document.createElement('span');
                tipo.className = 'resultado-tipo';
                tipo.textContent = item.tipo;
                const titulo = document.createElement('strong');
                titulo.textContent = item.titulo;
                const detalle = document.createElement('small');
                detalle.textContent = item.detalle;
                enlace.append(tipo, titulo, detalle);
                fila.append(enlace);
                if (item.servicio) {
                    const cotizar = document.createElement('a');
                    cotizar.className = 'resultado-cotizar';
                    cotizar.href = `cotizacion.html?servicio=${encodeURIComponent(item.servicio)}#formulario-cotizacion`;
                    cotizar.textContent = 'Cotizar';
                    cotizar.setAttribute('aria-label', `Cotizar ${item.titulo}`);
                    fila.append(cotizar);
                }
                resultados.append(fila);
            });
            resultados.hidden = false;
            campo.setAttribute('aria-expanded', 'true');
        }
        campo.addEventListener('focus', pintar);
        campo.addEventListener('input', pintar);
        campo.addEventListener('keydown', evento => {
            if (evento.key === 'Escape') cerrar();
            if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
                evento.preventDefault();
                if (resultados.hidden) pintar();
                if (sugerencias.length) activo = (activo + (evento.key === 'ArrowDown' ? 1 : -1) + sugerencias.length) % sugerencias.length;
                marcarActivo();
            }
            if (evento.key === 'Enter' && sugerencias.length) {
                evento.preventDefault();
                window.location.href = sugerencias[activo < 0 ? 0 : activo].url;
            }
        });
        document.addEventListener('pointerdown', evento => {
            if (!cajaBusqueda.contains(evento.target)) cerrar();
        });
        document.addEventListener('keydown', evento => {
            if (evento.key === 'Escape') cerrar();
        });
    }

    const formulario = document.getElementById('form-cotizacion');
    if (!formulario) return;

    const $ = id => document.getElementById(id);
    function abrirSeccionEnlazada() {
        const id = location.hash.slice(1);
        const secciones = {
            'planificador-remodelacion': 'visualizador-3d', 'visualizador-3d': 'visualizador-3d',
            'plan-presupuesto': 'plan-presupuesto', 'est-importado': null
        };
        if (!Object.hasOwn(secciones, id)) return;
        const opciones = $('cotizacion-opciones');
        if (opciones && id !== 'plan-presupuesto') opciones.open = true;
        const detalle = secciones[id] && $(secciones[id]);
        if (detalle) detalle.open = true;
        window.requestAnimationFrame?.(() => $(id)?.scrollIntoView?.({ block: 'start' }));
    }
    abrirSeccionEnlazada();
    window.addEventListener('hashchange', abrirSeccionEnlazada);
    const servicios = [...document.querySelectorAll('input[name="servicios"]')];
    const trabajosLegados = [
        { id: 'retiro', nombre: 'Retiro de piso existente', unidad: 'm²', base: 'piso', tarifa: 38, prioridad: 2, categoria: 'Albañilería y Obra Civil' },
        { id: 'base', nombre: 'Preparación y nivelación de base', unidad: 'm²', base: 'piso', tarifa: 45, prioridad: 1, categoria: 'Albañilería y Obra Civil' },
        { id: 'impermeabilizacion', nombre: 'Impermeabilización de superficie', unidad: 'm²', base: 'piso', tarifa: 70, prioridad: 1, categoria: 'Pintura y Acabados' },
        { id: 'piso', nombre: 'Colocación de cerámico o porcelanato', unidad: 'm²', base: 'piso', tarifa: 155, prioridad: 2, categoria: 'Albañilería y Obra Civil' },
        { id: 'laminado', nombre: 'Instalación de piso laminado', unidad: 'm²', base: 'piso', tarifa: 127, prioridad: 2, categoria: 'Carpintería' },
        { id: 'humedad', nombre: 'Tratamiento previo de humedad', unidad: 'm²', base: 'humedad', tarifa: 85, prioridad: 1, categoria: 'Pintura y Acabados' },
        { id: 'pintura', nombre: 'Pintura de paredes (2 manos)', unidad: 'm²', base: 'pared', tarifa: 32, prioridad: 2, categoria: 'Pintura y Acabados' },
        { id: 'electricidad', nombre: 'Instalación de puntos eléctricos', unidad: 'punto', base: 'puntos', tarifa: 180, prioridad: 1, categoria: 'Electricidad e Iluminación' },
        { id: 'luces', nombre: 'Instalación de luminarias LED', unidad: 'unidad', base: 'luces', tarifa: 135, prioridad: 3, categoria: 'Electricidad e Iluminación' },
        { id: 'muebles', nombre: 'Muebles a medida', unidad: 'metro lineal', base: 'muebles', tarifa: 950, prioridad: 3, categoria: 'Carpintería' }
    ];
    const categoriasManuales = new Set();
    const fuentesTarifa = {
        base: ['Obras menores', 'nivelacion'], impermeabilizacion: ['Pintura y Acabados', 'impermeable'],
        piso: ['Albañilería y Obra Civil', 'ceramico'], laminado: ['Carpintería', 'laminado'],
        pintura: ['Pintura y Acabados', 'latex'], electricidad: ['Electricidad e Iluminación', 'tomacorrientes'],
        luces: ['Electricidad e Iluminación', 'led'], muebles: ['Mobiliario personalizado', 'modulo']
    };
    const prioridades = Object.create(null);
    const prioridadesIniciales = Object.fromEntries(trabajosLegados.map(t => [t.id, t.prioridad]));
    let partidasIncorporadas = [];
    let ambientesIncorporados = [];
    let avisosDiseno = {};
    let areaVinculada = '';
    let ultimoPlan = null;
    let ultimaRetirada = null;
    let remodelaciones = {};
    let remodelacionActual = '';
    let presupuestoVinculado = '';
    let ultimaAplicacion = null;

    function leerNumero(id) {
        const campo = $(id);
        if (!campo || campo.value.trim() === '') return null;
        const valor = Number(campo.value);
        return Number.isFinite(valor) ? valor : null;
    }

    function reemplazarContenido(nodo, mensaje, clase = '') {
        const elemento = document.createElement('p');
        elemento.textContent = mensaje;
        elemento.className = clase;
        nodo.replaceChildren(elemento);
    }

    function partidasOrganizables() {
        const { filas } = datosDelPresupuesto();
        const previos = { base: ['retiro'], impermeabilizacion: ['base'], piso: ['retiro', 'base', 'impermeabilizacion'],
            laminado: ['retiro', 'base', 'impermeabilizacion'], pintura: ['humedad'], luces: ['electricidad'] };
        return filas.map(p => ({
            id: p.clave,
            nombre: [p.trabajo, p.ambiente].filter(Boolean).join(' · '),
            costo: p.pendiente ? null : p.total,
            prioridad: prioridades[p.clave] ?? prioridadesIniciales[p.trabajoCalculadora] ?? 2,
            dependencias: filas.filter(otra => {
                const mismoAmbiente = p.ambienteId ? p.ambienteId === otra.ambienteId
                    : p.origen === 'calculadora' && otra.origen === 'calculadora';
                if (!mismoAmbiente || !(previos[p.trabajoCalculadora] || []).includes(otra.trabajoCalculadora)) return false;
                return p.trabajoCalculadora === 'luces' || !superficieConcreta(p.superficieId)
                    || !superficieConcreta(otra.superficieId) || p.superficieId === otra.superficieId;
            }).map(otra => otra.clave)
        }));
    }

    function pintarPrioridades() {
        const lista = $('prioridades-trabajos');
        lista.replaceChildren();
        const valores = partidasOrganizables();
        if (!valores.length) {
            reemplazarContenido(lista, 'Las partidas añadidas a la cotización aparecerán aquí para que indiques su prioridad.');
            return;
        }
        valores.forEach(trabajo => {
            const fila = document.createElement('div');
            fila.className = 'fila-prioridad';
            const titulo = document.createElement('span');
            titulo.textContent = trabajo.nombre;
            const etiqueta = document.createElement('label');
            etiqueta.textContent = 'Prioridad: ';
            const select = document.createElement('select');
            select.dataset.prioridad = trabajo.id;
            select.setAttribute('aria-label', `Prioridad de ${trabajo.nombre}`);
            [[1, 'Alta'], [2, 'Media'], [3, 'Baja']].forEach(([valor, texto]) => {
                const opcion = document.createElement('option');
                opcion.value = String(valor);
                opcion.textContent = texto;
                select.append(opcion);
            });
            select.value = String(trabajo.prioridad);
            etiqueta.append(select);
            fila.append(titulo, etiqueta);
            lista.append(fila);
        });
    }

    function compararPresupuesto(datos = datosDelPresupuesto()) {
        const campo = $('presupuesto-maximo');
        const disponible = campo.validity.valid ? leerNumero('presupuesto-maximo') : null;
        const cotizado = datos.hayPrecio ? datos.total : null;
        const diferencia = disponible !== null && cotizado !== null ? Math.round((cotizado - disponible) * 100) / 100 : null;
        let estado;
        let mensaje;
        if (!campo.validity.valid) {
            estado = 'invalido';
            mensaje = 'Ingresa un monto entre S/ 1 y S/ 10,000,000 con hasta dos decimales.';
        } else if (disponible === null) {
            estado = 'sin-monto';
            mensaje = 'Ingresa tu monto para compararlo con la cotización.';
        } else if (cotizado === null) {
            estado = 'sin-partidas';
            mensaje = datos.parcial ? 'Faltan cantidades o precios para comparar tu presupuesto.' : 'Incorpora trabajos a la cotización para ver la diferencia.';
        } else if (diferencia > 0) {
            estado = 'exceso';
            mensaje = datos.parcial ? `El subtotal ya supera tu presupuesto por ${dinero(diferencia)}. Aún hay partidas pendientes.`
                : `La cotización supera tu presupuesto por ${dinero(diferencia)}.`;
        } else if (datos.parcial) {
            estado = 'parcial';
            mensaje = 'El subtotal cabe en tu presupuesto por ahora. El saldo se confirma cuando completes las partidas pendientes.';
        } else if (diferencia === 0) {
            estado = 'justo';
            mensaje = 'La cotización coincide con tu presupuesto.';
        } else {
            estado = 'saldo';
            mensaje = `La cotización cabe en tu presupuesto. Te quedan ${dinero(-diferencia)}.`;
        }
        return { disponible, cotizado, diferencia, estado, mensaje, parcial: datos.parcial };
    }

    function mostrarComparacion(comparacion) {
        $('presupuesto-estado').dataset.estado = comparacion.estado;
        const campo = $('presupuesto-maximo');
        campo.setAttribute('aria-invalid', String(comparacion.estado === 'invalido'));
        const valores = {
            'presupuesto-cotizado-titulo': comparacion.parcial ? 'Subtotal calculado' : 'Cotizado',
            'presupuesto-cotizado': comparacion.cotizado === null ? '—' : dinero(comparacion.cotizado),
            'presupuesto-disponible': comparacion.disponible === null ? '—' : dinero(comparacion.disponible),
            'presupuesto-mensaje': comparacion.mensaje
        };
        for (const [id, texto] of Object.entries(valores)) {
            if ($(id).textContent !== texto) $(id).textContent = texto;
        }
    }

    function planificar() {
        const datos = datosDelPresupuesto();
        const comparacion = compararPresupuesto(datos);
        const presupuesto = comparacion.disponible;
        mostrarComparacion(comparacion);
        const contenedor = $('resultado-presupuesto');
        $('btn-copiar-plan').disabled = true;
        ultimoPlan = null;
        const valores = partidasOrganizables();
        if (!valores.length) {
            reemplazarContenido(contenedor, 'Incluye trabajos en tu presupuesto para organizar sus prioridades.');
            return;
        }
        if (datos.parcial) {
            reemplazarContenido(contenedor, 'Completa las medidas y cantidades pendientes antes de generar un plan fiable para todas las partidas.', 'mensaje-pendiente');
            return;
        }
        if (presupuesto === null) {
            reemplazarContenido(contenedor, 'Ingresa un monto válido para calcular qué trabajos caben en la primera etapa.', 'mensaje-pendiente');
            return;
        }
        let pendientes = [...valores];
        const primeraEtapa = [];
        let invertido = 0;
        while (pendientes.length) {
            const finalizados = new Set(primeraEtapa.map(v => v.id));
            const candidatos = pendientes.filter(v => v.dependencias.every(dep => finalizados.has(dep)))
                .sort((a, b) => a.prioridad - b.prioridad);
            const elegido = candidatos.find(v => invertido + v.costo <= presupuesto + 0.0001);
            if (!elegido) break;
            primeraEtapa.push(elegido);
            invertido += elegido.costo;
            pendientes = pendientes.filter(v => v.id !== elegido.id);
        }
        const segundaEtapa = [];
        while (pendientes.length) {
            const finalizados = new Set([...primeraEtapa, ...segundaEtapa].map(t => t.id));
            const candidatos = pendientes.filter(v => v.dependencias.every(dep => finalizados.has(dep)))
                .sort((a, b) => a.prioridad - b.prioridad);
            const elegido = candidatos[0];
            if (!elegido) break;
            segundaEtapa.push(elegido);
            pendientes = pendientes.filter(v => v.id !== elegido.id);
        }
        ultimoPlan = { presupuesto, primeraEtapa, segundaEtapa, invertido, pendiente: segundaEtapa.reduce((s, v) => s + v.costo, 0) };
        contenedor.replaceChildren();
        const resumen = document.createElement('div');
        resumen.className = 'resumen-etapas';
        for (const [rotulo, monto] of [['Presupuesto de etapa 1', presupuesto], ['Asignado a etapa 1', invertido], ['Disponible', Math.max(0, presupuesto - invertido)]]) {
            const dato = document.createElement('div');
            const texto = document.createElement('small');
            texto.textContent = rotulo;
            const valor = document.createElement('strong');
            valor.textContent = dinero(monto);
            dato.append(texto, valor);
            resumen.append(dato);
        }
        contenedor.append(resumen);
        const agregarEtapa = (titulo, lista, total) => {
            const bloque = document.createElement('section');
            bloque.className = 'etapa-obra';
            const cabeceraEtapa = document.createElement('h4');
            cabeceraEtapa.textContent = `${titulo} · ${dinero(total)}`;
            bloque.append(cabeceraEtapa);
            if (lista.length) {
                const ul = document.createElement('ol');
                lista.forEach(t => {
                    const item = document.createElement('li');
                    item.textContent = `${t.nombre} (${dinero(t.costo)})`;
                    ul.append(item);
                });
                bloque.append(ul);
            } else {
                const aviso = document.createElement('p');
                aviso.textContent = 'No hay trabajos completos que puedan pagarse con este importe. Considera aumentar el presupuesto o revisar partidas.';
                bloque.append(aviso);
            }
            contenedor.append(bloque);
        };
        agregarEtapa('Etapa 1 · Dentro del presupuesto', primeraEtapa, invertido);
        if (segundaEtapa.length) agregarEtapa('Etapa 2 · Por financiar', segundaEtapa, ultimoPlan.pendiente);
        const advertencia = document.createElement('p');
        advertencia.className = 'nota-etapas';
        advertencia.textContent = 'Distribución orientativa según las prioridades y el orden de ejecución de los trabajos.';
        contenedor.append(advertencia);
        $('btn-copiar-plan').disabled = false;
    }

    function actualizar() {
        sincronizarSeleccion();
        pintarIncorporadas();
        pintarPrioridades();
        planificar();
    }

    function resumenPresupuesto(incluirMonto = true) {
        if (!ultimoPlan) return '';
        const datos = ultimoPlan;
        return [incluirMonto ? `Presupuesto primera etapa: ${dinero(datos.presupuesto)}.` : '', `Etapa 1 (${dinero(datos.invertido)}): ${datos.primeraEtapa.length ? datos.primeraEtapa.map(t => t.nombre).join('; ') : 'Sin partidas completas financiables'}.`, `Etapa 2 (${dinero(datos.pendiente)}): ${datos.segundaEtapa.length ? datos.segundaEtapa.map(t => t.nombre).join('; ') : 'No se requieren trabajos adicionales'}.`, `Saldo de etapa 1: ${dinero(datos.presupuesto - datos.invertido)}.`].filter(Boolean).join('\n');
    }

    const parametros = new URLSearchParams(window.location.search);
    const BORRADOR_CLAVE = 'mv-cotizacion-presupuesto-v3';
    const LEGADO_CLAVE = 'mv-cotizacion-sesion-v2';
    const formularioCampos = ['area', 'tipo-espacio', 'presupuesto-maximo'];
    const finalResumen = 'Resumen del proyecto';
    const resumenPresupuestoTitulo = 'Presupuesto por etapas';
    const desgloseTitulo = 'Estimación de remodelación';
    const resumenMaviTitulo = 'Resumen preparado con MAVI';
    const titulosGenerados = [finalResumen, resumenPresupuestoTitulo, desgloseTitulo, resumenMaviTitulo];
    let alcanceAsistido = '';
    let referenciaFicha = nuevaReferencia();
    const modalCambio = $('mv-confirmacion');
    const trazarTrabajo = partida => partida.trabajoCalculadora || ({
        retiro: 'retiro', nivelacion: 'base', impermeable: 'impermeabilizacion', humedad: 'humedad', ceramico: 'piso', laminado: 'laminado',
        latex: 'pintura', premium: 'pintura', retoque: 'pintura', tomacorrientes: 'electricidad',
        interruptor: 'electricidad', 'punto-luz': 'electricidad', led: 'luces',
        closet: 'muebles', bajo: 'muebles', modulo: 'muebles'
    })[partida.id] || '';

    function nuevaReferencia() {
        const fecha = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' });
        const hoy = fecha.format(new Date()).replace(/[^0-9]/g, '');
        const serie = Math.random().toString(36).slice(2, 8).padEnd(6, '0').toUpperCase();
        return `MV-${hoy}-${serie}`;
    }

    function elegirCambio(titulo, mensaje, positivo, negativo = 'Conservar', alternativa = '', reemplazo = null, revision = null) {
        return new Promise(resolver => {
            if (!modalCambio || modalCambio.open || typeof modalCambio.showModal !== 'function') {
                resolver('cancelar');
                return;
            }
            const botonCancelar = $('mv-confirm-cancelar');
            const botonAceptar = $('mv-confirm-aceptar');
            const botonAlternativo = $('mv-confirm-incorporar');
            $('mv-confirm-titulo').textContent = titulo;
            const texto = $('mv-confirm-texto');
            texto.textContent = mensaje;
            let selector;
            let alcance;
            if (reemplazo?.partidas.length > 1) {
                alcance = document.createElement('label');
                alcance.className = 'mv-confirm-alcance';
                alcance.append('Partida a reemplazar');
                selector = document.createElement('select');
                selector.setAttribute('aria-label', 'Partida a reemplazar');
                for (const partida of reemplazo.partidas) {
                    const opcion = document.createElement('option');
                    opcion.value = partida.clave;
                    opcion.textContent = etiquetaCoincidencia(partida);
                    selector.append(opcion);
                }
                alcance.append(selector);
                texto.after(alcance);
            }
            botonAceptar.textContent = positivo;
            botonCancelar.textContent = negativo;
            if (botonAlternativo) {
                botonAlternativo.textContent = revision?.length ? 'Cancelar' : alternativa;
                botonAlternativo.hidden = !alternativa && !revision?.length;
            }
            let diferencias;
            if (revision?.length) {
                diferencias = document.createElement('details');
                const tituloDiferencias = document.createElement('summary');
                tituloDiferencias.textContent = 'Revisar diferencias';
                const lista = document.createElement('ul');
                for (const detalle of revision) {
                    const item = document.createElement('li');
                    item.textContent = detalle;
                    lista.append(item);
                }
                diferencias.append(tituloDiferencias, lista);
                texto.after(diferencias);
            }
            const manejadores = [
                [botonCancelar, () => modalCambio.close(revision?.length ? 'conservar' : 'cancelar')],
                [botonAceptar, () => {
                    if (reemplazo) reemplazo.partida = selector
                        ? reemplazo.partidas.find(partida => partida.clave === selector.value) : reemplazo.partidas[0];
                    modalCambio.close('aceptar');
                }]
            ];
            if (botonAlternativo) manejadores.push([botonAlternativo, () => modalCambio.close(revision?.length ? 'cancelar' : 'incorporar')]);
            manejadores.forEach(([boton, fn]) => boton.addEventListener('click', fn));
            modalCambio.addEventListener('close', () => {
                manejadores.forEach(([boton, fn]) => boton.removeEventListener('click', fn));
                alcance?.remove();
                diferencias?.remove();
                resolver(modalCambio.returnValue || 'cancelar');
            }, { once: true });
            modalCambio.returnValue = 'cancelar';
            modalCambio.showModal();
            botonCancelar.focus();
        });
    }

    async function confirmarCambio(titulo, mensaje, positivo = 'Sustituir', negativo = 'Conservar') {
        return await elegirCambio(titulo, mensaje, positivo, negativo) === 'aceptar';
    }

    function guardarBorrador() {
        try {
            const campos = Object.fromEntries(formularioCampos.map(id => [id, $(id)?.value ?? '']));
            localStorage.setItem(BORRADOR_CLAVE, JSON.stringify({
                campos, categorias: [...categoriasManuales], areaVinculada, prioridades,
                partidas: partidasIncorporadas, ambientes: ambientesIncorporados, avisosDiseno,
                remodelaciones, remodelacionActual, presupuestoVinculado, referenciaFicha
            }));
        } catch {}
    }

    function validarPropuesta(propuesta) {
        const valida = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= Number.MAX_SAFE_INTEGER / 100;
        if (!propuesta || propuesta.v !== 1 || !servicios.some(c => c.value === propuesta.servicio)
            || typeof propuesta.id !== 'string' || propuesta.id.length > 48
            || typeof propuesta.trabajo !== 'string' || propuesta.trabajo.length > 100
            || typeof propuesta.unidad !== 'string' || propuesta.unidad.length > 16
            || !valida(propuesta.cantidad) || propuesta.cantidad <= 0
            || !valida(propuesta.total) || !valida(propuesta.costoMateriales) || !valida(propuesta.costoLabor)
            || !Number.isInteger(propuesta.diasTotales) || propuesta.diasTotales < 0 || propuesta.diasTotales > 3650
            || !Array.isArray(propuesta.materiales) || propuesta.materiales.length > 12) return false;
        return propuesta.materiales.every(m => m && typeof m.nombre === 'string' && m.nombre.length <= 110
                && typeof m.unidad === 'string' && m.unidad.length <= 16
                && valida(m.cantidad) && valida(m.precio) && valida(m.importe)
                && Math.abs(m.cantidad * m.precio - m.importe) < .05)
            && Math.abs(propuesta.materiales.reduce((suma, m) => suma + m.importe, 0) - propuesta.costoMateriales) < .05
            && Math.abs(propuesta.costoMateriales + propuesta.costoLabor - propuesta.total) < .05;
    }

    function filaDeServicios(propuesta, ambito = {}) {
        if (!validarPropuesta(propuesta)) return null;
        const camposOriginales = [
            'v', 'servicio', 'trabajo', 'id', 'unidad', 'cantidad', 'longitud', 'ancho', 'aberturas', 'superficie',
            'materiales', 'costoMateriales', 'costoAuxiliares', 'costoLabor', 'tarifaLabor', 'diasTrabajo', 'espera', 'diasTotales', 'total', 'nota'
        ];
        const original = Object.fromEntries(camposOriginales.filter(campo => campo in propuesta).map(campo => [campo, propuesta[campo]]));
        // Las estimaciones antiguas de techo se guardaban como piso.
        if (original.id === 'techo' && original.servicio === 'Mantenimiento') original.superficie = 'techo';
        const ambienteId = ambito.ambienteId || '';
        const superficieId = ambienteId && ambito.superficieId ? ambito.superficieId : original.superficie || '';
        const concepto = ambito.concepto || propuesta.id;
        return {
            ...original, propuesta: original, origen: 'servicios',
            clave: JSON.stringify(['servicios', ambienteId, superficieId, propuesta.servicio, concepto]),
            ambienteId, ambiente: ambito.ambiente || '', superficieId, concepto, trabajoCalculadora: trazarTrabajo(propuesta),
            baseSeparada: ambito.baseSeparada === true, remodelacionId: ambito.remodelacionId
        };
    }

    function filaDelDiseno(partida, ambientes) {
        const ambienteId = String(partida?.ambienteId ?? '');
        if (!partida || !ambientes.some(a => a.id === ambienteId) || typeof partida.servicio !== 'string') return null;
        const trabajo = partida.trabajo || partida.nombre;
        if (!trabajo || typeof trabajo !== 'string') return null;
        const ambiente = ambientes.find(a => a.id === ambienteId).nombre;
        const superficieId = partida.superficieId || partida.superficie || '';
        const concepto = partida.concepto || partida.id || trabajo;
        const origen = '3d';
        const clave = JSON.stringify([origen, ambienteId, superficieId, partida.servicio, concepto, partida.clave ?? '']);
        const precioPendiente = partida.total === 0 && (partida.parcial || partida.pendiente);
        const precio = Number.isFinite(partida.total) && partida.total >= 0 && !precioPendiente ? partida.total : null;
        return {
            ...partida, origen, clave, ambiente, ambienteId, superficieId, concepto, trabajo,
            trabajoCalculadora: typeof partida.trabajoCalculadora === 'string' ? partida.trabajoCalculadora : trazarTrabajo(partida),
            total: precio, pendiente: partida.pendiente || partida.parcial || precio === null,
            materiales: Array.isArray(partida.materiales) ? partida.materiales : []
        };
    }

    function migrarCalculadora(borrador) {
        if (!Array.isArray(borrador.seleccionados)) return [];
        const ids = new Set(borrador.seleccionados);
        if ((ids.has('piso') || ids.has('impermeabilizacion')) && !partidasIncorporadas.some(p => p.trabajoCalculadora === 'base' && !p.baseSeparada)) {
            ids.add('base');
        }
        const campos = borrador.campos;
        const numero = (id, alternativo = null) => {
            const valor = campos[id];
            if (valor == null || String(valor).trim() === '') return alternativo;
            const convertido = Number(valor);
            return Number.isFinite(convertido) ? convertido : alternativo;
        };
        const largo = numero('largo-plan');
        const ancho = numero('ancho-plan');
        const alto = numero('alto-plan', 2.4);
        const vanos = ids.has('pintura') ? numero('vanos-plan', 0) : 0;
        const tieneMedidas = largo > 0 && largo <= 500 && ancho > 0 && ancho <= 500;
        const piso = tieneMedidas ? largo * ancho : numero('area');
        const muro = tieneMedidas && alto >= 1.5 && alto <= 10 && vanos >= 0 ? 2 * (largo + ancho) * alto - vanos : null;
        const cantidades = { piso, pared: muro, humedad: numero('humedad-plan'), puntos: numero('puntos-plan'),
            luces: numero('luces-plan'), muebles: numero('muebles-plan') };
        const incompleto = ((largo !== null || ancho !== null) && !tieneMedidas)
            || (ids.has('pintura') && !(alto >= 1.5 && alto <= 10)) || (muro !== null && muro < 0)
            || (ids.has('pintura') && tieneMedidas && vanos < 0)
            || (ids.has('electricidad') && cantidades.puntos !== null && !Number.isInteger(cantidades.puntos))
            || (ids.has('luces') && cantidades.luces !== null && !Number.isInteger(cantidades.luces))
            || ['humedad', 'puntos', 'luces', 'muebles'].some(id => {
                const trabajo = id === 'puntos' ? 'electricidad' : id;
                return ids.has(trabajo) && cantidades[id] < 0;
            }) || (ids.has('humedad') && muro !== null && cantidades.humedad > muro);
        if (!$('area').value && tieneMedidas) $('area').value = String(Math.round(piso * 100) / 100);

        return trabajosLegados.filter(t => ids.has(t.id)).map(t => {
            const medida = cantidades[t.base];
            const cantidad = medida > 0 ? medida : null;
            const propia = borrador.tarifas?.[t.id];
            const personalizada = Number.isFinite(propia) && propia >= 0 && propia <= 10000000;
            const fuente = fuentesTarifa[t.id];
            const estimar = window.MVEstimarServicios?.calcular;
            const detalle = cantidad && fuente && !personalizada && estimar?.({ servicio: fuente[0], id: fuente[1], cantidad });
            const total = incompleto || cantidad === null || (fuente && estimar && !personalizada && !detalle) ? null
                : Math.round((detalle?.total ?? cantidad * (personalizada ? propia : t.tarifa)) * 100) / 100;
            const superficie = ['pared', 'humedad'].includes(t.base) ? 'muro' : t.base === 'piso' ? 'piso' : 'cantidad';
            const medidasPiso = superficie === 'piso' && tieneMedidas ? { longitud: largo, ancho } : {};
            const medidasPared = t.base === 'pared' && tieneMedidas ? { longitud: 2 * (largo + ancho), ancho: alto, aberturas: vanos } : {};
            const nota = personalizada ? `Tarifa unitaria guardada de la estimación anterior · ${dinero(propia)} por ${t.unidad}.` : detalle?.nota;
            return { ...detalle, ...medidasPiso, ...medidasPared, origen: 'calculadora', clave: `calculadora|${t.id}`, id: t.id,
                trabajoCalculadora: t.id, trabajo: t.nombre, servicio: t.categoria, unidad: t.unidad, cantidad,
                superficie, superficieId: superficie, ambiente: campos['ambiente-plan'] || '', total, nota,
                materiales: detalle?.materiales || [], pendiente: total === null ? 'Revisa esta estimación anterior o sustitúyela en el planificador.' : false };
        });
    }

    function restaurarBorrador() {
        let borrador = null;
        try { borrador = JSON.parse(localStorage.getItem(BORRADOR_CLAVE) || 'null'); } catch {}
        try {
            if (!borrador) borrador = JSON.parse(sessionStorage.getItem(LEGADO_CLAVE) || 'null');
            sessionStorage.removeItem(LEGADO_CLAVE);
        } catch {}
        if (!borrador?.campos) return;
        formularioCampos.forEach(id => { if (typeof borrador.campos[id] === 'string') $(id).value = borrador.campos[id]; });
        if (typeof borrador.referenciaFicha === 'string' && /^MV-\d{8}-[A-Z0-9]{6}$/.test(borrador.referenciaFicha)) referenciaFicha = borrador.referenciaFicha;
        areaVinculada = borrador.areaVinculada ?? borrador.camposVinculados?.area ?? '';
        categoriasManuales.clear();
        for (const campo of servicios) {
            if (borrador.categorias?.includes(campo.value) && borrador.estimacion?.servicio !== campo.value) categoriasManuales.add(campo.value);
        }
        ambientesIncorporados = Array.isArray(borrador.ambientes) ? limpiarAmbientes(borrador.ambientes, true) : [];
        remodelaciones = borrador.remodelaciones && typeof borrador.remodelaciones === 'object' ? borrador.remodelaciones : {};
        remodelacionActual = typeof borrador.remodelacionActual === 'string' && Object.hasOwn(remodelaciones, borrador.remodelacionActual) ? borrador.remodelacionActual : '';
        presupuestoVinculado = typeof borrador.presupuestoVinculado === 'string' ? borrador.presupuestoVinculado : '';
        avisosDiseno = borrador.avisosDiseno && typeof borrador.avisosDiseno === 'object' ? borrador.avisosDiseno : {};
        const guardadas = Array.isArray(borrador.partidas) ? borrador.partidas : [filaDeServicios(borrador.estimacion)];
        const seguras = guardadas.map(p => p?.origen === 'servicios' ? filaDeServicios(p.propuesta, p) : p)
            .filter(p => p && typeof p.clave === 'string' && typeof p.trabajo === 'string' && ['servicios', '3d', 'calculadora', 'remodelacion'].includes(p.origen));
        partidasIncorporadas = seguras;
        const migradas = migrarCalculadora(borrador);
        partidasIncorporadas = Array.from(new Map([...migradas, ...seguras].map(p => [p.clave, p])).values());
        for (const clave of Object.keys(prioridades)) delete prioridades[clave];
        for (const partida of partidasIncorporadas) {
            const prioridad = borrador.prioridades?.[partida.clave] ?? (partida.origen === 'calculadora' ? borrador.prioridades?.[partida.id] : null);
            if ([1, 2, 3].includes(prioridad)) prioridades[partida.clave] = prioridad;
        }
    }

    function limpiarAmbientes(ambientes, admitirPendientes = false) {
        const medida = n => Number.isFinite(n) && n > 0 ? n : null;
        return ambientes.filter(a => a && a.id !== undefined && a.id !== null && typeof a.nombre === 'string'
            && (admitirPendientes || [a.largo, a.ancho, a.alto].every(medida)))
            .map(a => {
                const [largo, ancho, alto] = ['largo', 'ancho', 'alto'].map(eje => a.medidasEjemplo?.includes?.(eje) ? null : medida(a[eje]));
                const paredesBrutas = largo && ancho && alto ? 2 * (largo + ancho) * alto : null;
                let aberturas = Number.isFinite(a.aberturas) ? a.aberturas : null;
                if (paredesBrutas !== null && aberturas === null && Array.isArray(a.objetos) && window.MVPlanCostos) {
                    aberturas = ['fondo', 'lateral', 'frente', 'derecha'].reduce((suma, muro) =>
                        suma + (window.MVPlanCostos.medirSuperficie(a, muro)?.aberturas || 0), 0);
                }
                let diseno = null;
                if (a.diseno && typeof a.diseno === 'object' && !Array.isArray(a.diseno)) {
                    try { if (JSON.stringify(a.diseno).length <= 40000) diseno = structuredClone(a.diseno); } catch {}
                }
                return {
                    id: String(a.id), nombre: a.nombre, categoria: typeof a.categoria === 'string' ? a.categoria : 'Otro ambiente',
                    largo, ancho, alto, area: largo && ancho ? largo * ancho : null, paredesBrutas, diseno,
                    aberturas: aberturas === null || paredesBrutas === null ? null : Math.max(0, Math.min(aberturas, paredesBrutas))
                };
            });
    }

    function refrescarCamposIncorporados() {
        const campo = $('area');
        if (campo.value && campo.value !== areaVinculada) return;
        const areasServicios = new Set(partidasIncorporadas.filter(p => p.origen === 'servicios' && p.unidad === 'm²'
            && p.superficie === 'piso' && p.cantidad > 0).map(p => p.cantidad));
        const area = ambientesIncorporados.length ? (ambientesIncorporados.every(a => a.area !== null) ? ambientesIncorporados.reduce((total, a) => total + a.area, 0) : 0)
            : areasServicios.size === 1 ? [...areasServicios][0] : 0;
        areaVinculada = area > 0 ? String(Math.round(area * 100) / 100) : '';
        campo.value = areaVinculada;
    }

    function mismaPartida(a, b) {
        const valores = partida => [
            partida.trabajo, partida.servicio, partida.ambiente, partida.superficie, partida.cantidad, partida.unidad, partida.materiales,
            partida.total, partida.costoLabor, partida.costoAuxiliares, partida.diasTotales, partida.tarifaLabor, partida.pendiente,
            partida.longitud, partida.ancho, partida.aberturas, partida.nota, partida.detalle, partida.medidas,
            partida.material, partida.acabado, partida.modo, partida.ubicacion
        ];
        return JSON.stringify(valores(a)) === JSON.stringify(valores(b));
    }

    const paredesDiseno = new Set(['fondo', 'lateral', 'frente', 'derecha']);
    function tipoSuperficie(p) {
        if (paredesDiseno.has(p.superficieId)) return 'muro';
        return ['piso', 'techo', 'muro'].includes(p.superficieId) ? p.superficieId : p.superficie;
    }

    function superficieConcreta(id) {
        return paredesDiseno.has(id) || id === 'piso' || id === 'techo' || (typeof id === 'string' && id.startsWith('objeto-'));
    }

    function coinciden(a, b) {
        if (a.ambienteId && b.ambienteId && a.ambienteId !== b.ambienteId) return false;
        if (a.origen === '3d' && b.origen === '3d') return false;
        if (a.ambienteId && b.ambienteId && superficieConcreta(a.superficieId) && superficieConcreta(b.superficieId) && a.superficieId !== b.superficieId) return false;
        if (tipoSuperficie(a) !== tipoSuperficie(b)) return false;
        const legado = [a, b].some(p => p.origen === 'calculadora');
        const categoriasCloset = ['Carpintería', 'Mobiliario personalizado'];
        const esMismoCloset = a.id === 'closet' && b.id === 'closet' && categoriasCloset.includes(a.servicio) && categoriasCloset.includes(b.servicio);
        const conceptosIguales = (a.id === b.id && a.servicio === b.servicio) || esMismoCloset
            || (legado && a.trabajoCalculadora && a.trabajoCalculadora === b.trabajoCalculadora);
        if (conceptosIguales || sonPisosAlternativos(a.trabajoCalculadora, b.trabajoCalculadora)) return true;
        return a.trabajoCalculadora === 'pintura' && b.trabajoCalculadora === 'pintura';
    }

    function sonPisosAlternativos(a, b) {
        const tiposPiso = ['piso', 'laminado'];
        return tiposPiso.includes(a) && tiposPiso.includes(b);
    }

    function identidadTrabajo(partida) {
        const trabajo = trazarTrabajo(partida);
        if (sonPisosAlternativos(trabajo, trabajo) && tipoSuperficie(partida) === 'piso') return 'acabado-piso';
        if (trabajo === 'pintura' && tipoSuperficie(partida) === 'muro') return 'pintura';
        if (partida.id === 'closet' && ['Carpintería', 'Mobiliario personalizado'].includes(partida.servicio)) return 'closet';
        return `${partida.servicio}/${partida.id || partida.concepto}`;
    }

    function claveTrabajo(partida, ambienteId = partida.ambienteId) {
        return JSON.stringify([ambienteId, partida.superficieId || tipoSuperficie(partida) || '', identidadTrabajo(partida)]);
    }

    function filaRemodelacion(partida, habitaciones, propuestaId) {
        const fila = filaDelDiseno(partida, habitaciones);
        if (!fila || !servicios.some(campo => campo.value === fila.servicio)) return null;
        const tieneCantidad = Number.isFinite(fila.cantidad) && fila.cantidad > 0;
        const pendiente = fila.pendiente || (!tieneCantidad && 'Falta indicar la cantidad de trabajo.');
        return {
            ...fila, clave: claveTrabajo(fila), origen: 'remodelacion', remodelacionId: propuestaId, pendiente,
            ...(tieneCantidad ? {} : { total: null, costoMateriales: null, costoAuxiliares: null, costoLabor: null, diasTotales: null })
        };
    }

    function diferenciasRemodelacion(candidatas, externas) {
        return externas.map(anterior => ({ anterior, nuevas: candidatas.filter(nueva => coinciden(anterior, nueva)) }))
            .filter(coincidencia => coincidencia.nuevas.length);
    }

    function equivalentesEnAlcance(a, b) {
        const materiales = p => p.materiales.map(m => [m.nombre, m.unidad, m.cantidad, m.precio, m.importe]);
        return claveTrabajo(a) === claveTrabajo(b) && a.id === b.id && a.servicio === b.servicio
            && a.cantidad === b.cantidad && a.unidad === b.unidad && a.acabado === b.acabado && a.material === b.material
            && Boolean(a.pendiente) === Boolean(b.pendiente)
            && JSON.stringify(materiales(a)) === JSON.stringify(materiales(b))
            && ['total', 'costoMateriales', 'costoLabor', 'diasTotales'].every(campo =>
                a[campo] === b[campo] || (Number.isFinite(a[campo]) && Number.isFinite(b[campo]) && Math.abs(a[campo] - b[campo]) < .01));
    }

    function estadoRemodelacion(id = remodelacionActual) {
        if (!Object.hasOwn(remodelaciones, id)) return null;
        const datos = datosDelPresupuesto();
        return {
            ...remodelaciones[id], propuestaId: id, total: datos.hayPrecio ? datos.total : null,
            presupuesto: leerNumero('presupuesto-maximo'), plazo: datos.plazo, parcial: datos.parcial
        };
    }

    function avisoDeshacer(texto, boton = 'Deshacer y recuperar') {
        const aviso = $('aviso-cotizacion-undo');
        const accion = $('aviso-cotizacion-deshacer');
        if (!aviso || !accion) return;
        aviso.replaceChildren(document.createTextNode(`${texto} `), accion);
        accion.textContent = boton;
        aviso.hidden = false;
    }

    function deshacerRemodelacion() {
        const aplicacion = ultimaAplicacion;
        if (!aplicacion || aplicacion.actual !== partidasIncorporadas) return false;
        ultimaAplicacion = null;
        partidasIncorporadas = aplicacion.partidas;
        ambientesIncorporados = aplicacion.ambientes;
        remodelaciones = aplicacion.remodelaciones;
        remodelacionActual = aplicacion.remodelacionActual;
        if ($('presupuesto-maximo').value === presupuestoVinculado) {
            $('presupuesto-maximo').value = aplicacion.presupuesto;
            presupuestoVinculado = aplicacion.presupuestoVinculado;
        }
        for (const clave of Object.keys(prioridades)) delete prioridades[clave];
        Object.assign(prioridades, aplicacion.prioridades);
        $('aviso-cotizacion-undo').hidden = true;
        refrescarCamposIncorporados();
        guardarCambios();
        return true;
    }

    async function aplicarRemodelacion(resumen, { sincronizar = false } = {}) {
        const id = resumen?.propuestaId;
        if (typeof id !== 'string' || !/^[\w-]{1,100}$/.test(id) || !Array.isArray(resumen.habitaciones) || !resumen.habitaciones.length) return false;
        const vigente = estadoRemodelacion(id);
        if (sincronizar && !vigente) return false;
        const plano = window.MVPlano3D;
        const vinculadas = (plano?.estado?.()?.habitaciones || []).filter(h => h.propuestaId === id);
        const habitaciones = limpiarAmbientes(resumen.habitaciones.map(a => {
            const real = vinculadas.find(h => String(h.id) === String(a.id));
            const anterior = ambientesIncorporados.find(h => h.id === String(a.id));
            return { ...a, diseno: real ? plano.datosFicha?.(real) : anterior?.diseno };
        }), true);
        if (!habitaciones.length) return false;
        const ids = new Set(habitaciones.map(a => a.id));
        const anteriores = new Set(vigente?.ambienteIds || []);
        const metadatos = {
            ambienteIds: [...ids],
            estilo: String(resumen.estilo?.nombre || resumen.estilo || '').slice(0, 50),
            alcance: String(resumen.alcance?.nombre || resumen.alcance || '').slice(0, 60),
            conservar: Array.isArray(resumen.conservar) ? resumen.conservar.filter(item => typeof item === 'string').slice(0, 12) : []
        };
        const originales = [...(Array.isArray(resumen.partidas) ? resumen.partidas : []), ...(Array.isArray(resumen.pendientes) ? resumen.pendientes : [])];
        let candidatas = [...new Map(originales.map(partida => filaRemodelacion(partida, habitaciones, id)).filter(Boolean).map(fila => [fila.clave, fila])).values()];
        const listaOriginal = partidasIncorporadas;
        const propias = listaOriginal.filter(p => p.origen === 'remodelacion' && p.remodelacionId === id);
        const externas = listaOriginal.filter(p => !propias.includes(p));
        const coincidencias = diferenciasRemodelacion(candidatas, externas);
        const equivalentes = coincidencias.filter(({ anterior, nuevas }) => nuevas.length === 1 && equivalentesEnAlcance(anterior, nuevas[0]));
        const conflictos = coincidencias.filter(coincidencia => !equivalentes.includes(coincidencia));
        const borrar = new Set();
        const visualesConservados = new Set();
        if (conflictos.length) {
            const diferencias = conflictos.map(({ anterior, nuevas }) => `Cotización: ${etiquetaCoincidencia(anterior)}. Propuesta: ${nuevas.map(etiquetaCoincidencia).join('; ')}.`);
            const decision = sincronizar ? 'conservar' : await elegirCambio('Ya tienes trabajos para esta remodelación',
                'Revisa qué trabajos coinciden y elige si deseas mantener la estimación de la cotización o actualizarla con la propuesta.',
                'Actualizar partidas', 'Conservar presupuesto anterior', '', null, diferencias);
            if (decision === 'cancelar' || partidasIncorporadas !== listaOriginal) return false;
            if (decision === 'aceptar') conflictos.forEach(({ anterior }) => borrar.add(anterior));
            else {
                const conservar = new Set(conflictos.flatMap(({ nuevas }) => nuevas));
                for (const fila of conservar) visualesConservados.add(fila.ambienteId);
                candidatas = candidatas.filter(fila => !conservar.has(fila));
            }
        }
        for (const { anterior, nuevas } of equivalentes) {
            if (candidatas.includes(nuevas[0])) borrar.add(anterior);
        }
        const otras = externas.filter(p => !borrar.has(p));
        const habitacionesSiguientes = [...ambientesIncorporados.filter(a => !ids.has(a.id)
            && (!anteriores.has(a.id) || otras.some(fila => fila.ambienteId === a.id))), ...habitaciones.map(a => visualesConservados.has(a.id)
            ? { ...a, diseno: ambientesIncorporados.find(previo => previo.id === a.id)?.diseno || null } : a)];
        const campoMonto = $('presupuesto-maximo');
        const monto = Number.isFinite(resumen.presupuesto) && resumen.presupuesto >= 1 && resumen.presupuesto <= 10000000 ? String(resumen.presupuesto) : '';
        const puedeVincularMonto = !campoMonto.value || campoMonto.value === presupuestoVinculado;
        const iguales = !borrar.size && propias.length === candidatas.length
            && candidatas.every(p => propias.some(anterior => anterior.clave === p.clave && mismaPartida(anterior, p)));
        if (iguales && remodelacionActual === id && JSON.stringify(remodelaciones[id]) === JSON.stringify(metadatos)
            && JSON.stringify(ambientesIncorporados) === JSON.stringify(habitacionesSiguientes)
            && (!puedeVincularMonto || campoMonto.value === monto)) return true;
        const historial = { partidas: listaOriginal, ambientes: ambientesIncorporados, remodelaciones, remodelacionActual,
            presupuesto: campoMonto.value, presupuestoVinculado, prioridades: { ...prioridades } };
        for (const fila of candidatas) {
            const anterior = [...propias, ...borrar].find(p => claveTrabajo(p, fila.ambienteId) === fila.clave);
            if (anterior && prioridades[anterior.clave]) prioridades[fila.clave] = prioridades[anterior.clave];
        }
        partidasIncorporadas = [...otras, ...candidatas];
        ambientesIncorporados = habitacionesSiguientes;
        remodelaciones = { ...remodelaciones, [id]: metadatos };
        remodelacionActual = id;
        if (puedeVincularMonto) campoMonto.value = presupuestoVinculado = monto;
        if (!sincronizar) {
            ultimaRetirada = null;
            ultimaAplicacion = { ...historial, actual: partidasIncorporadas };
            avisoDeshacer('Se incorporó la propuesta.', 'Deshacer incorporación');
        } else if (ultimaAplicacion?.actual === listaOriginal) ultimaAplicacion.actual = partidasIncorporadas;
        refrescarCamposIncorporados();
        guardarCambios();
        return true;
    }

    function guardarCambios() {
        actualizar();
        actualizarResumenAutomatico();
        guardarBorrador();
        window.dispatchEvent(new Event('mv:cotizacion-cambiada'));
    }

    function etiquetaCoincidencia(partida) {
        const nombre = [partida.trabajo, partida.ambiente, partida.etiqueta || partida.superficieNombre].filter(Boolean).join(' · ');
        return `${nombre} · ${Number.isFinite(partida.total) ? dinero(partida.total) : 'Importe pendiente'}`;
    }

    async function importarServicios(propuesta, claveEdicion) {
        const editada = partidasIncorporadas.find(p => p.origen === 'servicios' && p.clave === claveEdicion);
        let recibida = filaDeServicios(propuesta, (editada && {
            ambienteId: editada.ambienteId, ambiente: editada.ambiente,
            superficieId: editada.ambienteId && editada.superficie === propuesta.superficie ? editada.superficieId : propuesta.superficie,
            baseSeparada: editada.trabajoCalculadora === 'base' && trazarTrabajo(propuesta) === 'base' && editada.baseSeparada
        }) || {});
        if (!recibida) return false;
        if (!claveEdicion && partidasIncorporadas.some(p => p.origen === 'servicios' && p.id === propuesta.id && p.servicio === propuesta.servicio
            && mismaPartida(p, filaDeServicios(propuesta, p)))) return true;
        const anterior = partidasIncorporadas.find(p => p.clave === recibida.clave);
        if (anterior && mismaPartida(anterior, recibida) && (!editada || editada === anterior)) return true;
        const vigente = editada || anterior;
        const borrar = [...new Set([anterior, editada].filter(Boolean))];
        if (vigente) {
            if (!await confirmarCambio('¿Actualizar la partida de Servicios?',
                `${vigente.trabajo} · ${dinero(vigente.total)}. Nueva estimación por ${dinero(recibida.total)}.`, 'Actualizar partida', 'Mantener lo cotizado')) return false;
            if (anterior && editada && anterior !== editada && !await confirmarCambio('¿Unir dos partidas de Servicios?',
                `Ya tienes «${anterior.trabajo}» para ese mismo alcance. Al continuar quedará una sola partida con la nueva estimación.`, 'Unir partidas')) return false;
        }
        const mismaIntervencion = vigente && vigente.id === recibida.id && vigente.servicio === recibida.servicio && vigente.superficieId === recibida.superficieId;
        const conflictos = partidasIncorporadas.filter(p => !borrar.includes(p) && coinciden(p, recibida) && !(mismaIntervencion && coinciden(p, vigente)));
        if (conflictos.length) {
            const reemplazo = { partidas: conflictos, partida: null };
            const enResumen = conflictos.length === 1 ? ` Coincide con ${etiquetaCoincidencia(conflictos[0])}.` : ' Elige qué partida quieres reemplazar.';
            const separar = recibida.ambienteId ? '' : 'Añadir como otro trabajo';
            const decision = await elegirCambio('Hay trabajos similares en tu presupuesto',
                `${recibida.trabajo} · ${dinero(recibida.total)}.${enResumen}${separar ? ' Añádelo por separado si corresponde a otro espacio o intervención.' : ''}`,
                'Reemplazar partida', 'Mantener lo cotizado', separar, reemplazo);
            if (decision === 'cancelar') return false;
            if (decision === 'aceptar' && reemplazo.partida) {
                const destino = reemplazo.partida;
                borrar.push(destino);
                if (destino.ambienteId) recibida = filaDeServicios(propuesta, {
                    ambienteId: destino.ambienteId, ambiente: destino.ambiente, superficieId: destino.superficieId,
                    baseSeparada: destino.baseSeparada
                });
            }
        }
        partidasIncorporadas = [...partidasIncorporadas.filter(p => !borrar.includes(p)), recibida];
        refrescarCamposIncorporados();
        guardarCambios();
        return true;
    }

    async function aplicarDiseno(resumen) {
        if (!Array.isArray(resumen?.habitaciones) || !resumen.habitaciones.length) return false;
        const habitaciones = limpiarAmbientes(resumen.habitaciones.map(a => ({ ...a,
            diseno: window.MVPlano3D?.datosFicha?.(a) || null
        })), true);
        if (!habitaciones.length) return false;
        const ids = new Set(habitaciones.map(a => a.id));
        const candidatas = [...(Array.isArray(resumen.partidas) ? resumen.partidas : []), ...(Array.isArray(resumen.pendientes) ? resumen.pendientes : [])]
            .map(p => filaDelDiseno(p, habitaciones)).filter(Boolean);
        const anteriores = partidasIncorporadas.filter(p => p.origen === '3d' && ids.has(p.ambienteId));
        const porClave = new Map(candidatas.map(p => [p.clave, p]));
        const sinCambios = new Set(anteriores.filter(p => porClave.has(p.clave) && mismaPartida(p, porClave.get(p.clave))).map(p => p.clave));
        const cambios = anteriores.filter(p => !sinCambios.has(p.clave));
        let nuevas = [...porClave.values()].filter(p => !sinCambios.has(p.clave));
        const personalizadas = partidasIncorporadas.filter(p => p.origen === 'remodelacion' && ids.has(p.ambienteId));
        const solapamientoPersonalizado = diferenciasRemodelacion(nuevas, personalizadas);
        const equivalentes = solapamientoPersonalizado.filter(({ anterior, nuevas: coincidencias }) => coincidencias.length === 1 && equivalentesEnAlcance(anterior, coincidencias[0]));
        const sustituibles = solapamientoPersonalizado.filter(coincidencia => !equivalentes.includes(coincidencia));
        const conservar = new Set(equivalentes.flatMap(({ nuevas: coincidencias }) => coincidencias));
        const borrar = [];
        if (sustituibles.length) {
            const diferencias = sustituibles.map(({ anterior, nuevas: coincidencias }) => `Cotización: ${etiquetaCoincidencia(anterior)}. Diseño: ${coincidencias.map(etiquetaCoincidencia).join('; ')}.`);
            const decision = await elegirCambio('Ya tienes estos trabajos en la cotización',
                'El diseño y la propuesta incluyen trabajos del mismo ambiente. Elige cuál debe quedar en el presupuesto.',
                'Actualizar con el diseño', 'Conservar presupuesto anterior', '', null, diferencias);
            if (decision === 'cancelar') return false;
            if (decision === 'aceptar') borrar.push(...sustituibles.map(({ anterior }) => anterior));
            else sustituibles.flatMap(({ nuevas: coincidencias }) => coincidencias).forEach(p => conservar.add(p));
        }
        nuevas = nuevas.filter(p => !conservar.has(p));
        const solapadas = nuevas.filter(p => partidasIncorporadas.some(anterior => !borrar.includes(anterior) && coinciden(anterior, p)));
        const ambientesSolapados = new Set(solapadas.map(p => p.ambienteId));
        const relacionados = cambios.filter(p => ambientesSolapados.has(p.ambienteId));
        const independientes = cambios.filter(p => !ambientesSolapados.has(p.ambienteId));
        const conservarAmbientes = idsConservados => {
            nuevas = nuevas.filter(p => !idsConservados.has(p.ambienteId));
            idsConservados.forEach(id => ids.delete(id));
        };
        if (independientes.length) {
            const nombres = [...new Set(independientes.map(p => `${p.trabajo} (${p.ambiente})`))].slice(0, 4).join(', ');
            const actualizarSeleccion = await confirmarCambio('¿Actualizar las partidas del diseño?',
                `${nombres}. Se actualizarán los trabajos modificados y se retirarán los que quitaste del diseño.`, 'Actualizar partidas');
            if (actualizarSeleccion) borrar.push(...independientes);
            else conservarAmbientes(new Set(independientes.map(p => p.ambienteId)));
        }
        if (solapadas.length) {
            const nombres = [...new Set(solapadas.map(p => p.trabajo))].slice(0, 4).join(', ');
            const actualizacion = relacionados.length ? ' Si continúas, también se actualizarán las partidas del diseño en esos ambientes.' : '';
            const decision = await elegirCambio('Hay trabajos similares en tu presupuesto',
                `${nombres}.${actualizacion} Puedes incorporarlos por separado si corresponden a otro espacio o intervención.`,
                'Sustituir coincidencias', 'Conservar partidas', 'Incorporar por separado');
            if (decision === 'cancelar') conservarAmbientes(ambientesSolapados);
            else borrar.push(...relacionados);
            if (decision === 'aceptar') {
                borrar.push(...partidasIncorporadas.filter(p => solapadas.some(nueva => coinciden(p, nueva))));
            }
        }
        if (!ids.size) return false;
        ambientesIncorporados = [
            ...ambientesIncorporados.filter(a => !ids.has(a.id)), ...habitaciones.filter(a => ids.has(a.id))
        ];
        const aberturasTotales = Number.isFinite(resumen.aberturas) ? resumen.aberturas : null;
        if (habitaciones.length === 1 && ids.has(habitaciones[0].id) && habitaciones[0].aberturas === null && habitaciones[0].paredesBrutas !== null) {
            habitaciones[0].aberturas = aberturasTotales;
        }
        for (const id of ids) {
            const avisos = Array.isArray(resumen.pendientes) ? resumen.pendientes.filter(p => String(p?.ambienteId ?? '') === id && !filaDelDiseno(p, habitaciones)) : [];
            if (avisos.length) avisosDiseno[id] = avisos.map(p => typeof p.pendiente === 'string' ? p.pendiente : 'Faltan datos para estimar un trabajo.');
            else delete avisosDiseno[id];
        }
        partidasIncorporadas = [...partidasIncorporadas.filter(p => !borrar.includes(p)), ...nuevas];
        refrescarCamposIncorporados();
        guardarCambios();
        return true;
    }

    function sincronizarSeleccion() {
        for (const casilla of servicios) {
            const asociado = partidasIncorporadas.some(p => p.servicio === casilla.value);
            casilla.checked = asociado || categoriasManuales.has(casilla.value);
        }
    }

    function detalleAmbiente(ambiente) {
        if (ambiente.area === null) return `${ambiente.nombre} · Medidas pendientes`;
        if (ambiente.alto === null) return `${ambiente.nombre} · ${decimal(ambiente.largo)} × ${decimal(ambiente.ancho)} m · ${decimal(ambiente.area)} m² de piso · Altura pendiente`;
        const pared = ambiente.aberturas === null ? ambiente.paredesBrutas : ambiente.paredesBrutas - ambiente.aberturas;
        return `${ambiente.nombre} · ${decimal(ambiente.largo)} × ${decimal(ambiente.ancho)} × ${decimal(ambiente.alto)} m · ${decimal(ambiente.area)} m² de piso · ${decimal(pared)} m² de paredes`;
    }

    function datosDelPresupuesto() {
        const filas = partidasIncorporadas;
        const total = Math.round(filas.reduce((suma, p) => suma + (Number.isFinite(p.total) ? p.total : 0), 0) * 100) / 100;
        const hayPrecio = filas.some(p => Number.isFinite(p.total));
        const plazo = filas.reduce((suma, p) => suma + (Number.isFinite(p.diasTotales) ? p.diasTotales : 0), 0);
        const parcial = filas.some(p => p.pendiente || !Number.isFinite(p.total)) || Object.values(avisosDiseno).some(a => a?.length);
        return { filas, total, hayPrecio, plazo, parcial };
    }

    function pintarIncorporadas() {
        const seccion = $('est-importado');
        const lista = $('est-importado-lista');
        seccion.hidden = !partidasIncorporadas.length && !ambientesIncorporados.length;
        const abiertos = new Set([...lista.querySelectorAll('details[open][data-partida]')].map(detalle => detalle.dataset.partida));
        lista.replaceChildren();
        if (seccion.hidden) return;
        const suma = campo => partidasIncorporadas.reduce((total, p) => total + (Number.isFinite(p[campo]) ? p[campo] : 0), 0);
        const parcial = partidasIncorporadas.some(p => p.pendiente || !Number.isFinite(p.total)) || Object.values(avisosDiseno).some(a => a?.length);
        const piezas = [
            ambientesIncorporados.length ? `${ambientesIncorporados.length} ambiente${ambientesIncorporados.length === 1 ? '' : 's'}` : '',
            partidasIncorporadas.length === 1 ? partidasIncorporadas[0].trabajo : `${partidasIncorporadas.length} partidas`,
            parcial ? 'Estimación parcial' : ''
        ].filter(Boolean);
        $('est-importado-subtitulo').textContent = piezas.join(' · ');
        $('est-importado-total').textContent = partidasIncorporadas.some(p => Number.isFinite(p.total)) ? dinero(suma('total')) : '—';
        $('est-importado-materiales').textContent = dinero(suma('costoMateriales'));
        $('est-importado-mano').textContent = dinero(suma('costoLabor'));
        const extra = $('est-importado-auxiliares');
        if (extra) extra.textContent = dinero(suma('costoAuxiliares'));
        const dias = suma('diasTotales');
        $('est-importado-dias').textContent = dias ? `${dias} día${dias === 1 ? '' : 's'} de referencia` : '—';
        for (const ambiente of ambientesIncorporados) {
            const bloque = document.createElement('div');
            const fila = document.createElement('p');
            fila.className = 'est-importado-material';
            const trabajosAmbiente = partidasIncorporadas.filter(p => p.ambienteId === ambiente.id);
            const total = trabajosAmbiente.reduce((suma, p) => suma + (Number.isFinite(p.total) ? p.total : 0), 0);
            fila.textContent = `${detalleAmbiente(ambiente)}${trabajosAmbiente.some(p => Number.isFinite(p.total)) ? ` · ${dinero(total)}` : ''}`;
            const acciones = document.createElement('div');
            acciones.className = 'est-importado-acciones';
            const retirar = document.createElement('button');
            retirar.type = 'button';
            retirar.textContent = 'Retirar ambiente del presupuesto';
            retirar.addEventListener('click', async () => {
                if (!await confirmarCambio('¿Retirar el ambiente del presupuesto?',
                    `${ambiente.nombre} y sus partidas se retirarán de esta cotización. El diseño 3D sigue disponible.`, 'Retirar ambiente')) return;
                ultimaRetirada = { ambiente, partidas: trabajosAmbiente, avisos: avisosDiseno[ambiente.id] };
                ambientesIncorporados = ambientesIncorporados.filter(a => a.id !== ambiente.id);
                partidasIncorporadas = partidasIncorporadas.filter(p => p.ambienteId !== ambiente.id);
                delete avisosDiseno[ambiente.id];
                ultimaAplicacion = null;
                avisoDeshacer('Se retiró un ambiente.');
                refrescarCamposIncorporados();
                guardarCambios();
            });
            acciones.append(retirar);
            bloque.append(fila, acciones);
            lista.append(bloque);
        }
        for (const p of partidasIncorporadas) {
            const bloque = document.createElement('details');
            bloque.className = 'est-importado-partida';
            bloque.dataset.partida = p.clave;
            bloque.open = abiertos.has(p.clave);
            const titulo = document.createElement('summary');
            const origen = { '3d': 'Planificador 3D', servicios: 'Servicios', remodelacion: 'Propuesta personalizada' }[p.origen] || 'Estimación anterior';
            const metas = [p.ambiente, p.etiqueta || p.superficieNombre, origen].filter(Boolean);
            const importe = Number.isFinite(p.total) ? dinero(p.total) : 'Pendiente';
            titulo.textContent = `${p.trabajo} · ${metas.join(' · ')} · ${importe}${p.pendiente && Number.isFinite(p.total) ? ' (parcial)' : ''}`;
            bloque.append(titulo);
            for (const linea of lineasPartida(p, false)) {
                const texto = document.createElement('div');
                texto.className = 'est-importado-material';
                texto.textContent = linea;
                bloque.append(texto);
            }
            const acciones = document.createElement('div');
            acciones.className = 'est-importado-acciones';
            if (p.origen === 'servicios') {
                const editar = document.createElement('a');
                const query = new URLSearchParams({ editar: JSON.stringify(p.propuesta), partida: p.clave });
                editar.href = `servicios.html?${query.toString()}#servicios`;
                editar.target = '_blank';
                editar.rel = 'noopener noreferrer';
                editar.textContent = 'Editar en Servicios';
                acciones.append(editar);
            }
            const quitar = document.createElement('button');
            quitar.type = 'button';
            quitar.textContent = 'Retirar partida';
            quitar.addEventListener('click', async () => {
                if (!await confirmarCambio('¿Retirar esta partida?', p.trabajo, 'Retirar')) return;
                ultimaRetirada = { partidas: [p] };
                partidasIncorporadas = partidasIncorporadas.filter(actual => actual.clave !== p.clave);
                ultimaAplicacion = null;
                avisoDeshacer('Se retiró una partida.');
                refrescarCamposIncorporados();
                guardarCambios();
            });
            acciones.append(quitar);
            bloque.append(acciones);
            lista.append(bloque);
        }
        for (const avisos of Object.values(avisosDiseno)) {
            for (const aviso of avisos) {
                const p = document.createElement('p');
                p.textContent = aviso;
                lista.append(p);
            }
        }
    }

    function lineasPartida(p, encabezado = true) {
        const titulo = [p.trabajo, p.ambiente, p.etiqueta || p.superficieNombre].filter(Boolean).join(' · ');
        const cantidad = Number.isFinite(p.cantidad) ? `${decimal(p.cantidad)} ${p.unidad}` : 'Cantidad pendiente';
        const precio = Number.isFinite(p.total) ? dinero(p.total) : 'Importe pendiente';
        const geometria = p.longitud > 0 && p.ancho > 0
            ? `Medidas: ${decimal(p.longitud)} × ${decimal(p.ancho)} m${p.aberturas > 0 ? ` · ${decimal(p.aberturas)} m² de aberturas` : ''}.` : '';
        const materiales = (p.materiales || []).map(m => {
            const cantidadMaterial = `${m.nombre}: ${decimal(m.cantidad)} ${m.unidad}`;
            return Number.isFinite(m.precio) && Number.isFinite(m.importe)
                ? `${cantidadMaterial} × ${dinero(m.precio)} = ${dinero(m.importe)}`
                : `${cantidadMaterial} · Precio pendiente`;
        });
        const tota = [
            Number.isFinite(p.costoMateriales) ? `Materiales: ${dinero(p.costoMateriales)}` : '',
            Number.isFinite(p.costoLabor) ? `Mano de obra: ${dinero(p.costoLabor)}` : '',
            p.costoAuxiliares > 0 ? `Auxiliares incluidos: ${dinero(p.costoAuxiliares)}` : '',
            p.diasTotales ? `Plazo: ${p.diasTotales} día${p.diasTotales === 1 ? '' : 's'}` : ''
        ].filter(Boolean).join(' · ');
        const motivo = typeof p.pendiente === 'string' ? p.pendiente : (p.pendiente ? 'Estimación pendiente o parcial.' : '');
        const medidas = Array.isArray(p.medidas) ? p.medidas : [p.medidas?.ancho, p.medidas?.fondo, p.medidas?.alto];
        const medidasValidas = medidas.filter(valor => valor > 0);
        const dimensiones = medidasValidas.length ? `Medidas: ${medidasValidas.map(v => decimal(v)).join(' × ')} m` : '';
        const acabado = [p.material, p.acabado].filter(Boolean).join(' · ');
        const superficie = Number.isFinite(p.areaBruta) ? `Superficie: ${decimal(p.areaBruta)} m²${p.aberturas > 0 ? ` · Aberturas: ${decimal(p.aberturas)} m²` : ''}` : '';
        return [
            encabezado ? `• ${titulo}: ${cantidad} · ${precio}` : `${cantidad} · ${precio}`,
            dimensiones || geometria, superficie, acabado, ...materiales, tota, motivo, p.nota
        ].filter(Boolean);
    }

    function actualizarResumenAutomatico() {
        const campo = $('detalle');
        const etiqueta = campo.labels[0];
        const resumen = $('resumen-propuesta-cotizacion');
        const tieneAlcance = Boolean(ambientesIncorporados.length || partidasIncorporadas.length || alcanceAsistido);
        const cambiaObligatoriedad = campo.required === tieneAlcance;
        campo.required = !tieneAlcance;
        if (etiqueta) etiqueta.textContent = tieneAlcance ? 'Observaciones del proyecto (opcional)' : 'Describe brevemente tu proyecto *';
        if (resumen) {
            resumen.hidden = !tieneAlcance;
            const cantidades = [
                ambientesIncorporados.length && `${ambientesIncorporados.length} ${ambientesIncorporados.length === 1 ? 'ambiente' : 'ambientes'}`,
                partidasIncorporadas.length && `${partidasIncorporadas.length} ${partidasIncorporadas.length === 1 ? 'partida' : 'partidas'}`
            ].filter(Boolean).join(' · ');
            resumen.textContent = cantidades ? `Alcance incorporado · ${cantidades}` : 'Alcance incorporado con MAVI';
        }
        if (cambiaObligatoriedad) campo.dispatchEvent(new Event('input', { bubbles: true }));
    }

    restaurarBorrador();
    refrescarCamposIncorporados();
    let propuestaURL = null;
    const cadena = parametros.get('propuesta');
    if (cadena && cadena.length < 12000) {
        try { propuestaURL = JSON.parse(cadena); } catch {}
    }
    const preseleccion = parametros.get('servicio');
    if (preseleccion && !propuestaURL) {
        const servicio = servicios.find(c => normalizar(c.value) === normalizar(preseleccion));
        if (servicio) categoriasManuales.add(servicio.value);
    }

    $('aviso-cotizacion-deshacer').addEventListener('click', async () => {
        if (ultimaAplicacion?.actual === partidasIncorporadas) {
            deshacerRemodelacion();
            return;
        }
        const retirada = ultimaRetirada;
        if (retirada) {
            const restituibles = retirada.partidas.filter(p => !partidasIncorporadas.some(actual => actual.clave === p.clave));
            const hayConflicto = restituibles.some(p => partidasIncorporadas.some(actual => coinciden(actual, p) ||
                (actual.origen === '3d' && p.origen === '3d' && actual.ambienteId === p.ambienteId && actual.superficieId === p.superficieId)));
            if (hayConflicto && !await confirmarCambio('¿Recuperar como partidas separadas?',
                'Desde que retiraste estas partidas se añadieron trabajos similares. Recupéralas si corresponden a otro trabajo o espacio.', 'Recuperar por separado')) return;
            if (ultimaRetirada !== retirada) return;
            partidasIncorporadas.push(...restituibles);
            if (retirada.ambiente && !ambientesIncorporados.some(a => a.id === retirada.ambiente.id)) {
                ambientesIncorporados.push(retirada.ambiente);
                if (retirada.avisos) avisosDiseno[retirada.ambiente.id] = retirada.avisos;
            }
            refrescarCamposIncorporados();
            guardarCambios();
        }
        ultimaRetirada = null;
        $('aviso-cotizacion-undo').hidden = true;
    });

    $('area').addEventListener('input', () => { areaVinculada = ''; guardarBorrador(); });
    $('tipo-espacio').addEventListener('change', guardarBorrador);
    servicios.forEach(campo => campo.addEventListener('change', () => {
        if (campo.checked) categoriasManuales.add(campo.value);
        else categoriasManuales.delete(campo.value);
        actualizar();
        guardarBorrador();
    }));
    $('presupuesto-maximo').addEventListener('input', () => { presupuestoVinculado = ''; planificar(); guardarBorrador(); });

    window.addEventListener('mv:moneda-cambiada', () => actualizar());
    window.addEventListener('storage', evento => {
        if (evento.key !== BORRADOR_CLAVE || !evento.newValue || modalCambio?.open) return;
        restaurarBorrador();
        refrescarCamposIncorporados();
        actualizar();
        actualizarResumenAutomatico();
    });
    function enfocarPresupuesto() {
        const seccion = $('est-importado');
        if (seccion.hidden) return;
        const opciones = $('cotizacion-opciones');
        if (opciones) opciones.open = true;
        seccion.focus({ preventScroll: true });
        seccion.scrollIntoView?.({ block: 'nearest' });
    }

    function revisarDisenoMavi() {
        const estado = window.MVPlano3D?.estado();
        if (!estado || !window.MVPlanCostos) return { diferenciasDiseno: [], pendientesDiseno: [], nuevas: [] };
        const omisiones = estado.preferencias?.ambientesOmitidos || [];
        const seleccion = estado.habitaciones.filter(habitacion => !omisiones.includes(habitacion.id));
        const resultado = window.MVPlanCostos.calcular(seleccion);
        const ambientes = limpiarAmbientes(seleccion, true);
        const partidas = resultado.partidas.map(partida => filaDelDiseno(partida, ambientes)).filter(Boolean);
        const incorporadas = partidasIncorporadas.filter(partida => partida.origen === '3d');
        const anteriores = new Map(incorporadas.map(partida => [partida.clave, partida]));
        const remodelacionPorAlcance = new Map(partidasIncorporadas.filter(partida => partida.origen === 'remodelacion')
            .map(partida => [claveTrabajo(partida), partida]));
        const esNueva = partida => {
            const anterior = anteriores.get(partida.clave);
            if (anterior) return !mismaPartida(partida, anterior);
            const vinculada = remodelacionPorAlcance.get(claveTrabajo(partida));
            return !vinculada || !equivalentesEnAlcance(vinculada, partida);
        };
        const actuales = new Map(partidas.map(partida => [partida.clave, partida]));
        const nombres = new Map(ambientesIncorporados.map(ambiente => [ambiente.id, ambiente]));
        const diferenciasDiseno = [];
        for (const ambiente of ambientes) {
            const guardado = nombres.get(ambiente.id);
            const altas = partidas.filter(partida => partida.ambienteId === ambiente.id && esNueva(partida));
            const bajas = incorporadas.filter(partida => partida.ambienteId === ambiente.id && !actuales.has(partida.clave));
            const origen = seleccion.find(habitacion => String(habitacion.id) === ambiente.id);
            const cambios = [];
            if (guardado && ['largo', 'ancho', 'alto', 'aberturas', 'nombre'].some(campo => guardado[campo] !== ambiente[campo])) cambios.push('Cambió el ambiente o sus medidas.');
            if (guardado?.diseno && origen && window.MVPlano3D?.datosFicha
                && JSON.stringify(guardado.diseno) !== JSON.stringify(window.MVPlano3D.datosFicha(origen))) cambios.push('La vista actual del diseño difiere de la que incorporaste.');
            if (!guardado && (origen.editado || origen.propuestaId || origen.objetos?.length || altas.length)) cambios.push('El ambiente todavía está en el diseño.');
            if (altas.length) cambios.push(`${altas.length} ${altas.length === 1 ? 'partida nueva o modificada' : 'partidas nuevas o modificadas'}.`);
            if (bajas.length) cambios.push(`${bajas.length} ${bajas.length === 1 ? 'partida retirada del diseño' : 'partidas retiradas del diseño'}.`);
            if (cambios.length) diferenciasDiseno.push({ id: ambiente.id, ambiente: ambiente.nombre, cambios });
        }
        for (const ambiente of ambientesIncorporados) {
            if ((ambiente.diseno || incorporadas.some(partida => partida.ambienteId === ambiente.id))
                && !estado.habitaciones.some(habitacion => String(habitacion.id) === ambiente.id)) {
                diferenciasDiseno.push({ id: ambiente.id, ambiente: ambiente.nombre, cambios: ['El ambiente se retiró del diseño y sigue en la cotización.'] });
            }
        }
        const pendientesDiseno = resultado.pendientes.map(partida => ({ trabajo: partida.trabajo, ambiente: partida.ambiente, causa: partida.pendiente }));
        const nuevas = partidas.filter(esNueva);
        return { diferenciasDiseno, pendientesDiseno, nuevas };
    }

    function revisarMavi() {
        const presupuesto = datosDelPresupuesto();
        const { diferenciasDiseno, pendientesDiseno, nuevas } = revisarDisenoMavi();
        const incompletas = presupuesto.filas.filter(partida => partida.pendiente || !Number.isFinite(partida.total)).map(partida => ({
            trabajo: partida.trabajo, ambiente: partida.ambiente, causa: typeof partida.pendiente === 'string' ? partida.pendiente : 'Revisa la cantidad o los precios de esta partida.'
        }));
        for (const [id, avisos] of Object.entries(avisosDiseno)) {
            if (!Array.isArray(avisos)) continue;
            for (const causa of avisos) incompletas.push({ trabajo: 'Presupuesto del diseño', ambiente: ambientesIncorporados.find(ambiente => ambiente.id === id)?.nombre, causa });
        }
        const coincidencias = [];
        for (const [indice, fila] of [...presupuesto.filas, ...nuevas].entries()) {
            for (const otra of presupuesto.filas.slice(indice + 1)) {
                if (coinciden(fila, otra)) coincidencias.push({ trabajo: fila.trabajo, otro: otra.trabajo, ambiente: fila.ambiente || otra.ambiente });
            }
            if (indice >= presupuesto.filas.length) {
                for (const otra of presupuesto.filas) {
                    if (coinciden(fila, otra)) coincidencias.push({ trabajo: fila.trabajo, otro: otra.trabajo, ambiente: fila.ambiente || otra.ambiente });
                }
            }
        }
        return { campos: window.MVFormularios?.diagnosticar(formulario) || [], incompletas, pendientesDiseno, diferenciasDiseno, coincidencias,
            incorporadas: presupuesto.filas.length, total: presupuesto.hayPrecio ? presupuesto.total : null,
            importe: presupuesto.hayPrecio ? dinero(presupuesto.total) : '', plazo: presupuesto.plazo, parcial: presupuesto.parcial };
    }

    const propuestasMavi = new Map();
    let claveMavi = 0;
    const textoMavi = (valor, maximo = 180) => typeof valor === 'string' ? valor.replace(/[\s\u0000-\u001f]+/g, ' ').trim().slice(0, maximo) : '';
    const listaMavi = valor => Array.isArray(valor) ? [...new Set(valor.map(item => textoMavi(item)).filter(Boolean))].slice(0, 6) : [textoMavi(valor)].filter(Boolean);

    function prepararMavi(datos = {}) {
        const presupuesto = datosDelPresupuesto();
        const solicitados = Array.isArray(datos.servicios) ? datos.servicios : (datos.servicios == null ? [] : [datos.servicios]);
        const categorias = servicios.filter(casilla => solicitados.includes(casilla.value)).map(casilla => casilla.value);
        const conocidos = servicios.filter(casilla => casilla.checked).map(casilla => casilla.value);
        const especialidades = [...new Set([...categorias, ...conocidos])];
        const ambiente = textoMavi(datos.ambiente) || ambientesIncorporados.map(a => a.nombre).join(', ');
        const obra = textoMavi(datos.proyecto, 250);
        const dimensiones = ['largo', 'ancho', 'alto'].flatMap(eje => {
            const valor = datos.medidas?.[eje];
            return Number.isFinite(valor) && valor > 0 ? [`${decimal(valor)} m de ${eje}`] : [];
        });
        const trabajos = [...new Set([...listaMavi(datos.trabajos), ...presupuesto.filas.map(partida => partida.trabajo)])];
        const materiales = listaMavi(datos.materiales);
        const monto = datos.monto;
        const lineas = [
            obra && `Proyecto · ${obra}`,
            ambiente && `Ambiente · ${ambiente}`,
            dimensiones.length && `Medidas indicadas · ${dimensiones.join(', ')}`,
            especialidades.length && `Servicios · ${especialidades.join(', ')}`,
            trabajos.length && `Trabajos · ${trabajos.join(', ')}`,
            materiales.length && `Acabados o materiales · ${materiales.join(', ')}`,
            Number.isFinite(monto) && monto > 0 && `Presupuesto indicado · ${dinero(monto)}`
        ].filter(Boolean);
        if (!lineas.length) return { ok: false, motivo: 'Indica el ambiente, los trabajos o la descripción del proyecto para preparar un resumen.' };

        const propuesta = { ok: true, texto: lineas.join('\n'), servicios: categorias, huella: String(++claveMavi) };
        if (propuestasMavi.size >= 6) propuestasMavi.delete(propuestasMavi.keys().next().value);
        propuestasMavi.set(propuesta.huella, { texto: propuesta.texto, servicios: categorias });
        return propuesta;
    }

    function aplicarMavi(propuesta, { modo } = {}) {
        if (modo === 'conservar') return { ok: true, conservado: true };
        const guardada = propuestasMavi.get(propuesta?.huella || propuesta);
        if (!guardada || modo !== 'actualizar') return { ok: false, motivo: 'Revisa y confirma la propuesta actual para incorporarla.' };
        alcanceAsistido = guardada.texto;
        for (const servicio of guardada.servicios) categoriasManuales.add(servicio);
        guardarCambios();
        return { ok: true };
    }

    function organizarMavi(monto, { confirmado } = {}) {
        if (confirmado !== true) return { ok: false, motivo: 'Confirma el monto antes de colocarlo en el presupuesto por etapas.' };
        const campo = $('presupuesto-maximo');
        const minimo = Number(campo.min) || 1;
        const maximo = Number(campo.max) || 10000000;
        if (!Number.isFinite(monto) || monto < minimo || monto > maximo || Math.abs(monto * 100 - Math.round(monto * 100)) > 1e-6) {
            return { ok: false, motivo: `Indica un presupuesto entre S/ ${decimal(minimo)} y S/ ${decimal(maximo)}, con hasta dos decimales.` };
        }
        const presupuesto = datosDelPresupuesto();
        if (!presupuesto.filas.length) return { ok: false, motivo: 'Incorpora primero los trabajos de Servicios o del planificador a la cotización.' };
        if (presupuesto.parcial) return { ok: false, motivo: 'Completa las cantidades y precios de las partidas antes de distribuirlas por etapas.' };
        campo.value = String(monto);
        planificar();
        guardarBorrador();
        if (!ultimoPlan) return { ok: false, motivo: 'Revisa los datos del presupuesto en el organizador.' };
        const faltante = Math.max(0, presupuesto.total - monto);
        return { ok: true, monto, importe: dinero(monto), resumen: resumenPresupuesto(), faltante, faltanteTexto: dinero(faltante),
            primeraEtapa: ultimoPlan.primeraEtapa.map(partida => partida.nombre), segundaEtapa: ultimoPlan.segundaEtapa.map(partida => partida.nombre) };
    }

    function gruposDeFicha(filas) {
        const grupos = new Map(ambientesIncorporados.map(ambiente => [ambiente.id, { ...ambiente, partidas: [] }]));
        const generales = new Map();
        for (const partida of filas) {
            const ambiente = grupos.get(partida.ambienteId);
            if (ambiente) {
                ambiente.partidas.push(partida);
                continue;
            }
            const nombre = partida.ambiente ? `${partida.servicio} · ${partida.ambiente}` : partida.servicio || 'Trabajos generales';
            if (!generales.has(nombre)) generales.set(nombre, { id: `servicio-${generales.size + 1}`, nombre, general: true, origen: 'servicios', diseno: null, partidas: [] });
            generales.get(nombre).partidas.push(partida);
        }
        return [...grupos.values(), ...generales.values()];
    }

    function observacionesDeFicha() {
        return $('detalle').value.trim().split(/\r?\n\s*\r?\n/).filter(bloque =>
            !titulosGenerados.some(titulo => bloque.split(/\r?\n/, 1)[0] === titulo)).join('\n\n').trim();
    }

    function ficha() {
        const presupuesto = datosDelPresupuesto();
        const comparacion = compararPresupuesto(presupuesto);
        const revision = revisarMavi();
        const propuesta = estadoRemodelacion();
        const inmueble = $('tipo-espacio');
        const sumar = campo => presupuesto.filas.some(p => Number.isFinite(p[campo]))
            ? Math.round(presupuesto.filas.reduce((total, p) => total + (Number.isFinite(p[campo]) ? p[campo] : 0), 0) * 100) / 100 : null;
        const formatearEtapa = etapa => etapa.map(({ nombre, costo }) => ({ nombre, precio: costo }));
        return {
            referencia: referenciaFicha, fecha: new Date().toISOString(), moneda: window.MVMoneda?.get() || 'PEN', tasa: window.MVMoneda?.tasa() || 3.465,
            cliente: Object.fromEntries(['nombre', 'telefono', 'correo', 'distrito'].map(id => [id, $(id).value.trim()])),
            proyecto: {
                inmueble: inmueble.value ? inmueble.selectedOptions[0]?.text || '' : '', area: leerNumero('area'),
                estilo: propuesta?.estilo || '', alcance: propuesta?.alcance || '', conservar: propuesta?.conservar || [],
                observaciones: observacionesDeFicha(), alcanceAsistido, servicios: servicios.filter(campo => campo.checked).map(campo => campo.value)
            },
            presupuesto: {
                total: presupuesto.hayPrecio ? presupuesto.total : null, materiales: sumar('costoMateriales'), manoObra: sumar('costoLabor'),
                auxiliares: sumar('costoAuxiliares'), plazo: presupuesto.plazo, disponible: comparacion.disponible, parcial: presupuesto.parcial,
                comparacion
            },
            grupos: structuredClone(gruposDeFicha(presupuesto.filas)), campos: revision.campos, pendientes: revision.incompletas,
            diferenciasDiseno: revision.diferenciasDiseno, coincidencias: revision.coincidencias,
            etapas: ultimoPlan ? { monto: ultimoPlan.presupuesto, primera: formatearEtapa(ultimoPlan.primeraEtapa), segunda: formatearEtapa(ultimoPlan.segundaEtapa) } : null
        };
    }

    function abrirCampo(id) {
        if (id === 'planificador-remodelacion') abrirSeccionEnlazada3D();
        const campo = $(id);
        if (!campo) return false;
        for (let detalle = campo.closest('details'); detalle; detalle = detalle.parentElement?.closest('details')) detalle.open = true;
        campo.scrollIntoView({ block: 'center' });
        campo.focus({ preventScroll: true });
        return true;
    }

    function abrirSeccionEnlazada3D() {
        $('cotizacion-opciones').open = true;
        $('visualizador-3d').open = true;
    }

    function prepararEnvio() {
        const datos = ficha();
        if (datos.campos.length || !formulario.checkValidity()) return { ok: false, campos: datos.campos };
        const { cliente, proyecto, presupuesto, grupos, referencia } = datos;
        const breve = (valor, maximo) => {
            const limpio = valor.replace(/[\*`~_]+/g, '').replace(/\s+/g, ' ').trim();
            return limpio.length > maximo ? `${limpio.slice(0, maximo - 1).trimEnd()}…` : limpio;
        };
        const cabecera = ['*SOLICITUD DE COTIZACIÓN · MV ARQUITECTURA*', `Referencia ${referencia}`];
        const contacto = ['*Contacto y ubicación*', `${breve(cliente.nombre, 96)} · ${cliente.telefono}`, cliente.correo, breve(cliente.distrito, 100)].filter(Boolean);
        const alcance = ['*Proyecto*', [proyecto.inmueble, proyecto.area && `${decimal(proyecto.area)} m² aprox.`, proyecto.estilo, proyecto.alcance].filter(Boolean).join(' · '),
            proyecto.servicios.length && breve(proyecto.servicios.join(', '), 180)].filter(Boolean);
        const importe = [Number.isFinite(presupuesto.total) && `*${presupuesto.parcial ? 'Subtotal calculado' : 'Total referencial'}* ${dinero(presupuesto.total)}`,
            presupuesto.plazo > 0 && `Plazo referencial de ${presupuesto.plazo} ${presupuesto.plazo === 1 ? 'día' : 'días'}`,
            presupuesto.comparacion.estado === 'exceso' ? presupuesto.comparacion.mensaje : presupuesto.parcial && 'Hay partidas pendientes detalladas en la ficha.'].filter(Boolean);
        const trabajos = grupos.slice(0, 5).map(grupo => {
            const nombres = [...new Set(grupo.partidas.map(partida => partida.trabajo))];
            return `• ${breve(grupo.nombre, 62)}${nombres.length ? ` · ${breve(nombres.slice(0, 3).join(', '), 105)}${nombres.length > 3 ? ` y ${nombres.length - 3} más` : ''}` : ''}`;
        });
        if (grupos.length > 5) trabajos.push(`• ${grupos.length - 5} grupos adicionales en la ficha.`);
        const mensaje = [cabecera, contacto, alcance, importe, trabajos.length ? ['*Trabajos y ambientes*', ...trabajos] : [],
            proyecto.observaciones ? ['*Observaciones*', breve(proyecto.observaciones, 240)] : []].filter(bloque => bloque.length).map(bloque => bloque.join('\n')).join('\n\n');
        const destino = document.querySelector('.whatsapp-flotante[href]');
        const url = destino && new URL(destino.href);
        if (!url || url.protocol !== 'https:' || url.hostname !== 'wa.me' || !/^\/\d{7,18}$/.test(url.pathname)) return { ok: false, campos: [] };
        url.searchParams.set('text', mensaje);
        return { ok: true, url: url.href, ficha: datos };
    }

    window.MVCotizacion = {
        tieneImportacion: () => partidasIncorporadas.some(p => p.origen === 'servicios'),
        confirmar: confirmarCambio,
        aplicarDiseno,
        aplicarRemodelacion,
        estadoRemodelacion,
        deshacerRemodelacion,
        enfocarPresupuesto,
        revisarMavi,
        prepararMavi,
        aplicarMavi,
        organizarMavi,
        estadoPresupuesto: compararPresupuesto,
        ficha,
        prepararEnvio,
        abrirCampo
    };

    if (propuestaURL && validarPropuesta(propuestaURL)) {
        const origenEdicion = parametros.get('partida');
        importarServicios(propuestaURL, origenEdicion).then(() => {
            try {
                const url = new URL(window.location.href);
                for (const parametro of ['propuesta', 'servicio', 'partida']) url.searchParams.delete(parametro);
                history.replaceState(null, '', url.href);
            } catch {}
            enfocarPresupuesto();
        });
    }

    $('prioridades-trabajos').addEventListener('change', evento => {
        const select = evento.target.closest('[data-prioridad]');
        if (!select) return;
        prioridades[select.dataset.prioridad] = Number(select.value);
        planificar();
        guardarBorrador();
    });
    $('btn-copiar-plan').addEventListener('click', evento => window.MVFichaCotizacion?.abrir(evento.currentTarget));
    guardarCambios();

    formulario.addEventListener('submit', evento => {
        evento.preventDefault();
        window.MVFichaCotizacion?.abrir(evento.submitter);
    });
})();
