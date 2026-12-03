(() => {
    'use strict';

    const clave = 'mv-preferencia-tema';
    const opciones = ['auto', 'dia', 'noche'];

    function leerPreferencia() {
        try {
            const guardada = localStorage.getItem(clave);
            return opciones.includes(guardada) ? guardada : 'auto';
        } catch {
            return 'auto';
        }
    }

    let preferencia = leerPreferencia();

    function aplicarTema() {
        const horaLocal = new Date().getHours();
        const temaActual = preferencia === 'auto'
            ? (horaLocal >= 7 && horaLocal < 19 ? 'dia' : 'noche')
            : preferencia;

        document.documentElement.dataset.tema = temaActual;
        document.documentElement.dataset.preferenciaTema = preferencia;

        const selector = document.getElementById('tema-mv');
        if (selector) {
            selector.value = preferencia;
            selector.title = preferencia === 'auto'
                ? `Automático según la hora del dispositivo: ${temaActual}`
                : `Apariencia seleccionada: ${temaActual}`;
        }
    }

    aplicarTema();

    document.addEventListener('DOMContentLoaded', () => {
        aplicarTema();
        const selector = document.getElementById('tema-mv');
        selector?.addEventListener('change', () => {
            if (!opciones.includes(selector.value)) return;
            preferencia = selector.value;
            try { localStorage.setItem(clave, preferencia); } catch {}
            aplicarTema();
        });

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) aplicarTema();
        });
        window.addEventListener('focus', aplicarTema);
        window.addEventListener('pageshow', aplicarTema);
        window.addEventListener('storage', event => {
            if (event.key === clave) {
                preferencia = leerPreferencia();
                aplicarTema();
            }
        });

        function sincronizarMinuto() {
            if (preferencia === 'auto') aplicarTema();
            const ahora = new Date();
            const hastaSiguienteMinuto = (60 - ahora.getSeconds()) * 1000 - ahora.getMilliseconds() + 50;
            setTimeout(sincronizarMinuto, hastaSiguienteMinuto);
        }
        sincronizarMinuto();
    });
})();
