(() => {
  'use strict';

  const catalogo = {
    'Albañilería y Obra Civil': [
      { id: 'muro', nombre: 'Levantar muro de ladrillo', unidad: 'm²', superficie: 'muro', tarifa: 82, minimo: 220, rendimiento: 9, espera: 2,
        nota: 'Muro de cerramiento no estructural, ladrillo King Kong a soga. No incluye cimentación, columnas ni cálculo estructural.',
        materiales: [
          ['Ladrillo King Kong (con 5 % de merma)', 'und.', 42, 1.4, 'entero'],
          ['Cemento Portland, bolsa de 42,5 kg', 'bolsa', .20, 32, 'entero'],
          ['Arena gruesa para mortero', 'm³', .035, 83, 'decimal'],
          ['Consumibles de asentado', 'juego', .05, 18, 'entero']
        ] },
      { id: 'tarrajeo', nombre: 'Tarrajeo de paredes', unidad: 'm²', superficie: 'muro', tarifa: 35, minimo: 160, rendimiento: 20, espera: 2,
        nota: 'Espesor referencial de 1,5 cm. Los resanes profundos y reparaciones estructurales requieren evaluación.',
        materiales: [
          ['Cemento Portland, bolsa de 42,5 kg', 'bolsa', .18, 32, 'entero'],
          ['Arena fina', 'm³', .022, 82, 'decimal'],
          ['Reglas, lijas y consumibles', 'juego', .04, 25, 'entero']
        ] },
      { id: 'ceramico', nombre: 'Instalar piso cerámico', unidad: 'm²', superficie: 'piso', tarifa: 58, minimo: 180, rendimiento: 14, espera: 1,
        nota: 'Base existente nivelada y firme. Incluye 10 % de material adicional; no incluye demolición ni nivelación.',
        materiales: [
          ['Cerámico de piso (10 % adicional)', 'm²', 1.10, 53, 'superficie'],
          ['Pegamento cerámico, bolsa 25 kg', 'bolsa', .20, 32, 'entero'],
          ['Fragua para juntas', 'kg', .25, 9, 'decimal'],
          ['Crucetas niveladoras', 'juego', .04, 18, 'entero']
        ] },
      { id: 'retiro', nombre: 'Retirar piso existente', unidad: 'm²', superficie: 'piso', tarifa: 38, minimo: 0, rendimiento: 0, espera: 0,
        nota: 'Tarifa referencial de retiro por superficie. Confirma el alcance y la disposición de residuos en la visita técnica.',
        notaSinMateriales: 'La estimación se calcula por el área de piso que se retirará.', materiales: [] }
    ],
    'Pintura y Acabados': [
      { id: 'latex', nombre: 'Pintura látex interior', unidad: 'm²', superficie: 'muro', tarifa: 18, minimo: 130, rendimiento: 36, espera: 1,
        nota: 'Dos manos sobre superficie preparada. Rendimiento referencial de 25 m² por galón; no incluye resanes profundos.',
        materiales: [
          ['Pintura látex estándar, 2 manos', 'galón', 1/25, 78, 'entero'],
          ['Sellador o imprimante', 'galón', 1/40, 64, 'entero'],
          ['Cinta, plástico y lijas', 'juego', 1/25, 27, 'entero']
        ] },
      { id: 'premium', nombre: 'Pintura lavable premium', unidad: 'm²', superficie: 'muro', tarifa: 23, minimo: 150, rendimiento: 32, espera: 1,
        nota: 'Dos manos con rendimiento estimado de 30 m² por galón. Puede variar según la marca y la absorción.',
        materiales: [
          ['Pintura lavable premium, 2 manos', 'galón', 1/30, 135, 'entero'],
          ['Sellador o imprimante', 'galón', 1/40, 64, 'entero'],
          ['Cinta, plástico y lijas', 'juego', 1/25, 27, 'entero']
        ] },
      { id: 'impermeable', nombre: 'Impermeabilizar superficie', unidad: 'm²', superficie: 'piso', tarifa: 35, minimo: 180, rendimiento: 25, espera: 2,
        nota: 'Dos manos sobre superficie apta; el consumo real depende del sistema y de la ficha técnica.',
        materiales: [
          ['Impermeabilizante, envase 4 galones', 'envase', 1/12, 205, 'entero'],
          ['Imprimante para adherencia', 'galón', 1/35, 65, 'entero'],
          ['Malla de refuerzo para puntos críticos', 'm²', .16, 18, 'superficie']
        ] },
      { id: 'humedad', nombre: 'Tratar humedad en pared', unidad: 'm²', superficie: 'muro', tarifa: 85, minimo: 0, rendimiento: 0, espera: 0,
        nota: 'Tarifa referencial de tratamiento superficial. Confirma la causa y el sistema adecuado en la visita técnica.',
        notaSinMateriales: 'La estimación se calcula por el área de pared afectada.', materiales: [] }
    ],
    'Carpintería': [
      { id: 'laminado', nombre: 'Instalación de piso laminado', unidad: 'm²', superficie: 'piso', tarifa: 32, minimo: 160, rendimiento: 22, espera: 0,
        nota: 'No incluye nivelación ni zócalos; para zócalos se necesita conocer el perímetro.',
        materiales: [
          ['Piso laminado (7 % adicional)', 'm²', 1.07, 72, 'superficie'],
          ['Manta acústica / bajo piso', 'm²', 1.05, 9, 'superficie'],
          ['Accesorios de transición', 'juego', 1/15, 32, 'entero']
        ] },
      { id: 'puertas', nombre: 'Instalar puertas interiores', unidad: 'und.', superficie: 'cantidad', tarifa: 205, minimo: 205, rendimiento: 2, espera: 0,
        nota: 'Puertas estándar; las medidas especiales, acabados premium y modificaciones del vano se cotizan aparte.',
        materiales: [
          ['Hoja de puerta interior', 'und.', 1, 380, 'entero'],
          ['Marco y tapajuntas', 'juego', 1, 150, 'entero'],
          ['Bisagras reforzadas', 'und.', 3, 16, 'entero'],
          ['Cerradura y tornillos', 'juego', 1, 96, 'entero']
        ] },
      { id: 'closet', nombre: 'Clóset empotrado en melamina', unidad: 'm lineal', superficie: 'lineal', tarifa: 360, minimo: 390, rendimiento: 1.6, espera: 1,
        nota: 'Profundidad y altura de módulo estándar. Distribución de cajones y puertas sujeta a medición detallada.',
        materiales: [
          ['Melamina 18 mm (plancha estándar)', 'plancha', 1.55, 188, 'entero'],
          ['Tapacantos', 'm lineal', 9, 3.5, 'decimal'],
          ['Bisagras y correderas', 'juego', 2.5, 42, 'entero'],
          ['Tornillería y accesorios', 'juego', 1, 30, 'entero']
        ] }
    ],
    'Electricidad e Iluminación': [
      { id: 'tomacorrientes', nombre: 'Instalar tomacorrientes', unidad: 'punto', superficie: 'cantidad', tarifa: 135, minimo: 190, rendimiento: 5, espera: 0,
        nota: 'Cableado y tuberías aproximados; no incluye tablero nuevo, rotura extensa de muros ni certificación eléctrica.',
        materiales: [
          ['Cable eléctrico', 'm lineal', 12, 3.1, 'decimal'],
          ['Conduit / tubería PVC', 'm lineal', 5, 3.5, 'decimal'],
          ['Tomacorriente y placa', 'und.', 1, 32, 'entero'],
          ['Caja y accesorios', 'juego', 1, 24, 'entero']
        ] },
      { id: 'led', nombre: 'Instalar luminarias LED', unidad: 'und.', superficie: 'cantidad', tarifa: 70, minimo: 150, rendimiento: 7, espera: 0,
        nota: 'Con punto eléctrico existente y accesible. No incluye circuitos nuevos ni trabajos en altura especial.',
        materiales: [
          ['Luminaria LED estándar', 'und.', 1, 68, 'entero'],
          ['Cable de conexión', 'm lineal', 3, 3.1, 'decimal'],
          ['Conectores y fijaciones', 'juego', 1, 18, 'entero']
        ] },
      { id: 'cableado', nombre: 'Renovar tramo de cableado', unidad: 'm lineal', superficie: 'lineal', tarifa: 21, minimo: 160, rendimiento: 25, espera: 0,
        nota: 'Canalización existente aprovechable. Seguridad y capacidad del circuito deben revisarse en visita técnica.',
        materiales: [
          ['Cable eléctrico', 'm lineal', 2.1, 3.1, 'decimal'],
          ['Canaleta y fijaciones', 'm lineal', 1, 5.8, 'decimal'],
          ['Conectores y terminales', 'juego', 1/12, 22, 'entero']
        ] }
    ],
    'Vidriería y Ventanería': [
      { id: 'ventana', nombre: 'Ventana de aluminio y vidrio', unidad: 'm²', superficie: 'vano', tarifa: 120, minimo: 210, rendimiento: 5, espera: 1,
        nota: 'Material por área de vidrio con perfilería referencial. El tipo de apertura y el espesor se definen en visita.',
        materiales: [
          ['Vidrio para ventana (5 % adicional)', 'm²', 1.05, 135, 'superficie'],
          ['Perfilería de aluminio (kit por m²)', 'juego', 1, 112, 'decimal'],
          ['Sellador y fijaciones', 'juego', 1/4, 45, 'entero']
        ] },
      { id: 'mampara', nombre: 'Mampara de vidrio templado', unidad: 'm²', superficie: 'vano', tarifa: 160, minimo: 290, rendimiento: 4, espera: 2,
        nota: 'Vidrio templado con accesorios estimados. Herrajes y mecanismos especiales no incluidos.',
        materiales: [
          ['Vidrio templado (5 % adicional)', 'm²', 1.05, 245, 'superficie'],
          ['Herrajes y perfiles', 'juego', 1, 155, 'decimal'],
          ['Silicona neutra y fijaciones', 'juego', 1/4, 52, 'entero']
        ] },
      { id: 'espejo', nombre: 'Espejo a medida', unidad: 'm²', superficie: 'vano', tarifa: 85, minimo: 145, rendimiento: 6, espera: 1,
        nota: 'Espejo de 4 mm, instalación convencional. Marcos decorativos se cotizan por separado.',
        materiales: [
          ['Espejo (5 % adicional)', 'm²', 1.05, 120, 'superficie'],
          ['Adhesivo especial y sujetadores', 'juego', 1/3, 52, 'entero']
        ] }
    ],
    'Diseño de Interiores': [
      { id: 'distribucion', nombre: 'Propuesta de distribución interior', unidad: 'm²', superficie: 'piso', tarifa: 45, minimo: 550, rendimiento: 23, espera: 2,
        nota: 'Servicio profesional de diseño, sin compra de materiales de obra. Entregables: propuesta de distribución y paleta de acabados.', materiales: [] },
      { id: 'integral', nombre: 'Diseño interior con propuesta visual', unidad: 'm²', superficie: 'piso', tarifa: 72, minimo: 780, rendimiento: 17, espera: 3,
        nota: 'Incluye distribución, selección conceptual de acabados y vistas de referencia. No incluye ejecución ni mobiliario físico.', materiales: [] }
    ],
    'Mobiliario personalizado': [
      { id: 'bajo', nombre: 'Mueble bajo de cocina', unidad: 'm lineal', superficie: 'lineal', tarifa: 340, minimo: 390, rendimiento: 1.5, espera: 1,
        nota: 'Módulos estándar de 60 cm de profundidad en melamina; no incluye tablero de piedra ni instalaciones sanitarias.',
        materiales: [
          ['Melamina 18 mm (plancha)', 'plancha', 1.25, 188, 'entero'],
          ['Tapacantos', 'm lineal', 8, 3.5, 'decimal'],
          ['Bisagras y correderas', 'juego', 2, 50, 'entero'],
          ['Tornillos, patas y tiradores', 'juego', 1, 58, 'entero']
        ] },
      { id: 'closet', nombre: 'Clóset personalizado', unidad: 'm lineal', superficie: 'lineal', tarifa: 410, minimo: 460, rendimiento: 1.25, espera: 1,
        nota: 'Módulos de melamina de altura estándar; distribución final, cajonería y puertas dependen del diseño.',
        materiales: [
          ['Melamina 18 mm (plancha)', 'plancha', 1.65, 188, 'entero'],
          ['Tapacantos', 'm lineal', 10, 3.5, 'decimal'],
          ['Bisagras y correderas', 'juego', 3, 50, 'entero'],
          ['Tornillería y rieles', 'juego', 1, 72, 'entero']
        ] },
      { id: 'modulo', nombre: 'Módulos de almacenamiento', unidad: 'm lineal', superficie: 'lineal', tarifa: 290, minimo: 330, rendimiento: 2, espera: 1,
        nota: 'Estantería o módulo convencional de melamina. No incluye herrajes o iluminación especial.',
        materiales: [
          ['Melamina 18 mm (plancha)', 'plancha', 1.1, 188, 'entero'],
          ['Tapacantos', 'm lineal', 6, 3.5, 'decimal'],
          ['Soportes y fijaciones', 'juego', 1, 45, 'entero']
        ] }
    ],
    'Obras menores': [
      { id: 'resane', nombre: 'Resane y reparación de paredes', unidad: 'm²', superficie: 'muro', tarifa: 35, minimo: 150, rendimiento: 16, espera: 2,
        nota: 'Resanes superficiales sin daño estructural. Grietas importantes o humedad activa deben evaluarse primero.',
        materiales: [
          ['Mortero de reparación, bolsa 25 kg', 'bolsa', .18, 38, 'entero'],
          ['Masilla de acabado, kg', 'kg', .36, 11, 'decimal'],
          ['Lijas y protección', 'juego', 1/20, 27, 'entero']
        ] },
      { id: 'drywall', nombre: 'División ligera en drywall', unidad: 'm²', superficie: 'muro', tarifa: 69, minimo: 260, rendimiento: 16, espera: 2,
        nota: 'Tabique sencillo, dos caras de placa y estructura ligera. No incluye resistencia al fuego o acústica especial.',
        materiales: [
          ['Placa drywall estándar 1,22 × 2,44 m', 'plancha', (2 * 1.1)/2.9768, 49, 'entero'],
          ['Perfilería galvanizada', 'm lineal', 3.5, 5.5, 'decimal'],
          ['Masilla de juntas, bolsa 20 kg', 'bolsa', .11, 55, 'entero'],
          ['Tornillos y cinta de juntas', 'juego', 1/18, 40, 'entero']
        ] },
      { id: 'nivelacion', nombre: 'Nivelación puntual de piso', unidad: 'm²', superficie: 'piso', tarifa: 36, minimo: 160, rendimiento: 18, espera: 2,
        nota: 'Capa delgada en superficie firme; el espesor real y la capacidad de carga deben revisarse.',
        materiales: [
          ['Cemento, bolsa de 42,5 kg', 'bolsa', .22, 32, 'entero'],
          ['Arena fina', 'm³', .028, 82, 'decimal'],
          ['Aditivo y consumibles', 'juego', 1/15, 35, 'entero']
        ] }
    ],
    'Mantenimiento': [
      { id: 'techo', nombre: 'Impermeabilización de techo', unidad: 'm²', superficie: 'techo', tarifa: 35, minimo: 180, rendimiento: 25, espera: 2,
        nota: 'Incluye dos manos. No incluye reparar filtraciones de tuberías ni reforzar la estructura del techo.',
        materiales: [
          ['Impermeabilizante, envase 4 galones', 'envase', 1/12, 205, 'entero'],
          ['Sellador para grietas localizadas', 'cartucho', 1/20, 32, 'entero'],
          ['Refuerzo localizado con malla', 'm²', .16, 18, 'superficie']
        ] },
      { id: 'grietas', nombre: 'Sellado de juntas y fisuras', unidad: 'm lineal', superficie: 'lineal', tarifa: 19, minimo: 140, rendimiento: 22, espera: 1,
        nota: 'Fisuras superficiales y juntas accesibles. No incluye diagnóstico estructural.',
        materiales: [
          ['Sellador elastomérico', 'cartucho', 1/6, 32, 'entero'],
          ['Imprimante / limpieza', 'juego', 1/20, 30, 'entero']
        ] },
      { id: 'retoque', nombre: 'Retoque de pintura interior', unidad: 'm²', superficie: 'muro', tarifa: 16, minimo: 130, rendimiento: 35, espera: 1,
        nota: 'Trabajo superficial, dos manos. No incluye tratar humedad o fisuras estructurales.',
        materiales: [
          ['Pintura látex interior', 'galón', 1/25, 78, 'entero'],
          ['Sellador para retoques', 'galón', 1/40, 64, 'entero'],
          ['Protección y lijas', 'juego', 1/25, 27, 'entero']
        ] }
    ]
  };

  function buscarTrabajo(servicio, id) {
    return Object.hasOwn(catalogo, servicio) ? catalogo[servicio].find(trabajo => trabajo.id === id) : undefined;
  }

  function unidadesCompra(consumo, modo) {
    const factor = modo === 'entero' ? 1 : modo === 'superficie' ? 10 : 100;
    return Math.ceil(consumo * factor - 1e-9) / factor;
  }

  const esAuxiliar = (nombre, indice) => indice > 0 &&
    /consumibles|crucetas|sellador|cinta|imprimante|fijaciones|fragua|pegamento|manta|silicona|accesorios de transición/i.test(nombre);

  function calcularEstimacion({ servicio, id, cantidad, longitud = null, ancho = null, aberturas = 0,
    precios = {}, tarifaLabor, materiales: insumos, factorMano = 1, factorRendimiento = 1,
    minimoLabor, manoPendiente = false }) {
    const trabajo = buscarTrabajo(servicio, id);
    if (!trabajo || !Number.isFinite(cantidad) || cantidad <= 0) return null;
    const tarifa = manoPendiente ? null : tarifaLabor ?? trabajo.tarifa;
    const precioValido = precio => Number.isFinite(precio) && precio >= 0 && precio <= 100000;
    if ((!manoPendiente && !precioValido(tarifa)) || !Number.isFinite(factorMano) || factorMano <= 0 ||
      !Number.isFinite(factorRendimiento) || factorRendimiento <= 0) return null;
    const materiales = (insumos ?? trabajo.materiales).map((item, i) => {
      const [nombre, unidad, consumo, precioBase, modo, auxiliar = esAuxiliar(nombre, i), indice = i] = item;
      const precio = Object.hasOwn(precios || {}, indice) ? precios[indice] : precioBase;
      const base = cantidad * consumo;
      const unidades = unidadesCompra(base, modo);
      return { indice, nombre, unidad, cantidad: unidades, consumo: base,
        precio: precioValido(precio) ? precio : null,
        importe: precioValido(precio) ? unidades * precio : null, auxiliar, modoCompra: modo };
    });
    const costoMateriales = materiales.reduce((suma, material) => suma + (material.importe ?? 0), 0);
    const costoAuxiliares = materiales.reduce((suma, material) => suma + (material.auxiliar ? material.importe ?? 0 : 0), 0);
    const minimo = minimoLabor ?? trabajo.minimo;
    const manoDelTrabajo = manoPendiente ? 0 : cantidad * tarifa * factorMano;
    const costoLabor = manoPendiente ? 0 : Math.max(minimo, manoDelTrabajo);
    const jornadas = manoPendiente || !trabajo.rendimiento ? 0 : cantidad * factorRendimiento / trabajo.rendimiento;
    const diasTrabajo = Math.ceil(jornadas);
    const espera = manoPendiente ? 0 : trabajo.espera;
    return { v: 1, servicio, trabajo: trabajo.nombre, id, unidad: trabajo.unidad, cantidad, longitud, ancho, aberturas,
      superficie: trabajo.superficie, materiales, costoMateriales, costoAuxiliares, costoLabor, tarifaLabor: tarifa,
      manoDelTrabajo, minimoLabor: minimo, manoPendiente, jornadas,
      diasTrabajo, espera, diasTotales: diasTrabajo + espera,
      total: costoMateriales + costoLabor, nota: trabajo.nota, parcial: manoPendiente || materiales.some(material => material.precio === null) };
  }

  function listar(servicio) {
    const especialidades = servicio === undefined ? Object.keys(catalogo) : [servicio];
    return especialidades.flatMap(nombre => (Object.hasOwn(catalogo, nombre) ? catalogo[nombre] : [])
      .map(({ id, nombre: trabajo, unidad, superficie, nota }) => ({ servicio: nombre, id, nombre: trabajo, unidad, superficie, nota })));
  }

  function cantidadValida(valor, unidad) {
    const { min, max, paso } = limitesCantidad(unidad);
    const pasos = (valor - min) / paso;
    return Number.isFinite(valor) && valor >= min && valor <= max && Math.abs(pasos - Math.round(pasos)) < 1e-7;
  }

  function comparar({ opciones, cantidad, unidad } = {}) {
    if (!Array.isArray(opciones) || opciones.length < 2 || opciones.length > 4 || opciones.some(opcion => !opcion)) {
      return { ok: false, motivo: 'Elige entre dos y cuatro alternativas del catálogo.' };
    }
    const trabajos = opciones.map(({ servicio, id }) => buscarTrabajo(servicio, id));
    if (trabajos.some(trabajo => !trabajo)) return { ok: false, motivo: 'Una de las alternativas no está disponible.' };
    const base = trabajos[0];
    if (trabajos.some(trabajo => trabajo.unidad !== base.unidad || trabajo.superficie !== base.superficie) || (unidad && unidad !== base.unidad)) {
      return { ok: false, motivo: 'Para comparar precios, elige trabajos medidos en la misma unidad y sobre el mismo tipo de superficie.' };
    }
    if (!cantidadValida(cantidad, base.unidad)) {
      const { min, max } = limitesCantidad(base.unidad);
      return { ok: false, motivo: `Indica una cantidad válida entre ${min} y ${max} ${base.unidad} para comparar ambos trabajos.` };
    }
    return { ok: true, resultados: opciones.map(({ servicio, id }) => calcularEstimacion({ servicio, id, cantidad })) };
  }

  window.MVEstimarServicios = { buscar: buscarTrabajo, calcular: calcularEstimacion, unidadesCompra, esAuxiliar, listar, comparar };

  const modal = document.getElementById('estimador-servicio-modal');
  if (!modal) return;
  const $ = id => document.getElementById(id);
  const moneda = n => `S/ ${n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const numero = n => n.toLocaleString('es-PE', { maximumFractionDigits: 2 });
  const tocados = new WeakSet();
  const avisosCampo = new WeakMap();
  let actual = null;
  let servicioActual = '';
  let origen = null;
  let resultado = null;
  let camposPendientes = [];
  let partidaEnEdicion = null;
  let aplicarPreciosAsistidos = null;
  const textoEnvio = Array.from($('est-enviar').childNodes).map(nodo => nodo.cloneNode(true));

  function limitesCantidad(unidad) {
    if (unidad === 'm²') return { min: .01, max: 2000, paso: .01 };
    if (unidad === 'm lineal') return { min: .01, max: 150, paso: .01 };
    return { min: 1, max: 200, paso: 1 };
  }

  function establecerServicio(servicio, trabajoId) {
    servicioActual = servicio;
    const lista = catalogo[servicio];
    if (!lista) return;
    $('est-servicio').textContent = servicio;
    const selector = $('est-trabajo');
    selector.replaceChildren(...lista.map(item => {
      const opcion = document.createElement('option');
      opcion.value = item.id;
      opcion.textContent = item.nombre;
      return opcion;
    }));
    selector.value = lista.find(item => item.id === trabajoId)?.id || lista[0].id;
    seleccionarTrabajo();
  }

  function seleccionarTrabajo() {
    actual = catalogo[servicioActual].find(item => item.id === $('est-trabajo').value);
    if (!actual) return;
    configurarPrecios();
    const porArea = actual.unidad === 'm²';
    $('est-tipo-medida-contenedor').hidden = !porArea;
    $('est-tipo-medida').value = 'directo';
    $('est-medidas').hidden = true;
    $('est-cantidad-contenedor').hidden = false;
    $('est-unidad-cantidad').textContent = actual.unidad;
    $('est-cantidad-label').textContent = actual.unidad === 'und.' ? (actual.id === 'led' ? 'Cantidad de luminarias' : 'Cantidad de puertas') : ({ 'm²': 'Superficie a intervenir', 'm lineal': 'Longitud a intervenir', 'punto': 'Cantidad de tomacorrientes' })[actual.unidad] || 'Cantidad';
    const cantidad = $('est-cantidad');
    const { min, max, paso } = limitesCantidad(actual.unidad);
    cantidad.min = String(min);
    cantidad.max = String(max);
    cantidad.step = String(paso);
    cantidad.value = '';
    cantidad.placeholder = actual.unidad === 'm²' ? 'Ej. 12' : actual.unidad === 'm lineal' ? 'Ej. 3' : 'Ej. 2';
    $('est-medida-uno').value = '';
    $('est-medida-uno').placeholder = 'Ej. 4';
    $('est-medida-dos').value = '';
    $('est-medida-dos').placeholder = 'Ej. 3';
    $('est-aberturas').value = '0';
    const superficie = actual.superficie;
    const medidas = {
      piso: ['Largo del piso (m)', 'Ancho del piso (m)'], techo: ['Largo del techo (m)', 'Ancho del techo (m)'],
      vano: ['Ancho del vano (m)', 'Alto del vano (m)'], muro: ['Largo del muro (m)', 'Altura del muro (m)']
    };
    const [primera, segunda] = medidas[superficie] || ['Largo (m)', 'Ancho (m)'];
    $('est-medida-uno-label').textContent = primera;
    $('est-medida-dos-label').textContent = segunda;
    $('est-aberturas-grupo').hidden = superficie !== 'muro';
    $('est-supuesto').textContent = actual.nota;
    $('est-precios').open = false;
    for (const campo of modal.querySelectorAll('input[type="number"]')) tocados.delete(campo);
    actualizar();
  }

  function configurarPrecios(datos) {
    const mano = $('est-tarifa-mano');
    mano.value = Number.isFinite(datos?.tarifaLabor) ? datos.tarifaLabor : actual.tarifa;
    tocados.delete(mano);
    $('est-precios-lista').replaceChildren(...actual.materiales.map(([nombre, unidad, , precio], indice) => {
      const etiqueta = document.createElement('label');
      etiqueta.className = 'est-precio-fila';
      const texto = document.createElement('span');
      texto.textContent = `${nombre} (S/ por ${unidad})`;
      const input = document.createElement('input');
      input.type = 'number';
      input.id = `est-precio-${indice}`;
      input.dataset.precioEst = String(indice);
      input.min = '0'; input.max = '100000'; input.step = '.01'; input.inputMode = 'decimal';
      const guardado = datos?.precios?.[indice] ?? datos?.materiales?.[indice]?.precio;
      input.value = Number.isFinite(guardado) && guardado >= 0 ? guardado : precio;
      etiqueta.append(texto, input);
      return etiqueta;
    }));
  }

  function mostrarAviso(campo, mensaje) {
    let aviso = avisosCampo.get(campo);
    if (mensaje && !aviso) {
      aviso = document.createElement('small');
      aviso.id = `${campo.id}-mensaje`;
      aviso.className = 'mv-campo-aviso';
      aviso.dataset.estMensaje = '';
      const lugar = campo.closest('.est-input-unidad') || campo;
      lugar.after(aviso);
      const referencias = [campo.getAttribute('aria-describedby'), aviso.id].filter(Boolean);
      campo.setAttribute('aria-describedby', referencias.join(' '));
      avisosCampo.set(campo, aviso);
    }
    if (aviso) {
      aviso.textContent = mensaje;
      aviso.hidden = !mensaje;
    }
    if (mensaje) campo.setAttribute('aria-invalid', 'true');
    else campo.removeAttribute('aria-invalid');
  }

  function validarNumero(campo, falta, opcional = false) {
    if (campo.validity.badInput || /[eE+\-]/.test(campo.value)) return 'Escribe solo números.';
    if (campo.value === '') return opcional ? '' : falta;
    if (campo.validity.rangeUnderflow || campo.validity.rangeOverflow) return `Indica un valor entre ${numero(Number(campo.min))} y ${numero(Number(campo.max))}.`;
    if (campo.validity.stepMismatch) return Number(campo.step) === 1 ? 'Indica una cantidad entera.' : 'Usa hasta dos decimales.';
    return '';
  }

  function actualizar(comprobar = false) {
    if (!actual) return;
    const modo = actual.unidad === 'm²' && $('est-tipo-medida').value === 'dimensiones';
    $('est-medidas').hidden = !modo;
    $('est-cantidad-contenedor').hidden = modo;
    const largo = $('est-medida-uno');
    const ancho = $('est-medida-dos');
    const aberturas = $('est-aberturas');
    const directo = $('est-cantidad');
    const mano = $('est-tarifa-mano');
    const materialesPrecio = Array.from($('est-precios-lista').querySelectorAll('[data-precio-est]'));
    const descontar = modo && actual.superficie === 'muro';
    const descuento = descontar && aberturas.value !== '' ? aberturas.valueAsNumber : 0;
    const bruto = largo.valueAsNumber * ancho.valueAsNumber;
    const cantidad = Math.round((modo ? bruto - descuento : directo.valueAsNumber) * 100) / 100;
    const { min, max } = limitesCantidad(actual.unidad);
    const campos = new Map([
      [directo, !modo ? validarNumero(directo, 'Indica la cantidad o superficie a trabajar.') : ''],
      [largo, modo ? validarNumero(largo, 'Completa esta medida.') : ''],
      [ancho, modo ? validarNumero(ancho, 'Completa esta medida.') : ''],
      [aberturas, descontar ? validarNumero(aberturas, '', true) : ''],
      [mano, validarNumero(mano, 'Indica el precio de la mano de obra.')],
      ...materialesPrecio.map(campo => [campo, validarNumero(campo, 'Indica el precio unitario.')])
    ]);
    if (descontar && !campos.get(aberturas) && Number.isFinite(bruto) && descuento >= bruto) {
      campos.set(aberturas, 'El área descontada debe ser menor que la superficie.');
    }
    if (modo && Number.isFinite(cantidad) && (cantidad < min || cantidad > max) && ![largo, ancho, aberturas].some(campo => campos.get(campo))) {
      campos.set(ancho, `La superficie que se va a trabajar debe estar entre ${numero(min)} y ${numero(max)} m².`);
    }
    camposPendientes = [...campos].flatMap(([campo, mensaje]) => mensaje ? [{ id: campo.id, mensaje }] : []);
    const primerError = [...campos].find(([, mensaje]) => mensaje);
    for (const [campo, mensaje] of campos) mostrarAviso(campo, comprobar || tocados.has(campo) ? mensaje : '');
    const aviso = $('est-aviso');
    const boton = $('est-enviar');
    const costoMano = mano.valueAsNumber;
    resultado = primerError ? null : calcularEstimacion({
      servicio: servicioActual, id: actual.id, cantidad,
      longitud: modo ? largo.valueAsNumber : null, ancho: modo ? ancho.valueAsNumber : null,
      aberturas: descuento,
      precios: Object.fromEntries(materialesPrecio.map(campo => [campo.dataset.precioEst, campo.valueAsNumber])), tarifaLabor: costoMano
    });
    if (!resultado) {
      aviso.textContent = primerError?.[1] || 'Revisa los datos de la estimación.';
      aviso.classList.toggle('est-error', Boolean(comprobar || (primerError && tocados.has(primerError[0]))));
      boton.setAttribute('aria-disabled', 'true');
      $('est-area').textContent = '—';
      $('est-total').textContent = '—';
      $('est-total-pie').textContent = '—';
      $('est-materiales-total').textContent = '—';
      $('est-mano-total').textContent = '—';
      $('est-duracion').textContent = '—';
      $('est-duracion-detalle').textContent = '';
      $('est-pago-minimo').textContent = '';
      $('est-materiales-lista').replaceChildren();
      if (comprobar && primerError) {
        const campo = primerError[0];
        const grupo = campo.closest('details');
        if (grupo) grupo.open = true;
        campo.focus();
      }
      return;
    }
    aviso.classList.remove('est-error');
    aviso.textContent = 'Los valores son orientativos. La cantidad real puede variar tras la visita técnica.';
    const { materiales, costoMateriales, costoLabor, diasTrabajo, diasTotales, total } = resultado;
    $('est-area').textContent = `${numero(cantidad)} ${actual.unidad}`;
    $('est-total').textContent = moneda(total);
    $('est-total-pie').textContent = moneda(total);
    $('est-materiales-total').textContent = moneda(costoMateriales);
    $('est-mano-total').textContent = moneda(costoLabor);
    $('est-duracion').textContent = diasTotales ? `${diasTotales} día${diasTotales === 1 ? '' : 's'} aprox.` : 'Por evaluar';
    $('est-duracion-detalle').textContent = actual.espera ? `${diasTrabajo} de trabajo + ${actual.espera} de espera o secado` : diasTrabajo ? `${diasTrabajo} de trabajo` : '';
    $('est-pago-minimo').textContent = costoLabor > cantidad * costoMano ? `Se aplica mano de obra mínima de ${moneda(actual.minimo)} por intervención.` : `Mano de obra: ${numero(cantidad)} ${actual.unidad} × ${moneda(costoMano)}.`;
    const lista = $('est-materiales-lista');
    lista.replaceChildren();
    if (!materiales.length) {
      const parrafo = document.createElement('p');
      parrafo.className = 'est-sin-material';
      parrafo.textContent = actual.notaSinMateriales || 'Este trabajo es un servicio de diseño y se estima por superficie.';
      lista.append(parrafo);
    } else materiales.forEach(material => {
      const fila = document.createElement('div');
      fila.className = 'est-material-fila';
      const descripcion = document.createElement('span');
      const nombre = document.createElement('strong');
      nombre.textContent = material.nombre;
      const cantidadEl = document.createElement('small');
      cantidadEl.textContent = `${numero(material.cantidad)} ${material.unidad} × ${moneda(material.precio)}`;
      descripcion.append(nombre, cantidadEl);
      const costo = document.createElement('b');
      costo.textContent = moneda(material.importe);
      fila.append(descripcion, costo);
      lista.append(fila);
    });
    boton.removeAttribute('aria-disabled');
  }

  function abrir(servicio, id = null, datos = null, disparador = null, alAplicar = null) {
    if (!catalogo[servicio]) return;
    if (!datos) partidaEnEdicion = null;
    origen = disparador || document.activeElement;
    aplicarPreciosAsistidos = typeof alAplicar === 'function' ? alAplicar : null;
    $('est-trabajo').disabled = Boolean(aplicarPreciosAsistidos);
    const boton = $('est-enviar');
    if (aplicarPreciosAsistidos) boton.textContent = 'Aplicar precios a la propuesta';
    else boton.replaceChildren(...textoEnvio.map(nodo => nodo.cloneNode(true)));
    establecerServicio(servicio, id);
    if (datos) {
      if (datos.longitud && datos.ancho && actual.unidad === 'm²') {
        $('est-tipo-medida').value = 'dimensiones';
        $('est-medida-uno').value = datos.longitud;
        $('est-medida-dos').value = datos.ancho;
        $('est-aberturas').value = datos.aberturas || 0;
      } else if (datos.cantidad) $('est-cantidad').value = datos.cantidad;
      configurarPrecios(datos);
      actualizar();
    }
    modal.showModal();
    document.body.classList.add('modal-abierto');
    $('est-trabajo').focus({ preventScroll: true });
  }

  window.MVEstimarServicios.abrirAsistido = ({ servicio, id, cantidad, unidad, medidas, precios, tarifaLabor, alAplicar } = {}, disparador) => {
    const posibles = Object.hasOwn(catalogo, servicio) ? catalogo[servicio] : [];
    const trabajo = id ? posibles.find(item => item.id === id) : posibles[0];
    if (!trabajo) return { ok: false, motivo: 'El trabajo elegido no está disponible en el estimador.' };
    if (modal.open) return { ok: false, motivo: 'Hay un cálculo abierto. Ciérralo antes de abrir otro y conserva tus datos si los necesitas.' };
    if ([...document.querySelectorAll('dialog[open]')].some(dialogo => dialogo !== modal)) {
      return { ok: false, motivo: 'Cierra primero la herramienta que tienes abierta.' };
    }
    const cantidadAplicada = (!unidad || unidad === trabajo.unidad) && cantidadValida(cantidad, trabajo.unidad);
    let dimensiones = null;
    if (cantidad == null && medidas && trabajo.unidad === 'm²') {
      const superficie = trabajo.superficie;
      const longitud = superficie === 'vano' ? medidas.ancho : medidas.largo;
      const ancho = ['muro', 'vano'].includes(superficie) ? medidas.alto : medidas.ancho;
      const aberturas = superficie === 'muro' ? (medidas.aberturas ?? 0) : 0;
      const medidaValida = n => Number.isFinite(n) && n >= .1 && n <= 100 && Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;
      const superficieNeta = Math.round((longitud * ancho - aberturas) * 100) / 100;
      if (medidaValida(longitud) && medidaValida(ancho) && (aberturas === 0 || cantidadValida(aberturas, 'm²')) && cantidadValida(superficieNeta, 'm²')) {
        dimensiones = { longitud, ancho, aberturas };
      }
    }
    const datos = cantidadAplicada ? { cantidad } : dimensiones;
    const personalizar = Boolean(datos || precios || Number.isFinite(tarifaLabor) || typeof alAplicar === 'function');
    abrir(servicio, trabajo.id, personalizar ? { ...datos, precios, tarifaLabor } : null, disparador, alAplicar);
    if (cantidadAplicada || dimensiones || (cantidad == null && !medidas)) return { ok: true, cantidadAplicada, medidasAplicadas: Boolean(dimensiones) };
    return { ok: true, cantidadAplicada, medidasAplicadas: false, motivo: `Revisa las medidas o la cantidad en el estimador. Este trabajo se mide en ${trabajo.unidad}.` };
  };

  window.MVEstimarServicios.estadoAsistido = () => {
    if (!modal.open || !actual) return null;
    const { id, nombre: trabajo, unidad, superficie, nota } = actual;
    return { abierto: true, servicio: servicioActual, id, trabajo, unidad, superficie, nota,
      campos: camposPendientes.map(campo => ({ ...campo })),
      resultado: resultado && { ...resultado, materiales: resultado.materiales.map(material => ({ ...material })) },
      importe: resultado ? moneda(resultado.total) : '' };
  };

  document.querySelectorAll('.servicio-card').forEach(tarjeta => {
    const boton = tarjeta.querySelector('.estimar-servicio');
    boton?.addEventListener('click', () => abrir(tarjeta.dataset.servicio, null, null, boton));
  });
  $('est-trabajo').addEventListener('change', seleccionarTrabajo);
  $('est-tipo-medida').addEventListener('change', () => actualizar());
  modal.addEventListener('input', evento => {
    if (evento.target.type !== 'number') return;
    tocados.add(evento.target);
    actualizar();
  });
  modal.addEventListener('keydown', evento => {
    if (evento.target.type === 'number' && !evento.ctrlKey && !evento.metaKey && /^[eE+\-]$/.test(evento.key)) evento.preventDefault();
  });
  $('est-restablecer').addEventListener('click', () => {
    configurarPrecios();
    actualizar();
  });
  $('est-cerrar').addEventListener('click', () => modal.close());
  modal.addEventListener('click', evento => { if (evento.target === modal) modal.close(); });
  modal.addEventListener('close', () => {
    document.body.classList.remove('modal-abierto');
    if (origen?.isConnected) origen.focus({ preventScroll: true });
  });
  $('est-enviar').addEventListener('click', () => {
    actualizar(true);
    if (!resultado) return;
    if (aplicarPreciosAsistidos) {
      const precios = Object.fromEntries(resultado.materiales.map(material => [material.indice, material.precio]));
      const aplicado = aplicarPreciosAsistidos({ servicio: resultado.servicio, id: resultado.id, precios, tarifaLabor: resultado.tarifaLabor });
      if (aplicado === false) {
        $('est-aviso').textContent = 'Los precios no se pudieron aplicar al trabajo seleccionado. Revisa la propuesta.';
        return;
      }
      modal.close();
      return;
    }
    const parametros = new URLSearchParams({ servicio: resultado.servicio, propuesta: JSON.stringify(resultado) });
    if (partidaEnEdicion) parametros.set('partida', partidaEnEdicion);
    location.href = `cotizacion.html?${parametros.toString()}#formulario-cotizacion`;
  });

  const parametros = new URLSearchParams(location.search);
  const edicion = parametros.get('editar');
  if (edicion && edicion.length < 10000) {
    try {
      const datos = JSON.parse(edicion);
      if (datos.v === 1 && catalogo[datos.servicio]?.some(t => t.id === datos.id)) {
        const partida = parametros.get('partida');
        if (partida && partida.length <= 500) partidaEnEdicion = partida;
        abrir(datos.servicio, datos.id, datos);
      }
    } catch {}
  }
})();
