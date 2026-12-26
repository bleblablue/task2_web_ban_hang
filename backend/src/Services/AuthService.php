<?php
declare(strict_types=1);
//kiểm tra dữ liệu, email, lưu tài khoản vào db
//class này chỉ kiểm tra chứ không nhận hya gửi http
final class AUthService{
    private PDO $pdo; // pdo được truyền vào từ bên ngoài, service này k phải tự tạo kết nối, tránh rủi ro bảo mật leo thang quyền
    //contructor
    public function __construct(PDO $pdo){
        $this->pdo=$pdo;
    }
    public function register(array $input):array{
        $email=$input['email']??null;
        if (!is_string($email)){
            throw new InvalidArgumentException(
                'Email is required'
            ); //phải là string tránh type juggling hoặc truyền mảng
        }
        $email=trim($email); //xóa khoảng trắng
        $email=strtolower($email); //chuyển về chữ thường
        //mail không dc rỗng quá 254 byte sai định dạng
        if (
            $email === '' ||
            strlen($email) > 254 ||
            !filter_var($email, FILTER_VALIDATE_EMAIL)
        ) {
            throw new InvalidArgumentException(
                'Invalid email address'
            );
        }

        $password = $input['password'] ?? null;
        // password phải là string.
        if (!is_string($password)) {
            throw new InvalidArgumentException(
                'Password is required'
            );
        }
         $passwordLength = strlen($password);

        // Yêu cầu tối thiểu 8 byte và tối đa 72 byte.
        if (
            $passwordLength < 8 || $passwordLength > 72
        ) {
            throw new InvalidArgumentException(
                'Password must contain between 8 and 72 bytes'
            );
        }

         $fullName = $input['full_name'] ?? null;
        if (!is_string($fullName)) {
            throw new InvalidArgumentException(
                'Full name is required'
            );
        }
        // xóa khoảng trắng thừa ở hai đầu.
        $fullName = trim($fullName);
        // kiểm tra chuỗi UTF-8 hợp lệ.
        if (!preg_match('//u', $fullName)) {
            throw new InvalidArgumentException(
                'Invalid full name encoding'
            );
        }
        // đếm số ký tự Unicode, hỗ trợ tiếng Việt.
        $nameLength = preg_match_all('/./us', $fullName);
        if (
            $fullName === '' ||
            $nameLength === false ||
            $nameLength > 100
        ) {
            throw new InvalidArgumentException(
                'Full name must not exceed 100 characters'
            );
        }

        // số điện thoại không bắt buộc.
        $phone = $input['phone'] ?? '';
        if (!is_string($phone)) {
            throw new InvalidArgumentException(
                'Invalid phone number'
            );
        }
        $phone = trim($phone);
        // chỉ cho phép ký tự số và một số ký hiệu điện thoại.
        if (
            $phone !== '' &&
            !preg_match('/^[0-9+\-\s().]{7,20}$/D', $phone)
        ) {
            throw new InvalidArgumentException(
                'Invalid phone number'
            );
        }
        // nếu để trống thì lưu SQL NULL.
        $phone = ($phone === '') ? null : $phone;

        //prepared statements chống injejection email
        $checkSql="
            select id
            from users where email=:email limit 1";
        $checkStmt=$this->pdo->prepare($checkSql);
        //email gửi dưới dạng tham số riêng
        $checkStmt->execute(['email'=>$email]);
        //nếu tìm thấy thì email đã được đăng ký.
        if ($checkStmt->fetch() !== false) {
            throw new DomainException(
                'Email is already registered'
            );
        }

        //mk hash bằng bcrypt cost 12 php tự tạo salt
        $passwordHash=password_hash(
            $password,
            PASSWORD_BCRYPT,
            ['cost'=>12]
        );
        //kiểm tra quá trình hash có thành công không.
        if (!is_string($passwordHash)) {
            throw new RuntimeException(
                'Password hashing failed'
            );
        }

        // cố định role là buyer để người dùng không thể leo thang quyền từ reqs
        // dùng place holder
        $insertSql = "
            INSERT INTO users (
                email,
                password_hash,
                full_name,
                phone,
                role
            )
            VALUES (
                :email,
                :password_hash,
                :full_name,
                :phone,
                'buyer'
            )
        ";
        $insertStmt = $this->pdo->prepare($insertSql);
        try{
            //truyền dữ liệu riêng biệt với truy vấn
            $insertStmt->execute([
                'email' => $email,
                'password_hash' => $passwordHash,
                'full_name' => $fullName,
                'phone' => $phone
            ]);
        } catch (PDOException $e){
            //xử lý email trùng
             if (
                $e->getCode() === '23000' &&
                (int) ($e->errorInfo[1] ?? 0) === 1062 // 1062 duplicate entry
            ) {
                throw new DomainException(
                    'Email is already registered',
                    0,
                    $e
                );
            }
            // lỗi DB khác được chuyển lên tầng Controller.
            throw $e;
        }

        //trả kết quả
        return [
            'id' => (string) $this->pdo->lastInsertId(), // lấy id tài khoản vừa tạo
            'email' => $email,
            'full_name' => $fullName,
            'phone' => $phone,
            'role' => 'buyer'
        ];
    }
}