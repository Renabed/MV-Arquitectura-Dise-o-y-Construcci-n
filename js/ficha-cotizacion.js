(() => {
    'use strict';

    const formulario = document.getElementById('form-cotizacion');
    if (!formulario) return;

    const estilosDocumento = `
.ficha-documento{--ficha-tinta:#15243d;--ficha-suave:#42536d;--ficha-acento:#204399;--ficha-borde:#ced9e9;--ficha-fondo:#fff;--ficha-panel:#f3f7fe;--ficha-hallazgo:#754000;--ficha-hallazgo-fondo:#fff3d9;color:var(--ficha-tinta);font-family:Arial,Helvetica,sans-serif;line-height:1.5;overflow-wrap:anywhere}
html[data-tema=noche] .ficha-documento{--ficha-tinta:#f2f5ff;--ficha-suave:#c2cde1;--ficha-acento:#b9ceff;--ficha-borde:#495d7c;--ficha-fondo:#172034;--ficha-panel:#222f49;--ficha-hallazgo:#ffdb9c;--ficha-hallazgo-fondo:#392d22}
.ficha-documento *{box-sizing:border-box}
.ficha-documento :is(h1,h2,h3,h4,h5,p,figure,dl,ul){margin:0;color:inherit}
.ficha-documento .ficha-documento-cabecera{display:flex;justify-content:space-between;align-items:flex-start;gap:.75rem 1.35rem;flex-wrap:wrap;padding:0 0 1rem;border-bottom:2px solid var(--ficha-acento)}
.ficha-documento .ficha-documento-cabecera h2{font-size:clamp(1.42rem,4.8vw,2.15rem);line-height:1.12;letter-spacing:-.035em;max-width:22ch}
.ficha-documento .ficha-marca{font-size:.78rem;font-weight:750;letter-spacing:.08em;color:var(--ficha-acento);margin-bottom:.42rem}
.ficha-documento .ficha-fecha,.ficha-documento .ficha-referencia{color:var(--ficha-suave);font-size:.83rem}
.ficha-documento .ficha-referencia strong{color:var(--ficha-tinta);font-weight:750}
.ficha-documento .ficha-indice{display:flex;position:static;flex-wrap:wrap;gap:.35rem;padding:.7rem 0 0;margin:0;background:transparent}
.ficha-documento .ficha-indice a{padding:.24rem .52rem;border:1px solid var(--ficha-borde);border-radius:.42rem;color:var(--ficha-acento);background:var(--ficha-panel);font-size:.84rem;font-weight:650;text-decoration:none}
.ficha-documento .ficha-indice a:hover{text-decoration:underline}
.ficha-documento section{min-width:0;margin-top:1.15rem}
.ficha-documento .ficha-seccion-titulo{font-size:1.12rem;line-height:1.25;margin-bottom:.6rem;letter-spacing:-.013em}
.ficha-documento .ficha-panel{padding:.9rem 1rem;border:1px solid var(--ficha-borde);border-radius:.68rem;background:var(--ficha-panel);min-width:0}
.ficha-documento .ficha-metricas{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:.6rem;margin-bottom:.65rem}
.ficha-documento .ficha-metrica{display:grid;align-content:start;gap:.2rem;min-width:0;padding:.68rem .77rem;border:1px solid var(--ficha-borde);background:var(--ficha-fondo);border-radius:.55rem}
.ficha-documento .ficha-metrica :is(dt,dd){margin:0}
.ficha-documento .ficha-metrica dt{font-size:.81rem;color:var(--ficha-suave)}
.ficha-documento .ficha-metrica dd{font-size:1rem;font-weight:745;font-variant-numeric:tabular-nums}
.ficha-documento .ficha-metrica:first-child dd{font-size:1.24rem;color:var(--ficha-acento)}
.ficha-documento .ficha-texto-secundario,.ficha-documento figcaption{color:var(--ficha-suave);font-size:.85rem}
.ficha-documento .ficha-resumen-desglose{display:flex;flex-wrap:wrap;gap:.28rem 1.2rem;margin:0;padding:0;list-style:none;color:var(--ficha-suave);font-size:.85rem}
.ficha-documento .ficha-resumen-desglose strong{color:var(--ficha-tinta)}
.ficha-documento .ficha-dupla{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}
.ficha-documento .ficha-pares{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);align-items:baseline;gap:.18rem .6rem}
.ficha-documento .ficha-pares dt{color:var(--ficha-suave);font-size:.85rem}
.ficha-documento .ficha-pares dd{margin:0;font-size:.9rem;font-weight:625}
.ficha-documento .ficha-muestra-color{display:inline-block;width:1.02rem;height:1.02rem;margin-inline-end:.32rem;vertical-align:-.16rem;border:1px solid var(--ficha-suave);border-radius:.2rem;print-color-adjust:exact}
.ficha-documento .ficha-lista-simple{padding-inline-start:1.1rem;font-size:.9rem}
.ficha-documento .ficha-lista-simple li+li{margin-top:.24rem}
.ficha-documento .ficha-observaciones{white-space:pre-wrap}
.ficha-documento .ficha-importe{font-weight:750;white-space:normal;font-variant-numeric:tabular-nums}
.ficha-documento .ficha-grupos{display:grid;gap:.85rem}
.ficha-documento .ficha-ambiente{border:1px solid var(--ficha-borde);border-radius:.7rem;padding:.85rem 1rem;background:var(--ficha-fondo);min-width:0}
.ficha-documento .ficha-ambiente-cabecera{display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:.35rem .9rem;margin-bottom:.6rem}
.ficha-documento .ficha-ambiente-cabecera h3{font-size:1.13rem;line-height:1.22}
.ficha-documento .ficha-ambiente-cabecera .ficha-importe{color:var(--ficha-acento)}
.ficha-documento .ficha-capturas{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(17rem,100%),1fr));gap:.65rem;margin-bottom:.7rem}
.ficha-documento .ficha-captura{padding:.32rem;min-width:0;background:var(--ficha-panel);border:1px solid var(--ficha-borde);border-radius:.5rem}
.ficha-documento .ficha-captura img{display:block;width:100%;height:auto;max-height:22rem;object-fit:contain;border-radius:.3rem;background:#f4f7fd}
.ficha-documento .ficha-captura figcaption{padding:.3rem .27rem 0}
.ficha-documento .ficha-captura-servicio{max-width:26rem;margin:.4rem 0 .55rem}
.ficha-documento .ficha-captura-servicio img{max-height:13rem}
.ficha-documento .ficha-servicio{border-top:1px solid var(--ficha-borde);padding-top:.65rem;margin-top:.7rem}
.ficha-documento .ficha-servicio h4{font-size:.97rem;color:var(--ficha-acento);line-height:1.23}
.ficha-documento .ficha-partida{display:grid;gap:.25rem;padding:.52rem 0}
.ficha-documento .ficha-partida+.ficha-partida{border-top:1px solid var(--ficha-borde)}
.ficha-documento .ficha-partida-titulo{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.55rem;align-items:baseline}
.ficha-documento .ficha-partida-titulo h5{font-size:.94rem;line-height:1.28}
.ficha-documento .ficha-partida p{font-size:.85rem}
.ficha-documento .ficha-partida dl{font-size:.84rem}
.ficha-documento .ficha-partida-detalle{margin-top:.15rem;padding:.38rem .55rem;border:1px solid var(--ficha-borde);border-radius:.42rem;background:var(--ficha-panel)}
.ficha-documento .ficha-partida-detalle summary{color:var(--ficha-acento);font-size:.82rem;font-weight:700;cursor:pointer}
.ficha-documento .ficha-tabla{width:100%;border-collapse:collapse;font-size:.8rem;margin:.42rem 0;table-layout:fixed}
.ficha-documento .ficha-tabla :is(th,td){text-align:left;vertical-align:top;border-bottom:1px solid var(--ficha-borde);padding:.26rem .25rem;color:var(--ficha-tinta)}
.ficha-documento .ficha-tabla th:first-child{width:41%}
.ficha-documento .ficha-tabla th:not(:first-child){width:19.66%}
.ficha-documento .ficha-tabla :is(th,td):last-child{text-align:right}
.ficha-documento .ficha-auxiliar{display:block;color:var(--ficha-suave);font-size:.73rem}
.ficha-documento .ficha-alerta{color:var(--ficha-hallazgo);background:var(--ficha-hallazgo-fondo);border-radius:.38rem;padding:.35rem .55rem;font-size:.85rem}
.ficha-documento .ficha-etapa{list-style:none;padding:0;margin:.42rem 0 0}
.ficha-documento .ficha-etapa li{display:flex;justify-content:space-between;gap:.5rem;border-top:1px solid var(--ficha-borde);padding:.3rem 0;font-size:.86rem}
.ficha-documento .ficha-documento-pie{margin-top:1.2rem;border-top:1px solid var(--ficha-borde);padding:.6rem 0 0;font-size:.8rem;color:var(--ficha-suave)}
.ficha-exportada{margin:0;background:#e8eff9}
.ficha-exportada .ficha-documento{max-width:62rem;margin:1.8rem auto;padding:clamp(1rem,4vw,2.4rem);background:#fff;border:1px solid #ced9e9;border-radius:.75rem}
@media(max-width:36rem){.ficha-documento .ficha-dupla{grid-template-columns:1fr}.ficha-documento .ficha-metricas{grid-template-columns:repeat(2,minmax(0,1fr));gap:.35rem}.ficha-documento .ficha-metrica:first-child{grid-column:1/-1}.ficha-documento .ficha-panel,.ficha-documento .ficha-ambiente{padding:.64rem}.ficha-exportada .ficha-documento{margin:0;border:0;border-radius:0}}
@media(max-width:22rem){.ficha-documento .ficha-pares{grid-template-columns:minmax(0,1fr) minmax(0,1.3fr)}.ficha-documento .ficha-partida-titulo{grid-template-columns:1fr;gap:.15rem}}
@media print{
  @page{size:A4;margin:12mm}
  .ficha-documento,.ficha-exportada .ficha-documento{--ficha-tinta:#15243d!important;--ficha-suave:#42536d!important;--ficha-acento:#204399!important;--ficha-borde:#ced9e9!important;--ficha-fondo:#fff!important;--ficha-panel:#f3f7fe!important;--ficha-hallazgo:#754000!important;--ficha-hallazgo-fondo:#fff3d9!important;color:#15243d!important;print-color-adjust:exact;-webkit-print-color-adjust:exact;margin:0;padding:0;border:0;background:#fff;max-width:none;font-size:9.3pt}
  .ficha-documento .ficha-documento-cabecera h2{font-size:19pt}
  .ficha-documento section{margin-top:.8rem}
  .ficha-documento .ficha-dupla{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ficha-documento .ficha-metricas{grid-template-columns:1.25fr 1fr 1fr}
  .ficha-documento .ficha-metrica:first-child{grid-column:auto}
  .ficha-documento .ficha-grupos{display:block}
  .ficha-documento .ficha-ambiente+.ficha-ambiente{margin-top:.58rem}
  .ficha-documento :is(h2,h3,h4,h5,summary,.ficha-ambiente-cabecera){break-after:avoid}
  .ficha-documento .ficha-servicio{break-inside:avoid-page}
  .ficha-documento :is(figure,.ficha-metrica,.ficha-partida-titulo,.ficha-tabla tr,.ficha-resumen-desglose){break-inside:avoid}
  .ficha-documento .ficha-captura img{max-height:14rem}
  .ficha-documento .ficha-captura-servicio img{max-height:9rem}
  .ficha-documento :is(.ficha-accion-campo,.ficha-indice,[data-ficha-editar]){display:none!important}
}
`;

    const escribirEstilos = document.createElement('style');
    escribirEstilos.setAttribute('data-ficha-documento', '');
    escribirEstilos.textContent = estilosDocumento;
    document.head.append(escribirEstilos);

    const seguros = /^[\w-]+$/;
    const dato = valor => valor !== undefined && valor !== null && String(valor).trim() !== '';
    const numero = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 });
    const monedaPEN = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const fecha = new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeZone: 'America/Lima' });
    const origenes = { '3d': 'Planificador 3D', servicios: 'Servicios', propuesta: 'Propuesta personalizada', remodelacion: 'Propuesta personalizada', calculadora: 'Estimación', mavi: 'MAVI' };
    const money = (valor, datos) => Number.isFinite(valor) ? `${datos.moneda === 'USD' ? 'US$' : 'S/'} ${monedaPEN.format(datos.moneda === 'USD' && datos.tasa > 0 ? valor / datos.tasa : valor)}` : 'Por evaluar';
    const num = valor => Number.isFinite(valor) ? numero.format(valor) : '';
    const plazo = valor => Number.isFinite(valor) && valor > 0 ? `${num(valor)} ${valor === 1 ? 'día' : 'días'}` : '';

    function nodo(etiqueta, clase, texto) {
        const elemento = document.createElement(etiqueta);
        if (clase) elemento.className = clase;
        if (dato(texto)) elemento.textContent = texto;
        return elemento;
    }

    function rotular(seccion, nombre, clave) {
        seccion.dataset.fichaSeccion = clave;
        seccion.id = `ficha-seccion-${clave}`;
        seccion.append(nodo('h3', 'ficha-seccion-titulo', nombre));
        return seccion;
    }

    function par(datos) {
        const lista = nodo('dl', 'ficha-pares');
        for (const [nombre, valor] of datos) if (dato(valor)) lista.append(nodo('dt', '', nombre), nodo('dd', '', valor));
        return lista;
    }

    function crearLista(items) {
        const lista = nodo('ul', 'ficha-lista-simple');
        for (const texto of items) if (dato(texto)) lista.append(nodo('li', '', texto));
        return lista;
    }

    function cabecera(datos) {
        const bloque = nodo('div', 'ficha-documento-cabecera');
        const marca = nodo('div');
        marca.append(nodo('p', 'ficha-marca', 'MV Arquitectura · Diseño y Construcción'), nodo('h2', '', 'Solicitud de cotización'));
        bloque.append(marca);
        const metadatos = nodo('div');
        if (dato(datos.referencia)) {
            const referencia = nodo('p', 'ficha-referencia', 'Referencia ');
            referencia.append(nodo('strong', '', datos.referencia));
            metadatos.append(referencia);
        }
        const momento = dato(datos.fecha) ? new Date(datos.fecha) : null;
        if (momento && Number.isFinite(momento.getTime())) metadatos.append(nodo('p', 'ficha-fecha', fecha.format(momento)));
        bloque.append(metadatos);
        return bloque;
    }

    function cuenta(datos) {
        const {total, materiales, manoObra, auxiliares, disponible, plazo: dias, parcial, comparacion} = datos.presupuesto || {};
        const cantidad = (datos.grupos || []).reduce((suma, grupo) => suma + (grupo.partidas?.length || 0), 0);
        const bloque = rotular(nodo('section', 'ficha-panel'), 'Resumen de la solicitud', 'cuenta');
        const tarjetas = nodo('dl', 'ficha-metricas');
        for (const [nombre, valor] of [[parcial ? 'Subtotal calculado' : 'Total referencial', money(total, datos)],
            ['Trabajos detallados', cantidad ? numero.format(cantidad) : 'Por definir'], ['Plazo referencial', plazo(dias) || 'Por definir']]) {
            const tarjeta = nodo('div', 'ficha-metrica');
            tarjeta.append(nodo('dt', '', nombre), nodo('dd', '', valor));
            tarjetas.append(tarjeta);
        }
        bloque.append(tarjetas);
        const conceptos = [['Materiales', materiales], ['Mano de obra', manoObra], ['Auxiliares incluidos', auxiliares], ['Presupuesto disponible', disponible]];
        const lista = nodo('ul', 'ficha-resumen-desglose');
        for (const [nombre, importe] of conceptos) if (Number.isFinite(importe)) {
            const elemento = nodo('li', '', `${nombre} `);
            elemento.append(nodo('strong', '', money(importe, datos)));
            lista.append(elemento);
        }
        if (lista.children.length) bloque.append(lista);
        if (datos.moneda === 'USD' && Number.isFinite(datos.tasa)) bloque.append(nodo('p', 'ficha-texto-secundario', `Importes en dólares con tipo de cambio referencial de S/ ${num(datos.tasa)} por US$.`));
        if (comparacion?.estado === 'exceso') bloque.append(nodo('p', 'ficha-alerta', comparacion.mensaje));
        else if (parcial) bloque.append(nodo('p', 'ficha-alerta', 'El subtotal corresponde a las partidas calculadas. Los trabajos pendientes se indican en el detalle.'));
        return bloque;
    }

    function contactoYProyecto(datos) {
        const bloque = nodo('div', 'ficha-dupla');
        const cliente = datos.cliente || {};
        const proyecto = datos.proyecto || {};
        const contacto = rotular(nodo('section', 'ficha-panel'), 'Contacto', 'contacto');
        const datosContacto = par([['Nombre', cliente.nombre], ['Teléfono', cliente.telefono], ['Correo', cliente.correo], ['Distrito', cliente.distrito]]);
        contacto.append(datosContacto.children.length ? datosContacto : nodo('p', 'ficha-texto-secundario', 'Datos del cliente por completar.'));
        const alcance = rotular(nodo('section', 'ficha-panel'), 'Proyecto', 'proyecto');
        const area = typeof proyecto.area === 'number' ? num(proyecto.area) : proyecto.area;
        const datosProyecto = par([['Inmueble', proyecto.inmueble], ['Área aproximada', dato(area) ? `${area} m²` : ''],
            ['Estilo', proyecto.estilo], ['Alcance', proyecto.alcance], ['Elementos a conservar', (proyecto.conservar || []).join(', ')],
            ['Servicios de interés', (proyecto.servicios || []).join(', ')]]);
        alcance.append(datosProyecto.children.length ? datosProyecto : nodo('p', 'ficha-texto-secundario', 'Alcance del proyecto por definir.'));
        bloque.append(contacto, alcance);
        return bloque;
    }

    function observaciones(datos) {
        if (!dato(datos.proyecto?.observaciones) && !dato(datos.proyecto?.alcanceAsistido)) return null;
        const bloque = rotular(nodo('section', 'ficha-panel'), 'Observaciones del cliente', 'observaciones');
        if (dato(datos.proyecto.observaciones)) bloque.append(nodo('p', 'ficha-observaciones', datos.proyecto.observaciones));
        if (dato(datos.proyecto.alcanceAsistido)) bloque.append(nodo('h4', '', 'Alcance incorporado con MAVI'), nodo('p', 'ficha-observaciones', datos.proyecto.alcanceAsistido));
        return bloque;
    }

    function imagenValida(src) {
        return typeof src === 'string' && src.length < 1500000 && /^data:image\/(?:svg\+xml|png|webp|jpeg)(?:;charset=utf-8)?(?:;base64)?,/i.test(src);
    }

    function captura(imagen, extra) {
        if (!imagenValida(imagen?.src)) return null;
        const marco = nodo('figure', ['ficha-captura', extra].filter(Boolean).join(' '));
        const img = nodo('img');
        img.src = imagen.src;
        img.alt = imagen.alt || 'Representación del trabajo';
        marco.append(img);
        if (dato(imagen.pie)) marco.append(nodo('figcaption', '', imagen.pie));
        return marco;
    }

    function imagenDiseno(grupo) {
        if (!grupo.diseno) return [];
        if (Array.isArray(grupo.diseno)) return grupo.diseno;
        if (grupo.diseno.src) return [grupo.diseno];
        const imagen = window.MVPlano3D?.capturarFicha?.(grupo.diseno);
        if (!imagen) return [];
        return Array.isArray(imagen) ? imagen : [imagen];
    }

    function tablaMateriales(materiales, datos) {
        const tabla = nodo('table', 'ficha-tabla');
        tabla.setAttribute('aria-label', 'Materiales y cantidades');
        const cabecera = nodo('thead');
        const filaCabecera = nodo('tr');
        for (const texto of ['Material', 'Cantidad', 'Precio/u.', 'Subtotal']) {
            const celda = nodo('th', '', texto);
            celda.scope = 'col';
            filaCabecera.append(celda);
        }
        cabecera.append(filaCabecera);
        tabla.append(cabecera);
        const cuerpo = nodo('tbody');
        for (const item of materiales) {
            const fila = nodo('tr');
            const nombre = nodo('td', '', item.nombre || 'Material');
            if (item.auxiliar) nombre.append(nodo('small', 'ficha-auxiliar', 'Auxiliar'));
            const cantidad = [num(item.cantidad), item.unidad].filter(Boolean).join(' ');
            fila.append(nombre, nodo('td', '', cantidad || 'Por definir'), nodo('td', '', money(item.precio, datos)), nodo('td', '', money(item.importe, datos)));
            cuerpo.append(fila);
        }
        tabla.append(cuerpo);
        return tabla;
    }

    function partida(item, datos, abierta) {
        const bloque = nodo('article', 'ficha-partida');
        const titulo = nodo('div', 'ficha-partida-titulo');
        titulo.append(nodo('h5', '', item.trabajo || item.nombre || 'Trabajo'), nodo('span', 'ficha-importe', money(item.total, datos)));
        bloque.append(titulo);
        const cantidad = Number.isFinite(item.cantidad) && item.cantidad > 0 ? [num(item.cantidad), item.unidad].filter(Boolean).join(' ')
            : item.pendiente ? 'Cantidad por completar' : '';
        const datosTrabajo = [item.etiqueta || item.superficieNombre, cantidad, (origenes[item.origen] || ''), plazo(item.diasTotales)].filter(Boolean);
        if (datosTrabajo.length) bloque.append(nodo('p', 'ficha-texto-secundario', [...new Set(datosTrabajo)].join(' · ')));
        const aviso = typeof item.pendiente === 'string' ? item.pendiente : item.pendiente ? 'Revisar cantidades o costos de este trabajo.' : '';
        if (aviso) bloque.append(nodo('p', 'ficha-alerta', aviso));
        const color = typeof item.acabado === 'string' && /^#[a-f\d]{6}$/i.test(item.acabado) ? item.acabado : null;
        const componentes = [['Acabado o material', item.material || (color ? '' : item.acabado)],
            ['Materiales', Number.isFinite(item.costoMateriales) ? money(item.costoMateriales, datos) : ''],
            ['Mano de obra', Number.isFinite(item.costoLabor) ? money(item.costoLabor, datos) : ''],
            ['Auxiliares incluidos', item.costoAuxiliares > 0 ? money(item.costoAuxiliares, datos) : '']];
        if ((item.materiales || []).length || componentes.some(([, valor]) => dato(valor)) || dato(item.nota) || color) {
            const detalle = nodo('details', 'ficha-partida-detalle');
            detalle.open = abierta;
            detalle.append(nodo('summary', '', (item.materiales || []).length ? 'Materiales, cantidades y costos' : 'Detalle del trabajo'));
            const datosComponentes = par(componentes);
            if (color) {
                const muestra = nodo('span', 'ficha-muestra-color');
                muestra.style.backgroundColor = color;
                muestra.setAttribute('aria-hidden', 'true');
                const valor = nodo('dd', '', color.toUpperCase());
                valor.prepend(muestra);
                datosComponentes.append(nodo('dt', '', 'Color de referencia'), valor);
            }
            if (datosComponentes.children.length) detalle.append(datosComponentes);
            if ((item.materiales || []).length) detalle.append(tablaMateriales(item.materiales, datos));
            if (dato(item.nota)) detalle.append(nodo('p', 'ficha-texto-secundario', item.nota));
            bloque.append(detalle);
        }
        return bloque;
    }

    function trabajosPorServicio(grupo, datos, abierta, hayDiseno) {
        const categorias = new Map();
        for (const item of grupo.partidas || []) {
            const nombre = item.servicio || 'Servicio por definir';
            if (!categorias.has(nombre)) categorias.set(nombre, []);
            categorias.get(nombre).push(item);
        }
        const secciones = [];
        for (const [nombre, trabajos] of categorias) {
            const bloque = nodo('div', 'ficha-servicio');
            if (!grupo.general || grupo.nombre !== nombre) bloque.append(nodo('h4', '', nombre));
            if (!hayDiseno) {
                const ref = window.MVFichaCotizacionImagenes?.servicio?.(trabajos[0]);
                const figura = captura(ref, 'ficha-captura-servicio');
                if (figura) bloque.append(figura);
            }
            for (const item of trabajos) bloque.append(partida(item, datos, abierta));
            secciones.push(bloque);
        }
        return secciones;
    }

    function agrupar(datos, abierta) {
        const ambientes = [];
        const generales = [];
        for (const grupo of datos.grupos || []) {
            const items = grupo.partidas || [];
            const esGeneral = grupo.general === true || ['general', 'sin-ambiente', 'por-definir', 'servicios'].includes(grupo.id) || /^trabajos generales|sin ambiente/i.test(grupo.nombre || '');
            const bloque = nodo('article', 'ficha-ambiente');
            const encabezado = nodo('div', 'ficha-ambiente-cabecera');
            const nombre = nodo('div');
            nombre.append(nodo('h3', '', grupo.nombre || 'Ambiente'));
            const ejes = [['Largo', grupo.largo], ['Ancho', grupo.ancho], ['Altura', grupo.alto]];
            const dimensiones = ejes.filter(([, valor]) => Number.isFinite(valor)).map(([etiqueta, valor]) => `${etiqueta} ${num(valor)} m`);
            const medidas = [Number.isFinite(grupo.area) ? `${num(grupo.area)} m² de piso` : '', ...dimensiones,
                !esGeneral && dimensiones.length !== ejes.length ? 'Medidas por completar' : ''].filter(Boolean).join(' · ');
            if (medidas) nombre.append(nodo('p', 'ficha-texto-secundario', medidas));
            encabezado.append(nombre);
            const total = items.reduce((valor, item) => Number.isFinite(item.total) ? (valor ?? 0) + item.total : valor, null);
            if (Number.isFinite(total)) encabezado.append(nodo('strong', 'ficha-importe', money(total, datos)));
            bloque.append(encabezado);
            const capturas = imagenDiseno(grupo).map(imagen => captura(imagen)).filter(Boolean);
            if (capturas.length) {
                const figuras = nodo('div', 'ficha-capturas');
                figuras.append(...capturas);
                bloque.append(figuras);
            }
            bloque.append(...trabajosPorServicio(grupo, datos, abierta, capturas.length > 0));
            if (!items.length && capturas.length) bloque.append(nodo('p', 'ficha-texto-secundario', 'Diseño incorporado como referencia. Trabajos por definir.'));
            (esGeneral ? generales : ambientes).push(bloque);
        }
        return [[ambientes, 'Ambientes y diseño', 'ambientes'], [generales, 'Servicios y trabajos generales', 'servicios']].flatMap(([contenido, nombre, clave]) => {
            if (!contenido.length) return [];
            const bloque = rotular(nodo('section'), nombre, clave);
            const grupos = nodo('div', 'ficha-grupos');
            grupos.append(...contenido);
            bloque.append(grupos);
            return [bloque];
        });
    }

    function etapas(datos) {
        const plan = datos.etapas;
        if (!plan || !(plan.primera?.length || plan.segunda?.length)) return null;
        const bloque = rotular(nodo('section', 'ficha-panel'), 'Plan por etapas', 'etapas');
        if (Number.isFinite(plan.monto)) bloque.append(nodo('p', 'ficha-texto-secundario', `Monto disponible para la primera etapa ${money(plan.monto, datos)}`));
        const lista = nodo('div', 'ficha-dupla');
        for (const [nombre, trabajos] of [['Primera etapa', plan.primera], ['Segunda etapa', plan.segunda]]) if (trabajos?.length) {
            const etapa = nodo('div');
            etapa.append(nodo('h4', '', nombre));
            const items = nodo('ul', 'ficha-etapa');
            for (const trabajo of trabajos) {
                const item = nodo('li');
                item.append(nodo('span', '', trabajo.nombre), nodo('strong', '', money(trabajo.precio, datos)));
                items.append(item);
            }
            etapa.append(items);
            lista.append(etapa);
        }
        bloque.append(lista);
        return bloque;
    }

    function pendientes(datos, editable) {
        const campos = datos.campos || [];
        const trabajos = datos.pendientes || [];
        const diferencias = editable ? datos.diferenciasDiseno || [] : [];
        const coincidencias = editable ? datos.coincidencias || [] : [];
        if (!campos.length && !trabajos.length && !diferencias.length && !coincidencias.length) return null;
        const bloque = rotular(nodo('section', 'ficha-panel'), 'Por revisar', 'pendientes');
        if (campos.length) {
            bloque.append(nodo('h4', '', 'Campos de la solicitud'));
            const lista = nodo('ul', 'ficha-lista-simple');
            for (const campo of campos) {
                const nombre = campo.etiqueta || 'Campo obligatorio';
                const item = nodo('li', '', [nombre, campo.mensaje].filter(Boolean).join(' · '));
                if (editable && seguros.test(campo.id || '')) {
                    const ir = nodo('button', 'ficha-accion-campo', 'Ir al campo');
                    ir.type = 'button';
                    ir.dataset.fichaCampo = campo.id;
                    ir.setAttribute('aria-label', `Ir a ${nombre}`);
                    item.append(ir);
                }
                lista.append(item);
            }
            bloque.append(lista);
        }
        if (trabajos.length) {
            bloque.append(nodo('h4', '', 'Partidas pendientes'));
            bloque.append(crearLista(trabajos.map(item => [item.ambiente, item.trabajo, item.causa].filter(Boolean).join(' · '))));
        }
        if (diferencias.length) {
            bloque.append(nodo('h4', '', 'Cambios del diseño por incorporar'));
            bloque.append(crearLista(diferencias.map(item => [item.ambiente || item.nombre, ...(item.cambios || [])].filter(Boolean).join(' · '))));
            const ir = nodo('button', 'ficha-accion-campo', 'Abrir el planificador 3D');
            ir.type = 'button';
            ir.dataset.fichaCampo = 'planificador-remodelacion';
            bloque.append(ir);
        }
        if (coincidencias.length) {
            bloque.append(nodo('h4', '', 'Partidas que pueden coincidir'));
            bloque.append(crearLista(coincidencias.map(item => [item.trabajo, item.otro].filter(Boolean).join(' · '))));
        }
        return bloque;
    }

    function documento(datos, editable = false) {
        const ficha = nodo('article', 'ficha-documento');
        const bloques = [cuenta(datos), contactoYProyecto(datos), observaciones(datos), ...agrupar(datos, !editable), etapas(datos), pendientes(datos, editable)].filter(Boolean);
        const indice = nodo('nav', 'ficha-indice');
        indice.setAttribute('aria-label', 'Secciones de la ficha');
        const destinos = { cuenta: 'Resumen', contacto: 'Contacto y proyecto', observaciones: 'Observaciones', ambientes: 'Ambientes',
            servicios: 'Servicios', etapas: 'Etapas', pendientes: 'Por revisar' };
        for (const bloque of bloques) {
            const seccion = bloque.dataset.fichaSeccion ? bloque : bloque.querySelector('[data-ficha-seccion]');
            const nombre = destinos[seccion?.dataset.fichaSeccion];
            if (!nombre) continue;
            const enlace = nodo('a', '', nombre);
            enlace.href = `#${seccion.id}`;
            indice.append(enlace);
        }
        ficha.append(cabecera(datos), indice, ...bloques);
        ficha.append(nodo('p', 'ficha-documento-pie', 'Importes y plazos referenciales, sujetos a la evaluación del proyecto.'));
        return ficha;
    }

    const dialogo = nodo('dialog', 'ficha-modal');
    dialogo.id = 'ficha-cotizacion';
    dialogo.setAttribute('aria-labelledby', 'ficha-titulo');
    const cabeceraModal = nodo('div', 'ficha-modal-cabecera');
    const titulo = nodo('h2', '', 'Revisar mi cotización');
    titulo.id = 'ficha-titulo';
    titulo.tabIndex = -1;
    function boton(texto, accion, clase) {
        const control = nodo('button', clase || 'ficha-boton', texto);
        control.type = 'button';
        control.dataset.fichaAccion = accion;
        return control;
    }

    const cerrarBtn = boton('×', 'cerrar', 'ficha-cerrar');
    cerrarBtn.setAttribute('aria-label', 'Cerrar revisión de cotización');
    cabeceraModal.append(titulo, cerrarBtn);
    const contenido = nodo('div', 'ficha-modal-contenido');
    const acciones = nodo('div', 'ficha-modal-acciones');
    const estado = nodo('p', 'ficha-modal-estado');
    estado.setAttribute('role', 'status');
    const botones = nodo('div', 'ficha-modal-botones');
    botones.append(boton('Guardar PDF', 'imprimir'), boton('Descargar ficha', 'descargar'),
        boton('Descargar ficha y abrir WhatsApp', 'whatsapp', 'ficha-boton ficha-boton-primario'));
    acciones.append(estado, botones);
    dialogo.append(cabeceraModal, contenido, acciones);
    document.body.append(dialogo);

    let disparadorAnterior;
    let devolverFoco = true;
    let vistaAntesDeImprimir = null;

    function abrir(disparador = document.activeElement) {
        const datos = window.MVCotizacion?.ficha?.();
        if (!datos) return false;
        if ([...document.querySelectorAll('dialog[open]')].some(activo => activo !== dialogo)) return false;
        if (!dialogo.open) disparadorAnterior = disparador;
        estado.replaceChildren();
        contenido.replaceChildren(documento(datos, true));
        if (!dialogo.open) dialogo.showModal();
        contenido.scrollTop = 0;
        titulo.focus({ preventScroll: true });
        return true;
    }

    function cerrar(regresar = true) {
        if (!dialogo.open) return;
        devolverFoco = regresar;
        dialogo.close();
    }

    function html(datos = window.MVCotizacion?.ficha?.()) {
        if (!datos) return '';
        const ficha = documento(datos);
        return `<!doctype html><html lang="es-PE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"><title>Solicitud de cotización · MV Arquitectura</title><style>${estilosDocumento}</style></head><body class="ficha-exportada">${ficha.outerHTML}</body></html>`;
    }

    function descargar(datos = window.MVCotizacion?.ficha?.()) {
        const pagina = html(datos);
        if (!pagina) return false;
        const referencia = (datos.referencia || '').toString().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 45);
        const enlace = nodo('a');
        const url = URL.createObjectURL(new Blob([pagina], { type: 'text/html;charset=utf-8' }));
        enlace.href = url;
        enlace.download = `MV-Cotizacion${referencia ? `-${referencia}` : ''}.html`;
        enlace.hidden = true;
        document.body.append(enlace);
        enlace.click();
        enlace.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 20000);
        return true;
    }

    function imprimir() {
        if (!dialogo.open && !abrir()) return false;
        const datos = window.MVCotizacion?.ficha?.();
        if (!datos || vistaAntesDeImprimir) return false;
        vistaAntesDeImprimir = { nodos: [...contenido.childNodes], posicion: contenido.scrollTop };
        contenido.replaceChildren(documento(datos));
        document.body.classList.add('ficha-imprimiendo');
        window.print();
        return true;
    }

    function whatsapp() {
        const api = window.MVCotizacion;
        const envio = api?.prepararEnvio?.();
        if (envio?.campos?.length) {
            cerrar(false);
            api.abrirCampo?.(envio.campos[0].id);
            return;
        }
        if (!envio?.ok || !envio.url) {
            estado.textContent = 'Revisa los datos de la solicitud antes de abrir WhatsApp.';
            return;
        }
        if (!descargar(envio.ficha)) return;
        const enlace = nodo('a', '', 'Abrir WhatsApp');
        enlace.href = envio.url;
        enlace.target = '_blank';
        enlace.rel = 'noopener noreferrer';
        estado.replaceChildren(document.createTextNode('Adjunta la ficha descargada a la conversación. '), enlace);
        window.open(envio.url, '_blank', 'noopener,noreferrer');
    }

    dialogo.addEventListener('close', () => {
        contenido.replaceChildren();
        estado.replaceChildren();
        const origen = disparadorAnterior;
        disparadorAnterior = null;
        if (devolverFoco) (origen?.isConnected && origen.getClientRects().length ? origen : document.querySelector('[data-ficha-abrir]'))?.focus({ preventScroll: true });
        devolverFoco = true;
    });
    dialogo.addEventListener('click', evento => {
        const seccion = evento.target.closest('.ficha-indice a');
        if (seccion) {
            evento.preventDefault();
            const destino = document.getElementById(seccion.getAttribute('href').slice(1));
            if (!destino) return;
            destino.scrollIntoView({ block: 'start' });
            destino.tabIndex = -1;
            destino.focus({ preventScroll: true });
            return;
        }
        const botonCampo = evento.target.closest('[data-ficha-campo]');
        if (botonCampo) {
            cerrar(false);
            const id = botonCampo.dataset.fichaCampo;
            if (window.MVCotizacion?.abrirCampo) window.MVCotizacion.abrirCampo(id);
            else document.getElementById(id)?.focus();
            return;
        }
        const accion = evento.target.closest('[data-ficha-accion]')?.dataset.fichaAccion;
        if (accion === 'cerrar') cerrar();
        if (accion === 'descargar' && descargar()) estado.textContent = 'La ficha está lista para adjuntar o abrir en tu navegador.';
        if (accion === 'imprimir') imprimir();
        if (accion === 'whatsapp') whatsapp();
    });
    window.addEventListener('afterprint', () => {
        document.body.classList.remove('ficha-imprimiendo');
        if (dialogo.open && vistaAntesDeImprimir) {
            contenido.replaceChildren(...vistaAntesDeImprimir.nodos);
            contenido.scrollTop = vistaAntesDeImprimir.posicion;
        }
        vistaAntesDeImprimir = null;
    });
    document.addEventListener('click', evento => {
        const disparador = evento.target.closest('[data-ficha-abrir]');
        if (!disparador) return;
        evento.preventDefault();
        abrir(disparador);
    });

    window.MVFichaCotizacion = { abrir, cerrar, descargar, html, imprimir };
})();
