// UI elements
const sectionsContainer = document.getElementById('sections-container');
const sidebar = document.getElementById('sidebar');
const cancelBtn = document.getElementById('cancelBtn');
const newSaleForm = document.getElementById('newSaleForm');
const editSidebar = document.getElementById('editSidebar');
const editSaleForm = document.getElementById('editSaleForm');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const deleteModal = document.getElementById('deleteModal');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

// New section elements
const addSectionModal = document.getElementById('addSectionModal');
const newSectionTitleInput = document.getElementById('newSectionTitleInput');
const confirmAddSectionBtn = document.getElementById('confirmAddSectionBtn');
const cancelAddSectionBtn = document.getElementById('cancelAddSectionBtn');

// Section deletion modal elements
const deleteSectionModal = document.getElementById('deleteSectionModal');
const confirmDeleteSectionBtn = document.getElementById('confirmDeleteSectionBtn');
const cancelDeleteSectionBtn = document.getElementById('cancelDeleteSectionBtn');

let activeSectionId = 'default';

async function initializeProductManager(CATALOG_ID) {
    const { app } = await import('./sdk.js');
    const { getFirestore, collection, doc, getDoc, getDocs, onSnapshot, addDoc, updateDoc, deleteDoc, query, orderBy, writeBatch } = await import("https://www.gstatic.com/firebasejs/11.7.0/firebase-firestore.js");
    const db = getFirestore(app);

    const sectionsCollectionRef = collection(db, 'product_catalogs', CATALOG_ID, 'sections');

    function setupSectionListener(callback) {
        const q = query(sectionsCollectionRef, orderBy('title'));
        onSnapshot(q, (snapshot) => {
            const sections = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            callback(sections);
        });
    }

    function setupProductsListener(sectionId, callback) {
        const productsRef = query(getProductsCollectionRef(sectionId), orderBy('nombre_producto'));
        onSnapshot(productsRef, (snapshot) => {
            const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            callback(products);
        });
    }

    function getProductsCollectionRef(sectionId) {
        return collection(db, 'product_catalogs', CATALOG_ID, 'sections', sectionId, 'products');
    }

    function generateId() {
        return '_' + Math.random().toString(36).substr(2, 9);
    }

    function renderAllSections(sections) {
        const userRole = sessionStorage.getItem('userRole');
        const addSectionBtn = document.querySelector('.add-section-btn');
        if (addSectionBtn && userRole !== 'gerente') addSectionBtn.style.display = 'none';

        sectionsContainer.innerHTML = '';
        const totalSections = sections.length;
        sections.forEach((sec, index) => renderSection(sec, index, totalSections));
    }

    function renderSection(section, index, total) {
        const sectionId = section.id;
        const sectionTitle = section.title;
        const userRole = sessionStorage.getItem('userRole');

        const newSection = document.createElement('div');
        newSection.className = 'container mx-auto p-4 bg-gray-800 rounded-xl shadow-lg';
        newSection.dataset.sectionId = sectionId;

        const buttonsHtml = userRole === 'gerente' ? `
            <button class="delete-section-btn bg-red-500 hover:bg-red-600 text-white p-1 rounded-full transition-colors duration-200" title="Eliminar sección" data-section-id="${sectionId}">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" /></svg>
            </button>
            <button class="open-form-btn bg-orange-500 hover:bg-orange-600 text-white font-medium text-xs uppercase py-2 px-3 rounded-lg transition-colors duration-200" data-section-id="${sectionId}">Registrar</button>
        ` : '';

        newSection.innerHTML = `
            <div class="flex flex-col md:flex-row justify-between items-center mb-4">
                <h1 class="text-lg md:text-lg font-bold text-white mb-2 md:mb-0 uppercase">${sectionTitle}</h1>
                <div class="search-container flex items-center space-x-2">${buttonsHtml}</div>
            </div>
            <div class="table-container">
                <table class="w-full text-xs">
                    <thead>
                        <tr class="bg-gray-700 text-white text-center uppercase">
                            <th class="py-2 px-1 rounded-tl-lg">NRO.</th>
                            <th class="py-2 px-1">NOMBRE</th>
                            <th class="py-2 px-1">MEDIDA (CM)</th>
                            <th class="py-2 px-1">PRECIO M2</th>
                            <th class="py-2 px-1">DESCRIPCION</th>
                            <th class="py-2 px-1 rounded-tr-lg"></th>
                        </tr>
                    </thead>
                    <tbody id="salesTableBody-${sectionId}" class="text-gray-300">
                    </tbody>
                </table>
            </div>
        `;
        sectionsContainer.appendChild(newSection);

        setupProductsListener(sectionId, (products) => {
            renderTable(products, sectionId);
        });
    }

    async function addSection(title) {
        await addDoc(sectionsCollectionRef, { title });
    }

    async function deleteSection(sectionId) {
        const productsSnapshot = await getDocs(query(getProductsCollectionRef(sectionId)));
        const batch = writeBatch(db);
        productsSnapshot.forEach(doc => {
            batch.delete(doc.ref);
        });
        await batch.commit();
        await deleteDoc(doc(sectionsCollectionRef, sectionId));
    }

    function renderTable(products, sectionId) {
        const tableBody = document.getElementById(`salesTableBody-${sectionId}`);
        if (!tableBody) return;
        const userRole = sessionStorage.getItem('userRole');

        tableBody.innerHTML = '';
        if (products.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="6" class="text-center py-2 text-gray-400">No hay productos registrados.</td></tr>`;
            return;
        }
        products.forEach((item, index) => {
            const row = document.createElement('tr');
            row.className = 'border-b border-gray-700 hover:bg-gray-700 transition duration-200';
            const actionButtonsHtml = userRole === 'gerente' ? `
                <button class="edit-btn text-indigo-400 hover:text-indigo-300" data-id="${item.id}" data-section-id="${sectionId}" title="Editar">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fill-rule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clip-rule="evenodd" /></svg>
                </button>
                <button class="delete-btn text-red-500 hover:text-red-400" data-id="${item.id}" data-section-id="${sectionId}" title="Eliminar">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" /></svg>
                </button>
            ` : '';

            row.innerHTML = `
                <td class="py-2 px-1 text-center">${index + 1}</td>
                <td class="py-2 px-1 text-center">${item.nombre_producto}</td>
                <td class="py-2 px-1 text-center">${item.medida}</td>
                <td class="py-2 px-1 text-center">${item.presion_m2}</td>
                <td class="py-2 px-1 text-center">${item.descripcion}</td>
                <td class="py-2 px-1 text-center flex items-center space-x-1 justify-center">${actionButtonsHtml}</td>
            `;
            tableBody.appendChild(row);
        });
    }

    // --- Event Listeners ---

    document.body.addEventListener('click', async (e) => {
        const openFormButton = e.target.closest('.open-form-btn');
        if (openFormButton) {
            activeSectionId = openFormButton.dataset.sectionId;
            document.getElementById('sectionIdInput').value = activeSectionId;
            sidebar.classList.add('active');
            editSidebar.classList.remove('active');
            newSaleForm.reset();
        }

        const editButton = e.target.closest('.edit-btn');
        if (editButton) {
            const id = editButton.getAttribute('data-id');
            const sectionId = editButton.getAttribute('data-section-id'); // Asegúrate que el botón de editar tenga este data attribute
            if (!id || !sectionId) return;

            const docRef = doc(getProductsCollectionRef(sectionId), id);
            const docSnap = await getDoc(docRef);
            const productToEdit = docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
            
            if (productToEdit) {
                const [medidaType, ...medidaParts] = productToEdit.medida.split(' ');
                document.getElementById('editSaleId').value = id;
                document.getElementById('editNombreProducto').value = productToEdit.nombre_producto;
                document.getElementById('editMedidaType').value = medidaType;
                document.getElementById('editMedidaValue').value = medidaParts.join(' ');
                document.getElementById('editPresionM2').value = productToEdit.presion_m2;
                document.getElementById('editDescripcion').value = productToEdit.descripcion;
                editSaleForm.dataset.sectionId = sectionId;
                editSidebar.classList.add('active');
                sidebar.classList.remove('active');
            }
        }

        const deleteButton = e.target.closest('.delete-btn');
        if (deleteButton) {
            const id = deleteButton.getAttribute('data-id');
            const sectionId = deleteButton.getAttribute('data-section-id');
            deleteModal.style.display = 'flex';
            confirmDeleteBtn.setAttribute('data-id', id);
            confirmDeleteBtn.setAttribute('data-section-id', sectionId);
        }

        const deleteSectionBtn = e.target.closest('.delete-section-btn');
        if (deleteSectionBtn) {
            const sectionId = deleteSectionBtn.dataset.sectionId;
            deleteSectionModal.style.display = 'flex';
            confirmDeleteSectionBtn.setAttribute('data-section-id', sectionId);
        }
    });

    // Listener síncrono para el botón de añadir sección
    const addSectionButton = document.querySelector('.add-section-btn');
    if (addSectionButton) {
        addSectionButton.addEventListener('click', () => {
            addSectionModal.style.display = 'flex';
            newSectionTitleInput.focus();
        });
    }

    cancelBtn.addEventListener('click', () => {
        sidebar.classList.remove('active');
        newSaleForm.reset();
    });

    newSaleForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const sectionId = document.getElementById('sectionIdInput').value;
        const medidaType = document.getElementById('newMedidaType').value;
        const medidaValue = document.getElementById('newMedidaValue').value;
        const newProductData = {
            id: generateId(),
            nombre_producto: document.getElementById('newNombreProducto').value,
            medida: `${medidaType} ${medidaValue}`,
            presion_m2: parseFloat(document.getElementById('newPresionM2').value),
            descripcion: document.getElementById('newDescripcion').value,
        };

        await addDoc(getProductsCollectionRef(sectionId), newProductData);
        sidebar.classList.remove('active');
        newSaleForm.reset();
    });

    cancelEditBtn.addEventListener('click', () => {
        editSidebar.classList.remove('active');
        editSaleForm.reset();
    });

    editSaleForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const saleId = document.getElementById('editSaleId').value;
        const sectionId = e.target.dataset.sectionId;
        if (!sectionId) return;

        const medidaType = document.getElementById('editMedidaType').value;
        const medidaValue = document.getElementById('editMedidaValue').value;

        const updatedData = {
            nombre_producto: document.getElementById('editNombreProducto').value,
            medida: `${medidaType} ${medidaValue}`,
            presion_m2: parseFloat(document.getElementById('editPresionM2').value),
            descripcion: document.getElementById('editDescripcion').value,
        };

        await updateDoc(doc(getProductsCollectionRef(sectionId), saleId), updatedData);
        editSidebar.classList.remove('active');
        editSaleForm.reset();
    });

    confirmDeleteBtn.addEventListener('click', async (e) => {
        const idToDelete = e.target.getAttribute('data-id');
        const sectionId = e.target.getAttribute('data-section-id');
        await deleteDoc(doc(getProductsCollectionRef(sectionId), idToDelete));
        deleteModal.style.display = 'none';
    });

    cancelDeleteBtn.addEventListener('click', () => {
        deleteModal.style.display = 'none';
    });

    confirmDeleteSectionBtn.addEventListener('click', async (e) => {
        const sectionId = e.target.getAttribute('data-section-id');
        if (sectionId) {
            await deleteSection(sectionId);
            deleteSectionModal.style.display = 'none';
        }
    });

    cancelDeleteSectionBtn.addEventListener('click', () => {
        deleteSectionModal.style.display = 'none';
        confirmDeleteSectionBtn.removeAttribute('data-section-id');
    });

    function addSectionAndCloseModal() {
        const title = newSectionTitleInput.value.trim();
        if (title) {
            addSection(title);
            addSectionModal.style.display = 'none';
            newSectionTitleInput.value = '';
        }
    }

    newSectionTitleInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addSectionAndCloseModal();
        }
    });

    confirmAddSectionBtn.addEventListener('click', addSectionAndCloseModal);

    cancelAddSectionBtn.addEventListener('click', () => {
        addSectionModal.style.display = 'none';
        newSectionTitleInput.value = '';
    });

    setupSectionListener((sections) => {
        renderAllSections(sections);
    });
}

window.initializeProductManager = initializeProductManager;