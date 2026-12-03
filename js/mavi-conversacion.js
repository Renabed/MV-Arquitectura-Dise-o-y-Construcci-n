(() => {
    'use strict';

    const rutas = {
        inicio: { pagina: 'index', ancla: 'inicio' }, servicios: { pagina: 'servicios', ancla: 'servicios' },
        empresa: { pagina: 'nosotros', ancla: 'inicio' }, proceso: { pagina: 'proceso', ancla: 'servicios' },
        formulario: { pagina: 'cotizacion', ancla: 'formulario-cotizacion' }, plano: { pagina: 'cotizacion', ancla: 'planificador-remodelacion' },
        etapas: { pagina: 'cotizacion', ancla: 'plan-presupuesto' }, portafolio: { pagina: 'index', ancla: 'proyectos' },
        contacto: { pagina: 'contacto', ancla: 'formulario-contacto' }, canales: { pagina: 'contacto', ancla: 'contacto' },
        libro: { pagina: 'reclamaciones', ancla: 'hoja-reclamacion' }
    };
    const servicios = {
        albanileria: { nombre: 'Albañilería y Obra Civil', ancla: 'servicio-albanileria', obra: 'ceramico', texto: 'Para renovar un piso, revisa primero si hay que retirar el acabado existente o preparar la base. El estimador permite cotizar la colocación cerámica.' },
        pintura: { nombre: 'Pintura y Acabados', ancla: 'servicio-pintura', obra: 'latex', texto: 'Puedes comparar pintura látex interior y pintura lavable. Mide las superficies que quieres pintar y descontamos los vanos en el estimador.' },
        carpinteria: { nombre: 'Carpintería', ancla: 'servicio-carpinteria', obra: 'laminado', texto: 'Esta especialidad cubre puertas interiores, clósets empotrados y pisos laminados. El trabajo elegido determina si debes indicar área, longitud o unidades.' },
        electricidad: { nombre: 'Electricidad e Iluminación', ancla: 'servicio-electricidad', obra: 'led', texto: 'Empieza por identificar dónde necesitas más luz y cuántas luminarias, puntos o tramos quieres revisar. Las condiciones de la instalación deben confirmarse en la obra.' },
        vidrieria: { nombre: 'Vidriería y Ventanería', ancla: 'servicio-vidrieria', obra: 'ventana', texto: 'Mide el ancho y la altura del vano para estimar una ventana. El catálogo también incluye mamparas y espejos a medida.' },
        interiores: { nombre: 'Diseño de Interiores', ancla: 'servicio-interiores', obra: 'distribucion', texto: 'Si quieres aprovechar mejor el espacio, empieza con una propuesta de distribución. Conviene anotar los muebles que deben quedarse y los recorridos que usas a diario.' },
        mobiliario: { nombre: 'Mobiliario personalizado', ancla: 'servicio-mobiliario', obra: 'bajo', texto: 'Para un mueble a medida, indica qué necesitas guardar y el largo disponible. El estimador tiene opciones de cocina, clósets y módulos de almacenaje.' },
        obras: { nombre: 'Obras menores', ancla: 'servicio-obras-menores', obra: 'resane', texto: 'Puedes revisar opciones para resanes, divisiones ligeras o nivelación puntual. Primero identifica la superficie y su estado.' },
        mantenimiento: { nombre: 'Mantenimiento', ancla: 'servicio-mantenimiento', obra: 'techo', texto: 'Mantenimiento incluye trabajos publicados para techos, juntas, fisuras y retoques de pintura. Si el daño crece o reaparece, conviene evaluar su origen en el inmueble.' }
    };
    const trabajos = {
        pintar: { label: 'Pintar paredes', servicio: 'pintura' }, piso: { label: 'Renovar piso', servicio: 'albanileria' },
        armario: { label: 'Añadir un armario', servicio: 'mobiliario' }, cocina: { label: 'Mueble de cocina', servicio: 'mobiliario', objeto: 'encimera' },
        distribucion: { label: 'Mejorar la distribución', servicio: 'interiores' }, luz: { label: 'Mejorar la iluminación', servicio: 'electricidad', objeto: 'luminaria' },
        ventana: { label: 'Cambiar una ventana', servicio: 'vidrieria', objeto: 'ventana' }, humedad: { label: 'Revisar humedad', servicio: 'pintura' },
        reparacion: { label: 'Reparar o adecuar', servicio: 'obras' }
    };
    const ambientes = { bano: 'Baño', cocina: 'Cocina', dormitorio: 'Dormitorio', sala: 'Sala', oficina: 'Oficina', otro: 'Otro ambiente' };
    const modelos = { bano: 'bano', cocina: 'cocina', dormitorio: 'dormitorio' };
    const preferencias = { practica: 'Práctica', minimalista: 'Minimalista', almacenamiento: 'Más almacenamiento' };
    const estadosIniciales = { uso: 'En uso', vacio: 'Vacío', reparacion: 'Necesita revisión', desconocido: 'Por revisar' };
    const acabados = { claros: 'Tonos claros', lavable: 'Pintura lavable', ceramico: 'Cerámico', laminado: 'Laminado' };
    const prioridades = { esencial: 'Lo indispensable primero', costo: 'Ajustar el costo', mantenimiento: 'Facilidad de mantenimiento', apariencia: 'Mejorar la apariencia' };
    const formatos = {
        diseno: ['ambiente', 'medidas', 'trabajos', 'preferencia', 'acabado'],
        remodelacion: ['ambiente', 'condicion', 'trabajos', 'medidas', 'monto', 'prioridad', 'acabado'],
        presupuesto: ['ambiente', 'trabajos', 'monto', 'medidas', 'prioridad'],
        cotizacion: ['ambiente', 'trabajos', 'medidas', 'monto']
    };
    const accionesInternas = Object.freeze(['menu', 'flujo', 'respuesta', 'intencion']);
    const fmt = valor => Number(valor).toLocaleString('es-PE', { maximumFractionDigits: 2 });
    const normalizar = valor => String(valor ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    const opcion = (label, accion, datos) => ({ label, accion, ...(datos ? { datos } : {}) });
    const respuesta = (texto, opciones = [], estado) => ({ texto, opciones, ...(estado ? { estado } : {}) });
    const nav = (label, destino) => opcion(label, 'navegar', rutas[destino]);
    const interno = (label, clave, datos = {}) => opcion(label, 'intencion', { clave, ...datos });
    const avanzar = (label, campo, valor) => opcion(label, 'respuesta', { campo, valor });
    const flujo = (label, id, reutilizar = false) => opcion(label, 'flujo', { id, reutilizar });

    function decimal(valor, agrupado = false) {
        const forma = String(valor ?? '').replace(/\s/g, '');
        if (!/^-?\d+(?:[.,]\d+)*$/.test(forma)) return null;
        if (agrupado && /^-?\d{1,3}(?:[.,]\d{3})+$/.test(forma)) return Number(forma.replace(/[.,]/g, ''));
        const ultima = Math.max(forma.lastIndexOf(','), forma.lastIndexOf('.'));
        return ultima < 0 ? Number(forma) : Number(`${forma.slice(0, ultima).replace(/[.,]/g, '')}.${forma.slice(ultima + 1)}`);
    }

    function dineroEn(texto, libre = false) {
        const clave = String(texto ?? '').toLowerCase();
        if (!/s\/|soles|\bpen\b|presupuesto|puedo invertir/.test(clave) && medidasEn(clave)) return null;
        const monto = clave.match(/(?:s\/\.?|presupuesto(?:\s+de)?|tengo|dispongo de)\s*(-?\d+(?:[.,]\d+|\s\d{3}\b)*)|(-?\d+(?:[.,]\d+|\s\d{3}\b)*)\s*(?:soles|pen)\b/u);
        const numero = decimal(monto?.[1] || monto?.[2] || (libre ? clave.trim() : ''), true);
        return Number.isFinite(numero) && numero >= 1 && numero <= 10000000 ? numero : null;
    }

    function medidasEn(texto) {
        const expresion = '(-?[0-9]+(?:[.,][0-9]+)?)\\s*(?:m(?:etros?)?\\b\\s*)?';
        const hallado = String(texto ?? '').match(new RegExp(`${expresion}(?:x|×|por)\\s*${expresion}(?:(?:x|×|por)\\s*${expresion})?`, 'iu'));
        if (!hallado) return null;
        const valores = hallado.slice(1, 4).map(v => v === undefined ? null : decimal(v));
        return { largo: valores[0], ancho: valores[1], ...(valores[2] === null ? {} : { alto: valores[2] }) };
    }

    function medidaValida(medida) {
        return medida && [medida.largo, medida.ancho].every(n => n >= .5 && n <= 30)
            && (medida.alto === undefined || medida.alto >= 1.5 && medida.alto <= 10);
    }

    function cantidadEn(texto) {
        const match = String(texto ?? '').match(/(-?\d+(?:[.,]\d+)?)\s*(m\s*[²2]|metros? cuadrados?|m\s*lineales?|metros? lineales?|unidades?|unds?\.?|puntos?|luminarias?|puertas?)/iu);
        if (!match) return null;
        const unidad = /cuadrado|[²2]/iu.test(match[2]) ? 'm²' : /lineal/iu.test(match[2]) ? 'm lineal' : /punto/iu.test(match[2]) ? 'punto' : 'und.';
        const cantidad = decimal(match[1]);
        return cantidad > 0 ? { cantidad, unidad } : null;
    }

    function aproximado(a, b) {
        if (a === b) return 3;
        if (b.length >= 5 && (a === `${b}s` || a === `${b}es`)) return 3;
        if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return 0;
        const [largo, corto] = a.length > b.length ? [a, b] : [b, a];
        let i = 0;
        while (i < corto.length && largo[i] === corto[i]) i++;
        if (largo.length > corto.length) return largo.slice(i + 1) === corto.slice(i) ? 1 : 0;
        if (largo.slice(i + 1) === corto.slice(i + 1)) return 1;
        return largo[i] === corto[i + 1] && largo[i + 1] === corto[i] && largo.slice(i + 2) === corto.slice(i + 2) ? 1 : 0;
    }

    function puntos(texto, claves) {
        const palabras = texto.split(' ');
        return Math.max(0, ...claves.map(clave => clave.includes(' ')
            ? (` ${texto} `.includes(` ${clave} `) ? 5 : 0)
            : Math.max(0, ...palabras.map(palabra => aproximado(palabra, clave)))));
    }

    const clavesAmbiente = { bano: ['bano', 'sanitario'], cocina: ['cocina'], dormitorio: ['dormitorio', 'habitacion', 'cuarto', 'recamara'], sala: ['sala', 'comedor'], oficina: ['oficina', 'despacho'], otro: ['otro', 'local'] };
    const clavesTrabajo = {
        pintar: ['pintura', 'pintar', 'empastar'], piso: ['piso', 'suelo', 'ceramico', 'porcelanato', 'laminado'],
        armario: ['armario', 'closet', 'ropero'], cocina: ['mueble de cocina', 'muebles para mi cocina', 'encimera'],
        distribucion: ['distribucion', 'aprovechar', 'reorganizar', 'distribuir'], luz: ['iluminacion', 'luminaria', 'electricidad', 'cableado', 'tomacorriente', 'luces'],
        ventana: ['ventana', 'mampara', 'vidrieria', 'vidrio'], humedad: ['humedad', 'humeda', 'hongo', 'moho'],
        reparacion: ['resane', 'drywall', 'nivelacion', 'reparar']
    };
    const clavesServicio = {
        albanileria: ['albanileria', 'ceramico', 'construccion', 'muro', 'tarrajeo', 'piso'], pintura: ['pintar', 'pintura', 'humedad', 'acabados', 'latex'],
        carpinteria: ['carpinteria', 'laminado', 'puertas', 'puerta'], electricidad: clavesTrabajo.luz, vidrieria: clavesTrabajo.ventana,
        interiores: ['interiores', 'distribucion', 'aprovechar', 'disenar'], mobiliario: ['muebles', 'mueble', 'armario', 'closet', 'almacenamiento'],
        obras: ['obras menores', 'resane', 'drywall', 'nivelacion'], mantenimiento: ['mantenimiento', 'impermeabilizacion', 'gotera', 'grieta', 'techo']
    };

    function coincidencias(texto, tabla) {
        return Object.entries(tabla).map(([id, claves]) => [id, puntos(texto, claves)]).filter(([, valor]) => valor > 0).sort((a, b) => b[1] - a[1]);
    }

    function recomendados(texto) {
        const encontrados = coincidencias(texto, clavesServicio);
        if (/aprovechar|distribucion/.test(texto) && /cocina/.test(texto) && !encontrados.some(([id]) => id === 'mobiliario')) encontrados.push(['mobiliario', 3]);
        return encontrados.filter(([, valor]) => valor >= Math.max(1, (encontrados[0]?.[1] || 0) - 2)).slice(0, 3).map(([id]) => id);
    }

    function idTrabajo(id, texto) {
        const patrones = {
            albanileria: [['tarrajeo', /tarraje/], ['retiro', /retir|demol/], ['muro', /levant.*muro/]],
            pintura: [['humedad', /humed|moho/], ['premium', /lavabl|premium/], ['impermeable', /impermeab/]],
            carpinteria: [['puertas', /puert/], ['closet', /closet|armario/]],
            electricidad: [['tomacorrientes', /tomacorr|enchufe/], ['cableado', /cable/]],
            vidrieria: [['mampara', /mampar/], ['espejo', /espej/]], interiores: [['integral', /integral|visual/]],
            mobiliario: [['closet', /closet|armario|ropero/], ['modulo', /modulo|almacen/]],
            obras: [['drywall', /drywall|division/], ['nivelacion', /nivel/]], mantenimiento: [['grietas', /grieta|fisura|junta/], ['retoque', /retoque/]]
        };
        return patrones[id]?.find(([, patron]) => patron.test(texto))?.[0] || servicios[id].obra;
    }

    function servicio(id, texto = '', original = '', datos = {}) {
        const dato = servicios[id];
        if (!dato) return inicio();
        const medida = datos.medida || cantidadEn(original);
        const geometria = datos.medidas || medidasEn(original);
        const idEstimador = datos.idTrabajo || idTrabajo(id, texto);
        const estimacion = { servicio: dato.nombre, id: idEstimador, ...(medida || {}) };
        if (!medida && medidaValida(geometria)) estimacion.medidas = geometria;
        const intro = idEstimador === 'humedad' ? 'Antes de pintar, conviene evaluar de dónde viene la humedad. El catálogo incluye el tratamiento de humedad en pared.' : dato.texto;
        return respuesta(intro, [opcion('Abrir estimador', 'estimar', estimacion), opcion('Ver especialidad', 'navegar', { pagina: 'servicios', ancla: dato.ancla }), opcion('Guía del estimador', 'guia', { ...estimacion, id: 'estimador', idTrabajo: idEstimador })]);
    }

    function explorar() {
        return respuesta('Puedes revisar especialidades, ver ejemplos de proyectos o conocer las etapas de trabajo.', [nav('Ver especialidades', 'servicios'), nav('Ver portafolio', 'portafolio'), nav('Ver el proceso', 'proceso'), nav('Conocer la empresa', 'empresa')]);
    }

    function orientarRemodelacion(texto, original, contexto) {
        if (contexto.pagina === 'reclamaciones') return null;
        const seleccion = contexto.remodelacion;
        const vista = /aplic.*estilo|estilo.*diseno/.test(texto) ? 'plano'
            : /hacer.*primero|puedo.*primero|trabajos.*primero|organizar.*etapas/.test(texto) ? 'etapas' : '';
        const consultaActual = /cuanto cuesta.*(seleccion|propuesta|elegi)|por que cambio.*presupuesto|recuperar.*propuesta|propuesta (actual|guardada)|mas economico|menos costoso/.test(texto);
        const estilo = texto.match(/\b(minimalista|moderno|moderna|industrial|natural)\b/)?.[1]?.replace(/^moderna$/, 'moderno');
        const ambiente = /\bcomedor\b/.test(texto) ? 'comedor' : coincidencias(texto, clavesAmbiente)[0]?.[0];
        const presupuesto = dineroEn(original);
        const pedirEstilo = /remodelacion ideal|que estilo (elegir|escoger)|elegir un estilo|estilo para|remodelacion personalizada|personalizar.*propuesta/.test(texto)
            || Boolean(estilo && ambiente) || Boolean(ambiente && /poco dinero/.test(texto));
        if (!vista && !consultaActual && !pedirEstilo) return null;
        const abrir = opcion(seleccion ? 'Ver mi propuesta' : 'Encuentra tu remodelación ideal', 'remodelacion', { ambiente, estilo, presupuesto, vista });
        if (!seleccion) return respuesta('El asistente te ayuda a escoger un estilo y los trabajos para tu espacio. Puedes empezar sin medidas y añadirlas para calcular el costo.', [abrir]);
        const botones = [abrir, opcion('Ver en 3D', 'remodelacion', { vista: 'plano' }), opcion('Pasar a Cotización', 'remodelacion', { vista: 'cotizacion' })];
        if (vista === 'etapas') return respuesta('En Organiza tu presupuesto puedes ordenar los trabajos de la cotización según tus prioridades y ver qué cabe en cada etapa.', botones);
        if (/mas economico|menos costoso/.test(texto)) return respuesta(seleccion.alternativa ? `${seleccion.alternativa} es una de las alternativas disponibles. Revísala antes de aplicar el cambio.` : 'Puedes comparar acabados y elegir qué elementos conservar en la propuesta.', botones);
        const monto = seleccion.importe ? `${seleccion.parcial ? 'Subtotal calculado' : 'Costo referencial'} de ${seleccion.importe}.` : 'Todavía faltan datos para calcular el costo.';
        const pendiente = seleccion.parcial && seleccion.importe ? ' Hay partidas pendientes de medidas o precios.' : '';
        const razon = /por que cambio/.test(texto) ? ' Las medidas, los materiales y las tarifas influyen en el total.' : '';
        return respuesta(`${seleccion.ambiente}${seleccion.estilo ? ` · ${seleccion.estilo}` : ''}. ${monto}${pendiente}${razon}`, botones);
    }

    function inicio(contexto = {}, proyecto) {
        const opciones = {
            remodelar: flujo('Quiero remodelar un espacio', 'remodelacion'), buscar: interno('Buscar un servicio', 'buscar'),
            presupuesto: flujo('Calcular según mi presupuesto', 'presupuesto'), diseno: interno('Diseñar un ambiente en 3D', 'diseno'),
            cotizar: interno('Ayudarme a cotizar', 'cotizar'), consulta: interno('Tengo una consulta', 'consulta'),
            explorar: interno('Explorar la página', 'explorar')
        };
        const pagina = normalizar(contexto.pagina).split(' ')[0];
        const orden = pagina === 'servicios' ? ['buscar', 'presupuesto', 'remodelar', 'cotizar', 'diseno', 'consulta', 'explorar']
            : pagina === 'cotizacion' ? ['diseno', 'cotizar', 'presupuesto', 'remodelar', 'buscar', 'consulta', 'explorar']
            : ['contacto', 'reclamaciones'].includes(pagina) ? ['consulta', 'explorar', 'cotizar', 'remodelar', 'buscar', 'presupuesto', 'diseno'] : Object.keys(opciones);
        return respuesta('Soy MAVI. Puedo ayudarte a encontrar un servicio, diseñar un ambiente o preparar tu cotización.', orden.map(id => opciones[id]), { proyecto: proyecto || {} });
    }

    function iniciarFlujo(id, estado, contexto, texto = '', reutilizar = false) {
        if (!Object.hasOwn(formatos, id)) return inicio(contexto);
        const n = normalizar(texto);
        const proyecto = reutilizar ? { ...persistir(estado).proyecto } : {};
        const ambiente = coincidencias(n, clavesAmbiente)[0]?.[0];
        const objetivos = coincidencias(n, clavesTrabajo).map(([objetivo]) => objetivo);
        const medidas = medidasEn(texto);
        const monto = dineroEn(texto);
        if (ambiente) proyecto.ambiente = ambiente;
        if (objetivos.length) proyecto.trabajos = objetivos;
        if (medidaValida(medidas)) proyecto.medidas = medidas;
        if (monto) proyecto.monto = monto;
        const actual = contexto.plano?.habitacion;
        if (id === 'cotizacion' && actual?.editado && !proyecto.ambiente && !proyecto.medidas) {
            proyecto.ambiente = coincidencias(normalizar(actual.categoria), clavesAmbiente)[0]?.[0] || 'otro';
            proyecto.medidas = { largo: actual.largo, ancho: actual.ancho, alto: actual.alto };
        }
        const guia = paso({ flujo: id, proyecto }, contexto);
        if (id === 'remodelacion' && contexto.pagina !== 'reclamaciones') {
            guia.opciones.push(opcion('Encuentra tu remodelación ideal', 'remodelacion', { ambiente, presupuesto: monto }));
        }
        return guia;
    }

    function formatoMedidas(medidas) {
        return [medidas.largo, medidas.ancho, medidas.alto].filter(Number.isFinite).map(fmt).join(' × ') + ' m';
    }

    function proyectoCotizacion(proyecto) {
        const ambiente = ambientes[proyecto.ambiente];
        const objetivos = (proyecto.trabajos || []).filter(id => Object.hasOwn(trabajos, id));
        const grupos = objetivos.map(id => servicios[trabajos[id].servicio].nombre);
        if (proyecto.acabado === 'laminado') grupos.push(servicios.carpinteria.nombre);
        return { ambiente, proyecto: 'Remodelación', medidas: proyecto.medidas || undefined, monto: proyecto.monto || undefined,
            trabajos: objetivos.map(id => trabajos[id].label), servicios: [...new Set(grupos)],
            materiales: proyecto.acabado ? [acabados[proyecto.acabado]] : [] };
    }

    function propuestaPlano(proyecto) {
        const seleccion = new Set(proyecto.trabajos || []);
        const objetos = [...seleccion].map(id => trabajos[id]?.objeto || (id === 'armario' ? 'armario' : null)).filter(Boolean);
        if (proyecto.preferencia === 'almacenamiento' && seleccion.has('distribucion') && !objetos.length) objetos.push('repisa');
        const superficies = {};
        if (seleccion.has('pintar')) {
            const pintura = { trabajo: `Pintura y Acabados/${proyecto.acabado === 'lavable' ? 'premium' : 'latex'}`, ...(proyecto.acabado === 'claros' ? { color: '#f4eee4' } : {}), incluir: true };
            for (const pared of ['fondo', 'lateral', 'frente', 'derecha']) superficies[pared] = { ...pintura };
        }
        if (seleccion.has('piso')) superficies.piso = { trabajo: proyecto.acabado === 'laminado' ? 'Carpintería/laminado' : 'Albañilería y Obra Civil/ceramico', incluir: true };
        return { categoria: ambientes[proyecto.ambiente] || 'Otro ambiente', medidas: proyecto.medidas || undefined, modelo: proyecto.modelo || undefined,
            objetos: [...new Set(objetos)], acabados: superficies, preferencia: proyecto.preferencia || undefined };
    }

    function resumir(estado, contexto) {
        const p = estado.proyecto;
        const cotizacion = proyectoCotizacion(p);
        const partes = [cotizacion.ambiente, p.medidas && formatoMedidas(p.medidas), p.modelo && 'modelo referencial', p.condicion && estadosIniciales[p.condicion]].filter(Boolean);
        const notas = [cotizacion.trabajos.join(', '), p.monto && `Monto disponible S/ ${fmt(p.monto)}`, p.prioridad && prioridades[p.prioridad], p.preferencia && preferencias[p.preferencia], p.acabado && acabados[p.acabado]].filter(Boolean);
        const especialidades = cotizacion.servicios.length ? `Especialidades sugeridas · ${cotizacion.servicios.join(', ')}.` : '';
        const salida = `${partes.join(' · ') || 'Proyecto por definir'}. ${notas.length ? `${notas.join(' · ')}. ` : ''}${especialidades}`;
        if (estado.flujo === 'diseno') {
            const propuesta = propuestaPlano(p);
            const opciones = [];
            if (p.modelo || p.medidas?.alto) opciones.push(opcion('Preparar un ambiente nuevo', 'diseno', { propuesta, modo: 'crear' }));
            if (contexto.plano?.habitacion) opciones.push(opcion('Proponer cambios en el ambiente actual', 'diseno', { propuesta, modo: 'actualizar' }));
            if (!opciones.length) opciones.push(avanzar('Completar las medidas', 'medidas', 'editar'));
            if (!contexto.plano?.habitacion) opciones.push(nav('Abrir planificador 3D', 'plano'));
            opciones.push(interno('Editar propuesta', 'editar'), opcion('Cancelar', 'menu'));
            const falta = !p.modelo && !p.medidas?.alto ? ' Para crear un ambiente nuevo, indica su altura o elige un modelo de ejemplo.' : '';
            const referencias = propuesta.objetos.length ? ' Los elementos sugeridos sirven como referencia de distribución. Puedes configurar su cotización en el planificador.' : '';
            return respuesta(`${salida}${falta}${referencias} Puedes revisar la propuesta antes de aplicarla.`, opciones, estado);
        }
        const opciones = [];
        if (p.monto) opciones.push(opcion('Organizar en etapas', 'organizar', { monto: p.monto }));
        if (cotizacion.trabajos.length) opciones.push(opcion('Revisar datos para cotizar', 'cotizar', { propuesta: cotizacion }));
        else opciones.push(nav('Abrir Cotización', 'formulario'));
        if (estado.flujo === 'remodelacion') opciones.push(flujo('Preparar el ambiente 3D', 'diseno', true));
        else if (cotizacion.trabajos.length) opciones.push(interno('Ver alternativas de acabado', 'comparar', { tema: (p.trabajos || []).includes('piso') ? 'piso' : 'pintura' }));
        opciones.push(interno('Editar propuesta', 'editar'), opcion('Cancelar', 'menu'));
        const ayuda = p.monto ? ' El organizador usa las partidas cotizadas. Si aún faltan trabajos, calcúlalos antes de comparar su costo con el monto disponible.' : '';
        return respuesta(`${salida}${ayuda}`, opciones, estado);
    }

    function paso(estado, contexto) {
        const p = estado.proyecto;
        const campo = formatos[estado.flujo]?.find(clave => !Object.hasOwn(p, clave) && !(clave === 'medidas' && p.modelo));
        if (!campo) return resumir(estado, contexto);
        const lista = (tabla, ids = Object.keys(tabla)) => ids.map(id => avanzar(tabla[id]?.label || tabla[id], campo, id));
        const opcionOmitir = avanzar('Lo decidiré después', campo, null);
        const opciones = {
            ambiente: () => ['¿Qué ambiente quieres intervenir?', lista(ambientes)],
            condicion: () => ['¿En qué estado está el ambiente?', lista(estadosIniciales)],
            trabajos: () => ['¿Qué quieres mejorar? Puedes elegir una opción o escribir varias, por ejemplo «pintar y colocar un armario».', lista(trabajos, ['pintar', 'piso', 'armario', 'distribucion', 'luz']).concat(opcionOmitir)],
            medidas: () => ['¿Conoces las medidas? Escribe el largo, ancho y altura en metros, por ejemplo 4 × 3 × 2.4. Si solo tienes las dos primeras, indícalas.', [
                ...(estado.flujo === 'diseno' && modelos[p.ambiente] ? [avanzar('Usar un modelo de ejemplo', 'modelo', modelos[p.ambiente])] : []),
                ...(estado.flujo === 'diseno' && contexto.plano?.habitacion ? [avanzar('Usar medidas del ambiente actual', campo, 'actual')] : []), avanzar('Aún no conozco las medidas', campo, null)
            ]],
            monto: () => ['¿Cuánto puedes invertir aproximadamente, en soles?', [opcionOmitir]],
            prioridad: () => ['¿Qué quieres priorizar?', lista(prioridades).concat(opcionOmitir)],
            preferencia: () => ['¿Cómo quieres aprovechar el espacio?', lista(preferencias).concat(opcionOmitir)],
            acabado: () => ['¿Tienes un acabado en mente?', lista(acabados, acabadosDisponibles(p)).concat(opcionOmitir)]
        };
        const [texto, acciones] = opciones[campo]();
        return respuesta(texto, acciones, { ...estado, paso: campo });
    }

    function acabadosDisponibles(proyecto) {
        const lista = proyecto.trabajos || [];
        if (lista.includes('pintar') && !lista.includes('piso')) return ['claros', 'lavable'];
        if (lista.includes('piso') && !lista.includes('pintar')) return ['ceramico', 'laminado'];
        return Object.keys(acabados);
    }

    function registrar(campo, valor, estado, contexto) {
        const proyecto = { ...estado.proyecto };
        if (valor === 'editar') {
            delete proyecto[campo];
            if (campo === 'medidas') delete proyecto.modelo;
            if (campo === 'ambiente') { delete proyecto.medidas; delete proyecto.modelo; }
            return paso({ ...estado, proyecto }, contexto);
        }
        if (campo === 'modelo' && estado.paso === 'medidas' && modelos[proyecto.ambiente] === valor) proyecto.modelo = valor;
        else if (campo === estado.paso) {
            if (campo === 'medidas' && valor === 'actual') {
                const h = contexto.plano?.habitacion;
                if (!h) return paso(estado, contexto);
                valor = { largo: h.largo, ancho: h.ancho, alto: h.alto };
            }
            if (campo === 'trabajos') valor = Array.isArray(valor) ? valor.filter(id => Object.hasOwn(trabajos, id)) : Object.hasOwn(trabajos, valor) ? [valor] : [];
            proyecto[campo] = valor;
        } else return paso(estado, contexto);
        return paso({ flujo: estado.flujo, proyecto }, contexto);
    }

    function responderFlujo(original, estado, contexto) {
        const campo = estado.paso;
        const texto = normalizar(original);
        if (/^(no se|no conozco|omitir|despues|ninguno|ninguna|sin definir|por ahora no)$/.test(texto) && campo !== 'ambiente') return registrar(campo, null, estado, contexto);
        let valor;
        if (campo === 'ambiente') valor = coincidencias(texto, clavesAmbiente)[0]?.[0];
        if (campo === 'trabajos') valor = coincidencias(texto, clavesTrabajo).map(([id]) => id);
        if (campo === 'monto') valor = dineroEn(original, true);
        if (campo === 'medidas') {
            if (/modelo|ejemplo/.test(texto) && modelos[estado.proyecto.ambiente]) return registrar('modelo', modelos[estado.proyecto.ambiente], estado, contexto);
            if (/actual/.test(texto) && contexto.plano?.habitacion) return registrar(campo, 'actual', estado, contexto);
            valor = medidasEn(original);
            if (!medidaValida(valor)) {
                const siguiente = paso(estado, contexto);
                return { ...siguiente, texto: valor ? 'El largo y ancho admiten de 0,5 a 30 m, y la altura de 1,5 a 10 m. Revisa las medidas o continúa sin ellas.' : siguiente.texto };
            }
        }
        if (!['ambiente', 'trabajos', 'monto', 'medidas'].includes(campo)) {
            const coleccion = { condicion: estadosIniciales, prioridad: prioridades, acabado: acabados, preferencia: preferencias }[campo];
            if (coleccion) valor = Object.keys(coleccion).find(id => puntos(texto, [id, normalizar(coleccion[id])]) > 0);
            if (campo === 'condicion' && /humed|dan|repar|deterior/.test(texto)) valor = 'reparacion';
        }
        return valor && (!Array.isArray(valor) || valor.length) ? registrar(campo, valor, estado, contexto) : paso(estado, contexto);
    }

    function alternativas(tema, original = '', estado = {}) {
        const datos = {
            pintura: ['El látex interior es una base para paredes interiores. La pintura lavable es una alternativa para superficies que limpias con frecuencia. Compara ambas con la misma área.', [['pintura', 'latex'], ['pintura', 'premium']]],
            piso: ['El cerámico y el laminado usan insumos y preparación distintos. Compara el mismo metraje y verifica el estado de la base y la exposición a humedad antes de decidir.', [['albanileria', 'ceramico'], ['carpinteria', 'laminado']]],
            mobiliario: ['Puedes comparar dos alcances de clóset en melamina usando el mismo largo. Revisa el desglose y confirma en la visita qué interiores, puertas y acabados necesitas.', [['carpinteria', 'closet'], ['mobiliario', 'closet']]],
            remodelacion: ['Una propuesta de distribución ayuda a ordenar el espacio. El diseño interior con propuesta visual incluye un alcance de diseño distinto. Compara ambos sobre la misma área; el estimado es para diseño.', [['interiores', 'distribucion'], ['interiores', 'integral']]]
        };
        if (!datos[tema]) return respuesta('¿Qué alternativas quieres revisar?', [interno('Pinturas', 'comparar', { tema: 'pintura' }), interno('Acabados de piso', 'comparar', { tema: 'piso' }), interno('Mobiliario', 'comparar', { tema: 'mobiliario' }), interno('Alcances de diseño', 'comparar', { tema: 'remodelacion' })]);
        const [texto, candidatos] = datos[tema];
        const opciones = candidatos.map(([grupo, id]) => ({ servicio: servicios[grupo].nombre, id }));
        const unidad = tema === 'mobiliario' ? 'm lineal' : 'm²';
        const medida = cantidadEn(original);
        const numero = decimal(String(original).trim());
        const cantidad = medida?.unidad === unidad ? medida.cantidad : numero > 0 ? numero : undefined;
        if (cantidad) return respuesta(texto, [opcion('Comparar en el estimador', 'comparar', { opciones, unidad, cantidad })], { ...estado, comparacion: tema });
        const botones = opciones.map(est => opcion(`Abrir ${est.servicio}`, 'estimar', est));
        return respuesta(`${texto} Escribe una cantidad en ${unidad} para calcular ambas alternativas.`, botones, { ...estado, comparacion: tema });
    }

    function ayudaEstimador(estimador, texto) {
        const guia = opcion('Guía del estimador', 'guia', { id: 'estimador', servicio: estimador.servicio, idTrabajo: estimador.id });
        const pendientes = (estimador.campos || []).filter(campo => campo.mensaje);
        if (!estimador.resultado && pendientes.length) return respuesta(pendientes.map(campo => campo.mensaje).slice(0, 3).join(' '), [guia]);
        const datos = estimador.resultado;
        if (!datos) return respuesta('El estimador necesita los datos del trabajo para calcular materiales, mano de obra y plazo.', [guia]);
        if (/material|desperdicio|insumo/.test(texto)) {
            const materiales = (datos.materiales || []).slice(0, 4).map(material => `${material.nombre} · ${fmt(material.cantidad)} ${material.unidad}`);
            const detalle = materiales.length ? `${materiales.join(', ')}.` : 'El trabajo seleccionado aparece sin materiales desglosados.';
            const margen = /desperdicio/.test(texto) ? ' El margen previsto para cortes o desperdicio aparece en los supuestos, cuando corresponde.' : '';
            return respuesta(`${detalle}${margen}`, [guia]);
        }
        if (/tiempo|plazo|dias|demora/.test(texto)) {
            const plazo = datos.diasTotales > 0 ? `${fmt(datos.diasTotales)} días referenciales para ${estimador.trabajo}.` : 'El estimador deja el plazo pendiente de evaluación.';
            return respuesta(`${plazo} El plazo definitivo se revisa según las condiciones del trabajo.`, [guia]);
        }
        return respuesta(`${estimador.trabajo} · ${estimador.importe || 'Importe disponible en el estimador'}. El resultado separa los materiales de la mano de obra.`, [guia]);
    }

    function ayudaPlano(contexto, error = false) {
        const plano = contexto.plano;
        const h = plano?.habitacion;
        const incidencia = contexto.avisoPlano || plano?.aviso;
        const aviso = incidencia?.texto || incidencia?.mensaje || (typeof incidencia === 'string' ? incidencia : '');
        if (error) {
            const opciones = [opcion('Guía del diseñador', 'guia', { id: 'plano' })];
            if (incidencia?.bloqueoId) opciones.unshift(opcion('Mostrar el elemento que bloquea', 'visor', { operacion: 'mostrar-bloqueo' }));
            if (plano?.objeto || incidencia?.objetoId) opciones.push(opcion('Buscar otra posición', 'visor', { operacion: 'buscar-espacio' }));
            if (plano?.deshacerDisponible) opciones.push(opcion('Deshacer el último cambio', 'visor', { operacion: 'deshacer' }));
            return respuesta(aviso ? `El aviso del diseñador indica: ${aviso}` : 'El diseñador todavía no informó un bloqueo para esa operación. Inténtala otra vez y vuelve a consultarme si aparece un aviso.', opciones);
        }
        const medidas = plano?.medidas;
        const cifras = [Number.isFinite(medidas?.area) ? `${fmt(medidas.area)} m² de piso` : '', Number.isFinite(medidas?.perimetro) ? `${fmt(medidas.perimetro)} m de perímetro` : ''].filter(Boolean);
        const datos = h ? `${[h.nombre || h.categoria, formatoMedidas(h), ...cifras, plano.objeto?.nombre && `Selección: ${plano.objeto.nombre}`].filter(Boolean).join(' · ')}. ` : '';
        const total = contexto.totalPlano ?? plano?.presupuesto?.total;
        const importe = contexto.importePlano || plano?.presupuesto?.importe;
        const coste = Number.isFinite(total) ? `Presupuesto${plano?.presupuesto?.parcial ? ' parcial' : ' del diseño'} ${importe || `S/ ${fmt(total)}`}. ` : '';
        return respuesta(`${datos}${coste} Puedes mover objetos con el puntero, girarlos con su control y revisar su distribución desde la vista en planta. Conserva libre el recorrido de las puertas.`,
            [flujo('Ayúdame a diseñar mi espacio', 'diseno'), opcion('Guía del diseñador', 'guia', { id: 'plano' }), ...(h ? [opcion('Ver en planta', 'visor', { operacion: 'planta' }), opcion('Ver presupuesto', 'visor', { operacion: 'presupuesto' })] : [nav('Abrir planificador 3D', 'plano')])]);
    }

    function accionesPlano(texto, original, contexto) {
        const plano = contexto.plano;
        if (!plano?.habitacion) return null;
        if (/^(?:quiero )?(?:pasar|incorporar|agregar|anadir|aplicar) (?:el |mi |este )?diseno.*cotiz/.test(texto)) {
            return respuesta('La cotización incorpora las partidas del diseño con sus verificaciones habituales.', [opcion('Pasar diseño a Cotización', 'visor', { operacion: 'aplicar-cotizacion' })]);
        }
        if (/(?:cambiar|ajustar|configurar|modificar) .*medidas|(?:cambia|ajusta) (?:el |la )?(?:ancho|largo|altura)|(?:pone|pon).*\d/.test(texto)) {
            const medidas = medidasEn(original);
            if (medidaValida(medidas)) return respuesta(`Puedes revisar ${formatoMedidas(medidas)} en el ambiente actual. El visor comprobará si los objetos caben.`, [opcion('Previsualizar medidas', 'visor', { operacion: 'cambiar-medidas', medidas })]);
            return respuesta('Indica largo y ancho en metros, por ejemplo 4 × 3. También puedes añadir la altura, por ejemplo 4 × 3 × 2.4.', [opcion('Guía del diseñador', 'guia', { id: 'plano' })]);
        }
        if (/acabado visual|solo visual|vista previa/.test(texto)) {
            const piso = /piso|laminad|ceram/.test(texto);
            const superficie = piso ? 'piso' : ['fondo', 'lateral', 'frente', 'derecha', 'techo'].includes(plano.superficie) ? plano.superficie : 'fondo';
            const trabajo = piso ? (/laminad/.test(texto) ? 'Carpintería/laminado' : 'Albañilería y Obra Civil/ceramico') : `Pintura y Acabados/${/lavabl/.test(texto) ? 'premium' : 'latex'}`;
            return respuesta('Puedes previsualizar ese acabado en la superficie elegida. Las partidas de la solicitud se mantienen como están.', [opcion('Previsualizar acabado', 'visor', { operacion: 'acabado-visual', superficie, trabajo, ...(/clar[oa]|marfil/.test(texto) ? { color: '#f4eee4' } : {}) })]);
        }
        const catalogo = plano.catalogo || {};
        const tipo = coincidencias(texto, Object.fromEntries(Object.entries(catalogo).map(([id, objeto]) => [id, [normalizar(id), normalizar(objeto.nombre)]])))[0]?.[0];
        if (tipo && /\b(?:anade|anadir|agrega|agregar|coloca|colocar)\b/.test(texto)) {
            return respuesta(`Puedes añadir ${catalogo[tipo].nombre.toLowerCase()} si queda una ubicación válida en el ambiente.`, [opcion(`Añadir ${catalogo[tipo].nombre.toLowerCase()}`, 'visor', { operacion: 'anadir-objeto', tipo })]);
        }
        if (tipo && /\b(?:selecciona|seleccionar|muestra|mostrar)\b/.test(texto) && plano.habitacion.objetos?.some(o => o.tipo === tipo)) {
            return respuesta(`El ambiente contiene ${catalogo[tipo].nombre.toLowerCase()}.`, [opcion('Seleccionar en el ambiente', 'visor', { operacion: 'seleccionar-objeto', tipo })]);
        }
        if (/\b(?:giro|girar|rotar|arrastrar|muevo|mover)\b/.test(texto) && (tipo || plano.objeto) && !/camara|vista en planta/.test(texto)) {
            const instruccion = /ventana|pared|espejo/.test(texto) ? 'Selecciona el elemento y arrástralo hacia la pared que tenga espacio.' : 'Selecciona el objeto. Muévelo con el puntero y usa el control de giro para cambiar su orientación.';
            return respuesta(`${instruccion} Si el visor detecta un bloqueo, puedes consultarme el aviso.`, [opcion('Guía del diseñador', 'guia', { id: 'plano' })]);
        }
        if (/cuanto mide|perimetro|area del ambiente|materiales del diseno/.test(texto)) return ayudaPlano(contexto);
        return null;
    }

    function elegir(op, estado = {}, contexto = {}) {
        const datos = op?.datos || {};
        if (op?.accion === 'menu') return inicio(contexto, estado.proyecto);
        if (op?.accion === 'flujo') return iniciarFlujo(datos.id, estado, contexto, '', datos.reutilizar === true);
        if (op?.accion === 'respuesta' && formatos[estado.flujo]) return registrar(datos.campo, datos.valor, estado, contexto);
        if (op?.accion !== 'intencion') return inicio(contexto, estado.proyecto);
        switch (datos.clave) {
            case 'buscar':
                return respuesta('Cuéntame qué quieres hacer, por ejemplo cambiar el piso, reparar humedad o mejorar la iluminación.', ['pintura', 'albanileria', 'electricidad'].map(id => interno(servicios[id].nombre, 'servicio', { id })).concat(nav('Ver todas las especialidades', 'servicios')));
            case 'servicio': return servicio(datos.id, '', '', datos);
            case 'diseno': return ayudaPlano(contexto);
            case 'cotizar':
                return respuesta('Puedo organizar los datos del proyecto o revisar qué falta en tu solicitud. Completa tus datos personales directamente en el formulario.',
                    [flujo('Preparar mi solicitud', 'cotizacion'), opcion('¿Mi cotización está completa?', 'revisar'), nav('Abrir Cotización', 'formulario')]);
            case 'consulta':
                return respuesta('Escribe tu consulta o elige un tema. Si necesitas atención directa, puedes preparar un resumen de tu proyecto.',
                    [interno('Datos de contacto', 'contacto'), interno('Proceso de trabajo', 'proceso'), interno('Libro de Reclamaciones', 'libro'), interno('Apariencia de la página', 'tema')]);
            case 'contacto': {
                const proyecto = proyectoCotizacion(estado.proyecto || {});
                const resumen = [proyecto.ambiente, ...proyecto.trabajos, proyecto.medidas && formatoMedidas(proyecto.medidas)].filter(Boolean).join(' · ');
                return respuesta('La página publica atención de lunes a viernes, de 8:00 a. m. a 6:00 p. m., en Los Auditores 190, San Juan de Lurigancho, Lima.',
                    [nav('Ver vías de contacto', 'canales'), opcion('Preparar consulta por WhatsApp', 'contactar', { canal: 'whatsapp', resumen }), nav('Abrir formulario de contacto', 'contacto')]);
            }
            case 'proceso':
                return respuesta('El proceso publicado tiene tres etapas. Primero se revisan las medidas y el diseño. Luego se ejecutan la obra y las instalaciones. Finalmente se realizan los acabados y la entrega.', [nav('Ver etapas del proyecto', 'proceso')]);
            case 'libro':
                return respuesta('El reclamo corresponde a un problema con un trabajo o servicio. La queja se refiere a una disconformidad con la atención. El libro solicita los datos del consumidor y el detalle, y permite preparar y revisar la hoja antes de enviarla.', [nav('Abrir Libro de Reclamaciones', 'libro')]);
            case 'tema':
                return respuesta('El selector Apariencia está en el encabezado. Puedes elegir Día, Noche o Automático para seguir la preferencia automática del sitio.', Object.entries({ dia: 'Día', noche: 'Noche', auto: 'Automático' }).map(([modo, label]) => opcion(label, 'tema', { modo })));
            case 'comparar': return alternativas(datos.tema, '', estado);
            case 'explorar': return explorar();
            case 'editar':
                return formatos[estado.flujo] ? respuesta('¿Qué dato quieres revisar?', [avanzar('Ambiente', 'ambiente', 'editar'), avanzar('Medidas', 'medidas', 'editar'), avanzar('Trabajos', 'trabajos', 'editar'), ...(formatos[estado.flujo].includes('monto') ? [avanzar('Presupuesto disponible', 'monto', 'editar')] : [avanzar('Acabado', 'acabado', 'editar')])], estado) : inicio(contexto);
            default: return inicio(contexto, estado.proyecto);
        }
    }

    function responder(original, estado = {}, contexto = {}) {
        const texto = normalizar(original);
        if (!texto) return respuesta('Escribe una pregunta o elige una opción.', []);
        if (/^(menu|inicio|volver|cancelar)$/.test(texto)) return inicio(contexto, estado.proyecto);
        if (/gas.*(fuga|olor)|olor.*gas|corto circuito|cortocircuito|chispas|descarga electrica|grieta estructural|hundimiento|filtracion importante|inundaci/.test(texto)) {
            return respuesta('Lo que describes requiere una evaluación profesional en el lugar. Evita intervenir o usar la zona afectada hasta que se revise.', [nav('Ver vías de contacto', 'canales')]);
        }
        if (/dni|pasaporte|mi telefono|mi correo|mi direccion/.test(texto) && !/reclam|queja/.test(texto)) {
            return respuesta('Introduce tus datos personales en el formulario correspondiente. Puedo ayudarte con las medidas, los trabajos o la preparación de la solicitud.', [nav('Ir al formulario de Cotización', 'formulario'), nav('Abrir Contacto', 'contacto')]);
        }
        if (estado.paso && formatos[estado.flujo]) return responderFlujo(original, estado, contexto);
        if (estado.comparacion && (/^\d/.test(texto) && cantidadEn(original) && !recomendados(texto).length || decimal(original) > 0)) return alternativas(estado.comparacion, original, estado);
        if (contexto.estimador && /me falta|material|desperdicio|mano de obra|insumo|plazo|tiempo|demora|resultado|cuanto cuesta/.test(texto)) return ayudaEstimador(contexto.estimador, texto);
        if (/((no|impide|choca|bloquea) .*|por que .*|error .*|choque .*)(gira|rotar|mover|cama|pared|ventana|reduc|ancho|cabe)|no cabe|no se puede girar|por que no gira/.test(texto)) return ayudaPlano(contexto, true);
        if (/cotizacion.*completa|revis(ar|a).*cotizacion|que me falta|antes de enviar/.test(texto)) return respuesta('Puedo revisar los campos y partidas de la solicitud.', [opcion('Revisar mi cotización', 'revisar')]);
        if (/reclam|queja|libro/.test(texto)) return elegir(interno('', 'libro'), estado, contexto);
        if (/modo oscuro|tema oscuro|modo noche|modo claro|modo dia|apariencia|tema automatico/.test(texto)) return elegir(interno('', 'tema'), estado, contexto);
        if (/horario|ubicacion|donde queda|donde (se )?ubica|whatsapp|telefono|hablar con|contacto|atencion humana/.test(texto)) return elegir(interno('', 'contacto'), estado, contexto);
        const orientacion = orientarRemodelacion(texto, original, contexto);
        if (orientacion) return orientacion;
        if (/portafolio|ejemplos de proyectos|galeria/.test(texto)) return respuesta('En el portafolio puedes revisar ejemplos publicados de los trabajos de MV Arquitectura.', [nav('Ver portafolio', 'portafolio')]);
        if (/proceso|etapas de la obra|como trabajan/.test(texto)) return elegir(interno('', 'proceso'), estado, contexto);
        if (/quienes son|la empresa|sobre mv/.test(texto)) return respuesta('MV Arquitectura, Diseño y Construcción reúne servicios de construcción, remodelación y diseño de interiores. Conoce el enfoque del equipo en Nosotros.', [nav('Ver Nosotros', 'empresa'), nav('Ver especialidades', 'servicios')]);
        if (/\b(compara|comparar|comparacion|diferencia|frente a|versus|alternativas?)\b/.test(texto)) {
            const tema = /piso|laminad|ceram/.test(texto) ? 'piso' : /mueble|closet|armario/.test(texto) ? 'mobiliario' : /pintura|pintar|latex|lavabl/.test(texto) ? 'pintura' : /integral|parcial|diseno/.test(texto) ? 'remodelacion' : undefined;
            return alternativas(tema, original, estado);
        }
        if (/deshac/.test(texto)) return respuesta('Puedes revertir el último cambio del diseño desde su historial.', [opcion('Deshacer el último cambio', 'visor', { operacion: 'deshacer' })]);
        if (/planta|centrar|girar (la )?camara|ampliar/.test(texto) && /3d|visor|camara|vista|dise[nñ]o|planta/.test(texto)) {
            const operacion = /planta/.test(texto) ? 'planta' : /centrar/.test(texto) ? 'centrar' : /girar/.test(texto) ? 'girar' : 'ampliar';
            return respuesta('Puedo mostrarte esa vista del diseño.', [opcion({ planta: 'Abrir vista en planta', centrar: 'Centrar cámara', girar: 'Girar cámara', ampliar: 'Abrir vista ampliada' }[operacion], 'visor', { operacion })]);
        }
        if (/guard(a|e|o|ad).*diseno|diseno.*guard/.test(texto)) return respuesta('El diseño se guarda en este navegador. Puedes guardarlo desde las opciones del ambiente o recuperarlo al volver al planificador.', [nav('Abrir planificador 3D', 'plano')]);
        const accionPlano = accionesPlano(texto, original, contexto);
        if (accionPlano) return accionPlano;
        if (/\b3d\b|\bvisor\b|planificador|disenar mi espacio/.test(texto)) return ayudaPlano(contexto);
        const monto = dineroEn(original);
        if (monto || /presupuesto.*(alcanza|disponible|etapas)|organizar.*presupuesto/.test(texto)) {
            const guiado = iniciarFlujo('presupuesto', estado, contexto, original);
            const ambiente = guiado.estado?.proyecto?.ambiente;
            if (monto && ambiente && contexto.pagina !== 'reclamaciones') guiado.opciones.push(opcion('Ver propuesta personalizada', 'remodelacion', { ambiente, presupuesto: monto }));
            return guiado;
        }
        if (/remodelar|remodelacion|renovar un ambiente/.test(texto) && !recomendados(texto).length) return iniciarFlujo('remodelacion', estado, contexto, original);
        const ids = recomendados(texto);
        if (ids.length === 1) return servicio(ids[0], texto, original);
        if (ids.length > 1) {
            const medida = cantidadEn(original);
            const medidas = medidasEn(original);
            return respuesta('Tu consulta puede corresponder a más de una especialidad. Elige la que quieras revisar primero.', ids.map(id => interno(servicios[id].nombre, 'servicio', { id, medida, medidas, idTrabajo: idTrabajo(id, texto) })));
        }
        if (/cotiz|solicitud/.test(texto)) return elegir(interno('', 'cotizar'), estado, contexto);
        if (/precio|cuanto cuesta|tarifa|desperdicio|mano de obra|materiales|plazo|tiempo/.test(texto)) {
            return respuesta('El estimador separa materiales, cantidades y mano de obra. El plazo usa rendimientos y esperas previstos para el trabajo. Algunos acabados incluyen margen por cortes o desperdicio. Escoge una especialidad para ver sus supuestos.', [interno('Buscar una especialidad', 'buscar'), nav('Abrir Servicios', 'servicios')]);
        }
        if (/\b(servicios|especialidades)\b/.test(texto)) return elegir(interno('', 'buscar'), estado, contexto);
        return respuesta('No identifiqué esa consulta. Puedes contarme qué espacio quieres mejorar o escoger un tema.', [interno('Buscar un servicio', 'buscar'), flujo('Preparar una remodelación', 'remodelacion'), interno('Hablar con la empresa', 'contacto')]);
    }

    function persistir(estado = {}) {
        const original = estado?.proyecto || {};
        const proyecto = {};
        const listas = { ambiente: ambientes, condicion: estadosIniciales, preferencia: preferencias, acabado: acabados, prioridad: prioridades };
        for (const [campo, permitidos] of Object.entries(listas)) {
            const valor = original[campo];
            if (valor === null || typeof valor === 'string' && Object.hasOwn(permitidos, valor)) proyecto[campo] = valor;
        }
        if (original.modelo && modelos[proyecto.ambiente] === original.modelo) proyecto.modelo = original.modelo;
        if (original.monto === null || Number.isFinite(original.monto) && original.monto >= 1 && original.monto <= 10000000) proyecto.monto = original.monto;
        if (Array.isArray(original.trabajos)) proyecto.trabajos = [...new Set(original.trabajos.filter(id => typeof id === 'string' && Object.hasOwn(trabajos, id)))];
        const m = original.medidas;
        if (m === null) proyecto.medidas = null;
        else if (m && Number.isFinite(m.largo) && Number.isFinite(m.ancho) && (m.alto === undefined || Number.isFinite(m.alto)) && medidaValida(m)) {
            proyecto.medidas = { largo: m.largo, ancho: m.ancho, ...(Number.isFinite(m.alto) ? { alto: m.alto } : {}) };
        }
        const id = estado?.flujo;
        const comparacion = ['pintura', 'piso', 'mobiliario', 'remodelacion'].includes(estado?.comparacion) ? { comparacion: estado.comparacion } : {};
        if (typeof id !== 'string' || !Object.hasOwn(formatos, id)) return { proyecto, ...comparacion };
        const siguiente = formatos[id].find(clave => !Object.hasOwn(proyecto, clave) && !(clave === 'medidas' && proyecto.modelo));
        return { flujo: id, proyecto, ...comparacion, ...(siguiente ? { paso: siguiente } : {}) };
    }

    function continuar(estado, contexto = {}) {
        const guardado = persistir(estado);
        return guardado.flujo ? paso(guardado, contexto) : guardado.comparacion ? alternativas(guardado.comparacion, '', guardado) : inicio(contexto, guardado.proyecto);
    }

    window.MAVIConversacion = { inicio, responder, elegir, persistir, continuar, accionesInternas, rutas };
})();
