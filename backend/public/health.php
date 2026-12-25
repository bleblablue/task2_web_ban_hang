<?php
declare(strict_types=1); //endpoint kiểm tra backend có truy cập được db không
// nạp class db
require_once dirname(__DIR__) . '/src/Config/Database.php';
//reponse là json
header('Content-Type: application/json; charset=utf-8');
// không cho trình duyệt lưu bản sao reponse vào cache (bộ nhơs đệm)
header('Cache-Control: no-store');
//chaáp nhận Get (chỉ cần kiếm tra kết nối không cần dữ liệu nên get là hợp lý nhất)
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    // HTTP 405: Method Not Allowed.
    http_response_code(405);
    echo json_encode([
        'status' => 'error',
        'message' => 'Method not allowed'
    ]);
    // dừng chương trình, không thực hiện truy vấn 
    exit;
}
try{
    //kết nối pdo
    $pdo=Database::connect();
    //kiểm tra bằng 1 câu truy vấn
    $stmt=$pdo->query('select 1');
    //lấy kết quả nếu thành công trả 200
    $result=$stmt->fetchColumn();
    http_response_code(200);
    echo json_encode([
        'status'=>'ok',
        'database'=> 'connected',
        'test'=> $result
    ]);
} catch (Throwable $e){
    //ghi nhận lỗi không trả thông tin cho người dùng về lỗi
    error_log('[Health Check]'.get_class($e));
    http_response_code(503);
    echo json_encode([
        'status'=> 'error',
        'message'=> 'Database connection failed'    
    ]);

}