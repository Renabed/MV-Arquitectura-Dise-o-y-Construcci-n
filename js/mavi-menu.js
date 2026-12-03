(() => {
    'use strict';

    const opcion = (label, accion, datos, preguntaIA) => ({ label, accion, ...(datos && { datos }), ...(preguntaIA && { preguntaIA }) });
    const tema = (label, id, datos, preguntaIA) => opcion(label, 'tema', { ...datos, id }, preguntaIA);
    const ir = (label, pagina, ancla) => opcion(label, 'navegar', { pagina, ancla });
    const campo = (label, id) => opcion(label, 'ir-campo', { id });
    const guia = (label, id, datos) => opcion(label, 'guia', { id, ...datos });
    const visor = (label, operacion, datos) => opcion(label, 'visor', { operacion, ...datos });
    const panelPlano = (label, panel) => opcion(label, 'plan-seccion', { panel });
    const proyecto = (label, datos) => opcion(label, 'remodelacion', datos || {});
    const res = (texto, opciones) => ({ texto, opciones: opciones.filter(Boolean) });
    const navegar = tema('¿A dónde quieres ir?', 'navegacion');
    const contactar = tema('Hablar con el equipo', 'contacto');
    const verServicios = ir('Ver el catálogo de servicios', 'servicios', 'servicios');
    const abrirPlano = ir('Abrir el planificador 3D', 'cotizacion', 'planificador-remodelacion');
    const organizar = ir('Abrir el organizador de presupuesto', 'cotizacion', 'plan-presupuesto');
    const abrirCotizacion = ir('Abrir el formulario de Cotización', 'cotizacion', 'formulario-cotizacion');
    const revisarCotizacion = opcion('Revisar mi cotización', 'revisar');
    const guiaPlano = guia('Guía del diseñador 3D', 'plano');
    const formato = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 });
    const numero = valor => formato.format(valor);

    function moneda(valor) {
        if (!Number.isFinite(valor)) return '';
        const tasa = window.MVMoneda?.tasa?.();
        const usd = window.MVMoneda?.get?.() === 'USD' && tasa > 0;
        return new Intl.NumberFormat('es-PE', { style: 'currency', currency: usd ? 'USD' : 'PEN' }).format(usd ? valor / tasa : valor);
    }

    const especialidades = {
        albanileria: { nombre: 'Albañilería y Obra Civil', ancla: 'servicio-albanileria', descripcion: 'Construcción, muros, demoliciones controladas, preparación de superficies y colocación de pisos o revestimientos.', preparar: 'Identifica la superficie que quieres intervenir y qué acabado tiene. Si vas a renovar un piso, revisa si también quieres consultar el retiro del acabado actual o la preparación de la base.' },
        pintura: { nombre: 'Pintura y Acabados', ancla: 'servicio-pintura', descripcion: 'Pintura, empastado, acabados decorativos e impermeabilización.', preparar: 'Mide el ancho y la altura de las paredes e identifica puertas y ventanas. Indica si la superficie tiene humedad o necesita una revisión previa.' },
        carpinteria: { nombre: 'Carpintería', ancla: 'servicio-carpinteria', descripcion: 'Puertas interiores, clósets, muebles de cocina y pisos de madera o laminados.', preparar: 'Para pisos, prepara el área. Para muebles o puertas, anota las medidas del espacio y qué elementos quieres conservar.' },
        electricidad: { nombre: 'Electricidad e Iluminación', ancla: 'servicio-electricidad', descripcion: 'Iluminación, cableado, tableros y sistemas de protección.', preparar: 'Cuenta las luminarias o puntos que quieres revisar. El estado de la instalación y los trabajos necesarios se confirman mediante revisión profesional.' },
        vidrieria: { nombre: 'Vidriería y Ventanería', ancla: 'servicio-vidrieria', descripcion: 'Ventanas de aluminio, mamparas, barandas y otros trabajos de vidrio.', preparar: 'Anota el ancho y la altura del vano y si necesitas un elemento nuevo o revisar uno existente.' },
        interiores: { nombre: 'Diseño de Interiores', ancla: 'servicio-interiores', descripcion: 'Distribución, iluminación, elección de acabados y mobiliario para el espacio.', preparar: 'Piensa cómo usas el ambiente, qué mobiliario debe quedarse y qué te gustaría mejorar antes de elegir acabados.' },
        mobiliario: { nombre: 'Mobiliario personalizado', ancla: 'servicio-mobiliario', descripcion: 'Módulos de almacenaje, clósets y mobiliario de cocina a medida.', preparar: 'Anota el largo, alto y fondo que tienes disponibles y qué necesitas guardar o instalar.' },
        obras: { nombre: 'Obras menores', ancla: 'servicio-obras-menores', descripcion: 'Intervenciones puntuales como resanes, divisiones ligeras y nivelaciones.', preparar: 'Identifica qué zona hay que intervenir y su estado. Si observas daño estructural o humedad que reaparece, consulta al equipo para una evaluación.' },
        mantenimiento: { nombre: 'Mantenimiento', ancla: 'servicio-mantenimiento', descripcion: 'Revisión y atención de techos, juntas, fisuras y retoques.', preparar: 'Identifica dónde aparece el problema y desde cuándo. Si vuelve a aparecer, pide una evaluación de su causa.' }
    };
    const gruposServicios = {
        superficies: ['Acabados y superficies', ['pintura', 'carpinteria', 'vidrieria']],
        ejecucion: ['Obra y mantenimiento', ['albanileria', 'obras', 'mantenimiento']],
        espacio: ['Diseño e instalaciones', ['interiores', 'mobiliario', 'electricidad']]
    };
    const pinturas = [{ servicio: especialidades.pintura.nombre, id: 'latex' }, { servicio: especialidades.pintura.nombre, id: 'premium' }];
    const pisos = [{ servicio: especialidades.albanileria.nombre, id: 'ceramico' }, { servicio: especialidades.carpinteria.nombre, id: 'laminado' }];

    function alternativasEstimador(est) {
        return [pinturas, pisos].find(lista => lista.some(item => item.servicio === est.servicio && item.id === est.id));
    }

    function servicioActivo(contexto, id) {
        if (Object.hasOwn(especialidades, id)) return especialidades[id];
        const nombre = contexto.servicio?.nombre || contexto.servicio;
        return Object.values(especialidades).find(item => item.nombre === nombre || item.ancla === contexto.seccion);
    }

    function menuServicio(servicio) {
        const datos = { servicio: servicio.nombre };
        const clave = Object.keys(especialidades).find(id => especialidades[id] === servicio);
        const preguntas = [tema('¿Qué incluye este servicio?', 'servicio-incluye', { servicio: clave }),
            tema('¿Qué conviene preparar?', 'servicio-preparar', { servicio: clave }),
            tema('Elegir un trabajo para calcular', 'servicio-estimaciones', { servicio: clave }),
            opcion('Ver sus fotos y detalles', 'detalle-servicio', datos)];
        return res(`¿Qué quieres consultar sobre ${servicio.nombre}?`, preguntas);
    }

    function estimarServicio(servicio, id) {
        return opcion('Abrir el estimador de este servicio', 'estimar', { servicio: servicio.nombre, id });
    }

    function leerEstimador(contexto) {
        return contexto.estimador || window.MVEstimarServicios?.estadoAsistido?.() || null;
    }

    function menuEstimador(contexto) {
        const actual = leerEstimador(contexto);
        return res(actual?.trabajo ? `Estás estimando ${actual.trabajo.toLowerCase()}. ¿Qué necesitas revisar?` : '¿Qué quieres hacer en el estimador?', [
            tema('¿Qué datos necesita el cálculo?', 'estimador-medidas'),
            tema('Ver el cálculo actual', 'estimador-importe'),
            tema('Materiales y mano de obra', 'estimador-materiales'),
            tema('Ver el plazo estimado', 'estimador-plazo'),
            tema('Ajustar precios o pasar el cálculo a Cotización', 'estimador-gestionar')
        ]);
    }

    function menuPlano(contexto) {
        const plano = contexto.plano;
        if (!plano) return res('Abre el planificador para trabajar con un ambiente.', [abrirPlano]);
        return res(`¿Qué quieres revisar en ${plano.habitacion?.nombre || 'tu diseño'}?`, [
            tema('Medidas del ambiente', 'plano-medidas'), tema('Mover, girar o añadir elementos', 'plano-objetos'),
            tema('Vistas del diseño', 'plano-vistas'), tema('Acabados y trabajos', 'plano-acabados'),
            tema('Presupuesto del diseño', 'plano-costos'), tema('Resolver un bloqueo', 'plano-bloqueo')
        ]);
    }

    function menuEtapas() {
        return res('Organiza los trabajos de tu cotización según lo que necesitas resolver primero y el monto disponible.', [
            tema('¿Cómo ajusto el monto y las prioridades?', 'etapas-prioridades'),
            tema('Ver qué trabajos caben', 'etapas-resultado'),
            tema('¿Cómo reviso las etapas en mi solicitud?', 'etapas-solicitud'), guia('Guía del organizador', 'presupuesto')
        ]);
    }

    function menuPropuesta() {
        return res('Te ayudo a pasar de una idea inicial a una propuesta que puedas revisar.', [
            tema('Elegir ambiente, estilo y trabajos', 'propuesta-elegir', undefined, '¿Qué criterios sirven para elegir un estilo de remodelación para un ambiente?'),
            tema('Ver mi propuesta actual', 'propuesta-actual'),
            tema('¿Cómo ajusto el alcance al presupuesto?', 'propuesta-ajustar'), tema('Llevar la propuesta a 3D o Cotización', 'propuesta-usar')
        ]);
    }

    function menuCotizacion() {
        return res('Elige si quieres completar tu solicitud o revisar el costo antes de enviarla.', [
            tema('¿Qué necesito para cotizar?', 'cotizacion-datos'), revisarCotizacion,
            tema('¿Cómo se reúnen mis presupuestos?', 'cotizacion-partidas'),
            tema('Diseñar y calcular en 3D', 'entrada-plano'), tema('Organizar mi presupuesto por etapas', 'entrada-etapas'), navegar
        ]);
    }

    function menuContacto() {
        return res('Elige cómo quieres conversar con MV Arquitectura.', [
            ir('Ver horario, ubicación y canales', 'contacto', 'contacto'),
            ir('Abrir el formulario de contacto', 'contacto', 'formulario-contacto'),
            opcion('Preparar una consulta por WhatsApp', 'contactar', { canal: 'whatsapp' }),
            tema('¿Qué datos ayudan a orientar mi consulta?', 'contacto-preparar')
        ]);
    }

    function menuLibro() {
        return res('Te ayudo a preparar tu hoja en el Libro de Reclamaciones.', [
            tema('¿Es un reclamo o una queja?', 'libro-tipos'), tema('¿Qué datos debo completar?', 'libro-datos'),
            tema('¿Cómo reviso y envío mi hoja?', 'libro-envio'),
            ir('Abrir la hoja de reclamación', 'reclamaciones', 'hoja-reclamacion'), navegar
        ]);
    }

    function inicio(contexto = {}) {
        const zona = contexto.zona || (contexto.estimador ? 'estimador' : contexto.enPlano ? 'plano' : 'pagina');
        if (zona === 'plano') return menuPlano(contexto);
        if (zona === 'estimador') return menuEstimador(contexto);
        if (zona === 'etapas') return menuEtapas();
        if (zona === 'propuesta') return menuPropuesta();
        if (zona === 'servicio') {
            const servicio = servicioActivo(contexto);
            if (servicio) return menuServicio(servicio);
        }
        const seccion = contexto.seccion;
        if (contexto.pagina === 'cotizacion' || (contexto.pagina === 'index' && seccion === 'cotizacion')) return menuCotizacion();
        if (contexto.pagina === 'reclamaciones') return menuLibro();
        if (contexto.pagina === 'contacto' || (contexto.pagina === 'index' && seccion === 'contacto')) {
            const contacto = menuContacto();
            return res(contacto.texto, [...contacto.opciones, navegar]);
        }
        if (contexto.pagina === 'servicios' || (contexto.pagina === 'index' && seccion === 'servicios')) {
            return res('¿Quieres encontrar una especialidad, estimar un trabajo o preparar una remodelación?', [
                tema('Buscar un servicio', 'especialidades'), tema('¿Cómo calculo un trabajo?', 'entrada-estimador'),
                tema('Encontrar mi remodelación ideal', 'propuesta'), tema('Preparar una cotización', 'cotizacion'), navegar
            ]);
        }
        if (contexto.pagina === 'proceso' || (contexto.pagina === 'index' && seccion === 'proceso')) {
            return res('¿En qué etapa de tu proyecto estás?', [tema('Ver las etapas de un proyecto', 'proceso'),
                tema('¿Qué preparo antes de empezar?', 'proceso-preparar', undefined, '¿Qué conviene preparar antes de remodelar un ambiente?'),
                tema('Planear el costo y las prioridades', 'entrada-etapas'), abrirCotizacion, contactar, navegar]);
        }
        if (contexto.pagina === 'nosotros') {
            return res('Conoce a MV Arquitectura o da el primer paso para preparar tu proyecto.', [
                ir('Conocer a MV Arquitectura', 'nosotros', 'inicio'), tema('Ver ejemplos de trabajos', 'portafolio'),
                tema('Ver cómo se desarrolla un proyecto', 'proceso'), tema('Buscar un servicio', 'especialidades'), contactar, navegar
            ]);
        }
        if (contexto.pagina === 'index' && seccion === 'proyectos') {
            return res('Explora los trabajos del portafolio y encuentra ayuda para un proyecto parecido.', [
                tema('Ver ejemplos de trabajos', 'portafolio'), tema('Encontrar un estilo para mi espacio', 'propuesta'),
                tema('Encontrar el servicio adecuado', 'especialidades'), contactar, navegar
            ]);
        }
        return res('Hola, soy MAVI. ¿Qué te gustaría hacer con tu proyecto?', [
            tema('Buscar un servicio', 'especialidades'), tema('Encontrar mi remodelación ideal', 'propuesta'),
            tema('Diseñar y calcular en 3D', 'entrada-plano'), tema('Preparar una cotización', 'cotizacion'), contactar, navegar
        ]);
    }

    function menuNavegacion() {
        return res('¿A qué sección quieres ir?', [ir('Inicio', 'index', 'inicio'), ir('Servicios', 'servicios', 'servicios'),
            ir('Cotización', 'cotizacion', 'formulario-cotizacion'), ir('Contacto', 'contacto', 'contacto'),
            tema('Conocer la empresa y su trabajo', 'navegacion-empresa'), tema('Ayuda y apariencia del sitio', 'navegacion-ayuda')]);
    }

    function detalleEstimador(id, contexto) {
        const est = leerEstimador(contexto);
        const resultado = est?.resultado;
        const instrucciones = guia('Guía del estimador', 'estimador', { servicio: est?.servicio, idTrabajo: est?.id });
        const editar = campo('Ir al trabajo seleccionado', 'est-trabajo');
        const pendientes = (est?.campos || []).filter(item => item.mensaje);
        const aviso = pendientes.map(item => item.mensaje).slice(0, 3).join(' ');
        const revisar = [...new Set(pendientes.map(item => item.id).filter(idCampo => /^est-[a-z0-9-]+$/.test(idCampo)))][0];
        const medir = revisar ? campo('Ir al dato pendiente', revisar) : editar;
        if (!est) return res('Selecciona un trabajo en el estimador para ver su cálculo.', [tema('Buscar un servicio', 'especialidades'), verServicios]);
        if (id === 'estimador-medidas') {
            return res(aviso || `Este trabajo se calcula por ${est.unidad}. Usa los controles del estimador para ingresar la cantidad o calcularla con las medidas cuando estén disponibles.`, [medir, instrucciones]);
        }
        if (id === 'estimador-gestionar') {
            return res('En Usar mis propios precios puedes ajustar las tarifas del cálculo. Luego revisa el resultado y usa el botón del estimador para trasladarlo o aplicarlo a tu propuesta.', [
                campo('Abrir mis precios', 'est-precios'), resultado && campo('Ir al botón para aplicar el cálculo', 'est-enviar'), instrucciones
            ]);
        }
        if (!resultado) return res(aviso || `Completa la cantidad en ${est.unidad} para ver el importe, los materiales y el plazo.`, [medir, instrucciones]);
        if (id === 'estimador-comparar') {
            const opciones = alternativasEstimador(est);
            const comparacion = opciones && window.MVEstimarServicios?.comparar?.({ opciones, cantidad: resultado.cantidad, unidad: est.unidad });
            if (!comparacion?.ok) return res(comparacion?.motivo || 'El catálogo requiere alternativas de la misma superficie y unidad para comparar importes.', [editar, instrucciones]);
            const importes = comparacion.resultados.map(item => `${item.trabajo} · ${moneda(item.total)}${item.parcial ? ' (subtotal)' : ''}`);
            return res([`Para ${numero(resultado.cantidad)} ${est.unidad}, con precios de referencia del catálogo:`, ...importes,
                opciones === pisos && 'Confirma que el acabado sea adecuado para el uso y la humedad del espacio.'].filter(Boolean).join('\n'), [editar, instrucciones]);
        }
        if (id === 'estimador-materiales') {
            const materiales = (resultado.materiales || []).slice(0, 4).map(item => `${item.nombre} · ${numero(item.cantidad)} ${item.unidad}`);
            const cifras = [`Materiales ${moneda(resultado.costoMateriales)}`, `Mano de obra ${moneda(resultado.costoLabor)}`];
            return res([`${cifras.join(' · ')}.`, ...materiales, resultado.parcial && 'El importe es parcial porque hay datos o precios por definir.'].filter(Boolean).join('\n'), [
                campo('Ir al detalle de materiales', 'est-materiales-lista'), instrucciones
            ]);
        }
        if (id === 'estimador-plazo') {
            return res(resultado.diasTotales > 0 ? `${numero(resultado.diasTotales)} días referenciales para ${est.trabajo.toLowerCase()}. El plazo puede ajustarse al revisar las condiciones del trabajo.` : 'El plazo está pendiente de evaluación para este trabajo.', [campo('Ir al plazo del estimador', 'est-duracion'), instrucciones]);
        }
        const importe = est.importe || moneda(resultado.total);
        const cantidad = Number.isFinite(resultado.cantidad) ? ` para ${numero(resultado.cantidad)} ${est.unidad}` : '';
        return res(`${resultado.parcial ? 'Subtotal calculado' : 'Importe referencial'} de ${importe}${cantidad}. ${resultado.parcial ? 'Hay datos o precios por definir.' : 'Puedes revisar el desglose antes de aplicar este cálculo.'}`, [
            tema('Ver materiales y mano de obra', 'estimador-materiales'), campo('Ir al importe del estimador', 'est-total'),
            alternativasEstimador(est) && tema('Comparar acabados a la misma cantidad', 'estimador-comparar'), campo('Ir al botón para aplicar el cálculo', 'est-enviar')
        ]);
    }

    function detallePlano(id, contexto) {
        const plano = contexto.plano;
        if (!plano) return res('Abre el planificador para revisar tu diseño.', [abrirPlano]);
        const { habitacion, medidas, objeto, presupuesto, aviso } = plano;
        if (id === 'plano-medidas') {
            const ejes = [habitacion?.largo, habitacion?.ancho, habitacion?.alto];
            const dimensiones = ejes.every(Number.isFinite) ? `${ejes.map(numero).join(' × ')} m (largo, ancho y altura).` : '';
            const area = Number.isFinite(medidas?.area) && medidas.area > 0 ? `${numero(medidas.area)} m² de piso.` : '';
            const ejemplo = habitacion?.medidasEjemplo?.length ? 'Algunas medidas son de ejemplo. Sustitúyelas por medidas reales antes de cotizar.' : '';
            return res([dimensiones, area, ejemplo, 'Puedes ajustar las medidas con los controles del ambiente. El diseñador te avisa si un elemento impide el cambio.'].filter(Boolean).join(' '), [
                campo(plano.modal ? 'Mostrar las medidas' : 'Ir a editar las medidas', plano.modal ? 'visual3d-modal-cotas' : 'visual3d-largo'), guiaPlano
            ]);
        }
        if (id === 'plano-objetos') {
            return res(`${objeto?.nombre ? `Seleccionaste ${objeto.nombre.toLowerCase()}. ` : ''}Selecciona un objeto para moverlo o girarlo. Una ventana se puede arrastrar hacia otra pared si hay espacio. Usa el catálogo para añadir elementos.`, [
                panelPlano('Abrir el catálogo de elementos', 'elementos'),
                (objeto || aviso?.objetoId) && visor('Buscar otra posición para el elemento', 'buscar-espacio'),
                plano.deshacerDisponible && visor('Deshacer el último cambio del diseño', 'deshacer'),
                tema('Ver el aviso del diseñador', 'plano-bloqueo'), guiaPlano
            ]);
        }
        if (id === 'plano-vistas') {
            return res('Usa la vista en planta para revisar la distribución, la vista girada para inspeccionar otras paredes y Centrar para volver al ambiente.', [
                visor('Ver en planta', 'planta'), visor('Girar la vista', 'girar'), visor('Centrar la vista', 'centrar'),
                !plano.modal && visor('Abrir vista ampliada', 'ampliar')
            ]);
        }
        if (id === 'plano-acabados') {
            return res('Selecciona una pared, el piso o el techo para elegir su acabado. En Trabajos revisas qué intervenciones se calculan. Los elementos de referencia solo representan la distribución.', [
                panelPlano('Abrir acabados', 'acabados'), panelPlano('Abrir trabajos', 'trabajos'), tema('Revisar el presupuesto del diseño', 'plano-costos'), guiaPlano
            ]);
        }
        if (id === 'plano-costos') {
            const partidas = presupuesto?.partidas?.length || 0;
            const importe = presupuesto?.importe || moneda(presupuesto?.total);
            const texto = partidas ? `${presupuesto.parcial ? 'Subtotal calculado' : 'Importe referencial'} del diseño: ${importe}. ${partidas} ${partidas === 1 ? 'partida' : 'partidas'} en el presupuesto. ${presupuesto.parcial ? 'Revisa los trabajos pendientes.' : 'Puedes revisar el detalle por ambiente.'}` : 'Aún no hay trabajos incluidos. Elige los que quieres calcular desde Acabados o Trabajos.';
            return res(texto, [panelPlano('Abrir presupuesto del diseño', 'presupuesto'), panelPlano('Abrir trabajos', 'trabajos'),
                partidas > 0 && visor('Añadir el diseño a Cotización', 'aplicar-cotizacion'), guiaPlano]);
        }
        const mensaje = aviso?.texto || aviso?.mensaje;
        return res(mensaje || 'El diseñador todavía no indica un bloqueo. Si un mueble o una abertura encuentra un límite, vuelve a esta opción para revisar el aviso.', [
            aviso?.bloqueoId && visor('Mostrar el elemento que bloquea', 'mostrar-bloqueo'),
            (objeto || aviso?.objetoId) && visor('Buscar otra posición para el elemento', 'buscar-espacio'),
            plano.deshacerDisponible && visor('Deshacer el último cambio del diseño', 'deshacer'), guiaPlano
        ]);
    }

    function detalleEtapas(id, contexto) {
        const pasos = guia('Guía del organizador', 'presupuesto');
        if (id === 'etapas-prioridades') return res('Ingresa cuánto puedes invertir en soles. Si lo cotizado supera tu monto, el organizador te muestra la diferencia. En Ver etapas y prioridades puedes ordenar los trabajos.', [campo('Ir al presupuesto disponible', 'presupuesto-maximo'), pasos]);
        if (id === 'etapas-solicitud') return res('Revisa qué trabajos caben primero y cuáles quedan para después. La ficha incluye el plan cuando el monto y los trabajos están completos.', [revisarCotizacion, campo('Ir al resultado del plan', 'resultado-presupuesto'), pasos]);
        const plan = contexto.etapas?.plan;
        const resumen = typeof plan === 'string' ? plan : plan?.resumen;
        const comparacion = contexto.etapas?.comparacion?.mensaje;
        return res([comparacion, resumen].filter(Boolean).join('\n') || 'El organizador muestra qué trabajos caben según el monto y las prioridades. Puedes revisar el resultado o sumar las partidas que faltan.', [
            campo('Ir al resultado del plan', 'resultado-presupuesto'), revisarCotizacion, pasos
        ]);
    }

    function detallePropuesta(id, contexto) {
        const actual = contexto.remodelacion;
        const abrir = proyecto(actual ? 'Abrir mi propuesta' : 'Empezar mi propuesta');
        if (id === 'propuesta-actual') {
            const resumen = actual ? [actual.ambiente, actual.estilo, actual.importe && `${actual.parcial ? 'Subtotal calculado' : 'Importe referencial'} ${actual.importe}`].filter(Boolean).join(' · ') : '';
            return res(resumen ? `${resumen}. ${actual.parcial ? 'Hay trabajos con datos o precios pendientes.' : 'Puedes revisar los trabajos y acabados antes de continuar.'}` : 'Elige un ambiente, un estilo y qué quieres renovar. Podrás volver a tu propuesta después.', [abrir]);
        }
        if (id === 'propuesta-ajustar') return res(actual?.alternativa ? `Tu propuesta tiene esta alternativa: ${actual.alternativa}. Revísala antes de aplicar cambios.` : 'Puedes indicar un monto, comparar acabados compatibles o elegir qué conservar. Las partidas pendientes se muestran aparte cuando todavía faltan datos.', [abrir, tema('Organizar los trabajos por etapas', 'entrada-etapas')]);
        if (id === 'propuesta-usar') return res('En la propuesta puedes elegir Ver en 3D para revisar su distribución o Pasar a Cotización para revisar sus partidas antes de incorporarlas.', [proyecto('Revisar mi propuesta en 3D', { vista: 'plano' }), proyecto('Revisar mi propuesta para Cotización', { vista: 'cotizacion' })]);
        return res('Empieza eligiendo el ambiente y el estilo. Después decide qué trabajos necesitas y qué quieres conservar. Puedes agregar las medidas cuando las tengas.', [abrir]);
    }

    const temas = {
        navegacion: menuNavegacion,
        navegar: menuNavegacion,
        'navegacion-empresa': () => res('¿Qué te gustaría conocer de la empresa?', [ir('Nosotros', 'nosotros', 'inicio'),
            ir('Proceso de trabajo', 'proceso', 'servicios'), ir('Portafolio de proyectos', 'index', 'proyectos')]),
        'navegacion-ayuda': () => res('¿Qué necesitas para usar el sitio?', [ir('Libro de Reclamaciones', 'reclamaciones', 'hoja-reclamacion'),
            tema('Cambiar la apariencia', 'apariencia'), contactar]),
        apariencia: () => res('Elige la apariencia que te resulte más cómoda.', [opcion('Modo día', 'tema', { modo: 'dia' }),
            opcion('Modo noche', 'tema', { modo: 'noche' }), opcion('Automático', 'tema', { modo: 'auto' })]),
        contacto: menuContacto,
        'contacto-preparar': () => res('Describe el tipo de espacio, su ubicación y qué necesitas mejorar. Si tienes medidas o una cotización preparada, revísalas antes de compartirlas.', [
            ir('Ir al formulario de contacto', 'contacto', 'formulario-contacto'), opcion('Preparar una consulta por WhatsApp', 'contactar', { canal: 'whatsapp' })]),
        portafolio: () => res('En el portafolio puedes explorar imágenes de trabajos publicados por MV Arquitectura.', [ir('Abrir el portafolio', 'index', 'proyectos'), verServicios]),
        proceso: () => res('Primero se revisan las necesidades, las medidas y el diseño. Después se ejecutan los trabajos y las instalaciones. Los acabados y la entrega cierran el proceso.', [
            ir('Ver las etapas en la página', 'proceso', 'servicios'), tema('¿Qué preparo para empezar?', 'proceso-preparar')]),
        'proceso-preparar': () => res('Identifica el ambiente, los cambios que necesitas y qué quieres conservar. Si tienes medidas y un monto disponible, agrégalos al preparar tu propuesta.', [
            proyecto('Empezar una propuesta de remodelación'), abrirCotizacion]),
        especialidades: () => res('Elige qué quieres renovar o revisar.', [...Object.entries(gruposServicios).map(([id, [nombre]]) => tema(nombre, 'grupo-servicio', { grupo: id })), verServicios]),
        'grupo-servicio': datos => {
            const grupo = Object.hasOwn(gruposServicios, datos.grupo) ? gruposServicios[datos.grupo] : null;
            return grupo ? res(`Especialidades de ${grupo[0].toLowerCase()}.`, grupo[1].map(id => tema(especialidades[id].nombre, 'servicio', { servicio: id }))) : temas.especialidades();
        },
        servicio: (datos, contexto) => {
            const servicio = servicioActivo(contexto, datos.servicio);
            return servicio ? menuServicio(servicio) : temas.especialidades();
        },
        'servicio-incluye': (datos, contexto) => {
            const servicio = servicioActivo(contexto, datos.servicio);
            return servicio ? res(servicio.descripcion, [ir('Ir a esta especialidad', 'servicios', servicio.ancla), estimarServicio(servicio)]) : temas.especialidades();
        },
        'servicio-preparar': (datos, contexto) => {
            const servicio = servicioActivo(contexto, datos.servicio);
            return servicio ? res(servicio.preparar, [estimarServicio(servicio), abrirCotizacion]) : temas.especialidades();
        },
        'servicio-estimaciones': (datos, contexto) => {
            const servicio = servicioActivo(contexto, datos.servicio);
            if (!servicio) return temas.especialidades();
            const trabajos = window.MVEstimarServicios?.listar?.(servicio.nombre) || [];
            const opciones = trabajos.slice(0, 5).map(trabajo => opcion(trabajo.nombre, 'estimar', { servicio: servicio.nombre, id: trabajo.id }));
            return res('Elige un trabajo para abrir su cálculo. En el estimador puedes seleccionar cualquiera de los trabajos de esta especialidad.', [...opciones, estimarServicio(servicio)]);
        },
        'entrada-estimador': () => res('El estimador calcula un trabajo específico a partir de la cantidad o las medidas. Luego puedes revisar materiales, mano de obra y plazo.', [
            tema('Elegir especialidad y trabajo', 'especialidades'), verServicios]),
        'entrada-plano': () => res('El planificador te deja dibujar el ambiente, mover elementos, elegir acabados e incluir trabajos en la cotización.', [abrirPlano, guiaPlano, tema('Quiero partir de una propuesta', 'propuesta')]),
        'entrada-etapas': () => res('El organizador usa el monto que puedes invertir y la prioridad de tus trabajos para ayudarte a planear por etapas.', [organizar, guia('Guía del organizador', 'presupuesto'), revisarCotizacion]),
        propuesta: menuPropuesta,
        cotizacion: menuCotizacion,
        'cotizacion-datos': () => res('Prepara el tipo de espacio, dónde está y qué quieres intervenir. Puedes añadir medidas o cálculos de Servicios y del diseñador. Los datos de contacto se completan solo en el formulario.', [
            abrirCotizacion, guia('Guía de la solicitud', 'cotizacion'), revisarCotizacion]),
        'cotizacion-partidas': () => res('Puedes incorporar cálculos desde Servicios, la propuesta y el planificador. Si hay trabajos coincidentes, el formulario te pide elegir qué conservar. Los importes pendientes se identifican en el presupuesto de la solicitud.', [
            revisarCotizacion, ir('Revisar el presupuesto incorporado', 'cotizacion', 'est-importado'), tema('Organizar los trabajos por etapas', 'entrada-etapas')]),
        'libro-tipos': () => res('Usa Reclamo para un problema con un trabajo o servicio. Usa Queja para una disconformidad con la atención.', [
            ir('Ir a la hoja de reclamación', 'reclamaciones', 'hoja-reclamacion'), tema('Revisar los datos requeridos', 'libro-datos')]),
        'libro-datos': () => res('Completa tus datos directamente en el Libro. Después indica el servicio, qué ocurrió y qué solución solicitas. Los campos con asterisco son obligatorios.', [
            ir('Ir a mis datos en el Libro', 'reclamaciones', 'hoja-reclamacion'), campo('Ir al detalle de lo ocurrido', 'rec-detalle')]),
        'libro-envio': () => res('Genera la hoja en el formulario, revisa la vista previa y guarda una copia si la necesitas. Usa Enviar por correo desde la hoja y confirma el mensaje en tu aplicación de correo.', [
            campo('Ir al botón Generar hoja', 'rec-enviar'), ir('Ver ayuda del Libro', 'reclamaciones', 'libro-privacidad')])
    };

    function seleccionar(id, datos = {}, contexto = {}) {
        if (Object.hasOwn(temas, id)) return temas[id](datos, contexto);
        if (['estimador-medidas', 'estimador-importe', 'estimador-materiales', 'estimador-plazo', 'estimador-gestionar', 'estimador-comparar'].includes(id)) return detalleEstimador(id, contexto);
        if (['plano-medidas', 'plano-objetos', 'plano-vistas', 'plano-acabados', 'plano-costos', 'plano-bloqueo'].includes(id)) return detallePlano(id, contexto);
        if (['etapas-prioridades', 'etapas-resultado', 'etapas-solicitud'].includes(id)) return detalleEtapas(id, contexto);
        if (['propuesta-elegir', 'propuesta-actual', 'propuesta-ajustar', 'propuesta-usar'].includes(id)) return detallePropuesta(id, contexto);
        return inicio(contexto);
    }

    window.MAVIMenu = { inicio, seleccionar };
})();
