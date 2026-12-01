<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow, noarchive, nosnippet">
  <meta name="googlebot" content="noindex, nofollow">
  <title>Gestor de Enlaces y Códigos QR</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
  <script src="config.js"></script>
  <style>
    .template-container {
      position: relative;
      display: inline-block;
      max-width: 100%;
      width: 100%;
      user-select: none;
      touch-action: none;
      overflow: hidden;
    }
    .template-img {
      width: 100%;
      height: auto;
      display: block;
      pointer-events: none;
    }
    #modalShortCodeText {
      position: absolute;
      transform: translate(-50%, -50%);
      font-family: monospace;
      font-weight: bold;
      line-height: 1;
      white-space: nowrap;
      z-index: 12;
      cursor: move;
      padding: 2px 4px;
      border-radius: 3px;
      outline: 1px dashed rgba(59, 130, 246, 0.55);
    }
    #modalShortCodeText:hover {
      outline: 2px solid #2563eb;
      background: rgba(255, 255, 255, 0.25);
    }
    #modalQrBox {
      position: absolute;
      transform: translate(-50%, -50%);
      background: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      z-index: 10;
      cursor: move;
      outline: 2px dashed rgba(59, 130, 246, 0.7);
    }
    #modalQrBox:hover {
      outline: 2px solid #2563eb;
    }
    #modalQrBox img,
    #modalQrBox canvas {
      width: 100% !important;
      height: 100% !important;
      display: block;
      pointer-events: none;
    }
    .sort-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-weight: 600;
      cursor: pointer;
    }
    .sort-btn:hover {
      color: #2563eb;
    }
  </style>
