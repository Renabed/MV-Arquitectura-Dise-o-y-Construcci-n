(() => {
    'use strict';

    const CLAVE_PERFIL = 'mv-perfil-contacto-v1';
    const CAMPOS = {
        'form-cotizacion': { nombre: 'nombre', telefono: 'telefono', correo: 'correo', distrito: 'distrito' },
        'form-contacto': { nombre: 'contacto-nombre', telefono: 'contacto-telefono', correo: 'contacto-correo' },
        'form-reclamacion': { nombres: 'rec-nombres', apellidos: 'rec-apellidos', telefono: 'rec-telefono', correo: 'rec-email' }
    };
    const DOMINIOS = ['gmail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'icloud.com', 'live.com', 'proton.me'];
    const NOMBRES = new Set(['nombre', 'nombres', 'apellidos', 'representante_nombre']);
    const FORMATO_NOMBRE = /^(?=.*\p{L})[\p{L}\p{M}\s.'’ʼ-]+$/u;
    const FORMATO_CORREO = /^[^\s@]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])$/i;
    const LONGITUD_PERFIL = { nombre: 120, nombres: 90, apellidos: 100, telefono: 9, correo: 160, distrito: 120 };
    const estados = new WeakMap();
    const burbujas = new WeakMap();
    let correlativo = 0;

    function nodo(etiqueta, clase, texto) {
        const elemento = document.createElement(etiqueta);
        if (clase) elemento.className = clase;
        if (texto) elemento.textContent = texto;
        return elemento;
    }

    function texto(campo) {
        return campo.value.trim();
    }

    function soloDigitos(campo) {
        return campo.type === 'tel' || (campo.id === 'rec-documento' && campo.inputMode === 'numeric');
    }

    function limpiarDigitos(campo, valor) {
        const digitos = valor.normalize('NFKC').replace(/[^0-9]/g, '');
        if (campo.type === 'tel' && digitos.length === 11 && digitos.startsWith('51')) return digitos.slice(2);
        return digitos;
    }

    function aviso(campo, mensaje, invalido = Boolean(mensaje)) {
        let burbuja = burbujas.get(campo);
        if (!burbuja && mensaje) {
            burbuja = nodo('small', 'mv-campo-error');
            burbuja.id = `mv-error-${campo.id || ++correlativo}`;
            const envoltura = campo.closest('.visual3d-numero, .est-input-unidad, .campo-moneda');
            const junto = envoltura || (/^(checkbox|radio)$/.test(campo.type) ? campo.closest('label') || campo : campo);
            junto.insertAdjacentElement('afterend', burbuja);
            burbujas.set(campo, burbuja);
        }
        if (burbuja) {
            burbuja.textContent = mensaje;
            burbuja.hidden = !mensaje;
            const ids = (campo.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== burbuja.id);
            if (mensaje) ids.push(burbuja.id);
            if (ids.length) campo.setAttribute('aria-describedby', ids.join(' '));
            else campo.removeAttribute('aria-describedby');
        }
        if (invalido) campo.setAttribute('aria-invalid', 'true');
        else campo.removeAttribute('aria-invalid');
    }

    function mensaje(campo) {
        const estado = campo.validity;
        const valor = texto(campo);
        if (!campo.willValidate) return '';
        if (estado.badInput) return 'Escribe un número válido.';
        if (estado.valueMissing || (campo.required && campo.type !== 'checkbox' && !valor)) {
            if (campo.type === 'checkbox') return 'Marca esta casilla para continuar.';
            if (campo.tagName === 'SELECT' || campo.type === 'radio') return 'Selecciona una opción.';
            return 'Completa este campo.';
        }
        if (!valor) return '';
        if (campo.type === 'email' && (estado.typeMismatch || estado.patternMismatch || !FORMATO_CORREO.test(valor))) {
            return 'Escribe un correo completo, como nombre@ejemplo.com.';
        }
        if (soloDigitos(campo) && (estado.patternMismatch || !/^\d+$/.test(valor))) {
            return campo.title || 'Escribe solo números y revisa la cantidad de dígitos.';
        }
        if (NOMBRES.has(campo.name) && !FORMATO_NOMBRE.test(valor)) return 'Usa letras para escribir el nombre.';
        if (estado.patternMismatch) return campo.title || 'Revisa el formato de este dato.';
        if (estado.tooShort || (campo.minLength > 0 && valor.length < campo.minLength)) return `Escribe al menos ${campo.minLength} caracteres.`;
        if (estado.tooLong || (campo.maxLength >= 0 && valor.length > campo.maxLength)) return `Usa hasta ${campo.maxLength} caracteres.`;
        if (estado.rangeUnderflow) return `El valor mínimo es ${campo.min}.`;
        if (estado.rangeOverflow) return `El valor máximo es ${campo.max}.`;
        if (estado.stepMismatch) return 'Revisa los decimales de este número.';
        return '';
    }

    function revisarCampo(campo, mostrar) {
        const error = mensaje(campo);
        campo.setCustomValidity(error);
        if (mostrar || !error) aviso(campo, mostrar ? error : '');
        return !error;
    }

    function esCampo(campo) {
        return campo.matches?.('input[name], textarea[name], select[name]')
            && !['button', 'submit', 'reset', 'hidden'].includes(campo.type);
    }

    function prepararCampo(campo) {
        if (soloDigitos(campo)) {
            const digitos = limpiarDigitos(campo, campo.value);
            campo.value = campo.maxLength > 0 ? digitos.slice(0, campo.maxLength) : digitos;
        } else if (['email', 'text', 'textarea'].includes(campo.type)) {
            campo.value = texto(campo);
        }
    }

    function avisoDecimal(campo) {
        if (campo.getAttribute('aria-invalid') !== 'true') aviso(campo, 'Usa números y el separador decimal.', false);
    }

    document.addEventListener('beforeinput', evento => {
        const campo = evento.target;
        if (!campo.matches?.('input[type="number"]') || evento.isComposing || evento.inputType !== 'insertText' || !evento.data) return;
        if (/^[0-9.,]+$/.test(evento.data.normalize('NFKC'))) return;
        evento.preventDefault();
        avisoDecimal(campo);
    });
    document.addEventListener('paste', evento => {
        const campo = evento.target;
        if (!campo.matches?.('input[type="number"]') || !evento.clipboardData) return;
        const valor = evento.clipboardData.getData('text').normalize('NFKC').trim();
        if (!valor || /^\d*(?:[.,]\d*)?$/.test(valor)) return;
        evento.preventDefault();
        avisoDecimal(campo);
    });
    function limpiarAvisoDecimal(evento) {
        const campo = evento.target;
        if (!campo.matches?.('input[type="number"]') || estados.has(campo.form)) return;
        if (burbujas.has(campo)) aviso(campo, '', campo.getAttribute('aria-invalid') === 'true');
    }
    document.addEventListener('input', limpiarAvisoDecimal);
    document.addEventListener('focusout', limpiarAvisoDecimal);

    function camposValidables(formulario) {
        return [...formulario.elements].filter(campo => esCampo(campo) && campo.willValidate);
    }

    function diagnosticar(formulario) {
        if (!estados.has(formulario)) return [];
        return camposValidables(formulario).flatMap(campo => {
            const errorPrevio = campo.validity.customError ? campo.validationMessage : '';
            let problema;
            try { problema = mensaje(campo) || errorPrevio; }
            finally { campo.setCustomValidity(errorPrevio); }
            if (!problema) return [];
            const etiqueta = [...(campo.labels || [])].map(label => label.textContent.trim()).find(Boolean) || campo.name;
            return [{ id: campo.id, etiqueta: etiqueta.replace(/\s*\*\s*$/, ''), mensaje: problema }];
        });
    }

    function actualizarResumen(estado, cantidad) {
        estado.aviso.hidden = cantidad === 0;
        const mensaje = cantidad === 0 ? '' : cantidad === 1 ? 'Revisa el campo señalado antes de continuar.' : `Revisa los ${cantidad} campos señalados antes de continuar.`;
        if (estado.aviso.textContent !== mensaje) estado.aviso.textContent = mensaje;
    }

    function validar(formulario) {
        const estado = estados.get(formulario);
        if (!estado) return formulario.reportValidity();
        const representante = formulario.querySelector('#rec-representante');
        representante?.querySelectorAll('input').forEach(campo => {
            campo.disabled = !representante.open;
            campo.required = representante.open;
        });
        estado.intento = true;
        const errores = camposValidables(formulario).filter(campo => {
            prepararCampo(campo);
            return !revisarCampo(campo, true);
        });
        actualizarResumen(estado, errores.length);
        if (errores.length) {
            errores[0].focus({ preventScroll: true });
            errores[0].scrollIntoView({ block: 'center' });
            return false;
        }
        guardarPerfil(estado);
        return true;
    }

    function conectarCorreo(campo) {
        const lista = nodo('div', 'mv-correo-opciones');
        lista.id = `mv-dominios-${campo.id || ++correlativo}`;
        lista.setAttribute('role', 'listbox');
        lista.setAttribute('aria-label', 'Sugerencias de correo');
        lista.hidden = true;
        campo.insertAdjacentElement('afterend', lista);
        campo.setAttribute('role', 'combobox');
        campo.setAttribute('aria-autocomplete', 'list');
        campo.setAttribute('aria-controls', lista.id);
        campo.setAttribute('aria-expanded', 'false');
        let actual = -1;

        function activar(indice) {
            actual = indice;
            [...lista.children].forEach((opcion, n) => opcion.setAttribute('aria-selected', String(n === indice)));
            if (indice >= 0) campo.setAttribute('aria-activedescendant', lista.children[indice].id);
            else campo.removeAttribute('aria-activedescendant');
        }

        function cerrar() {
            activar(-1);
            lista.hidden = true;
            campo.setAttribute('aria-expanded', 'false');
        }

        function mostrar() {
            const valor = texto(campo);
            const [usuario, dominio = '', otro] = valor.toLowerCase().split('@');
            if (usuario.length < 2 || /\s/.test(valor) || otro !== undefined || DOMINIOS.includes(dominio) || campo.disabled) {
                cerrar();
                return;
            }
            const sugerencias = dominio ? DOMINIOS.filter(opcion => opcion.startsWith(dominio)) : DOMINIOS.slice(0, 4);
            if (!sugerencias.length) {
                cerrar();
                return;
            }
            const nombre = valor.split('@')[0];
            const opciones = sugerencias.map((opcion, n) => {
                const boton = nodo('button', 'mv-correo-opcion', `${nombre}@${opcion}`);
                boton.id = `${lista.id}-${n}`;
                boton.type = 'button';
                boton.tabIndex = -1;
                boton.setAttribute('role', 'option');
                return boton;
            });
            lista.replaceChildren(...opciones);
            activar(-1);
            lista.hidden = false;
            campo.setAttribute('aria-expanded', 'true');
        }

        function seleccionar(opcion) {
            campo.value = opcion.textContent;
            cerrar();
            campo.focus();
            campo.dispatchEvent(new Event('input', { bubbles: true }));
            campo.dispatchEvent(new Event('change', { bubbles: true }));
        }

        campo.addEventListener('input', evento => { if (!evento.isComposing) mostrar(); });
        campo.addEventListener('blur', cerrar);
        campo.addEventListener('keydown', evento => {
            if (evento.key === 'Escape' && !lista.hidden) {
                evento.preventDefault();
                cerrar();
            } else if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
                if (lista.hidden) mostrar();
                if (lista.hidden) return;
                evento.preventDefault();
                const ultimo = lista.children.length - 1;
                activar(evento.key === 'ArrowDown' ? (actual >= ultimo ? 0 : actual + 1) : (actual <= 0 ? ultimo : actual - 1));
            } else if (evento.key === 'Enter' && !lista.hidden && actual >= 0) {
                evento.preventDefault();
                seleccionar(lista.children[actual]);
            }
        });
        lista.addEventListener('pointerdown', evento => evento.preventDefault());
        lista.addEventListener('click', evento => {
            const opcion = evento.target.closest('.mv-correo-opcion');
            if (opcion) seleccionar(opcion);
        });
    }

    function leerPerfil() {
        try {
            const datos = JSON.parse(localStorage.getItem(CLAVE_PERFIL));
            if (datos?.version !== 1) return null;
            return Object.fromEntries(Object.entries(LONGITUD_PERFIL)
                .filter(([clave, maximo]) => typeof datos[clave] === 'string' && datos[clave].trim() && datos[clave].length <= maximo)
                .map(([clave]) => [clave, datos[clave].trim()]));
        } catch {
            return null;
        }
    }

    function mostrarPerfil(estado, nota = '') {
        const activo = estado.perfil !== null;
        estado.recordar.checked = activo;
        estado.recordar.defaultChecked = activo;
        estado.borrar.hidden = !activo || !Object.keys(estado.perfil).length;
        estado.perfilAviso.textContent = nota || (activo && Object.keys(estado.perfil).length
            ? 'Datos de contacto guardados en este navegador.' : 'Reutiliza tu nombre, teléfono y correo en otros formularios del sitio.');
    }

    function rellenarPerfil(estado) {
        if (!estado.perfil) return;
        for (const [clave, campo] of Object.entries(estado.camposPerfil)) {
            if (!campo.value && estado.perfil[clave]) campo.value = estado.perfil[clave];
        }
    }

    function guardarPerfil(estado) {
        if (!estado.recordar.checked) return;
        const datos = { ...estado.perfil };
        for (const [clave, campo] of Object.entries(estado.camposPerfil)) {
            if (campo.value && revisarCampo(campo, false)) datos[clave] = texto(campo);
        }
        if (estado.camposPerfil.nombres && datos.nombres && datos.apellidos) {
            datos.nombre = `${datos.nombres} ${datos.apellidos}`;
        } else if (estado.camposPerfil.nombre && datos.nombre !== estado.perfil?.nombre) {
            delete datos.nombres;
            delete datos.apellidos;
        }
        if (datos.nombre?.length > LONGITUD_PERFIL.nombre) delete datos.nombre;
        try {
            localStorage.setItem(CLAVE_PERFIL, JSON.stringify({ version: 1, ...datos }));
            estado.perfil = datos;
            mostrarPerfil(estado);
        } catch {
            estado.perfil = null;
            mostrarPerfil(estado, 'Este navegador no permite guardar los datos de contacto.');
        }
    }

    function borrarPerfil(estado) {
        try {
            localStorage.removeItem(CLAVE_PERFIL);
            estado.perfil = null;
            mostrarPerfil(estado, 'Se borraron los datos guardados en este navegador.');
        } catch {
            mostrarPerfil(estado, 'No se pudieron borrar los datos desde este formulario.');
        }
    }

    function iniciar(formulario, ids) {
        const espacio = formulario.querySelector('[data-mv-perfil]') || nodo('div');
        if (!espacio.isConnected) formulario.append(espacio);
        const panel = nodo('div', 'mv-perfil-local');
        const etiqueta = nodo('label', 'mv-perfil-casilla');
        const recordar = nodo('input');
        recordar.type = 'checkbox';
        recordar.dataset.mvPerfilRecordar = '';
        etiqueta.append(recordar, document.createTextNode('Recordar mis datos de contacto en este navegador'));
        const perfilAviso = nodo('p', 'mv-perfil-estado');
        perfilAviso.setAttribute('role', 'status');
        const acciones = nodo('div', 'mv-perfil-acciones');
        const borrar = nodo('button', undefined, 'Borrar datos guardados');
        borrar.type = 'button';
        acciones.append(borrar);
        panel.append(etiqueta, perfilAviso, acciones);
        espacio.append(panel);
        const resumen = nodo('p', 'mv-form-aviso');
        resumen.setAttribute('role', 'status');
        resumen.hidden = true;
        espacio.insertAdjacentElement('afterend', resumen);
        const camposPerfil = Object.fromEntries(Object.entries(ids).map(([clave, id]) => [clave, document.getElementById(id)]).filter(([, campo]) => campo));
        const estado = { aviso: resumen, recordar, borrar, perfilAviso, camposPerfil, perfil: leerPerfil(), tocados: new WeakSet(), intento: false };
        estados.set(formulario, estado);
        formulario.noValidate = true;
        mostrarPerfil(estado);
        rellenarPerfil(estado);
        formulario.querySelectorAll('input[type="email"]').forEach(conectarCorreo);
        formulario.querySelectorAll('input[type="number"][name]:not([inputmode])').forEach(campo => { campo.inputMode = 'decimal'; });

        recordar.addEventListener('change', () => { if (recordar.checked) guardarPerfil(estado); else borrarPerfil(estado); });
        borrar.addEventListener('click', () => borrarPerfil(estado));
        window.addEventListener('storage', evento => {
            if (evento.key !== CLAVE_PERFIL && evento.key !== null) return;
            estado.perfil = leerPerfil();
            mostrarPerfil(estado);
            rellenarPerfil(estado);
        });

        formulario.addEventListener('beforeinput', evento => {
            const campo = evento.target;
            if (!esCampo(campo) || evento.isComposing || evento.inputType !== 'insertText' || !evento.data) return;
            if (soloDigitos(campo) && !/^[0-9]+$/.test(evento.data.normalize('NFKC'))) {
                evento.preventDefault();
                aviso(campo, 'Escribe solo números.', false);
            }
        });
        formulario.addEventListener('paste', evento => {
            const campo = evento.target;
            if (!esCampo(campo) || !soloDigitos(campo) || !evento.clipboardData) return;
            const inicio = campo.selectionStart ?? 0;
            const fin = campo.selectionEnd ?? campo.value.length;
            const disponible = campo.maxLength > 0 ? campo.maxLength - (campo.value.length - (fin - inicio)) : undefined;
            const pegado = limpiarDigitos(campo, evento.clipboardData.getData('text')).slice(0, disponible);
            evento.preventDefault();
            if (!pegado) {
                aviso(campo, 'Escribe solo números.', false);
                return;
            }
            campo.setRangeText(pegado, inicio, fin, 'end');
            campo.dispatchEvent(new Event('input', { bubbles: true }));
        });
        formulario.addEventListener('input', evento => {
            const campo = evento.target;
            if (!esCampo(campo) || evento.isComposing) return;
            if (soloDigitos(campo)) prepararCampo(campo);
            revisarCampo(campo, estado.intento || estado.tocados.has(campo));
            if (estado.intento) actualizarResumen(estado, camposValidables(formulario).filter(elemento => !elemento.validity.valid).length);
        });
        formulario.addEventListener('focusout', evento => {
            const campo = evento.target;
            if (!esCampo(campo)) return;
            prepararCampo(campo);
            estado.tocados.add(campo);
            revisarCampo(campo, true);
            if (Object.values(camposPerfil).includes(campo)) guardarPerfil(estado);
        });
        formulario.addEventListener('change', evento => {
            const campo = evento.target;
            if (!esCampo(campo)) return;
            if (estado.intento || estado.tocados.has(campo)) revisarCampo(campo, true);
            if (Object.values(camposPerfil).includes(campo)) guardarPerfil(estado);
            if (campo.id === 'rec-tipo-doc') {
                const documento = document.getElementById('rec-documento');
                if (documento) revisarCampo(documento, estado.intento || estado.tocados.has(documento));
            }
        });
        formulario.querySelector('#rec-representante')?.addEventListener('toggle', evento => {
            if (evento.target.open) return;
            evento.target.querySelectorAll('input').forEach(campo => { campo.setCustomValidity(''); aviso(campo, ''); });
        });
        formulario.addEventListener('submit', evento => {
            if (validar(formulario)) return;
            evento.preventDefault();
            evento.stopImmediatePropagation();
        }, true);
        formulario.querySelector('#contacto-enviar-whatsapp')?.addEventListener('click', evento => {
            if (validar(formulario)) return;
            evento.preventDefault();
            evento.stopImmediatePropagation();
        }, true);
        formulario.addEventListener('reset', () => {
            estado.intento = false;
            estado.tocados = new WeakSet();
            resumen.textContent = '';
            resumen.hidden = true;
            [...formulario.elements].filter(esCampo).forEach(campo => { campo.setCustomValidity(''); aviso(campo, ''); });
        });
    }

    for (const [id, campos] of Object.entries(CAMPOS)) {
        const formulario = document.getElementById(id);
        if (formulario) iniciar(formulario, campos);
    }
    window.MVFormularios = { validar, diagnosticar };
})();
