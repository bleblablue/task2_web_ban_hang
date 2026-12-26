<?php
declare(strcit_types=1); // kiểu dữ liệu nghiêm ngặt đúng kiểu khai báo không ép kiểu ngầm
//gửi response, controller khác có thể dùng lại class
final class Response{
//trả dữ liệu json
    public static function json(
        int $statusCode,
        array $data): //dữ liệu trả về
        void { // không trả về gì
            http_response_code($statusCode); // thiết lập status code
            header('Content-Type: application/json; charset=utf-8'); // báo trình duyệt biết reponse là json
            header('Cache-Control: no-store'); //không cache reponse
            //chuyển mảng php thành json
            $json=json_encode(
                $data,
                JSON_UNESCAPED_UNICODE | // hiển thị tiếng việt bình thường
                JSON_INVALID_UTF8_SUBSTITUTE // thay thế ký tự utf -8 không hợp lệ
            );
            echo $json; // gửi về client

        } 

}