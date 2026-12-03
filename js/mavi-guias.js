(() => {
    'use strict';

    const zonas = { estimador: 'servicios', plano: 'cotizacion', presupuesto: 'cotizacion', cotizacion: 'cotizacion' };
    const alias = { servicios: 'estimador', servicio: 'estimador', '3d': 'plano', diseno: 'plano', visor: 'plano', organizar: 'presupuesto', formulario: 'cotizacion' };
    const titulos = { estimador: 'Calcular un servicio', plano: 'Diseñar en 3D', presupuesto: 'Organizar por etapas', cotizacion: 'Preparar una cotización' };
    const $ = selector => document.querySelector(selector);
    const paso = (buscar, texto, preparar) => ({ buscar: typeof buscar === 'function' ? buscar : () => $(buscar), texto, preparar });
    const visible = nodo => Boolean(nodo && !nodo.closest('[hidden], dialog:not([open])') && nodo.getClientRects().length);
    const modalPlano = () => $('#visual3d-modal[open]');

    function pasos(tipo, datos, puente) {
        if (tipo === 'estimador') {
            const tarjeta = () => puente.tarjeta(datos.servicio) || $('.servicio-card:not([hidden])');
            const abrir = () => {
                if (!$('#estimador-servicio-modal[open]')) {
                    const seleccion = datos.servicio || tarjeta()?.dataset.servicio;
                    if (seleccion) puente.estimador({ servicio: seleccion, id: datos.idTrabajo });
                }
            };
            return [
                paso(tarjeta, 'Cada especialidad reúne los trabajos que puedes estimar aquí.', () => puente.mostrarServicio(datos.servicio)),
                paso(() => tarjeta()?.querySelector('.estimar-servicio'), 'Este botón abre el estimador de la especialidad elegida.'),
                paso('#est-trabajo', 'Elige el trabajo que quieres cotizar.', abrir),
                paso(() => visible($('#est-cantidad')) ? $('#est-cantidad') : $('#est-medida-uno'), 'Indica la cantidad o elige calcular con las medidas que tengas.'),
                paso('.est-materiales > summary', 'Aquí puedes revisar los materiales y las cantidades estimadas.'),
                paso('#est-total', 'El cálculo separa materiales, mano de obra y plazo orientativo.'),
                paso('#est-enviar', 'Cuando el importe esté listo, decide si quieres trasladarlo a Cotización.')
            ];
        }
        if (tipo === 'plano') {
            const abrir = () => puente.desplegar($('#visualizador-3d'));
            return [
                paso(() => modalPlano() ? $('#visual3d-modal-ambiente') : $('#visual3d-room-list'), 'Comprueba qué ambiente estás editando. Fuera de la vista ampliada puedes añadir otro o elegir un modelo.', abrir),
                paso(() => modalPlano() ? $('#visual3d-modal-cotas') : $('.mv-plan-medidas > summary'), 'Comprueba el largo, ancho y altura. En la vista principal puedes abrir Medidas del ambiente para cambiarlas.'),
                paso(() => modalPlano() ? $('#visual3d-modal-buscar') : $('#visual3d-elemento'), 'Elige un elemento del catálogo y agrégalo al ambiente cuando estés listo.'),
                paso(() => modalPlano() ? $('#visual3d-escena-ampliada') : $('#visual3d-escena'), 'Arrastra un elemento dentro del ambiente. Las ventanas también se pueden arrastrar entre paredes.'),
                paso(() => {
                    const giro = modalPlano() ? $('#visual3d-modal-rotacion') : $('#visual3d-rotacion');
                    return visible(giro) && !giro.disabled ? giro : (modalPlano() ? $('#visual3d-escena-ampliada') : $('#visual3d-escena'));
                }, 'Selecciona un mueble de piso para ajustar su orientación. El giro se detiene si le falta espacio.'),
                paso(() => (modalPlano() || $('#visualizador-3d'))?.querySelector('[data-plan-accion="acabados"]:not([hidden])'), 'En Acabados puedes elegir una superficie y ver cómo cambia su presupuesto.'),
                paso(() => modalPlano() ? $('#visual3d-modal-estimacion-total') : $('#visual3d-estimacion-total'), 'Aquí se actualizan los importes de los trabajos incluidos en el diseño.'),
                paso(() => modalPlano() ? modalPlano().querySelector('[data-plan-aplicar]') : $('#visual3d-aplicar'), 'Cuando decidas añadir el diseño a Cotización, el sitio te avisará si alguna partida coincide con otra ya incorporada.')
            ];
        }
        if (tipo === 'presupuesto') {
            return [
                paso('#presupuesto-maximo', 'Indica cuánto puedes invertir. El aviso compara ese monto con lo cotizado.', () => puente.desplegar($('#plan-presupuesto'))),
                paso(() => $('#prioridades-trabajos select') || $('#presupuesto-etapas summary'), 'En Ver etapas y prioridades, ordena los trabajos según lo que necesitas atender primero.', () => puente.desplegar($('#presupuesto-etapas'))),
                paso('#resultado-presupuesto', 'El organizador muestra qué trabajos caben y cuáles puedes programar después.', () => puente.desplegar($('#presupuesto-etapas'))),
                paso('#btn-copiar-plan:not(:disabled)', 'Revisa el plan por etapas en la ficha de tu cotización.')
            ];
        }
        return [
            paso('#tipo-espacio', 'Elige el tipo de inmueble donde se realizará el proyecto.'),
            paso('#detalle', 'Describe qué quieres intervenir y qué trabajos necesitas.'),
            paso(() => $('#est-importado:not([hidden])'), 'Revisa las partidas que ya incorporaste a esta solicitud.', () => puente.desplegar($('#est-importado:not([hidden])'))),
            paso('#revisar-cotizacion', 'Revisa tu ficha. Cuando esté lista, puedes descargarla y abrir el mensaje de WhatsApp.')
        ];
    }

    function crear(puente, panel) {
        const titulo = panel.querySelector('[data-guia-titulo]');
        const progreso = panel.querySelector('[data-guia-progreso]');
        const texto = panel.querySelector('[data-guia-texto]');
        const anterior = panel.querySelector('[data-guia-atras]');
        const siguiente = panel.querySelector('[data-guia-seguir]');
        const cerrar = panel.querySelector('[data-guia-cerrar]');
        let recorrido = null;
        let destacado = null;

        function quitarDestacado() {
            destacado?.classList.remove('mavi-destacado');
            destacado = null;
        }

        function detener(terminado, avisar = true) {
            if (!recorrido) return;
            quitarDestacado();
            recorrido = null;
            panel.hidden = true;
            puente.cambio(null);
            if (avisar) puente.fin(terminado);
        }

        function mostrar(indice, sentido, enfocar) {
            quitarDestacado();
            if (!recorrido) return;
            const { lista, tipo, datos } = recorrido;
            while (indice >= 0 && indice < lista.length) {
                const etapa = lista[indice];
                etapa.preparar?.();
                puente.acoplar();
                const destino = etapa.buscar();
                const modal = destino?.closest('dialog');
                const activo = puente.modal();
                if (visible(destino) && (!activo || activo === modal)) {
                    recorrido.indice = indice;
                    destacado = destino;
                    destacado.classList.add('mavi-destacado');
                    titulo.textContent = titulos[tipo];
                    progreso.textContent = `${indice + 1} de ${lista.length}`;
                    texto.textContent = etapa.texto;
                    anterior.disabled = indice === 0 || (tipo === 'estimador' && indice === 2 && activo?.id === 'estimador-servicio-modal');
                    siguiente.textContent = indice === lista.length - 1 ? 'Finalizar' : 'Siguiente';
                    panel.hidden = false;
                    destacado.scrollIntoView({ block: 'center', inline: 'nearest' });
                    puente.cambio({ ...datos, id: tipo, indice });
                    if (enfocar) siguiente.focus({ preventScroll: true });
                    return;
                }
                indice += sentido;
            }
            if (sentido < 0 && recorrido.indice >= 0) {
                mostrar(recorrido.indice, 1, enfocar);
                return;
            }
            detener(true);
        }

        anterior.addEventListener('click', () => mostrar((recorrido?.indice ?? 0) - 1, -1, true));
        siguiente.addEventListener('click', () => mostrar((recorrido?.indice ?? -1) + 1, 1, true));
        cerrar.addEventListener('click', () => detener(false));

        return {
            iniciar(datos) {
                const tipo = alias[datos.id] || datos.id;
                if (zonas[tipo] !== puente.pagina) return false;
                recorrido = { tipo, datos, lista: pasos(tipo, datos, puente), indice: -1 };
                const desde = Number.isInteger(datos.indice) ? datos.indice : tipo === 'estimador' && $('#estimador-servicio-modal[open]') ? 2 : 0;
                mostrar(desde, 1, true);
                return true;
            },
            detener,
            activa: () => Boolean(recorrido)
        };
    }

    window.MAVIGuias = { crear, zona: id => zonas[alias[id] || id] };
})();
