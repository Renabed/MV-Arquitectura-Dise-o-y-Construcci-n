(() => {
    'use strict';

    const formulario = document.getElementById('form-reclamacion');
    if (!formulario) return;

    const buscar = id => document.getElementById(id);
    const destinatario = 'charmarva6789@gmail.com';
    const tipoDocumento = buscar('rec-tipo-doc');
    const documento = buscar('rec-documento');
    const representante = buscar('rec-representante');
    const vistaPrevia = buscar('rec-constancia');
    const enlaceCorreo = buscar('rec-mailto');
    const avisoCorreo = buscar('rec-correo-ayuda');
    let contenidoHoja = '';

    function actualizarRepresentante() {
        representante.querySelectorAll('input').forEach(campo => {
            campo.required = representante.open;
            campo.disabled = !representante.open;
        });
    }

    function actualizarDocumento() {
        const reglas = {
            DNI: { patron: '[0-9]{8}', minimo: 8, maximo: 8, modo: 'numeric', ayuda: 'DNI: 8 dígitos, sin puntos ni espacios.' },
            CE: { patron: '[0-9]{9,12}', minimo: 9, maximo: 12, modo: 'numeric', ayuda: 'Carné de extranjería: de 9 a 12 dígitos.' },
            Pasaporte: { patron: '[A-Za-z0-9\\-]{5,20}', minimo: 5, maximo: 20, modo: 'text', ayuda: 'Pasaporte: de 5 a 20 caracteres entre letras, números y guiones.' },
            Otro: { patron: '[A-Za-z0-9\\-]{5,20}', minimo: 5, maximo: 20, modo: 'text', ayuda: 'Documento: de 5 a 20 caracteres entre letras, números y guiones.' }
        };
        const regla = reglas[tipoDocumento.value] || reglas.Otro;
        documento.pattern = regla.patron;
        documento.setAttribute('minlength', String(regla.minimo));
        documento.setAttribute('maxlength', String(regla.maximo));
        documento.inputMode = regla.modo;
        documento.title = regla.ayuda;
        buscar('rec-documento-ayuda').textContent = regla.ayuda;
        documento.value = documento.value.normalize('NFKC').trim();
        if (regla.modo === 'numeric') documento.value = documento.value.replace(/\D/g, '').slice(0, regla.maximo);
        documento.setCustomValidity('');
    }

    function limpiarDocumento() {
        const entrada = documento.value.normalize('NFKC');
        if (['DNI', 'CE'].includes(tipoDocumento.value)) {
            documento.value = entrada.replace(/\D/g, '').slice(0, documento.maxLength);
        } else {
            documento.value = entrada.replace(/[^A-Za-z0-9-]/g, '').slice(0, documento.maxLength);
        }
    }

    function valor(dato) {
        return String(dato ?? '').replace(/\r\n?/g, '\n').trim();
    }

    function codigoReferencia() {
        const valores = new Uint8Array(4);
        if (window.crypto?.getRandomValues) window.crypto.getRandomValues(valores);
        else valores.forEach((_, indice) => { valores[indice] = Math.floor(Math.random() * 256); });
        return `MV-${new Date().getFullYear()}-${Array.from(valores, n => n.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    }

    function escribir(id, texto) {
        buscar(id).textContent = valor(texto);
    }

    function prepararTexto(datos, codigo, fecha) {
        const filas = [
            'HOJA DE RECLAMACIÓN',
            `Referencia de la copia: ${codigo}`,
            `Fecha y hora de preparación: ${fecha}`,
            '',
            '1. DATOS DEL PROVEEDOR',
            'Nombre comercial: MV Arquitectura, Diseño y Construcción',
            'Dirección: Los Auditores 190, San Juan de Lurigancho, Lima, Perú',
            `Correo: ${destinatario}`,
            '',
            '2. DATOS DEL CONSUMIDOR',
            `Nombre: ${datos.nombres} ${datos.apellidos}`,
            `Documento: ${datos.tipo_documento} ${datos.documento}`,
            `Correo electrónico: ${datos.email}`,
            `Teléfono: ${datos.telefono}`,
            `Domicilio: ${datos.domicilio}`
        ];
        if (datos.representante) {
            filas.push(`Representante: ${datos.representante_nombre}`);
            filas.push(`Teléfono del representante: ${datos.representante_telefono}`);
            filas.push(`Domicilio del representante: ${datos.representante_domicilio}`);
            filas.push(`Correo del representante: ${datos.representante_email}`);
        }
        filas.push(
            '',
            '3. SERVICIO RELACIONADO',
            `Servicio: ${datos.servicio}`,
            `Monto involucrado: ${datos.monto ? `S/ ${Number(datos.monto).toFixed(2)}` : 'No indicado'}`,
            `Descripción: ${datos.descripcion_servicio}`,
            '',
            '4. RECLAMO O QUEJA',
            `Tipo: ${datos.tipo_solicitud}`,
            `Detalle: ${datos.detalle}`,
            `Pedido: ${datos.pedido}`,
            `Medio preferido de respuesta: ${datos.canal_respuesta}`
        );
        return filas.join('\n');
    }

    function completarVista(datos, codigo, fecha) {
        escribir('hoja-codigo', codigo);
        escribir('hoja-fecha', fecha);
        escribir('hoja-nombre', `${datos.nombres} ${datos.apellidos}`);
        escribir('hoja-documento', `${datos.tipo_documento} ${datos.documento}`);
        escribir('hoja-email', datos.email);
        escribir('hoja-telefono', datos.telefono);
        escribir('hoja-domicilio', datos.domicilio);
        buscar('hoja-representante-linea').hidden = !datos.representante;
        escribir('hoja-representante', datos.representante
            ? `${datos.representante_nombre} · Tel.: ${datos.representante_telefono} · ${datos.representante_domicilio} · ${datos.representante_email}`
            : '');
        escribir('hoja-servicio', datos.servicio);
        escribir('hoja-monto', datos.monto ? `S/ ${Number(datos.monto).toFixed(2)}` : 'No indicado');
        escribir('hoja-descripcion', datos.descripcion_servicio);
        escribir('hoja-tipo', datos.tipo_solicitud);
        escribir('hoja-detalle', datos.detalle);
        escribir('hoja-pedido', datos.pedido);
        escribir('hoja-canal', datos.canal_respuesta);
    }

    function prepararEnlace(codigo) {
        const asunto = `Hoja de reclamación — ${codigo}`;
        const nota = 'Se remite la siguiente hoja de reclamación. Solicito confirmar su recepción y brindar respuesta por el medio indicado.\n\n';
        let mensaje = nota + contenidoHoja;
        let url = `mailto:${destinatario}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(mensaje)}`;
        if (url.length > 6500) {
            mensaje = 'Adjunto o pegaré a continuación el contenido de mi hoja de reclamación. Solicito confirmar su recepción.\n\n';
            url = `mailto:${destinatario}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(mensaje)}`;
            avisoCorreo.textContent = 'El texto es extenso. Usa «Copiar texto» para pegarlo en el correo o adjunta la hoja guardada en PDF antes de enviarla.';
        } else {
            avisoCorreo.textContent = 'Tu aplicación de correo abrirá un mensaje dirigido a la empresa. Revísalo y pulsa Enviar para presentar la solicitud.';
        }
        enlaceCorreo.href = url;
    }

    representante.addEventListener('toggle', () => {
        actualizarRepresentante();
        invalidarVista();
    });
    tipoDocumento.addEventListener('change', actualizarDocumento);
    documento.addEventListener('input', limpiarDocumento);
    actualizarDocumento();
    actualizarRepresentante();

    formulario.addEventListener('submit', evento => {
        evento.preventDefault();
        if (!window.MVFormularios && !formulario.reportValidity()) return;

        const datos = Object.fromEntries([...new FormData(formulario)].map(([clave, dato]) => [clave, valor(dato)]));
        datos.representante = representante.open;
        const referencia = codigoReferencia();
        const fecha = new Date().toLocaleString('es-PE', {dateStyle: 'medium', timeStyle: 'short'});
        contenidoHoja = prepararTexto(datos, referencia, fecha);
        completarVista(datos, referencia, fecha);
        prepararEnlace(referencia);
        vistaPrevia.hidden = false;
        vistaPrevia.scrollIntoView({behavior: 'smooth', block: 'start'});
        vistaPrevia.focus({preventScroll: true});
        buscar('rec-mensaje').textContent = '';
    });

    function invalidarVista() {
        if (!vistaPrevia.hidden) {
            vistaPrevia.hidden = true;
            contenidoHoja = '';
            buscar('rec-mensaje').textContent = 'Se modificaron los datos. Genera nuevamente la hoja para actualizar la vista previa.';
        }
    }
    formulario.addEventListener('input', invalidarVista);

    formulario.addEventListener('reset', () => {
        vistaPrevia.hidden = true;
        contenidoHoja = '';
        buscar('rec-mensaje').textContent = '';
        requestAnimationFrame(() => { representante.open = false; actualizarRepresentante(); actualizarDocumento(); });
    });

    buscar('rec-imprimir').addEventListener('click', () => {
        if (contenidoHoja) window.print();
    });

    buscar('rec-copiar').addEventListener('click', async () => {
        if (!contenidoHoja) return;
        let copiado = false;
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(contenidoHoja);
                copiado = true;
            }
        } catch {}
        if (!copiado) {
            const campo = document.createElement('textarea');
            campo.value = contenidoHoja;
            campo.style.position = 'fixed';
            campo.style.left = '-9999px';
            document.body.append(campo);
            campo.select();
            copiado = typeof document.execCommand === 'function' && document.execCommand('copy');
            campo.remove();
        }
        avisoCorreo.textContent = copiado
            ? 'Texto copiado. Puedes pegarlo en el mensaje de correo.'
            : 'Selecciona y copia el contenido de la hoja antes de enviarlo.';
    });
})();
