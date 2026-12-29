package vn.tailieuhay;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
class PermissionsController {
    private final VideoPermissions permissions;

    PermissionsController(VideoPermissions permissions) {
        this.permissions = permissions;
    }

    @GetMapping("/api/admin/accounts")
    VideoPermissions.Dashboard accounts() {
        return permissions.dashboard();
    }

    @PutMapping("/api/admin/accounts/{username}")
    ResponseEntity<?> updateAccount(@PathVariable String username, @RequestBody AccountChange change) {
        if (!VideoPermissions.validRole(change.role()) || !VideoPermissions.validAccess(change.access())) {
            return message(HttpStatus.BAD_REQUEST, "Vai trò hoặc quyền xem không hợp lệ.");
        }
        if (!permissions.updateAccount(Accounts.normalize(username), change.role(), change.access())) {
            return message(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản.");
        }
        return ResponseEntity.ok(permissions.dashboard());
    }

    @PutMapping("/api/admin/roles/{role}/video-access")
    ResponseEntity<?> updateRole(@PathVariable String role, @RequestBody RoleChange change) {
        if (!VideoPermissions.validRole(role) || change.canWatch() == null) {
            return message(HttpStatus.BAD_REQUEST, "Vai trò hoặc quyền xem không hợp lệ.");
        }
        permissions.updateRole(role, change.canWatch());
        return ResponseEntity.ok(permissions.dashboard());
    }

    @GetMapping("/api/lessons/access")
    Map<String, Boolean> lessonAccess() {
        return Map.of("canWatch", true);
    }

    private ResponseEntity<Map<String, String>> message(HttpStatus status, String text) {
        return ResponseEntity.status(status).body(Map.of("message", text));
    }

    private record AccountChange(String role, String access) {}
    private record RoleChange(Boolean canWatch) {}
}
