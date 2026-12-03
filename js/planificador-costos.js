(() => {
  'use strict';

  const estimador = window.MVEstimarServicios;
  const superficies = {
    piso: 'Piso', techo: 'Techo', fondo: 'Pared del fondo', frente: 'Pared del frente',
    lateral: 'Pared izquierda', derecha: 'Pared derecha'
  };
  const opcion = (id, nombre) => ({ id, nombre });
  const modosMueble = [opcion('fabricacion', 'Fabricar a medida'), opcion('instalacion', 'Instalar mueble suministrado')];
  const modosAbertura = [opcion('nuevo', 'Suministrar e instalar'), opcion('instalacion', 'Instalar elemento suministrado')];
  const modoElec = [opcion('nuevo', 'Instalación nueva')];
  const materialesMueble = [opcion('melamina', 'Melamina 18 mm'), opcion('mdf', 'MDF 18 mm'), opcion('madera', 'Madera a definir')];
  const formatosCeramico = [
    { id: 'ceramico-60', nombre: '60 × 60 cm · 1,44 m²/caja', areaCaja: 1.44, piezas: 4 },
    { id: 'ceramico-45', nombre: '45 × 45 cm · 1,62 m²/caja', areaCaja: 1.62, piezas: 8 }
  ];
  const formatosLaminado = [{ id: 'laminado-estandar', nombre: 'Tabla 19 × 128 cm · 1,95 m²/caja', areaCaja: 1.9456, piezas: 8 }];

  const registros = [
    { servicio: 'Pintura y Acabados', id: 'latex', tipo: 'pintura', visual: 'pintura', trabajoCalculadora: 'pintura' },
    { servicio: 'Pintura y Acabados', id: 'premium', tipo: 'pintura', visual: 'pintura', trabajoCalculadora: 'pintura' },
    { servicio: 'Albañilería y Obra Civil', id: 'ceramico', tipo: 'revestimiento', visual: 'ceramico', formatos: formatosCeramico, desperdicio: 10, trabajoCalculadora: 'piso' },
    { servicio: 'Carpintería', id: 'laminado', tipo: 'revestimiento', visual: 'laminado', formatos: formatosLaminado, desperdicio: 7, trabajoCalculadora: 'laminado' },
    { servicio: 'Albañilería y Obra Civil', id: 'retiro', tipo: 'adicional', zona: 'piso', trabajoCalculadora: 'retiro' },
    { servicio: 'Obras menores', id: 'nivelacion', tipo: 'adicional', zona: 'piso', trabajoCalculadora: 'base' },
    { servicio: 'Pintura y Acabados', id: 'impermeable', tipo: 'adicional', zona: 'piso', trabajoCalculadora: 'impermeabilizacion' },
    { servicio: 'Pintura y Acabados', id: 'humedad', tipo: 'adicional', zona: 'muro', trabajoCalculadora: 'humedad' },
    { servicio: 'Mobiliario personalizado', id: 'closet', tipo: 'mueble', elementos: ['armario'], modulos: [.6, 2.1], materiales: materialesMueble, modos: modosMueble, trabajoCalculadora: 'muebles' },
    { servicio: 'Mobiliario personalizado', id: 'bajo', tipo: 'mueble', elementos: ['encimera'], modulos: [.6, .88], materiales: materialesMueble, modos: modosMueble, trabajoCalculadora: 'muebles' },
    { servicio: 'Mobiliario personalizado', id: 'modulo', tipo: 'mueble', elementos: ['escritorio', 'estanteria', 'repisa'], modulos: [.45, 1.2], materiales: materialesMueble, modos: modosMueble, trabajoCalculadora: 'muebles' },
    { servicio: 'Electricidad e Iluminación', id: 'led', tipo: 'electricidad', elementos: ['luminaria'], modos: modoElec, trabajoCalculadora: 'luces' },
    { servicio: 'Electricidad e Iluminación', id: 'tomacorrientes', tipo: 'electricidad', elementos: ['tomacorriente'], modos: modoElec, trabajoCalculadora: 'electricidad' },
    { servicio: 'Electricidad e Iluminación', id: 'interruptor', referencia: 'tomacorrientes', nombre: 'Instalar interruptor', tipo: 'electricidad', elementos: ['interruptor'], modos: modoElec, trabajoCalculadora: 'electricidad' },
    { servicio: 'Electricidad e Iluminación', id: 'punto-luz', referencia: 'tomacorrientes', nombre: 'Preparar punto de iluminación', tipo: 'electricidad', elementos: ['punto-luz'], modos: modoElec, trabajoCalculadora: 'electricidad' },
    { servicio: 'Carpintería', id: 'puertas', tipo: 'abertura', elementos: ['puerta'], modos: modosAbertura,
      materiales: [opcion('estandar', 'Puerta estándar'), opcion('madera', 'Madera maciza')] },
    { servicio: 'Vidriería y Ventanería', id: 'ventana', tipo: 'abertura', elementos: ['ventana'], modos: modosAbertura,
      materiales: [opcion('aluminio', 'Vidrio con aluminio'), opcion('pvc', 'Vidrio con PVC')] },
    { servicio: 'Vidriería y Ventanería', id: 'mampara', tipo: 'abertura', elementos: ['mampara'], modos: modosAbertura,
      materiales: [opcion('templado', 'Vidrio templado'), opcion('laminado', 'Vidrio laminado')] },
    { servicio: 'Vidriería y Ventanería', id: 'espejo', tipo: 'abertura', elementos: ['espejo'], modos: modosAbertura,
      materiales: [opcion('espejo-4mm', 'Espejo de 4 mm')] },
    { servicio: 'Obras menores', id: 'drywall', tipo: 'division', elementos: ['division'], modos: [opcion('nuevo', 'Instalar tabique ligero')],
      materiales: [opcion('drywall', 'Placa estándar y perfiles galvanizados')] }
  ];

  const trabajos = new Map(registros.map(registro => {
    const base = estimador?.buscar(registro.servicio, registro.referencia || registro.id);
    const clave = `${registro.servicio}/${registro.id}`;
    return [clave, { formatos: [], materiales: [], modos: [], ...registro, clave, base, nombre: registro.nombre || base?.nombre }];
  }));
  const pintura = [...trabajos.values()].filter(registro => registro.tipo === 'pintura');
  const ceramico = trabajos.get('Albañilería y Obra Civil/ceramico');
  const laminado = trabajos.get('Carpintería/laminado');
  const adicionales = [...trabajos.values()].filter(trabajo => trabajo.tipo === 'adicional');
  const vanos = new Set(['puerta', 'ventana', 'mampara']);
  const redondear = valor => Math.round(valor * 100) / 100;
  const esPared = superficie => Object.hasOwn(superficies, superficie) && superficie !== 'piso' && superficie !== 'techo';

  function opcionesSuperficie(superficie) {
    if (superficie === 'piso') return [ceramico, laminado];
    if (superficie === 'techo') return pintura;
    return esPared(superficie) ? [...pintura, ceramico] : [];
  }

  function opcionesElemento(tipo) {
    return [...trabajos.values()].filter(registro => registro.elementos?.includes(tipo));
  }

  function opcionesAdicionales(superficie) {
    const zona = esPared(superficie) ? 'muro' : superficie;
    return adicionales.filter(trabajo => trabajo.zona === zona && trabajo.base);
  }

  function areaDeVanos(habitacion, superficie, largo, alto) {
    const horizontal = superficie === 'fondo' || superficie === 'frente';
    const aberturas = (habitacion.objetos || []).filter(objeto => vanos.has(objeto.tipo) && !objeto.referenciaPropuesta &&
      (objeto.muro || (objeto.tipo === 'puerta' ? 'fondo' : 'lateral')) === superficie).map(objeto => {
      const ancho = objeto.medidas?.ancho ?? (objeto.ancho || objeto.fondo || (objeto.tipo === 'puerta' ? .85 : 1.2));
      const altura = objeto.medidas?.alto ?? objeto.alto ?? (objeto.tipo === 'puerta' ? 2.05 : 1.05);
      const base = objeto.base ?? (objeto.tipo === 'ventana' ? 1 : 0);
      const centro = (horizontal ? objeto.x : objeto.z) * largo;
      return [Math.max(0, centro - ancho / 2), Math.min(largo, centro + ancho / 2), Math.max(0, base), Math.min(alto, base + altura)];
    }).filter(([ini, fin, base, tope]) => fin > ini && tope > base);

    const cortes = [...new Set(aberturas.flatMap(vano => vano.slice(0, 2)))].sort((a, b) => a - b);
    let total = 0;
    for (let i = 1; i < cortes.length; i++) {
      const inicio = cortes[i - 1];
      const fin = cortes[i];
      const intervalos = aberturas.filter(([menor, mayor]) => menor < fin && mayor > inicio)
        .map(([, , base, tope]) => [base, tope]).sort((a, b) => a[0] - b[0]);
      let alturaCubierta = 0;
      let ultimo = 0;
      for (const [base, tope] of intervalos) {
        alturaCubierta += Math.max(0, tope - Math.max(base, ultimo));
        ultimo = Math.max(tope, ultimo);
      }
      total += (fin - inicio) * alturaCubierta;
    }
    return total;
  }

  function ejesSuperficie(superficie) {
    return [superficie === 'fondo' || superficie === 'frente' ? 'ancho' : 'largo', esPared(superficie) ? 'alto' : 'ancho'];
  }

  function necesitaMedidasReales(habitacion, superficie) {
    return Array.isArray(habitacion.medidasEjemplo) && ejesSuperficie(superficie).some(eje => habitacion.medidasEjemplo.includes(eje));
  }

  function medirSuperficie(habitacion, superficie) {
    if (!habitacion || !Object.hasOwn(superficies, superficie) || necesitaMedidasReales(habitacion, superficie)) return null;
    const pared = esPared(superficie);
    const [ejeLargo, ejeAncho] = ejesSuperficie(superficie);
    const largo = habitacion[ejeLargo];
    const ancho = habitacion[ejeAncho];
    if (![largo, ancho].every(valor => Number.isFinite(valor) && valor > 0)) return null;
    const bruta = largo * ancho;
    const aberturas = pared ? areaDeVanos(habitacion, superficie, largo, ancho) : 0;
    return { area: redondear(Math.max(0, bruta - aberturas)), bruta: redondear(bruta),
      aberturas: redondear(aberturas), largo, ancho, alto: pared ? habitacion.alto : null };
  }

  const copiarInsumos = trabajo => (trabajo.base?.materiales || []).map((item, i) => [...item, estimador.esAuxiliar(item[0], i), i]);

  function definirPartida(habitacion, superficie, trabajo, datos, config) {
    const { servicio, base } = trabajo;
    const { cantidad, longitud, ancho, aberturas, insumos, factorMano, factorRendimiento, manoPendiente, minimoLabor, concepto } = datos;
    const etiqueta = superficies[superficie] || datos.nombreElemento || superficie;
    const resultado = base && estimador.calcular({ servicio, id: base.id, cantidad, longitud, ancho, aberturas,
      materiales: insumos, precios: config.precios, tarifaLabor: config.tarifaLabor, factorMano, factorRendimiento, manoPendiente, minimoLabor });
    const pendiente = !resultado ? datos.porMedir || 'Revisa las medidas y tarifas de este trabajo.' :
      resultado.manoPendiente ? 'Indica una tarifa de mano de obra para instalar este mueble.' : null;
    return {
      ...resultado, v: 1, servicio, trabajo: datos.nombreTrabajo || trabajo.nombre, id: trabajo.id,
      unidad: base?.unidad || 'und.', cantidad: cantidad || 0, longitud: longitud ?? null, ancho: ancho ?? null,
      aberturas: aberturas ?? 0, superficie: base?.superficie || 'cantidad',
      materiales: resultado?.materiales || [], costoMateriales: resultado?.costoMateriales || 0,
      costoAuxiliares: resultado?.costoAuxiliares || 0, costoLabor: resultado?.costoLabor || 0,
      tarifaLabor: resultado ? resultado.tarifaLabor : base?.tarifa ?? null, diasTotales: resultado?.diasTotales || 0,
      total: resultado?.total || 0, parcial: !resultado || resultado.parcial || Boolean(datos.porMedir),
      pendiente: pendiente || (resultado?.parcial ? 'Completa el precio de los materiales pendientes.' : datos.porMedir || null),
      nota: [datos.notaBase ?? base?.nota, datos.nota].filter(Boolean).join(' '),
      clave: [habitacion.id, superficie, trabajo.clave, concepto].join('|'), trabajoClave: trabajo.clave,
      ambienteId: String(habitacion.id), ambiente: habitacion.nombre, superficieId: superficie, etiqueta,
      concepto, trabajoCalculadora: datos.trabajoCalculadora ?? trabajo.trabajoCalculadora ?? '',
      material: datos.material, acabado: config.acabado || config.color || '', modo: config.modo
    };
  }

  function partidaSuperficie(habitacion, superficie, config, trabajo) {
    const medidas = medirSuperficie(habitacion, superficie);
    const insumos = copiarInsumos(trabajo);
    const datos = { cantidad: medidas?.area, longitud: medidas?.largo, ancho: medidas?.ancho,
      aberturas: medidas?.aberturas, concepto: trabajo.tipo, insumos };
    if (necesitaMedidasReales(habitacion, superficie)) datos.porMedir = 'Indica las medidas reales de esta superficie.';
    const pintura = trabajo.tipo === 'pintura';
    let formato;
    let manos;
    let desperdicio;
    if (pintura) {
      manos = Number.isInteger(config.manos) && config.manos >= 1 && config.manos <= 4 ? config.manos : 2;
      if (insumos.length) {
        const material = insumos[0];
        const numeroManos = `${manos} ${manos === 1 ? 'mano' : 'manos'}`;
        material[0] = material[0].replace(/, 2 manos$/, `, ${numeroManos}`);
        material[2] *= manos / 2;
        if (manos !== 2) {
          const rendimiento = redondear(1 / material[2]).toLocaleString('es-PE');
          datos.notaBase = trabajo.base.nota.replace(/^Dos manos/, numeroManos).replace(/\d+ m² por galón/, `${rendimiento} m² por galón`);
        }
      }
      datos.factorMano = manos / 2;
      datos.factorRendimiento = manos / 2;
      if (superficie === 'techo') {
        datos.nombreTrabajo = `${trabajo.nombre} en techo`;
        datos.trabajoCalculadora = '';
      }
    } else {
      formato = trabajo.formatos.find(opcion => opcion.id === config.formato) || trabajo.formatos[0];
      desperdicio = Number.isFinite(config.desperdicio) && config.desperdicio >= 0 && config.desperdicio <= 50 ? config.desperdicio : trabajo.desperdicio;
      if (insumos.length && formato) {
        const material = insumos[0];
        material[0] = `${trabajo.visual === 'ceramico' ? 'Cerámico' : 'Piso laminado'} (${desperdicio} % adicional)`;
        material[1] = 'caja';
        material[2] = (1 + desperdicio / 100) / formato.areaCaja;
        material[3] = redondear(material[3] * formato.areaCaja);
        material[4] = 'entero';
      }
      if (trabajo.visual === 'ceramico' && desperdicio !== trabajo.desperdicio && trabajo.base) {
        datos.notaBase = trabajo.base.nota.replace('10 % de material adicional', `${desperdicio} % de material adicional`);
      }
      if (esPared(superficie)) {
        datos.nombreTrabajo = 'Colocar revestimiento cerámico';
        datos.trabajoCalculadora = '';
        datos.nota = 'La mano de obra usa como referencia la tarifa de colocación cerámica. Validar el soporte y la altura en visita.';
      }
    }
    const partida = definirPartida(habitacion, superficie, trabajo, datos, config);
    const principal = partida.materiales[0];
    if (principal && pintura) {
      partida.consumoLitros = redondear(principal.consumo * 3.78541);
      partida.compraLitros = redondear(principal.cantidad * 3.78541);
    }
    if (principal && formato) {
      partida.formato = formato.id;
      partida.cajas = principal.cantidad;
      partida.piezas = partida.cajas * formato.piezas;
      partida.desperdicio = desperdicio;
    }
    partida.manos = manos;
    partida.areaBruta = medidas?.bruta ?? null;
    return partida;
  }

  function partidaElemento(habitacion, objeto, config, trabajo) {
    const medida = objeto.medidas || objeto;
    const { ancho, fondo, alto } = medida;
    const material = trabajo.materiales.find(opcion => opcion.id === config.material) || trabajo.materiales[0];
    const nombreElemento = objeto.nombre || trabajo.nombre;
    const datos = { cantidad: 1, nombreElemento, concepto: objeto.tipo, longitud: ancho, ancho: alto,
      insumos: copiarInsumos(trabajo), material: material?.nombre };
    const principal = datos.insumos[0];
    const instalado = config.modo === 'instalacion';
    if (trabajo.tipo === 'mueble') {
      datos.cantidad = ancho;
      const [fondoBase, altoBase] = trabajo.modulos;
      const escala = [fondo, alto].every(valor => Number.isFinite(valor) && valor > 0) ?
        Math.max(.25, (fondo / fondoBase + alto / altoBase) / 2) : 1;
      datos.ancho = fondo;
      datos.factorMano = escala;
      datos.factorRendimiento = escala;
      datos.insumos.forEach(insumo => { insumo[2] *= escala; });
      datos.nota = 'La cantidad de tableros y herrajes es referencial hasta definir la distribución interior.';
      if (principal && material && material.id !== 'melamina' && !instalado) {
        principal[0] = material.nombre;
        principal[1] = 'plancha';
        principal[3] = null;
        if (material.id === 'madera') datos.porMedir = 'Define la especie y el espesor de la madera antes de cerrar el presupuesto.';
      }
      if (instalado) {
        datos.factorMano = 1;
        datos.manoPendiente = config.tarifaLabor == null;
        datos.minimoLabor = 0;
      }
    }
    if (trabajo.base?.unidad === 'm²') datos.cantidad = redondear(ancho * alto);
    if (trabajo.tipo === 'abertura' && material && material !== trabajo.materiales[0]) {
      const variante = material.id === 'pvc' ? datos.insumos[1] : principal;
      if (variante) {
        variante[0] = material.id === 'pvc' ? 'Perfilería PVC (kit por m²)' : material.nombre;
        variante[3] = null;
      }
    }
    if (trabajo.id === 'puertas' && !instalado && (ancho < .7 || ancho > 1 || alto < 1.9 || alto > 2.15)) {
      datos.porMedir = 'Las medidas de la puerta requieren validar la hoja, el marco y la tarifa de instalación.';
    }
    if (instalado && trabajo.tipo !== 'electricidad') {
      datos.insumos = datos.insumos.filter(insumo => insumo[5]);
      datos.nombreTrabajo = `Instalación de ${nombreElemento.toLowerCase()}`;
      datos.nota = 'Se considera mano de obra y consumibles de instalación. El elemento y sus componentes los suministra el cliente.';
    }
    if (trabajo.id === 'interruptor' && datos.insumos[2]) {
      datos.insumos[2][0] = 'Interruptor y placa';
      datos.insumos[2][3] = null;
      datos.nota = 'Se usa la instalación de un punto como referencia para el tendido. La ubicación y el circuito se validan en visita.';
    }
    if (trabajo.id === 'punto-luz') {
      datos.insumos = datos.insumos.filter(insumo => insumo[6] !== 2);
      datos.nota = 'El tendido orientativo llega hasta la caja del techo. El montaje y la conexión de la luminaria se estiman aparte.';
    }
    if (trabajo.id === 'led') {
      datos.nota = 'Incluye fijar y conectar la luminaria a un punto eléctrico disponible, con su cable de conexión local.';
    }
    if (config.medidasPendientes) {
      datos.cantidad = null;
      datos.longitud = null;
      datos.ancho = null;
      datos.porMedir = trabajo.tipo === 'electricidad' ? 'Indica cuántos puntos quieres instalar.' : 'Indica las medidas reales de este elemento.';
    }
    const partida = definirPartida(habitacion, `objeto-${objeto.id}`, trabajo, datos, config);
    partida.ubicacion = superficies[objeto.muro] || (['luminaria', 'punto-luz'].includes(objeto.tipo) ? superficies.techo : superficies.piso);
    partida.medidas = { ancho, fondo, alto };
    return partida;
  }

  function partidaAdicional(habitacion, superficie, config, trabajo) {
    const medidas = medirSuperficie(habitacion, superficie);
    const area = medidas?.area ?? null;
    const solicitada = config.cantidad ?? area;
    const cantidad = Number.isFinite(solicitada) && solicitada > 0 && (area === null || solicitada <= area) ? solicitada : null;
    const porMedir = cantidad ? '' : necesitaMedidasReales(habitacion, superficie)
      ? 'Indica el área de este trabajo o las medidas reales del ambiente.' : 'Indica una superficie válida dentro del área disponible.';
    return definirPartida(habitacion, superficie, trabajo, {
      cantidad, concepto: trabajo.id, porMedir, insumos: copiarInsumos(trabajo)
    }, config);
  }

  function repartir(total, pesos, redondeo) {
    const suma = pesos.reduce((acumulado, peso) => acumulado + peso, 0);
    let acumulado = 0;
    let anterior = 0;
    return pesos.map(peso => {
      acumulado += peso;
      const actual = redondeo(total * acumulado / suma);
      const parte = actual - anterior;
      anterior = actual;
      return parte;
    });
  }

  function agregarAGrupo(grupos, clave, elemento) {
    if (!grupos.has(clave)) grupos.set(clave, []);
    grupos.get(clave).push(elemento);
  }

  function agruparCostos(partidas) {
    const manoDeObra = new Map();
    const materiales = new Map();
    for (const partida of partidas) {
      if (partida.jornadas > 0) {
        const alcance = partida.concepto === 'revestimiento' && esPared(partida.superficieId) ? 'pared' : partida.modo || 'general';
        agregarAGrupo(manoDeObra, `${partida.trabajoClave}|${alcance}`, partida);
      }
      for (const material of partida.materiales) {
        if (material.precio === null || material.consumo <= 0) continue;
        const nombre = material.nombre.replace(/, \d manos?$| \(\d+(?:\.\d+)? % adicional\)$/g, '');
        const principal = material.indice === 0;
        const color = principal ? partida.acabado?.toLowerCase() : '';
        const formato = principal ? partida.formato : '';
        const clave = JSON.stringify([partida.trabajoClave, nombre, material.unidad, material.modoCompra, material.precio, color, formato]);
        agregarAGrupo(materiales, clave, { partida, material });
      }
    }

    for (const grupo of manoDeObra.values()) {
      if (grupo.length < 2) continue;
      const importeBase = grupo.reduce((suma, partida) => suma + partida.manoDelTrabajo, 0);
      const minimo = grupo[0].minimoLabor;
      const pesos = grupo.map(partida => importeBase > 0 ? partida.manoDelTrabajo : partida.cantidad);
      const importes = repartir(Math.max(minimo, importeBase), pesos, redondear);
      const jornadas = grupo.map(partida => partida.jornadas);
      const dias = repartir(Math.ceil(jornadas.reduce((suma, valor) => suma + valor, 0) - 1e-9), jornadas, Math.round);
      const espera = Math.max(...grupo.map(partida => partida.espera));
      grupo.forEach((partida, indice) => {
        partida.costoLabor = redondear(importes[indice]);
        partida.diasTrabajo = dias[indice];
        partida.espera = indice === grupo.length - 1 ? espera : 0;
        partida.diasTotales = partida.diasTrabajo + partida.espera;
        partida.minimoCompartido = importeBase < minimo;
      });
    }

    for (const grupo of materiales.values()) {
      if (grupo.length < 2) continue;
      const consumos = grupo.map(({ material }) => material.consumo);
      const totalConsumo = consumos.reduce((suma, consumo) => suma + consumo, 0);
      const base = grupo[0].material;
      const totalCompra = estimador.unidadesCompra(totalConsumo, base.modoCompra);
      const importes = repartir(totalCompra * base.precio, consumos, redondear);
      grupo.forEach(({ partida, material }, indice) => {
        material.cantidad = totalCompra * material.consumo / totalConsumo;
        material.cantidadGrupo = totalCompra;
        material.importe = redondear(importes[indice]);
        partida.compraCompartida = true;
      });
    }

    for (const partida of partidas) {
      const materiales = partida.materiales;
      partida.costoMateriales = redondear(materiales.reduce((suma, material) => suma + (material.importe ?? 0), 0));
      partida.costoAuxiliares = redondear(materiales.reduce((suma, material) => suma + (material.auxiliar ? material.importe ?? 0 : 0), 0));
      partida.total = redondear(partida.costoMateriales + partida.costoLabor);
      if (partida.compraCompartida) partida.nota += ' Compra de insumos compartida con otras partidas de este ambiente.';
      if (partida.minimoCompartido) partida.nota += ' El mínimo de mano de obra se aplica una vez en este ambiente.';
    }
  }

  function calcular(habitaciones = []) {
    const partidas = [];
    const ambientes = habitaciones.map(habitacion => {
      const trabajosAmbiente = [];
      for (const [superficie, config] of Object.entries(habitacion.acabados || {})) {
        if (!config?.incluir) continue;
        const trabajo = opcionesSuperficie(superficie).find(opcion => opcion.clave === config.trabajo);
        if (trabajo) trabajosAmbiente.push(partidaSuperficie(habitacion, superficie, config, trabajo));
      }
      for (const [superficie, seleccion] of Object.entries(habitacion.adicionales || {})) {
        for (const trabajo of opcionesAdicionales(superficie)) {
          const config = seleccion?.[trabajo.id];
          if (config?.incluir) trabajosAmbiente.push(partidaAdicional(habitacion, superficie, config, trabajo));
        }
      }
      for (const objeto of habitacion.objetos || []) {
        const config = objeto.trabajo;
        if (!config?.modo || ['referencia', 'existente'].includes(config.modo)) continue;
        const trabajo = opcionesElemento(objeto.tipo).find(opcion => opcion.clave === config.clave &&
          opcion.modos.some(modo => modo.id === config.modo));
        if (trabajo) trabajosAmbiente.push(partidaElemento(habitacion, objeto, config, trabajo));
      }
      agruparCostos(trabajosAmbiente);
      partidas.push(...trabajosAmbiente);
      return { id: habitacion.id, propuestaId: habitacion.propuestaId, medidasEjemplo: habitacion.medidasEjemplo,
        nombre: habitacion.nombre, categoria: habitacion.categoria, largo: habitacion.largo,
        ancho: habitacion.ancho, alto: habitacion.alto, area: medirSuperficie(habitacion, 'piso')?.area || 0,
        partidas: trabajosAmbiente, total: redondear(trabajosAmbiente.reduce((total, partida) => total + partida.total, 0)),
        diasTotales: trabajosAmbiente.reduce((dias, partida) => dias + partida.diasTotales, 0),
        parcial: trabajosAmbiente.some(partida => partida.parcial) };
    });
    const pendientes = partidas.filter(partida => partida.parcial);
    return { partidas, pendientes, ambientes, total: redondear(partidas.reduce((total, partida) => total + partida.total, 0)),
      diasTotales: ambientes.reduce((dias, ambiente) => dias + ambiente.diasTotales, 0), parcial: pendientes.length > 0 };
  }

  window.MVPlanCostos = {
    opcionesSuperficie, opcionesElemento, opcionesAdicionales, calcular, medirSuperficie, superficies, trabajo: clave => trabajos.get(clave)
  };
})();
