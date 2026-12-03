(() => {
    'use strict';

    const plano = window.MVPlano3D;
    const costos = window.MVPlanCostos;
    const editores = [...document.querySelectorAll('[data-plan-ui]')];
    if (!plano || !costos || !editores.length) return;

    const $ = id => document.getElementById(id);
    const superficies = {
        piso: 'Piso', fondo: 'Pared del fondo', lateral: 'Pared izquierda',
        frente: 'Pared del frente', derecha: 'Pared derecha', techo: 'Techo'
    };
    const pestanas = { elementos: 'Elementos', acabados: 'Acabados', trabajos: 'Trabajos', presupuesto: 'Presupuesto' };
    const modos = {
        existente: { nombre: 'Remodelar un ambiente existente', inicio: 'elementos' },
        acabados: { nombre: 'Renovar pisos y paredes', inicio: 'acabados', pestanas: ['acabados', 'presupuesto'] },
        mobiliario: { nombre: 'Distribuir mobiliario personalizado', inicio: 'elementos', pestanas: ['elementos', 'trabajos', 'presupuesto'], tipos: ['armario', 'encimera', 'estanteria', 'escritorio', 'repisa', 'mesa', 'silla'] },
        instalaciones: { nombre: 'Planificar instalaciones e iluminación', inicio: 'elementos', pestanas: ['elementos', 'trabajos', 'presupuesto'], tipos: ['luminaria', 'tomacorriente', 'interruptor', 'punto-luz', 'lampara'] },
        aberturas: { nombre: 'Adecuar puertas, ventanas y divisiones', inicio: 'elementos', pestanas: ['elementos', 'trabajos', 'presupuesto'], tipos: ['puerta', 'ventana', 'mampara', 'division'] },
        integral: { nombre: 'Remodelar de forma integral', inicio: 'trabajos' }
    };
    const colores = { pintura: '#d9e5ef', ceramico: '#dedbd1', porcelanato: '#d2d5d7', laminado: '#be9c72', vinilico: '#9b8c7d', revestimiento: '#d9ddd9' };
    const formato = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 });
    const cantidad = valor => formato.format(Number(valor) || 0);
    const moneda = valor => {
        if (!Number.isFinite(valor)) return 'Sin precio';
        const dolares = window.MVMoneda?.get() === 'USD';
        const importe = dolares ? valor / (window.MVMoneda?.tasa() || 1) : valor;
        return `${dolares ? 'US$' : 'S/'} ${importe.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    function nodo(tag, texto, clase) {
        const elemento = document.createElement(tag);
        if (texto !== undefined) elemento.textContent = texto;
        if (clase) elemento.className = clase;
        return elemento;
    }

    function opcion(select, valor, texto) {
        const elemento = nodo('option', texto);
        elemento.value = valor;
        select.append(elemento);
    }

    function campo(raiz, clave, etiqueta, { valor, tipo = 'select', opciones = [], min, max, paso, placeholder, limiteEdicion } = {}) {
        const grupo = nodo('div', undefined, 'mv-plan-campo');
        const id = `plan-${raiz.dataset.planUi}-${clave}`;
        const label = nodo('label', etiqueta);
        label.htmlFor = id;
        const control = nodo(tipo === 'select' ? 'select' : 'input');
        control.id = id;
        control.dataset.planCampo = clave;
        if (tipo === 'select') {
            opciones.forEach(([key, texto]) => opcion(control, key, texto));
        } else {
            control.type = tipo;
            if (tipo === 'number') {
                control.inputMode = 'decimal';
                control.min = min ?? 0;
                if (max !== undefined) control.max = max;
                control.step = paso ?? 0.01;
            }
        }
        control.value = valor ?? '';
        if (placeholder) control.placeholder = placeholder;
        if (limiteEdicion !== undefined) control.dataset.planLimite = limiteEdicion;
        grupo.append(label, control);
        return grupo;
    }

    function marca(clave, texto, activado) {
        const label = nodo('label', undefined, 'mv-plan-check');
        const control = nodo('input');
        control.type = 'checkbox';
        control.dataset.planCampo = clave;
        control.checked = activado;
        label.append(control, document.createTextNode(texto));
        return label;
    }

    function accion(texto, clave) {
        const boton = nodo('button', texto);
        boton.type = 'button';
        boton.dataset.planAccion = clave;
        return boton;
    }

    const modoActual = estado => modos[estado.preferencias?.modo] ? estado.preferencias.modo : 'existente';
    const tabsActuales = estado => modos[modoActual(estado)].pestanas || Object.keys(pestanas);
    const superficieActual = estado => superficies[estado.superficie] ? estado.superficie : 'piso';
    const omisiones = estado => estado.preferencias?.ambientesOmitidos || [];
    const habitacionesIncluidas = estado => estado.habitaciones.filter(habitacion => !omisiones(estado).includes(habitacion.id));

    function nombreSuperficie(partida) {
        return superficies[partida.superficieId] || partida.ubicacion || '';
    }

    function detallePartida(partida, destino) {
        const fila = nodo('article', undefined, 'mv-plan-partida');
        const cabecera = nodo('div', undefined, 'visual3d-estimacion-fila');
        const nombre = [partida.trabajo || partida.concepto, nombreSuperficie(partida)].filter(Boolean).join(' · ');
        cabecera.append(nodo('span', nombre), nodo('strong', partida.parcial && !partida.total ? 'Por definir' : moneda(partida.total)));
        fila.append(cabecera);
        if (partida.cantidad > 0) {
            const tasa = Number.isFinite(partida.tarifaLabor) ? ` · Mano de obra ${moneda(partida.tarifaLabor)}/${partida.unidad}` : '';
            fila.append(nodo('small', `${cantidad(partida.cantidad)} ${partida.unidad || ''}${tasa}`));
        }
        if (partida.consumoLitros) fila.append(nodo('small', `Consumo referencial de pintura · ${cantidad(partida.consumoLitros)} litros`));
        if (partida.cajas && !partida.materiales?.[0]?.cantidadGrupo) fila.append(nodo('small', `Compra referencial · ${cantidad(partida.cajas)} cajas, ${cantidad(partida.piezas)} piezas`));
        if (partida.materiales?.length) {
            const lista = nodo('ul');
            partida.materiales.forEach(material => {
                const compra = material.cantidadGrupo ? ` (${cantidad(material.cantidadGrupo)} en compra compartida)` : '';
                const texto = `${material.nombre} · ${cantidad(material.cantidad)} ${material.unidad}${compra} × ${moneda(material.precio)}${Number.isFinite(material.importe) ? ` = ${moneda(material.importe)}` : ''}`;
                const li = nodo('li');
                li.append(nodo('small', texto));
                lista.append(li);
            });
            fila.append(lista);
        }
        if (partida.total != null || partida.costoMateriales || partida.costoLabor || partida.costoAuxiliares) {
            const aux = partida.costoAuxiliares ? ` · Auxiliares ${moneda(partida.costoAuxiliares)}` : '';
            fila.append(nodo('small', `Materiales ${moneda((partida.costoMateriales || 0) - (partida.costoAuxiliares || 0))} · Mano de obra ${moneda(partida.costoLabor || 0)}${aux}`));
        }
        if (partida.nota) fila.append(nodo('small', partida.nota));
        if (partida.pendiente) fila.append(nodo('small', typeof partida.pendiente === 'string' ? partida.pendiente : 'Hay datos o precios por completar.'));
        destino.append(fila);
    }

    function tarifas(raiz, partida) {
        if (!partida) return null;
        const panel = nodo('details');
        panel.dataset.planTarifas = '';
        panel.append(nodo('summary', 'Usar mis propios precios'));
        const campos = nodo('div', undefined, 'mv-plan-campos');
        partida.materiales?.forEach((material, posicion) => {
            const indice = material.indice ?? posicion;
            campos.append(campo(raiz, `precio-${indice}`, `${material.nombre} (S/ por ${material.unidad})`, { valor: material.precio, tipo: 'number', max: 100000 }));
        });
        campos.append(campo(raiz, 'tarifaLabor', `Mano de obra (S/ por ${partida.unidad || 'unidad'})`, { valor: partida.tarifaLabor, tipo: 'number', max: 100000 }));
        panel.append(campos);
        return panel;
    }

    function pintarPartida(destino, estado, resultado, superficie) {
        const objeto = estado.objeto;
        const id = superficie || (objeto && `objeto-${objeto.id}`);
        const referencia = estado.habitacion.acabados?.[superficie]?.trabajo;
        const partida = resultado.partidas.find(item => item.ambienteId === estado.habitacion.id && item.superficieId === id
            && (!superficie || item.trabajoClave === referencia));
        const abierto = destino.querySelector('details')?.open;
        destino.replaceChildren();
        if (partida) {
            const importe = partida.parcial && !partida.total ? 'Por definir' : moneda(partida.total);
            const detalle = nodo('details');
            detalle.dataset.planSeccion = 'desglose';
            detalle.open = Boolean(abierto);
            detalle.append(nodo('summary', `Desglose · ${importe}`));
            detallePartida(partida, detalle);
            destino.append(detalle);
        } else if (superficie) {
            const habitacion = estado.habitacion;
            const config = habitacion.acabados[superficie];
            const acabados = { ...habitacion.acabados, [superficie]: { ...config, incluir: true } };
            const anterior = resultado.ambientes.find(item => item.id === habitacion.id)?.total || 0;
            const estimado = costos.calcular([{ ...habitacion, acabados }]);
            const diferencia = Math.round((estimado.total - anterior) * 100) / 100;
            const texto = nodo('strong', `Vista previa del acabado · ${moneda(diferencia)}${estimado.parcial ? ' · Estimación parcial' : ''}`, 'mv-plan-previa');
            texto.dataset.planPrevia = '';
            destino.append(texto);
        }
        return partida;
    }

    function importeAdicional(estado, resultado, superficie, trabajo) {
        const partida = resultado.partidas.find(item => item.ambienteId === estado.habitacion.id && item.superficieId === superficie && item.id === trabajo);
        if (!partida) return '';
        if (partida.pendiente && !partida.total) return partida.pendiente;
        const area = `${cantidad(partida.cantidad)} m²`;
        return `${area} · ${moneda(partida.total)}${partida.pendiente ? ' · Estimación parcial' : ''}`;
    }

    function prepararSuperficie(raiz, estado, resultado, superficie, medida) {
        const opciones = costos.opcionesAdicionales(superficie);
        if (!opciones.length) return document.createDocumentFragment();
        const preparacion = nodo('details', undefined, 'mv-plan-preparacion');
        preparacion.dataset.planSeccion = 'preparacion';
        preparacion.append(nodo('summary', 'Preparación de la superficie'));
        const selecciones = estado.habitacion.adicionales?.[superficie] || {};
        for (const trabajo of opciones) {
            const config = selecciones[trabajo.id];
            const grupo = nodo('div', undefined, 'mv-plan-preparacion-fila');
            grupo.append(marca(`adicional-incluir-${trabajo.id}`, trabajo.nombre, config?.incluir === true));
            if (config?.incluir) {
                grupo.append(campo(raiz, `adicional-cantidad-${trabajo.id}`, 'Área a trabajar (m²)', {
                    valor: config.cantidad, tipo: 'number', min: .01, limiteEdicion: medida.area, placeholder: `Toda (${cantidad(medida.area)} m²)`
                }));
                const importe = nodo('small', importeAdicional(estado, resultado, superficie, trabajo.id));
                importe.dataset.planAdicional = trabajo.id;
                grupo.append(importe);
            }
            preparacion.append(grupo);
        }
        return preparacion;
    }

    function acabado(raiz, estado, resultado) {
        const id = superficieActual(estado);
        const config = estado.habitacion.acabados?.[id] || {};
        const alternativas = costos.opcionesSuperficie(id);
        const trabajo = alternativas.find(item => item.clave === config.trabajo);
        const medida = costos.medirSuperficie(estado.habitacion, id);
        const contenido = document.createDocumentFragment();
        contenido.append(campo(raiz, 'superficie', 'Superficie', { valor: id, opciones: Object.entries(superficies) }));
        const vanos = medida.aberturas > 0 ? ` · ${cantidad(medida.aberturas)} m² de puertas y ventanas descontados` : '';
        contenido.append(nodo('small', `${cantidad(medida.area)} m² disponibles${vanos}`));
        contenido.append(campo(raiz, 'tipoAcabado', 'Acabado', { valor: trabajo?.clave || '', opciones: [['', 'Conservar acabado existente'], ...alternativas.map(item => [item.clave, item.nombre])] }));
        const preparacion = prepararSuperficie(raiz, estado, resultado, id, medida);
        if (!trabajo) {
            contenido.append(preparacion);
            return contenido;
        }

        contenido.append(marca('incluir', 'Incluir en el presupuesto', config.incluir === true));
        if (!config.incluir) contenido.append(nodo('small', 'Este acabado está en vista previa. Marca la casilla para sumarlo al diseño.'));
        const detalle = nodo('div');
        detalle.dataset.planDetalle = '';
        const partida = pintarPartida(detalle, estado, resultado, id);
        contenido.append(detalle);

        const campos = nodo('div', undefined, 'mv-plan-campos');
        campos.append(campo(raiz, 'colorSuperficie', 'Color', { valor: config.color || colores[trabajo.visual] || colores.pintura, tipo: 'color' }));
        if (trabajo.tipo === 'pintura') {
            campos.append(campo(raiz, 'manos', 'Manos de pintura', { valor: config.manos ?? 2, tipo: 'number', min: 1, max: 4, paso: 1 }));
        } else {
            campos.append(campo(raiz, 'desperdicio', 'Desperdicio (%)', { valor: config.desperdicio ?? trabajo.desperdicio ?? 10, tipo: 'number', max: 50, paso: 1 }));
        }
        contenido.append(campos);
        if (trabajo.formatos?.length > 1) {
            contenido.append(campo(raiz, 'formato', 'Formato comercial', { valor: config.formato || trabajo.formatos[0].id, opciones: trabajo.formatos.map(item => [item.id, item.nombre]) }));
        }
        if (partida) contenido.append(tarifas(raiz, partida));
        contenido.append(preparacion);
        return contenido;
    }

    function trabajoElemento(raiz, estado, resultado) {
        const contenido = document.createDocumentFragment();
        const elemento = estado.objeto;
        const modo = modos[modoActual(estado)];
        if (!elemento || (modo.tipos && !modo.tipos.includes(elemento.tipo))) {
            contenido.append(nodo('p', 'Selecciona en la vista el elemento que quieres cotizar.'));
            return contenido;
        }
        const ficha = plano.catalogo[elemento.tipo];
        const config = elemento.trabajo || {};
        const alternativas = costos.opcionesElemento(elemento.tipo);
        const trabajo = alternativas.find(item => item.clave === config.clave) || alternativas[0];
        contenido.append(nodo('strong', ficha.nombre));
        if (!trabajo) {
            contenido.append(nodo('small', 'Elemento de referencia visual.'));
            return contenido;
        }
        const opciones = [['existente', 'Elemento existente'], ['referencia', 'Referencia visual'], ...trabajo.modos.map(item => [item.id, item.nombre])];
        contenido.append(campo(raiz, 'modoTrabajo', 'Qué quieres hacer', { valor: config.modo || 'existente', opciones }));
        if (alternativas.length > 1) {
            contenido.append(campo(raiz, 'tipoTrabajo', 'Trabajo', { valor: trabajo.clave, opciones: alternativas.map(item => [item.clave, item.nombre]) }));
        }
        const campos = nodo('div', undefined, 'mv-plan-campos');
        if (trabajo.tipo !== 'electricidad' && !['luminaria', 'punto-luz', 'interruptor', 'tomacorriente'].includes(elemento.tipo)) {
            const medida = elemento.medidas || ficha;
            const pared = ficha.grupo === 'pared';
            campos.append(campo(raiz, 'medida-ancho', pared ? 'Ancho (m)' : 'Largo (m)', { valor: medida.ancho, tipo: 'number', min: .05, max: 15 }));
            if (!pared) campos.append(campo(raiz, 'medida-fondo', 'Fondo (m)', { valor: medida.fondo, tipo: 'number', min: .05, max: 15 }));
            campos.append(campo(raiz, 'medida-alto', 'Altura (m)', { valor: medida.alto, tipo: 'number', min: .05, max: 10 }));
            campos.append(campo(raiz, 'colorElemento', 'Color del acabado', { valor: elemento.color || config.acabado || '#bb9674', tipo: 'color' }));
            contenido.append(campos);
        }
        if (trabajo.materiales?.length) {
            contenido.append(campo(raiz, 'material', 'Material', { valor: config.material || trabajo.materiales[0].id, opciones: trabajo.materiales.map(item => [item.id, item.nombre]) }));
        }
        if (modoActual(estado) === 'instalaciones' || ['luminaria', 'punto-luz', 'interruptor', 'tomacorriente'].includes(elemento.tipo)) {
            contenido.append(nodo('small', 'Ubicación orientativa. El diseño eléctrico requiere evaluación técnica.'));
        }
        const detalle = nodo('div');
        detalle.dataset.planDetalle = '';
        const partida = pintarPartida(detalle, estado, resultado);
        if (partida) contenido.append(detalle, tarifas(raiz, partida));
        return contenido;
    }

    function resumenAmbientes(destino, estado, resultado, seleccionable = false) {
        const { habitaciones } = estado;
        if (seleccionable) destino.append(nodo('strong', 'Ambientes para la cotización'));
        if (!resultado.partidas.length && !seleccionable) return;
        for (const habitacion of habitaciones) {
            if (seleccionable) destino.append(marca(`ambiente-${habitacion.id}`, habitacion.nombre, !omisiones(estado).includes(habitacion.id)));
            const filas = resultado.partidas.filter(item => item.ambienteId === habitacion.id);
            if (!filas.length) continue;
            const detalle = nodo('details', undefined, 'mv-plan-ambiente');
            detalle.dataset.planAmbiente = habitacion.id;
            const total = filas.reduce((suma, item) => suma + (item.total || 0), 0);
            detalle.append(nodo('summary', `${habitacion.nombre} · ${moneda(total)}`));
            filas.forEach(partida => detallePartida(partida, detalle));
            destino.append(detalle);
        }
    }

    function resumenPresupuesto(raiz, estado, resultado) {
        const contenido = document.createDocumentFragment();
        contenido.append(nodo('strong', `Total del diseño · ${moneda(resultado.total || 0)}`), nodo('small', leyenda(estado, resultado)));
        resumenAmbientes(contenido, estado, resultado, true);
        const incluidas = habitacionesIncluidas(estado);
        if (incluidas.length !== estado.habitaciones.length) {
            const total = costos.calcular(incluidas).total || 0;
            contenido.append(nodo('strong', `Ambientes seleccionados · ${moneda(total)}`));
        }
        return contenido;
    }

    function acabadosEnVistaPrevia(estado) {
        return estado.habitaciones.flatMap(habitacion => Object.entries(habitacion.acabados || {})
            .filter(([, config]) => config?.trabajo && !config.incluir)
            .map(([superficie]) => ({ ambiente: habitacion.id, superficie })));
    }

    function leyenda(estado, resultado, previas = acabadosEnVistaPrevia(estado).length) {
        const aviso = previas === 1 ? 'Hay 1 acabado en vista previa.' : previas > 1 ? `Hay ${previas} acabados en vista previa.` : '';
        if (!resultado.partidas.length) return aviso || 'Elige un acabado o configura un trabajo para calcular el presupuesto.';
        const estimacion = resultado.parcial ? 'Estimación parcial · Revisa los datos o precios pendientes' : 'Estimación referencial completa';
        const plazo = resultado.diasTotales ? ` · ${cantidad(resultado.diasTotales)} días referenciales.` : '.';
        return `${estimacion}${plazo}${aviso ? ` ${aviso}` : ''}`;
    }

    function controlesElemento(raiz, estado) {
        const base = raiz.querySelector('[data-plan-base]');
        const resumen = base.querySelector('.mv-plan-pie-trabajo');
        const objeto = estado.objeto;
        const modo = objeto?.trabajo?.modo;
        base.classList.toggle('mv-plan-con-seleccion', Boolean(objeto));
        resumen.hidden = !objeto;
        resumen.textContent = !objeto ? '' : modo === 'referencia' ? 'Referencia visual' : modo && modo !== 'existente' ? 'Trabajo incluido en el presupuesto' : 'Elemento existente';
        const acciones = base.querySelector('[data-plan-objeto-acciones]');
        if (acciones) acciones.hidden = !objeto;
        const edicion = base.querySelector('.visual3d-modal-edicion');
        if (edicion) edicion.hidden = !objeto;
        base.querySelector('[data-plan-accion="trabajo"]').hidden = !objeto || !tabsActuales(estado).includes('trabajos');
    }

    function crearEditor(raiz) {
        const barra = nodo('div', undefined, 'mv-plan-pestanas');
        barra.setAttribute('role', 'group');
        barra.setAttribute('aria-label', 'Herramientas de planificación');
        const base = raiz.querySelector('[data-plan-base]');
        base.append(nodo('small', undefined, 'mv-plan-pie-trabajo'));
        const grupo = nodo('div', undefined, 'mv-plan-acciones');
        grupo.append(accion('Ver propiedades y trabajo', 'trabajo'));
        base.append(grupo);
        const panel = nodo('div', undefined, 'mv-plan-panel');
        base.id = `plan-${raiz.dataset.planUi}-elementos`;
        panel.id = `plan-${raiz.dataset.planUi}-campos`;
        Object.entries(pestanas).forEach(([key, texto]) => {
            const boton = accion(texto, key);
            boton.setAttribute('aria-controls', key === 'elementos' ? base.id : panel.id);
            barra.append(boton);
        });
        raiz.prepend(barra);
        raiz.append(panel);
        return { raiz, panel, base, botones: [...barra.children], firma: '' };
    }

    const vistas = editores.map(crearEditor);
    const selectores = [...document.querySelectorAll('[data-plan-modo]')];
    selectores.forEach(select => Object.entries(modos).forEach(([key, modo]) => opcion(select, key, modo.nombre)));
    let pestana = modos[modoActual(plano.estado())].inicio;
    let seleccion = '';
    let modoAnterior = '';
    let ultimaFirma = '';
    let ocupado = false;
    let cuadro = 0;

    function renovarPanel(vista, contenido) {
        const activo = document.activeElement;
        const foco = vista.panel.contains(activo) && activo.dataset.planCampo;
        const claveDetalle = item => item.dataset.planAmbiente ?? item.dataset.planSeccion ?? 'tarifas';
        const abiertas = [...vista.panel.querySelectorAll('details[open]')].map(claveDetalle);
        vista.panel.replaceChildren(contenido);
        vista.panel.querySelectorAll('details').forEach(item => { item.open = abiertas.includes(claveDetalle(item)); });
        if (foco) [...vista.panel.querySelectorAll('[data-plan-campo]')].find(item => item.dataset.planCampo === foco)?.focus({ preventScroll: true });
    }

    function abrirAcabado(ambiente, superficie) {
        const estado = plano.estado();
        if (!tabsActuales(estado).includes('acabados')) {
            plano.preferir({ modo: 'acabados' });
            plano.filtrarCatalogo?.(null);
        }
        if (estado.habitacion.id !== ambiente) {
            [...$('visual3d-room-list').children].find(boton => boton.dataset.room === ambiente)?.click();
        }
        pestana = 'acabados';
        plano.seleccionarSuperficie(superficie);
        actualizar();
        editores[0].querySelector('[data-plan-campo="incluir"]')?.focus();
    }

    function mostrarVistaPrevia(destino, previas, importe) {
        const grupo = nodo('div', undefined, 'mv-plan-acciones');
        grupo.append(nodo('strong', `Importe adicional en vista previa · ${moneda(importe)}`, 'mv-plan-previa'));
        const boton = nodo('button', previas.length === 1 ? 'Revisar acabado' : 'Revisar acabados');
        boton.type = 'button';
        boton.addEventListener('click', () => abrirAcabado(previas[0].ambiente, previas[0].superficie));
        grupo.append(boton);
        destino.append(grupo);
    }

    function pintarPresupuesto(estado, resultado) {
        const lista = $('visual3d-estimacion-detalle');
        const previas = acabadosEnVistaPrevia(estado);
        const estadoTotal = leyenda(estado, resultado, previas.length);
        const posible = previas.length ? costos.calcular(estado.habitaciones.map(habitacion => ({
            ...habitacion,
            acabados: Object.fromEntries(Object.entries(habitacion.acabados || {})
                .map(([id, config]) => [id, config ? { ...config, incluir: true } : config]))
        }))).total : resultado.total;
        const diferencia = Math.round((posible - resultado.total) * 100) / 100;
        const firma = JSON.stringify([resultado.partidas, estado.habitaciones.map(h => h.nombre), resultado.total, estadoTotal, previas, diferencia, moneda(1)]);
        if (firma !== ultimaFirma) {
            ultimaFirma = firma;
            for (const id of ['visual3d-estimacion-total', 'visual3d-modal-estimacion-total']) $(id).textContent = moneda(resultado.total || 0);
            $('visual3d-estimacion-rango').textContent = estadoTotal;
            const abiertas = [...lista.querySelectorAll('details[open]')].map(item => item.dataset.planAmbiente);
            lista.replaceChildren();
            if (previas.length) mostrarVistaPrevia(lista, previas, diferencia);
            resumenAmbientes(lista, estado, resultado);
            lista.querySelectorAll('details').forEach(item => { item.open = abiertas.includes(item.dataset.planAmbiente); });
        }
        return firma;
    }

    function actualizar() {
        const estado = plano.estado();
        if (!estado.habitacion) return;
        const modo = modoActual(estado);
        const tabs = tabsActuales(estado);
        const clave = `${estado.habitacion.id}|${estado.superficie || ''}|${estado.objeto?.id || ''}`;
        if (modo !== modoAnterior) {
            pestana = modos[modo].inicio;
            modoAnterior = modo;
        } else if (seleccion !== clave && estado.superficie && tabs.includes('acabados')) {
            pestana = 'acabados';
        } else if (seleccion !== clave && estado.objeto && (pestana === 'acabados' || modo === 'integral')) {
            pestana = tabs.includes('trabajos') ? 'trabajos' : modos[modo].inicio;
        }
        seleccion = clave;
        selectores.forEach(select => { select.value = modo; });

        const resultado = costos.calcular(estado.habitaciones);
        const firma = pintarPresupuesto(estado, resultado);

        for (const vista of vistas) {
            for (const boton of vista.botones) {
                const tab = boton.dataset.planAccion;
                boton.hidden = !tabs.includes(tab);
                boton.setAttribute('aria-pressed', String(tab === pestana));
            }
            vista.base.hidden = pestana !== 'elementos';
            vista.panel.hidden = pestana === 'elementos';
            controlesElemento(vista.raiz, estado);
            const huella = JSON.stringify([pestana, clave, estado.habitacion.acabados, estado.habitacion.adicionales, estado.objeto?.medidas, estado.objeto?.trabajo, estado.objeto?.color, estado.habitacion.ancho, estado.habitacion.largo, estado.habitacion.alto, firma, omisiones(estado)]);
            if (huella !== vista.firma) {
                vista.firma = huella;
                if (pestana === 'acabados') renovarPanel(vista, acabado(vista.raiz, estado, resultado));
                if (pestana === 'trabajos') renovarPanel(vista, trabajoElemento(vista.raiz, estado, resultado));
                if (pestana === 'presupuesto') renovarPanel(vista, resumenPresupuesto(vista.raiz, estado, resultado));
            }
        }
        document.querySelectorAll('[data-plan-aplicar]').forEach(boton => { boton.disabled = ocupado || !habitacionesIncluidas(estado).length; });
    }

    function programar() {
        if (cuadro) return;
        cuadro = requestAnimationFrame(() => {
            cuadro = 0;
            actualizar();
        });
    }

    function cambiarPrecio(datos, clave, valor) {
        if (clave === 'tarifaLabor') {
            datos.tarifaLabor = valor;
        } else if (clave.startsWith('precio-')) {
            datos.precios = { ...datos.precios, [clave.slice(7)]: valor };
        }
    }

    const esPrecio = clave => clave === 'tarifaLabor' || clave.startsWith('precio-');
    const areaAdicional = 'adicional-cantidad-';
    const numeroValido = control => {
        if (!control.validity.valid) return false;
        if (control.value === '') return esPrecio(control.dataset.planCampo) || control.dataset.planCampo.startsWith(areaAdicional);
        return control.dataset.planLimite === undefined || control.valueAsNumber <= Number(control.dataset.planLimite);
    };

    function cambiarImporte(config, control) {
        const clave = control.dataset.planCampo;
        if (clave === 'manos' || clave === 'desperdicio') config[clave] = control.valueAsNumber;
        cambiarPrecio(config, clave, control.value === '' ? null : control.valueAsNumber);
    }

    function estimarEdicion(control) {
        const clave = control.dataset.planCampo;
        const editaAdicional = pestana === 'acabados' && clave.startsWith(areaAdicional);
        const editaAcabado = pestana === 'acabados' && (editaAdicional || esPrecio(clave) || clave === 'manos' || clave === 'desperdicio');
        const editaElemento = pestana === 'trabajos' && esPrecio(clave);
        if (!editaAcabado && !editaElemento) return;

        // Trabaja sobre la copia del diseño para guardar un solo cambio al confirmar el campo.
        const estado = plano.estado();
        const superficie = editaAcabado ? superficieActual(estado) : null;
        const idAdicional = editaAdicional ? clave.slice(areaAdicional.length) : '';
        const config = editaAdicional ? estado.habitacion.adicionales?.[superficie]?.[idAdicional]
            : editaAcabado ? estado.habitacion.acabados?.[superficie] : estado.objeto?.trabajo;
        if (!config) return;
        if (numeroValido(control)) {
            if (editaAdicional) config.cantidad = control.value === '' ? null : control.valueAsNumber;
            else cambiarImporte(config, control);
        }
        const resultado = costos.calcular(estado.habitaciones);
        pintarPresupuesto(estado, resultado);
        for (const vista of vistas) {
            const detalle = vista.panel.querySelector('[data-plan-detalle]');
            if (detalle) pintarPartida(detalle, estado, resultado, superficie);
            if (editaAdicional) {
                const importe = vista.panel.querySelector(`[data-plan-adicional="${idAdicional}"]`);
                if (importe) importe.textContent = importeAdicional(estado, resultado, superficie, idAdicional);
            }
        }
    }

    function configurarAcabado(superficie, clave, anterior = {}, opcion = {}) {
        const trabajo = costos.opcionesSuperficie(superficie).find(item => item.clave === clave);
        if (!trabajo) return null;
        const mismoTipo = trabajo.visual === costos.trabajo(anterior.trabajo)?.visual;
        const soloVisual = typeof opcion.incluir === 'boolean' ? !opcion.incluir : anterior.soloVisual === true;
        const color = typeof opcion.color === 'string' && /^#[0-9a-f]{6}$/i.test(opcion.color) ? opcion.color : null;
        return {
            trabajo: trabajo.clave, incluir: !soloVisual, soloVisual,
            color: color || (mismoTipo && anterior.color) || colores[trabajo.visual] || colores.pintura,
            patron: trabajo.visual,
            manos: (mismoTipo && anterior.manos) || 2,
            desperdicio: mismoTipo ? anterior.desperdicio ?? trabajo.desperdicio : trabajo.desperdicio,
            formato: trabajo.formatos?.[0]?.id
        };
    }

    function actualizarAcabado(control, estado) {
        const id = superficieActual(estado);
        const clave = control.dataset.planCampo;
        const config = { ...estado.habitacion.acabados?.[id] };
        if (clave === 'superficie') {
            plano.seleccionarSuperficie(control.value);
            return;
        }
        if (clave.startsWith('adicional-')) {
            const prefijo = clave.startsWith(areaAdicional) ? areaAdicional : 'adicional-incluir-';
            const trabajo = clave.slice(prefijo.length);
            if (!costos.opcionesAdicionales(id).some(opcion => opcion.id === trabajo)) return;
            const adicionales = { ...estado.habitacion.adicionales };
            const seleccion = { ...adicionales[id] };
            const anterior = { ...seleccion[trabajo] };
            seleccion[trabajo] = prefijo === areaAdicional
                ? { ...anterior, cantidad: control.value === '' ? null : control.valueAsNumber }
                : { ...anterior, incluir: control.checked };
            plano.editarHabitacion({ adicionales: { ...adicionales, [id]: seleccion } });
            plano.avisar('Presupuesto actualizado');
            return;
        }
        if (clave === 'tipoAcabado') {
            if (control.value === (config.trabajo || '')) return;
            const datos = configurarAcabado(id, control.value, config);
            const acabados = { ...estado.habitacion.acabados, [id]: datos };
            plano.editarHabitacion({ acabados });
            if (config.incluir || datos?.incluir) plano.avisar('Presupuesto actualizado');
            return;
        }
        if (clave === 'incluir') {
            config.incluir = control.checked;
            config.soloVisual = !control.checked;
        }
        if (clave === 'colorSuperficie') config.color = control.value;
        if (clave === 'formato') {
            config.formato = control.value;
            delete config.precios;
        }
        cambiarImporte(config, control);
        plano.editarHabitacion({ acabados: { ...estado.habitacion.acabados, [id]: config } });
        if ((config.incluir && clave !== 'colorSuperficie') || clave === 'incluir') plano.avisar('Presupuesto actualizado');
    }

    function actualizarElemento(control, estado) {
        const elemento = estado.objeto;
        if (!elemento) return;
        const clave = control.dataset.planCampo;
        const config = { ...elemento.trabajo };
        if (clave.startsWith('medida-')) {
            const eje = clave.slice(7);
            if (plano.editarObjeto({ [eje]: control.valueAsNumber }) === false) control.value = elemento.medidas?.[eje] ?? plano.catalogo[elemento.tipo][eje];
            return;
        }
        config.clave ||= costos.opcionesElemento(elemento.tipo)[0]?.clave;
        if (clave === 'tipoTrabajo') {
            config.clave = control.value;
            delete config.precios;
            delete config.tarifaLabor;
            delete config.material;
        }
        if (clave === 'modoTrabajo') {
            const modosSinCosto = ['existente', 'referencia'];
            if (!modosSinCosto.includes(config.modo) && !modosSinCosto.includes(control.value)) {
                delete config.precios;
                delete config.tarifaLabor;
            }
            config.modo = control.value;
        }
        if (clave === 'material') {
            config.material = control.value;
            delete config.precios;
        }
        if (clave === 'colorElemento') config.acabado = control.value;
        cambiarImporte(config, control);
        const datos = clave === 'colorElemento' ? { trabajo: config, color: control.value } : { trabajo: config };
        if (plano.editarObjeto(datos) !== false && (clave === 'modoTrabajo' || (config.modo && !['existente', 'referencia'].includes(config.modo)))) plano.avisar('Presupuesto actualizado');
    }

    editores.forEach(raiz => {
        raiz.addEventListener('click', event => {
            const boton = event.target.closest('[data-plan-accion]');
            if (!boton) return;
            const accion = boton.dataset.planAccion;
            pestana = accion === 'trabajo' ? 'trabajos' : accion;
            if (pestana === 'acabados' && !plano.estado().superficie) plano.seleccionarSuperficie('piso');
            actualizar();
        });
        raiz.addEventListener('input', event => {
            const control = event.target;
            if (control.type === 'number' && control.dataset.planCampo) estimarEdicion(control);
        });
        raiz.addEventListener('change', event => {
            const control = event.target;
            const clave = control.dataset.planCampo;
            if (!clave) return;
            const estado = plano.estado();
            if (control.type === 'number' && !numeroValido(control)) {
                plano.avisar('Revisa el valor y la unidad de este campo');
                vistas.forEach(vista => { vista.firma = ''; });
            } else if (pestana === 'acabados') {
                actualizarAcabado(control, estado);
            } else if (pestana === 'trabajos') {
                actualizarElemento(control, estado);
            } else if (clave.startsWith('ambiente-')) {
                const id = clave.slice(9);
                const excluidas = omisiones(estado).filter(item => item !== id);
                if (!control.checked) excluidas.push(id);
                plano.preferir({ ambientesOmitidos: excluidas });
            }
            programar();
        });
    });

    selectores.forEach(select => select.addEventListener('change', () => {
        if (!modos[select.value]) return;
        plano.preferir({ modo: select.value });
        plano.filtrarCatalogo?.(modos[select.value].tipos || null);
        actualizar();
    }));

    async function aplicar() {
        if (ocupado) return false;
        if (document.activeElement?.matches('[data-plan-campo]')) document.activeElement.blur();
        const estado = plano.estado();
        const habitaciones = habitacionesIncluidas(estado).filter(h => h.editado || h.propuestaId || h.objetos?.length
            || Object.keys(h.acabados || {}).length || Object.keys(h.adicionales || {}).length).map(habitacion => {
            const muros = ['fondo', 'lateral', 'frente', 'derecha'].map(muro => costos.medirSuperficie(habitacion, muro));
            const conocidos = muros.every(Boolean);
            return {
                ...habitacion,
                area: costos.medirSuperficie(habitacion, 'piso')?.area ?? null,
                paredesBrutas: conocidos ? muros.reduce((suma, medida) => suma + medida.bruta, 0) : null,
                aberturas: conocidos ? muros.reduce((suma, medida) => suma + medida.aberturas, 0) : null
            };
        });
        if (!habitaciones.length) {
            plano.avisar('Configura al menos un ambiente para incorporarlo a la cotización.');
            return false;
        }
        if (!window.MVCotizacion?.aplicarDiseno) return false;
        const resultado = costos.calcular(habitaciones);
        const totales = Object.fromEntries(['area', 'paredesBrutas', 'aberturas'].map(campo => [campo,
            habitaciones.every(h => Number.isFinite(h[campo])) ? habitaciones.reduce((suma, h) => suma + h[campo], 0) : null
        ]));
        ocupado = true;
        actualizar();
        try {
            const aplicado = await window.MVCotizacion.aplicarDiseno({ ...resultado, ...totales, habitaciones });
            if (aplicado) {
                plano.marcarAplicado?.();
                $('visual3d-estado').textContent = 'El diseño se añadió a tu cotización.';
                plano.avisar('Los datos se añadieron a tu cotización');
                if (!$('visual3d-modal').open) window.MVCotizacion.enfocarPresupuesto?.();
            }
            return Boolean(aplicado);
        } finally {
            ocupado = false;
            programar();
        }
    }

    document.querySelectorAll('[data-plan-aplicar]').forEach(boton => boton.addEventListener('click', aplicar));
    window.MVTrabajos3D = {
        configurarAcabado,
        presupuesto: (habitaciones = plano.estado().habitaciones) => costos.calcular(habitaciones),
        formatearImporte: moneda,
        aplicar
    };
    document.addEventListener('mv:plano-cambiado', programar);
    window.addEventListener('mv:moneda-cambiada', programar);
    plano.filtrarCatalogo?.(modos[modoActual(plano.estado())].tipos || null);
    actualizar();
})();
