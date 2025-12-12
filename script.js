// URL de l'API
const API_URL = 'controller.php';

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    console.log('Page chargée');
    
    // Initialiser selon la page
    const path = window.location.pathname;
    const page = path.split('/').pop();
    
    if(page === 'formulaire.html') {
        initFormulaire();
    } else if(page === 'liste.html' || page === 'liste_action.html') {
        loadStudents();
    } else if(page === 'carte.html') {
        loadStudentCard();
    }
});

// =========== FORMULAIRE ===========
function initFormulaire() {
    const form = document.getElementById('formEtudiant');
    const messageEl = document.getElementById('message');
    
    if(!form) return;
    
    console.log('Formulaire trouvé');
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        console.log('Soumission du formulaire');
        
        // Afficher message de chargement
        if(messageEl) {
            messageEl.textContent = 'Enregistrement en cours...';
            messageEl.style.color = 'blue';
            messageEl.style.display = 'block';
        }
        
        try {
            // Créer FormData
            const formData = new FormData(form);
            console.log('Données du formulaire:', formData);
            
            // Appel AJAX simple
            const response = await fetch('controller.php?action=add', {
                method: 'POST',
                body: formData
            });
            
            console.log('Réponse reçue:', response);
            
            const result = await response.json();
            console.log('Résultat JSON:', result);
            
            if(messageEl) {
                if(result.status === 'success') {
                    messageEl.textContent = result.message;
                    messageEl.style.color = 'green';
                    
                    // Réinitialiser le formulaire
                    form.reset();
                    
                    // Rediriger après 2 secondes
                    setTimeout(() => {
                        window.location.href = 'liste.html';
                    }, 2000);
                } else {
                    messageEl.textContent = result.message || 'Erreur lors de l\'enregistrement';
                    messageEl.style.color = 'red';
                }
            }
            
        } catch(error) {
            console.error('Erreur:', error);
            if(messageEl) {
                messageEl.textContent = 'Erreur de connexion au serveur';
                messageEl.style.color = 'red';
            }
        }
    });
}

// =========== CHARGER LES ÉTUDIANTS ===========
async function loadStudents() {
    const tableSimple = document.getElementById('listeEtudiants');
    const tableActions = document.getElementById('listeActions');
    const loadingEl = document.getElementById('loading');
    
    if(loadingEl) loadingEl.style.display = 'block';
    
    try {
        const response = await fetch('controller.php?action=list');
        const students = await response.json();
        
        console.log('Étudiants chargés:', students);
        
        // Remplir la table simple
        if(tableSimple) {
            fillTable(tableSimple, students, false);
        }
        
        // Remplir la table avec actions
        if(tableActions) {
            fillTable(tableActions, students, true);
        }
        
        // Initialiser la recherche
        initSearch();
        
    } catch(error) {
        console.error('Erreur:', error);
        showMessage('Erreur de chargement des étudiants', 'error');
    } finally {
        if(loadingEl) loadingEl.style.display = 'none';
    }
}

