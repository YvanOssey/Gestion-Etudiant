<?php
// Activer le débogage
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Gérer les requêtes OPTIONS pour CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Configuration de la base de données
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "etudiant_db";

$conn = new mysqli($host, $user, $pass, $dbname);

if ($conn->connect_error) {
    echo json_encode(["status" => "error", "message" => "Erreur connexion BD: " . $conn->connect_error]);
    exit;
}

// Déterminer l'action
$action = $_GET['action'] ?? '';

// Récupérer l'action depuis POST si nécessaire
if (empty($action) && isset($_POST['action'])) {
    $action = $_POST['action'];
}

// Journalisation simple
error_log("Action reçue: " . $action);

switch($action) {
    case 'add':
        handleAdd($conn);
        break;
    case 'list':
        handleList($conn);
        break;
    case 'list_actions':
        handleList($conn);
        break;
    case 'view':
        handleView($conn);
        break;
    case 'delete':
        handleDelete($conn);
        break;
    default:
        echo json_encode(["status" => "error", "message" => "Action non spécifiée ou invalide"]);
        break;
}

$conn->close();

// =========== FONCTIONS ===========

function handleAdd($conn) {
    // Vérifier les champs requis
    $required = ['nom', 'prenom', 'matricule'];
    foreach($required as $field) {
        if(empty($_POST[$field])) {
            echo json_encode(["status" => "error", "message" => "Le champ $field est requis"]);
            return;
        }
    }
    
    // Traiter la photo
    $photoName = "default.png";
    if(isset($_FILES['photo']) && $_FILES['photo']['error'] == 0) {
        $allowed = ['jpg', 'jpeg', 'png', 'gif'];
        $ext = strtolower(pathinfo($_FILES['photo']['name'], PATHINFO_EXTENSION));
        
        if(in_array($ext, $allowed)) {
            $photoName = time() . '_' . uniqid() . '.' . $ext;
            $uploadDir = 'uploads/';
            
            // Créer le dossier s'il n'existe pas
            if(!file_exists($uploadDir)) {
                mkdir($uploadDir, 0777, true);
            }
            
            $targetFile = $uploadDir . $photoName;
            
            // Déplacer le fichier
            if(!move_uploaded_file($_FILES['photo']['tmp_name'], $targetFile)) {
                $photoName = "default.png";
            }
        }
    }
    
    // Préparer les données
    $nom = $conn->real_escape_string(trim($_POST['nom']));
    $prenom = $conn->real_escape_string(trim($_POST['prenom']));
    $matricule = $conn->real_escape_string(trim($_POST['matricule']));
    $date_naissance = !empty($_POST['date_naissance']) ? $conn->real_escape_string($_POST['date_naissance']) : NULL;
    $filiere = !empty($_POST['filiere']) ? $conn->real_escape_string(trim($_POST['filiere'])) : '';
    
    // Vérifier si le matricule existe déjà
    $checkSql = "SELECT id FROM etudiants WHERE matricule = '$matricule'";
    $checkResult = $conn->query($checkSql);
    if($checkResult->num_rows > 0) {
        echo json_encode(["status" => "error", "message" => "Ce matricule existe déjà"]);
        return;
    }
    
    // Insérer les données
    $sql = "INSERT INTO etudiants (nom, prenom, matricule, date_naissance, filiere, photo) 
            VALUES ('$nom', '$prenom', '$matricule', '$date_naissance', '$filiere', '$photoName')";
    
    if($conn->query($sql)) {
        echo json_encode([
            "status" => "success", 
            "message" => "Étudiant enregistré avec succès !",
            "id" => $conn->insert_id
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Erreur: " . $conn->error]);
    }
}

function handleList($conn) {
    $sql = "SELECT * FROM etudiants ORDER BY date_ajout DESC";
    $result = $conn->query($sql);
    
    $students = [];
    while($row = $result->fetch_assoc()) {
        // Formater la date pour l'affichage
        $row['date_ajout'] = date('d/m/Y H:i', strtotime($row['date_ajout']));
        $students[] = $row;
    }
    
    echo json_encode($students);
}

function handleView($conn) {
    if(!isset($_GET['id']) || empty($_GET['id'])) {
        echo json_encode(["status" => "error", "message" => "ID étudiant requis"]);
        return;
    }
    
    $id = intval($_GET['id']);
    $sql = "SELECT * FROM etudiants WHERE id = $id";
    $result = $conn->query($sql);
    
    if($result->num_rows > 0) {
        $student = $result->fetch_assoc();
        // Formater la date pour l'affichage
        $student['date_ajout'] = date('d/m/Y H:i', strtotime($student['date_ajout']));
        echo json_encode($student);
    } else {
        echo json_encode(["status" => "error", "message" => "Étudiant non trouvé"]);
    }
}

function handleDelete($conn) {
    if(!isset($_POST['id']) || empty($_POST['id'])) {
        echo json_encode(["status" => "error", "message" => "ID étudiant requis"]);
        return;
    }
    
    $id = intval($_POST['id']);
    
    // Récupérer le nom de la photo
    $sql = "SELECT photo FROM etudiants WHERE id = $id";
    $result = $conn->query($sql);
    if($row = $result->fetch_assoc()) {
        if($row['photo'] != "default.png" && file_exists("uploads/" . $row['photo'])) {
            unlink("uploads/" . $row['photo']);
        }
    }
    
    // Supprimer l'étudiant
    $deleteSql = "DELETE FROM etudiants WHERE id = $id";
    if($conn->query($deleteSql)) {
        echo json_encode(["status" => "success", "message" => "Étudiant supprimé avec succès"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Erreur lors de la suppression"]);
    }
}
?>