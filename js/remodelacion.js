(() => {
    'use strict';

    const proyecto = window.MVProyectoRemodelacion;
    const pagina = location.pathname.split('/').at(-1);
    if (!proyecto || !['servicios.html', 'cotizacion.html'].includes(pagina)) return;

    const titulos = ['Ambiente', 'Estilo', 'Alcance', 'Personalizar', 'Propuesta'];
    const etiquetasMedidas = { largo: 'Largo', ancho: 'Ancho', alto: 'Altura', fondo: 'Fondo', cantidad: 'Cantidad' };
    const limitesAmbiente = proyecto.limitesAmbiente || { largo: [.5, 30], ancho: [.5, 30], alto: [1.8, 5] };
    const limitesTrabajo = proyecto.limitesTrabajo || { cantidad: [1, 30], ancho: [.15, 6], fondo: [.15, 3], alto: [.15, 3], tarifaLabor: [0, 1e7] };
    const elementosConservables = proyecto.elementosConservables || ['Pintura actual', 'Piso actual', 'Iluminación actual', 'Mobiliario actual'];
    const paletaNeutra = ['#e8e1d5', '#b6aaa0', '#746b66'];
    const numero = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 });
    const soles = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });
    const dolares = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'USD' });
    const dinero = importe => window.MVMoneda?.get() === 'USD'
        ? dolares.format(importe / (window.MVMoneda?.tasa() || 3.465)) : soles.format(importe);

    function nodo(tipo, texto, clase) {
        const elemento = document.createElement(tipo);
        if (texto) elemento.textContent = texto;
        if (clase) elemento.className = clase;
        return elemento;
    }

    function boton(texto, accion, principal = false) {
        const elemento = nodo('button', texto, principal ? 'remodelacion-primario' : '');
        elemento.type = 'button';
        elemento.dataset.remAccion = accion;
        return elemento;
    }

    const modal = nodo('dialog', '', 'remodelacion-dialogo');
    modal.id = 'remodelacion-dialogo';
    modal.setAttribute('aria-labelledby', 'remodelacion-titulo');
    const cabecera = nodo('header', '', 'remodelacion-cabecera');
    const marca = nodo('div');
    const titulo = nodo('h2', 'Encuentra tu remodelación ideal');
    titulo.id = 'remodelacion-titulo';
    const progreso = nodo('p', '', 'remodelacion-progreso');
    const estadoProgreso = nodo('span');
    const barra = nodo('progress');
    barra.max = titulos.length;
    barra.setAttribute('aria-label', 'Progreso de la propuesta');
    progreso.append(estadoProgreso, barra);
    marca.append(titulo, progreso);
    const cerrarBoton = boton('×', 'cerrar');
    cerrarBoton.className = 'remodelacion-cerrar';
    cerrarBoton.setAttribute('aria-label', 'Cerrar propuesta de remodelación');
    cabecera.append(marca, cerrarBoton);
    const contenido = nodo('div', '', 'remodelacion-contenido');
    const pie = nodo('footer', '', 'remodelacion-pie');
    const mensaje = nodo('p', '', 'remodelacion-mensaje');
    mensaje.setAttribute('role', 'status');
    const totalPie = nodo('output', '', 'remodelacion-nota remodelacion-total-pie');
    totalPie.setAttribute('aria-label', 'Presupuesto referencial de la propuesta');
    modal.append(cabecera, contenido, pie);
    document.body.append(modal);

    let disparador = null;
    let vista = '';
    let enfoque = null;
    let ocupado = false;
    let cambioLocal = false;

    function actualizar(cambios) {
        cambioLocal = true;
        try { return proyecto.editar(cambios); }
        finally { cambioLocal = false; }
    }

    function avisar(texto, alerta = false) {
        mensaje.textContent = texto;
        mensaje.dataset.alerta = String(alerta);
        if (texto) mensaje.scrollIntoView({ block: 'nearest' });
    }

    function encabezado(texto, descripcion = '') {
        const elemento = nodo('h3', texto);
        elemento.tabIndex = -1;
        contenido.append(elemento);
        if (descripcion) contenido.append(nodo('p', descripcion, 'remodelacion-intro'));
        enfoque = elemento;
    }

    const nombre = (item, alternativa) => item?.nombre || alternativa;
    const paleta = estilo => Array.isArray(estilo?.paleta) ? estilo.paleta.map(color => color?.hex || color?.color || color) : paletaNeutra;

    function muestra(colores, clase = '') {
        const elemento = nodo('span', '', `remodelacion-muestra ${clase}`.trim());
        const seguros = [...colores, ...paletaNeutra].filter(color => /^#[0-9a-f]{6}$/i.test(color)).slice(0, 3);
        seguros.forEach((color, i) => elemento.style.setProperty(`--rem-color-${i + 1}`, color));
        elemento.setAttribute('aria-hidden', 'true');
        return elemento;
    }

    function renderOpciones({ estado, campo, opciones, clase, mostrar }) {
        const grupo = nodo('fieldset');
        const leyenda = nodo('legend', titulos[estado.paso - 1], 'remodelacion-lectores');
        const tarjetas = nodo('div', '', `remodelacion-opciones ${clase || ''}`.trim());
        for (const opcion of opciones) {
            const tarjeta = nodo('label', '', 'remodelacion-opcion');
            const entrada = nodo('input');
            entrada.type = 'radio';
            entrada.name = `rem-${campo}`;
            entrada.value = opcion.id;
            entrada.checked = estado[campo] === opcion.id;
            entrada.dataset.remCampo = campo;
            const etiqueta = nodo('span');
            etiqueta.append(entrada, nodo('strong', opcion.nombre));
            const visual = mostrar?.(opcion);
            if (visual) tarjeta.append(visual);
            tarjeta.append(etiqueta);
            if (opcion.descripcion) tarjeta.append(nodo('small', opcion.descripcion));
            tarjetas.append(tarjeta);
        }
        grupo.append(leyenda, tarjetas);
        contenido.append(grupo);
    }

    function campoNumerico({ clave, valor, tituloCampo, min, max, paso, trabajo = '' }) {
        const etiqueta = nodo('label', tituloCampo, 'remodelacion-campo');
        const campo = nodo('input');
        campo.type = 'number';
        campo.inputMode = paso === 1 ? 'numeric' : 'decimal';
        campo.min = min;
        campo.max = max;
        campo.step = paso;
        campo.value = valor ?? '';
        campo.dataset.remCampo = clave;
        if (trabajo) campo.dataset.remTrabajo = trabajo;
        const idAviso = `rem${trabajo ? '-' + trabajo : ''}-${clave}-aviso`;
        campo.setAttribute('aria-describedby', idAviso);
        const aviso = nodo('small', '', 'remodelacion-error-campo');
        aviso.id = idAviso;
        aviso.setAttribute('role', 'status');
        etiqueta.append(campo, aviso);
        return etiqueta;
    }

    function selector(opciones, actual, trabajoId, campo, texto) {
        const etiqueta = nodo('label', texto, 'remodelacion-campo');
        const select = nodo('select');
        for (const opcion of opciones) {
            const item = nodo('option', opcion.nombre);
            item.value = opcion.id;
            select.append(item);
        }
        select.value = opciones.some(opcion => opcion.id === actual) ? actual : opciones[0].id;
        select.dataset.remTrabajo = trabajoId;
        select.dataset.remCampo = campo;
        etiqueta.append(select);
        return etiqueta;
    }

    function personalizar(estado) {
        encabezado('¿Qué quieres renovar?', 'Puedes ajustar los trabajos propuestos y dejar en blanco lo que aún no conoces.');
        const bloque = nodo('fieldset');
        bloque.append(nodo('legend', 'Trabajos del ambiente'));
        const lista = nodo('div', '', 'remodelacion-trabajos');
        for (const trabajo of proyecto.catalogo(estado)) {
            const fila = nodo('div', '', 'remodelacion-trabajo');
            const ajuste = estado.trabajos[trabajo.id];
            const etiqueta = nodo('label');
            const casilla = nodo('input');
            casilla.type = 'checkbox';
            casilla.checked = Boolean(ajuste);
            casilla.dataset.remCampo = 'seleccionar';
            casilla.dataset.remTrabajo = trabajo.id;
            etiqueta.append(casilla, nodo('span', trabajo.id === 'mueble' ? 'Mobiliario a medida' : trabajo.nombre));
            fila.append(etiqueta);
            if (ajuste) {
                const instalacion = trabajo.id === 'mueble' && ajuste.modo === 'instalacion';
                const campos = nodo('div', '', 'remodelacion-trabajo-opciones');
                if (trabajo.descripcion) campos.append(nodo('p', trabajo.descripcion, 'remodelacion-nota'));
                if (trabajo.modos?.length) campos.append(selector(trabajo.modos, ajuste.modo, trabajo.id, 'modo', 'Tipo de trabajo'));
                if (trabajo.variantes?.length && !instalacion) campos.append(selector(trabajo.variantes, ajuste.variante, trabajo.id, 'variante', trabajo.id === 'mueble' ? 'Material' : 'Acabado'));
                for (const clave of trabajo.requiere || []) {
                    const cantidad = clave === 'cantidad';
                    const [min, max] = limitesTrabajo[clave];
                    campos.append(campoNumerico({ clave, valor: ajuste[clave], tituloCampo: cantidad ? 'Puntos de luz' : `${etiquetasMedidas[clave]} (m)`,
                        min, max, paso: cantidad ? 1 : .01, trabajo: trabajo.id }));
                }
                if (instalacion) {
                    const [min, max] = limitesTrabajo.tarifaLabor;
                    campos.append(campoNumerico({ clave: 'tarifaLabor', valor: ajuste.tarifaLabor, tituloCampo: 'Mano de obra (S/ por metro lineal)',
                        min, max, paso: .01, trabajo: trabajo.id }),
                    nodo('p', 'Deja la mano de obra en blanco si aún no conoces su costo.', 'remodelacion-nota'));
                }
                if (trabajo.id === 'pintura') {
                    const etiquetaColor = nodo('label', 'Color de pared', 'remodelacion-campo');
                    const color = nodo('input');
                    color.type = 'color';
                    color.value = estado.color || paleta(proyecto.estilos.find(estilo => estilo.id === estado.estilo))[0];
                    color.dataset.remCampo = 'color';
                    etiquetaColor.append(color);
                    campos.append(etiquetaColor);
                }
                if (trabajo.servicio && !instalacion && (trabajo.id !== 'mueble' || ajuste.variante === 'melamina')) {
                    const detalle = boton('Ver en el estimador', 'detalle');
                    detalle.dataset.remTrabajo = trabajo.id;
                    detalle.setAttribute('aria-label', `Ver ${trabajo.nombre} en el estimador`);
                    campos.append(detalle);
                }
                if (campos.childElementCount) fila.append(campos);
            }
            lista.append(fila);
        }
        bloque.append(lista);
        contenido.append(bloque);

        const medidas = nodo('details');
        medidas.dataset.remDetalle = 'medidas';
        medidas.append(nodo('summary', 'Medidas del ambiente y presupuesto'));
        const campos = nodo('div', '', 'remodelacion-campos');
        for (const [clave, [min, max]] of Object.entries(limitesAmbiente)) {
            campos.append(campoNumerico({ clave, valor: estado.medidas[clave], tituloCampo: `${etiquetasMedidas[clave]} (m)`, min, max, paso: .01 }));
        }
        medidas.append(campos, nodo('p', 'Mide el largo y el ancho de pared a pared. Para la altura, mide desde el piso hasta el techo.', 'remodelacion-nota'));
        const presupuesto = nodo('div', '', 'remodelacion-campos');
        presupuesto.append(campoNumerico({ clave: 'presupuesto', valor: estado.presupuesto, tituloCampo: 'Presupuesto disponible (S/)', min: 1, max: 10000000, paso: .01 }));
        medidas.append(presupuesto);
        contenido.append(medidas);

        const conservar = nodo('details');
        conservar.dataset.remDetalle = 'conservar';
        conservar.append(nodo('summary', 'Elementos que prefieres conservar'), nodo('p', 'Marca lo que deseas mantener. Su renovación se retirará de la propuesta.', 'remodelacion-nota'));
        const conservables = nodo('div', '', 'remodelacion-conservables');
        for (const item of elementosConservables) {
            const campo = nodo('label');
            const entrada = nodo('input');
            entrada.type = 'checkbox';
            entrada.checked = estado.conservados.includes(item);
            entrada.value = item;
            entrada.dataset.remCampo = 'conservados';
            campo.append(entrada, nodo('span', item));
            conservables.append(campo);
        }
        conservar.append(conservables);
        contenido.append(conservar);
    }

    function subtotal(resultado) {
        if (!resultado.partidas.length) return 'Por calcular';
        if (resultado.pendientes.length && !resultado.total) return 'Por calcular';
        return dinero(resultado.total);
    }

    function totales(resultado) {
        const datos = [[resultado.pendientes.length ? 'Subtotal calculado' : 'Costo referencial', subtotal(resultado)]];
        const disponibles = resultado.estado.presupuesto;
        if (disponibles) {
            datos.push(['Presupuesto disponible', dinero(disponibles)]);
            if (resultado.partidas.length && !resultado.pendientes.length) {
                const diferencia = disponibles - resultado.total;
                datos.push([diferencia >= 0 ? 'Saldo aproximado' : 'Monto faltante', dinero(Math.abs(diferencia))]);
            }
        }
        if (resultado.diasTotales && !resultado.pendientes.length) {
            datos.push(['Plazo referencial', `${resultado.diasTotales} día${resultado.diasTotales === 1 ? '' : 's'}`]);
        }
        const lista = nodo('dl', '', 'remodelacion-totales');
        for (const [etiqueta, valor] of datos) {
            const fila = nodo('div');
            fila.append(nodo('dt', etiqueta), nodo('dd', valor));
            lista.append(fila);
        }
        return lista;
    }

    function detallePartidas(resultado) {
        const detalle = nodo('details');
        detalle.append(nodo('summary', 'Ver cantidades y materiales'));
        for (const partida of resultado.partidas) {
            const linea = nodo('div', '', 'remodelacion-linea');
            const nombreTrabajo = typeof partida.trabajo === 'string' ? partida.trabajo : partida.nombre;
            linea.append(nodo('strong', [...new Set([nombreTrabajo, partida.etiqueta].filter(Boolean))].join(' · ')));
            const importe = Number.isFinite(partida.total) && (!partida.pendiente || partida.total > 0) ? dinero(partida.total) : '';
            const cantidad = Number.isFinite(partida.cantidad) && partida.cantidad > 0 ? `${numero.format(partida.cantidad)} ${partida.unidad || ''}` : '';
            const descripcion = [cantidad, partida.acabado, importe].filter(Boolean).join(' · ');
            if (descripcion) linea.append(nodo('p', descripcion, 'remodelacion-nota'));
            if (partida.pendiente) linea.append(nodo('p', partida.pendiente, 'remodelacion-nota'));
            if (partida.materiales?.length) {
                const lista = nodo('ul', '', 'remodelacion-lista');
                partida.materiales.forEach(material => {
                    const cantidadCompra = material.cantidad ?? material.compra;
                    lista.append(nodo('li', [material.nombre, Number.isFinite(cantidadCompra) ? `${numero.format(cantidadCompra)} ${material.unidad || ''}` : ''].filter(Boolean).join(' · ')));
                });
                linea.append(lista);
            }
            detalle.append(linea);
        }
        return detalle;
    }

    function propuesta(resultado) {
        const { estado, estilo, ambiente, alcance, pendientes } = resultado;
        encabezado('Tu propuesta de remodelación', [nombre(ambiente, 'Tu ambiente'), nombre(estilo, 'Sin estilo definido'), nombre(alcance, 'Alcance personalizado'),
            resultado.area ? `${numero.format(resultado.area)} m²` : 'Medidas por completar'].join(' · '));
        const resumen = nodo('div', '', 'remodelacion-resultado');
        const visual = nodo('section');
        const colores = estado.color ? [estado.color, ...paleta(estilo).slice(1)] : paleta(estilo);
        visual.setAttribute('aria-label', 'Combinación visual referencial');
        const muestraResultado = muestra(colores, 'remodelacion-muestra-perfil');
        muestraResultado.dataset.remAcabado = estado.trabajos.piso?.variante || 'visual';
        visual.append(muestraResultado);
        const listaColor = nodo('ul', '', 'remodelacion-paleta');
        colores.forEach(color => {
            if (!/^#[0-9a-f]{6}$/i.test(color)) return;
            const item = nodo('li');
            item.style.setProperty('--rem-color-1', color);
            item.title = color;
            item.setAttribute('aria-label', `Color ${color}`);
            listaColor.append(item);
        });
        visual.append(listaColor);
        if (estado.conservados.length) visual.append(nodo('p', `Conservar: ${estado.conservados.join(', ')}.`, 'remodelacion-nota remodelacion-intro'));
        const economico = nodo('section');
        economico.append(nodo('h4', 'Trabajos y presupuesto'));
        const lista = nodo('ul');
        for (const trabajo of proyecto.catalogo(estado)) {
            const ajuste = estado.trabajos[trabajo.id];
            if (!ajuste) continue;
            const variante = trabajo.variantes?.find(opcion => opcion.id === ajuste.variante)?.nombre;
            const nombreTrabajo = trabajo.modos?.find(opcion => opcion.id === ajuste.modo)?.nombre || trabajo.nombre;
            lista.append(nodo('li', variante && ajuste.modo !== 'instalacion' ? `${nombreTrabajo} · ${variante}` : nombreTrabajo));
        }
        if (lista.childElementCount) economico.append(lista);
        else economico.append(nodo('p', 'Selecciona al menos un trabajo para calcular su costo.', 'remodelacion-nota'));
        economico.append(totales(resultado));
        if (pendientes.length) economico.append(nodo('p', `Hay ${pendientes.length} partida${pendientes.length === 1 ? '' : 's'} por completar.`, 'remodelacion-nota remodelacion-intro'));
        resumen.append(visual, economico);
        contenido.append(resumen);
        if (resultado.partidas.length) contenido.append(detallePartidas(resultado));
        if (resultado.alternativas?.length) {
            const detalle = nodo('details');
            detalle.open = true;
            detalle.append(nodo('summary', 'Alternativas para ajustar el presupuesto'));
            const listaAlternativas = nodo('ul', '', 'remodelacion-lista');
            resultado.alternativas.forEach((alternativa, i) => {
                const item = nodo('li', alternativa.texto);
                if (alternativa.cambios) {
                    const accion = boton('Aplicar alternativa', 'alternativa');
                    accion.dataset.remOpcion = i;
                    item.append(' ', accion);
                }
                listaAlternativas.append(item);
            });
            detalle.append(listaAlternativas);
            contenido.append(detalle);
        }
        const acciones = nodo('div', '', 'remodelacion-acciones');
        acciones.append(boton('Ajustar presupuesto', 'presupuesto'), boton('Consultar con MAVI', 'mavi'));
        if (estado.presupuesto && resultado.partidas.length && resultado.total > estado.presupuesto) acciones.append(boton('Organizar en etapas', 'etapas'));
        acciones.append(boton('Nueva propuesta', 'nueva'));
        contenido.append(acciones);
    }

    function configurarAlternativa(estado, resultado) {
        if (vista === 'nuevo') {
            encabezado('¿Empezar una propuesta nueva?', 'Esto crea una propuesta aparte y reinicia las elecciones del asistente.');
            const acciones = nodo('div', '', 'remodelacion-acciones');
            acciones.append(boton('Empezar propuesta', 'confirmar-nueva', true), boton('Cancelar', 'cancelar-vista'));
            contenido.append(acciones);
        } else if (vista === 'plano') {
            encabezado('¿Dónde quieres ver tu propuesta en 3D?', 'Elige qué hacer con el ambiente del planificador. Puedes deshacer el cambio desde allí.');
            if (!Object.keys(limitesAmbiente).every(clave => Number.isFinite(estado.medidas[clave]))) {
                contenido.append(nodo('p', 'La vista utilizará medidas de ejemplo donde falten valores. Indica las medidas reales para calcular los trabajos.', 'remodelacion-nota remodelacion-intro'));
            }
            const acciones = nodo('div', '', 'remodelacion-acciones');
            const vinculada = estado.habitacionId && window.MVPlano3D?.estado()?.habitaciones.some(ambiente => ambiente.id === estado.habitacionId);
            if (vinculada) acciones.append(boton('Ver el ambiente vinculado', 'plano-vinculado', true));
            else acciones.append(boton('Crear un nuevo ambiente', 'plano-nuevo', true), boton('Actualizar el ambiente seleccionado', 'plano-actual'));
            acciones.append(boton('Conservar el diseño actual', 'plano-conservar'), boton('Cancelar', 'cancelar-vista'));
            contenido.append(acciones);
        } else {
            encabezado('Revisa antes de pasar a Cotización', 'Puedes revisar los trabajos de la propuesta antes de incorporarlos. Si hay una coincidencia, Cotización te pedirá decidir.');
            contenido.append(totales(resultado));
            const acciones = nodo('div', '', 'remodelacion-acciones');
            acciones.append(boton('Incorporar la propuesta', vista === 'etapas' ? 'etapas' : 'cotizar', true), boton('Volver a la propuesta', 'cancelar-vista'));
            contenido.append(acciones);
        }
    }

    function actualizarImporte(resultado = proyecto.calcular()) {
        totalPie.hidden = !resultado.partidas.length || resultado.estado.paso !== 4 || !resultado.total;
        if (!totalPie.hidden) totalPie.textContent = `${resultado.pendientes.length ? 'Subtotal calculado' : 'Estimado'} · ${dinero(resultado.total)}`;
    }

    function presentar(enfocar = true, conservar = false) {
        const activo = document.activeElement;
        const anterior = conservar ? { campo: activo?.dataset.remCampo, trabajo: activo?.dataset.remTrabajo,
            valor: (activo?.type === 'radio' || activo?.dataset.remCampo === 'conservados') && activo.value } : null;
        const detalles = conservar ? [...contenido.querySelectorAll('details[open][data-rem-detalle]')].map(detalle => detalle.dataset.remDetalle) : [];
        const desplazamiento = conservar ? contenido.scrollTop : 0;
        const estado = proyecto.estado();
        const paso = Math.max(1, Math.min(titulos.length, estado.paso));
        const resultado = proyecto.calcular(estado);
        contenido.dataset.remPaso = paso;
        estadoProgreso.textContent = `Paso ${paso} de ${titulos.length} · ${titulos[paso - 1]}`;
        barra.value = paso;
        contenido.replaceChildren();
        pie.replaceChildren();
        mensaje.textContent = '';
        if (vista) configurarAlternativa(estado, resultado);
        else if (paso === 1) {
            encabezado('¿Qué ambiente quieres renovar?', 'Podrás ingresar las medidas más adelante.');
            renderOpciones({ estado, campo: 'ambiente', opciones: proyecto.ambientes, mostrar: opcion => {
                const icono = nodo('span', opcion.icono || '□', 'remodelacion-icono');
                icono.setAttribute('aria-hidden', 'true');
                return icono;
            } });
        } else if (paso === 2) {
            encabezado('¿Qué estilo va contigo?', 'Elige una combinación de referencia o sigue explorando sin elegir estilo.');
            renderOpciones({ estado, campo: 'estilo', opciones: proyecto.estilos, clase: 'remodelacion-estilos', mostrar: opcion => {
                const referencia = muestra(paleta(opcion), 'remodelacion-muestra-perfil remodelacion-muestra-tarjeta');
                const pisos = proyecto.catalogo(estado).find(trabajo => trabajo.id === 'piso')?.variantes || [];
                referencia.dataset.remAcabado = pisos.some(variacion => variacion.id === opcion.piso) ? opcion.piso : 'ceramico';
                return referencia;
            } });
        } else if (paso === 3) {
            encabezado('¿Hasta dónde quieres renovar?', 'Son puntos de partida. Podrás añadir y quitar trabajos.');
            renderOpciones({ estado, campo: 'alcance', opciones: proyecto.alcances, clase: 'remodelacion-alcances' });
        } else if (paso === 4) personalizar(estado);
        else propuesta(resultado);

        if (estado.persistente === false) contenido.append(nodo('p', 'Puedes seguir en esta página. El navegador no pudo guardar tu progreso.', 'remodelacion-nota remodelacion-intro'));
        contenido.append(mensaje);
        if (!vista) {
            if (estado.ambiente && paso !== 5) pie.append(boton('Nueva propuesta', 'nueva'));
            pie.append(totalPie);
            if (paso > 1) pie.append(boton(paso === 5 ? 'Personalizar' : 'Atrás', 'anterior'));
            if (paso < titulos.length) {
                const avanzar = boton(paso === 4 ? 'Ver propuesta' : 'Continuar', 'siguiente', true);
                avanzar.disabled = (paso === 1 && !estado.ambiente) || (paso === 3 && !estado.alcance);
                pie.append(avanzar);
            } else {
                const cotizar = boton('Pasar a Cotización', 'cotizar', true);
                cotizar.disabled = !Object.keys(estado.trabajos).length;
                pie.append(boton('Ver en 3D', 'plano'), cotizar);
            }
            actualizarImporte(resultado);
        }
        detalles.forEach(id => { const detalle = contenido.querySelector(`[data-rem-detalle="${id}"]`); if (detalle) detalle.open = true; });
        contenido.scrollTop = desplazamiento;
        const nodoAnterior = anterior?.campo && [...contenido.querySelectorAll('[data-rem-campo]')].find(candidato =>
            candidato.dataset.remCampo === anterior.campo && candidato.dataset.remTrabajo === anterior.trabajo && (!anterior.valor || candidato.value === anterior.valor));
        if (nodoAnterior) nodoAnterior.focus({ preventScroll: true });
        else if (enfocar) enfoque?.focus({ preventScroll: true });
    }

    function abrir(opciones = {}, origen = document.activeElement) {
        if (opciones instanceof HTMLElement) return abrir({}, opciones);
        if ([...document.querySelectorAll('dialog[open]')].some(item => item !== modal)) return false;
        if (!modal.open) disparador = origen;
        if (opciones.paso) actualizar({ paso: opciones.paso });
        vista = opciones.vista || '';
        if (!modal.open) modal.showModal();
        presentar();
        if (opciones.mensaje) avisar(opciones.mensaje, opciones.alerta);
        return true;
    }

    function cerrar(devolverFoco = true) {
        if (!modal.open) return;
        modal.close();
        if (devolverFoco && disparador?.isConnected) disparador.focus({ preventScroll: true });
    }

    function cambiarPaso(nuevo, abrirCampo = '') {
        vista = '';
        actualizar({ paso: nuevo });
        presentar();
        if (abrirCampo) {
            const control = contenido.querySelector(`[data-rem-campo="${abrirCampo}"]`);
            control.closest('details').open = true;
            control.focus();
        }
    }

    function cambiarTrabajo(trabajo, id, cambios) {
        const trabajos = { ...trabajo };
        if (cambios === null) delete trabajos[id];
        else trabajos[id] = { ...trabajos[id], ...cambios };
        return actualizar({ trabajos });
    }

    function editarCampo(campo) {
        const clave = campo.dataset.remCampo;
        const id = campo.dataset.remTrabajo;
        const estado = proyecto.estado();
        if (campo.type === 'radio') {
            const actualizado = actualizar({ [clave]: campo.value });
            presentar(false, true);
            if (actualizado.aviso) avisar(actualizado.aviso, true);
            return;
        }
        if (clave === 'seleccionar') {
            const inicial = proyecto.predeterminado?.(id, estado) || {};
            const actualizado = cambiarTrabajo(estado.trabajos, id, campo.checked ? inicial : null);
            presentar(false, true);
            if (actualizado.aviso) avisar(actualizado.aviso, true);
            return;
        }
        let valor = campo.value;
        let avisoCampo;
        if (campo.type === 'number') {
            const valido = campo.validity.valid && Number.isFinite(campo.valueAsNumber);
            const invalido = campo.validity.badInput || (campo.value !== '' && !valido);
            avisoCampo = document.getElementById(campo.getAttribute('aria-describedby'));
            campo.setAttribute('aria-invalid', String(invalido));
            valor = valido ? campo.valueAsNumber : null;
            avisoCampo.textContent = invalido ? `Usa un valor entre ${numero.format(Number(campo.min))} y ${numero.format(Number(campo.max))}.` : '';
        }
        let actualizado;
        if (id) {
            const cambiaMueble = id === 'mueble' && (clave === 'modo' || clave === 'variante');
            const cambios = cambiaMueble ? { [clave]: valor, tarifaLabor: null, precios: {} } : { [clave]: valor };
            actualizado = cambiarTrabajo(estado.trabajos, id, cambios);
            if (cambiaMueble) presentar(false, true);
        }
        else if (clave === 'conservados') {
            const conservados = campo.checked ? [...estado.conservados, valor] : estado.conservados.filter(item => item !== valor);
            actualizado = actualizar({ conservados });
            presentar(false, true);
        } else if (Object.hasOwn(limitesAmbiente, clave)) actualizado = actualizar({ medidas: { ...estado.medidas, [clave]: valor } });
        else actualizado = actualizar({ [clave]: valor });
        if (actualizado.aviso) {
            if (avisoCampo) {
                avisoCampo.textContent = actualizado.aviso;
                campo.setAttribute('aria-invalid', 'true');
            } else avisar(actualizado.aviso, true);
        }
        actualizarImporte();
    }

    function abrirDetalle(id) {
        const estado = proyecto.estado();
        const trabajo = proyecto.catalogo(estado).find(item => item.id === id);
        if (!trabajo) return;
        if (pagina !== 'servicios.html') {
            proyecto.enviar('detalle', id);
            return;
        }
        const estimador = window.MVEstimarServicios;
        const variante = trabajo.variantes?.find(item => item.id === estado.trabajos[id]?.variante);
        const servicio = variante?.servicio || trabajo.servicio;
        const referencia = variante?.trabajo || trabajo.trabajo || variante?.id;
        const encontrado = referencia && estimador?.buscar(servicio, referencia);
        if (!encontrado) { avisar('El detalle de este trabajo aún no está disponible en el estimador.', true); return; }
        const medidos = proyecto.calcular(estado).partidas.filter(item => item.trabajoClave === `${servicio}/${referencia}` && !item.pendiente);
        const cantidad = medidos.length ? medidos.reduce((suma, item) => suma + item.cantidad, 0) : estado.trabajos[id]?.cantidad;
        const clave = `${servicio}/${referencia}`;
        const superficies = id === 'pintura' ? ['fondo', 'frente', 'lateral', 'derecha'] : id === 'piso' ? ['piso'] : [];
        const tarifa = superficies.length ? superficies.map(superficie => estado.tarifas[superficie]).find(item => item?.clave === clave) : estado.trabajos[id];
        const formatos = id === 'piso' ? window.MVPlanCostos.trabajo(clave)?.formatos || [] : [];
        const areaCaja = guardada => (formatos.find(formato => formato.id === guardada?.formato) || formatos[0])?.areaCaja || 1;
        const preciosPorUnidad = tarifa?.precios && { ...tarifa.precios };
        if (Number.isFinite(preciosPorUnidad?.[0])) preciosPorUnidad[0] = Math.round(preciosPorUnidad[0] / areaCaja(tarifa) * 100) / 100;
        const alAplicar = cambio => {
            if (cambio.servicio !== servicio || cambio.id !== referencia) return false;
            const actual = proyecto.estado();
            if (actual.id !== estado.id || !actual.trabajos[id]) return false;
            if (!superficies.length) return !cambiarTrabajo(actual.trabajos, id, { precios: cambio.precios, tarifaLabor: cambio.tarifaLabor }).aviso;
            const tarifas = { ...actual.tarifas };
            superficies.forEach(superficie => {
                const anterior = tarifas[superficie]?.clave === clave ? tarifas[superficie] : {};
                const precios = { ...cambio.precios };
                if (id === 'piso' && Number.isFinite(precios[0])) precios[0] = precios[0] === preciosPorUnidad?.[0]
                    ? anterior.precios[0] : Math.round(precios[0] * areaCaja(anterior) * 100) / 100;
                tarifas[superficie] = { ...anterior, clave, precios, tarifaLabor: cambio.tarifaLabor };
            });
            return !actualizar({ tarifas }).aviso;
        };
        cerrar(false);
        const resultado = estimador.abrirAsistido({ servicio, id: referencia, cantidad, unidad: encontrado.unidad, precios: preciosPorUnidad,
            tarifaLabor: tarifa?.tarifaLabor, alAplicar }, disparador);
        if (resultado.ok) {
            document.getElementById('estimador-servicio-modal')?.addEventListener('close', () => abrir({}, disparador), { once: true });
        } else abrir({ mensaje: resultado.motivo, alerta: true }, disparador);
    }

    async function cotizar(etapas) {
        if (pagina !== 'cotizacion.html') {
            proyecto.enviar(etapas ? 'etapas' : 'cotizacion');
            return;
        }
        const calculo = proyecto.cotizacion();
        const cotizacion = window.MVCotizacion;
        if (!cotizacion?.aplicarRemodelacion) { avisar('La cotización todavía no está disponible.', true); return; }
        ocupado = true;
        cerrar(false);
        try {
            const aplicado = await cotizacion.aplicarRemodelacion(calculo);
            if (!aplicado) { abrir({ paso: 5, mensaje: 'La propuesta sigue disponible para revisarla y volver a intentarlo.' }, disparador); return; }
            const destino = etapas ? document.getElementById('plan-presupuesto') : document.getElementById('form-cotizacion');
            if (etapas && destino) {
                destino.open = true;
                const detalleEtapas = document.getElementById('presupuesto-etapas');
                if (detalleEtapas) detalleEtapas.open = true;
            }
            (destino || document.querySelector('.formulario-mv'))?.scrollIntoView({ block: 'start' });
            destino?.querySelector(etapas ? 'summary' : 'input, select, textarea')?.focus({ preventScroll: true });
        } finally { ocupado = false; }
    }

    function aplicarPlano(destino) {
        const plano = window.MVPlano3D;
        if (!plano?.prepararRemodelacion) { avisar('El planificador todavía no está disponible.', true); return; }
        const revision = plano.prepararRemodelacion(proyecto.plano(), destino);
        if (!revision.ok) { avisar(revision.mensaje, true); return; }
        const resultado = plano.aplicarPropuesta(revision.token);
        if (!resultado.ok) { avisar(resultado.mensaje, true); return; }
        proyecto.vincular(resultado.habitacion.id);
        cerrar(false);
        plano.abrirRemodelacion(resultado.habitacion.id);
        const omitidos = (revision.omitidos || []).map(item => item?.nombre || item?.tipo || item).filter(item => typeof item === 'string');
        const aviso = document.querySelector('[data-remodelacion-plano-aviso]');
        if (aviso) aviso.textContent = omitidos.length ? `Algunos elementos de referencia no caben con estas medidas: ${omitidos.join(', ')}.` : '';
    }

    const acciones = {
        cerrar: () => cerrar(),
        siguiente: () => cambiarPaso(proyecto.estado().paso + 1),
        anterior: () => cambiarPaso(proyecto.estado().paso - 1),
        presupuesto: () => cambiarPaso(4, 'presupuesto'),
        plano() {
            if (pagina !== 'cotizacion.html') proyecto.enviar('plano');
            else { vista = 'plano'; presentar(); }
        },
        'plano-nuevo': () => aplicarPlano('nuevo'),
        'plano-actual': () => aplicarPlano('actual'),
        'plano-vinculado'() { cerrar(false); window.MVPlano3D.abrirRemodelacion(proyecto.estado().habitacionId); },
        'plano-conservar'() { cerrar(false); window.MVPlano3D?.abrirRemodelacion(); },
        'cancelar-vista'() { vista = ''; presentar(); },
        nueva() { vista = 'nuevo'; presentar(); },
        'confirmar-nueva'() { proyecto.nueva(); vista = ''; presentar(); },
        detalle: accion => abrirDetalle(accion.dataset.remTrabajo),
        cotizar: () => cotizar(false),
        etapas: () => cotizar(true),
        alternativa(accion) {
            const alternativa = proyecto.calcular().alternativas[Number(accion.dataset.remOpcion)];
            if (!alternativa?.cambios) return;
            actualizar(alternativa.cambios);
            presentar();
            avisar('La propuesta se actualizó. Puedes volver a Personalizar para revisar otros acabados.');
        },
        mavi() {
            if (window.MAVIProyecto?.consultar?.()) return;
            cerrar(false);
            document.querySelector('.mavi-lanzador')?.click();
        }
    };

    modal.addEventListener('click', async evento => {
        const accion = evento.target.closest('[data-rem-accion]');
        if (!accion || accion.disabled || ocupado) return;
        try { await acciones[accion.dataset.remAccion]?.(accion); }
        catch {
            if (!modal.open) abrir({}, disparador);
            avisar('No se pudo completar la acción. Tus elecciones siguen disponibles.', true);
        }
    });
    modal.addEventListener('input', evento => {
        const campo = evento.target;
        if (campo.matches('input[data-rem-campo]:not([type="checkbox"]):not([type="radio"])')) editarCampo(campo);
    });
    modal.addEventListener('change', evento => {
        const campo = evento.target;
        if (campo.matches('select[data-rem-campo], input[type="checkbox"][data-rem-campo], input[type="radio"][data-rem-campo]')) editarCampo(campo);
    });
    modal.addEventListener('cancel', evento => { evento.preventDefault(); cerrar(); });
    document.addEventListener('click', evento => {
        const acceso = evento.target.closest('[data-remodelacion-abrir]');
        if (!acceso) return;
        evento.preventDefault();
        abrir({}, acceso);
    });
    window.addEventListener('mv:remodelacion-cambiada', () => {
        if (modal.open && !cambioLocal) presentar(false, true);
    });
    window.addEventListener('mv:moneda-cambiada', () => {
        if (modal.open) presentar(false, true);
    });

    window.MVRemodelacion = { abrir, cerrar, estado: proyecto.estado };
    const llegada = proyecto.leerDestino();
    const avisoTraslado = llegada?.aviso ? { mensaje: llegada.aviso, alerta: true } : {};
    if (llegada?.destino === 'plano') abrir({ paso: 5, vista: 'plano', ...avisoTraslado });
    else if (llegada?.destino === 'cotizacion' || llegada?.destino === 'etapas') abrir({ paso: 5, vista: llegada.destino, ...avisoTraslado });
    else if (llegada?.destino === 'abrir') abrir(avisoTraslado);
    else if (llegada?.destino === 'detalle') {
        abrir({ paso: 4, ...avisoTraslado });
        if (!llegada.aviso) abrirDetalle(llegada.idTrabajo);
    }
})();
