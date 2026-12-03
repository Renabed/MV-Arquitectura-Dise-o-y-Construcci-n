(() => {
    'use strict';
    const selector=document.getElementById('mv-moneda'),cotizacion=document.getElementById('mv-tipo-cambio');
    if(!selector||!cotizacion)return;
    const KEY='mv-vista-moneda';
    let moneda='PEN',tasa=3.465;
    try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(['PEN','USD'].includes(d?.moneda))moneda=d.moneda;if(Number.isFinite(d?.tasa)&&d.tasa>=2&&d.tasa<=6)tasa=d.tasa;}catch{}
    selector.value=moneda;cotizacion.value=String(tasa);
    window.MVMoneda={get:()=>moneda,tasa:()=>tasa};
    const emitir=()=>{try{localStorage.setItem(KEY,JSON.stringify({moneda,tasa}));}catch{} window.dispatchEvent(new Event('mv:moneda-cambiada'));};
    selector.addEventListener('change',()=>{moneda=selector.value;emitir();});
    cotizacion.addEventListener('change',()=>{const n=Number(cotizacion.value);if(!Number.isFinite(n)||n<2||n>6){cotizacion.value=String(tasa);return;}tasa=n;emitir();});
})();