function fillTable(tableElement, students, withActions = false) {
    if(!students || students.length === 0) {
        tableElement.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-8 text-gray-500">
                    <i class="fas fa-users-slash text-3xl mb-3 block"></i>
                    Aucun étudiant enregistré
                </td>
            </tr>
        `;
        return;
    }
    
    let html = '';
    
    students.forEach(student => {
        html += `
            <tr class="border-b hover:bg-gray-50">
                <td class="py-3 px-4">${student.nom || ''}</td>
                <td class="py-3 px-4">${student.prenom || ''}</td>
                <td class="py-3 px-4 font-mono">${student.matricule || ''}</td>
                <td class="py-3 px-4">${student.filiere || 'Non spécifiée'}</td>
                <td class="py-3 px-4 text-sm text-gray-600">${student.date_ajout || ''}</td>
                <td class="py-3 px-4">
                    ${withActions ? `
                    <div class="flex gap-2">
                        <button onclick="viewStudent(${student.id})" 
                                class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm">
                            <i class="fas fa-eye"></i> Voir
                        </button>
                        <button onclick="deleteStudent(${student.id})" 
                                class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm">
                            <i class="fas fa-trash"></i> Supprimer
                        </button>
                    </div>
                    ` : `
                    <button onclick="viewStudent(${student.id})" 
                            class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm">
                        <i class="fas fa-eye"></i> Voir
                    </button>
                    `}
                </td>
            </tr>
        `;
    });
    
    tableElement.innerHTML = html;
}

function initSearch() {
    const searchInput = document.getElementById('searchInput');
    if(!searchInput) return;
    
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        const rows = document.querySelectorAll('tbody tr');
        
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(searchTerm) ? '' : 'none';
        });
    });
}

// =========== CARTE ÉTUDIANT ===========
async function loadStudentCard() {
    const urlParams = new URLSearchParams(window.location.search);
    const studentId = urlParams.get('id');
    const carteContainer = document.getElementById('cartes');
    
    if(!studentId) {
        if(carteContainer) {
            carteContainer.innerHTML = `
                <div class="text-center p-8">
                    <p class="text-red-500">Aucun étudiant sélectionné</p>
                    <a href="liste.html" class="mt-4 inline-block bg-blue-500 text-white px-4 py-2 rounded">
                        Retour à la liste
                    </a>
                </div>
            `;
        }
        return;
    }
    
    if(carteContainer) {
        carteContainer.innerHTML = `
            <div class="text-center">
                <div class="inline-block animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
                <p class="mt-2 text-gray-600">Chargement...</p>
            </div>
        `;
    }
    
    try {
        console.log('Chargement de la carte pour ID:', studentId);
        const response = await fetch(`controller.php?action=view&id=${studentId}`);
        const student = await response.json();
        
        console.log('Données carte:', student);
        
        if(student.status === 'error') {
            throw new Error(student.message);
        }
        
        if(carteContainer) {
            carteContainer.innerHTML = createCardHTML(student);
        }
        
    } catch(error) {
        console.error('Erreur chargement carte:', error);
        if(carteContainer) {
            carteContainer.innerHTML = `
                <div class="text-center p-8">
                    <p class="text-red-500">Erreur: ${error.message}</p>
                    <a href="liste.html" class="mt-4 inline-block bg-blue-500 text-white px-4 py-2 rounded">
                        Retour à la liste
                    </a>
                </div>
            `;
        }
    }
}

function createCardHTML(student) {
    const photoUrl = student.photo && student.photo !== 'default.png' 
        ? `uploads/${student.photo}`
        : 'https://via.placeholder.com/200x200/cccccc/969696?text=Photo';
    
    return `
        <div class="max-w-md mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
            <div class="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white text-center">
                <h1 class="text-2xl font-bold">Carte Étudiante</h1>
                <p class="text-blue-100">${student.matricule}</p>
            </div>
            
            <div class="p-6">
                <div class="flex flex-col items-center">
                    <img src="${photoUrl}" 
                         alt="${student.nom} ${student.prenom}"
                         class="w-32 h-32 rounded-full border-4 border-white shadow-lg mb-4 object-cover"
                         onerror="this.src='https://via.placeholder.com/200x200/cccccc/969696?text=Photo'">
                    
                    <h2 class="text-xl font-bold">${student.nom} ${student.prenom}</h2>
                    <p class="text-gray-600">${student.filiere || 'Non spécifiée'}</p>
                    
                    <div class="mt-6 space-y-3 w-full">
                        ${student.date_naissance ? `
                        <div class="flex justify-between border-b pb-2">
                            <span class="text-gray-500">Date de naissance:</span>
                            <span>${formatDate(student.date_naissance)}</span>
                        </div>
                        ` : ''}
                        
                        <div class="flex justify-between border-b pb-2">
                            <span class="text-gray-500">Date d'inscription:</span>
                            <span>${student.date_ajout || 'N/A'}</span>
                        </div>
                    </div>
                    
                    <div class="mt-8 flex space-x-4">
                        <a href="liste.html" 
                           class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded">
                            Retour
                        </a>
                        <button onclick="window.print()" 
                                class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">
                            Imprimer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function formatDate(dateString) {
    if(!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
}

// =========== FONCTIONS UTILITAIRES ===========
function viewStudent(id) {
    window.location.href = `carte.html?id=${id}`;
}

async function deleteStudent(id) {
    if(!confirm('Voulez-vous vraiment supprimer cet étudiant ?')) {
        return;
    }
    
    try {
        const formData = new FormData();
        formData.append('id', id);
        
        const response = await fetch('controller.php?action=delete', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if(result.status === 'success') {
            showMessage(result.message, 'success');
            // Recharger la liste
            loadStudents();
        } else {
            showMessage(result.message, 'error');
        }
    } catch(error) {
        console.error('Erreur:', error);
        showMessage('Erreur lors de la suppression', 'error');
    }
}

function showMessage(text, type = 'info') {
    const messageEl = document.getElementById('message') || createMessageElement();
    
    messageEl.textContent = text;
    messageEl.className = `p-3 rounded-lg font-semibold ${getMessageClass(type)}`;
    messageEl.style.display = 'block';
    
    // Auto-hide après 5 secondes
    setTimeout(() => {
        messageEl.style.display = 'none';
    }, 5000);
}

function createMessageElement() {
    const el = document.createElement('div');
    el.id = 'message';
    document.body.prepend(el);
    return el;
}

function getMessageClass(type) {
    const classes = {
        success: 'bg-green-100 text-green-800 border border-green-200',
        error: 'bg-red-100 text-red-800 border border-red-200',
        info: 'bg-blue-100 text-blue-800 border border-blue-200',
        warning: 'bg-yellow-100 text-yellow-800 border border-yellow-200'
    };
    return classes[type] || classes.info;
}

// Fonctions globales
window.viewStudent = viewStudent;
window.deleteStudent = deleteStudent;