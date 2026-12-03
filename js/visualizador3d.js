(() => {
    'use strict';
    const panel = document.getElementById('visualizador-3d');
    if (!panel) return;

    const $ = id => document.getElementById(id);
    const svg = $('visual3d-escena');
    const textoEstado = $('visual3d-estado');
    const almacen = 'mv-diseno-ambientes-v2';
    const MAX_HABITACIONES = 5;
    const MAX_ELEMENTOS = 32;
    const limitar = (n, a, b) => Math.max(a, Math.min(b, n));
    const redondear = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
    const fmt = n => Number(n).toLocaleString('es-PE', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
    const numero = v => v !== '' && Number.isFinite(Number(v)) ? Number(v) : null;
    const clonar = data => JSON.parse(JSON.stringify(data));

    const modelos = {
        bano: { categoria: 'Baño', largo: 3, ancho: 2.5, alto: 2.4, objetos: ['lavabo', 'inodoro', 'ducha', 'espejo', 'puerta', 'ventana'] },
        cocina: { categoria: 'Cocina', largo: 4, ancho: 3.2, alto: 2.6, objetos: ['encimera', 'mesa', 'silla', 'ventana', 'puerta'] },
        dormitorio: { categoria: 'Dormitorio', largo: 4.5, ancho: 3.6, alto: 2.6, objetos: ['cama', 'armario', 'mesa', 'lampara', 'ventana', 'puerta'] },
        personalizado: { categoria: 'Otro ambiente', largo: 3, ancho: 3, alto: 2.4, objetos: [] }
    };
    const describirModelo = ({ categoria,largo,ancho,alto }) => ({ categoria,largo,ancho,alto });
    const catalogo = {
        cama: { nombre: 'Cama', ancho: 1.65, fondo: 1.95, alto: .91, clase: 'cama' },
        sofa: { nombre: 'Sofá', ancho: 1.75, fondo: .75, alto: .74, clase: 'mueble' },
        mesa: { nombre: 'Mesa', ancho: 1.1, fondo: .65, alto: .8, clase: 'mueble' },
        armario: { nombre: 'Armario', ancho: 1.15, fondo: .58, alto: 1.9, clase: 'mueble' },
        encimera: { nombre: 'Mueble de cocina', ancho: 1.5, fondo: .6, alto: 1.05, clase: 'mueble' },
        lavabo: { nombre: 'Lavatorio', ancho: .65, fondo: .52, alto: 1.01, clase: 'mueble' },
        inodoro: { nombre: 'Inodoro', ancho: .47, fondo: .73, alto: .77, clase: 'mueble' },
        ducha: { nombre: 'Ducha', ancho: .9, fondo: .9, alto: 1.7, clase: 'vidrio' },
        planta: { nombre: 'Planta decorativa', ancho: .61, fondo: .55, alto: .9, clase: 'planta' },
        lampara: { nombre: 'Lámpara de pie', ancho: .5, fondo: .4, alto: 1.49, clase: 'lampara' },
        puerta: { nombre: 'Puerta', ancho: .85, fondo: .06, alto: 2.05, base: 0, clase: 'puerta', grupo: 'pared', abertura: true },
        ventana: { nombre: 'Ventana', ancho: 1.2, fondo: .08, alto: 1.05, base: .86, clase: 'ventana', grupo: 'pared', abertura: true },
        silla: { nombre: 'Silla', ancho: .47, fondo: .49, alto: .86, clase: 'mueble', grupo: 'piso' },
        escritorio: { nombre: 'Escritorio', ancho: 1.20, fondo: .60, alto: .79, clase: 'mueble' },
        espejo: { nombre: 'Espejo', ancho: .65, fondo: .035, alto: .85, base: 1.10, clase: 'ventana', grupo: 'pared' },
        repisa: { nombre: 'Repisa de pared', ancho: .80, fondo: .24, alto: .18, base: 1.45, clase: 'mueble', grupo: 'pared' },
        cuadro: { nombre: 'Cuadro decorativo', ancho: .55, fondo: .035, alto: .55, base: 1.1, clase: 'mueble', grupo: 'pared' },
        estanteria: { nombre: 'Estantería', ancho: .90, fondo: .32, alto: 1.65, clase: 'mueble' },
        mampara: { nombre: 'Mampara', ancho: 1.50, fondo: .08, alto: 2.05, base: 0, clase: 'ventana', grupo: 'pared', abertura: true },
        division: { nombre: 'División ligera', ancho: 1.5, fondo: .10, alto: 2.15, clase: 'mueble' },
        luminaria: { nombre: 'Luminaria de techo', ancho: .34, fondo: .34, alto: .15, clase: 'lampara', grupo: 'techo' },
        'punto-luz': { nombre: 'Punto de iluminación', ancho: .18, fondo: .18, alto: .08, clase: 'lampara', grupo: 'techo' },
        tomacorriente: { nombre: 'Tomacorriente', ancho: .13, fondo: .04, alto: .08, base: .30, clase: 'ceramica', grupo: 'pared' },
        interruptor: { nombre: 'Interruptor', ancho: .10, fondo: .04, alto: .12, base: 1.1, clase: 'ceramica', grupo: 'pared' }
    };
    const comunes = ['puerta', 'ventana', 'mampara', 'division', 'luminaria', 'punto-luz', 'tomacorriente', 'interruptor'];
    const opcionesCategoria = {
        'Baño': ['lavabo', 'inodoro', 'ducha', 'espejo', 'repisa', 'planta', ...comunes],
        'Cocina': ['encimera', 'mesa', 'silla', 'armario', 'estanteria', 'repisa', 'planta', ...comunes],
        'Dormitorio': ['cama', 'armario', 'mesa', 'escritorio', 'silla', 'lampara', 'espejo', 'cuadro', 'estanteria', 'planta', ...comunes],
        'Sala': ['sofa', 'mesa', 'silla', 'armario', 'lampara', 'cuadro', 'repisa', 'estanteria', 'planta', ...comunes],
        'Oficina': ['escritorio', 'silla', 'mesa', 'armario', 'sofa', 'repisa', 'estanteria', 'planta', ...comunes],
        'Otro ambiente': Object.keys(catalogo)
    };
    let correlativo = 0;
    const nuevoId = () => String(++correlativo);
    const posicion = (tipo, indice = 0) => {
        if (tipo === 'puerta') return { x: .62, z: 0 };
        if (tipo === 'ventana') return { x: 0, z: .42 };
        const muestras = [[.45, .58], [.27, .22], [.72, .24], [.73, .7], [.25, .72]];
        const [x, z] = muestras[indice % muestras.length];
        return { x, z };
    };
    const planosModelo = {
        'Baño': { lavabo:[.24,.66,0], inodoro:[.65,.76,0], ducha:[.21,.22,0], espejo:[0,.64,0], puerta:[.80,0,0], ventana:[0,.15,0] },
        'Cocina': { encimera:[.26,.19,0], mesa:[.69,.68,0], silla:[.69,.91,0], ventana:[0,.58,0], puerta:[.79,0,0] },
        'Dormitorio': { cama:[.44,.63,0], armario:[.79,.15,0], mesa:[.77,.65,0], lampara:[.79,.84,0], ventana:[0,.54,0], puerta:[.8,0,0] }
    };
    const superficies = { piso: 'Piso', fondo: 'Pared del fondo', lateral: 'Pared lateral izquierda', frente: 'Pared del frente', derecha: 'Pared lateral derecha', techo: 'Techo' };
    const paredes = ['fondo', 'lateral', 'frente', 'derecha'];
    const enPared = tipo => catalogo[tipo]?.grupo === 'pared';
    const enTecho = tipo => catalogo[tipo]?.grupo === 'techo';
    const apliques = new Set(['ventana', 'espejo', 'cuadro', 'tomacorriente', 'interruptor']);
    const conectanLuz = (a,b) => (a==='luminaria' && b==='punto-luz') || (a==='punto-luz' && b==='luminaria');
    const ladoMuro = o => paredes.includes(o.muro) ? o.muro : (o.tipo === 'puerta' ? 'fondo' : 'lateral');
    const ejeMuro = muro => muro === 'fondo' || muro === 'frente' ? 'x' : 'z';
    const dimensiones = o => ({
        ancho: o.ancho ?? catalogo[o.tipo].ancho,
        fondo: o.fondo ?? catalogo[o.tipo].fondo,
        alto: o.alto ?? catalogo[o.tipo].alto
    });
    const largoMuro = (o,h) => ejeMuro(ladoMuro(o)) === 'x' ? h.ancho : h.largo;
    const coordenadaMuro = o => o[ejeMuro(ladoMuro(o))];
    const giroNormalizado = n => ((Math.round(n)%360)+360)%360;
    const anguloObjeto = o => giroNormalizado(Number(o.giro)||0);
    function puntoMuro(muro, distancia, espacio, ancho, largo) {
        if (muro === 'fondo') return [distancia, espacio];
        if (muro === 'frente') return [distancia, largo-espacio];
        if (muro === 'lateral') return [espacio, distancia];
        return [ancho-espacio, distancia];
    }
    function baseObjeto(o, h) {
        const { alto } = dimensiones(o);
        if (enTecho(o.tipo)) return h.alto - alto;
        if (!enPared(o.tipo)) return 0;
        return Math.max(0, Math.min(catalogo[o.tipo].base, h.alto - alto - .04));
    }
    function posicionModelo(categoria,tipo,indice) {
        const p=planosModelo[categoria]?.[tipo];
        return p?{x:p[0],z:p[1],giro:p[2]}:{...posicion(tipo,indice),giro:0};
    }
    function dimensionesObjeto(o) {
        const t=dimensiones(o), ang=anguloObjeto(o)*Math.PI/180;
        return {ancho:Math.abs(t.ancho*Math.cos(ang))+Math.abs(t.fondo*Math.sin(ang)),
                fondo:Math.abs(t.ancho*Math.sin(ang))+Math.abs(t.fondo*Math.cos(ang))};
    }
    function verticesObjeto(o,h) {
        const t=dimensiones(o), a=t.ancho/2, b=t.fondo/2;
        const ang=anguloObjeto(o)*Math.PI/180, co=Math.cos(ang),si=Math.sin(ang);
        const cx=o.x*h.ancho,cz=o.z*h.largo;
        return [[-a,-b],[a,-b],[a,b],[-a,b]].map(([x,z])=>[cx+x*co-z*si,cz+x*si+z*co]);
    }
    function colisionPoligonos(A,B) {
        for(const pol of [A,B]) for(let i=0;i<pol.length;i++) {
            const p=pol[i],q=pol[(i+1)%pol.length],ax=-(q[1]-p[1]),az=q[0]-p[0];
            const x=A.map(v=>v[0]*ax+v[1]*az),y=B.map(v=>v[0]*ax+v[1]*az);
            if(Math.max(...x)<=Math.min(...y)+1e-5 || Math.max(...y)<=Math.min(...x)+1e-5) return false;
        }
        return true;
    }
    function zonaObjeto(o, h) {
        if (!enPared(o.tipo)) return verticesObjeto(o,h);
        const centro = coordenadaMuro(o)*largoMuro(o,h);
        const { ancho, fondo } = dimensiones(o);
        const izquierda = centro-ancho/2, derecha = centro+ancho/2;
        const muro = ladoMuro(o);
        // A door reserves its walking area and the quarter circle swept by its leaf.
        if (o.tipo === 'puerta') {
            const arco = Array.from({length: 10}, (_, i) => {
                const angulo = i*Math.PI/18;
                return puntoMuro(muro, izquierda+ancho*Math.cos(angulo), ancho*Math.sin(angulo), h.ancho, h.largo);
            });
            return [puntoMuro(muro,izquierda,0,h.ancho,h.largo), ...arco];
        }
        const profundidad = o.tipo === 'mampara' ? .55 : fondo;
        return [[izquierda,0],[derecha,0],[derecha,profundidad],[izquierda,profundidad]]
            .map(([d,p])=>puntoMuro(muro,d,p,h.ancho,h.largo));
    }
    function compartenEspacio(a,b) {
        if (a.id===b.id || conectanLuz(a.tipo,b.tipo)) return false;
        if (!apliques.has(a.tipo) && !apliques.has(b.tipo)) return true;
        return enPared(a.tipo) && enPared(b.tipo) && ladoMuro(a)===ladoMuro(b);
    }
    function conflicto(obj,h,otros=h.objetos) {
        const { ancho, alto } = dimensiones(obj);
        const base = baseObjeto(obj,h);
        if (base < -.0001 || base+alto > h.alto+.0001) return { limite: true };
        if (enPared(obj.tipo)) {
            const longitud = largoMuro(obj,h);
            const centro = coordenadaMuro(obj)*longitud;
            if (centro-ancho/2 < -.0001 || centro+ancho/2 > longitud+.0001) return { limite: true };
        }
        const pol = zonaObjeto(obj,h);
        if (pol.some(([x,z]) => x<-.0001 || x>h.ancho+.0001 || z<-.0001 || z>h.largo+.0001)) return { limite: true };
        const bloqueador = otros.find(o => {
            if (!compartenEspacio(obj,o)) return false;
            const baseOtro = baseObjeto(o,h);
            if (base >= baseOtro+dimensiones(o).alto-.0001 || baseOtro >= base+alto-.0001) return false;
            return colisionPoligonos(pol, zonaObjeto(o,h));
        });
        return bloqueador ? { objeto: bloqueador } : null;
    }
    const hayChoque = (obj,h,otros) => Boolean(conflicto(obj,h,otros));
    function ubicarSinChoques(obj,h,otros) {
        const origen={x:obj.x,z:obj.z};
        const revisa=(x,z)=>{
            const [cx,cz] = enPared(obj.tipo) ? puntoMuro(ladoMuro(obj), ejeMuro(ladoMuro(obj)) === 'x' ? x : z,0,1,1) : [x,z];
            const candidato={...obj,x:cx,z:cz};
            if(!hayChoque(candidato,h,otros)){obj.x=candidato.x;obj.z=candidato.z;return true;}
            return false;
        };
        if(revisa(origen.x,origen.z))return true;
        if (enPared(obj.tipo)) {
            const eje = ejeMuro(ladoMuro(obj));
            const margen = dimensiones(obj).ancho/(2*largoMuro(obj,h));
            if (margen > .5) return false;
            const centros = Array.from({length: 101}, (_, i) => limitar(i/100,margen,1-margen));
            centros.sort((a,b) => Math.abs(a-origen[eje])-Math.abs(b-origen[eje]));
            return centros.some(centro => revisa(eje === 'x' ? centro : origen.x, eje === 'z' ? centro : origen.z));
        }
        const posiciones=[];
        for (const metros of [.15,.30,.50,.75,1,1.5,2]) for(let grado=0;grado<360;grado+=20) {
            const angulo=grado*Math.PI/180;
            posiciones.push([origen.x+metros*Math.cos(angulo)/h.ancho,origen.z+metros*Math.sin(angulo)/h.largo]);
        }
        const anillos=[.10,.20,.35,.50,.75,1.0];
        for(const radio of anillos) for(let grado=0;grado<360;grado+=20){
            const a=grado*Math.PI/180;
            posiciones.push([origen.x+radio*Math.cos(a),origen.z+radio*Math.sin(a)]);
        }
        for(let x=.1;x<=.9;x+=.1)for(let z=.1;z<=.9;z+=.1)posiciones.push([x,z]);
        const distancia = ([x,z]) => ((x-origen.x)*h.ancho)**2+((z-origen.z)*h.largo)**2;
        posiciones.sort((a,b)=>distancia(a)-distancia(b));
        for(const [x,z] of posiciones){if(x>=0&&x<=1&&z>=0&&z<=1&&revisa(redondear(x,4),redondear(z,4)))return true;}
        return false;
    }
    function distribuirObjetos(h) {
        const orden=[...h.objetos].sort((a,b)=>(enPared(a.tipo)?0:1)-(enPared(b.tipo)?0:1));
        const colocados=[];
        for(const o of orden){if(!ubicarSinChoques(o,h,colocados))return false;colocados.push(o);}
        return true;
    }
    const crearHabitacion = (modelo = modelos.personalizado, indice = 0, generarId = nuevoId) => ({
        id: generarId(), nombre: `${modelo.categoria === 'Otro ambiente' ? 'Ambiente' : modelo.categoria} ${indice + 1}`,
        categoria: modelo.categoria, largo: modelo.largo, ancho: modelo.ancho, alto: modelo.alto,
        editado: false, pared: 'original',
        objetos: modelo.objetos.map((tipo, i) => ({ id: generarId(), tipo, ...posicionModelo(modelo.categoria, tipo, i) }))
    });
    let habitaciones = [crearHabitacion()];
    let activa = habitaciones[0].id;
    let seleccionado = null;
    let superficie = null;
    let preferencias = { orientacion: 0, vista: '3d', zoom: 1 };
    let planoAplicado = false;
    let historia = [];
    let futuro = [];
    let arrastre = null;
    const escalas = new WeakMap();
    let objetoConflictivo = null;
    let idAviso;
    let ultimoAviso = { mensaje: '', momento: 0 };
    let ultimaIncidencia = null;
    const actual = () => habitaciones.find(h => h.id === activa) || habitaciones[0];

    function guardar() {
        try {
            localStorage.setItem(almacen, JSON.stringify({ v: 3, fecha: Date.now(), habitaciones, activa, preferencias }));
            return true;
        } catch { return false; }
    }
    const captura = () => clonar({ habitaciones, activa, seleccionado, superficie });
    function antesDeCambiar() {
        historia.push(captura());
        if (historia.length > 20) historia.shift();
        futuro = [];
    }
    function actualizarHistorial() {
        $('visual3d-deshacer').disabled = !historia.length;
        document.querySelectorAll('[data-visual-deshacer]').forEach(b => b.disabled = !historia.length);
        document.querySelectorAll('[data-visual-rehacer]').forEach(b => b.disabled = !futuro.length);
    }
    function avisar(mensaje, impedimento, motivo, datos = {}) {
        const ahora = Date.now();
        if (arrastre?.avisos.has(mensaje)) return;
        if (ultimoAviso.mensaje === mensaje && ultimoAviso.ambienteId === activa && ultimoAviso.objetoId === seleccionado && ahora-ultimoAviso.momento < 1600) return;
        arrastre?.avisos.add(mensaje);
        ultimoAviso = { mensaje, momento: ahora, ambienteId: activa, objetoId: seleccionado };
        if (motivo) {
            ultimaIncidencia = { ...ultimoAviso, motivo, ...datos,
                bloqueoId: impedimento?.id ?? null };
            panel.dispatchEvent(new CustomEvent('mv:plano-aviso', { detail: { ...ultimaIncidencia }, bubbles: true }));
        }
        if (textoEstado) textoEstado.textContent = mensaje;
        const avisos = [$('visual3d-toast'), $('visual3d-modal-toast')].filter(Boolean);
        avisos.forEach(aviso => { aviso.textContent = mensaje; aviso.hidden = false; });
        resaltarConflicto(impedimento?.id ?? null);
        clearTimeout(idAviso);
        idAviso = setTimeout(() => {
            avisos.forEach(aviso => { aviso.hidden = true; aviso.textContent = ''; });
            resaltarConflicto(null);
        }, 3100);
    }
    function resaltarConflicto(id) {
        objetoConflictivo = id;
        document.querySelectorAll('.visual3d-objeto-conflicto').forEach(grupo=>grupo.classList.remove('visual3d-objeto-conflicto'));
        if (id) document.querySelectorAll(`[data-objeto="${id}"]`).forEach(grupo=>grupo.classList.add('visual3d-objeto-conflicto'));
    }
    function cambiar(mensaje) {
        planoAplicado = false;
        guardar();
        actualizar();
        if (mensaje) avisar(mensaje);
    }
    const resumenProyecto = () => {
        let area = 0, paredesBrutas = 0, huecos = 0;
        const lista = habitaciones.map(h => {
            const superficie = redondear(h.largo * h.ancho);
            const paredes = redondear(2 * (h.largo + h.ancho) * h.alto);
            const aperturas = h.objetos.reduce((suma, o) => suma + (catalogo[o.tipo].abertura && !o.referenciaPropuesta ? dimensiones(o).ancho * dimensiones(o).alto : 0), 0);
            area += superficie; paredesBrutas += paredes; huecos += aperturas;
            return { id: h.id, nombre: h.nombre, categoria: h.categoria, largo: h.largo, ancho: h.ancho, alto: h.alto, area: superficie,
                perimetro: redondear(2 * (h.largo + h.ancho)), aberturas: redondear(aperturas) };
        });
        return { habitaciones: lista, area: redondear(area), paredesBrutas: redondear(paredesBrutas), aberturas: redondear(huecos) };
    };
    function revisarHabitaciones(entrada) {
        if (!Array.isArray(entrada) || !entrada.length || entrada.length > MAX_HABITACIONES) return false;
        return entrada.every(h => typeof h.id === 'string' && /^\d{1,9}$/.test(h.id) && typeof h.nombre === 'string' && h.nombre.length <= 32
            && Object.prototype.hasOwnProperty.call(opcionesCategoria, h.categoria)
            && [[h.largo,.5,30],[h.ancho,.5,30],[h.alto,1.5,10]].every(([v,min,max]) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max)
            && (h.pared === undefined || Object.prototype.hasOwnProperty.call(coloresPared,h.pared))
            && Array.isArray(h.objetos) && h.objetos.length <= MAX_ELEMENTOS
            && h.objetos.every(o => typeof o.id === 'string' && /^\d{1,9}$/.test(o.id) && Object.hasOwn(catalogo,o.tipo) && (!o.muro || (enPared(o.tipo) && paredes.includes(o.muro))) && (o.giro===undefined || (Number.isInteger(o.giro) && o.giro>=0 && o.giro<360)) && [o.x,o.z].every(v => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1)));
    }

    const coloresPared = {
        original: { nombre: 'Original', base: '#dce8f7', lateral: '#c6d7ed' },
        blanco: { nombre: 'Blanco', base: '#f6f6f0', lateral: '#deded8' },
        arena: { nombre: 'Arena', base: '#ead8bd', lateral: '#cebea7' },
        azul: { nombre: 'Azul suave', base: '#bfd6e6', lateral: '#a3bdcf' },
        salvia: { nombre: 'Verde salvia', base: '#cbd9c7', lateral: '#a9c3a6' },
        terracota: { nombre: 'Terracota', base: '#e6b6a1', lateral: '#c99882' }
    };
    const escenaAmpliada = $('visual3d-escena-ampliada');
    const modal = $('visual3d-modal');
    let desplazamientoVista = {x:0,y:0};
    let arrastreVista = null;

    const pt = ps => ps.map(p => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
    const poligono = (ps, clase, attrs='') => `<polygon class="${clase}" points="${pt(ps)}" ${attrs}/>`;
    const segmento = (a,b,clase='visual3d-grid-line') => `<line class="${clase}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
    const camaras = [
        { rotacion: [1,0,0,1], muros: ['fondo','lateral'] },
        { rotacion: [0,-1,1,0], muros: ['lateral','frente'] },
        { rotacion: [-1,0,0,-1], muros: ['frente','derecha'] },
        { rotacion: [0,1,-1,0], muros: ['derecha','fondo'] }
    ];
    const tonos = { ceramico: '#dbcbbb', porcelanato: '#dddcd4', laminado: '#c69d77', vinilico: '#a7a9ab', revestimiento: '#d5dce2' };
    const colorSeguro = color => {
        if (typeof color!=='string') return;
        if (/^#[0-9a-f]{6}$/i.test(color)) return color;
        if (Object.hasOwn(coloresPared,color)) return coloresPared[color].base;
    };
    const titulosCota = { ancho:'Ancho', largo:'Largo', alto:'Altura' };
    const etiquetaCota = (eje, valor) => `${titulosCota[eje]} ${fmt(valor)} m`;
    const anchoEtiqueta = (eje, valor) => Math.max(83,etiquetaCota(eje,valor).length*6.6+14);

    function separarEtiquetas(cotas, radio) {
        const cajas = cotas.map(({ extremo:[,p],dx,dy }) => ({ x:p.x+dx, y:p.y+dy, a:radio+3, b:radio+3 }));
        function encaja(x,y,a,b) {
            return cajas.every(caja => Math.abs(x-caja.x)>a+caja.a || Math.abs(y-caja.y)>b+caja.b);
        }
        const ajustes = [
            [0,0],[-14,0],[14,0],[-25,0],[25,0],[0,27],[0,-27],[-36,0],[36,0],
            [-20,26],[20,26],[-20,-26],[20,-26],[-55,0],[55,0],[0,52],[0,-52],[-75,0],[75,0],[0,78],[0,-78]
        ];
        for (const { eje,longitud,posicion } of cotas) {
            const a = anchoEtiqueta(eje,longitud)/2;
            const b = 13;
            const [dx,dy] = ajustes.find(([dx,dy])=>encaja(posicion.x+dx,posicion.y+dy,a,b))
                || [0, Math.max(...cajas.map(caja=>caja.y+caja.b))+b+8-posicion.y];
            posicion.x += dx;
            posicion.y += dy;
            cajas.push({ ...posicion,a,b });
        }
    }

    function dibujarEscena(escena, esAmpliada=false, ficha=null) {
        const h = ficha || actual();
        const vista = ficha ? '3d' : preferencias.vista;
        const objetoActivo = ficha ? null : seleccionado;
        const superficieActiva = ficha ? null : superficie;
        const w=h.ancho, l=h.largo, altura=h.alto;
        const plana = vista === 'planta' || vista === 'techo';
        const vistaTecho = vista === 'techo';
        const { rotacion: [ux,uz,vx,vz], muros } = camaras[ficha ? ficha.orientacion : preferencias.orientacion];
        const s = plana ? Math.min(82, 325/Math.max(w,l)) : Math.min(76, 355/(.866*(w+l)), 150/altura, 365/(w+l));
        const a = plana ? s*ux : s*.8660254*(ux-vx);
        const b = plana ? s*uz : s*.8660254*(uz-vz);
        const c = plana ? s*vx : s*.5*(ux+vx);
        const d = plana ? s*vz : s*.5*(uz+vz);
        const sz = plana ? 0 : s;
        const proyectar=(x,y,z)=>({
            x:340+a*(x-w/2)+b*(z-l/2),
            y:199+c*(x-w/2)+d*(z-l/2)-y*sz,
            profundidad:(ux+vx)*x+(uz+vz)*z+(plana?4:1)*y
        });
        if (!ficha) escalas.set(escena,{a,b,c,d,sz});
        const compacta=!ficha && escena.getBoundingClientRect().width<330;
        const radioCota = compacta?15:10;
        const factor=esAmpliada?preferencias.zoom:1;
        const esquinas = [[0,0],[w,0],[w,l],[0,l]];
        const piso = esquinas.map(([x,z])=>proyectar(x,0,z));
        const techo = esquinas.map(([x,z])=>proyectar(x,altura,z));
        const bordes = paredes.map(muro => {
            const longitud = ejeMuro(muro) === 'x' ? w : l;
            const extremos = [0,longitud].map(n => puntoMuro(muro,n,0,w,l));
            return { muro, longitud, extremos, extremo: extremos.map(([x,z])=>proyectar(x,0,z)) };
        });
        const extremosAlto = esquinas.reduce((izquierda, [x,z]) => proyectar(x,0,z).x<proyectar(...izquierda).x ? [x,0,z] : izquierda, [0,0,0]);
        const [ix,,iz] = extremosAlto;
        const bordesCota = bordes.filter(({muro})=>!muros.includes(muro)).map(({muro, longitud, extremo}) => {
            const eje = ejeMuro(muro) === 'x' ? 'ancho' : 'largo';
            const [p,q] = extremo;
            const medio = { x:(p.x+q.x)/2, y:(p.y+q.y)/2 };
            const lado = medio.x < 340 ? -1 : 1;
            const dx = plana ? (Math.abs(p.x-q.x)<1 ? lado*34 : 0) : lado*25;
            const dy = plana ? (Math.abs(p.y-q.y)<1 ? (medio.y<199?-34:34) : 0) : 23;
            const posicion = { x:medio.x+dx+(plana&&dx ? lado*47 : 0), y:medio.y+dy+(plana&&dx ? 0 : (dy<0?-20:20)) };
            return { eje, longitud, extremo, dx, dy, posicion };
        });
        if (!plana) {
            const extremo = [proyectar(ix,0,iz),proyectar(ix,altura,iz)];
            bordesCota.push({ eje:'alto', longitud:altura, extremo, dx:-41, dy:0, posicion:{
                x:extremo[0].x-91,
                y:(extremo[0].y+extremo[1].y)/2
            } });
        }
        if (ficha) {
            for (let i = bordesCota.length - 1; i >= 0; i--) {
                if (ficha.medidasEjemplo.includes(bordesCota[i].eje)) bordesCota.splice(i, 1);
            }
        }
        separarEtiquetas(bordesCota,radioCota);
        const puntosLimite=[...piso,...techo];
        bordesCota.forEach(({eje,longitud,extremo,dx,dy,posicion})=>{
            extremo.forEach(p=>puntosLimite.push({x:p.x+dx-16,y:p.y+dy-16},{x:p.x+dx+16,y:p.y+dy+16}));
            const mitad = anchoEtiqueta(eje,longitud)/2;
            puntosLimite.push({x:posicion.x-mitad,y:posicion.y-13},{x:posicion.x+mitad,y:posicion.y+13});
        });
        const minX=Math.min(...puntosLimite.map(p=>p.x)),maxX=Math.max(...puntosLimite.map(p=>p.x));
        const minY=Math.min(...puntosLimite.map(p=>p.y)),maxY=Math.max(...puntosLimite.map(p=>p.y));
        const baseW=Math.max(430,maxX-minX+30),baseH=Math.max(278,maxY-minY+28);
        const vw=baseW/factor,vh=baseH/factor;
        const centroX=(maxX+minX)/2,centroY=(maxY+minY)/2;
        escena.setAttribute('viewBox',`${centroX-vw/2+(esAmpliada?desplazamientoVista.x:0)} ${centroY-vh/2+(esAmpliada?desplazamientoVista.y:0)} ${vw} ${vh}`);
        const colores = coloresPared[h.pared]||coloresPared.original;
        function caraSuperficie(id, puntos, clase, relleno, trazos='') {
            const acabado = h.acabados?.[id];
            const tono = Object.hasOwn(tonos,acabado?.patron) ? tonos[acabado.patron] : '';
            const color = colorSeguro(acabado?.color)||tono||relleno;
            const estado = id===superficieActiva ? ' visual3d-superficie-activa' : '';
            return `<g class="visual3d-superficie${estado}" role="button" tabindex="0" data-superficie="${id}" aria-label="${superficies[id]}" aria-pressed="${id===superficieActiva}"><title>${superficies[id]}</title>${poligono(puntos,clase,color ? `style="fill:${color}"` : '')}${trazos}</g>`;
        }
        const planoId = vistaTecho ? 'techo' : 'piso';
        const nivel = vistaTecho ? altura : 0;
        const patron = h.acabados?.[planoId]?.patron;
        const tablones = ['laminado','vinilico'].includes(patron);
        const reticula = tablones ? .22 : patron ? .6 : 1;
        const paso = Math.max(reticula, Math.max(w,l)/36);
        let cuadricula = '';
        for(let n=paso;n<l;n+=paso) cuadricula+=segmento(proyectar(0,nivel,n),proyectar(w,nivel,n));
        for(let n=tablones?1.15:paso;n<w;n+=tablones?1.15:paso) {
            if (!tablones) cuadricula+=segmento(proyectar(n,nivel,0),proyectar(n,nivel,l));
            else for(let fila=0;fila*paso<l;fila++) {
                const inicio = fila*paso, corte = n-(fila%2)*.57;
                cuadricula+=segmento(proyectar(corte,nivel,inicio),proyectar(corte,nivel,Math.min(l,inicio+paso)));
            }
        }
        let capas = caraSuperficie(planoId,vistaTecho?techo:piso,'visual3d-suelo',vistaTecho?'#e3e9f3':'',cuadricula);
        if (vista === '3d') for (const muro of muros) {
            const {longitud, extremos:[inicio, final]} = bordes.find(borde => borde.muro === muro);
            const puntos = [proyectar(inicio[0],0,inicio[1]),proyectar(final[0],0,final[1]),proyectar(final[0],altura,final[1]),proyectar(inicio[0],altura,inicio[1])];
            let juntas = '';
            if (['ceramico','porcelanato','revestimiento'].includes(h.acabados?.[muro]?.patron)) {
                const salto = Math.max(.45,longitud/32);
                for(let y=.45; y<altura; y+=.45) juntas+=segmento(proyectar(inicio[0],y,inicio[1]),proyectar(final[0],y,final[1]));
                for(let distancia=salto; distancia<longitud; distancia+=salto) {
                    const [x,z] = puntoMuro(muro,distancia,0,w,l);
                    juntas+=segmento(proyectar(x,0,z),proyectar(x,altura,z));
                }
            }
            capas+=caraSuperficie(muro,puntos,ejeMuro(muro)==='x'?'visual3d-pared-posterior':'visual3d-pared-lateral',
                ejeMuro(muro)==='x'?colores.base:colores.lateral,juntas);
        }
        const muebles=[...h.objetos].sort((a,b)=>{
            const profundidad = o => proyectar(o.x*w,baseObjeto(o,h)+dimensiones(o).alto*.35,o.z*l).profundidad;
            const capa = o => o.id===objetoActivo && apliques.has(o.tipo) ? 1 : enPared(o.tipo) ? -1 : 0;
            return capa(a)-capa(b) || profundidad(a)-profundidad(b);
        });
        for(const o of muebles) {
            const tipo=catalogo[o.tipo];
            const medidas = dimensiones(o);
            const piezas = [];
            let contenido='';
            const paredCortada = enPared(o.tipo) && !plana && (vista==='sin-paredes' || !muros.includes(ladoMuro(o)));
            const soloMarca = paredCortada && objetoActivo!==o.id;
            const px=o.x*w,pz=o.z*l,theta=enPared(o.tipo)?0:anguloObjeto(o)*Math.PI/180;
            const cs=Math.cos(theta),sn=Math.sin(theta);
            const base = baseObjeto(o,h);
            const P=(x,y,z)=>{
                const dx=(x-px)*medidas.ancho/tipo.ancho;
                const dz=(z-pz)*medidas.fondo/tipo.fondo;
                return proyectar(px+dx*cs-dz*sn,base+y*medidas.alto/tipo.alto,pz+dx*sn+dz*cs);
            };
            function registrar(puntos, contenido, extra=0) {
                const profundidad = puntos.reduce((suma,p) => suma+p.profundidad, 0)/puntos.length;
                piezas.push({ profundidad: profundidad+extra, contenido });
            }
            function caraOrdenada(puntos, clase, atributos='') {
                registrar(puntos,poligono(puntos,clase,atributos),.003);
            }
            function lineaOrdenada(a,b,clase) {
                registrar([a,b],segmento(a,b,clase),.006);
            }
            function cara(x1,z1,x2,z2,y,cls) {
                caraOrdenada([P(x1,y,z1),P(x2,y,z1),P(x2,y,z2),P(x1,y,z2)],cls);
            }
            function bloque(x1,z1,x2,z2,y0,y1,material) {
                const b=[P(x1,y0,z1),P(x2,y0,z1),P(x2,y0,z2),P(x1,y0,z2)];
                const t=[P(x1,y1,z1),P(x2,y1,z1),P(x2,y1,z2),P(x1,y1,z2)];
                const tono = colorSeguro(o.color);
                const relleno = tono && (material === 'madera' || o.tipo === 'division') ? `style="fill:${tono}"` : '';
                for(let i=0;i<4;i++) {
                    const j=(i+1)%4;
                    const area=(b[j].x-b[i].x)*(t[j].y-b[i].y)-(b[j].y-b[i].y)*(t[j].x-b[i].x);
                    if(area>.0001) caraOrdenada([b[i],b[j],t[j],t[i]],`visual3d-pieza visual3d-${material}-${i%2?'lateral':'frente'}`,relleno);
                }
                caraOrdenada(t,`visual3d-pieza visual3d-${material}-arriba`,relleno);
            }
            function ovalo(x,y,z,ancho,profundo,cls) {
                const puntos=Array.from({ length: 16 }, (_, i) => {
                    const angulo=i*Math.PI/8;
                    return P(x+Math.cos(angulo)*ancho/2,y,z+Math.sin(angulo)*profundo/2);
                });
                caraOrdenada(puntos,cls);
            }
            const frenteVisible = (() => {
                const a=P(px+.10,0,pz+.10), b=P(px-.10,0,pz+.10), c=P(px-.10,.10,pz+.10);
                return (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)>.0001;
            })();
            if(enPared(o.tipo)) {
                const muro=ladoMuro(o),dimension=largoMuro(o,h),centro=coordenadaMuro(o)*dimension;
                const mitad=medidas.ancho/2;
                const M=(d,y,espacio=0)=>{
                    const [x,z] = puntoMuro(muro,d,espacio,w,l);
                    return proyectar(x,y,z);
                };
                const panelM=(y1,y2,extra=0)=>[M(centro-mitad+extra,y1),M(centro+mitad-extra,y1),M(centro+mitad-extra,y2),M(centro-mitad+extra,y2)];
                const alto = base+medidas.alto;
                if (plana || soloMarca) {
                    const y = soloMarca ? .012 : alto;
                    contenido+=poligono([M(centro-mitad,y),M(centro+mitad,y),M(centro+mitad,y,.075),M(centro-mitad,y,.075)],
                        soloMarca ? 'visual3d-marca-muro-recortado' : o.tipo==='puerta'?'visual3d-hoja-puerta':'visual3d-vidrio-ventana',
                        soloMarca ? 'fill="#7b9bb8" opacity=".6"' : '');
                    if(plana && o.tipo === 'puerta') {
                        contenido+=segmento(M(centro-mitad,alto),M(centro-mitad,alto,medidas.ancho),'visual3d-marco-puerta');
                        let previo = M(centro+mitad,alto);
                        for(let i=1;i<=10;i++) {
                            const angulo = i*Math.PI/20;
                            const punto = M(centro-mitad+medidas.ancho*Math.cos(angulo),alto,medidas.ancho*Math.sin(angulo));
                            contenido+=segmento(previo,punto,'visual3d-guia');
                            previo = punto;
                        }
                    }
                } else if(o.tipo==='puerta') {
                    contenido+=poligono(panelM(base,alto),'visual3d-hoja-puerta',colorSeguro(o.color)?`style="fill:${colorSeguro(o.color)}"`:'');
                    contenido+=poligono(panelM(base+medidas.alto*.12,alto-medidas.alto*.09,medidas.ancho*.12),'visual3d-panel-puerta');
                    contenido+=segmento(M(centro-mitad,base),M(centro-mitad,alto),'visual3d-marco-puerta');
                    contenido+=segmento(M(centro-mitad,alto),M(centro+mitad,alto),'visual3d-marco-puerta');
                    const pomo=M(centro+mitad*.57,base+medidas.alto*.47);
                    contenido+=`<circle cx="${pomo.x}" cy="${pomo.y}" r="3.4" class="visual3d-pomo"/>`;
                } else if(o.tipo==='ventana'||o.tipo==='mampara') {
                    const bajo=base;
                    contenido+=poligono(panelM(bajo,alto),'visual3d-vidrio-ventana');
                    for(const [a,b] of [[M(centro-mitad,bajo),M(centro-mitad,alto)],[M(centro+mitad,bajo),M(centro+mitad,alto)],
                        [M(centro-mitad,alto),M(centro+mitad,alto)],[M(centro-mitad,bajo),M(centro+mitad,bajo)]])
                        contenido+=segmento(a,b,'visual3d-marco-ventana');
                    contenido+=segmento(M(centro,(bajo)),M(centro,alto),'visual3d-travesano-ventana');
                    contenido+=segmento(M(centro-mitad,(bajo+alto)/2),M(centro+mitad,(bajo+alto)/2),'visual3d-travesano-ventana');
                } else {
                    const cls={ espejo:'visual3d-espejo', cuadro:'visual3d-cuadro', repisa:'visual3d-repisa',
                        tomacorriente:'visual3d-placa-electrica', interruptor:'visual3d-placa-electrica' }[o.tipo];
                    contenido+=poligono(panelM(base,alto),cls);
                    if(o.tipo==='repisa') contenido+=poligono([M(centro-mitad,alto),M(centro+mitad,alto),M(centro+mitad,alto,medidas.fondo),M(centro-mitad,alto,medidas.fondo)],cls);
                    if(o.tipo==='tomacorriente'||o.tipo==='interruptor') {
                        const detalles = o.tipo==='tomacorriente' ? [-.02,.02] : [0];
                        for (const delta of detalles) {
                            const punto = M(centro+delta,base+medidas.alto/2);
                            contenido+=`<circle cx="${punto.x}" cy="${punto.y}" r="1.6" class="visual3d-pomo"/>`;
                        }
                    }
                }
            } else {
                const aw=tipo.ancho,az=tipo.fondo;
                const x=px;
                const z=pz;
                const x1=x-aw/2,x2=x+aw/2,z1=z-az/2,z2=z+az/2;
                switch(o.tipo) {
                    case 'cama':
                        bloque(x1,z1,x2,z2,.08,.28,'madera');
                        bloque(x1+.035,z1+.07,x2-.035,z2-.05,.28,.43,'colchon');
                        bloque(x1,z1,x2,z1+.055,.26,.91,'madera');
                        cara(x1+.08,z1+.7,x2-.08,z2-.10,.45,'visual3d-manta');
                        cara(x1+.13,z1+.15,x-.07,z1+.57,.47,'visual3d-almohada');
                        cara(x+.07,z1+.15,x2-.13,z1+.57,.47,'visual3d-almohada');
                        break;
                    case 'sofa':
                        bloque(x1,z1,x2,z2,.07,.35,'tela');
                        bloque(x1,z1,x2,z1+.16,.28,.74,'tela');
                        bloque(x1,z1+.04,x1+.14,z2,.18,.61,'tela');
                        bloque(x2-.14,z1+.04,x2,z2,.18,.61,'tela');
                        cara(x1+.18,z1+.18,x-.025,z2-.075,.39,'visual3d-cojin');
                        cara(x+.025,z1+.18,x2-.18,z2-.075,.39,'visual3d-cojin');
                        break;
                    case 'mesa':
                        for(const lx of [x1+.08,x2-.14]) for(const lz of [z1+.08,z2-.14]) bloque(lx,lz,lx+.06,lz+.06,0,.71,'madera');
                        bloque(x1,z1,x2,z2,.71,.79,'madera');
                        lineaOrdenada(P(x1+.08,.795,z1+.14),P(x2-.08,.795,z1+.14),'visual3d-mesa-borde');
                        break;
                    case 'silla':
                        bloque(x1+.08,z1+.08,x2-.08,z2-.08,.34,.43,'madera');
                        for(const xx of [x1+.09,x2-.13]) for(const zz of [z1+.09,z2-.13]) bloque(xx,zz,xx+.045,zz+.045,0,.36,'madera');
                        bloque(x1+.04,z1,x2-.04,z1+.07,.36,.86,'madera');
                        break;
                    case 'escritorio':
                        bloque(x1,z1,x2,z2,.71,.77,'madera');
                        bloque(x1+.08,z1+.06,x1+.15,z2-.05,0,.71,'madera');
                        bloque(x2-.15,z1+.06,x2-.08,z2-.05,0,.71,'madera');
                        cara(x1+.36,z1+.09,x1+.85,z1+.42,.79,'visual3d-pantalla-pc');
                        break;
                    case 'armario':
                        bloque(x1,z1,x2,z2,0,tipo.alto,'madera');
                        if(frenteVisible) {
                            const y=tipo.alto, frente=z2+.004;
                            lineaOrdenada(P(x,.1,frente),P(x,y-.1,frente),'visual3d-puertas-armario');
                            for (const delta of [-.065,.065]) {
                                const p=P(x+delta,y*.53,frente);
                                registrar([p],`<circle cx="${p.x}" cy="${p.y}" r="2.4" class="visual3d-pomo"/>`,.012);
                            }
                        }
                        break;
                    case 'encimera':
                        bloque(x1,z1,x2,z2,0,.84,'madera');
                        bloque(x1,z1,x2,z2,.84,.91,'piedra');
                        if(frenteVisible) lineaOrdenada(P(x,.07,z2+.006),P(x,.77,z2+.006),'visual3d-puertas-armario');
                        ovalo(x-.32,.923,z,.41,.29,'visual3d-fregadero');
                        lineaOrdenada(P(x-.29,.926,z-.06),P(x-.29,1.05,z-.06),'visual3d-grifo');
                        for(const dx of [.23,.53]) for(const dz of [-.14,.14]) ovalo(x1+dx,.93,z+dz,.10,.10,'visual3d-fogon');
                        break;
                    case 'lavabo':
                        bloque(x1+.1,z1+.1,x2-.1,z2-.06,0,.7,'ceramica');
                        bloque(x1,z1,x2,z2,.7,.78,'ceramica');
                        ovalo(x,.794,z,.43,.30,'visual3d-fregadero');
                        lineaOrdenada(P(x,.80,z1+.08),P(x,1.01,z1+.08),'visual3d-grifo');
                        lineaOrdenada(P(x,1.01,z1+.08),P(x,1.01,z1+.21),'visual3d-grifo');
                        break;
                    case 'inodoro':
                        bloque(x1+.04,z1+.08,x2-.04,z1+.28,.23,.75,'ceramica');
                        bloque(x1+.08,z1+.23,x2-.08,z2-.05,0,.41,'ceramica');
                        ovalo(x,.43,z+.1,.41,.46,'visual3d-taza');
                        ovalo(x,.445,z+.1,.25,.31,'visual3d-agua');
                        ovalo(x,.77,z1+.14,.30,.16,'visual3d-fregadero');
                        break;
                    case 'ducha':
                        bloque(x1,z1,x2,z2,0,.10,'ceramica');
                        ovalo(x,.113,z,.09,.09,'visual3d-desague');
                        caraOrdenada([P(x2,.1,z1),P(x2,.1,z2),P(x2,tipo.alto,z2),P(x2,tipo.alto,z1)],'visual3d-mampara');
                        lineaOrdenada(P(x2,.1,z2),P(x2,tipo.alto,z2),'visual3d-marco-ventana');
                        lineaOrdenada(P(x1+.04,.62,z1),P(x1+.04,tipo.alto-.02,z1),'visual3d-ducha-tubo');
                        ovalo(x1+.17,tipo.alto,z1+.18,.32,.19,'visual3d-ducha-lluvia');
                        break;
                    case 'planta':
                        bloque(x-.14,z-.14,x+.14,z+.14,0,.25,'maceta');
                        lineaOrdenada(P(x,.25,z),P(x,.70,z),'visual3d-tallo');
                        for(const [dx,dz,dy] of [[-.16,-.04,.43],[.14,.06,.49],[-.07,.11,.67],[.08,-.10,.73],[0,0,.88]]) ovalo(x+dx,dy,z+dz,.27,.32,'visual3d-hoja-planta');
                        break;
                    case 'lampara':
                        ovalo(x,.03,z,.28,.28,'visual3d-lampara-base');
                        lineaOrdenada(P(x,.07,z),P(x,1.18,z),'visual3d-lampara-tallo');
                        bloque(x-.235,z-.15,x+.235,z+.15,1.17,1.49,'tela');
                        ovalo(x,1.16,z,.22,.20,'visual3d-luz-lampara');
                        break;
                    case 'estanteria':
                        bloque(x1,z1,x1+.035,z2,0,tipo.alto,'madera');
                        bloque(x2-.035,z1,x2,z2,0,tipo.alto,'madera');
                        bloque(x1,z1,x2,z1+.028,0,tipo.alto,'madera');
                        for(const y of [.05,.44,.83,1.22,1.61]) bloque(x1,z1,x2,z2,y,y+.035,'madera');
                        break;
                    case 'division':
                        bloque(x1,z1,x2,z2,0,tipo.alto,'piedra');
                        break;
                    case 'luminaria':
                    case 'punto-luz':
                        bloque(x1,z1,x2,z2,.034,tipo.alto,'ceramica');
                        ovalo(x,.034,z,tipo.ancho*.90,tipo.fondo*.90,'visual3d-luz-lampara');
                        if(plana) ovalo(x,tipo.alto+.001,z,tipo.ancho*.90,tipo.fondo*.90,'visual3d-luz-lampara');
                        break;
                }
            }
            contenido+=piezas.sort((a,b)=>a.profundidad-b.profundidad).map(p=>p.contenido).join('');
            const p=proyectar(px,soloMarca ? .02 : base+medidas.alto*.65,pz);
            const seleccionadoAhora=objetoActivo===o.id;
            const puntero=ficha ? '' : `<circle class="visual3d-objeto-centro" cx="${p.x}" cy="${p.y}" r="${compacta?11:7}"/>`;
            const modo = o.trabajo?.modo;
            const trabajo = modo && !['referencia','existente','sin'].includes(modo) ? ' · Trabajo nuevo' : '';
            const clases = [
                seleccionadoAhora ? 'visual3d-objeto-activo' : '',
                !ficha && objetoConflictivo===o.id ? 'visual3d-objeto-conflicto' : '',
                trabajo ? 'visual3d-objeto-trabajo' : ''
            ].join(' ');
            const atenuado = vistaTecho && !enTecho(o.tipo) && !seleccionadoAhora ? ' opacity=".33"' :
                paredCortada && seleccionadoAhora ? ' opacity=".65"' : '';
            capas+=`<g data-objeto="${o.id}" class="visual3d-objeto ${clases}" tabindex="0" role="button" aria-pressed="${seleccionadoAhora}" aria-label="Seleccionar y mover ${tipo.nombre}${trabajo}"${atenuado}><title>${tipo.nombre}${trabajo}</title>${contenido}${puntero}</g>`;
        }
        function cota({eje,extremo:[desde,hasta],dx,dy,longitud:valor,posicion:pos}) {
            const a={x:desde.x+dx,y:desde.y+dy},b={x:hasta.x+dx,y:hasta.y+dy};
            const titulo=titulosCota[eje];
            const etiqueta=etiquetaCota(eje,valor);
            const pillW=anchoEtiqueta(eje,valor);
            const caja=`<g class="visual3d-cota-etiqueta" aria-hidden="true"><rect x="${(pos.x-pillW/2).toFixed(2)}" y="${(pos.y-12).toFixed(2)}" rx="6" ry="6" width="${pillW}" height="24"/><text x="${pos.x.toFixed(2)}" y="${(pos.y+4).toFixed(2)}" text-anchor="middle">${etiqueta}</text></g>`;
            return segmento(desde,a,'visual3d-guia')+segmento(hasta,b,'visual3d-guia')
                +`<line class="visual3d-cota" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" marker-start="url(#${esAmpliada?'visual3d-flecha-big':'visual3d-flecha'})" marker-end="url(#${esAmpliada?'visual3d-flecha-big':'visual3d-flecha'})"/>`
                +caja
                +(ficha ? '' : `<circle class="visual3d-handle" data-eje="${eje}" tabindex="0" role="slider" aria-label="Ajustar ${titulo.toLowerCase()}" aria-valuemin="${eje==='alto'?'1.5':'.5'}" aria-valuemax="${eje==='alto'?'10':'30'}" aria-valuenow="${valor}" cx="${b.x}" cy="${b.y}" r="${radioCota}"/>`
                    +`<path class="visual3d-handle-icon" d="M ${b.x-4} ${b.y} h 8 M ${b.x} ${b.y-4} v 8"/>`);
        }
        capas+=bordesCota.map(cota).join('');
        const flecha=esAmpliada?'visual3d-flecha-big':'visual3d-flecha';
        escena.innerHTML=`<defs><marker id="${flecha}" viewBox="0 0 12 12" refX="6" refY="6" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L12 6L0 12L3 6Z" class="visual3d-punta"/></marker></defs>${capas}`;
        escena.setAttribute('aria-label',`${h.nombre}: ancho ${fmt(w)} m, largo ${fmt(l)} m, alto ${fmt(altura)} m. ${h.objetos.length} elementos. Vista orientativa.`);
    }
    function dibujar() {
        dibujarEscena(svg);
        if(modal?.open) dibujarEscena(escenaAmpliada,true);
    }

    function datosFicha(origen) {
        const habitacion = typeof origen === 'string' ? habitaciones.find(item => item.id === origen) : origen;
        if (!habitacion || typeof habitacion !== 'object' || !Array.isArray(habitacion.objetos)
            || habitacion.objetos.some(objeto => !objeto || typeof objeto !== 'object') || !revisarHabitaciones([habitacion])) return null;
        const { id, categoria, largo, ancho, alto } = habitacion;
        const acabados = {};
        for (const lado of Object.keys(superficies)) {
            const acabado = habitacion.acabados?.[lado];
            if (!acabado) continue;
            const color = colorSeguro(acabado.color);
            const patron = Object.hasOwn(tonos, acabado.patron) || acabado.patron === 'pintura' ? acabado.patron : undefined;
            if (color || patron) acabados[lado] = { color, patron };
        }
        const objetos = [];
        for (const objeto of habitacion.objetos) {
            const medidas = dimensiones(objeto);
            if (!Object.values(medidas).every(valor => Number.isFinite(valor) && valor >= .02 && valor <= 30)) return null;
            const nuevo = { id: objeto.id, tipo: objeto.tipo, x: objeto.x, z: objeto.z, giro: anguloObjeto(objeto), ...medidas };
            if (enPared(objeto.tipo)) nuevo.muro = ladoMuro(objeto);
            if (colorSeguro(objeto.color)) nuevo.color = colorSeguro(objeto.color);
            if (['fabricacion', 'instalacion', 'nuevo'].includes(objeto.trabajo?.modo)) nuevo.trabajo = { modo: objeto.trabajo.modo };
            objetos.push(nuevo);
        }
        const orientacion = Object.hasOwn(camaras, habitacion.orientacion) && Number.isInteger(habitacion.orientacion)
            ? habitacion.orientacion : preferencias.orientacion;
        const medidasEjemplo = ['largo', 'ancho', 'alto'].filter(eje => Array.isArray(habitacion.medidasEjemplo) && habitacion.medidasEjemplo.includes(eje));
        return { id, categoria, largo, ancho, alto, orientacion, medidasEjemplo, objetos, acabados,
            nombre: habitacion.nombre.trim() || categoria, pared: habitacion.pared || 'original' };
    }

    function capturarFicha(origen) {
        const ficha = datosFicha(origen);
        if (!ficha) return null;
        const espacioSvg = 'http://www.w3.org/2000/svg';
        const escena = document.createElementNS(espacioSvg, 'svg');
        escena.setAttribute('class', 'visual3d-escena');
        const soporte = document.createElement('div');
        soporte.inert = true;
        soporte.setAttribute('aria-hidden', 'true');
        soporte.style.cssText = 'position:fixed;left:-10000px;top:0;width:720px;visibility:hidden;pointer-events:none';
        soporte.append(escena);
        document.body.append(soporte);
        try {
            dibujarEscena(escena, false, ficha);
            const { viewBox: { baseVal: caja } } = escena;
            const fondo = document.createElementNS(espacioSvg, 'rect');
            for (const atributo of ['x', 'y', 'width', 'height']) fondo.setAttribute(atributo, String(caja[atributo]));
            fondo.setAttribute('fill', '#f4f7fc');
            escena.prepend(fondo);
            const estilos = new Map();
            const claves = new Map();
            const marcados = new Map();
            const propiedades = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray',
                'stroke-linejoin', 'stroke-linecap', 'opacity', 'paint-order'];
            for (const elemento of escena.querySelectorAll('polygon, line, circle, path, text, g.visual3d-cota-etiqueta > rect')) {
                const clase = elemento.getAttribute('class') || '';
                const firma = [elemento.localName, clase, elemento.parentElement.getAttribute('class'), elemento.getAttribute('style'), elemento.getAttribute('fill'), elemento.getAttribute('opacity')].join('|');
                let clave = claves.get(firma);
                if (!clave) {
                    const calculado = getComputedStyle(elemento);
                    const atributos = elemento.localName === 'text' ? [...propiedades, 'font-size', 'font-weight', 'letter-spacing'] : propiedades;
                    const estilo = Object.fromEntries(atributos.map(atributo => [atributo, calculado.getPropertyValue(atributo)]));
                    if (clase === 'visual3d-cota' || clase === 'visual3d-guia') estilo.stroke = '#285493';
                    if (clase === 'visual3d-punta') estilo.fill = '#285493';
                    if (elemento.parentElement.matches('.visual3d-cota-etiqueta')) {
                        if (elemento.localName === 'text') Object.assign(estilo, { fill: '#183e73', stroke: '#ffffff', 'font-family': 'Arial,sans-serif' });
                        else Object.assign(estilo, { fill: '#ffffff', stroke: '#7293c8' });
                    }
                    const css = Object.entries(estilo).filter(([, valor]) => valor && /^[\w\s.%#,()/+-]+$/.test(valor) && !valor.includes('url('))
                        .map(([atributo, valor]) => `${atributo}:${valor}`).join(';');
                    if (!estilos.has(css)) estilos.set(css, `v${estilos.size}`);
                    clave = estilos.get(css);
                    claves.set(firma, clave);
                }
                marcados.set(elemento, clave);
            }
            for (const elemento of escena.querySelectorAll('*')) {
                const clave = marcados.get(elemento);
                for (const atributo of Array.from(elemento.attributes)) {
                    if (['role', 'tabindex', 'class', 'style'].includes(atributo.name) || atributo.name.startsWith('aria-') || atributo.name.startsWith('data-')) {
                        elemento.removeAttribute(atributo.name);
                    } else if (/^(x[12]?|y[12]?|c[xy]|r)$/.test(atributo.name) && Number.isFinite(Number(atributo.value))) {
                        elemento.setAttribute(atributo.name, String(redondear(Number(atributo.value))));
                    }
                }
                if (clave) elemento.setAttribute('class', clave);
            }
            const style = document.createElementNS(espacioSvg, 'style');
            style.textContent = [...estilos].map(([css, clase]) => `.${clase}{${css}}`).join('');
            escena.prepend(style);
            escena.removeAttribute('class');
            escena.removeAttribute('aria-label');
            const alt = `${ficha.nombre}, vista 3D del diseño incorporado, con ${ficha.objetos.length} ${ficha.objetos.length === 1 ? 'elemento' : 'elementos'}.`;
            const pie = ficha.medidasEjemplo.length ? 'Vista del diseño incorporado. Cotas pendientes de confirmar.' : 'Vista del diseño 3D incorporado a la solicitud.';
            return { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(escena))}`, alt, pie };
        } finally {
            soporte.remove();
        }
    }

    function prepararPaletas() {
        document.querySelectorAll('[data-palette]').forEach(paleta=>{
            paleta.replaceChildren();
            for(const [clave,color] of Object.entries(coloresPared)) {
                const boton=document.createElement('button');
                boton.type='button'; boton.className='visual3d-color';
                boton.dataset.pared=clave; boton.title=color.nombre;
                boton.setAttribute('aria-label',`Pintar las paredes: ${color.nombre}`);
                boton.style.setProperty('--muestra-color', color.base);
                const nombre=document.createElement('span');
                nombre.textContent=color.nombre;
                boton.append(nombre); paleta.append(boton);
            }
        });
    }
    prepararPaletas();
    document.querySelectorAll('[data-palette]').forEach(paleta=>paleta.addEventListener('click',e=>{
        const boton=e.target.closest('[data-pared]');
        if(!boton || !coloresPared[boton.dataset.pared]) return;
        if(actual().pared===boton.dataset.pared) return;
        antesDeCambiar();actual().pared=boton.dataset.pared;actual().editado=true;
        cambiar();
    }));

    const opcionesVista = Object.entries(catalogo).map(([id, objeto]) => ({ id, grupo:'piso', ...objeto }));
    const normalizar = texto => texto.toLocaleLowerCase('es-PE').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    let tiposFiltrados = null;
    let claveCatalogo = '';
    let claveOpciones = '';

    function tiposPermitidos(h) {
        return opcionesCategoria[h.categoria].filter(tipo => !tiposFiltrados || tiposFiltrados.has(tipo));
    }
    function actualizarCatalogoModal() {
        const lista = $('visual3d-modal-catalogo-lista');
        if (!lista) return;
        const busqueda = normalizar($('visual3d-modal-buscar').value.trim());
        const grupo = $('visual3d-modal-grupo').value;
        const permitidos = tiposPermitidos(actual());
        const completo = actual().objetos.length>=MAX_ELEMENTOS;
        const clave = JSON.stringify([busqueda,grupo,permitidos,completo]);
        if (clave === claveCatalogo) return;
        claveCatalogo = clave;
        const items = opcionesVista.filter(o => permitidos.includes(o.id) && (grupo==='todos'||o.grupo===grupo) && normalizar(o.nombre).includes(busqueda));
        lista.replaceChildren();
        for (const it of items) {
            const boton = document.createElement('button');
            boton.type = 'button';
            boton.className = 'visual3d-modal-articulo';
            boton.dataset.agregarObjeto = it.id;
            boton.textContent = it.nombre;
            boton.disabled = completo;
            lista.append(boton);
        }
        $('visual3d-modal-catalogo-cuenta').textContent = `${items.length} elemento${items.length===1?'':'s'} disponibles`;
        if (!items.length) {
            const vacio = document.createElement('p');
            vacio.className = 'visual3d-modal-catalogo-vacio';
            vacio.textContent = 'No hay elementos para esta selección.';
            lista.append(vacio);
        }
    }
    function actualizarCatalogos() {
        const h = actual();
        const tipos = tiposPermitidos(h);
        const clave = tipos.join(',');
        if (clave !== claveOpciones) {
            const select = $('visual3d-elemento');
            const previo = select.value;
            claveOpciones = clave;
            select.replaceChildren(...tipos.map(tipo => new Option(catalogo[tipo].nombre,tipo)));
            if(tipos.includes(previo)) select.value = previo;
            select.disabled = !tipos.length;
        }
        $('visual3d-anadir-objeto').disabled = !tipos.length || h.objetos.length>=MAX_ELEMENTOS;
        actualizarCatalogoModal();
    }
    function describirHabitacion(habitacion) {
        const h = clonar(habitacion);
        for (const o of h.objetos) {
            o.medidas = dimensiones(o);
            o.nombre = catalogo[o.tipo].nombre;
            if (enPared(o.tipo)) {
                o.muro = ladoMuro(o);
                o.base = baseObjeto(o,h);
            }
        }
        return h;
    }
    function estado() {
        const copia = habitaciones.map(describirHabitacion);
        const habitacion = copia.find(h => h.id===activa) || copia[0];
        const objeto = habitacion.objetos.find(o => o.id===seleccionado) || null;
        return { habitaciones:copia, habitacion, objeto, superficie, activa, preferencias:clonar(preferencias), resumen:resumenProyecto(),
            deshacerDisponible: historia.length > 0, rehacerDisponible: futuro.length > 0,
            aviso: ultimaIncidencia?.ambienteId === activa ? { ...ultimaIncidencia } : null };
    }
    function publicar() {
        panel.dispatchEvent(new CustomEvent('mv:plano-cambiado', { detail: estado(), bubbles: true }));
    }
    function actualizar({ ligero=false }={}) {
        const h = actual();
        const sel = h.objetos.find(o=>o.id===seleccionado);
        actualizarCotas(h);
        if (ligero) {
            dibujar();
            publicar();
            return;
        }
        $('visual3d-categoria').value = h.categoria;
        $('visual3d-nombre').value = h.nombre;
        actualizarHistorial();

        const lista = $('visual3d-room-list');
        lista.replaceChildren();
        for (const r of habitaciones) {
            const boton = document.createElement('button');
            boton.type = 'button';
            boton.className = 'visual3d-room-btn';
            boton.textContent = `${r.nombre} · ${fmt(r.largo*r.ancho)} m²`;
            boton.dataset.room = r.id;
            boton.setAttribute('aria-pressed', String(r.id===activa));
            lista.append(boton);
        }
        $('visual3d-total').textContent = `${habitaciones.length} ambiente${habitaciones.length===1?'':'s'} · ${fmt(resumenProyecto().area)} m²`;
        $('visual3d-agregar').disabled = habitaciones.length>=MAX_HABITACIONES;
        $('visual3d-duplicar').disabled = habitaciones.length>=MAX_HABITACIONES;
        $('visual3d-quitar').disabled = habitaciones.length===1;
        panel.querySelectorAll('[data-visual-modelo]').forEach(b=>b.setAttribute('aria-pressed',String(modelos[b.dataset.visualModelo].categoria===h.categoria && !h.editado)));
        document.querySelectorAll('[data-control-muro]').forEach(cont => {
            cont.hidden = !sel || !enPared(sel.tipo);
            if (!cont.hidden) cont.querySelector('select').value = ladoMuro(sel);
        });
        $('visual3d-objeto-seleccion').hidden = !sel;
        $('visual3d-modal-mover').hidden = !sel;
        const rotacion = sel && !enPared(sel.tipo) && !enTecho(sel.tipo);
        for (const id of ['visual3d-rotacion','visual3d-modal-rotacion']) {
            const control = $(id);
            control.disabled = !rotacion;
            control.value = rotacion ? String(anguloObjeto(sel)) : '0';
        }
        for (const id of ['visual3d-giro-valor','visual3d-modal-giro-valor']) {
            $(id).textContent = rotacion ? `${anguloObjeto(sel)}°` : '—';
        }
        document.querySelectorAll('[data-girar-objeto]').forEach(b => b.disabled = !rotacion);
        document.querySelectorAll('[data-duplicar-objeto]').forEach(b => b.disabled = !sel || h.objetos.length>=MAX_ELEMENTOS);
        document.querySelectorAll('[data-borrar-objeto]').forEach(b => b.disabled = !sel);
        document.querySelectorAll('[data-mover]').forEach(b => {
            const direccion = b.dataset.mover;
            b.disabled = !sel || (enPared(sel.tipo) && (ejeMuro(ladoMuro(sel))==='x') !== ['izquierda','derecha'].includes(direccion));
        });
        if (sel) {
            $('visual3d-objeto-nombre').textContent = catalogo[sel.tipo].nombre;
            $('visual3d-modal-elemento').textContent = catalogo[sel.tipo].nombre;
        }
        $('visual3d-modal-seleccion').textContent = sel ? catalogo[sel.tipo].nombre : 'Selecciona un elemento';
        $('visual3d-modal-ambiente').textContent = h.nombre;
        document.querySelectorAll('[data-pared]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pared===(h.pared||'original'))));
        document.querySelectorAll('[data-visual-vista]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.visualVista===preferencias.vista)));
        const etiqueta = $('visual3d-tipo-vista');
        if (etiqueta) etiqueta.textContent = { '3d':'Vista isométrica', 'planta':'Vista en planta', 'sin-paredes':'Vista sin paredes', 'techo':'Vista del techo' }[preferencias.vista];
        const aviso = $('visual3d-aviso-encaje');
        const desajustados = h.objetos.filter(o => hayChoque(o,h));
        if (aviso) {
            aviso.hidden = !desajustados.length;
            aviso.textContent = desajustados.length ? `Revisa la ubicación de ${desajustados.map(o=>catalogo[o.tipo].nombre.toLowerCase()).join(', ')}.` : '';
        }
        actualizarCatalogos();
        actualizarZoom();
        actualizarResumen();
        dibujar();
        publicar();
    }
    function actualizarCotas(h) {
        for (const eje of ['largo','ancho','alto']) {
            const campo = $('visual3d-'+eje);
            campo.value = String(h[eje]);
            const deslizador = $('visual3d-'+eje+'-rango');
            if (deslizador) deslizador.value = String(h[eje]);
        }
        $('visual3d-area').textContent = `${fmt(h.largo*h.ancho)} m²`;
        $('visual3d-perimetro').textContent = `${fmt(2*(h.largo+h.ancho))} m`;
        const ejemplo = h.medidasEjemplo?.length ? ' · Incluye medidas de ejemplo' : '';
        $('visual3d-cotas').textContent = `Largo ${fmt(h.largo)} m · Ancho ${fmt(h.ancho)} m · Altura ${fmt(h.alto)} m${ejemplo}`;
        $('visual3d-modal-cotas').textContent = `${fmt(h.largo)} × ${fmt(h.ancho)} × ${fmt(h.alto)} m${ejemplo}`;
    }
    function actualizarResumen() {
        const resumen = resumenProyecto();
        $('visual3d-resumen').textContent = `Total del diseño: ${fmt(resumen.area)} m² de piso · ${fmt(Math.max(0,resumen.paredesBrutas-resumen.aberturas))} m² de paredes aprox. · ${habitaciones.length} ambiente${habitaciones.length===1?'':'s'}.`;
        $('visual3d-resumen').classList.toggle('aplicado',planoAplicado);
    }
    function seleccionarObjeto(id) {
        if (id!==null && !actual().objetos.some(o => o.id===id)) return false;
        seleccionado = id;
        superficie = null;
        actualizar();
        return true;
    }
    function seleccionarSuperficie(id) {
        if (!Object.hasOwn(superficies,id)) return false;
        seleccionado = null;
        superficie = id;
        if (paredes.includes(id)) {
            preferencias.vista = '3d';
            if (!camaras[preferencias.orientacion].muros.includes(id)) {
                preferencias.orientacion = camaras.findIndex(camara => camara.muros.includes(id));
            }
        } else if (id==='techo') preferencias.vista = 'techo';
        else if (preferencias.vista==='techo') preferencias.vista = 'planta';
        guardar();
        actualizar();
        return true;
    }
    function editarHabitacion(datos) {
        if (!datos) return false;
        const campos = ['acabados', 'adicionales'].filter(campo => datos[campo] && typeof datos[campo] === 'object' && !Array.isArray(datos[campo]));
        if (!campos.length) return false;
        const h = actual();
        if (campos.every(campo => JSON.stringify(h[campo]) === JSON.stringify(datos[campo]))) return true;
        antesDeCambiar();
        for (const campo of campos) h[campo] = clonar(datos[campo]);
        h.editado = true;
        cambiar();
        return true;
    }
    function editarObjeto(datos) {
        const h = actual();
        const o = h.objetos.find(item=>item.id===seleccionado);
        if (!o || !datos) return false;
        const candidato = { ...o };
        for (const k of ['trabajo','material','acabado','color']) {
            if (Object.hasOwn(datos,k)) candidato[k] = clonar(datos[k] ?? null);
        }
        for (const k of ['ancho','fondo','alto']) {
            if (!Object.hasOwn(datos,k)) continue;
            const valor = numero(datos[k]);
            if (!valor || valor<.02 || valor>30) {
                avisar('Introduce una medida válida para el elemento.');
                return false;
            }
            candidato[k] = redondear(valor,3);
        }
        if (o.trabajo?.medidasPendientes && ['ancho','fondo','alto'].some(eje => Object.hasOwn(datos,eje))) {
            const medidasEjemplo = (o.trabajo.medidasEjemplo || ['ancho','fondo','alto']).filter(eje => !Object.hasOwn(datos,eje));
            candidato.trabajo = { ...o.trabajo, medidasEjemplo, medidasPendientes:Boolean(medidasEjemplo.length) };
        }
        confirmarMedidasDeAbertura(candidato, datos);
        if (JSON.stringify(o)===JSON.stringify(candidato)) return true;
        const cambioMedida = ['ancho','fondo','alto'].some(k=>candidato[k]!==o[k]);
        const choque = cambioMedida && conflicto(candidato,h);
        if (choque) {
            avisar(choque.objeto ? `La nueva medida choca con ${catalogo[choque.objeto.tipo].nombre.toLowerCase()}.` : 'El elemento no cabe con esas medidas.', choque.objeto, 'elemento');
            return false;
        }
        antesDeCambiar();
        Object.assign(o,candidato);
        h.editado = true;
        cambiar();
        return true;
    }
    function rotarSeleccion(valor) {
        const h = actual();
        const o = h.objetos.find(item=>item.id===seleccionado);
        if (!o || enPared(o.tipo) || enTecho(o.tipo) || !Number.isFinite(valor)) return;
        const nuevo = giroNormalizado(valor);
        if (nuevo===anguloObjeto(o)) return;
        const choque = conflicto({...o,giro:nuevo},h);
        if (choque) {
            actualizar();
            avisar(choque.objeto ? `No hay espacio para girar. El elemento choca con ${catalogo[choque.objeto.tipo].nombre.toLowerCase()}.` : 'No hay suficiente espacio para girar este elemento.', choque.objeto, 'giro',{ giro:nuevo });
            return;
        }
        antesDeCambiar();
        o.giro = nuevo;
        h.editado = true;
        cambiar();
    }
    function margenesFijos(h, coordenada, medida) {
        const indice = coordenada==='x' ? 0 : 1;
        const objetos = h.objetos.filter(o => !enPared(o.tipo) || ejeMuro(ladoMuro(o))===coordenada);
        const margenes = objetos.map(o => {
            const vertices = zonaObjeto(o,h).map(p=>p[indice]);
            return { id:o.id, centro:o[coordenada]*medida, desde:Math.min(...vertices), hasta:Math.max(...vertices) };
        });
        return {
            desde:margenes.length ? Math.min(...margenes.map(o=>o.desde)) : 0,
            hasta:margenes.length ? Math.max(...margenes.map(o=>o.hasta)) : 0,
            porObjeto:new Map(margenes.map(o=>[o.id,o]))
        };
    }
    function vecinosAlRedimensionar(h, coordenada) {
        // La altura y el eje perpendicular se mantienen. Sus intervalos descartan cruces imposibles.
        const indice = coordenada==='x' ? 1 : 0;
        const fichas = h.objetos.map(o => {
            const valores = zonaObjeto(o,h).map(p=>p[indice]);
            const base = baseObjeto(o,h);
            return { o, perpendicular:[Math.min(...valores),Math.max(...valores)], vertical:[base,base+dimensiones(o).alto] };
        });
        const cruzan = (a,b) => a[1]>b[0]+1e-6 && b[1]>a[0]+1e-6;
        return new Map(fichas.map(a => [a.o.id,fichas.filter(b => compartenEspacio(a.o,b.o) &&
            cruzan(a.perpendicular,b.perpendicular) && cruzan(a.vertical,b.vertical)).map(b=>b.o.id)]));
    }
    function ajustarDimension(h, origen, eje, solicitado) {
        const coordenada = eje==='ancho' ? 'x' : 'z';
        const horizontal = eje!=='alto';
        const actual = Math.round(h[eje]*100), destino = Math.round(solicitado*100);
        const margenes = horizontal ? margenesFijos(origen,coordenada,origen[eje]) : null;
        const vecinos = horizontal ? vecinosAlRedimensionar(origen,coordenada) : null;
        const moviles = horizontal ? origen.objetos.filter(o => enPared(o.tipo) && ejeMuro(ladoMuro(o))!==coordenada) : origen.objetos;
        const barrerMoviles = origen.objetos.length > 1 && moviles.some(o => horizontal
            ? !apliques.has(o.tipo) && vecinos.get(o.id).length : enPared(o.tipo) || enTecho(o.tipo));
        const limiteMargenes = margenes ? Math.ceil((margenes.hasta-margenes.desde)*100-1e-6) : 0;
        const comprimir = margenes && destino < limiteMargenes && [...margenes.porObjeto.keys()].some(id =>
            vecinos.get(id).some(vecino=>margenes.porObjeto.has(vecino)));
        function evaluar(centimetros) {
            const valor = centimetros/100;
            // Primero se consumen los márgenes vacíos. Solo después los bordes desplazan las piezas que tocan.
            const origenNuevo = margenes ? limitar(margenes.hasta-valor,0,Math.max(0,margenes.desde)) : 0;
            const objetos = horizontal ? origen.objetos.map(o => {
                const margen = margenes.porObjeto.get(o.id);
                if (!margen) return { ...o };
                const centro = limitar(margen.centro-origenNuevo,margen.centro-margen.desde,valor-(margen.hasta-margen.centro));
                return { ...o,[coordenada]:centro/valor };
            }) : origen.objetos;
            const candidato = { ...h,[eje]:valor,objetos };
            const porId = vecinos && new Map(objetos.map(o=>[o.id,o]));
            const bloqueo = objetos.find(o => hayChoque(o,candidato,vecinos ? vecinos.get(o.id).map(id=>porId.get(id)) : objetos));
            return { candidato,bloqueo };
        }
        if (destino < actual && (barrerMoviles || comprimir)) {
            // Una puerta puede cruzar la trayectoria de un mueble aunque los extremos sean válidos.
            const inicio = barrerMoviles ? actual : Math.min(actual,limiteMargenes);
            let valido = evaluar(inicio).candidato;
            for (let medida=inicio-1;medida>=destino;medida--) {
                const paso = evaluar(medida);
                if (paso.bloqueo) return { candidato:valido,bloqueo:paso.bloqueo };
                valido = paso.candidato;
            }
            return { candidato:valido };
        }
        const directo = evaluar(destino);
        if (!directo.bloqueo) return directo;
        let valido = actual, ocupado = destino, bloqueo = directo.bloqueo;
        while (Math.abs(valido-ocupado)>1) {
            const medio = Math.trunc((valido+ocupado)/2);
            const paso = evaluar(medio);
            if (paso.bloqueo) { ocupado = medio; bloqueo = paso.bloqueo; }
            else valido = medio;
        }
        return { candidato:evaluar(valido).candidato,bloqueo };
    }
    const limites = eje => eje==='alto' ? [1.5,10] : [.5,30];
    function nuevaDimension(eje, valor, durante=false, medidaReal=false) {
        const h = actual();
        const esEjemplo = h.medidasEjemplo?.includes(eje);
        if (h.propuestaId && medidaReal && valor === null && !esEjemplo) {
            antesDeCambiar();
            h.medidasEjemplo = [...(h.medidasEjemplo || []), eje];
            cambiar('Esa medida se usará como ejemplo hasta que indiques su valor real.');
            return true;
        }
        const [min,max] = limites(eje);
        if (valor===null || !Number.isFinite(valor) || valor<min || valor>max) {
            if (!durante) {
                actualizar();
                avisar('Usa medidas de 0,5 a 30 m y una altura de 1,5 a 10 m.', null, 'medida');
            }
            return false;
        }
        const redonda = redondear(valor);
        if (redonda===h[eje]) {
            if (!medidaReal || !esEjemplo) return false;
            antesDeCambiar();
            h.medidasEjemplo = h.medidasEjemplo.filter(pendiente => pendiente !== eje);
            cambiar();
            return true;
        }
        const origen = durante ? arrastre?.previo.habitaciones.find(r=>r.id===h.id) || h : h;
        const { candidato, bloqueo } = ajustarDimension(h,origen,eje,redonda);
        const cambio = candidato[eje]!==h[eje];
        if (cambio) {
            if (!durante) antesDeCambiar();
            h[eje] = candidato[eje];
            h.objetos = candidato.objetos;
            if (esEjemplo && medidaReal && !bloqueo) h.medidasEjemplo = h.medidasEjemplo.filter(pendiente => pendiente !== eje);
            h.editado = true;
            if (!durante) cambiar();
        } else if (!durante) actualizar();
        if (bloqueo) {
            const medida = { largo:'El largo', ancho:'El ancho', alto:'La altura' }[eje];
            avisar(`${medida} queda en ${fmt(h[eje])} m para dejar espacio a ${catalogo[bloqueo.tipo].nombre.toLowerCase()}.`, bloqueo, 'medida');
        }
        return cambio;
    }
    function moverObjeto(o, dx, dz) {
        const h = actual();
        const anterior = { x:o.x, z:o.z };
        const pasos = Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.027));
        const [pasoX,pasoZ] = [dx/pasos/h.ancho,dz/pasos/h.largo];
        let bloqueo = null;
        for (let i=0;i<pasos;i++) {
            if (enPared(o.tipo)) {
                const eje = ejeMuro(ladoMuro(o));
                const posicion = o[eje]+(eje==='x'?pasoX:pasoZ);
                const margen = dimensiones(o).ancho/(2*largoMuro(o,h));
                const valor = limitar(posicion,margen,1-margen);
                const choque = conflicto({...o,[eje]:valor},h);
                if (choque || Math.abs(posicion-valor)>.000001) bloqueo = choque || { limite:true };
                if (!choque) o[eje] = valor;
                if (choque) break;
            } else {
                const { ancho, fondo } = dimensionesObjeto(o);
                const margenX = ancho/(2*h.ancho), margenZ = fondo/(2*h.largo);
                const fueraX = o.x+pasoX, fueraZ = o.z+pasoZ;
                const x = limitar(fueraX,margenX,1-margenX), z = limitar(fueraZ,margenZ,1-margenZ);
                if (Math.abs(fueraX-x)>.000001 || Math.abs(fueraZ-z)>.000001) bloqueo = { limite:true };
                const enDiagonal = conflicto({...o,x,z},h);
                if (!enDiagonal) {
                    Object.assign(o,{x,z});
                    continue;
                }
                bloqueo = enDiagonal;
                // Preserve movement on the free axis at a corner.
                if (x!==o.x && !conflicto({...o,x},h)) o.x = x;
                if (z!==o.z && !conflicto({...o,z},h)) o.z = z;
            }
        }
        const movido = Math.abs(o.x-anterior.x)>1e-7 || Math.abs(o.z-anterior.z)>1e-7;
        if (movido) h.editado = true;
        return { movido, bloqueo };
    }
    function avisoMovimiento(bloqueo) {
        if (!bloqueo) return;
        const o = bloqueo.objeto;
        const mensaje = o?.tipo==='puerta' ? 'La puerta necesita espacio libre.' :
            o ? `El elemento choca con ${catalogo[o.tipo].nombre.toLowerCase()}.` :
                bloqueo.pared ? 'Este elemento no cabe en esa pared.' : 'El elemento llegó al límite del ambiente.';
        avisar(mensaje,o,bloqueo.pared ? 'pared' : 'movimiento');
    }
    function arrastrarPorPared(o, x, z) {
        const h = actual(), anterior = ladoMuro(o);
        const candidatos = paredes.map(muro => {
            const horizontal = ejeMuro(muro)==='x';
            const longitud = horizontal ? h.ancho : h.largo;
            const centro = limitar(horizontal ? x : z,0,longitud);
            const [px,pz] = puntoMuro(muro,centro,0,h.ancho,h.largo);
            return { muro, centro, longitud, distancia:Math.hypot(px-x,pz-z) };
        });
        const origen = candidatos.find(p=>p.muro===anterior);
        const cercano = candidatos.reduce((a,b)=>a.distancia<=b.distancia ? a : b);
        // Cerca de una esquina, conserva la pared actual hasta que el gesto apunte claramente a otra.
        const margenGesto = limitar(Math.min(h.ancho,h.largo)*.035,.035,.18);
        const destino = cercano.distancia+margenGesto<origen.distancia ? cercano : origen;
        if (destino.muro===anterior) {
            const delta = destino.centro-coordenadaMuro(o)*destino.longitud;
            const cambio = ejeMuro(anterior)==='x' ? moverObjeto(o,delta,0) : moverObjeto(o,0,delta);
            return { movido:cambio.movido,bloqueo:cambio.bloqueo?.objeto ? cambio.bloqueo : null };
        }
        const margen = dimensiones(o).ancho/2;
        if (destino.longitud < 2*margen) return { movido:false,bloqueo:{ pared:true } };
        const centro = limitar(destino.centro,margen,destino.longitud-margen)/destino.longitud;
        const [nx,nz] = puntoMuro(destino.muro,centro,0,1,1);
        const candidato = { ...o,muro:destino.muro,x:nx,z:nz };
        const choque = conflicto(candidato,h);
        if (choque) return { movido:false,bloqueo:{ ...choque,pared:true } };
        Object.assign(o,candidato);
        h.editado = true;
        return { movido:true };
    }
    function cambiarMuroSeleccionado(lado) {
        const h = actual();
        const o = h.objetos.find(item=>item.id===seleccionado);
        if (!o || !enPared(o.tipo) || !paredes.includes(lado) || lado===ladoMuro(o)) return;
        const centro = coordenadaMuro(o);
        const [x,z] = puntoMuro(lado,centro,0,1,1);
        const candidato = { ...o, muro:lado, x, z };
        if (!ubicarSinChoques(candidato,h,h.objetos)) {
            const choque=conflicto(candidato,h);
            actualizar();
            avisar(choque?.objeto ? `La ubicación está ocupada por ${catalogo[choque.objeto.tipo].nombre.toLowerCase()}.` : 'Este elemento no cabe en la pared seleccionada.', choque?.objeto, 'pared');
            return false;
        }
        antesDeCambiar();
        Object.assign(o,candidato);
        h.editado = true;
        if (preferencias.vista==='3d' && !camaras[preferencias.orientacion].muros.includes(lado)) {
            preferencias.orientacion = camaras.findIndex(camara=>camara.muros.includes(lado));
        }
        cambiar('Elemento trasladado a la pared seleccionada.');
        return true;
    }

    const propuestasMedidas = ['largo','ancho','alto'];
    let propuestaPendiente;
    let folioPropuesta = 0;
    const propuestaError = mensaje => ({ ok:false, mensaje });

    function registrarPropuesta(h, destino, omitidos, seleccion = null, opciones = {}) {
        const token = String(++folioPropuesta);
        propuestaPendiente = { token, habitacion:h, destino, seleccion, activa, firma:JSON.stringify(habitaciones), ...opciones };
        return { ok:true, token, destino, habitacion:describirHabitacion(h), omitidos };
    }

    function medidasPropuestas(medidas = {}, base) {
        const resultado = {};
        for (const eje of propuestasMedidas) {
            const valor = medidas?.[eje] ?? base?.[eje];
            const [minimo,maximo] = limites(eje);
            if (!Number.isFinite(valor) || valor < minimo || valor > maximo) {
                return propuestaError(valor == null ? `Indica el ${eje === 'alto' ? 'valor de la altura' : eje} en metros para preparar el ambiente.`
                    : `La medida de ${eje === 'alto' ? 'altura' : eje} debe estar entre ${fmt(minimo)} y ${fmt(maximo)} m.`);
            }
            resultado[eje] = redondear(valor);
        }
        return { ok:true, resultado };
    }

    function prepararPropuesta(datos, destino = 'nuevo') {
        propuestaPendiente = null;
        if (!datos || !['nuevo','actual'].includes(destino)) return propuestaError('Selecciona cómo quieres usar el diseño.');
        if (arrastre) return propuestaError('Termina de arrastrar el elemento para continuar.');
        const esNuevo = destino === 'nuevo';
        if (esNuevo && habitaciones.length >= MAX_HABITACIONES) return propuestaError('El proyecto ya tiene el máximo de ambientes. Puedes trabajar sobre el ambiente actual.');
        const remodelacion = datos.remodelacion;
        const anterior = remodelacion?.vinculado || actual();
        const modelo = datos.modelo && Object.hasOwn(modelos, datos.modelo) ? modelos[datos.modelo] : null;
        if (datos.modelo && !modelo) return propuestaError('Ese modelo no está disponible en el planificador.');
        const categoria = datos.categoria || modelo?.categoria || (!esNuevo && anterior.categoria);
        if (!Object.hasOwn(opcionesCategoria,categoria)) return propuestaError('Elige un tipo de ambiente del planificador.');
        if (modelo && modelo !== modelos.personalizado && modelo.categoria !== categoria) return propuestaError('El modelo y el tipo de ambiente deben coincidir.');
        const base = !esNuevo && remodelacion ? anterior : modelo || (!esNuevo && anterior) || (remodelacion && modelos.personalizado);
        const medidas = medidasPropuestas(datos.medidas, base);
        if (!medidas.ok) return medidas;

        let correlativoTemporal = 0;
        const idTemporal = () => `mavi-${++correlativoTemporal}`;
        let h = esNuevo ? crearHabitacion({ categoria, ...medidas.resultado, objetos:[] }, habitaciones.length,idTemporal) : clonar(anterior);
        const omitidos = [];
        if (!esNuevo) {
            const ejes = [...propuestasMedidas].sort((a,b)=>(medidas.resultado[b]-h[b])-(medidas.resultado[a]-h[a]));
            for (const eje of ejes) {
                const valor = medidas.resultado[eje];
                if (h[eje] === valor) continue;
                const { candidato,bloqueo } = ajustarDimension(h,h,eje,valor);
                if (bloqueo || candidato[eje] !== valor) {
                    return propuestaError(`La medida solicitada no cabe con ${catalogo[bloqueo?.tipo]?.nombre.toLowerCase() || 'los elementos del ambiente'}. El valor disponible queda en ${fmt(candidato[eje])} m.`);
                }
                h = candidato;
            }
            h.categoria = categoria;
        }
        if (remodelacion) {
            h.propuestaId = remodelacion.id;
            h.medidasEjemplo = propuestasMedidas.filter(eje => datos.medidas?.[eje] == null);
            if (h.medidasEjemplo.length) omitidos.push('El dibujo usa medidas de ejemplo en los campos que faltan. Completa las medidas reales para calcular los trabajos que dependen de ellas.');
            if (remodelacion.nombre && !remodelacion.vinculado) h.nombre = remodelacion.nombre;
            retirarTrabajosDePropuesta(h, datos, remodelacion.id);
        }

        const modelosObjetos = modelo?.objetos || [];
        const solicitados = Array.isArray(datos.objetos) ? datos.objetos.slice(0,MAX_ELEMENTOS) : [];
        const tipos = [...new Set([...modelosObjetos,...solicitados,...Object.keys(remodelacion?.trabajosObjetos || {})])].sort((a,b)=>Number(enPared(b))-Number(enPared(a)));
        const disponibles = opcionesCategoria[categoria];
        for (const tipo of tipos) {
            if (!disponibles.includes(tipo)) {
                omitidos.push(`${Object.hasOwn(catalogo,tipo) ? catalogo[tipo].nombre : 'Un elemento solicitado'} no está disponible para este ambiente.`);
                continue;
            }
            const trabajoObjeto = remodelacion?.trabajosObjetos?.[tipo];
            const cantidad = tipo === 'luminaria' && Number.isInteger(trabajoObjeto?.cantidad) ? limitar(trabajoObjeto.cantidad,1,30) : 1;
            const existentes = h.objetos.filter(o => o.tipo === tipo);
            if (trabajoObjeto && remodelacion) vincularObjetosExistentes(existentes, cantidad, trabajoObjeto, h, remodelacion.id, omitidos);
            const esModelo = modelosObjetos.includes(tipo);
            let colocados = existentes.length;
            for (; colocados < cantidad && h.objetos.length < MAX_ELEMENTOS; colocados++) {
                const ubicacion = esModelo ? posicionModelo(categoria,tipo,h.objetos.length) : posicion(tipo,h.objetos.length);
                if (!esModelo && !enPared(tipo) && !enTecho(tipo)) {
                    if (datos.preferencia==='minimalista') ubicacion.z = .22;
                    if (datos.preferencia==='almacenamiento' && ['armario','encimera','estanteria'].includes(tipo)) {
                        ubicacion.x = .78;
                        ubicacion.z = .22;
                    }
                }
                const objeto = { id:idTemporal(), tipo,giro:0,...ubicacion };
                if (remodelacion && catalogo[tipo].abertura) objeto.referenciaPropuesta = true;
                if (trabajoObjeto) adaptarObjetoPropuesta(objeto, trabajoObjeto, null, remodelacion.id, omitidos);
                if (!ubicarSinChoques(objeto,h,h.objetos)) break;
                h.objetos.push(objeto);
            }
            if (colocados < cantidad) {
                const etiqueta = catalogo[tipo].nombre;
                omitidos.push(cantidad === 1 ? `${etiqueta} queda fuera de la propuesta porque no se encontró espacio.`
                    : `${etiqueta}: se colocaron ${colocados} de ${cantidad}; el espacio disponible limita las demás.`);
            }
        }
        for (const [id, acabado] of Object.entries(datos.acabados || {})) {
            if (!Object.hasOwn(superficies,id)) continue;
            const anterior = h.acabados?.[id];
            if (anterior?.trabajo && (!remodelacion || (anterior.incluir && acabado?.incluir !== true && anterior.propuestaId !== remodelacion.id))) {
                omitidos.push(`${superficies[id]} conserva el acabado que ya configuraste.`);
                continue;
            }
            const config = acabado && window.MVTrabajos3D?.configurarAcabado(id,acabado.trabajo,anterior || {},acabado);
            if (!config) {
                omitidos.push(`${superficies[id]} no tiene ese acabado en el catálogo.`);
                continue;
            }
            if (remodelacion) {
                const ficha = window.MVPlanCostos?.trabajo(acabado.trabajo);
                if (ficha?.formatos.some(formato => formato.id === acabado.formato)) config.formato = acabado.formato;
                else if (anterior?.trabajo === config.trabajo) config.formato = anterior.formato ?? config.formato;
                conservarTarifas(config, acabado, anterior);
                config.propuestaId = remodelacion.id;
            }
            h.acabados = { ...h.acabados,[id]:config };
        }
        if (remodelacion) aplicarAdicionales(h, datos.adicionales, remodelacion.id);
        const sinCambios = !esNuevo && JSON.stringify(h) === JSON.stringify(anterior);
        if (sinCambios && !remodelacion) {
            return { ...propuestaError('La propuesta no contiene cambios aplicables para este ambiente.'), omitidos };
        }
        return registrarPropuesta(h,destino,omitidos,null,{ sinCambios, mantenerActivo: Boolean(remodelacion?.vinculado) });
    }

    function retirarTrabajosDePropuesta(h, datos, propuestaId) {
        for (const [id, config] of Object.entries(h.acabados || {})) {
            if (config?.propuestaId === propuestaId && !datos.acabados?.[id]) Object.assign(config, { incluir:false, soloVisual:true });
        }
        for (const [id, seleccion] of Object.entries(h.adicionales || {})) {
            for (const [clave, config] of Object.entries(seleccion || {})) {
                if (config?.propuestaId === propuestaId && !datos.adicionales?.[id]?.[clave]) config.incluir = false;
            }
        }
        for (const objeto of h.objetos) {
            if (objeto.trabajo?.propuestaId === propuestaId && !datos.remodelacion.trabajosObjetos?.[objeto.tipo]) delete objeto.trabajo;
        }
    }

    function aplicarAdicionales(h, adicionales = {}, propuestaId) {
        for (const [superficie, seleccion] of Object.entries(adicionales)) {
            for (const trabajo of window.MVPlanCostos?.opcionesAdicionales(superficie) || []) {
                const opcion = seleccion?.[trabajo.id];
                if (!opcion) continue;
                h.adicionales ||= {};
                const anterior = h.adicionales[superficie]?.[trabajo.id];
                const cantidad = Number.isFinite(opcion.cantidad) && opcion.cantidad > 0 ? opcion.cantidad : null;
                const config = { ...anterior, incluir: opcion.incluir === true, cantidad, propuestaId };
                conservarTarifas(config, opcion, anterior);
                h.adicionales[superficie] = { ...h.adicionales[superficie], [trabajo.id]: config };
            }
        }
    }

    function conservarTarifas(config, opcion, anterior) {
        const compatible = anterior && anterior.trabajo === config.trabajo && anterior.formato === config.formato;
        const precioValido = valor => Number.isFinite(valor) && valor >= 0 && valor <= 1e7;
        if (opcion.precios && typeof opcion.precios === 'object' && !Array.isArray(opcion.precios)) {
            config.precios = Object.fromEntries(Object.entries(opcion.precios).filter(([id,valor]) => /^\d{1,2}$/.test(id) && precioValido(valor)));
        } else if (compatible && anterior.precios) config.precios = anterior.precios;
        if (opcion.tarifaLabor === null || precioValido(opcion.tarifaLabor)) config.tarifaLabor = opcion.tarifaLabor;
        else if (compatible && anterior.tarifaLabor != null) config.tarifaLabor = anterior.tarifaLabor;
        if (Number.isInteger(opcion.manos) && opcion.manos >= 1 && opcion.manos <= 4) config.manos = opcion.manos;
        if (Number.isFinite(opcion.desperdicio) && opcion.desperdicio >= 0 && opcion.desperdicio <= 50) config.desperdicio = opcion.desperdicio;
    }

    function confirmarMedidasDeAbertura(objeto, medidas = {}) {
        if (!objeto.referenciaPropuesta) return;
        const pendientes = (objeto.medidasDeReferencia || ['ancho','alto']).filter(eje => !Number.isFinite(medidas[eje]));
        if (!pendientes.length) {
            objeto.referenciaPropuesta = false;
            objeto.medidasDeReferencia = [];
        } else if (pendientes.length < 2) objeto.medidasDeReferencia = pendientes;
    }

    function vincularObjetosExistentes(objetos, cantidad, opcion, habitacion, propuestaId, omitidos) {
        const orden = [...objetos].sort((a,b) => Number(b.trabajo?.propuestaId === propuestaId) - Number(a.trabajo?.propuestaId === propuestaId));
        for (const objeto of orden.slice(0,cantidad)) adaptarObjetoPropuesta(objeto, opcion, habitacion, propuestaId, omitidos);
        for (const objeto of orden.slice(cantidad)) {
            if (objeto.trabajo?.propuestaId === propuestaId) delete objeto.trabajo;
        }
    }

    function adaptarObjetoPropuesta(objeto, opcion, habitacion, propuestaId, omitidos) {
        const ficha = window.MVPlanCostos?.opcionesElemento(objeto.tipo).find(item => item.clave === opcion.clave);
        if (!ficha?.modos.some(modo => modo.id === opcion.modo)) return;
        const candidato = { ...objeto };
        const medidasEjemplo = [];
        for (const eje of ['ancho','fondo','alto']) {
            const valor = opcion.medidas?.[eje];
            if (Number.isFinite(valor) && valor >= .02 && valor <= 30) candidato[eje] = redondear(valor,3);
            else medidasEjemplo.push(eje);
        }
        confirmarMedidasDeAbertura(candidato, Object.fromEntries(['ancho','alto'].filter(eje => !medidasEjemplo.includes(eje)).map(eje => [eje,candidato[eje]])));
        if (habitacion && conflicto(candidato,habitacion)) {
            omitidos.push(`${catalogo[objeto.tipo].nombre} conserva sus medidas porque el cambio no cabe.`);
            return;
        }
        const anterior = objeto.trabajo;
        const material = ficha.materiales.find(item => item.id === opcion.material)?.id || ficha.materiales[0]?.id;
        const compatible = anterior?.clave === ficha.clave && anterior.modo === opcion.modo && anterior.material === material;
        candidato.trabajo = {
            ...(compatible ? anterior : {}), clave: ficha.clave, modo: opcion.modo, material, propuestaId,
            medidasPendientes: opcion.medidasPendientes === true && Boolean(medidasEjemplo.length), medidasEjemplo
        };
        conservarTarifas(candidato.trabajo, opcion);
        Object.assign(objeto,candidato);
    }

    function prepararRemodelacion(datos, destino = 'nuevo') {
        propuestaPendiente = null;
        const { propuestaId, nombre, trabajosObjetos } = datos || {};
        if (typeof propuestaId !== 'string' || !/^[a-z\d_-]{1,90}$/i.test(propuestaId)) return propuestaError('Abre primero una propuesta de remodelación.');
        const vinculado = habitaciones.find(h => h.propuestaId === propuestaId);
        if (vinculado && (destino === 'nuevo' || (destino === 'actual' && actual() !== vinculado))) {
            return { ...propuestaError(`La propuesta ya está vinculada a ${vinculado.nombre}. Puedes revisar ese ambiente.`), habitacion:describirHabitacion(vinculado) };
        }
        if (destino === 'vinculado' && !vinculado) return propuestaError('La propuesta todavía no tiene un ambiente vinculado.');
        const remodelacion = { id:propuestaId, nombre:typeof nombre === 'string' ? nombre.trim().slice(0,32) : '', trabajosObjetos,
            vinculado:destino === 'vinculado' ? vinculado : null };
        return prepararPropuesta({ ...datos, remodelacion }, destino === 'vinculado' ? 'actual' : destino);
    }

    function prepararPosicion(id, giro) {
        propuestaPendiente = null;
        const h = clonar(actual());
        const objeto = h.objetos.find(o=>o.id===id);
        if (!objeto) return propuestaError('Selecciona el elemento que quieres ubicar.');
        if (arrastre) return propuestaError('Termina de arrastrar el elemento para continuar.');
        const anterior = { ...objeto };
        if (Number.isInteger(giro) && !enPared(objeto.tipo) && !enTecho(objeto.tipo)) objeto.giro = giroNormalizado(giro);
        if (!ubicarSinChoques(objeto,h,h.objetos)) return propuestaError('No encontré una posición que cumpla los límites del visualizador. Puedes mover otro elemento e intentarlo otra vez.');
        if (anterior.x===objeto.x && anterior.z===objeto.z && anterior.giro===objeto.giro) return propuestaError('El elemento ya está en una ubicación válida.');
        return registrarPropuesta(h,'actual',[],objeto.id);
    }

    function aplicarPropuesta(token) {
        if (!propuestaPendiente || token !== propuestaPendiente.token) return propuestaError('La propuesta ya no está disponible. Prepara una nueva para continuar.');
        const { habitacion:h,destino,seleccion,firma,sinCambios,mantenerActivo } = propuestaPendiente;
        if (arrastre || activa !== propuestaPendiente.activa || JSON.stringify(habitaciones)!==firma) {
            propuestaPendiente = null;
            return propuestaError('El diseño cambió después de la vista previa. Prepara la propuesta nuevamente.');
        }
        propuestaPendiente = null;
        if (sinCambios) return { ok:true, destino, habitacion:describirHabitacion(h), sinCambios:true };
        antesDeCambiar();
        h.objetos.forEach(o=>{ if (o.id.startsWith('mavi-')) o.id = nuevoId(); });
        h.editado = true;
        if (destino === 'nuevo') {
            h.id = nuevoId();
            habitaciones.push(h);
        } else habitaciones[habitaciones.findIndex(item=>item.id===h.id)] = h;
        if (!mantenerActivo) {
            activa = h.id;
            seleccionado = seleccion;
            superficie = null;
        }
        cambiar(destino === 'nuevo' ? 'Ambiente creado desde la propuesta.' : 'Propuesta aplicada al ambiente.');
        return { ok:true, destino,habitacion:describirHabitacion(h) };
    }

    function cancelarPropuesta(token) {
        if (!propuestaPendiente || token !== propuestaPendiente.token) return false;
        propuestaPendiente = null;
        return true;
    }

    function pedirConfirmacion(titulo,mensaje,aceptar,cancelar) {
        return window.MVCotizacion?.confirmar?.(titulo,mensaje,aceptar,cancelar) ?? Promise.resolve(false);
    }
    function restituir(capturado) {
        ({ habitaciones, activa, seleccionado, superficie } = capturado);
    }
    function deshacer() {
        if (!historia.length) return false;
        futuro.push(captura());
        restituir(historia.pop());
        cambiar('Cambio deshecho.');
        return true;
    }
    function rehacer() {
        if (!futuro.length) return;
        historia.push(captura());
        restituir(futuro.pop());
        cambiar('Cambio rehecho.');
    }
    function guardarManual() {
        const ok = guardar();
        avisar(ok ? 'Cambios guardados.' : 'No se pudo guardar en este navegador.');
        return ok;
    }
    const vistas = ['3d','planta','sin-paredes','techo'];
    function vista(tipo) {
        if (!vistas.includes(tipo)) return false;
        preferencias.vista = tipo;
        if (tipo==='techo' && !seleccionado) superficie = 'techo';
        if (tipo!=='techo' && superficie==='techo') superficie = null;
        desplazamientoVista = { x:0, y:0 };
        guardar();
        actualizar();
        return true;
    }
    function girarCamara() {
        preferencias.orientacion = (preferencias.orientacion+1)%4;
        guardar();
        dibujar();
        publicar();
    }
    function actualizarZoom() {
        $('visual3d-modal-zoom-valor').textContent = `${Math.round(preferencias.zoom*100)} %`;
        $('visual3d-modal-menos').disabled = preferencias.zoom<=1;
        $('visual3d-modal-mas').disabled = preferencias.zoom>=3.4;
    }
    function ajustarZoom(nuevo) {
        preferencias.zoom = limitar(nuevo,1,3.4);
        if (preferencias.zoom===1) desplazamientoVista = { x:0, y:0 };
        guardar();
        actualizarZoom();
        if (modal.open) dibujarEscena(escenaAmpliada,true);
    }
    function restaurarGuardado(dato) {
        if (![2,3].includes(dato?.v) || !revisarHabitaciones(dato.habitaciones)) return false;
        habitaciones = dato.habitaciones;
        for (const h of habitaciones) {
            if (h.medidasEjemplo !== undefined) h.medidasEjemplo = propuestasMedidas.filter(eje => Array.isArray(h.medidasEjemplo) && h.medidasEjemplo.includes(eje));
            for (const o of h.objetos) {
                for (const eje of ['ancho','fondo','alto']) {
                    if (Object.hasOwn(o,eje) && (!Number.isFinite(o[eje]) || o[eje]<.02 || o[eje]>30)) delete o[eje];
                }
                if (!enPared(o.tipo)) continue;
                o.muro = ladoMuro(o);
                [o.x,o.z] = puntoMuro(o.muro,coordenadaMuro(o),0,1,1);
            }
        }
        activa = habitaciones.some(h=>h.id===dato.activa) ? dato.activa : habitaciones[0].id;
        correlativo = Math.max(correlativo,...habitaciones.flatMap(h=>[Number(h.id),...h.objetos.map(o=>Number(o.id))]));
        if (dato.v===3) {
            preferencias = { ...preferencias, ...dato.preferencias };
            if (!camaras[preferencias.orientacion]) preferencias.orientacion = 0;
            if (!vistas.includes(preferencias.vista)) preferencias.vista = '3d';
            preferencias.zoom = limitar(Number(preferencias.zoom)||1,1,3.4);
        } else {
            preferencias.estimacionAnterior = { pintura:dato.incluirPintura!==false, acabado:dato.acabado||'sin' };
        }
        return true;
    }
    try {
        const guardado = JSON.parse(localStorage.getItem(almacen)||'null');
        if (restaurarGuardado(guardado)) {
            const descartar = $('visual3d-recuperar');
            if (descartar) descartar.hidden = false;
        }
    } catch {}

    panel.querySelectorAll('[data-visual-modelo]').forEach(boton=>boton.addEventListener('click',async()=>{
        const anterior = actual();
        if (anterior.editado && !await pedirConfirmacion('¿Reemplazar este ambiente?','Se sustituirán las medidas, los elementos y los trabajos de este ambiente. Puedes deshacer el cambio.','Reemplazar ambiente','Conservar')) return;
        if (actual()!==anterior) return;
        const nuevo = crearHabitacion(modelos[boton.dataset.visualModelo],habitaciones.indexOf(anterior));
        if (!distribuirObjetos(nuevo)) {
            avisar('No fue posible colocar todos los elementos del modelo.');
            return;
        }
        antesDeCambiar();
        nuevo.id = anterior.id;
        habitaciones[habitaciones.indexOf(anterior)] = nuevo;
        seleccionado = null;
        superficie = null;
        cambiar();
    }));
    $('visual3d-agregar').addEventListener('click',()=>{
        if (habitaciones.length>=MAX_HABITACIONES) return;
        antesDeCambiar();
        const nuevo = crearHabitacion(modelos.personalizado,habitaciones.length);
        habitaciones.push(nuevo);
        activa = nuevo.id;
        seleccionado = null;
        superficie = null;
        cambiar();
    });
    $('visual3d-duplicar').addEventListener('click',()=>{
        if (habitaciones.length>=MAX_HABITACIONES) return;
        antesDeCambiar();
        const copia = clonar(actual());
        copia.id = nuevoId();
        copia.nombre = copia.nombre.slice(0,25)+' copia';
        delete copia.propuestaId;
        copia.objetos.forEach(o=>o.id = nuevoId());
        habitaciones.push(copia);
        activa = copia.id;
        seleccionado = null;
        superficie = null;
        cambiar();
    });
    $('visual3d-quitar').addEventListener('click',async()=>{
        const id = activa;
        if (habitaciones.length===1 || !await pedirConfirmacion('¿Eliminar este ambiente?','Se quitarán sus elementos y trabajos del diseño. Puedes deshacer el cambio.','Eliminar ambiente','Conservar')) return;
        if (habitaciones.length===1 || id!==activa) return;
        antesDeCambiar();
        habitaciones = habitaciones.filter(h=>h.id!==id);
        activa = habitaciones[0].id;
        seleccionado = null;
        superficie = null;
        cambiar();
    });
    $('visual3d-room-list').addEventListener('click',e=>{
        const boton = e.target.closest('[data-room]');
        if (!boton) return;
        activa = boton.dataset.room;
        seleccionado = null;
        superficie = null;
        guardar();
        actualizar();
        $('visual3d-room-list').querySelector(`[data-room="${activa}"]`)?.focus({preventScroll:true});
    });
    $('visual3d-deshacer').addEventListener('click',deshacer);
    document.querySelectorAll('[data-visual-deshacer]').forEach(b=>b.addEventListener('click',deshacer));
    document.querySelectorAll('[data-visual-rehacer]').forEach(b=>b.addEventListener('click',rehacer));
    document.querySelectorAll('[data-visual-guardar]').forEach(b=>b.addEventListener('click',guardarManual));
    document.querySelectorAll('[data-visual-vista]').forEach(b=>b.addEventListener('click',()=>vista(b.dataset.visualVista)));
    $('visual3d-nombre').addEventListener('change',e=>{
        const valor = e.target.value.trim().replace(/\s+/g,' ').slice(0,32);
        if (!valor) { actualizar(); return; }
        const h = actual();
        if (valor===h.nombre) return;
        antesDeCambiar();
        h.nombre = valor;
        h.editado = true;
        cambiar();
    });
    $('visual3d-categoria').addEventListener('change',e=>{
        const h = actual(), categoria = e.target.value;
        if (!Object.hasOwn(opcionesCategoria,categoria) || h.categoria===categoria) return;
        antesDeCambiar();
        h.categoria = categoria;
        h.editado = true;
        cambiar();
    });
    for (const eje of ['largo','ancho','alto']) {
        const campo = $('visual3d-'+eje);
        campo.addEventListener('change',()=>nuevaDimension(eje,numero(campo.value),false,!campo.validity.badInput));
        $('visual3d-'+eje+'-rango')?.addEventListener('input',e=>nuevaDimension(eje,Number(e.target.value)));
    }
    panel.querySelectorAll('[data-cambiar]').forEach(b=>b.addEventListener('click',()=>{
        const eje = b.dataset.cambiar;
        nuevaDimension(eje,redondear(actual()[eje]+Number(b.dataset.delta)));
    }));
    $('visual3d-orientar').addEventListener('click',girarCamara);
    $('visual3d-modal-girar').addEventListener('click',girarCamara);
    function abrirAmpliado() {
        if (!modal.open) {
            modal.showModal();
            actualizar();
        }
        return true;
    }
    $('visual3d-ampliar').addEventListener('click',abrirAmpliado);
    $('visual3d-modal-cerrar').addEventListener('click',()=>modal.close());
    modal.addEventListener('close',()=>{ arrastreVista = null; });
    modal.addEventListener('click',e=>{ if (e.target===modal) modal.close(); });
    $('visual3d-modal-menos').addEventListener('click',()=>ajustarZoom(redondear(preferencias.zoom-.3,1)));
    $('visual3d-modal-mas').addEventListener('click',()=>ajustarZoom(redondear(preferencias.zoom+.3,1)));
    function centrarVista() {
        desplazamientoVista = { x:0,y:0 };
        ajustarZoom(1);
    }
    $('visual3d-modal-centrar').addEventListener('click',centrarVista);
    escenaAmpliada.addEventListener('wheel',e=>{
        if (!modal.open) return;
        e.preventDefault();
        ajustarZoom(redondear(preferencias.zoom+(e.deltaY<0?.2:-.2),1));
    },{passive:false});
    for (const id of ['visual3d-rotacion','visual3d-modal-rotacion']) {
        $(id).addEventListener('input',e=>rotarSeleccion(Number(e.target.value)));
    }
    document.querySelectorAll('[data-girar-objeto]').forEach(b=>b.addEventListener('click',()=>{
        const o = actual().objetos.find(item=>item.id===seleccionado);
        if (o) rotarSeleccion(anguloObjeto(o)+Number(b.dataset.girarObjeto));
    }));
    document.querySelectorAll('[data-control-muro] select').forEach(c=>c.addEventListener('change',e=>cambiarMuroSeleccionado(e.target.value)));
    $('visual3d-modal-buscar').addEventListener('input',actualizarCatalogoModal);
    $('visual3d-modal-grupo').addEventListener('change',actualizarCatalogoModal);

    function insertarObjeto(tipo, original) {
        const h = actual();
        if (!Object.hasOwn(catalogo,tipo) || h.objetos.length>=MAX_ELEMENTOS) return false;
        const conexion = h.objetos.find(o=>o.id===seleccionado && conectanLuz(tipo,o.tipo));
        const destino = conexion ? {x:conexion.x,z:conexion.z} : posicion(tipo,h.objetos.length);
        const objeto = original ? { ...clonar(original), id:nuevoId() } :
            { id:nuevoId(), tipo, ...destino, giro:0 };
        if (!ubicarSinChoques(objeto,h,h.objetos)) {
            avisar('No hay espacio disponible para añadir otro elemento.',null,'insercion',{ tipo });
            return false;
        }
        antesDeCambiar();
        h.objetos.push(objeto);
        h.editado = true;
        seleccionado = objeto.id;
        superficie = null;
        if (enPared(tipo) && preferencias.vista==='3d' && !camaras[preferencias.orientacion].muros.includes(ladoMuro(objeto))) {
            preferencias.orientacion = camaras.findIndex(camara=>camara.muros.includes(ladoMuro(objeto)));
        }
        cambiar();
        return true;
    }
    $('visual3d-anadir-objeto').addEventListener('click',()=>insertarObjeto($('visual3d-elemento').value));
    $('visual3d-modal-catalogo-lista').addEventListener('click',e=>{
        const tipo = e.target.closest('[data-agregar-objeto]')?.dataset.agregarObjeto;
        if (tipo) insertarObjeto(tipo);
    });
    document.querySelectorAll('[data-duplicar-objeto]').forEach(b=>b.addEventListener('click',()=>{
        const o = actual().objetos.find(item=>item.id===seleccionado);
        if (o) insertarObjeto(o.tipo,o);
    }));
    function borrarObjeto() {
        const h = actual();
        if (!seleccionado) return;
        antesDeCambiar();
        h.objetos = h.objetos.filter(o=>o.id!==seleccionado);
        h.editado = true;
        seleccionado = null;
        cambiar('Elemento quitado.');
    }
    const botonesBorrar = new Set([$('visual3d-borrar-objeto'),...document.querySelectorAll('[data-borrar-objeto]')]);
    botonesBorrar.forEach(b=>b?.addEventListener('click',borrarObjeto));
    function moverSeleccion(direccion) {
        const h = actual();
        const o = h.objetos.find(item=>item.id===seleccionado);
        if (!o || !direccion) return;
        const previo = captura();
        const resultado = moverObjeto(o,direccion[0],direccion[1]);
        if (resultado.movido) {
            historia.push(previo);
            if (historia.length>20) historia.shift();
            futuro = [];
            cambiar();
        }
        avisoMovimiento(resultado.bloqueo);
    }
    const direcciones = { izquierda:[-.10,0], derecha:[.10,0], arriba:[0,-.10], abajo:[0,.10] };
    document.querySelectorAll('[data-mover]').forEach(b=>b.addEventListener('click',()=>moverSeleccion(direcciones[b.dataset.mover])));

    let suprimirClick = 0;
    const teclaDireccion = { ArrowLeft:'izquierda', ArrowRight:'derecha', ArrowUp:'arriba', ArrowDown:'abajo' };
    for (const escena of [svg,escenaAmpliada]) {
        escena.setAttribute('role','group');
        escena.addEventListener('keydown',e=>{
            const asa = e.target.closest('[data-eje]');
            const obj = e.target.closest('[data-objeto]');
            const cara = e.target.closest('[data-superficie]');
            if (asa && teclaDireccion[e.key]) {
                e.preventDefault();
                const eje = asa.dataset.eje;
                const signo = e.key==='ArrowUp'||e.key==='ArrowRight' ? 1 : -1;
                nuevaDimension(eje,redondear(actual()[eje]+signo*(e.shiftKey?.5:.1)));
                escena.querySelector(`[data-eje="${eje}"]`)?.focus({preventScroll:true});
            } else if (obj && (teclaDireccion[e.key] || e.key==='Enter' || e.key===' ')) {
                e.preventDefault();
                const id = obj.dataset.objeto;
                if (id!==seleccionado) seleccionarObjeto(id);
                if (teclaDireccion[e.key]) moverSeleccion(direcciones[teclaDireccion[e.key]]);
                escena.querySelector(`[data-objeto="${id}"]`)?.focus({preventScroll:true});
            } else if (cara && ['Enter',' '].includes(e.key)) {
                e.preventDefault();
                seleccionarSuperficie(cara.dataset.superficie);
                escena.querySelector(`[data-superficie="${superficie}"]`)?.focus({preventScroll:true});
            }
        });
        escena.addEventListener('click',e=>{
            if (Date.now()<suprimirClick) return;
            const obj = e.target.closest('[data-objeto]');
            const cara = e.target.closest('[data-superficie]');
            if (obj && obj.dataset.objeto!==seleccionado) seleccionarObjeto(obj.dataset.objeto);
            else if (cara) seleccionarSuperficie(cara.dataset.superficie);
        });
        escena.addEventListener('pointerdown',e=>{
            if (!e.isPrimary || e.button!==0 || arrastre || arrastreVista) return;
            const asa = e.target.closest('[data-eje]');
            const obj = e.target.closest('[data-objeto]');
            const escala = escalas.get(escena);
            const matriz = escena.getScreenCTM()?.inverse();
            if (!escala || !matriz) return;
            const punto = new DOMPoint(e.clientX,e.clientY).matrixTransform(matriz);
            if (!asa && !obj) {
                if (escena===escenaAmpliada && preferencias.zoom>1) {
                    arrastreVista = { id:e.pointerId, punto, matriz, offsets:{...desplazamientoVista} };
                }
                return;
            }
            e.preventDefault();
            const idObjeto = obj?.dataset.objeto;
            if (idObjeto && idObjeto!==seleccionado) seleccionarObjeto(idObjeto);
            try { escena.setPointerCapture(e.pointerId); } catch {}
            const eje = asa?.dataset.eje;
            const h = actual();
            const objeto = idObjeto && h.objetos.find(o=>o.id===idObjeto);
            const anclajePared = objeto && enPared(objeto.tipo) ? [objeto.x*h.ancho,objeto.z*h.largo] : null;
            arrastre = {
                id:e.pointerId,punto,matriz,escala,eje,anclajePared,elemento:idObjeto,inicial:h[eje],
                previo:captura(),cambio:false,ultimo:punto,avisos:new Set()
            };
        });
    }
    window.addEventListener('pointermove',e=>{
        if (arrastreVista?.id===e.pointerId) {
            const { punto, matriz, offsets } = arrastreVista;
            const nuevo = new DOMPoint(e.clientX,e.clientY).matrixTransform(matriz);
            if (Math.hypot(nuevo.x-punto.x,nuevo.y-punto.y)<2 && !arrastreVista.cambio) return;
            desplazamientoVista.x = offsets.x+punto.x-nuevo.x;
            desplazamientoVista.y = offsets.y+punto.y-nuevo.y;
            arrastreVista.cambio = true;
            dibujarEscena(escenaAmpliada,true);
            return;
        }
        if (arrastre?.id!==e.pointerId) return;
        const { punto, matriz, escala:{a,b,c,d,sz}, eje } = arrastre;
        const nuevo = new DOMPoint(e.clientX,e.clientY).matrixTransform(matriz);
        let cambio;
        if (eje) {
            const dx = nuevo.x-punto.x, dy = nuevo.y-punto.y;
            const [px,py] = eje==='ancho' ? [a,c] : [b,d];
            const delta = eje==='alto' ? -dy/sz : (dx*px+dy*py)/(px*px+py*py);
            const [min,max] = limites(eje);
            cambio = nuevaDimension(eje,redondear(limitar(arrastre.inicial+delta,min,max),1),true);
        } else {
            const o = actual().objetos.find(item=>item.id===arrastre.elemento);
            if (!o) return;
            const origen = arrastre.anclajePared ? punto : arrastre.ultimo;
            const dx = nuevo.x-origen.x, dy = nuevo.y-origen.y;
            const det = a*d-b*c;
            const mx = limitar((dx*d-dy*b)/det,-60,60);
            const mz = limitar((dy*a-dx*c)/det,-60,60);
            const resultado = arrastre.anclajePared
                ? arrastrarPorPared(o,arrastre.anclajePared[0]+mx,arrastre.anclajePared[1]+mz) : moverObjeto(o,mx,mz);
            arrastre.ultimo = nuevo;
            cambio = resultado.movido;
            avisoMovimiento(resultado.bloqueo);
        }
        if (cambio) {
            arrastre.cambio = true;
            actualizar({ ligero:true });
        }
    });
    function terminarArrastre(e) {
        if (arrastreVista?.id===e.pointerId) {
            if (arrastreVista.cambio) suprimirClick = Date.now()+180;
            arrastreVista = null;
        }
        if (arrastre?.id!==e.pointerId) return;
        const { cambio, previo } = arrastre;
        arrastre = null;
        if (cambio) {
            historia.push(previo);
            if (historia.length>20) historia.shift();
            futuro = [];
            suprimirClick = Date.now()+180;
            cambiar();
        }
    }
    window.addEventListener('pointerup',terminarArrastre);
    window.addEventListener('pointercancel',terminarArrastre);

    $('visual3d-restaurar')?.addEventListener('click',()=>{
        const caja = $('visual3d-recuperar');
        if (caja) caja.hidden = true;
        avisar('Diseño recuperado.');
    });
    $('visual3d-olvidar')?.addEventListener('click',async()=>{
        if (!await pedirConfirmacion('¿Borrar el diseño?', 'Se borrarán los ambientes y trabajos del planificador. Puedes deshacer el cambio durante esta visita.', 'Borrar diseño', 'Conservar')) return;
        antesDeCambiar();
        habitaciones = [crearHabitacion()];
        activa = habitaciones[0].id;
        seleccionado = null;
        superficie = null;
        preferencias = { orientacion:0, vista:'3d', zoom:1 };
        desplazamientoVista = { x:0,y:0 };
        const caja = $('visual3d-recuperar');
        if (caja) caja.hidden = true;
        cambiar('Diseño borrado.');
    });
    window.addEventListener('mv:diseno-desvinculado',()=>{
        planoAplicado = false;
        actualizarResumen();
    });

    function preferir(datos) {
        preferencias = { ...preferencias, ...clonar(datos) };
        guardar();
        publicar();
    }
    function filtrarCatalogo(ids) {
        tiposFiltrados = ids ? new Set(ids) : null;
        actualizarCatalogos();
    }
    function marcarAplicado() {
        planoAplicado = true;
        actualizarResumen();
    }
    function abrirRemodelacion(id) {
        if (id && habitaciones.some(h => h.id === id) && activa !== id) {
            activa = id;
            seleccionado = null;
            superficie = null;
            guardar();
            actualizar();
        }
        const opciones = $('cotizacion-opciones');
        if (opciones) opciones.open = true;
        panel.open = true;
        panel.querySelector('summary')?.focus({ preventScroll:true });
        panel.scrollIntoView({ block:'start' });
    }
    window.MVPlano3D = {
        estado, editarHabitacion, editarObjeto, seleccionarObjeto, seleccionarSuperficie, preferir,
        datosFicha, capturarFicha,
        avisar, guardar:guardarManual, deshacer, rehacer, vista, filtrarCatalogo, marcarAplicado,
        prepararPropuesta, prepararRemodelacion, prepararPosicion, aplicarPropuesta, cancelarPropuesta, abrirRemodelacion, abrirAmpliado, girarCamara, centrarVista,
        cambiarMuroSeleccionado, agregarObjeto:tipo=>tiposPermitidos(actual()).includes(tipo) && insertarObjeto(tipo),
        catalogo:Object.fromEntries(opcionesVista.map(o=>[o.id,Object.freeze({...o})])),
        modelos:Object.freeze(Object.fromEntries(Object.entries(modelos).map(([id, modelo])=>[id,Object.freeze(describirModelo(modelo))]))),
        superficies:Object.freeze({...superficies})
    };
    actualizar();
    if (typeof ResizeObserver === 'function') {
        const observar = new ResizeObserver(()=>dibujar());
        observar.observe(svg);
        observar.observe(escenaAmpliada);
    }
})();

