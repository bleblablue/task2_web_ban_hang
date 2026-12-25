<?php
declare(strict_types=1);

//khai báo class database quản lý kết nối sql
// controller service sẽ dùng class này
final class Database{
    private static ?PDO $connection = null; // biến static lưu kết nối pdo, ? biến có thể là đối tượng hoặc null

    public static function connect(): PDO {
        // kiểm tra kết nối và tái sử dụng kết nối cũ nếu đã có
        if (self::$connection!=null){
            return self::$connection;
        }
        //xacs định đường dẫn đến file .env
        $envPath=dirname(__DIR__,2).'/.env'; // đi ngược lên 2 cấp thư mục
        //kiểm tra file cấu hình tồn tại không
        if(!is_file($envPath)){
            throw new RuntimeExeption(
                'Database configuration not found');
        }
        // đọc cấu hình env
        $config=parse_ini_file( // chuyển nội dung ini thành mang php
            $envPath,
            false,
            INI_SCANNER_RAW // giữ nguyên giá trị không tự động chuyển đổi một số kiểu dữ liệu
        );
        //nếu không đọc dc cấu hình
        if ($config === false) {
            throw new RuntimeException(
                'Cannot read database configuration'
            );
        }
        //các biến trong file cấu hình, các biến buộc phải có
        $required = [
            'DB_HOST',
            'DB_PORT',
            'DB_NAME',
            'DB_USER',
            'DB_PASSWORD'
        ];
        //kiểm tra các biến tồn tại k
        foreach($required as $key){
            if(!array_key_exists($key,$config)){
                throw new RuntimeException(
                    'Missing database configuration');
            }
        }
        // tạo data source name mô tả thông tin pdo cần để biết cần kết nối db nào
        $dsn=sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
            $config['DB_HOST'],
            $config['DB_PORT'],
            $config['DB_NAME']
        );
        // kết nối pdo
        self::$connection=new PDO(
            $dsn,
            // Username của tài khoản MySQL riêng cho backend.
            $config['DB_USER'],
            // Mật khẩu đọc từ .env.
            $config['DB_PASSWORD'],
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, //truy cập sqp lỗi ném exp
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, //ghi chi tiết kết quả truy vấn
                PDO::ATTR_EMULATE_PREPARES =>false //db tự xử lý truy vấn thay vì php phải tự ghép chuỗi, giảm injection
            ]
        );
        //trả kết nối lại để  chức năng khác sử dụng
        return self::$connection;
    }
}