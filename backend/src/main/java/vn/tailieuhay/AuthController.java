package vn.tailieuhay;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
class AuthController {
    private final Accounts accounts;

    AuthController(Accounts accounts) {
        this.accounts = accounts;
    }

    @GetMapping("/api/auth/csrf")
    CsrfToken csrf(CsrfToken token) {
        return token;
    }

    @GetMapping("/api/auth/session")
    Session session(Authentication authentication) {
        return new Session(accounts.profile(authentication));
    }

    @PostMapping("/api/auth/register")
    ResponseEntity<Map<String, String>> register(@RequestBody Registration registration) {
        String username = Accounts.normalize(registration.username());
        if (!Accounts.validName(username)) {
            return message(HttpStatus.BAD_REQUEST, "Tên đăng nhập cần từ 3 đến 40 ký tự và chỉ dùng chữ không dấu, số, dấu chấm, gạch nối hoặc gạch dưới.");
        }
        if (!Accounts.validPassword(registration.password())) {
            return message(HttpStatus.BAD_REQUEST, "Mật khẩu cần từ 12 đến 128 ký tự.");
        }
        if (!registration.password().equals(registration.confirmation())) {
            return message(HttpStatus.BAD_REQUEST, "Mật khẩu nhập lại chưa khớp.");
        }
        if (!accounts.register(username, registration.password())) {
            return message(HttpStatus.CONFLICT, "Tên đăng nhập này đã được sử dụng.");
        }
        return message(HttpStatus.CREATED, "Đã tạo tài khoản.");
    }

    @GetMapping("/api/admin/access")
    Session adminAccess(Authentication authentication) {
        return session(authentication);
    }

    private ResponseEntity<Map<String, String>> message(HttpStatus status, String text) {
        return ResponseEntity.status(status).body(Map.of("message", text));
    }

    private record Registration(String username, String password, String confirmation) {}
    record Session(Accounts.Profile user) {}
}
