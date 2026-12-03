(() => {
    'use strict';

    const panel = document.getElementById('calculadora-panel');
    if (!panel) return;

    const operaciones = {
        '+': { signo: '+', calcular: (a, b) => a + b },
        '-': { signo: '−', calcular: (a, b) => a - b },
        '*': { signo: '×', calcular: (a, b) => a * b },
        '/': { signo: '÷', calcular: (a, b) => a / b }
    };
    const teclas = [
        ['C', 'C', 'Borrar todo'], ['signo', '±', 'Cambiar signo'], ['retroceso', '⌫', 'Borrar el último dígito'], ['/', '÷', 'Dividir'],
        ['7', '7'], ['8', '8'], ['9', '9'], ['*', '×', 'Multiplicar'],
        ['4', '4'], ['5', '5'], ['6', '6'], ['-', '−', 'Restar'],
        ['1', '1'], ['2', '2'], ['3', '3'], ['+', '+', 'Sumar'],
        ['0', '0'], ['.', ',', 'Coma decimal'], ['=', '=', 'Calcular resultado']
    ];
    const equivalencias = { ',': '.', '×': '*', '÷': '/', '−': '-', Enter: '=', Escape: 'C', Delete: 'C', Backspace: 'retroceso' };
    const formato = new Intl.NumberFormat('en-US', { useGrouping: false, maximumSignificantDigits: 12 });
    const esDigito = tecla => /^[0-9]$/.test(tecla);
    const mostrarNumero = valor => valor.replace('.', ',');

    const pantalla = document.createElement('div');
    pantalla.className = 'calculadora-pantalla';
    const detalle = document.createElement('p');
    detalle.className = 'calculadora-operacion';
    detalle.setAttribute('aria-hidden', 'true');
    const salida = document.createElement('output');
    salida.id = 'calculadora-resultado';
    salida.className = 'calculadora-resultado';
    salida.setAttribute('aria-label', 'Resultado de la calculadora');
    salida.setAttribute('aria-live', 'polite');
    pantalla.append(detalle, salida);

    const teclado = document.createElement('div');
    teclado.className = 'calculadora-teclas';
    for (const [tecla, texto, etiqueta] of teclas) {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.textContent = texto;
        boton.className = 'calculadora-tecla';
        boton.dataset.calculadoraTecla = tecla;
        if (etiqueta) boton.setAttribute('aria-label', etiqueta);
        if (Object.hasOwn(operaciones, tecla)) boton.classList.add('calculadora-tecla-operador');
        if (tecla === '=') boton.classList.add('calculadora-tecla-igual');
        if (tecla === '0') boton.classList.add('calculadora-tecla-cero');
        teclado.append(boton);
    }
    panel.tabIndex = 0;
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', 'Calculadora de uso libre');
    panel.setAttribute('aria-description', 'Escribe números u operaciones, pulsa Intro para calcular o usa los botones.');
    panel.append(pantalla, teclado);

    let entrada = '0';
    let pendiente = null;
    let nuevaEntrada = false;
    let expresion = '';
    let error = '';

    function mostrar() {
        detalle.textContent = expresion;
        salida.textContent = error || mostrarNumero(entrada);
        if (error) pantalla.dataset.error = 'true';
        else delete pantalla.dataset.error;
    }

    function limpiar() {
        entrada = '0';
        pendiente = null;
        nuevaEntrada = false;
        expresion = '';
        error = '';
    }

    function agregar(tecla) {
        if (nuevaEntrada) {
            entrada = '0';
            nuevaEntrada = false;
            if (!pendiente) expresion = '';
        }
        if (tecla === '.') {
            if (!entrada.includes('.')) entrada += '.';
            return;
        }
        if (entrada === '0' || entrada === '-0') entrada = entrada.startsWith('-') ? `-${tecla}` : tecla;
        else if (entrada.replace(/\D/g, '').length < 12) entrada += tecla;
    }

    function resolver() {
        const { izquierda, signo } = pendiente;
        const derecha = Number(entrada);
        expresion = `${mostrarNumero(izquierda)} ${operaciones[signo].signo} ${mostrarNumero(entrada)} =`;
        pendiente = null;
        nuevaEntrada = true;
        if (signo === '/' && derecha === 0) {
            error = 'No se puede dividir entre cero.';
            return;
        }
        const total = operaciones[signo].calcular(Number(izquierda), derecha);
        if (!Number.isFinite(total) || Math.abs(total) >= 1e15) {
            error = 'Resultado fuera de rango.';
            return;
        }
        entrada = total && Math.abs(total) < 1e-12 ? total.toPrecision(12).replace(/\.?0+(?=e)/, '') : formato.format(total === 0 ? 0 : total);
    }

    function elegirOperacion(tecla) {
        if (pendiente && !nuevaEntrada) resolver();
        if (error) return;
        pendiente = { izquierda: entrada, signo: tecla };
        nuevaEntrada = true;
        expresion = `${mostrarNumero(entrada)} ${operaciones[tecla].signo}`;
    }

    function pulsar(tecla) {
        const escribible = esDigito(tecla) || tecla === '.';
        if (tecla === 'C') limpiar();
        else if (!error || escribible) {
            if (error) limpiar();
            if (escribible) agregar(tecla);
            else if (Object.hasOwn(operaciones, tecla)) elegirOperacion(tecla);
            else if (tecla === '=' && pendiente) resolver();
            else if (tecla === 'retroceso' && !nuevaEntrada) {
                const recorte = entrada.slice(0, -1);
                entrada = recorte && recorte !== '-' ? recorte : '0';
            } else if (tecla === 'signo') {
                if (pendiente && nuevaEntrada) { entrada = '0'; nuevaEntrada = false; }
                if (!pendiente) expresion = '';
                entrada = entrada.startsWith('-') ? entrada.slice(1) : `-${entrada}`;
            }
        }
        mostrar();
    }

    teclado.addEventListener('click', evento => {
        const boton = evento.target.closest('[data-calculadora-tecla]');
        if (boton) pulsar(boton.dataset.calculadoraTecla);
    });
    panel.addEventListener('keydown', evento => {
        if (evento.altKey || evento.ctrlKey || evento.metaKey || evento.isComposing) return;
        if (evento.key === 'Enter' && evento.target.closest('button')) return;
        const tecla = equivalencias[evento.key] || (evento.key.toLowerCase() === 'c' ? 'C' : evento.key);
        if (!esDigito(tecla) && !teclas.some(([clave]) => clave === tecla)) return;
        evento.preventDefault();
        pulsar(tecla);
        if (evento.target !== panel) panel.focus({ preventScroll: true });
    });

    mostrar();
})();
