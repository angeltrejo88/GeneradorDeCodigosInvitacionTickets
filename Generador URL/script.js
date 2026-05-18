// 1. CONFIGURACIÓN: Reemplaza con la URL real de tu invitación en Netlify
const URL_BASE = "https://ejemplo-de-invitacion-xv-tickets.vercel.app/?d="; 



// Al cargar la página
window.onload = () => {
    actualizarFolioDisplay();
    actualizarLista();
};

function getSiguienteFolio() {
    const historial = JSON.parse(localStorage.getItem('historial_invitaciones') || '[]');
    const count = historial.length;
    // Retorna formato A-000, A-001, etc
    return `A-${String(count).padStart(3, '0')}`;
}

function actualizarFolioDisplay() {
    document.getElementById('folio').value = getSiguienteFolio();
}

function generarLink() {
    const nombre = document.getElementById('nombre').value.trim();
    const pases = document.getElementById('pases').value.trim();
    const mesa = document.getElementById('mesa-input').value.trim(); // Se obtiene el valor del campo mesa
    const folio = getSiguienteFolio();

    // Verificación de que todos los campos incluyendo mesa tengan datos
    if (!nombre || pases <= 0 || mesa <= 0) {
        alert("Por favor completa el nombre, los pases y el número de mesa.");
        return;
    }

    // El nuevo formato de la cadena codificada ahora incluye la mesa: Nombre|Pases|Folio|Mesa
    const str = `${nombre}|${pases}|${folio}|${mesa}`;
    const bytes = new TextEncoder().encode(str);
    const binario = String.fromCharCode(...bytes);
    const base64 = btoa(binario);
    const finalUrl = URL_BASE + base64;

    // Guardamos la mesa en el historial local
    guardarEnHistorial(nombre, pases, folio, mesa, finalUrl);

    // Limpiar campos después de generar
    document.getElementById('nombre').value = '';
    document.getElementById('pases').value = '';
    document.getElementById('mesa-input').value = '';
    
    actualizarFolioDisplay();
    actualizarLista();
}

function guardarEnHistorial(nombre, pases, folio, mesa, url) {
    let historial = JSON.parse(localStorage.getItem('historial_invitaciones') || '[]');
    // Se añade el campo mesa al objeto guardado
    historial.push({ id: Date.now(), nombre, pases, folio, mesa, url });
    localStorage.setItem('historial_invitaciones', JSON.stringify(historial));
}

function borrarLink(id) {
    if(confirm("¿Borrar este invitado? El folio se reajustará automáticamente.")){
        let historial = JSON.parse(localStorage.getItem('historial_invitaciones') || '[]');
        historial = historial.filter(item => item.id !== id);
        
        // Re-asignar folios y regenerar URLs incluyendo la mesa
        const nuevoHistorial = historial.map((item, index) => {
            const nuevoFolio = `A-${String(index).padStart(3, '0')}`;
            if(item.folio !== nuevoFolio) {
                // Se mantiene la mesa original al regenerar el link por reajuste de folio
                const str = `${item.nombre}|${item.pases}|${nuevoFolio}|${item.mesa}`;
                const bytes = new TextEncoder().encode(str);
                const binario = String.fromCharCode(...bytes);
                item.url = URL_BASE + btoa(binario);
                item.folio = nuevoFolio;
            }
            return item;
        });

        localStorage.setItem('historial_invitaciones', JSON.stringify(nuevoHistorial));
        actualizarFolioDisplay();
        actualizarLista();
    }
}

function actualizarLista() {
    const lista = document.getElementById('links-lista');
    const historial = JSON.parse(localStorage.getItem('historial_invitaciones') || '[]');
    
    if (historial.length === 0) {
        lista.innerHTML = '<p class="empty-msg">No hay registros guardados.</p>';
        return;
    }

    lista.innerHTML = '';
    [...historial].reverse().forEach(item => {
        const div = document.createElement('div');
        div.className = 'link-item';
        // Se visualiza el número de mesa en la lista del panel
        div.innerHTML = `
            <div class="link-info">
                <span class="folio-tag">${item.folio}</span>
                <strong>${item.nombre} - ${item.pases} pase(s) - Mesa: ${item.mesa}</strong>
                <a href="${item.url}" class="link-url" target="_blank">${item.url}</a>
            </div>
            <div class="actions">
                <button class="btn-copy" onclick="copiar('${item.url}')">Copiar</button>
                <button class="btn-delete" onclick="borrarLink(${item.id})">Borrar</button>
            </div>
        `;
        lista.appendChild(div);
    });
}

function copiar(url) {
    navigator.clipboard.writeText(url).then(() => alert("Copiado"));
}

function exportarExcel() {
    const historial = JSON.parse(localStorage.getItem('historial_invitaciones') || '[]');
    if(historial.length === 0) return alert("No hay datos para exportar");

    let csvContent = "data:text/csv;charset=utf-8,";
    // Se añade la columna "Mesa" a la exportación de Excel
    csvContent += "Folio,Nombre,Pases,Mesa,URL\n";

    historial.forEach(item => {
        csvContent += `${item.folio},"${item.nombre}",${item.pases},${item.mesa},${item.url}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "lista_invitados_XV.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}