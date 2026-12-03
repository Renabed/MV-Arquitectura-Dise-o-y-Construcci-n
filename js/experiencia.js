(() => {
    'use strict';

    const imagenes = [...document.querySelectorAll('.galeria-css')];
    const esMovimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ventana = null;
    let origenFoco = null;
    let vista = { fotos: [], indice: 0, titulo: '', descripcion: '', servicio: '', portafolio: false };

    const proyectos = [
        {
            titulo: 'Vivienda residencial', servicio: 'Albañilería y Obra Civil',
            descripcion: 'Fachadas, distribución y soluciones para vivienda.',
            fotos: [
                { src: 'img/img_09.jpeg', alt: 'Vivienda residencial de líneas modernas' },
                { src: 'img/img_10.jpeg', alt: 'Fachada residencial y acabados exteriores' },
                { src: 'img/img_12.jpeg', alt: 'Vista de vivienda contemporánea' }
            ]
        },
        {
            titulo: 'Diseño de interiores', servicio: 'Diseño de Interiores',
            descripcion: 'Distribución, iluminación y ambientes funcionales.',
            fotos: [
                { src: 'img/interiores_ambientes_comodos_y_funcionales.jpg', alt: 'Ambiente interior cómodo y funcional' },
                { src: 'img/img_02.jpeg', alt: 'Espacio interior de estilo contemporáneo' },
                { src: 'img/interiores_distribucion_de_espacios.jpg', alt: 'Distribución de espacios interiores' }
            ]
        },
        {
            titulo: 'Obras y acabados', servicio: 'Pintura y Acabados',
            descripcion: 'Opciones de revestimientos, pintura y mobiliario.',
            fotos: [
                { src: 'img/pintura_acabados_decorativos.jpg', alt: 'Acabados decorativos' },
                { src: 'img/carpinteria_muebles_de_cocina.jpg', alt: 'Mobiliario de cocina' },
                { src: 'img/albanileria_colocacion_de_ceramicos_y_porcelanatos.jpg', alt: 'Revestimiento cerámico' }
            ]
        }
    ];

    function obtenerVentana() {
        if (ventana) return ventana;
        ventana = document.createElement('dialog');
        ventana.className = 'modal-mv';
        ventana.setAttribute('aria-labelledby', 'modal-mv-titulo');
        ventana.innerHTML = `
            <div class="modal-mv-contenido">
                <div class="modal-mv-cabecera">
                    <div><span class="modal-mv-etiqueta">GALERÍA DE IMÁGENES</span><h2 id="modal-mv-titulo"></h2></div>
                    <button type="button" class="modal-mv-cerrar" aria-label="Cerrar ventana">&times;</button>
                </div>
                <p class="modal-mv-descripcion"></p>
                <div class="modal-mv-categorias" role="group" aria-label="Categorías del portafolio" hidden></div>
                <div class="modal-mv-visor">
                    <button type="button" class="modal-mv-navegar modal-mv-anterior" aria-label="Imagen anterior">&#10094;</button>
                    <img class="modal-mv-foto" alt="">
                    <button type="button" class="modal-mv-navegar modal-mv-siguiente" aria-label="Imagen siguiente">&#10095;</button>
                </div>
                <div class="modal-mv-info"><span class="modal-mv-contador" aria-live="polite"></span><span class="modal-mv-pie-foto"></span></div>
                <div class="modal-mv-miniaturas" role="group" aria-label="Seleccionar imagen"></div>
                <div class="modal-mv-final"><small>Imágenes ilustrativas de los servicios y espacios.</small><a class="boton modal-mv-cotizar" href="cotizacion.html#formulario-cotizacion">Solicitar cotización</a></div>
            </div>`;
        document.body.append(ventana);
        ventana.querySelector('.modal-mv-cerrar').addEventListener('click', () => ventana.close());
        ventana.querySelector('.modal-mv-anterior').addEventListener('click', () => desplazar(-1));
        ventana.querySelector('.modal-mv-siguiente').addEventListener('click', () => desplazar(1));
        ventana.addEventListener('click', evento => {
            if (evento.target === ventana) ventana.close();
        });
        ventana.addEventListener('close', () => {
            document.body.classList.remove('modal-abierto');
            if (origenFoco?.isConnected) origenFoco.focus({ preventScroll: true });
        });
        ventana.addEventListener('keydown', evento => {
            if (evento.key === 'ArrowLeft') { evento.preventDefault(); desplazar(-1); }
            if (evento.key === 'ArrowRight') { evento.preventDefault(); desplazar(1); }
        });
        return ventana;
    }

    function presentarFoto() {
        const dialogo = obtenerVentana();
        const foto = vista.fotos[vista.indice];
        dialogo.querySelector('#modal-mv-titulo').textContent = vista.titulo || 'Galería de imágenes';
        dialogo.querySelector('.modal-mv-descripcion').textContent = vista.descripcion;
        const img = dialogo.querySelector('.modal-mv-foto');
        img.src = foto.src;
        img.alt = foto.alt;
        dialogo.querySelector('.modal-mv-contador').textContent = `${vista.indice + 1} de ${vista.fotos.length}`;
        dialogo.querySelector('.modal-mv-pie-foto').textContent = foto.alt;
        dialogo.querySelectorAll('.modal-mv-navegar').forEach(b => b.hidden = vista.fotos.length < 2);
        const miniaturas = dialogo.querySelector('.modal-mv-miniaturas');
        miniaturas.replaceChildren();
        if (vista.fotos.length > 1) vista.fotos.forEach((item, indice) => {
            const boton = document.createElement('button');
            boton.type = 'button';
            boton.className = 'modal-mv-miniatura';
            boton.setAttribute('aria-label', `Mostrar imagen ${indice + 1}`);
            boton.setAttribute('aria-pressed', String(indice === vista.indice));
            const thumb = document.createElement('img');
            thumb.src = item.src;
            thumb.alt = '';
            thumb.loading = 'lazy';
            boton.append(thumb);
            boton.addEventListener('click', () => { vista.indice = indice; presentarFoto(); });
            miniaturas.append(boton);
        });
        const cotizar = dialogo.querySelector('.modal-mv-cotizar');
        cotizar.href = vista.servicio ? `cotizacion.html?servicio=${encodeURIComponent(vista.servicio)}#formulario-cotizacion` : 'cotizacion.html#formulario-cotizacion';
        cotizar.textContent = vista.servicio ? `Cotizar ${vista.servicio}` : 'Solicitar cotización';
    }

    function desplazar(direccion) {
        if (vista.fotos.length < 2) return;
        vista.indice = (vista.indice + direccion + vista.fotos.length) % vista.fotos.length;
        presentarFoto();
    }

    function abrirModal({ fotos, indice = 0, titulo, descripcion = '', servicio = '', portafolio = false }) {
        if (!fotos.length) return;
        const dialogo = obtenerVentana();
        origenFoco = document.activeElement;
        vista = { fotos, indice, titulo, descripcion, servicio, portafolio };
        dialogo.querySelector('.modal-mv-etiqueta').textContent = portafolio ? 'PORTAFOLIO VISUAL' : 'GALERÍA DE IMÁGENES';
        dialogo.querySelector('.modal-mv-categorias').hidden = !portafolio;
        presentarFoto();
        if (!dialogo.open) dialogo.showModal();
        document.body.classList.add('modal-abierto');
        dialogo.querySelector('.modal-mv-cerrar').focus({ preventScroll: true });
    }

    function abrirGaleria(galeria, indice = 0) {
        const tarjeta = galeria.closest('.tarjeta, figure');
        const titulo = tarjeta?.querySelector('h3, figcaption')?.textContent.trim() ||
            galeria.closest('section')?.querySelector('h2')?.textContent.trim() || 'Detalle de imagen';
        const descripcion = tarjeta?.querySelector(':scope > p:not(.categoria-servicio)')?.textContent.trim() || '';
        const fotos = [...galeria.querySelectorAll('img')].map(img => ({ src: img.getAttribute('src'), alt: img.alt || titulo }));
        abrirModal({ fotos, indice, titulo, descripcion, servicio: tarjeta?.dataset.servicio || '' });
    }

    function mostrarProyecto(numero) {
        const dialogo = obtenerVentana();
        const proyecto = proyectos[numero];
        vista = { ...vista, fotos: proyecto.fotos, indice: 0, titulo: proyecto.titulo, descripcion: proyecto.descripcion, servicio: proyecto.servicio, portafolio: true };
        const categorias = dialogo.querySelector('.modal-mv-categorias');
        categorias.replaceChildren();
        proyectos.forEach((item, i) => {
            const boton = document.createElement('button');
            boton.type = 'button';
            boton.className = 'modal-mv-categoria';
            boton.textContent = item.titulo;
            boton.setAttribute('aria-pressed', String(i === numero));
            boton.addEventListener('click', () => mostrarProyecto(i));
            categorias.append(boton);
        });
        presentarFoto();
    }

    document.querySelectorAll('[data-portafolio]').forEach(boton => {
        boton.addEventListener('click', () => {
            abrirModal({ ...proyectos[0], titulo: proyectos[0].titulo, descripcion: proyectos[0].descripcion, fotos: proyectos[0].fotos, portafolio: true });
            mostrarProyecto(0);
        });
    });

    imagenes.forEach(galeria => {
        const fotos = [...galeria.querySelectorAll('img')];
        if (!fotos.length) return;
        galeria.classList.add('js-galeria');
        let actual = 0;
        let temporizador = null;
        let indicador = null;
        const esServicio = galeria.closest('.servicio-card');

        function mostrar(indice, reiniciar = false) {
            actual = (indice + fotos.length) % fotos.length;
            fotos.forEach((img, i) => {
                const activa = i === actual;
                img.classList.toggle('activa', activa);
                img.tabIndex = activa ? 0 : -1;
                img.setAttribute('role', 'button');
                img.setAttribute('aria-label', `Ampliar: ${img.alt || 'Imagen'}`);
                img.setAttribute('aria-hidden', String(!activa));
            });
            if (indicador) indicador.textContent = `${String(actual + 1).padStart(2, '0')} / ${String(fotos.length).padStart(2, '0')}`;
            if (reiniciar) programar();
        }

        function programar() {
            if (temporizador) clearInterval(temporizador);
            if (fotos.length < 2 || esMovimientoReducido) return;
            temporizador = setInterval(() => {
                if (document.hidden || galeria.matches(':hover') || galeria.contains(document.activeElement) || ventana?.open) return;
                mostrar(actual + 1);
            }, 15000);
        }

        if (esServicio) {
            indicador = document.createElement('span');
            indicador.className = 'galeria-indicador';
            indicador.setAttribute('aria-hidden', 'true');
            galeria.append(indicador);
            if (fotos.length > 1) [-1, 1].forEach(direccion => {
                const boton = document.createElement('button');
                boton.type = 'button';
                boton.className = `galeria-control ${direccion < 0 ? 'galeria-atras' : 'galeria-adelante'}`;
                boton.textContent = direccion < 0 ? '‹' : '›';
                boton.setAttribute('aria-label', direccion < 0 ? 'Imagen anterior' : 'Imagen siguiente');
                boton.addEventListener('click', () => mostrar(actual + direccion, true));
                galeria.append(boton);
            });
            esServicio.querySelector('.ver-detalle-servicio')?.addEventListener('click', () => abrirGaleria(galeria, actual));
        }
        galeria.addEventListener('click', evento => {
            const img = evento.target.closest('img');
            if (img && img.classList.contains('activa')) abrirGaleria(galeria, actual);
        });
        galeria.addEventListener('keydown', evento => {
            if (evento.target.matches('img.activa') && (evento.key === 'Enter' || evento.key === ' ')) {
                evento.preventDefault();
                abrirGaleria(galeria, actual);
            }
        });
        mostrar(0);
        programar();
    });

    const filtros = [...document.querySelectorAll('[data-filtro]')];
    if (filtros.length) {
        const tarjetas = [...document.querySelectorAll('.servicio-card')];
        filtros.forEach(boton => boton.addEventListener('click', () => {
            const filtro = boton.dataset.filtro;
            filtros.forEach(elemento => {
                const activo = elemento === boton;
                elemento.classList.toggle('activo', activo);
                elemento.setAttribute('aria-pressed', String(activo));
            });
            let cantidad = 0;
            tarjetas.forEach(tarjeta => {
                const visible = filtro === 'todos' || tarjeta.dataset.grupo === filtro;
                tarjeta.hidden = !visible;
                if (visible) cantidad++;
            });
            const contador = document.getElementById('contador-servicios');
            if (contador) contador.textContent = `${cantidad} ${cantidad === 1 ? 'especialidad disponible' : 'especialidades disponibles'}`;
        }));
    }

    const formContacto = document.querySelector('#formulario-contacto form');
    const enviarContactoWhatsapp = document.getElementById('contacto-enviar-whatsapp');
    if (formContacto && enviarContactoWhatsapp) {
        enviarContactoWhatsapp.addEventListener('click', () => {
            if (!formContacto.reportValidity()) return;
            const dato = id => document.getElementById(id).value.trim();
            const asunto = document.getElementById('contacto-asunto');
            const motivo = asunto.options[asunto.selectedIndex].textContent;
            const mensaje = `*CONSULTA MV ARQUITECTURA*\n\nNombre: ${dato('contacto-nombre')}\nTeléfono: ${dato('contacto-telefono')}\nCorreo: ${dato('contacto-correo')}\nMotivo: ${motivo}\n\n${dato('contacto-mensaje')}`;
            window.open(`https://wa.me/51970534919?text=${encodeURIComponent(mensaje)}`, '_blank', 'noopener,noreferrer');
        });
    }
})();
