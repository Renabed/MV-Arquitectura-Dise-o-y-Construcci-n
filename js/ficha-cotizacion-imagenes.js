(() => {
    'use strict';

    const nombres = {
        'Albañilería y Obra Civil': '<path d="M41 93h184M42 66h182M48 40h172v78H48zM108 40v26m58-26v26m-85 0v27m58-27v27m54-27v27m-85 0v25m58-25v25"/>',
        'Pintura y Acabados': '<rect x="60" y="47" width="105" height="31" rx="8" fill="#a5c5e6"/><path d="M165 61h21v34h-70v19m0-18v24"/><rect x="103" y="113" width="26" height="22" rx="6" fill="#dbeafb"/>',
        'Carpintería': '<rect x="68" y="35" width="126" height="103" rx="5"/><path d="M130 36v101m-61-77h125m-125 62h125m-61-52v16m-9-16v16"/>',
        'Electricidad e Iluminación': '<path d="M128 122v10m-23-10h46m-42-8h38m-29-12c0-12-19-19-19-39a29 29 0 0 1 58 0c0 20-19 27-19 39z" fill="#dbeafb"/><path d="M80 59H65m127 0h-15m-87-23-12-12m100 12 12-12m-62-2V10"/>',
        'Vidriería y Ventanería': '<rect x="63" y="35" width="130" height="107" rx="4" fill="#dbeafb"/><path d="M128 35v107M63 89h130m-105-21 19-20m-13 25 13-14m36 65 19-20m-13 25 13-14"/>',
        'Diseño de Interiores': '<path d="M57 43h146v97H57zm73 1v33h71m-143 19h30v42m44-47h49v31h-49z"/><circle cx="153" cy="106" r="8" fill="#dbeafb"/>',
        'Mobiliario personalizado': '<path d="M59 111V57h140v54zm16 0v22m108-22v22m-77-76v54m46-54v54m-33-27h17"/><path d="M61 101h137"/>',
        'Obras menores': '<path d="M49 135V48h162v87zm25 0V72h64v62m12-85v84m20-61h23m-23 18h23m-23 18h23"/>',
        'Mantenimiento': '<path d="M91 120 129 82a28 28 0 0 1 35-37l-16 17 15 15 16-16a28 28 0 0 1-37 35l-37 37a10 10 0 0 1-14-13z" fill="#dbeafb"/>'
    };
    const piso = '<path d="M45 116 88 60h121l-43 56H45zm43 0 43-56m-1 56 43-56m-4 29H66" fill="#dbeafb"/>';
    const generico = '<path d="M64 48h128v84H64zm22 27h83m-83 15h72m-72 15h56"/>';
    const numero = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 });
    const esc = valor => String(valor).replace(/[&<>"]/g, caracter => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[caracter]);
    const medido = valor => Number.isFinite(valor) && valor > 0 && valor <= 5000;

    function servicio(partida) {
        const especialidad = Object.hasOwn(nombres, partida?.servicio) ? partida.servicio : 'Trabajo de remodelación';
        const nombre = typeof partida?.trabajo === 'string' && partida.trabajo.trim() ? partida.trabajo.trim().slice(0, 110) : especialidad;
        const { longitud, ancho, superficie, cantidad, unidad } = partida || {};
        const dimensionado = ['piso', 'muro', 'techo', 'pared'].includes(superficie) && medido(longitud) && medido(ancho);
        const cantidadReal = Number.isFinite(cantidad) && cantidad > 0 && cantidad < 1e7;
        const medidas = dimensionado ? `${numero.format(longitud)} × ${numero.format(ancho)} m` : '';
        const metrado = cantidadReal ? `${numero.format(cantidad)}${typeof unidad === 'string' && unidad.trim() ? ` ${unidad.trim().slice(0, 16)}` : ''}` : '';
        let figura = superficie === 'piso' || partida?.superficieId === 'piso' ? piso : nombres[especialidad] || generico;
        let descripcion = 'Referencia visual del servicio';
        if (dimensionado) {
            descripcion = 'Esquema del metrado indicado';
            const proporcion = longitud / ancho;
            const anchoDibujo = Math.max(50, Math.min(164, 80 * proporcion));
            const altoDibujo = Math.max(28, Math.min(78, anchoDibujo / proporcion));
            const x = 128 - anchoDibujo / 2;
            const y = 88 - altoDibujo / 2;
            const abajo = y + altoDibujo + 13;
            const derecha = x + anchoDibujo;
            figura = `<rect x="${x}" y="${y}" width="${anchoDibujo}" height="${altoDibujo}" rx="3" fill="url(#reticula)"/>
                <path d="M${x} ${abajo}H${derecha}m0-5v10M${x} ${abajo - 5}v10M${x - 11} ${y}v${altoDibujo}m-5 0h10M${x - 16} ${y}h10" stroke-width="1.4"/>`;
        }
        const etiqueta = [medidas, metrado].filter(Boolean).join('  ·  ');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 184" width="512" height="368">
            <defs><pattern id="reticula" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#e3edf7"/><path d="M0 12V0h12" fill="none" stroke="#b7ccdf" stroke-width="1"/></pattern></defs>
            <rect width="256" height="184" rx="13" fill="#f1f6fc"/><path d="M18 152h220" stroke="#c2d4e5"/>
            <g fill="none" stroke="#285481" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round" transform="${dimensionado ? '' : 'translate(0 12)'}">${figura}</g>
            <text x="128" y="171" text-anchor="middle" fill="#173757" font-family="Arial,sans-serif" font-weight="700" font-size="12">${esc(etiqueta || 'Referencia del trabajo')}</text>
        </svg>`;
        return { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
            alt: `${descripcion} de ${nombre}${etiqueta ? `. ${etiqueta}` : ''}.`,
            pie: dimensionado ? 'Esquema referencial a partir del metrado ingresado.' : 'Ilustración de referencia del trabajo seleccionado.' };
    }

    window.MVFichaCotizacionImagenes = { servicio };
})();
