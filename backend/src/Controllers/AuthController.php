<?php
declare(strict_types=1);
//nhận reqs kiểm tra json, gọi service ,trả response
//nạp các class cần thiết
require_once __DIR__ . '/../Services/AuthService.php';
require_once __DIR__ . '/../Helpers/Response.php';

final class AuthController{
    private AuthService $authService; //lưu đối tượng au ser

    public function __construct(AuthService $authService){
        $this->authService=$authService; //nhận au từ bên ngoài (dependency injection)
        }
    public function register():void{ // xử lý post api/register
        //kiểm tra http method của client
        $method=$_SERVER['REQUEST_METHOD'] ?? '';
        //apoi đăng dùng post
        if($method !=='POST'){
            Response::json(405,[
                'status'=>'error',
                'message'=>'method not allowed'
            ]);
            return;
        }

        //kiểm tra content-type
        // lấy từ http request header
        $contenType=$_SERVER['CONTENT_TYPE']??'';
        //chuyển về chữ thường và loại bỏ charset
        $mediaType=strtolower(trim(explode(';',$contenType,2)[0]));

        //api nhận json
        if($mediaType!=='application/json'){
            //trả 415 không hỗ trợ 
            Response::json(415, [
                'status' => 'error',
                'message' => 'Content-Type must be application/json'
            ]);
            return;
        }
        //data đăng kí tài khoản giới hạn ở 16kb
        $maxBodySize=1681024;
        //kiêm tra content length
        $contentLength=(int)(
            $_SERVER['CONTENT_LENGTH']??0
        );

        if ($contentLength > $maxBodySize) {
            Response::json(413, [
                'status' => 'error',
                'message' => 'Request body is too large'
            ]);
            return;
        }

        //đọc raw body
        $rawBody=file_get_contents('php://input');  //input từ client gửi lên
        //đọc dữ liệu
        if($rawBody==false){
            Response::json(400,[ // bad request
                'status'=> 'error',
                'message'=>'can not read body']);
            return;
        }
        //kiểm tra lại kích thước thực tế đề phòng len bị sửa phía client
        if(strlen($rawBody)> $maxBodySize){
             Response::json(413, [
                'status' => 'error',
                'message' => 'Request body is too large'
            ]);
            return;
        }
        //deocde json
        // chuyển json thành object nếu sai đinhj dạng ném lỗi
        try{
            $decoded = json_decode(
                    $rawBody,
                    false,
                    512,
                    JSON_THROW_ON_ERROR
                );
            } catch (JsonException $e) {

                // HTTP 400: Bad Request.
                Response::json(400, [
                    'status' => 'error',
                    'message' => 'Invalid JSON'
                ]);
                return;
        }
        //chấp nhận obj 
        if (!$decoded instanceof stdClass) {
            Response::json(400, [
                'status' => 'error',
                'message' => 'JSON object is required'
            ]);
            return;
        }
        //chuyển obj thành mảng phải chuyển 2 lần như vậy để phân biệt rõ dữ liệu gửi lên là obj hay mảng json
        $input = get_object_vars($decoded);

        //gọi au ser xử lý đăng ký
        try{
            //gửi data cho service để thực hiện check dữ liệu  rồi thêm tài khoản
            $user=$this->authService->register($input);

            //trả response
            Response::json(201,[
                'status'=>'success',
                'message'=>'Registration successful',
                'data'=>['user'=>$user]
            ]);
        } catch (InvalidArgumentException $e){
            //nếu sai định dạng dữ liệu và yêu cầu về dữ liệu
            //trả 422 nội dung không dudowwjc hỗ trợ
            Response::json(422, [
                'status' => 'error',
                'message' => $e->getMessage()
            ]);
        } catch (DomainException $e) {

            // bắt lỗi nghiệp vụ
            // ví dụ email đã được đăng ký
            // 409 conflict
            Response::json(409, [
                'status' => 'error',
                'message' => $e->getMessage()
            ]);
        } catch (Throwable $e) {
            //lỗi khác, ghi thông tin vào log, không trả sql về cho người dùng
            error_log(
                '[Register Controller] '
                . get_class($e)
                . ': '
                . $e->getMessage()
            );
            //500 server gặp sự cố
            Response::json(500, [
                'status' => 'error',
                'message' => 'Internal server error'
            ]);
        }
    }
}