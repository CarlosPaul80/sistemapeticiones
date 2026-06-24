// ============================================
// FRONTEND — Lógica con API Backend + Prisma/SQLite
// ============================================

const API_URL = ''; // Mismo origen, no hace falta URL base

// ============================================
// NAVIGATION
// ============================================
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        switchTab(tab);
    });
});

function switchTab(tabName) {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    const tabEl = document.getElementById(`tab-${tabName}`);
    void tabEl.offsetWidth;
    tabEl.classList.add('active');
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function getTime() {
    return new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function addLog(message, type = 'info') {
    const log = document.getElementById('activity-log');
    const entry = document.createElement('div');
    entry.className = `log-entry log-${type}`;
    entry.innerHTML = `
        <span class="log-time">${getTime()}</span>
        <span class="log-message">${message}</span>
    `;
    log.insertBefore(entry, log.firstChild);
    while (log.children.length > 50) {
        log.removeChild(log.lastChild);
    }
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('toast-out');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function animateStat(id, value) {
    const el = document.getElementById(id);
    if (parseInt(el.textContent) !== value) {
        el.textContent = value;
        el.classList.add('animate');
        setTimeout(() => el.classList.remove('animate'), 500);
    }
}

async function updateStats() {
    try {
        const res = await fetch(`${API_URL}/api/stats`);
        const data = await res.json();
        animateStat('count-carreras', data.carreras);
        animateStat('count-materias', data.materias);
        animateStat('count-estudiantes', data.estudiantes);
        animateStat('count-labs', data.labs);
    } catch (e) {
        console.error('Error cargando stats:', e);
    }
}

function addResponseItem(containerId, icon, text, type = 'step') {
    const container = document.getElementById(containerId);
    const item = document.createElement('div');
    item.className = `response-item ${type}`;
    item.innerHTML = `
        <span class="response-icon">${icon}</span>
        <span class="response-text">${text}</span>
    `;
    container.appendChild(item);
    container.scrollTop = container.scrollHeight;
}

function setResponseStatus(statusId, state, label) {
    const el = document.getElementById(statusId);
    el.className = `response-status ${state}`;
    el.innerHTML = `<span class="status-dot"></span> ${label}`;
}

function updateFlowStatus(stepNum, status, label) {
    const step = document.getElementById(`flow-pet${stepNum}`);
    const statusEl = document.getElementById(`flow-status-${stepNum}`);
    step.className = `flow-step flow-step-${stepNum} ${status}`;
    statusEl.textContent = label;
}

function updateCheckItem(checkId, valid) {
    const el = document.getElementById(checkId);
    if (!el) return;
    el.className = `check-item ${valid ? 'valid' : 'invalid'}`;
    const icon = el.querySelector('.check-icon');
    icon.textContent = valid ? '✅' : '❌';
}

function setButtonLoading(btn, loading) {
    if (loading) {
        btn.disabled = true;
        btn.classList.add('loading');
        btn.dataset.originalHtml = btn.innerHTML;
        btn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 11-6.219-8.56"/></svg>
            Procesando...
        `;
    } else {
        btn.disabled = false;
        btn.classList.remove('loading');
        btn.innerHTML = btn.dataset.originalHtml;
    }
}

// Render response steps from server with animation
async function renderPasosAnimados(pasos, containerId) {
    for (const paso of pasos) {
        await sleep(300);
        addResponseItem(containerId, paso.icono, `<strong>${paso.texto}</strong>`, paso.tipo);
    }
}

// ============================================
// PETICIÓN 1: Registro de Carrera y Materias
// ============================================
async function ejecutarPeticion1() {
    const btn = document.getElementById('btn-ejecutar-pet1');
    setButtonLoading(btn, true);

    const responseContainer = document.getElementById('pet1-response');
    responseContainer.innerHTML = '';
    setResponseStatus('pet1-status', 'processing', 'Procesando...');

    addLog('Petición 1 enviada al servidor — POST /api/peticion1', 'info');

    addResponseItem('pet1-response', '🔌', '<strong>Conectando con el servidor...</strong>', 'step');
    await sleep(400);

    try {
        const res = await fetch(`${API_URL}/api/peticion1`, { method: 'POST' });
        const data = await res.json();

        addResponseItem('pet1-response', '📡', '<strong>Respuesta recibida del servidor (Prisma + SQLite)</strong>', 'step');
        await sleep(300);

        await renderPasosAnimados(data.pasos, 'pet1-response');

        if (data.exito) {
            setResponseStatus('pet1-status', 'success', 'Completado');
            updateFlowStatus(1, 'completed', '✅ Completado');
            addLog('Petición 1 completada — datos persistidos en SQLite', 'success');
            showToast('Petición 1 ejecutada exitosamente');
            await renderPet1Tables();
        } else {
            setResponseStatus('pet1-status', 'error', 'Error');
            updateFlowStatus(1, 'error', '❌ Error');
            addLog(`Petición 1: ${data.error}`, 'warning');
            showToast(data.error, 'error');
        }

        await updateStats();
    } catch (error) {
        addResponseItem('pet1-response', '❌', `<strong>Error de conexión:</strong> ${error.message}`, 'check-fail');
        setResponseStatus('pet1-status', 'error', 'Error de conexión');
        addLog(`Error de red: ${error.message}`, 'error');
        showToast('Error de conexión con el servidor', 'error');
    }

    setButtonLoading(btn, false);
}

async function renderPet1Tables() {
    const dataCard = document.getElementById('pet1-data-card');
    dataCard.style.display = 'block';
    dataCard.classList.add('card-appear');

    try {
        const [carrerasRes, materiasRes] = await Promise.all([
            fetch(`${API_URL}/api/data/carreras`),
            fetch(`${API_URL}/api/data/materias`)
        ]);
        const carreras = await carrerasRes.json();
        const materias = await materiasRes.json();

        const carrerasBody = document.querySelector('#table-carreras tbody');
        carrerasBody.innerHTML = '';
        carreras.forEach(c => {
            const row = document.createElement('tr');
            row.className = 'new-row';
            row.innerHTML = `
                <td>${c.id}</td>
                <td><strong>${c.nombre}</strong></td>
                <td><span class="td-status active">${c.estado}</span></td>
            `;
            carrerasBody.appendChild(row);
        });

        const materiasBody = document.querySelector('#table-materias tbody');
        materiasBody.innerHTML = '';
        materias.forEach(m => {
            const row = document.createElement('tr');
            row.className = 'new-row';
            row.innerHTML = `
                <td>${m.id}</td>
                <td>${m.nombre}</td>
                <td>${m.carrera.nombre}</td>
            `;
            materiasBody.appendChild(row);
        });
    } catch (e) {
        console.error('Error cargando tablas pet1:', e);
    }
}

// ============================================
// PETICIÓN 2: Ciclo, Estudiantes, Matrículas
// ============================================
async function ejecutarPeticion2() {
    const btn = document.getElementById('btn-ejecutar-pet2');
    setButtonLoading(btn, true);

    const responseContainer = document.getElementById('pet2-response');
    responseContainer.innerHTML = '';
    setResponseStatus('pet2-status', 'processing', 'Procesando...');

    addLog('Petición 2 enviada al servidor — POST /api/peticion2', 'info');

    addResponseItem('pet2-response', '🔌', '<strong>Conectando con el servidor...</strong>', 'step');
    await sleep(400);

    try {
        const res = await fetch(`${API_URL}/api/peticion2`, { method: 'POST' });
        const data = await res.json();

        addResponseItem('pet2-response', '📡', '<strong>Respuesta recibida del servidor (Prisma + SQLite)</strong>', 'step');
        await sleep(300);

        // Update validation checks
        if (data.validaciones) {
            if (data.validaciones.carrera !== undefined) updateCheckItem('check-carrera-existe', data.validaciones.carrera);
            if (data.validaciones.estudiantes !== undefined) updateCheckItem('check-estudiantes-existen', data.validaciones.estudiantes);
            if (data.validaciones.matriculas !== undefined) updateCheckItem('check-matriculas-activas', data.validaciones.matriculas);
        }

        await renderPasosAnimados(data.pasos, 'pet2-response');

        if (data.exito) {
            setResponseStatus('pet2-status', 'success', 'Completado');
            updateFlowStatus(2, 'completed', '✅ Completado');
            addLog('Petición 2 completada — datos persistidos en SQLite', 'success');
            showToast('Petición 2 ejecutada exitosamente');
            await renderPet2Tables();
        } else {
            setResponseStatus('pet2-status', 'error', 'Error');
            updateFlowStatus(2, 'error', '❌ Error');
            addLog(`Petición 2: ${data.error}`, 'warning');
            showToast(data.error, 'error');
        }

        await updateStats();
    } catch (error) {
        addResponseItem('pet2-response', '❌', `<strong>Error de conexión:</strong> ${error.message}`, 'check-fail');
        setResponseStatus('pet2-status', 'error', 'Error de conexión');
        addLog(`Error de red: ${error.message}`, 'error');
        showToast('Error de conexión con el servidor', 'error');
    }

    setButtonLoading(btn, false);
}

async function renderPet2Tables() {
    const dataCard = document.getElementById('pet2-data-card');
    dataCard.style.display = 'block';
    dataCard.classList.add('card-appear');

    try {
        const [ciclosRes, estRes, matRes] = await Promise.all([
            fetch(`${API_URL}/api/data/ciclos`),
            fetch(`${API_URL}/api/data/estudiantes`),
            fetch(`${API_URL}/api/data/matriculas`)
        ]);
        const ciclos = await ciclosRes.json();
        const estudiantes = await estRes.json();
        const matriculas = await matRes.json();

        // Ciclos
        const ciclosBody = document.querySelector('#table-ciclos tbody');
        ciclosBody.innerHTML = '';
        ciclos.forEach(c => {
            const row = document.createElement('tr');
            row.className = 'new-row';
            row.innerHTML = `
                <td>${c.id}</td>
                <td><strong>${c.periodo}</strong></td>
                <td><span class="td-status active">${c.estado}</span></td>
            `;
            ciclosBody.appendChild(row);
        });

        // Estudiantes
        const estBody = document.querySelector('#table-estudiantes tbody');
        estBody.innerHTML = '';
        estudiantes.forEach(e => {
            const row = document.createElement('tr');
            row.className = 'new-row';
            row.innerHTML = `
                <td>${e.id}</td>
                <td>${e.nombre}</td>
                <td>${e.carrera.nombre}</td>
            `;
            estBody.appendChild(row);
        });

        // Matrículas
        const matBody = document.querySelector('#table-matriculas tbody');
        matBody.innerHTML = '';
        matriculas.forEach(m => {
            const row = document.createElement('tr');
            row.className = 'new-row';
            row.innerHTML = `
                <td>${m.id}</td>
                <td>${m.estudiante.nombre}</td>
                <td>${m.ciclo.periodo}</td>
                <td><span class="td-status active">${m.estado}</span></td>
                <td>${m.lugar}</td>
            `;
            matBody.appendChild(row);
        });
    } catch (e) {
        console.error('Error cargando tablas pet2:', e);
    }
}

// ============================================
// PETICIÓN 3: Asignación de Laboratorios
// ============================================
async function ejecutarPeticion3() {
    const btn = document.getElementById('btn-ejecutar-pet3');
    setButtonLoading(btn, true);

    const responseContainer = document.getElementById('pet3-response');
    responseContainer.innerHTML = '';
    setResponseStatus('pet3-status', 'processing', 'Procesando...');

    addLog('Petición 3 enviada al servidor — POST /api/peticion3', 'info');

    addResponseItem('pet3-response', '🔌', '<strong>Conectando con el servidor...</strong>', 'step');
    await sleep(400);

    try {
        const res = await fetch(`${API_URL}/api/peticion3`, { method: 'POST' });
        const data = await res.json();

        addResponseItem('pet3-response', '📡', '<strong>Respuesta recibida del servidor (Prisma + SQLite)</strong>', 'step');
        await sleep(300);

        // Update validation checks
        if (data.validaciones) {
            updateCheckItem('check-ciclo-existe', data.validaciones.ciclo);
            updateCheckItem('check-mat-existe', data.validaciones.matriculas);
            updateCheckItem('check-materia-existe', data.validaciones.materias);
        }

        await renderPasosAnimados(data.pasos, 'pet3-response');

        if (data.exito) {
            setResponseStatus('pet3-status', 'success', 'Completado');
            updateFlowStatus(3, 'completed', '✅ Completado');
            addLog('Petición 3 completada — datos persistidos en SQLite', 'success');
            showToast('Petición 3 ejecutada exitosamente');
            await renderPet3Tables();
        } else {
            setResponseStatus('pet3-status', 'error', 'Error');
            updateFlowStatus(3, 'error', '❌ Error');
            addLog(`Petición 3: ${data.error}`, 'warning');
            showToast(data.error, 'error');
        }

        await updateStats();
    } catch (error) {
        addResponseItem('pet3-response', '❌', `<strong>Error de conexión:</strong> ${error.message}`, 'check-fail');
        setResponseStatus('pet3-status', 'error', 'Error de conexión');
        addLog(`Error de red: ${error.message}`, 'error');
        showToast('Error de conexión con el servidor', 'error');
    }

    setButtonLoading(btn, false);
}

async function renderPet3Tables() {
    const dataCard = document.getElementById('pet3-data-card');
    dataCard.style.display = 'block';
    dataCard.classList.add('card-appear');

    try {
        const labRes = await fetch(`${API_URL}/api/data/laboratorios`);
        const labs = await labRes.json();

        const labBody = document.querySelector('#table-laboratorios tbody');
        labBody.innerHTML = '';
        labs.forEach(a => {
            const row = document.createElement('tr');
            row.className = 'new-row';
            row.innerHTML = `
                <td>${a.id}</td>
                <td><strong>${a.laboratorio}</strong></td>
                <td>${a.materia.nombre}</td>
                <td>${a.ciclo.periodo}</td>
                <td>${a.capacidad}</td>
                <td><span class="td-status assigned">${a.estado}</span></td>
            `;
            labBody.appendChild(row);
        });
    } catch (e) {
        console.error('Error cargando tablas pet3:', e);
    }
}

// ============================================
// RESET DATABASE
// ============================================
async function resetDatabase() {
    if (!confirm('¿Estás seguro de reiniciar la base de datos? Se borrarán todos los datos.')) return;

    try {
        const res = await fetch(`${API_URL}/api/reset`, { method: 'DELETE' });
        const data = await res.json();

        if (data.exito) {
            showToast('Base de datos reiniciada correctamente', 'info');
            addLog('Base de datos reiniciada', 'warning');
            await updateStats();

            // Reset flow statuses
            for (let i = 1; i <= 3; i++) {
                updateFlowStatus(i, '', 'Pendiente');
            }

            // Reset check items
            document.querySelectorAll('.check-item').forEach(el => {
                el.className = 'check-item';
                const icon = el.querySelector('.check-icon');
                if (icon) icon.textContent = '⏳';
            });

            // Hide data cards
            ['pet1-data-card', 'pet2-data-card', 'pet3-data-card'].forEach(id => {
                const card = document.getElementById(id);
                if (card) card.style.display = 'none';
            });

            // Reset responses
            ['pet1-response', 'pet2-response', 'pet3-response'].forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    el.innerHTML = `
                        <div class="empty-state">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
                            <p>Ejecuta la petición para ver los resultados</p>
                        </div>
                    `;
                }
            });

            // Reset statuses
            ['pet1-status', 'pet2-status', 'pet3-status'].forEach(id => {
                setResponseStatus(id, '', 'En espera');
            });
        }
    } catch (error) {
        showToast('Error al reiniciar: ' + error.message, 'error');
    }
}

// ============================================
// FLOW STEP CLICK NAVIGATION
// ============================================
document.getElementById('flow-pet1').addEventListener('click', () => switchTab('peticion1'));
document.getElementById('flow-pet2').addEventListener('click', () => switchTab('peticion2'));
document.getElementById('flow-pet3').addEventListener('click', () => switchTab('peticion3'));

// ============================================
// INITIALIZATION — Load stats from DB
// ============================================
(async function init() {
    await updateStats();
    addLog('Sistema conectado al servidor (Express + Prisma + SQLite)', 'success');

    // Check existing data to update flow statuses
    try {
        const stats = await (await fetch(`${API_URL}/api/stats`)).json();
        if (stats.carreras > 0) updateFlowStatus(1, 'completed', '✅ Completado');
        if (stats.estudiantes > 0) updateFlowStatus(2, 'completed', '✅ Completado');
        if (stats.labs > 0) updateFlowStatus(3, 'completed', '✅ Completado');
    } catch (e) {
        addLog('No se pudo conectar al servidor', 'error');
    }
})();
