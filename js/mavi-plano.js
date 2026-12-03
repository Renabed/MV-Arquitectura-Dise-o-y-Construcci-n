(() => {
    'use strict';

    const plano = window.MVPlano3D;
    const trabajos = window.MVTrabajos3D;
    if (!plano || !trabajos) return;

    const $ = id => document.getElementById(id);
    const error = mensaje => ({ ok: false, mensaje });
    const listo = mensaje => ({ ok: true, mensaje });

    function presupuesto(habitaciones) {
        const resultado = trabajos.presupuesto(habitaciones);
        return { ...resultado, importe: trabajos.formatearImporte(resultado.total) };
    }

    function contexto() {
        const estado = plano.estado();
        const { habitacion, objeto, superficie, resumen, aviso } = estado;
        const ultimaIncidencia = aviso && (!aviso.objetoId || !objeto || aviso.objetoId === objeto.id) ? aviso : null;
        return {
            habitacion, objeto, superficie, resumen,
            medidas: resumen.habitaciones.find(item => item.id === habitacion.id),
            presupuesto: presupuesto(estado.habitaciones), aviso: ultimaIncidencia,
            catalogo: plano.catalogo, modelos: plano.modelos, superficies: plano.superficies,
            deshacerDisponible: estado.deshacerDisponible, rehacerDisponible: estado.rehacerDisponible,
            modal: Boolean($('visual3d-modal')?.open)
        };
    }

    function abrirPlanificador() {
        const opcional = $('cotizacion-opciones');
        const visor = $('visualizador-3d');
        if (opcional) opcional.open = true;
        if (visor) visor.open = true;
    }

    function preparar(datos, destino = 'nuevo') {
        const acabados = {};
        for (const [superficie, acabado] of Object.entries(datos?.acabados || {})) {
            if (acabado && Object.hasOwn(plano.superficies, superficie)) {
                acabados[superficie] = { trabajo: acabado.trabajo, color: acabado.color, incluir: acabado.incluir === true };
            }
        }
        const propuesta = plano.prepararPropuesta({ ...datos, acabados }, destino);
        if (!propuesta.ok) return propuesta;
        return { ...propuesta, presupuesto: presupuesto([propuesta.habitacion]) };
    }

    function aplicar(token) {
        const resultado = plano.aplicarPropuesta(token);
        if (resultado.ok) abrirPlanificador();
        return resultado;
    }

    function mostrarPresupuesto() {
        const ui = $('visual3d-modal')?.open ? 'modal' : 'principal';
        const boton = document.querySelector(`[data-plan-ui="${ui}"] [data-plan-accion="presupuesto"]`);
        if (!boton || boton.hidden) return error('Abre el panel Presupuesto del planificador para ver sus partidas.');
        boton.click();
        const actual = presupuesto();
        return listo(actual.parcial ? `El presupuesto visible es parcial y suma ${actual.importe}. Revisa los trabajos pendientes.`
            : `El presupuesto del planificador suma ${actual.importe}. Puedes ver el detalle por ambiente.`);
    }

    function buscarEspacio(datos = {}) {
        const actual = contexto();
        const id = datos.id || actual.objeto?.id || actual.aviso?.objetoId;
        const giro = actual.aviso?.motivo === 'giro' && id === actual.aviso.objetoId ? actual.aviso.giro : undefined;
        const propuesta = plano.prepararPosicion(id, giro);
        if (!propuesta.ok) return propuesta;
        const nombre = propuesta.habitacion.objetos.find(objeto => objeto.id === id)?.nombre;
        return { ...propuesta, mensaje: `Encontré una ubicación para ${nombre || 'ese elemento'}. Revisa el cambio antes de aplicarlo.` };
    }

    const acciones = {
        planta: () => {
            plano.vista('planta');
            return listo('El ambiente se muestra en planta.');
        },
        girar: () => {
            plano.girarCamara();
            return listo('Giré la vista del ambiente.');
        },
        centrar: () => {
            plano.centrarVista();
            return listo('Centré la vista del ambiente.');
        },
        ampliar: () => {
            if (!$('visual3d-modal') || typeof $('visual3d-modal').showModal !== 'function') return error('La vista ampliada no está disponible en este navegador.');
            plano.abrirAmpliado();
            return listo('La vista ampliada está abierta.');
        },
        presupuesto: mostrarPresupuesto,
        'mostrar-bloqueo': () => {
            const actual = contexto();
            const bloqueo = actual.habitacion.objetos.find(objeto => objeto.id === actual.aviso?.bloqueoId);
            if (!bloqueo) return error('El visor no identifica un elemento que esté bloqueando esa acción.');
            if (bloqueo.muro) plano.seleccionarSuperficie(bloqueo.muro);
            plano.seleccionarObjeto(bloqueo.id);
            return listo(`Seleccioné ${bloqueo.nombre}, el elemento indicado por el último aviso.`);
        },
        'seleccionar-objeto': ({ id, tipo }) => {
            const objetos = plano.estado().habitacion.objetos;
            const elegido = id ? objetos.find(objeto => objeto.id === id) : objetos.find(objeto => objeto.tipo === tipo);
            return elegido && plano.seleccionarObjeto(elegido.id) ? listo(`Seleccioné ${elegido.nombre}.`) : error('Ese elemento no está en el ambiente activo.');
        },
        'seleccionar-pared': ({ id, pared, superficie }) => {
            const destino = id || pared || superficie;
            return plano.seleccionarSuperficie(destino) ? listo(`Está seleccionado ${plano.superficies[destino].toLowerCase()}.`) : error('Elige una superficie disponible.');
        },
        'mover-pared': ({ id, pared }) => plano.cambiarMuroSeleccionado(id || pared)
            ? listo('El elemento quedó en la pared seleccionada.') : error('Elige otra pared que tenga espacio para ese elemento.'),
        'buscar-espacio': buscarEspacio,
        deshacer: () => plano.deshacer() ? listo('Deshice el último cambio del diseño.') : error('El diseño no tiene cambios disponibles para deshacer.'),
        'anadir-objeto': ({ tipo }) => plano.agregarObjeto(tipo) ? listo(`${plano.catalogo[tipo].nombre} quedó en el ambiente.`)
            : error('El elemento no está disponible para ese ambiente o no hay espacio para colocarlo.'),
        'cambiar-medidas': ({ medidas }) => preparar({ medidas }, 'actual'),
        'acabado-visual': ({ superficie, trabajo, color }) => preparar({ acabados: { [superficie]: { trabajo, color, incluir: false } } }, 'actual'),
        'aplicar-cotizacion': async () => await trabajos.aplicar()
            ? listo('El diseño quedó incorporado al presupuesto de la solicitud.') : error('No se incorporaron cambios a la cotización.')
    };

    async function ejecutar(accion, datos = {}) {
        if (!Object.hasOwn(acciones, accion)) return error('Esa herramienta no está disponible en el planificador.');
        abrirPlanificador();
        return await acciones[accion](datos || {});
    }

    window.MAVIPlano = { contexto, preparar, aplicar, cancelar: plano.cancelarPropuesta, ejecutar };
})();
