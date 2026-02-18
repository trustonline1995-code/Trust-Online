
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

$host = 'localhost';
$db   = 'tushar_online';
$user = 'root'; // Update with your DB credentials
$pass = '';     // Update with your DB credentials
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'GET') {
    switch ($action) {
        case 'get_customers':
            $stmt = $pdo->query("SELECT * FROM customers ORDER BY id DESC");
            echo json_encode($stmt->fetchAll());
            break;
            
        case 'get_transactions':
            $stmt = $pdo->query("SELECT * FROM transactions ORDER BY id DESC");
            echo json_encode($stmt->fetchAll());
            break;
            
        case 'get_nodes':
            $stmt = $pdo->query("SELECT * FROM mikrotik_nodes");
            echo json_encode($stmt->fetchAll());
            break;
            
        default:
            echo json_encode(['message' => 'Tushar Online API is active']);
            break;
    }
} elseif ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    switch ($action) {
        case 'process_payment':
            $customerId = $input['customerId'];
            $amount = $input['amount'];
            $trxId = $input['trxId'];
            $method = $input['method'];
            $customerName = $input['customerName'];
            
            try {
                $pdo->beginTransaction();
                
                // Record transaction
                $stmt = $pdo->prepare("INSERT INTO transactions (customer_id, customer_name, amount, method, trx_id) VALUES (?, ?, ?, ?, ?)");
                $stmt->execute([$customerId, $customerName, $amount, $method, $trxId]);
                
                // Update customer due balance
                $stmt = $pdo->prepare("UPDATE customers SET due = GREATEST(0, due - ?) WHERE id = ?");
                $stmt->execute([$amount, $customerId]);
                
                $pdo->commit();
                echo json_encode(['success' => true, 'message' => 'Payment processed and reconciled successfully']);
            } catch (Exception $e) {
                $pdo->rollBack();
                echo json_encode(['error' => 'Payment failed: ' . $e->getMessage()]);
            }
            break;
            
        case 'update_node_config':
            $id = $input['id'];
            $config = $input['config'];
            $stmt = $pdo->prepare("UPDATE mikrotik_nodes SET current_config = ? WHERE id = ?");
            $stmt->execute([$config, $id]);
            echo json_encode(['success' => true]);
            break;
            
        default:
            echo json_encode(['error' => 'Invalid POST action']);
            break;
    }
}
?>
