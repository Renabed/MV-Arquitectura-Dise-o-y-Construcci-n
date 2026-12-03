(() => {
    'use strict';

    const costos = window.MVPlanCostos;
    if (!costos) return;

    const paredes = ['fondo', 'frente', 'lateral', 'derecha'];
    const ejes = ['largo', 'ancho', 'alto'];
    const limitesAmbiente = Object.freeze({ largo: [.5, 30], ancho: [.5, 30], alto: [1.5, 10] });
    const limitesTrabajo = Object.freeze({ cantidad: [1, 30], ancho: [.15, 6], fondo: [.15, 3], alto: [.15, 3], tarifaLabor: [0, 1e7] });
    const almacenamiento = 'mv-remodelacion-v1';
    const destinoURL = 'remodelacion';
    const datosURL = 'propuesta-remodelacion';
    const cambios = 'mv:remodelacion-cambiada';
    const ficha = (id, nombre, extras = {}) => ({ id, nombre, ...extras });
    const ambientes = [
        ficha('sala', 'Sala', { icono: '▰', objetos: ['sofa', 'mesa', 'lampara'] }),
        ficha('dormitorio', 'Dormitorio', { icono: '▤', modelo: 'dormitorio', objetos: ['cama', 'armario'] }),
        ficha('cocina', 'Cocina', { icono: '▥', modelo: 'cocina', objetos: ['encimera', 'mesa'] }),
        ficha('bano', 'Baño', { icono: '◫', modelo: 'bano', objetos: ['lavabo', 'inodoro', 'ducha'] }),
        ficha('comedor', 'Comedor', { icono: '▦', categoria: 'Otro ambiente', objetos: ['mesa', 'silla'] }),
        ficha('oficina', 'Oficina', { icono: '▱', objetos: ['escritorio', 'silla'] }),
        ficha('otro', 'Otro ambiente', { icono: '□', objetos: [] })
    ];
    const estilos = [
        ficha('minimalista', 'Minimalista', { descripcion: 'Neutros claros y espacios despejados.', paleta: ['#ede9e1', '#c9c4ba', '#70747a'], piso: 'ceramico', preferencia: 'minimalista' }),
        ficha('moderno', 'Moderno', { descripcion: 'Líneas limpias, tonos equilibrados e iluminación integrada.', paleta: ['#e4e8ec', '#9ca8b3', '#3b4956'], piso: 'laminado' }),
        ficha('industrial', 'Industrial', { descripcion: 'Grises, tonos ladrillo y detalles oscuros.', paleta: ['#bcb7ae', '#955b49', '#3e4549'], piso: 'ceramico' }),
        ficha('natural', 'Natural', { descripcion: 'Tonos cálidos y acabados de apariencia natural.', paleta: ['#e7d8be', '#ad8a64', '#69765a'], piso: 'laminado' }),
        ficha('indefinido', 'Aún por decidir', { descripcion: 'Empieza con tonos neutros y compara después.', paleta: ['#e8e6df', '#bcb8ac', '#74726b'], piso: 'ceramico' })
    ];
    const alcances = [
        ficha('esencial', 'Renovación esencial', { descripcion: 'Cambia el acabado de las paredes y elige las mejoras necesarias.', sugeridos: ['pintura'] }),
        ficha('funcional', 'Renovación funcional', { descripcion: 'Renueva paredes, piso e iluminación según el uso del espacio.', sugeridos: ['pintura', 'piso', 'luz'] }),
        ficha('integral', 'Renovación integral', { descripcion: 'Personaliza acabados, iluminación y mobiliario a medida.', sugeridos: ['pintura', 'piso', 'luz', 'mueble'] })
    ];
    const elementosConservables = ['Pintura actual', 'Piso actual', 'Iluminación actual', 'Mobiliario actual'];
    const conservarTrabajo = { pintura: elementosConservables[0], piso: elementosConservables[1], luz: elementosConservables[2], mueble: elementosConservables[3] };
    const adicionales = {
        base: { superficie: 'piso', clave: 'Obras menores/nivelacion' },
        retiro: { superficie: 'piso', clave: 'Albañilería y Obra Civil/retiro' },
        impermeabilizacion: { superficie: 'piso', clave: 'Pintura y Acabados/impermeable' }
    };

    const redondear = n => Math.round(n * 100) / 100;
    const clonar = datos => structuredClone(datos);
    const porId = (lista, id) => lista.find(item => item.id === id);
    const numero = (valor, minimo, maximo, entero = false) => {
        if (valor == null || (typeof valor !== 'string' && typeof valor !== 'number') || String(valor).trim() === '') return null;
        const n = Number(String(valor).replace(',', '.'));
        return Number.isFinite(n) && n >= minimo && n <= maximo && (!entero || Number.isInteger(n)) ? redondear(n) : null;
    };
    const idSeguro = valor => typeof valor === 'string' && /^[a-z0-9-]{1,56}$/i.test(valor);
    const colorValido = valor => typeof valor === 'string' && /^#[a-f0-9]{6}$/i.test(valor);
    const preciosValidos = datos => Object.fromEntries(Object.entries(datos || {}).filter(([id, valor]) => /^\d{1,2}$/.test(id) && numero(valor, 0, 1e7) !== null)
        .map(([id, valor]) => [id, numero(valor, 0, 1e7)]));
    const nuevoId = () => `renovacion-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const vacio = () => ({ id: nuevoId(), ambiente: null, estilo: null, alcance: null, medidas: { largo: null, ancho: null, alto: null },
        presupuesto: null, trabajos: {}, conservados: [], color: null, paso: 1, habitacionId: null, tarifas: {} });

    function mueblePara(ambiente) {
        if (ambiente === 'dormitorio') return ['armario', 'Mobiliario personalizado/closet'];
        if (ambiente === 'cocina') return ['encimera', 'Mobiliario personalizado/bajo'];
        return [ambiente === 'bano' ? 'repisa' : 'estanteria', 'Mobiliario personalizado/modulo'];
    }

    function catalogo(actual = vigente) {
        const [, claveMueble] = mueblePara(actual.ambiente);
        const elegir = (id, nombre, registros, requiere = [], opciones = null) => {
            const variantes = registros.filter(item => item?.base).map(item => ficha(item.id, item.nombre, {
                clave: item.clave, servicio: item.servicio, trabajo: item.base.id
            }));
            const registro = variantes[0];
            return ficha(id, nombre, { variantes: opciones || variantes, requiere, servicio: registro?.servicio, trabajo: registro?.trabajo });
        };
        const pisos = costos.opcionesSuperficie('piso').filter(item => item.id !== 'laminado' || !['bano', 'cocina'].includes(actual.ambiente));
        const mueble = costos.trabajo(claveMueble);
        return [
            elegir('pintura', 'Pintar paredes', costos.opcionesSuperficie('fondo').filter(item => item.tipo === 'pintura')),
            elegir('piso', 'Cambiar el piso', pisos),
            elegir('luz', 'Instalar luminarias LED', [costos.trabajo('Electricidad e Iluminación/led')], ['cantidad'], []),
            { ...elegir('mueble', 'Mobiliario a medida', [mueble], ['ancho', 'fondo', 'alto'], mueble?.materiales || []), modos: mueble?.modos || [] },
            ...Object.entries(adicionales).map(([id, config]) => {
                const trabajo = costos.trabajo(config.clave);
                return elegir(id, trabajo?.nombre, [trabajo], [], []);
            })
        ].filter(item => item.trabajo);
    }

    function predeterminado(id, actual) {
        if (id === 'pintura') return { variante: 'latex' };
        if (id === 'piso') return { variante: ['cocina', 'bano'].includes(actual.ambiente) ? 'ceramico' : porId(estilos, actual.estilo)?.piso || 'ceramico' };
        if (id === 'mueble') return { variante: 'melamina', modo: 'fabricacion', ancho: null, fondo: null, alto: null };
        if (id === 'luz') return { cantidad: null };
        return {};
    }

    function limpiar(datos) {
        const inicial = vacio();
        if (!datos || typeof datos !== 'object' || Array.isArray(datos)) return inicial;
        const resultado = { ...inicial,
            id: idSeguro(datos.id) ? datos.id : inicial.id,
            ambiente: porId(ambientes, datos.ambiente)?.id || null,
            estilo: porId(estilos, datos.estilo)?.id || null,
            alcance: porId(alcances, datos.alcance)?.id || null,
            presupuesto: numero(datos.presupuesto, 0, 10000000),
            color: colorValido(datos.color) ? datos.color : null,
            paso: numero(datos.paso, 1, 5, true) || 1,
            habitacionId: idSeguro(datos.habitacionId) ? datos.habitacionId : null,
            medidas: Object.fromEntries(ejes.map(eje => [eje, numero(datos.medidas?.[eje], ...limitesAmbiente[eje])])),
            conservados: elementosConservables.filter(item => Array.isArray(datos.conservados) && datos.conservados.includes(item))
        };
        for (const registro of catalogo(resultado)) {
            const config = datos.trabajos?.[registro.id];
            if (!config || typeof config !== 'object' || resultado.conservados.includes(conservarTrabajo[registro.id])) continue;
            const valores = predeterminado(registro.id, resultado);
            if (porId(registro.variantes, config.variante)) valores.variante = config.variante;
            for (const campo of registro.requiere) valores[campo] = numero(config[campo], ...limitesTrabajo[campo], campo === 'cantidad');
            if (porId(registro.modos || [], config.modo)) valores.modo = config.modo;
            if (Object.hasOwn(config, 'tarifaLabor')) valores.tarifaLabor = numero(config.tarifaLabor, ...limitesTrabajo.tarifaLabor);
            if (config.precios) valores.precios = preciosValidos(config.precios);
            if (Object.hasOwn(adicionales, registro.id) && config.cantidad != null) valores.cantidad = numero(config.cantidad, .01, 900);
            resultado.trabajos[registro.id] = valores;
        }
        for (const superficie of [...paredes, 'piso']) {
            const tarifa = datos.tarifas?.[superficie];
            if (!tarifa || typeof tarifa.clave !== 'string' || !costos.trabajo(tarifa.clave)) continue;
            resultado.tarifas[superficie] = { clave: tarifa.clave, precios: preciosValidos(tarifa.precios), tarifaLabor: numero(tarifa.tarifaLabor, 0, 1e7),
                incluir: typeof tarifa.incluir === 'boolean' ? tarifa.incluir : undefined,
                color: colorValido(tarifa.color) ? tarifa.color : undefined,
                formato: typeof tarifa.formato === 'string' ? tarifa.formato.slice(0, 35) : undefined,
                manos: numero(tarifa.manos, 1, 4, true), desperdicio: numero(tarifa.desperdicio, 0, 50) };
        }
        return resultado;
    }

    let persistente = true;
    let vigente = vacio();
    let actualizandoPlano = false;
    try { vigente = limpiar(JSON.parse(localStorage.getItem(almacenamiento) || 'null')); }
    catch { persistente = false; }
    const tarifaObjeto = config => ({ ...config?.precios && { precios: config.precios },
        ...config && Object.hasOwn(config, 'tarifaLabor') && { tarifaLabor: config.tarifaLabor } });
    const habitacionVinculada = (actual, habitaciones = window.MVPlano3D?.estado()?.habitaciones) => actual.habitacionId
        && habitaciones?.find(h => h.id === actual.habitacionId && h.propuestaId === actual.id);
    let ultimoPlano = habitacionVinculada(vigente);

    function guardar(siguiente, origen) {
        if (JSON.stringify(siguiente) === JSON.stringify(vigente)) return estado();
        vigente = siguiente;
        try { localStorage.setItem(almacenamiento, JSON.stringify(vigente)); persistente = true; }
        catch { persistente = false; }
        window.dispatchEvent(new CustomEvent(cambios, { detail: { origen, estado: estado() } }));
        const api = window.MVCotizacion;
        if (!['traslado', 'paso'].includes(origen) && api?.estadoRemodelacion?.(vigente.id)?.propuestaId === vigente.id) {
            void Promise.resolve(api.aplicarRemodelacion(calcular(), { sincronizar: true })).catch(() => {});
        }
        return estado();
    }

    function estado() { return { ...clonar(vigente), persistente }; }

    function actualizarPlano(actual) {
        const visor = window.MVPlano3D;
        if (!actual.habitacionId || !visor?.prepararRemodelacion) return null;
        const preparado = visor.prepararRemodelacion(plano(actual), 'vinculado');
        if (!preparado.ok) return preparado.mensaje;
        actualizandoPlano = true;
        try {
            const resultado = visor.aplicarPropuesta(preparado.token);
            if (resultado.ok) ultimoPlano = habitacionVinculada(actual);
            return resultado.ok ? null : resultado.mensaje || 'El planificador conserva el diseño anterior.';
        } finally { actualizandoPlano = false; }
    }

    function editar(parche = {}) {
        const siguiente = { ...vigente, ...parche, id: vigente.id, habitacionId: vigente.habitacionId };
        if (parche.medidas) siguiente.medidas = { ...vigente.medidas, ...parche.medidas };
        if (parche.estilo && parche.estilo !== vigente.estilo && !Object.hasOwn(parche, 'color')) siguiente.color = null;
        if (Object.hasOwn(parche, 'color') || parche.estilo !== undefined && parche.estilo !== vigente.estilo) {
            siguiente.tarifas = Object.fromEntries(Object.entries(siguiente.tarifas).map(([id, tarifa]) => [id, { ...tarifa, color: undefined }]));
        }
        if (parche.alcance && parche.alcance !== vigente.alcance && !Object.hasOwn(parche, 'trabajos')) {
            siguiente.trabajos = Object.fromEntries((porId(alcances, parche.alcance)?.sugeridos || []).map(id => [id, vigente.trabajos[id] || predeterminado(id, siguiente)]));
        }
        if (parche.trabajos && ['pintura', 'piso'].some(id => parche.trabajos[id]?.variante !== vigente.trabajos[id]?.variante)) {
            const descartar = parche.trabajos.pintura?.variante !== vigente.trabajos.pintura?.variante ? [...paredes] : [];
            if (parche.trabajos.piso?.variante !== vigente.trabajos.piso?.variante) descartar.push('piso');
            siguiente.tarifas = Object.fromEntries(Object.entries(siguiente.tarifas).filter(([id]) => !descartar.includes(id)));
        }
        const seguro = limpiar(siguiente);
        const afectaPlano = ['medidas', 'trabajos', 'conservados', 'color', 'estilo', 'alcance', 'tarifas'].some(campo => Object.hasOwn(parche, campo));
        const aviso = afectaPlano && actualizarPlano(seguro);
        if (aviso) return { ...estado(), aviso };
        return guardar(seguro, Object.keys(parche).every(campo => campo === 'paso') ? 'paso' : 'asistente');
    }

    function definirAcabado(superficie, variante, incluido, actual, color) {
        const guardada = actual.tarifas[superficie];
        const opciones = costos.opcionesSuperficie(superficie);
        const trabajo = opciones.find(item => guardada?.clave === item.clave) || opciones.find(item => item.id === variante);
        if (!trabajo) return null;
        const tarifa = guardada?.clave === trabajo.clave ? guardada : {};
        return { ...tarifa, trabajo: trabajo.clave, incluir: incluido && tarifa.incluir !== false, color: tarifa.color || color };
    }

    function plano(actual = vigente) {
        const ambiente = porId(ambientes, actual.ambiente);
        const estilo = porId(estilos, actual.estilo) || estilos.at(-1);
        const { pintura, piso, luz, mueble } = actual.trabajos;
        const color = actual.color || estilo.paleta[0];
        const acabados = {};
        if (!actual.conservados.includes(conservarTrabajo.pintura)) {
            for (const pared of paredes) {
                const revestimiento = actual.tarifas[pared]?.incluir && costos.trabajo(actual.tarifas[pared].clave)?.tipo === 'revestimiento';
                acabados[pared] = definirAcabado(pared, pintura?.variante || 'latex', Boolean(pintura || revestimiento), actual, color);
            }
        }
        const pisoVisual = piso?.variante || predeterminado('piso', actual).variante;
        if (!actual.conservados.includes(conservarTrabajo.piso)) acabados.piso = definirAcabado('piso', pisoVisual, Boolean(piso), actual, undefined);
        const extra = {};
        for (const [id, config] of Object.entries(adicionales)) {
            if (actual.trabajos[id]) {
                extra[config.superficie] ??= {};
                extra[config.superficie][costos.trabajo(config.clave).id] = { ...actual.trabajos[id], incluir: true };
            }
        }
        const [tipoMueble, claveMueble] = mueblePara(actual.ambiente);
        const objetos = [...(ambiente?.objetos || [])];
        const trabajosObjetos = {};
        if (luz) {
            objetos.push('luminaria');
            trabajosObjetos.luminaria = { clave: 'Electricidad e Iluminación/led', modo: 'nuevo', cantidad: luz.cantidad, medidasPendientes: !luz.cantidad, ...tarifaObjeto(luz) };
        }
        if (mueble) {
            objetos.push(tipoMueble);
            trabajosObjetos[tipoMueble] = { clave: claveMueble, modo: mueble.modo, material: mueble.variante, ...tarifaObjeto(mueble),
                medidas: { ancho: mueble.ancho, fondo: mueble.fondo, alto: mueble.alto },
                medidasPendientes: ![mueble.ancho, mueble.fondo, mueble.alto].every(Boolean) };
        }
        return { propuestaId: actual.id, habitacionId: actual.habitacionId, categoria: ambiente?.categoria || ambiente?.nombre || 'Otro ambiente',
            nombre: ambiente?.nombre || 'Remodelación', modelo: ambiente?.modelo || 'personalizado', medidas: actual.medidas, objetos: [...new Set(objetos)],
            preferencia: estilo.preferencia, acabados, adicionales: extra, trabajosObjetos };
    }

    function pendiente(habitacion, trabajo, tipo, mensaje, superficieId = tipo) {
        return { v: 1, clave: [habitacion.id, superficieId, trabajo.clave, tipo].join('|'), ambienteId: habitacion.id, ambiente: habitacion.nombre,
            superficieId, superficie: trabajo.base.superficie || 'cantidad', etiqueta: trabajo.nombre, trabajo: trabajo.nombre, servicio: trabajo.servicio,
            id: trabajo.id, trabajoClave: trabajo.clave, trabajoCalculadora: trabajo.trabajoCalculadora, concepto: tipo,
            unidad: trabajo.base.unidad, cantidad: 0, total: 0, costoLabor: 0, costoMateriales: 0, costoAuxiliares: 0, materiales: [], diasTotales: 0,
            parcial: true, pendiente: mensaje };
    }

    function medir(actual) {
        const preview = plano(actual);
        const real = habitacionVinculada(actual);
        const objetos = (real?.objetos || []).filter(item => ['puerta', 'ventana', 'mampara'].includes(item.tipo) && !item.referenciaPropuesta)
            .map(item => ({ ...item, trabajo: undefined }));
        for (const [tipo, trabajo] of Object.entries(preview.trabajosObjetos)) {
            if (trabajo.medidasPendientes) continue;
            const compatibles = (real?.objetos || []).filter(o => o.tipo === tipo && o.trabajo?.clave === trabajo.clave);
            for (let i = 0; i < (trabajo.cantidad || 1); i++) {
                const previo = compatibles[i];
                objetos.push({ id: previo?.id || `rem-${tipo}-${i + 1}`, tipo, nombre: previo?.nombre || costos.trabajo(trabajo.clave).nombre,
                    medidas: trabajo.medidas, trabajo });
            }
        }
        const habitacion = { id: actual.habitacionId || actual.id, nombre: preview.nombre, categoria: preview.categoria, ...actual.medidas,
            objetos, acabados: preview.acabados, adicionales: preview.adicionales };
        const resultado = costos.calcular([habitacion]);
        const [tipoMueble, claveMueble] = mueblePara(actual.ambiente);
        if (preview.trabajosObjetos[tipoMueble]?.medidasPendientes) {
            resultado.partidas.push(pendiente(habitacion, costos.trabajo(claveMueble), tipoMueble, 'Completa el ancho, fondo y alto del mueble.', `objeto-rem-${tipoMueble}-1`));
        }
        if (preview.trabajosObjetos.luminaria?.medidasPendientes) {
            resultado.partidas.push(pendiente(habitacion, costos.trabajo('Electricidad e Iluminación/led'), 'luminaria', 'Indica cuántas luminarias necesitas.', 'objeto-rem-luminaria-1'));
        }
        resultado.pendientes = resultado.partidas.filter(p => p.parcial);
        resultado.ambientes[0].partidas = resultado.partidas;
        resultado.ambientes[0].parcial = resultado.pendientes.length > 0;
        return { ...resultado, parcial: resultado.pendientes.length > 0, habitaciones: [habitacion] };
    }

    function alternativas(actual, total) {
        if (actual.presupuesto === null || actual.presupuesto >= total) return [];
        const opciones = [];
        for (const fichaTrabajo of catalogo(actual).filter(item => ['pintura', 'piso'].includes(item.id))) {
            const config = actual.trabajos[fichaTrabajo.id];
            if (!config) continue;
            for (const opcion of fichaTrabajo.variantes.filter(v => v.id !== config.variante)) {
                const trabajos = { ...actual.trabajos, [fichaTrabajo.id]: { ...config, variante: opcion.id } };
                const alternativa = medir({ ...actual, trabajos });
                if (alternativa.total < total && !alternativa.pendientes.some(p => p.id === opcion.trabajo)) opciones.push({
                    texto: `Cambiar a ${opcion.nombre}`, ahorro: redondear(total - alternativa.total), cambios: { trabajos }
                });
            }
        }
        if (actual.trabajos.mueble) opciones.push({ texto: 'Conservar el mobiliario actual', cambios: { conservados: [...actual.conservados, conservarTrabajo.mueble] } });
        opciones.push({ texto: 'Organizar los trabajos por etapas', accion: 'presupuesto' });
        return opciones;
    }

    function calcular(datos = vigente) {
        const actual = datos === vigente ? vigente : limpiar(datos);
        const resultado = medir(actual);
        return { ...resultado, estado: { ...clonar(actual), persistente }, propuestaId: actual.id, presupuesto: actual.presupuesto,
            ambiente: porId(ambientes, actual.ambiente), estilo: porId(estilos, actual.estilo), alcance: porId(alcances, actual.alcance),
            area: resultado.ambientes[0]?.area || null, conservar: [...actual.conservados], alternativas: alternativas(actual, resultado.total) };
    }

    function vincular(id) {
        if (!idSeguro(id)) return estado();
        const siguiente = { ...vigente, habitacionId: id };
        ultimoPlano = habitacionVinculada(siguiente);
        return guardar(siguiente, 'plano');
    }

    function enviar(destino, idTrabajo) {
        if (!['cotizacion', 'plano', 'detalle', 'abrir', 'etapas'].includes(destino)) return false;
        const pagina = ['detalle', 'abrir'].includes(destino) ? 'servicios.html' : 'cotizacion.html';
        const url = new URL(pagina, location.href);
        url.searchParams.set(destinoURL, destino);
        url.searchParams.set(datosURL, JSON.stringify(vigente));
        if (idTrabajo && catalogo().some(item => item.id === idTrabajo)) url.searchParams.set('trabajo-remodelacion', idTrabajo);
        location.href = url.href;
        return true;
    }

    let destinoConsumido = false;
    function leerDestino() {
        if (destinoConsumido) return null;
        destinoConsumido = true;
        const url = new URL(location.href);
        const destino = url.searchParams.get(destinoURL);
        if (!['cotizacion', 'plano', 'detalle', 'abrir', 'etapas'].includes(destino)) return null;
        const traslado = url.searchParams.get(datosURL);
        const idTrabajo = url.searchParams.get('trabajo-remodelacion');
        let aviso;
        try {
            if (traslado && traslado.length < 12000) {
                const anterior = vigente;
                const entrante = limpiar(JSON.parse(traslado));
                aviso = actualizarPlano(entrante);
                guardar(aviso && anterior.id === entrante.id ? anterior : entrante, 'traslado');
            }
        } catch {}
        if (destino === 'abrir' && !traslado) {
            const prefill = Object.fromEntries(['ambiente', 'estilo', 'presupuesto'].filter(campo => vigente[campo] == null && url.searchParams.has(campo)).map(campo => [campo, url.searchParams.get(campo)]));
            editar(prefill);
        }
        for (const clave of [destinoURL, datosURL, 'trabajo-remodelacion', ...(destino === 'abrir' ? ['ambiente', 'estilo', 'presupuesto'] : [])]) url.searchParams.delete(clave);
        try { history.replaceState(null, '', url.href); } catch {}
        return { destino, aviso, idTrabajo: catalogo().some(item => item.id === idTrabajo) ? idTrabajo : undefined };
    }

    function trabajosDeObjetos(habitacion, tipo) {
        return (habitacion?.objetos || []).filter(o => o.tipo === tipo && o.trabajo?.clave && o.trabajo?.modo
            && !['existente', 'referencia'].includes(o.trabajo.modo));
    }

    function actualizarTrabajosDelPlano(siguiente, anterior, habitacion) {
        for (const [id, config] of Object.entries(adicionales)) {
            const clave = costos.trabajo(config.clave).id;
            const nueva = habitacion.adicionales?.[config.superficie]?.[clave];
            const antes = anterior?.adicionales?.[config.superficie]?.[clave];
            if (JSON.stringify(nueva) === JSON.stringify(antes)) continue;
            if (nueva?.incluir) siguiente.trabajos[id] = { ...tarifaObjeto(nueva), cantidad: nueva.cantidad };
            else delete siguiente.trabajos[id];
        }

        const [tipoMueble] = mueblePara(siguiente.ambiente);
        const mueble = trabajosDeObjetos(habitacion, tipoMueble)[0];
        const previo = trabajosDeObjetos(anterior, tipoMueble)[0];
        const configMueble = objeto => objeto && [objeto.trabajo, objeto.medidas];
        if (JSON.stringify(configMueble(mueble)) !== JSON.stringify(configMueble(previo))) {
            if (mueble) {
                const { trabajo } = mueble;
                const medida = campo => trabajo.medidasEjemplo?.includes(campo) ? null : mueble.medidas?.[campo];
                siguiente.trabajos.mueble = { modo: trabajo.modo, variante: trabajo.material, ancho: medida('ancho'),
                    fondo: medida('fondo'), alto: medida('alto'), ...tarifaObjeto(trabajo) };
                siguiente.conservados = siguiente.conservados.filter(item => item !== conservarTrabajo.mueble);
            } else delete siguiente.trabajos.mueble;
        }

        const actuales = trabajosDeObjetos(habitacion, 'luminaria').filter(o => !o.trabajo.medidasPendientes);
        const anteriores = trabajosDeObjetos(anterior, 'luminaria').filter(o => !o.trabajo.medidasPendientes);
        const cambioCantidad = actuales.length - anteriores.length;
        const tarifa = tarifaObjeto(actuales[0]?.trabajo);
        if (cambioCantidad || JSON.stringify(tarifa) !== JSON.stringify(tarifaObjeto(anteriores[0]?.trabajo))) {
            const cantidad = Math.max(0, Math.min(30, (siguiente.trabajos.luz?.cantidad || anteriores.length) + cambioCantidad));
            if (cantidad) {
                siguiente.trabajos.luz = { cantidad, ...tarifa };
                siguiente.conservados = siguiente.conservados.filter(item => item !== conservarTrabajo.luz);
            } else delete siguiente.trabajos.luz;
        }
    }

    document.addEventListener('mv:plano-cambiado', evento => {
        const habitaciones = evento.detail?.habitaciones;
        if (!Array.isArray(habitaciones) || actualizandoPlano) return;
        const habitacion = habitaciones.find(h => h.propuestaId === vigente.id && (!vigente.habitacionId || vigente.habitacionId === h.id));
        if (!habitacion) {
            if (vigente.habitacionId) {
                ultimoPlano = null;
                guardar({ ...vigente, habitacionId: null }, 'plano');
            }
            return;
        }
        const medidas = Object.fromEntries(ejes.map(eje => [eje, habitacion.medidasEjemplo?.includes(eje) ? null : habitacion[eje]]));
        const siguiente = { ...vigente, medidas, habitacionId: habitacion.id, trabajos: { ...vigente.trabajos }, tarifas: {} };
        for (const superficie of [...paredes, 'piso']) {
            const config = habitacion.acabados?.[superficie];
            if (config?.trabajo) siguiente.tarifas[superficie] = { ...config, clave: config.trabajo };
        }
        const variante = costos.trabajo(habitacion.acabados?.piso?.trabajo)?.id;
        if (habitacion.acabados?.piso?.incluir && variante) {
            siguiente.trabajos.piso = { variante };
            siguiente.conservados = siguiente.conservados.filter(item => item !== conservarTrabajo.piso);
        }
        else if (!habitacion.acabados?.piso?.incluir) delete siguiente.trabajos.piso;
        const pinturaReal = paredes.map(pared => habitacion.acabados?.[pared]).find(config => config?.incluir && costos.trabajo(config.trabajo)?.tipo === 'pintura');
        if (pinturaReal) {
            siguiente.trabajos.pintura = { variante: costos.trabajo(pinturaReal.trabajo).id };
            siguiente.conservados = siguiente.conservados.filter(item => item !== conservarTrabajo.pintura);
        }
        else delete siguiente.trabajos.pintura;
        if (ultimoPlano) actualizarTrabajosDelPlano(siguiente, ultimoPlano, habitacion);
        const vanos = h => JSON.stringify(h?.objetos?.filter(o => ['puerta', 'ventana', 'mampara'].includes(o.tipo) && !o.referenciaPropuesta) || []);
        const forzarRecalculo = vanos(habitacion) !== vanos(ultimoPlano);
        ultimoPlano = habitacion;
        const limpio = limpiar(siguiente);
        if (forzarRecalculo && JSON.stringify(limpio) === JSON.stringify(vigente)) {
            const api = window.MVCotizacion;
            if (api?.estadoRemodelacion?.(vigente.id)?.propuestaId === vigente.id) void Promise.resolve(api.aplicarRemodelacion(calcular(), { sincronizar: true })).catch(() => {});
        }
        guardar(limpio, 'plano');
    });

    window.MVProyectoRemodelacion = { ambientes, estilos, alcances, elementosConservables, limitesAmbiente, limitesTrabajo, catalogo, predeterminado, estado, editar,
        nueva: () => guardar(vacio(), 'nueva'), calcular, cotizacion: calcular, plano, vincular, enviar, leerDestino };
})();
