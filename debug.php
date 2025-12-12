<?php
// Fichier de test pour vérifier les connexions
echo "<h1>Test de connexion</h1>";

// Test de la base de données
$conn = new mysqli("localhost", "root", "", "etudiant_db");

if ($conn->connect_error) {
    echo "<p style='color: red;'>❌ Erreur connexion BD: " . $conn->connect_error . "</p>";
} else {
    echo "<p style='color: green;'>✅ Connexion BD réussie</p>";
    
    // Vérifier la table
    $result = $conn->query("SHOW TABLES LIKE 'etudiants'");
    if ($result->num_rows > 0) {
        echo "<p style='color: green;'>✅ Table 'etudiants' existe</p>";
        
        // Compter les étudiants
        $count = $conn->query("SELECT COUNT(*) as total FROM etudiants");
        $row = $count->fetch_assoc();
        echo "<p>Nombre d'étudiants: " . $row['total'] . "</p>";
    } else {
        echo "<p style='color: red;'>❌ Table 'etudiants' n'existe pas</p>";
    }
}

// Test des permissions d'écriture
$uploadDir = 'uploads/';
if (!file_exists($uploadDir)) {
    if (mkdir($uploadDir, 0777, true)) {
        echo "<p style='color: green;'>✅ Dossier 'uploads' créé</p>";
    } else {
        echo "<p style='color: red;'>❌ Impossible de créer le dossier 'uploads'</p>";
    }
} else {
    echo "<p style='color: green;'>✅ Dossier 'uploads' existe</p>";
}

// Test des permissions
if (is_writable($uploadDir)) {
    echo "<p style='color: green;'>✅ Dossier 'uploads' accessible en écriture</p>";
} else {
    echo "<p style='color: red;'>❌ Dossier 'uploads' non accessible en écriture</p>";
}

// Info PHP
echo "<h2>Configuration PHP</h2>";
echo "<pre>";
echo "PHP Version: " . phpversion() . "\n";
echo "upload_max_filesize: " . ini_get('upload_max_filesize') . "\n";
echo "post_max_size: " . ini_get('post_max_size') . "\n";
echo "</pre>";
?>