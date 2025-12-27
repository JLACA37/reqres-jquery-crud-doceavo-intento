// ========================================
// SISTEMA DE GESTIÓN DE EMPLEADOS
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    console.log(" Sistema de empleados iniciado");
    
    // Configuración de la API
    const API_BASE = 'https://reqres.in/api/users';

    console.log("📡 API configurada:", API_BASE);

    // ========================================
    // FUNCIONES AUXILIARES
    // ========================================

    function showLoading() {
        document.getElementById('responseContent').innerHTML = '<div class="loading">⏳ Cargando...</div>';
    }

    function showSuccess(message) {
        return `<div class="success-message">✅ ${message}</div>`;
    }

    function showError(message) {
        return `<div class="error-message">❌ ${message}</div>`;
    }

    function formatJSON(data) {
        return `<div class="json-response">${JSON.stringify(data, null, 2)}</div>`;
    }

    /**
     * Renderiza tarjetas de empleados de forma visual
     */
    function renderEmployees(employees) {
        let html = '<div style="margin-top: 15px;">';
        
        employees.forEach(function(emp) {
            html += `
                <div class="user-card">
                    <img src="${emp.avatar || 'https://via.placeholder.com/50'}" 
                         alt="${emp.first_name || emp.name}" 
                         class="user-avatar">
                    <div class="user-info">
                        <div class="user-name">
                            ${emp.first_name || emp.name || 'Sin nombre'} 
                            ${emp.last_name || ''}
                        </div>
                        <div class="user-email">
                             ${emp.email || 'Sin email'}
                        </div>
                        ${emp.job ? '<div style="color: #667eea; font-size: 12px;">💼 ' + emp.job + '</div>' : ''}
                        ${emp.id ? '<div style="color: #999; font-size: 11px; margin-top: 5px;">ID: ' + emp.id + '</div>' : ''}
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        return html;
    }

    // ========================================
    // 1️⃣ LISTAR EMPLEADOS (GET)
    // ========================================

    document.getElementById('btnListEmployees').addEventListener('click', function() {
        console.log("🔵 Obteniendo lista de empleados...");
        showLoading();

        fetch(API_BASE + '?page=1')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                console.log('✅ Empleados obtenidos:', data);
                
                let html = showSuccess(`Se encontraron ${data.data.length} empleados registrados`);
                html += renderEmployees(data.data);
                html += '<div style="margin-top: 20px;"><strong>Respuesta completa de la API:</strong></div>';
                html += formatJSON(data);
                
                document.getElementById('responseContent').innerHTML = html;
            })
            .catch(error => {
                console.error('❌ Error al obtener empleados:', error);
                const html = showError(`Error al obtener empleados: ${error.message}`) + 
                           formatJSON({ error: error.message });
                document.getElementById('responseContent').innerHTML = html;
            });
    });

    // ========================================
    // 2️⃣ CREAR EMPLEADO (POST)
    // ========================================

    document.getElementById('btnCreateEmployee').addEventListener('click', function() {
        console.log("🔵 Creando nuevo empleado...");
        
        const name = document.getElementById('createName').value.trim();
        const email = document.getElementById('createEmail').value.trim();
        const position = document.getElementById('createPosition').value.trim();
        const department = document.getElementById('createDepartment').value.trim();
        const salary = document.getElementById('createSalary').value.trim();

        if (!name || !email) {
            const html = showError('Por favor completa al menos el nombre y email del empleado');
            document.getElementById('responseContent').innerHTML = html;
            return;
        }

        showLoading();

        const employeeData = {
            name: name,
            email: email,
            job: position || 'Empleado',
            department: department || 'General',
            salary: salary || '0'
        };

        console.log("📤 Enviando datos del empleado:", employeeData);

        fetch(API_BASE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(employeeData)
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                console.log('✅ Empleado creado exitosamente:', data);
                
                // Limpiar formulario
                document.getElementById('createName').value = '';
                document.getElementById('createEmail').value = '';
                document.getElementById('createPosition').value = '';
                document.getElementById('createDepartment').value = '';
                document.getElementById('createSalary').value = '';

                // Mostrar resultado
                let html = showSuccess(`Empleado creado exitosamente con ID: ${data.id}`);
                html += '<div style="background: #e8f5e9; padding: 15px; border-radius: 8px; margin: 15px 0;">';
                html += '<strong>📋 Datos del nuevo empleado:</strong><br>';
                html += `<strong>Nombre:</strong> ${name}<br>`;
                html += `<strong>Email:</strong> ${email}<br>`;
                if (position) html += `<strong>Puesto:</strong> ${position}<br>`;
                if (department) html += `<strong>Departamento:</strong> ${department}<br>`;
                if (salary) html += `<strong>Salario:</strong> $${salary}<br>`;
                html += `<strong>ID asignado:</strong> ${data.id}<br>`;
                html += `<strong>Fecha de creación:</strong> ${data.createdAt}`;
                html += '</div>';
                html += formatJSON(data);
                
                document.getElementById('responseContent').innerHTML = html;
            })
            .catch(error => {
                console.error('❌ Error al crear empleado:', error);
                const html = showError(`Error al crear empleado: ${error.message}`) + 
                           formatJSON({ error: error.message });
                document.getElementById('responseContent').innerHTML = html;
            });
    });

    // ========================================
    // 3️⃣ ACTUALIZAR EMPLEADO (PUT)
    // ========================================

    document.getElementById('btnUpdateEmployee').addEventListener('click', function() {
        console.log("🔵 Actualizando empleado...");
        
        const id = document.getElementById('updateId').value.trim();
        const name = document.getElementById('updateName').value.trim();
        const email = document.getElementById('updateEmail').value.trim();
        const position = document.getElementById('updatePosition').value.trim();
        const department = document.getElementById('updateDepartment').value.trim();
        const salary = document.getElementById('updateSalary').value.trim();

        if (!id) {
            const html = showError('Por favor ingresa el ID del empleado a actualizar');
            document.getElementById('responseContent').innerHTML = html;
            return;
        }

        if (!name && !email && !position && !department && !salary) {
            const html = showError('Por favor completa al menos un campo para actualizar');
            document.getElementById('responseContent').innerHTML = html;
            return;
        }

        showLoading();

        const updateData = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (position) updateData.job = position;
        if (department) updateData.department = department;
        if (salary) updateData.salary = salary;

        console.log("📤 Actualizando empleado ID " + id + ":", updateData);

        fetch(API_BASE + '/' + id, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updateData)
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                console.log('✅ Empleado actualizado:', data);
                
                // Limpiar formulario
                document.getElementById('updateId').value = '';
                document.getElementById('updateName').value = '';
                document.getElementById('updateEmail').value = '';
                document.getElementById('updatePosition').value = '';
                document.getElementById('updateDepartment').value = '';
                document.getElementById('updateSalary').value = '';

                // Mostrar resultado
                let html = showSuccess(`Empleado ID ${id} actualizado exitosamente`);
                html += '<div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 15px 0;">';
                html += '<strong>📝 Campos actualizados:</strong><br>';
                if (name) html += `<strong>Nombre:</strong> ${name}<br>`;
                if (email) html += `<strong>Email:</strong> ${email}<br>`;
                if (position) html += `<strong>Puesto:</strong> ${position}<br>`;
                if (department) html += `<strong>Departamento:</strong> ${department}<br>`;
                if (salary) html += `<strong>Salario:</strong> $${salary}<br>`;
                html += `<strong>Fecha de actualización:</strong> ${data.updatedAt}`;
                html += '</div>';
                html += formatJSON(data);
                
                document.getElementById('responseContent').innerHTML = html;
            })
            .catch(error => {
                console.error('❌ Error al actualizar empleado:', error);
                const html = showError(`Error al actualizar empleado: ${error.message}`) + 
                           formatJSON({ error: error.message });
                document.getElementById('responseContent').innerHTML = html;
            });
    });

    // ========================================
    // 4️⃣ ELIMINAR EMPLEADO (DELETE)
    // ========================================

    document.getElementById('btnDeleteEmployee').addEventListener('click', function() {
        console.log("🔵 Eliminando empleado...");
        
        const id = document.getElementById('deleteId').value.trim();

        if (!id) {
            const html = showError('Por favor ingresa el ID del empleado a eliminar');
            document.getElementById('responseContent').innerHTML = html;
            return;
        }

        if (!confirm(`⚠️ ¿Estás seguro de eliminar al empleado con ID ${id}?\n\nEsta acción no se puede deshacer.`)) {
            return;
        }

        showLoading();

        console.log("🗑️ Eliminando empleado ID:", id);

        fetch(API_BASE + '/' + id, {
            method: 'DELETE'
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                console.log('✅ Empleado eliminado exitosamente');
                
                // Limpiar formulario
                document.getElementById('deleteId').value = '';

                // Mostrar resultado
                let html = showSuccess(`Empleado ID ${id} eliminado exitosamente del sistema`);
                html += '<div style="background: #ffebee; padding: 15px; border-radius: 8px; margin: 15px 0;">';
                html += '<strong>🗑️ Registro eliminado:</strong><br>';
                html += `<strong>ID del empleado:</strong> ${id}<br>`;
                html += `<strong>Estado HTTP:</strong> ${response.status} (${response.statusText})<br>`;
                html += `<strong>Fecha de eliminación:</strong> ${new Date().toLocaleString()}`;
                html += '</div>';
                html += formatJSON({ 
                    status: response.status, 
                    message: 'Empleado eliminado correctamente',
                    deletedId: id 
                });
                
                document.getElementById('responseContent').innerHTML = html;
            })
            .catch(error => {
                console.error('❌ Error al eliminar empleado:', error);
                const html = showError(`Error al eliminar empleado: ${error.message}`) + 
                           formatJSON({ error: error.message });
                document.getElementById('responseContent').innerHTML = html;
            });
    });

    console.log("📋 Sistema listo para gestionar empleados");
});