</head>
<body class="bg-gray-100 min-h-screen">

  <!-- PANTALLA DE CARGA / REDIRECCIÓN PÚBLICA -->
  <div id="redirectSection" class="hidden flex flex-col items-center justify-center min-h-screen p-4">
    <div id="redirectLoadingBox" class="p-8 bg-white rounded-lg shadow-md text-center max-w-sm w-full">
      <img src="redirect.webp" alt="Redirigiendo..." class="w-28 h-28 mx-auto mb-4 object-contain">
      <h2 class="text-xl font-bold text-gray-800 mb-2">Redireccionando...</h2>
      <p class="text-gray-600 text-sm mb-4">Por favor espera un momento.</p>
      <a id="manualLink" href="#" class="text-blue-600 underline text-xs hidden">Haz clic aquí si no redirige automáticamente</a>
    </div>
    <div id="redirectNoticeBox" class="hidden p-8 bg-white rounded-lg shadow-md text-center max-w-sm w-full">
      <h2 id="redirectNoticeTitle" class="text-xl font-bold text-gray-800 mb-2">Enlace no disponible</h2>
      <p id="redirectNoticeMsg" class="text-gray-600 text-sm mb-6">Este enlace está desactivado o no existe.</p>
      <a id="redirectHomeLink" href="#" class="inline-block bg-blue-600 text-white px-4 py-2 rounded text-sm font-semibold hover:bg-blue-700">Ir al inicio</a>
    </div>
  </div>

  <!-- VISTA DE LOGIN (administrador y usuarios) -->
  <div id="loginSection" class="flex items-center justify-center min-h-screen p-4">
    <div class="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
      <h2 class="text-2xl font-bold mb-1 text-center text-gray-800">Gestor de Enlaces y Códigos QR</h2>
      <p class="text-center text-gray-500 text-sm mb-6">Inicia sesión para continuar</p>
      <form onsubmit="handleLogin(event)" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Usuario</label>
          <input type="text" id="userInput" required autocomplete="username" class="w-full mt-1 p-2 border rounded focus:ring-blue-500">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700">Contraseña</label>
          <input type="password" id="passInput" required autocomplete="current-password" class="w-full mt-1 p-2 border rounded focus:ring-blue-500">
        </div>
        <div class="text-right">
          <button type="button" onclick="openForgotModal()" class="text-xs text-blue-600 hover:underline font-medium">
            ¿Olvidaste tu contraseña?
          </button>
        </div>
        <p id="loginError" class="text-red-500 text-sm hidden"></p>
        <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700">Ingresar</button>
      </form>
      <div class="mt-5 pt-4 border-t text-center">
        <p class="text-xs text-gray-500 mb-2">¿Tienes un enlace corto activo?</p>
        <button type="button" onclick="openRegisterModal()" class="w-full border border-blue-600 text-blue-600 py-2 rounded font-semibold text-sm hover:bg-blue-50 transition">
          Abrir cuenta con código corto
        </button>
      </div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- PANEL DEL ADMINISTRADOR                                                -->
  <!-- ===================================================================== -->
  <div id="adminSection" class="hidden container mx-auto p-6">
    <div class="flex justify-between items-center mb-6">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Administración de Enlaces y Códigos QR</h1>
        <p class="text-sm text-gray-500 mt-1">Sesión: <span class="session-name font-semibold"></span> · Administrador</p>
      </div>
      <button onclick="logout()" class="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">Cerrar Sesión</button>
    </div>

    <!-- PESTAÑAS -->
    <div class="flex gap-2 mb-6 border-b">
      <button id="tabBtnLinks" onclick="switchTab('links')" class="px-4 py-2 font-semibold border-b-2 border-blue-600 text-blue-600">Enlaces</button>
      <button id="tabBtnUsers" onclick="switchTab('users')" class="px-4 py-2 font-semibold border-b-2 border-transparent text-gray-500 hover:text-gray-700">Usuarios</button>
    </div>

    <!-- PESTAÑA ENLACES -->
    <div id="tabLinks">
      <!-- FORMULARIO CREAR ENLACE -->
      <div class="bg-white p-6 rounded-lg shadow mb-8">
        <h3 class="text-lg font-semibold mb-4">Crear Nuevo Enlace y QR</h3>
        <form onsubmit="createLink(event)" class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input type="url" id="targetUrl" placeholder="URL Destino (https://...)" required class="p-2 border rounded">
          <input type="text" id="shortCode" placeholder="Código corto (Opcional)" class="p-2 border rounded">
          <input type="text" id="notes" maxlength="150" placeholder="Notas o Descripción" class="p-2 border rounded">
          <button type="submit" class="md:col-span-3 bg-green-600 text-white py-2 rounded font-semibold hover:bg-green-700">Guardar y Generar</button>
        </form>
      </div>

      <!-- IMPORTAR ENLACES DESDE CSV -->
      <div class="bg-white p-6 rounded-lg shadow mb-8">
        <div class="flex flex-wrap justify-between items-center mb-2 gap-3">
          <h3 class="text-lg font-semibold">Importar enlaces desde CSV</h3>
          <button type="button" onclick="downloadCsvTemplate()" class="bg-gray-200 text-gray-800 px-3 py-1.5 rounded text-sm font-semibold hover:bg-gray-300">📄 Descargar plantilla CSV</button>
        </div>
        <p class="text-sm text-gray-500 mb-4">
          Columnas: <b>url</b> (obligatoria), <b>codigo</b> (opcional; si falta se genera uno) y <b>notas</b> (opcional).
          Acepta separador coma o punto y coma. Máximo 2000 filas.
        </p>
        <div class="flex flex-wrap gap-3 items-center">
          <input type="file" id="csvFile" accept=".csv,text/csv,text/plain" onchange="handleCsvFile(this)" class="text-sm">
          <button type="button" id="csvImportBtn" onclick="importCsv()" disabled class="bg-green-600 text-white px-4 py-2 rounded font-semibold hover:bg-green-700 text-sm disabled:opacity-40 disabled:cursor-not-allowed">Importar</button>
        </div>
        <div id="csvPreview" class="hidden mt-4"></div>
        <div id="csvResult" class="hidden mt-4"></div>
      </div>

      <!-- CONTROLES, BOTÓN ACTUALIZAR, FILTRO Y BUSCADOR -->
      <div class="flex flex-col gap-3 mb-4">
        <div class="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
          <div class="flex flex-wrap items-center gap-2 sm:gap-3">
            <button onclick="deleteSelectedLinks()" class="bg-red-600 text-white px-4 py-2 rounded font-semibold hover:bg-red-700 text-sm shadow">Eliminar Seleccionados</button>
            <button onclick="setActiveSelected(true)" class="bg-green-600 text-white px-4 py-2 rounded font-semibold hover:bg-green-700 text-sm shadow">Activar Seleccionados</button>
            <button onclick="setActiveSelected(false)" class="bg-gray-600 text-white px-4 py-2 rounded font-semibold hover:bg-gray-700 text-sm shadow">Desactivar Seleccionados</button>
            <button onclick="openBatchZipModal()" class="bg-purple-600 text-white px-4 py-2 rounded font-semibold hover:bg-purple-700 text-sm shadow">📦 Exportar ZIP / PDF</button>
            <button onclick="exportLinksCsv()" class="bg-teal-600 text-white px-4 py-2 rounded font-semibold hover:bg-teal-700 text-sm shadow">📊 Exportar CSV</button>
            <button onclick="loadLinks()" class="bg-blue-600 text-white px-4 py-2 rounded font-semibold hover:bg-blue-700 text-sm shadow flex items-center gap-1">
              🔄 Actualizar
            </button>
            <span id="selectedCount" class="text-gray-600 text-sm">0 elementos seleccionados</span>
          </div>
          <div class="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
            <select id="statusFilter" onchange="filterLinks()" aria-label="Filtrar por estado" class="p-2 border rounded text-sm bg-white focus:ring-blue-500 focus:border-blue-500">
              <option value="all">Todos los estados</option>
              <option value="active">Activos</option>
              <option value="inactive">Inactivos</option>
            </select>
            <input type="text" id="searchInput" oninput="filterLinks()" placeholder="🔍 Buscar por consecutivo, código, URL, notas o usuario..." class="w-full sm:w-72 p-2 border rounded text-sm focus:ring-blue-500 focus:border-blue-500">
          </div>
        </div>

        <!-- VER POR CONSECUTIVO DESDE / HASTA -->
        <div class="flex flex-wrap items-center gap-2 bg-white px-3 py-2 rounded-lg border text-sm text-gray-700">
          <span class="font-semibold text-gray-700">Ver consecutivo:</span>
          <label class="inline-flex items-center gap-1 text-xs sm:text-sm text-gray-600">
            <span>Desde #</span>
            <input type="number" id="viewFromSeq" min="1" oninput="filterLinks()" placeholder="1" class="w-20 px-2 py-1 border rounded font-mono text-gray-800 bg-gray-50 focus:bg-white">
          </label>
          <label class="inline-flex items-center gap-1 text-xs sm:text-sm text-gray-600">
            <span>Hasta #</span>
            <input type="number" id="viewToSeq" min="1" oninput="filterLinks()" placeholder="∞" class="w-20 px-2 py-1 border rounded font-mono text-gray-800 bg-gray-50 focus:bg-white">
          </label>
          <button type="button" onclick="clearConsecutiveViewRange()" class="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1 rounded font-medium">
            Limpiar rango
          </button>
        </div>
      </div>

      <!-- TABLA DE GESTIÓN -->
      <div class="bg-white rounded-lg shadow overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-50 border-b">
              <th class="p-4 w-12 text-center">
                <input type="checkbox" id="selectAll" onclick="toggleSelectAll(this)" class="w-4 h-4 text-blue-600 rounded">
              </th>
              <th class="p-4">
                <button type="button" onclick="toggleSort('seq')" class="sort-btn">
                  <span>Consecutivo</span>
                  <span id="sortIcon-seq" class="text-xs text-gray-400">↕</span>
                </button>
              </th>
              <th class="p-4">
                <button type="button" onclick="toggleSort('code')" class="sort-btn">
                  <span>Código Corto</span>
                  <span id="sortIcon-code" class="text-xs text-gray-400">↕</span>
                </button>
              </th>
              <th class="p-4">URL Destino</th>
              <th class="p-4">
                <button type="button" onclick="toggleSort('status')" class="sort-btn">
                  <span>Estado</span>
                  <span id="sortIcon-status" class="text-xs text-gray-400">↕</span>
                </button>
              </th>
              <th class="p-4">Propietario</th>
              <th class="p-4">Clics</th>
              <th class="p-4">Notas</th>
              <th class="p-4">QR / Descarga</th>
              <th class="p-4">Acciones</th>
            </tr>
          </thead>
          <tbody id="linksTableBody"></tbody>
        </table>
      </div>

      <!-- BARRA DE PAGINACIÓN -->
      <div class="flex flex-col sm:flex-row justify-between items-center gap-3 mt-4 bg-white px-4 py-3 rounded-lg shadow text-sm text-gray-700">
        <div class="flex items-center gap-2">
          <label for="pageSizeSelect" class="text-gray-600">Mostrar:</label>
          <select id="pageSizeSelect" onchange="changePageSize(this.value)" class="p-1.5 border rounded bg-white text-sm">
            <option value="10" selected>10</option>
            <option value="50">50</option>
            <option value="100">100</option>
            <option value="200">200</option>
            <option value="300">300</option>
            <option value="all">Todos</option>
          </select>
          <span id="paginationSummary" class="text-gray-500 ml-2">0 resultados</span>
        </div>
        <div class="flex items-center gap-2">
          <button id="prevPageBtn" type="button" onclick="goToPage(currentPage - 1)" class="px-3 py-1.5 border rounded bg-gray-50 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed">Anterior</button>
          <span id="pageIndicator" class="px-2 font-mono text-xs sm:text-sm">Página 1 de 1</span>
          <button id="nextPageBtn" type="button" onclick="goToPage(currentPage + 1)" class="px-3 py-1.5 border rounded bg-gray-50 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed">Siguiente</button>
        </div>
      </div>
    </div>

    <!-- PESTAÑA USUARIOS -->
    <div id="tabUsers" class="hidden">
      <div class="bg-white p-6 rounded-lg shadow mb-8">
        <h3 class="text-lg font-semibold mb-4">Crear Cuenta de Usuario</h3>
        <form onsubmit="createUser(event)" class="grid grid-cols-1 md:grid-cols-5 gap-4">
          <input type="text" id="newUserFullName" placeholder="Nombre completo" maxlength="120" class="p-2 border rounded">
          <input type="text" id="newUsername" placeholder="Usuario (3-32: a-z, 0-9, . _ -)" required minlength="3" maxlength="32" autocomplete="off" class="p-2 border rounded">
          <input type="tel" id="newUserPhone" placeholder="Celular" maxlength="30" class="p-2 border rounded">
          <input type="email" id="newUserEmail" placeholder="Correo electrónico (recuperación)" autocomplete="email" class="p-2 border rounded">
          <div class="flex gap-2">
            <input type="password" id="newUserPass" placeholder="Contraseña (mín. 8)" required minlength="8" maxlength="128" autocomplete="new-password" class="flex-1 p-2 border rounded">
            <button type="button" onclick="generatePassword('newUserPass')" title="Generar contraseña segura" class="bg-gray-200 px-3 rounded hover:bg-gray-300">🎲</button>
            <button type="submit" class="bg-green-600 text-white px-4 py-2 rounded font-semibold hover:bg-green-700 whitespace-nowrap">Crear</button>
          </div>
        </form>
      </div>

      <!-- IMPORTAR USUARIOS DESDE CSV -->
      <div class="bg-white p-6 rounded-lg shadow mb-8">
        <div class="flex flex-wrap justify-between items-center mb-2 gap-3">
          <h3 class="text-lg font-semibold">Importar usuarios desde CSV</h3>
          <button type="button" onclick="downloadUsersCsvTemplate()" class="bg-gray-200 text-gray-800 px-3 py-1.5 rounded text-sm font-semibold hover:bg-gray-300">📄 Descargar plantilla CSV</button>
        </div>
        <p class="text-sm text-gray-500 mb-4">
          Columnas: <b>nombre</b>, <b>usuario</b>, <b>correo</b>, <b>celular</b> (obligatorias) y <b>contrasena</b> (opcional; si viene vacía o no está se genera una temporal automáticamente). Todos quedan con cambio obligatorio en el primer inicio de sesión.
        </p>
        <div class="flex flex-wrap gap-3 items-center">
          <input type="file" id="userCsvFile" accept=".csv,text/csv,text/plain" onchange="handleUserCsvFile(this)" class="text-sm">
          <button type="button" id="userCsvImportBtn" onclick="importUsersCsv()" disabled class="bg-green-600 text-white px-4 py-2 rounded font-semibold hover:bg-green-700 text-sm disabled:opacity-40 disabled:cursor-not-allowed">Importar usuarios</button>
        </div>
        <div id="userCsvPreview" class="hidden mt-4"></div>
        <div id="userCsvResult" class="hidden mt-4"></div>
      </div>

      <div class="flex flex-col sm:flex-row justify-between items-stretch sm:items-center mb-4 gap-3">
        <div class="flex items-center gap-3">
          <button onclick="loadUsers()" class="bg-blue-600 text-white px-4 py-2 rounded font-semibold hover:bg-blue-700 text-sm shadow">🔄 Actualizar</button>
          <span id="usersCountLabel" class="text-sm text-gray-500">0 usuarios</span>
        </div>
        <div class="w-full sm:w-80">
          <input type="text" id="userSearchInput" oninput="filterUsers()" placeholder="🔍 Buscar por nombre, usuario, celular o correo..." class="w-full p-2 border rounded text-sm bg-white focus:ring-blue-500 focus:border-blue-500">
        </div>
      </div>

      <div class="bg-white rounded-lg shadow overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-50 border-b">
              <th class="p-4">Nombre</th>
              <th class="p-4">Usuario</th>
              <th class="p-4">Celular</th>
              <th class="p-4">Correo</th>
              <th class="p-4">Enlaces asociados</th>
              <th class="p-4">Creado</th>
              <th class="p-4">Acciones</th>
            </tr>
          </thead>
          <tbody id="usersTableBody"></tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- PANEL DEL USUARIO                                                      -->
  <!-- ===================================================================== -->
  <div id="userSection" class="hidden container mx-auto p-6">
    <div class="flex flex-wrap justify-between items-center mb-6 gap-3">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Mis Enlaces y Códigos QR</h1>
        <p class="text-sm text-gray-500 mt-1">
          Sesión: <span class="session-name font-semibold"></span> · Correo: <span id="userProfileEmailLabel" class="font-mono text-gray-700">No registrado</span>
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button onclick="loadUserData()" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">🔄 Actualizar</button>
        <button onclick="openUserEmailModal()" class="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">Actualizar correo</button>
        <button onclick="openPwdModal(null)" class="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700">Cambiar contraseña</button>
        <button onclick="logout()" class="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">Cerrar Sesión</button>
      </div>
    </div>

    <!-- MIS ENLACES -->
    <div class="bg-white rounded-lg shadow overflow-x-auto">
      <div class="p-6 pb-2"><h3 class="text-lg font-semibold">Mis enlaces</h3></div>
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-gray-50 border-b">
            <th class="p-4">Código Corto</th>
            <th class="p-4">URL Destino</th>
            <th class="p-4">Estado</th>
            <th class="p-4">Clics</th>
            <th class="p-4">Notas</th>
            <th class="p-4">Código QR</th>
            <th class="p-4">Acción</th>
          </tr>
        </thead>
        <tbody id="myLinksTableBody"></tbody>
      </table>
    </div>
  </div>

  <!-- MODAL ABRIR CUENTA CON CÓDIGO CORTO ACTIVO -->
  <div id="registerCodeModal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
    <div class="bg-white p-6 rounded-lg max-w-md w-full shadow-xl my-auto">
      <div class="flex justify-between items-center mb-2">
        <h3 class="text-lg font-bold text-gray-800">Abrir cuenta con código corto</h3>
        <button type="button" onclick="closeRegisterModal()" class="text-gray-400 hover:text-gray-700 text-2xl leading-none">&times;</button>
      </div>
      <p class="text-xs text-gray-500 mb-4">
        Ingresa un código corto activo sin propietario. Al registrarte, quedará asignado a tu cuenta.
      </p>

      <div id="registerAlertBox" class="hidden mb-4 p-3 rounded border text-sm"></div>

      <form onsubmit="submitRegisterWithCode(event)" class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-gray-700 mb-1">Código de enlace corto activo *</label>
          <input type="text" id="regShortCode" required maxlength="64" placeholder="Ej. abc123" class="w-full p-2 border rounded font-mono text-sm">
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-700 mb-1">Nombre completo *</label>
          <input type="text" id="regFullName" required maxlength="120" placeholder="Tu nombre y apellido" class="w-full p-2 border rounded text-sm">
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-700 mb-1">Usuario * (3-32: a-z, 0-9, . _ -)</label>
          <input type="text" id="regUsername" required minlength="3" maxlength="32" autocomplete="username" placeholder="Ej. juan_perez" class="w-full p-2 border rounded text-sm">
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-700 mb-1">Celular *</label>
          <input type="tel" id="regPhone" required maxlength="30" autocomplete="tel" placeholder="Ej. 3001234567" class="w-full p-2 border rounded text-sm">
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-700 mb-1">Correo electrónico *</label>
          <input type="email" id="regEmail" required maxlength="160" autocomplete="email" placeholder="tu@correo.com" class="w-full p-2 border rounded text-sm">
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-700 mb-1">Contraseña * (mínimo 8 caracteres)</label>
          <div class="flex gap-2">
            <input type="password" id="regPassword" required minlength="8" maxlength="128" autocomplete="new-password" placeholder="Crea tu contraseña" class="flex-1 p-2 border rounded text-sm">
            <button type="button" onclick="generateAndShowRegisterPassword()" title="Generar contraseña de 12 caracteres" class="bg-gray-200 px-3 rounded hover:bg-gray-300 text-sm">🎲</button>
          </div>
          <div class="flex justify-between items-center mt-1">
            <span id="regGeneratedHint" class="text-[11px] text-emerald-700 font-mono hidden"></span>
            <button type="button" onclick="toggleRegisterPasswordVisibility()" class="text-[11px] text-blue-600 hover:underline ml-auto">
              Mostrar / ocultar contraseña
            </button>
          </div>
        </div>

        <div class="flex gap-2 pt-2">
          <button type="submit" id="regSubmitBtn" class="flex-1 bg-blue-600 text-white py-2 rounded font-semibold text-sm hover:bg-blue-700">
            Crear cuenta y asignar enlace
          </button>
          <button type="button" onclick="closeRegisterModal()" class="bg-gray-500 text-white px-4 py-2 rounded font-semibold text-sm hover:bg-gray-600">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- MODAL SOLICITAR RECUPERACIÓN DE CONTRASEÑA -->
  <div id="forgotPwdModal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <div class="bg-white p-6 rounded-lg max-w-sm w-full">
      <h3 class="text-lg font-bold mb-1">Recuperar contraseña</h3>
      <p class="text-sm text-gray-500 mb-4">Ingresa tu usuario o correo registrado y te enviaremos un enlace para restablecerla.</p>
      <form onsubmit="submitForgotPassword(event)" class="space-y-3">
        <input type="text" id="forgotIdentifier" placeholder="Usuario o correo electrónico" required class="w-full p-2 border rounded">
        <p id="forgotStatusMsg" class="text-sm hidden"></p>
        <div class="flex gap-2">
          <button type="submit" id="forgotSubmitBtn" class="flex-1 bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700">Enviar enlace</button>
          <button type="button" onclick="closeForgotModal()" class="flex-1 bg-gray-500 text-white py-2 rounded font-semibold">Cerrar</button>
        </div>
      </form>
    </div>
  </div>

  <!-- MODAL RESTABLECER CONTRASEÑA DESDE ENLACE (?reset=TOKEN) -->
  <div id="resetPwdModal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <div class="bg-white p-6 rounded-lg max-w-sm w-full">
      <h3 class="text-lg font-bold mb-1">Crear nueva contraseña</h3>
      <p class="text-sm text-gray-500 mb-4">Escribe tu nueva contraseña para completar la recuperación.</p>
      <form onsubmit="submitResetPassword(event)" class="space-y-3">
        <input type="password" id="resetNewPass" placeholder="Nueva contraseña (mínimo 8 caracteres)" required minlength="8" maxlength="128" autocomplete="new-password" class="w-full p-2 border rounded">
        <input type="password" id="resetConfirmPass" placeholder="Confirmar nueva contraseña" required minlength="8" maxlength="128" autocomplete="new-password" class="w-full p-2 border rounded">
        <p id="resetPwdError" class="text-red-500 text-sm hidden"></p>
        <div class="flex gap-2">
          <button type="submit" class="flex-1 bg-green-600 text-white py-2 rounded font-semibold hover:bg-green-700">Guardar contraseña</button>
          <button type="button" onclick="closeResetModal()" class="flex-1 bg-gray-500 text-white py-2 rounded font-semibold">Cancelar</button>
        </div>
      </form>
    </div>
  </div>

  <!-- MODAL ACTUALIZAR CORREO (USUARIO) -->
  <div id="userEmailModal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <div class="bg-white p-6 rounded-lg max-w-sm w-full">
      <h3 class="text-lg font-bold mb-1">Actualizar mi correo</h3>
      <p class="text-sm text-gray-500 mb-4">Este correo se usará para recuperar tu contraseña si la olvidas.</p>
      <form onsubmit="submitUserEmailModal(event)" class="space-y-3">
        <input type="email" id="userEmailInput" placeholder="tu@correo.com" required autocomplete="email" class="w-full p-2 border rounded">
        <p id="userEmailError" class="text-red-500 text-sm hidden"></p>
        <div class="flex gap-2">
          <button type="submit" class="flex-1 bg-green-600 text-white py-2 rounded font-semibold hover:bg-green-700">Guardar</button>
          <button type="button" onclick="closeUserEmailModal()" class="flex-1 bg-gray-500 text-white py-2 rounded font-semibold">Cancelar</button>
        </div>
      </form>
    </div>
  </div>

  <!-- MODAL CONTRASEÑA -->
  <div id="pwdModal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <div class="bg-white p-6 rounded-lg max-w-sm w-full">
      <h3 id="pwdModalTitle" class="text-lg font-bold mb-2"></h3>
      <p id="pwdForcedNote" class="hidden text-sm text-gray-600 mb-3">
        Tu contraseña es temporal. Por seguridad, debes elegir una nueva antes de usar el sistema.
      </p>
      <form onsubmit="submitPwdModal(event)" class="space-y-3">
        <input type="password" id="pwdCurrent" placeholder="Contraseña actual" autocomplete="current-password" class="w-full p-2 border rounded">
        <div class="flex gap-2">
          <input type="password" id="pwdNew" placeholder="Nueva contraseña (mínimo 8 caracteres)" required minlength="8" maxlength="128" autocomplete="new-password" class="flex-1 p-2 border rounded">
          <button type="button" id="pwdGenBtn" onclick="generatePassword('pwdNew')" title="Generar contraseña segura" class="hidden bg-gray-200 px-3 rounded hover:bg-gray-300">🎲</button>
        </div>
        <p id="pwdError" class="text-red-500 text-sm hidden"></p>
        <div class="flex gap-2">
          <button type="submit" class="flex-1 bg-green-600 text-white py-2 rounded font-semibold hover:bg-green-700">Guardar</button>
          <button type="button" id="pwdCancelBtn" onclick="closePwdModal()" class="flex-1 bg-gray-500 text-white py-2 rounded font-semibold">Cancelar</button>
        </div>
        <button type="button" id="pwdLogoutBtn" onclick="logout()" class="hidden w-full text-sm text-gray-500 underline">Cerrar sesión</button>
      </form>
    </div>
  </div>

  <!-- MODAL CREDENCIALES (compartir por WhatsApp) -->
  <div id="credModal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <div class="bg-white p-6 rounded-lg max-w-md w-full">
      <h3 class="text-lg font-bold mb-1">Credenciales de acceso</h3>
      <p class="text-sm text-gray-500 mb-2">La contraseña solo se muestra ahora. Después no se puede consultar, únicamente restablecer.</p>
      <p class="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-2 mb-4">🔒 Es una contraseña temporal: el usuario deberá cambiarla en su primer inicio de sesión.</p>
      <div class="bg-gray-50 border rounded p-3 text-sm font-mono space-y-1 mb-4 break-all">
        <div>Usuario: <b id="credUser"></b></div>
        <div>Contraseña: <b id="credPass"></b></div>
        <div>Panel: <span id="credUrl"></span></div>
      </div>
      <label class="block text-sm font-medium text-gray-700 mb-1">Celular del usuario (opcional)</label>
      <input type="tel" id="credPhone" placeholder="Ej. 3001234567 o 573001234567" class="w-full p-2 border rounded mb-1">
      <p class="text-xs text-gray-500 mb-4">Si lo dejas vacío, WhatsApp te deja elegir el contacto. Con 10 dígitos que empiecen en 3 se agrega el indicativo 57 (Colombia).</p>
      <div class="flex flex-col gap-2">
        <button type="button" onclick="shareWhatsApp()" class="bg-green-500 text-white py-2 rounded font-semibold hover:bg-green-600">💬 Compartir por WhatsApp</button>
        <button type="button" onclick="copyCredentials()" class="bg-gray-200 text-gray-800 py-2 rounded font-semibold hover:bg-gray-300">📋 Copiar datos</button>
        <button type="button" onclick="closeCredModal()" class="bg-gray-500 text-white py-2 rounded font-semibold">Cerrar</button>
      </div>
    </div>
  </div>

  <!-- MODAL DESCARGA MASIVA EN ZIP O PDF (COMPOSICIÓN VISUAL DE 4 CUADRANTES) -->
  <div id="batchZipModal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
    <div class="bg-white p-6 rounded-lg max-w-3xl w-full shadow-xl my-auto">
      <div class="flex justify-between items-center mb-3 border-b pb-2">
        <h3 class="text-lg font-bold text-gray-800">Exportar Placas (ZIP o PDF Hoja Carta)</h3>
        <button type="button" onclick="closeBatchZipModal()" class="text-gray-400 hover:text-gray-700 text-2xl leading-none px-1">&times;</button>
      </div>
      <p class="text-xs text-gray-500 mb-4">
        Genera un <b>.zip</b> con PNGs (<span class="font-mono">codigoCorto.png</span>) o un <b>.pdf</b> en hoja Carta configurando visualmente de <b>1 a 4 cuadrantes</b> con sus bocetos y ajustes guardados (margen 5 mm y líneas guía suaves).
      </p>

      <div class="grid grid-cols-1 md:grid-cols-12 gap-5 text-sm">
        <!-- COLUMNA IZQUIERDA: DISEÑO VISUAL DE LA HOJA CARTA (2x2) -->
        <div class="md:col-span-7 bg-gray-50 p-3.5 rounded-lg border space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-semibold text-gray-800">1. Composición de la hoja Carta (1 a 4 espacios)</span>
            <button type="button" onclick="applySlot1SketchToAll()" class="text-xs bg-indigo-100 hover:bg-indigo-200 text-indigo-800 px-2.5 py-1 rounded font-semibold">
              Igualar los 4 al Cuadrante 1
            </button>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <!-- CUADRANTE 1 -->
            <div id="slotCard-0" class="bg-white border-2 border-purple-300 rounded-lg p-2 space-y-1.5 transition">
              <div class="flex items-center justify-between">
                <label class="inline-flex items-center gap-1.5 text-xs font-bold text-gray-800 cursor-pointer">
                  <input type="checkbox" id="slotEnabled-0" checked onchange="togglePdfSlot(0, this.checked)" class="rounded text-purple-600">
                  <span>Cuadrante 1</span>
                </label>
                <span id="slotOrderBadge-0" class="text-[11px] font-mono px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 font-semibold">Enlace #1</span>
              </div>
              <div id="slotThumbWrap-0" class="relative w-full h-28 bg-gray-100 rounded border overflow-hidden flex items-center justify-center">
                <img id="slotThumbImg-0" src="boceto1.jpg" alt="Boceto Cuadrante 1" class="max-h-full max-w-full object-contain">
                <div id="slotThumbQr-0" class="absolute bg-white/95 border border-blue-400 flex items-center justify-center text-[9px] font-mono font-bold text-blue-700" style="transform: translate(-50%, -50%);">QR</div>
                <span id="slotThumbCode-0" class="absolute font-mono font-bold text-[10px] leading-none whitespace-nowrap" style="transform: translate(-50%, -50%);">abc12</span>
              </div>
              <select id="slotSketch-0" onchange="changePdfSlotSketch(0, this.value)" class="w-full p-1.5 border rounded bg-white text-xs font-mono text-gray-800">
                <option value="1">boceto1.jpg</option>
                <option value="2">boceto2.jpg</option>
                <option value="3">boceto3.jpg</option>
                <option value="4">boceto4.jpg</option>
                <option value="5">boceto5.jpg</option>
                <option value="6">boceto6.jpg</option>
                <option value="7">boceto7.jpg</option>
                <option value="8">boceto8.jpg</option>
                <option value="9">boceto9.jpg</option>
                <option value="10">boceto10.jpg</option>
                <option value="11">boceto11.jpg</option>
              </select>
            </div>

            <!-- CUADRANTE 2 -->
            <div id="slotCard-1" class="bg-white border-2 border-purple-300 rounded-lg p-2 space-y-1.5 transition">
              <div class="flex items-center justify-between">
                <label class="inline-flex items-center gap-1.5 text-xs font-bold text-gray-800 cursor-pointer">
                  <input type="checkbox" id="slotEnabled-1" checked onchange="togglePdfSlot(1, this.checked)" class="rounded text-purple-600">
                  <span>Cuadrante 2</span>
                </label>
                <span id="slotOrderBadge-1" class="text-[11px] font-mono px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 font-semibold">Enlace #2</span>
              </div>
              <div id="slotThumbWrap-1" class="relative w-full h-28 bg-gray-100 rounded border overflow-hidden flex items-center justify-center">
                <img id="slotThumbImg-1" src="boceto1.jpg" alt="Boceto Cuadrante 2" class="max-h-full max-w-full object-contain">
                <div id="slotThumbQr-1" class="absolute bg-white/95 border border-blue-400 flex items-center justify-center text-[9px] font-mono font-bold text-blue-700" style="transform: translate(-50%, -50%);">QR</div>
                <span id="slotThumbCode-1" class="absolute font-mono font-bold text-[10px] leading-none whitespace-nowrap" style="transform: translate(-50%, -50%);">abc12</span>
              </div>
              <select id="slotSketch-1" onchange="changePdfSlotSketch(1, this.value)" class="w-full p-1.5 border rounded bg-white text-xs font-mono text-gray-800">
                <option value="1">boceto1.jpg</option>
                <option value="2">boceto2.jpg</option>
                <option value="3">boceto3.jpg</option>
                <option value="4">boceto4.jpg</option>
                <option value="5">boceto5.jpg</option>
                <option value="6">boceto6.jpg</option>
                <option value="7">boceto7.jpg</option>
                <option value="8">boceto8.jpg</option>
                <option value="9">boceto9.jpg</option>
                <option value="10">boceto10.jpg</option>
                <option value="11">boceto11.jpg</option>
              </select>
            </div>

            <!-- CUADRANTE 3 -->
            <div id="slotCard-2" class="bg-white border-2 border-purple-300 rounded-lg p-2 space-y-1.5 transition">
              <div class="flex items-center justify-between">
                <label class="inline-flex items-center gap-1.5 text-xs font-bold text-gray-800 cursor-pointer">
                  <input type="checkbox" id="slotEnabled-2" checked onchange="togglePdfSlot(2, this.checked)" class="rounded text-purple-600">
                  <span>Cuadrante 3</span>
                </label>
                <span id="slotOrderBadge-2" class="text-[11px] font-mono px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 font-semibold">Enlace #3</span>
              </div>
              <div id="slotThumbWrap-2" class="relative w-full h-28 bg-gray-100 rounded border overflow-hidden flex items-center justify-center">
                <img id="slotThumbImg-2" src="boceto1.jpg" alt="Boceto Cuadrante 3" class="max-h-full max-w-full object-contain">
                <div id="slotThumbQr-2" class="absolute bg-white/95 border border-blue-400 flex items-center justify-center text-[9px] font-mono font-bold text-blue-700" style="transform: translate(-50%, -50%);">QR</div>
                <span id="slotThumbCode-2" class="absolute font-mono font-bold text-[10px] leading-none whitespace-nowrap" style="transform: translate(-50%, -50%);">abc12</span>
              </div>
              <select id="slotSketch-2" onchange="changePdfSlotSketch(2, this.value)" class="w-full p-1.5 border rounded bg-white text-xs font-mono text-gray-800">
                <option value="1">boceto1.jpg</option>
                <option value="2">boceto2.jpg</option>
                <option value="3">boceto3.jpg</option>
                <option value="4">boceto4.jpg</option>
                <option value="5">boceto5.jpg</option>
                <option value="6">boceto6.jpg</option>
                <option value="7">boceto7.jpg</option>
                <option value="8">boceto8.jpg</option>
                <option value="9">boceto9.jpg</option>
                <option value="10">boceto10.jpg</option>
                <option value="11">boceto11.jpg</option>
              </select>
            </div>

            <!-- CUADRANTE 4 -->
            <div id="slotCard-3" class="bg-white border-2 border-purple-300 rounded-lg p-2 space-y-1.5 transition">
              <div class="flex items-center justify-between">
                <label class="inline-flex items-center gap-1.5 text-xs font-bold text-gray-800 cursor-pointer">
                  <input type="checkbox" id="slotEnabled-3" checked onchange="togglePdfSlot(3, this.checked)" class="rounded text-purple-600">
                  <span>Cuadrante 4</span>
                </label>
                <span id="slotOrderBadge-3" class="text-[11px] font-mono px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 font-semibold">Enlace #4</span>
              </div>
              <div id="slotThumbWrap-3" class="relative w-full h-28 bg-gray-100 rounded border overflow-hidden flex items-center justify-center">
                <img id="slotThumbImg-3" src="boceto1.jpg" alt="Boceto Cuadrante 4" class="max-h-full max-w-full object-contain">
                <div id="slotThumbQr-3" class="absolute bg-white/95 border border-blue-400 flex items-center justify-center text-[9px] font-mono font-bold text-blue-700" style="transform: translate(-50%, -50%);">QR</div>
                <span id="slotThumbCode-3" class="absolute font-mono font-bold text-[10px] leading-none whitespace-nowrap" style="transform: translate(-50%, -50%);">abc12</span>
              </div>
              <select id="slotSketch-3" onchange="changePdfSlotSketch(3, this.value)" class="w-full p-1.5 border rounded bg-white text-xs font-mono text-gray-800">
                <option value="1">boceto1.jpg</option>
                <option value="2">boceto2.jpg</option>
                <option value="3">boceto3.jpg</option>
                <option value="4">boceto4.jpg</option>
                <option value="5">boceto5.jpg</option>
                <option value="6">boceto6.jpg</option>
                <option value="7">boceto7.jpg</option>
                <option value="8">boceto8.jpg</option>
                <option value="9">boceto9.jpg</option>
                <option value="10">boceto10.jpg</option>
                <option value="11">boceto11.jpg</option>
              </select>
            </div>
          </div>

          <p class="text-[11px] text-gray-500">
            Cada cuadrante usa las coordenadas y ajustes guardados de su boceto. En <b>ZIP</b> se usa el boceto del primer cuadrante activo.
          </p>
        </div>

        <!-- COLUMNA DERECHA: ENLACES, ORIENTACIÓN Y DESCARGA -->
        <div class="md:col-span-5 flex flex-col justify-between space-y-3">
          <div class="space-y-3">
            <div>
              <label for="pdfOrientationSelect" class="block font-semibold text-gray-700 mb-1">2. Orientación Hoja Carta (PDF)</label>
              <select id="pdfOrientationSelect" class="w-full p-2 border rounded bg-white text-gray-800">
                <option value="auto" selected>Automática (según bocetos activos)</option>
                <option value="portrait">Vertical (Carta)</option>
                <option value="landscape">Horizontal (Carta)</option>
              </select>
            </div>

            <div class="space-y-2">
              <span class="block font-semibold text-gray-700">3. ¿Qué enlaces incluir?</span>

              <label class="flex items-start gap-2 p-2.5 border rounded cursor-pointer hover:bg-gray-50">
                <input type="radio" name="zipMode" value="selected" onchange="updateZipModeUI()" class="mt-0.5 text-purple-600">
                <div>
                  <span class="font-semibold text-gray-800">Enlace(s) seleccionado(s)</span>
                  <p id="zipSelectedHint" class="text-xs text-gray-500">0 seleccionado(s)</p>
                </div>
              </label>

              <label class="flex items-start gap-2 p-2.5 border rounded cursor-pointer hover:bg-gray-50">
                <input type="radio" name="zipMode" value="range" checked onchange="updateZipModeUI()" class="mt-0.5 text-purple-600">
                <div class="w-full">
                  <span class="font-semibold text-gray-800">Por cupo de consecutivo</span>
                  <p id="zipTotalRangeHint" class="text-xs text-gray-500 mb-2">Disponibles: #1 al #1</p>
                  <div id="zipRangeInputs" class="grid grid-cols-2 gap-2">
                    <label class="flex flex-col text-xs text-gray-600">
                      <span>Desde (#)</span>
                      <input type="number" id="zipFromSeq" min="1" value="1" oninput="updateZipSummary()" class="mt-1 p-1.5 border rounded font-mono text-gray-800">
                    </label>
                    <label class="flex flex-col text-xs text-gray-600">
                      <span>Hasta (#)</span>
                      <input type="number" id="zipToSeq" min="1" value="100" oninput="updateZipSummary()" class="mt-1 p-1.5 border rounded font-mono text-gray-800">
                    </label>
                  </div>
                </div>
              </label>
            </div>

            <div id="zipSummaryBox" class="p-2.5 rounded bg-purple-50 border border-purple-200 text-xs text-purple-900 font-medium">
              Se incluirán 0 placa(s).
            </div>

            <div id="zipProgressWrap" class="hidden space-y-1.5">
              <div class="flex justify-between text-xs text-gray-600">
                <span id="zipProgressText">Preparando...</span>
                <span id="zipProgressPct" class="font-mono font-semibold">0%</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                <div id="zipProgressBar" class="bg-purple-600 h-2.5 transition-all duration-150" style="width: 0%"></div>
              </div>
            </div>
          </div>

          <div class="space-y-2 pt-1">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button type="button" id="zipStartBtn" onclick="startBatchZipDownload()" class="bg-purple-600 text-white py-2.5 px-2 rounded font-bold text-xs sm:text-sm hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed">
                📦 Descargar ZIP
              </button>
              <button type="button" id="pdfStartBtn" onclick="startBatchPdfDownload()" class="bg-rose-600 text-white py-2.5 px-2 rounded font-bold text-xs sm:text-sm hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed">
                🖨️ Descargar PDF
              </button>
            </div>
            <button type="button" id="zipCancelBtn" onclick="closeBatchZipModal()" class="w-full bg-gray-500 text-white py-2 rounded font-semibold hover:bg-gray-600">
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- MODAL PERSONALIZAR Y EXPORTAR PLANTILLA CON QR (ADMINISTRADOR) -->
  <div id="qrModal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
    <div class="bg-white p-6 rounded-lg max-w-4xl w-full relative my-auto shadow-xl">
      <div class="flex justify-between items-center mb-4 border-b pb-3">
        <div>
          <h3 class="text-lg font-bold text-gray-800">Personalizar y Exportar Plantilla con QR</h3>
          <p class="text-xs text-gray-500">Elige un boceto (boceto1.jpg a boceto11.jpg), ajusta y arrastra el QR o el código corto. Cada placa guarda su configuración.</p>
        </div>
        <button type="button" onclick="closeQrModal()" class="text-gray-400 hover:text-gray-700 text-2xl leading-none px-2">&times;</button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <!-- COLUMNA IZQUIERDA: LIENZO INTERACTIVO -->
        <div class="md:col-span-7 flex flex-col items-center bg-gray-50 p-3 rounded border">
          <div id="templateContainer" class="template-container shadow border rounded bg-white">
            <img id="templatePreviewImg" src="boceto1.jpg" alt="Plantilla Boceto" class="template-img" onload="syncModalOverlay()">
            <div id="modalQrBox" title="Arrastra para mover el QR">
              <div id="qrcode"></div>
            </div>
            <div id="modalShortCodeText" title="Arrastra para mover el código corto"></div>
          </div>
          <p id="templateDimensionsLabel" class="text-xs text-gray-500 mt-2"></p>
        </div>

        <!-- COLUMNA DERECHA: CONTROLES DEL PERSONALIZADOR -->
        <div class="md:col-span-5 space-y-4 text-left">
          <!-- Boceto / Plantilla -->
          <div class="bg-gray-50 p-3 rounded border space-y-2">
            <label for="sketchSelect" class="block text-sm font-semibold text-gray-700">1. Elegir Boceto (boceto1.jpg – boceto11.jpg)</label>
            <select id="sketchSelect" onchange="selectSketch(this.value)" class="w-full p-2 border rounded bg-white text-sm font-mono text-gray-800">
              <option value="1">boceto1.jpg</option>
              <option value="2">boceto2.jpg</option>
              <option value="3">boceto3.jpg</option>
              <option value="4">boceto4.jpg</option>
              <option value="5">boceto5.jpg</option>
              <option value="6">boceto6.jpg</option>
              <option value="7">boceto7.jpg</option>
              <option value="8">boceto8.jpg</option>
              <option value="9">boceto9.jpg</option>
              <option value="10">boceto10.jpg</option>
              <option value="11">boceto11.jpg</option>
            </select>
            <div class="flex flex-wrap gap-2 pt-1">
              <label class="bg-blue-600 text-white px-3 py-1.5 rounded text-xs font-semibold hover:bg-blue-700 cursor-pointer">
                📤 Subir imagen propia
                <input type="file" id="customTemplateInput" accept="image/png,image/jpeg,image/webp" onchange="handleCustomTemplateUpload(this)" class="hidden">
              </label>
            </div>
            <p id="templateSourceStatus" class="text-xs text-gray-500">Placa activa: boceto1.jpg</p>
          </div>

          <!-- Tamaño y posición del QR -->
          <div class="bg-gray-50 p-3 rounded border space-y-2">
            <div class="flex justify-between items-center">
              <label for="qrScaleRange" class="text-sm font-semibold text-gray-700">2. Tamaño del QR</label>
              <span id="qrScaleValue" class="text-xs font-mono text-gray-600">29.0%</span>
            </div>
            <input type="range" id="qrScaleRange" min="10" max="60" step="0.5" value="29" oninput="updateQrScale(this.value)" class="w-full">
            <div class="grid grid-cols-2 gap-2 text-xs text-gray-600 pt-1">
              <label class="flex flex-col gap-1">
                <span>Posición X (%)</span>
                <input type="number" id="qrPosXInput" min="5" max="95" step="0.1" value="50.2" onchange="updateQrPosInput()" class="w-full px-2 py-1 border rounded bg-white font-mono text-gray-800">
              </label>
              <label class="flex flex-col gap-1">
                <span>Posición Y (%)</span>
                <input type="number" id="qrPosYInput" min="5" max="95" step="0.1" value="56.3" onchange="updateQrPosInput()" class="w-full px-2 py-1 border rounded bg-white font-mono text-gray-800">
              </label>
            </div>
          </div>

          <!-- Código corto: visibilidad, tamaño, color y posición -->
          <div class="bg-gray-50 p-3 rounded border space-y-2">
            <div class="flex justify-between items-center">
              <label class="text-sm font-semibold text-gray-700">3. Texto del Código Corto</label>
              <label class="inline-flex items-center gap-1.5 text-xs text-gray-700 cursor-pointer">
                <input type="checkbox" id="showCodeCheckbox" checked onchange="toggleShowCode(this.checked)" class="rounded text-blue-600">
                Mostrar
              </label>
            </div>
            <div class="flex justify-between items-center">
              <label for="codeScaleRange" class="text-xs text-gray-600">Tamaño de letra</label>
              <span id="codeScaleValue" class="text-xs font-mono text-gray-600">3.3%</span>
            </div>
            <input type="range" id="codeScaleRange" min="1.5" max="8" step="0.1" value="3.3" oninput="updateCodeScale(this.value)" class="w-full">
            <div class="flex items-center justify-between pt-1">
              <label for="codeColorInput" class="text-xs text-gray-600">Color del texto</label>
              <div class="flex items-center gap-2">
                <input type="color" id="codeColorInput" value="#999999" oninput="updateCodeColor(this.value)" class="w-8 h-7 border rounded cursor-pointer p-0">
                <span id="codeColorLabel" class="text-xs font-mono text-gray-600">#999999</span>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2 text-xs text-gray-600 pt-1">
              <label class="flex flex-col gap-1">
                <span>Posición X (%)</span>
                <input type="number" id="codePosXInput" min="5" max="95" step="0.1" value="50.0" onchange="updateCodePosInput()" class="w-full px-2 py-1 border rounded bg-white font-mono text-gray-800">
              </label>
              <label class="flex flex-col gap-1">
                <span>Posición Y (%)</span>
                <input type="number" id="codePosYInput" min="3" max="97" step="0.1" value="90.0" onchange="updateCodePosInput()" class="w-full px-2 py-1 border rounded bg-white font-mono text-gray-800">
              </label>
            </div>
          </div>

          <!-- Acciones -->
          <div class="flex flex-col gap-2 pt-1">
            <button id="templateDownloadBtn" type="button" class="bg-emerald-600 text-white px-4 py-2.5 rounded text-sm font-bold shadow hover:bg-emerald-700 transition">
              📥 Descargar Plantilla Completa
            </button>
            <button type="button" onclick="resetTemplateConfig()" class="bg-amber-100 text-amber-800 border border-amber-300 px-4 py-2 rounded text-xs font-semibold hover:bg-amber-200 transition">
              ↺ Restablecer ajustes de esta placa
            </button>
            <button type="button" onclick="closeQrModal()" class="bg-gray-500 text-white px-4 py-2 rounded text-sm font-semibold hover:bg-gray-600">
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- MODAL MOSTRAR SOLO CÓDIGO QR (USUARIO) -->
  <div id="userQrModal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <div class="bg-white p-6 rounded-lg text-center max-w-sm w-full">
      <h3 class="text-lg font-bold mb-1">Código QR</h3>
      <p id="userQrCodeLabel" class="font-mono text-sm text-blue-600 mb-4"></p>
      <div class="flex items-center justify-center p-4 bg-white border rounded mb-4">
        <div id="userQrcodeBox"></div>
      </div>
      <div class="flex flex-col gap-2">
        <button id="userQrDownloadBtn" type="button" class="bg-emerald-600 text-white py-2 rounded font-semibold hover:bg-emerald-700">📥 Descargar QR</button>
        <button type="button" onclick="closeUserQrModal()" class="bg-gray-500 text-white py-2 rounded font-semibold hover:bg-gray-600">Cerrar</button>
      </div>
    </div>
  </div>

  <script>
    // =========================================================================
    // CONFIGURACIÓN DE DOMINIO BASE (PERSONALIZABLE)
    // =========================================================================
    const CUSTOM_BASE_URL = "https://app.opinanfc.com/";
    const ADMIN_CONTACT_EMAIL = "hola@opinanfc.com";

    function resolveBaseUrl() {
      const override = String(CUSTOM_BASE_URL || "").trim();
      if (override) {
        return override.split("?")[0];
      }
      return window.location.href.split("?")[0];
    }

    const baseUrl = resolveBaseUrl();
    const urlParams = new URLSearchParams(window.location.search);
    const redirectCode = urlParams.get('r');
    const resetTokenParam = urlParams.get('reset');

    let allLinksData = [];
    let filteredLinksData = [];
    let currentPage = 1;
    let pageSize = 10; // 10, 50, 100, 200, 300 o "all"
    let sortField = "seq"; // "seq" | "code" | "status"
    let sortDir = "asc";   // "asc" | "desc"
    let allUsersData = [];
    let myLinksData = [];
    let myEmail = "";
    let tempPassword = null;
    let pwdTarget = null;

    function esc(value) {
      return String(value ?? "").replace(/[&<>"']/g, c => (
        { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]
      ));
    }

    const getRole = () => localStorage.getItem("auth_role");

    window.onload = () => {
      document.getElementById("redirectHomeLink").href = baseUrl;
      localStorage.removeItem("admin_token");
      initTemplateEditor();
      if (redirectCode) {
        handleRedirect(redirectCode);
      } else if (resetTokenParam) {
        openResetModal();
      } else if (localStorage.getItem("auth_token")) {
        showPanel();
      }
    };

    function showRedirectNotice(title, message) {
      document.getElementById("redirectLoadingBox").classList.add("hidden");
      document.getElementById("redirectNoticeTitle").textContent = title;
      document.getElementById("redirectNoticeMsg").textContent = message;
      document.getElementById("redirectNoticeBox").classList.remove("hidden");
    }

    async function handleRedirect(code) {
      document.getElementById("loginSection").classList.add("hidden");
      document.getElementById("redirectSection").classList.remove("hidden");
      document.getElementById("redirectLoadingBox").classList.remove("hidden");
      document.getElementById("redirectNoticeBox").classList.add("hidden");

      try {
        const response = await fetch(`${CONFIG.SCRIPT_URL}?r=${encodeURIComponent(code)}`);
        const res = await response.json();

        if (res.success && res.targetUrl) {
          let dest = res.targetUrl.trim();
          if (!dest.startsWith('http://') && !dest.startsWith('https://')) {
            dest = 'https://' + dest;
          }
          document.getElementById("manualLink").href = dest;
          document.getElementById("manualLink").classList.remove("hidden");
          window.location.replace(dest);
        } else if (res.inactiveDevice) {
          showRedirectNotice(
            "Dispositivo Inactivo",
            res.error || `Dispositivo Inactivo. Comuníquese con el administrador del sistema ${ADMIN_CONTACT_EMAIL}.`
          );
        } else {
          showRedirectNotice(
            response.status === 404 ? "Código inexistente" : "Enlace no disponible",
            res.error || "Este enlace no existe."
          );
        }
      } catch (err) {
        console.error(err);
        showRedirectNotice(
          "Sin conexión",
          "No se pudo verificar el estado del enlace en este momento."
        );
      }
    }

    async function apiRequest(payload) {
      try {
        const response = await fetch(CONFIG.SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: localStorage.getItem("auth_token") || "", ...payload })
        });
        const textData = await response.text();
        return JSON.parse(textData);
      } catch (error) {
        console.error("Error de conexión:", error);
        return { success: false, error: "No se pudo comunicar con el servidor." };
      }
    }

    function checkAuth(res) {
      if (res && res.unauthorized) { logout(); return true; }
      if (res && res.mustChange) { forcePasswordChange(); return true; }
      return false;
    }

    async function handleLogin(e) {
      e.preventDefault();
      const user = document.getElementById("userInput").value;
      const pass = document.getElementById("passInput").value;

      const res = await apiRequest({ action: "login", user, pass });

      if (res.success && res.token) {
        localStorage.setItem("auth_token", res.token);
        localStorage.setItem("auth_role", res.role);
        localStorage.setItem("auth_user", res.username);
        if (res.mustChange) {
          localStorage.setItem("auth_must_change", "1");
          tempPassword = pass;
        } else {
          localStorage.removeItem("auth_must_change");
        }
        document.getElementById("passInput").value = "";
        document.getElementById("loginError").classList.add("hidden");
        showPanel();
      } else {
        const err = document.getElementById("loginError");
        err.textContent = res.error || "Usuario o contraseña incorrectos";
        err.classList.remove("hidden");
      }
    }

    function logout() {
      ["auth_token", "auth_role", "auth_user", "auth_must_change"].forEach(k => localStorage.removeItem(k));
      tempPassword = null;
      location.reload();
    }

    function showPanel() {
      document.getElementById("loginSection").classList.add("hidden");
      document.querySelectorAll(".session-name").forEach(el => {
        el.textContent = localStorage.getItem("auth_user") || "";
      });

      if (getRole() === "admin") {
        document.getElementById("adminSection").classList.remove("hidden");
        runMigration().then(ok => { if (ok) loadLinks(); });
      } else if (localStorage.getItem("auth_must_change") === "1") {
        forcePasswordChange();
      } else {
        showUserPanel();
      }
    }

    function showUserPanel() {
      document.getElementById("userSection").classList.remove("hidden");
      loadUserData();
    }

    function forcePasswordChange() {
      document.getElementById("userSection").classList.add("hidden");
      localStorage.setItem("auth_must_change", "1");
      openPwdModal(null, true);
    }

    async function runMigration() {
      for (let i = 0; i < 100; i++) {
        const res = await apiRequest({ action: "migrate" });
        if (checkAuth(res)) return false;
        if (!res.success || res.done) break;
      }
      return true;
    }

    // =========================================================================
    // REGISTRO PÚBLICO CON CÓDIGO CORTO ACTIVO
    // =========================================================================
    function openRegisterModal() {
      document.getElementById("regShortCode").value = "";
      document.getElementById("regFullName").value = "";
      document.getElementById("regUsername").value = "";
      document.getElementById("regPhone").value = "";
      document.getElementById("regEmail").value = "";
      const passInput = document.getElementById("regPassword");
      passInput.value = "";
      passInput.type = "password";
      document.getElementById("regGeneratedHint").classList.add("hidden");
      document.getElementById("regGeneratedHint").textContent = "";
      const alertBox = document.getElementById("registerAlertBox");
      alertBox.classList.add("hidden");
      alertBox.textContent = "";
      document.getElementById("regSubmitBtn").disabled = false;
      document.getElementById("registerCodeModal").classList.remove("hidden");
    }

    function closeRegisterModal() {
      document.getElementById("registerCodeModal").classList.add("hidden");
    }

    function setRegisterAlert(message, type = "error") {
      const box = document.getElementById("registerAlertBox");
      box.classList.remove("hidden", "bg-red-50", "border-red-300", "text-red-800", "bg-amber-50", "border-amber-300", "text-amber-900", "bg-emerald-50", "border-emerald-300", "text-emerald-800");
      if (type === "inactive") {
        box.classList.add("bg-amber-50", "border-amber-300", "text-amber-900");
      } else if (type === "success") {
        box.classList.add("bg-emerald-50", "border-emerald-300", "text-emerald-800");
      } else {
        box.classList.add("bg-red-50", "border-red-300", "text-red-800");
      }
      box.textContent = message;
    }

    function generateAndShowRegisterPassword() {
      const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
      let out = "";
      while (out.length < 12) {
        const b = crypto.getRandomValues(new Uint8Array(1))[0];
        if (b < 224) out += alphabet[b % 56];
      }
      const input = document.getElementById("regPassword");
      input.value = out;
      input.type = "text";
      const hint = document.getElementById("regGeneratedHint");
      hint.textContent = `Generada: ${out}`;
      hint.classList.remove("hidden");
    }

    function toggleRegisterPasswordVisibility() {
      const input = document.getElementById("regPassword");
      input.type = input.type === "password" ? "text" : "password";
    }

    async function submitRegisterWithCode(e) {
      e.preventDefault();
      const shortCode = document.getElementById("regShortCode").value.trim();
      const name = document.getElementById("regFullName").value.trim();
      const username = document.getElementById("regUsername").value.trim().toLowerCase();
      const phone = document.getElementById("regPhone").value.trim();
      const email = document.getElementById("regEmail").value.trim();
      const password = document.getElementById("regPassword").value;

      const btn = document.getElementById("regSubmitBtn");
      btn.disabled = true;
      document.getElementById("registerAlertBox").classList.add("hidden");

      const res = await apiRequest({
        action: "register_with_code",
        shortCode,
        name,
        username,
        phone,
        email,
        password
      });

      btn.disabled = false;

      if (res.success) {
        alert(`Cuenta "${res.username}" creada y enlace "${res.shortCode}" asignado a "Mis enlaces". Ya puedes iniciar sesión.`);
        closeRegisterModal();
        document.getElementById("userInput").value = res.username;
        document.getElementById("passInput").value = "";
      } else if (res.inactiveDevice) {
        setRegisterAlert(
          res.error || `Dispositivo Inactivo. Comuníquese con el administrador del sistema ${ADMIN_CONTACT_EMAIL}.`,
          "inactive"
        );
      } else {
        setRegisterAlert(res.error || "No se pudo completar el registro.", "error");
      }
    }

    // =========================================================================
    // RECUPERACIÓN DE CONTRASEÑA (RESEND)
    // =========================================================================
    function openForgotModal() {
      document.getElementById("forgotIdentifier").value = "";
      const msg = document.getElementById("forgotStatusMsg");
      msg.classList.add("hidden");
      msg.textContent = "";
      document.getElementById("forgotSubmitBtn").disabled = false;
      document.getElementById("forgotPwdModal").classList.remove("hidden");
    }

    function closeForgotModal() {
      document.getElementById("forgotPwdModal").classList.add("hidden");
    }

    async function submitForgotPassword(e) {
      e.preventDefault();
      const identifier = document.getElementById("forgotIdentifier").value.trim();
      const btn = document.getElementById("forgotSubmitBtn");
      const msg = document.getElementById("forgotStatusMsg");
      if (!identifier) return;

      btn.disabled = true;
      msg.classList.remove("hidden", "text-red-600", "text-green-700");
      msg.classList.add("text-gray-600");
      msg.textContent = "Enviando solicitud...";

      const res = await apiRequest({
        action: "request_password_reset",
        identifier,
        resetBaseUrl: baseUrl
      });

      btn.disabled = false;
      msg.classList.remove("text-gray-600");
      if (res.success) {
        msg.classList.add("text-green-700");
        msg.textContent = res.message || "Si el usuario o correo existe y tiene correo configurado, recibirás un enlace de recuperación.";
      } else {
        msg.classList.add("text-red-600");
        msg.textContent = res.error || "No se pudo procesar la solicitud.";
      }
    }

    function openResetModal() {
      document.getElementById("resetNewPass").value = "";
      document.getElementById("resetConfirmPass").value = "";
      document.getElementById("resetPwdError").classList.add("hidden");
      document.getElementById("resetPwdModal").classList.remove("hidden");
    }

    function closeResetModal() {
      document.getElementById("resetPwdModal").classList.add("hidden");
      window.history.replaceState({}, document.title, baseUrl);
    }

    async function submitResetPassword(e) {
      e.preventDefault();
      const p1 = document.getElementById("resetNewPass").value;
      const p2 = document.getElementById("resetConfirmPass").value;
      const err = document.getElementById("resetPwdError");

      if (p1 !== p2) {
        err.textContent = "Las contraseñas no coinciden.";
        err.classList.remove("hidden");
        return;
      }

      const res = await apiRequest({
        action: "reset_password",
        token: resetTokenParam,
        password: p1
      });

      if (res.success) {
        closeResetModal();
        alert("Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión.");
      } else {
        err.textContent = res.error || "El enlace no es válido o ha expirado.";
        err.classList.remove("hidden");
      }
    }

    // =========================================================================
    // ADMINISTRADOR: ENLACES, CONSECUTIVO POR CREACIÓN Y ORDENAMIENTO
    // =========================================================================
    function switchTab(name) {
      const isLinks = name === "links";
      document.getElementById("tabLinks").classList.toggle("hidden", !isLinks);
      document.getElementById("tabUsers").classList.toggle("hidden", isLinks);

      const on = ["border-blue-600", "text-blue-600"];
      const off = ["border-transparent", "text-gray-500", "hover:text-gray-700"];
      const btnLinks = document.getElementById("tabBtnLinks");
      const btnUsers = document.getElementById("tabBtnUsers");
      btnLinks.classList.remove(...(isLinks ? off : on)); btnLinks.classList.add(...(isLinks ? on : off));
      btnUsers.classList.remove(...(isLinks ? on : off)); btnUsers.classList.add(...(isLinks ? off : on));

      if (isLinks) loadLinks(); else loadUsers();
    }

    function assignCreationConsecutives(links) {
      const byCreation = [...links].sort((a, b) => {
        const ca = Number(a.createdAt) || 0;
        const cb = Number(b.createdAt) || 0;
        if (ca !== cb) return ca - cb;
        return String(a.shortCode || "").localeCompare(String(b.shortCode || ""), undefined, { numeric: true });
      });
      const seqMap = new Map();
      byCreation.forEach((item, idx) => {
        seqMap.set(item.id, idx + 1);
      });
      return links.map(item => ({
        ...item,
        consecutive: seqMap.get(item.id) || 0
      }));
    }

    function updateSortIcons() {
      ["seq", "code", "status"].forEach(field => {
        const el = document.getElementById(`sortIcon-${field}`);
        if (!el) return;
        if (sortField === field) {
          el.textContent = sortDir === "asc" ? "↑" : "↓";
          el.className = "text-xs text-blue-600 font-bold";
        } else {
          el.textContent = "↕";
          el.className = "text-xs text-gray-400";
        }
      });
    }

    function toggleSort(field) {
      if (sortField === field) {
        sortDir = sortDir === "asc" ? "desc" : "asc";
      } else {
        sortField = field;
        sortDir = "asc";
      }
      updateSortIcons();
      applySortAndRender();
    }

    function getSortedLinks(list) {
      const mult = sortDir === "asc" ? 1 : -1;
      return [...list].sort((a, b) => {
        let cmp = 0;
        if (sortField === "seq") {
          cmp = (a.consecutive || 0) - (b.consecutive || 0);
        } else if (sortField === "code") {
          cmp = String(a.shortCode || "").localeCompare(String(b.shortCode || ""), undefined, { sensitivity: "base", numeric: true });
        } else if (sortField === "status") {
          const labelA = a.active ? "Activo" : "Inactivo";
          const labelB = b.active ? "Activo" : "Inactivo";
          cmp = labelA.localeCompare(labelB, "es", { sensitivity: "base" });
        }
        if (cmp !== 0) return cmp * mult;
        return (a.consecutive || 0) - (b.consecutive || 0);
      });
    }

    function applySortAndRender() {
      const sorted = getSortedLinks(filteredLinksData);
      renderTable(sorted);
    }

    async function loadLinks() {
      const res = await apiRequest({ action: "list" });
      if (checkAuth(res)) return;
      if (res.success) {
        allLinksData = assignCreationConsecutives(res.data || []);
        document.getElementById("searchInput").value = "";
        document.getElementById("statusFilter").value = "all";
        document.getElementById("viewFromSeq").value = "";
        document.getElementById("viewToSeq").value = "";
        currentPage = 1;
        updateSortIcons();
        filterLinks();
      } else {
        alert("Error: " + res.error);
      }
    }

    function clearConsecutiveViewRange() {
      document.getElementById("viewFromSeq").value = "";
      document.getElementById("viewToSeq").value = "";
      filterLinks();
    }

    function statusBadge(active) {
      return active
        ? '<span class="px-2 py-1 rounded text-xs font-semibold bg-green-100 text-green-700">Activo</span>'
        : '<span class="px-2 py-1 rounded text-xs font-semibold bg-red-100 text-red-700">Inactivo</span>';
    }

    function qrButtons(shortUrl, code) {
      return `
        <button data-url="${esc(shortUrl)}" data-code="${esc(code)}" onclick="showQR(this.dataset.url, this.dataset.code)" class="bg-indigo-500 text-white px-3 py-1 rounded text-sm mb-1">Ver Plantilla QR</button>
        <button data-url="${esc(shortUrl)}" data-code="${esc(code)}" onclick="downloadIntegratedTemplate(this.dataset.url, this.dataset.code)" class="bg-emerald-600 text-white px-3 py-1 rounded text-sm">Descargar Plantilla</button>`;
    }

    function userQrButtons(shortUrl, code) {
      return `
        <button data-url="${esc(shortUrl)}" data-code="${esc(code)}" onclick="showUserQR(this.dataset.url, this.dataset.code)" class="bg-indigo-500 text-white px-3 py-1 rounded text-sm">Ver QR</button>
        <button data-url="${esc(shortUrl)}" data-code="${esc(code)}" onclick="downloadPlainQR(this.dataset.url, this.dataset.code)" class="bg-emerald-600 text-white px-3 py-1 rounded text-sm">Descargar QR</button>`;
    }

    function changePageSize(val) {
      pageSize = val === "all" ? "all" : Number(val);
      currentPage = 1;
      applySortAndRender();
    }

    function goToPage(page) {
      const total = filteredLinksData.length;
      const perPage = pageSize === "all" ? Math.max(1, total) : pageSize;
      const totalPages = Math.max(1, Math.ceil(total / perPage));
      currentPage = Math.min(Math.max(1, page), totalPages);
      applySortAndRender();
    }

    function updatePaginationControls(total) {
      const summary = document.getElementById("paginationSummary");
      const indicator = document.getElementById("pageIndicator");
      const prevBtn = document.getElementById("prevPageBtn");
      const nextBtn = document.getElementById("nextPageBtn");

      if (total === 0) {
        summary.textContent = "0 resultados";
        indicator.textContent = "Página 1 de 1";
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        return;
      }

      const perPage = pageSize === "all" ? total : pageSize;
      const totalPages = Math.max(1, Math.ceil(total / perPage));
      if (currentPage > totalPages) currentPage = totalPages;

      const startIdx = (currentPage - 1) * perPage;
      const endIdx = Math.min(total, startIdx + perPage);

      summary.textContent = `Mostrando ${startIdx + 1}–${endIdx} de ${total}`;
      indicator.textContent = `Página ${currentPage} de ${totalPages}`;
      prevBtn.disabled = currentPage <= 1;
      nextBtn.disabled = currentPage >= totalPages;
    }

    function renderTable(links) {
      const tbody = document.getElementById("linksTableBody");
      document.getElementById("selectAll").checked = false;

      if (links.length === 0) {
        tbody.innerHTML = `<tr><td colspan="10" class="p-6 text-center text-gray-500">No se encontraron enlaces.</td></tr>`;
        updatePaginationControls(0);
        updateSelectedCount();
        return;
      }

      const perPage = pageSize === "all" ? links.length : pageSize;
      const totalPages = Math.max(1, Math.ceil(links.length / perPage));
      if (currentPage > totalPages) currentPage = totalPages;
      const startIdx = (currentPage - 1) * perPage;
      const pageItems = links.slice(startIdx, startIdx + perPage);

      tbody.innerHTML = pageItems.map(link => {
        const shortUrl = `${baseUrl}?r=${encodeURIComponent(link.shortCode)}`;
        const owner = link.owner
          ? `<span class="font-semibold">${esc(link.owner)}</span>`
          : '<span class="text-gray-400">Sin asignar</span>';
        return `
          <tr class="border-b hover:bg-gray-50">
            <td class="p-4 text-center">
              <input type="checkbox" value="${esc(link.id)}" onclick="updateSelectedCount()" class="link-checkbox w-4 h-4 text-blue-600 rounded">
            </td>
            <td class="p-4 font-mono font-semibold text-gray-700">#${esc(link.consecutive)}</td>
            <td class="p-4 font-mono text-blue-600"><a href="${esc(shortUrl)}" target="_blank" rel="noopener">${esc(link.shortCode)}</a></td>
            <td class="p-4 truncate max-w-xs" title="${esc(link.targetUrl)}">${esc(link.targetUrl)}</td>
            <td class="p-4">${statusBadge(link.active)}</td>
            <td class="p-4">${owner}</td>
            <td class="p-4 font-semibold">${esc(link.clicks)}</td>
            <td class="p-4">${esc(link.notes)}</td>
            <td class="p-4 space-x-2">${qrButtons(shortUrl, link.shortCode)}</td>
            <td class="p-4 space-x-1 whitespace-nowrap">
              <button data-id="${esc(link.id)}" onclick="editLink(this.dataset.id)" class="bg-yellow-500 text-white px-2 py-1 rounded text-sm">Editar</button>
              <button data-id="${esc(link.id)}" onclick="toggleActive(this.dataset.id)" class="${link.active ? "bg-gray-600" : "bg-green-600"} text-white px-2 py-1 rounded text-sm">${link.active ? "Desactivar" : "Activar"}</button>
              <button data-id="${esc(link.id)}" onclick="assignOwner(this.dataset.id)" class="bg-blue-500 text-white px-2 py-1 rounded text-sm">Propietario</button>
              <button data-id="${esc(link.id)}" onclick="deleteLink(this.dataset.id)" class="bg-red-500 text-white px-2 py-1 rounded text-sm">Eliminar</button>
            </td>
          </tr>
        `;
      }).join("");
      updatePaginationControls(links.length);
      updateSelectedCount();
    }

    function filterLinks() {
      const query = document.getElementById("searchInput").value.trim().toLowerCase();
      const status = document.getElementById("statusFilter").value;
      const fromRaw = document.getElementById("viewFromSeq").value.trim();
      const toRaw = document.getElementById("viewToSeq").value.trim();
      const fromSeq = fromRaw !== "" ? Math.max(1, parseInt(fromRaw, 10) || 1) : null;
      const toSeq = toRaw !== "" ? Math.max(1, parseInt(toRaw, 10) || 1) : null;

      filteredLinksData = allLinksData.filter(link => {
        const seq = link.consecutive || 0;
        if (fromSeq !== null && seq < fromSeq) return false;
        if (toSeq !== null && seq > toSeq) return false;
        if (status === "active" && !link.active) return false;
        if (status === "inactive" && link.active) return false;
        if (!query) return true;
        return (
          String(seq).includes(query) ||
          link.shortCode.toLowerCase().includes(query) ||
          link.targetUrl.toLowerCase().includes(query) ||
          (link.notes && link.notes.toLowerCase().includes(query)) ||
          (link.owner && link.owner.toLowerCase().includes(query))
        );
      });
      currentPage = 1;
      applySortAndRender();
    }

    function exportLinksCsv() {
      const items = getSortedLinks(filteredLinksData);
      if (!items.length) {
        return alert("No hay enlaces para exportar con el filtro actual.");
      }
      const header = ["consecutivo", "codigo_corto", "url_destino", "estado", "propietario", "clics", "notas"].map(csvCell).join(";");
      const rows = items.map(link => [
        link.consecutive,
        link.shortCode,
        link.targetUrl,
        link.active ? "Activo" : "Inactivo",
        link.owner || "Sin asignar",
        link.clicks ?? 0,
        link.notes || ""
      ].map(csvCell).join(";"));
      downloadTextFile("enlaces-qr.csv", [header, ...rows].join("\r\n") + "\r\n");
    }

    function toggleSelectAll(masterCheckbox) {
      const checkboxes = document.querySelectorAll('.link-checkbox');
      checkboxes.forEach(cb => cb.checked = masterCheckbox.checked);
      updateSelectedCount();
    }

    function updateSelectedCount() {
      const selected = document.querySelectorAll('.link-checkbox:checked').length;
      document.getElementById('selectedCount').innerText = `${selected} elemento(s) seleccionado(s)`;
    }

    async function deleteSelectedLinks() {
      const checkboxes = document.querySelectorAll('.link-checkbox:checked');
      if (checkboxes.length === 0) return alert("Selecciona al menos un enlace.");

      if (!confirm(`¿Estás seguro de eliminar los ${checkboxes.length} enlace(s) seleccionado(s)?`)) return;
      for (const cb of checkboxes) {
        await apiRequest({ action: "delete", id: cb.value });
      }
      loadLinks();
    }

    async function setActiveSelected(active) {
      const checkboxes = document.querySelectorAll('.link-checkbox:checked');
      if (checkboxes.length === 0) return alert("Selecciona al menos un enlace.");

      const verbo = active ? "activar" : "desactivar";
      if (!confirm(`¿Estás seguro de ${verbo} los ${checkboxes.length} enlace(s) seleccionado(s)?`)) return;

      for (const cb of checkboxes) {
        await apiRequest({ action: "set_active", id: cb.value, active });
      }
      loadLinks();
    }

    async function createLink(e) {
      e.preventDefault();
      const targetUrl = document.getElementById("targetUrl").value;
      const shortCode = document.getElementById("shortCode").value;
      const notes = document.getElementById("notes").value;

      const res = await apiRequest({ action: "create", targetUrl, shortCode, notes, active: false });
      if (checkAuth(res)) return;
      if (res.success) {
        document.getElementById("targetUrl").value = "";
        document.getElementById("shortCode").value = "";
        document.getElementById("notes").value = "";
        loadLinks();
      } else {
        alert("Error: " + res.error);
      }
    }

    async function editLink(id) {
      const link = allLinksData.find(l => l.id === id);
      if (!link) return;
      const newUrl = prompt("Nueva URL Destino:", link.targetUrl);
      if (newUrl === null) return;
      let newNotes = prompt("Nuevas Notas:", link.notes);
      if (newNotes === null) newNotes = link.notes;
      if (newUrl) {
        const res = await apiRequest({ action: "update", id, targetUrl: newUrl, notes: newNotes });
        if (checkAuth(res)) return;
        if (!res.success) alert("Error: " + res.error);
        loadLinks();
      }
    }

    async function toggleActive(id) {
      const link = allLinksData.find(l => l.id === id);
      if (!link) return;
      const res = await apiRequest({ action: "set_active", id, active: !link.active });
      if (checkAuth(res)) return;
      if (!res.success) alert("Error: " + res.error);
      loadLinks();
    }

    async function assignOwner(id) {
      const link = allLinksData.find(l => l.id === id);
      if (!link) return;
      const owner = prompt(
        `Propietario del enlace "${link.shortCode}".\nEscribe el nombre de usuario, o déjalo vacío para liberarlo:`,
        link.owner || ""
      );
      if (owner === null) return;
      const res = await apiRequest({ action: "set_owner", id, owner });
      if (checkAuth(res)) return;
      if (!res.success) alert("Error: " + res.error);
      loadLinks();
    }

    async function deleteLink(id) {
      if (confirm("¿Eliminar este enlace?")) {
        const res = await apiRequest({ action: "delete", id });
        if (checkAuth(res)) return;
        loadLinks();
      }
    }

    // =========================================================================
    // ADMINISTRADOR: USUARIOS, CSV Y BUSCADOR
    // =========================================================================
    async function loadUsers() {
      const res = await apiRequest({ action: "users_list" });
      if (checkAuth(res)) return;
      if (!res.success) return alert("Error: " + res.error);

      allUsersData = res.data || [];
      document.getElementById("userSearchInput").value = "";
      renderUsersTable(allUsersData);
    }

    function filterUsers() {
      const query = document.getElementById("userSearchInput").value.trim().toLowerCase();
      if (!query) {
        renderUsersTable(allUsersData);
        return;
      }
      const filtered = allUsersData.filter(u =>
        String(u.fullName || "").toLowerCase().includes(query) ||
        String(u.username || "").toLowerCase().includes(query) ||
        String(u.phone || "").toLowerCase().includes(query) ||
        String(u.email || "").toLowerCase().includes(query)
      );
      renderUsersTable(filtered);
    }

    function renderUsersTable(users) {
      const tbody = document.getElementById("usersTableBody");
      const countLabel = document.getElementById("usersCountLabel");
      countLabel.textContent = `${users.length} usuario(s)`;

      if (users.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="p-6 text-center text-gray-500">${allUsersData.length === 0 ? "Aún no hay usuarios. Crea el primero arriba." : "No se encontraron usuarios con ese criterio."}</td></tr>`;
        return;
      }
      tbody.innerHTML = users.map(u => `
        <tr class="border-b hover:bg-gray-50">
          <td class="p-4 text-sm text-gray-800">${u.fullName ? esc(u.fullName) : '<span class="text-gray-400">—</span>'}</td>
          <td class="p-4 font-semibold">${esc(u.username)}${u.mustChange ? ' <span class="ml-2 px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-700" title="Aún no ha cambiado su contraseña temporal">Contraseña temporal</span>' : ""}</td>
          <td class="p-4 text-sm font-mono text-gray-700">${u.phone ? esc(u.phone) : '<span class="text-gray-400 font-sans">—</span>'}</td>
          <td class="p-4 text-sm font-mono text-gray-700">${u.email ? esc(u.email) : '<span class="text-gray-400 font-sans">Sin correo</span>'}</td>
          <td class="p-4">${esc(u.links)}</td>
          <td class="p-4 text-sm text-gray-600">${u.createdAt ? esc(new Date(u.createdAt).toLocaleString()) : "—"}</td>
          <td class="p-4 space-x-2 whitespace-nowrap">
            <button data-user="${esc(u.username)}" onclick="editUserEmail(this.dataset.user)" class="bg-indigo-500 text-white px-2 py-1 rounded text-sm">Editar correo</button>
            <button data-user="${esc(u.username)}" onclick="openPwdModal(this.dataset.user)" class="bg-yellow-500 text-white px-2 py-1 rounded text-sm">Cambiar contraseña</button>
            <button data-user="${esc(u.username)}" onclick="deleteUser(this.dataset.user)" class="bg-red-500 text-white px-2 py-1 rounded text-sm">Eliminar</button>
          </td>
        </tr>
      `).join("");
    }

    async function createUser(e) {
      e.preventDefault();
      const name = document.getElementById("newUserFullName").value.trim();
      const username = document.getElementById("newUsername").value;
      const phone = document.getElementById("newUserPhone").value.trim();
      const email = document.getElementById("newUserEmail").value.trim();
      const password = document.getElementById("newUserPass").value;

      const res = await apiRequest({ action: "user_create", name, username, phone, email, password });
      if (checkAuth(res)) return;
      if (res.success) {
        document.getElementById("newUserFullName").value = "";
        document.getElementById("newUsername").value = "";
        document.getElementById("newUserPhone").value = "";
        document.getElementById("newUserEmail").value = "";
        const passInput = document.getElementById("newUserPass");
        passInput.value = "";
        passInput.type = "password";
        loadUsers();
        openCredModal(res.username || username.trim().toLowerCase(), password);
      } else {
        alert("Error: " + res.error);
      }
    }

    // ---------- Importar usuarios desde CSV ----------
    let userCsvRows = [];

    const USER_CSV_HEADERS = {
      nombre: "name", nombrecompleto: "name", name: "name", fullname: "name",
      usuario: "username", user: "username", username: "username",
      correo: "email", email: "email", correoelectronico: "email", mail: "email",
      celular: "phone", telefono: "phone", tel: "phone", phone: "phone", movil: "phone",
      contrasena: "password", password: "password", clave: "password", pass: "password"
    };

    function userCsvToRows(parsed) {
      if (parsed.length === 0) return [];
      const map = {};
      parsed[0].cells.forEach((h, i) => {
        const field = USER_CSV_HEADERS[normHeader(h)];
        if (field && map[field] === undefined) map[field] = i;
      });
      const hasHeader = map.username !== undefined || map.email !== undefined || map.name !== undefined;
      const cols = hasHeader
        ? map
        : { name: 0, username: 1, email: 2, phone: 3, password: 4 };
      const data = hasHeader ? parsed.slice(1) : parsed;
      const get = (cells, idx) => (idx === undefined ? "" : (cells[idx] || ""));
      return data.map(r => ({
        line: r.line,
        name: get(r.cells, cols.name),
        username: get(r.cells, cols.username),
        email: get(r.cells, cols.email),
        phone: get(r.cells, cols.phone),
        password: get(r.cells, cols.password)
      }));
    }

    function handleUserCsvFile(input) {
      const file = input.files[0];
      userCsvRows = [];
      document.getElementById("userCsvPreview").classList.add("hidden");
      document.getElementById("userCsvPreview").innerHTML = "";
      document.getElementById("userCsvResult").classList.add("hidden");
      document.getElementById("userCsvImportBtn").disabled = true;
      if (!file) return;
      if (file.size > 1024 * 1024) {
        alert("El archivo es demasiado grande (máximo 1 MB).");
        input.value = "";
        return;
      }
      const read = encoding => new Promise((resolve, reject) => {
        const fr = new FileReader();
        fr.onload = () => resolve(fr.result);
        fr.onerror = reject;
        fr.readAsText(file, encoding);
      });
      read("utf-8").then(text => (text.includes("\uFFFD") ? read("windows-1252") : text)).then(showUserCsvPreview);
    }

    function showUserCsvPreview(text) {
      userCsvRows = userCsvToRows(parseCSV(text));
      const box = document.getElementById("userCsvPreview");
      const btn = document.getElementById("userCsvImportBtn");
      box.classList.remove("hidden");

      if (userCsvRows.length === 0) {
        box.innerHTML = '<p class="text-sm text-red-600">No se encontraron filas con datos en el archivo.</p>';
        btn.disabled = true;
        return;
      }
      if (userCsvRows.length > MAX_CSV_ROWS) {
        box.innerHTML = `<p class="text-sm text-red-600">El archivo tiene ${userCsvRows.length} filas; el máximo es ${MAX_CSV_ROWS}.</p>`;
        userCsvRows = [];
        btn.disabled = true;
        return;
      }

      const sample = userCsvRows.slice(0, 5).map(r => `
        <tr class="border-b">
          <td class="p-2 text-gray-500">${esc(r.line)}</td>
          <td class="p-2">${esc(r.name)}</td>
          <td class="p-2 font-mono">${esc(r.username)}</td>
          <td class="p-2 font-mono">${esc(r.email)}</td>
          <td class="p-2 font-mono">${esc(r.phone)}</td>
          <td class="p-2 text-gray-400">${r.password ? "Definida" : "(automática)"}</td>
        </tr>`).join("");

      box.innerHTML = `
        <p class="text-sm mb-2"><b>${userCsvRows.length}</b> usuario(s) listos para importar. Vista previa de las primeras ${Math.min(5, userCsvRows.length)}:</p>
        <div class="overflow-x-auto border rounded">
          <table class="w-full text-left text-sm">
            <thead><tr class="bg-gray-50 border-b"><th class="p-2">Fila</th><th class="p-2">Nombre</th><th class="p-2">Usuario</th><th class="p-2">Correo</th><th class="p-2">Celular</th><th class="p-2">Contraseña</th></tr></thead>
            <tbody>${sample}</tbody>
          </table>
        </div>`;
      btn.disabled = false;
    }

    async function importUsersCsv() {
      if (userCsvRows.length === 0) return;
      const btn = document.getElementById("userCsvImportBtn");
      const result = document.getElementById("userCsvResult");
      btn.disabled = true;
      result.classList.remove("hidden");

      const rows = userCsvRows;
      let created = 0;
      const failed = [];

      for (let i = 0; i < rows.length; i += CSV_CHUNK) {
        const chunk = rows.slice(i, i + CSV_CHUNK);
        result.innerHTML = `<p class="text-sm text-gray-600">Importando usuarios… ${Math.min(i + CSV_CHUNK, rows.length)} de ${rows.length}</p>`;
        const res = await apiRequest({ action: "user_create_bulk", rows: chunk });
        if (checkAuth(res)) return;
        if (res.success) {
          created += res.created;
          failed.push(...res.failed);
        } else {
          chunk.forEach(r => failed.push({ line: r.line, error: res.error || "Error desconocido" }));
        }
      }

      const list = failed.slice(0, 100).map(f =>
        `<div class="px-3 py-1 border-b text-sm"><span class="font-semibold">Fila ${esc(f.line)}:</span> ${esc(f.error)}</div>`
      ).join("");

      result.innerHTML = `
        <div class="p-3 rounded bg-green-50 text-green-800 text-sm mb-2">✅ ${created} usuario(s) creado(s) con cambio obligatorio en el primer inicio de sesión.${failed.length ? ` ⚠️ ${failed.length} fila(s) con error.` : ""}</div>
        ${failed.length ? `<div class="max-h-48 overflow-y-auto border rounded">${list}</div>` : ""}`;

      userCsvRows = [];
      document.getElementById("userCsvFile").value = "";
      document.getElementById("userCsvPreview").classList.add("hidden");
      loadUsers();
    }

    function downloadUsersCsvTemplate() {
      downloadTextFile(
        "plantilla-usuarios.csv",
        "nombre;usuario;correo;celular;contrasena\r\n" +
        "Ana Gómez;ana_gomez;ana@ejemplo.com;3001234567;\r\n" +
        "Carlos Ruiz;carlos_ruiz;carlos@ejemplo.com;3109876543;ClaveSegura123\r\n"
      );
    }

    async function editUserEmail(username) {
      const u = allUsersData.find(x => x.username === username);
      const currentEmail = (u && u.email) ? u.email : "";
      const nextEmail = prompt(`Correo electrónico para "${username}" (déjalo vacío para quitarlo):`, currentEmail);
      if (nextEmail === null) return;

      const res = await apiRequest({ action: "user_update_email", username, email: nextEmail.trim() });
      if (checkAuth(res)) return;
      if (!res.success) return alert("Error: " + res.error);
      loadUsers();
    }

    async function deleteUser(username) {
      const u = allUsersData.find(x => x.username === username);
      const extra = u && u.links > 0 ? `\nSus ${u.links} enlace(s) quedarán sin propietario.` : "";
      if (!confirm(`¿Estás seguro de eliminar al usuario "${username}"?${extra}`)) return;

      const res = await apiRequest({ action: "user_delete", username });
      if (checkAuth(res)) return;
      if (!res.success) alert("Error: " + res.error);
      loadUsers();
    }

    // =========================================================================
    // CONTRASEÑAS (modal compartido: usuario cambia la suya / admin cambia otra)
    // =========================================================================
    function openPwdModal(target, forced = false) {
      pwdTarget = target;
      document.getElementById("pwdModalTitle").textContent = forced
        ? "Crea tu nueva contraseña"
        : (target ? `Nueva contraseña para "${target}"` : "Cambiar mi contraseña");
      document.getElementById("pwdForcedNote").classList.toggle("hidden", !forced);
      document.getElementById("pwdCancelBtn").classList.toggle("hidden", forced);
      document.getElementById("pwdLogoutBtn").classList.toggle("hidden", !forced);
      const current = document.getElementById("pwdCurrent");
      current.classList.toggle("hidden", !!target);
      current.required = !target;
      current.value = forced && tempPassword ? tempPassword : "";
      const pwdNew = document.getElementById("pwdNew");
      pwdNew.value = "";
      pwdNew.type = "password";
      document.getElementById("pwdGenBtn").classList.toggle("hidden", !target);
      document.getElementById("pwdError").classList.add("hidden");
      document.getElementById("pwdModal").classList.remove("hidden");
    }

    function closePwdModal() {
      document.getElementById("pwdModal").classList.add("hidden");
    }

    async function submitPwdModal(e) {
      e.preventDefault();
      const password = document.getElementById("pwdNew").value;
      if (!pwdTarget && password === document.getElementById("pwdCurrent").value) {
        const err = document.getElementById("pwdError");
        err.textContent = "La nueva contraseña debe ser diferente a la actual.";
        err.classList.remove("hidden");
        return;
      }

      if (pwdTarget) {
        if (!confirm(`¿Estás seguro de cambiar la contraseña del usuario "${pwdTarget}"?`)) return;
      }

      const res = pwdTarget
        ? await apiRequest({ action: "user_password", username: pwdTarget, password })
        : await apiRequest({ action: "change_password", current: document.getElementById("pwdCurrent").value, password });

      if (checkAuth(res)) return;
      if (res.success) {
        if (res.token) localStorage.setItem("auth_token", res.token);
        const wasForced = localStorage.getItem("auth_must_change") === "1";
        closePwdModal();
        if (pwdTarget) {
          openCredModal(pwdTarget, password);
        } else {
          localStorage.removeItem("auth_must_change");
          tempPassword = null;
          alert("Contraseña actualizada.");
          if (wasForced) showUserPanel();
        }
      } else {
        const err = document.getElementById("pwdError");
        err.textContent = res.error || "No se pudo actualizar la contraseña.";
        err.classList.remove("hidden");
      }
    }

    // =========================================================================
    // USUARIO: CORREO Y GESTIÓN DE SUS ENLACES
    // =========================================================================
    function openUserEmailModal() {
