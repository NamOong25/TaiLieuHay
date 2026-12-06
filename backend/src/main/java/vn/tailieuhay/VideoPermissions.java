package vn.tailieuhay;

import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class VideoPermissions {
    private static final Set<String> ROLES = Set.of("member", "student", "admin");
    private static final Set<String> ACCESS_OPTIONS = Set.of("inherit", "allow", "deny");
    private static final String ACCOUNT_ACCESS = """
            SELECT a.username, a.role, a.video_access,
                   CASE a.video_access
                       WHEN 'ALLOW' THEN TRUE
                       WHEN 'DENY' THEN FALSE
                       ELSE COALESCE(r.can_watch, FALSE)
                   END AS can_watch
            FROM accounts a LEFT JOIN role_video_permissions r ON r.role = a.role
            """;
    private final JdbcTemplate jdbc;

    VideoPermissions(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional(readOnly = true)
    public Dashboard dashboard() {
        var accounts = jdbc.query(ACCOUNT_ACCESS + "ORDER BY a.username", (row, index) -> new AccountAccess(
                row.getString("username"), row.getString("role").toLowerCase(Locale.ROOT),
                row.getString("video_access").toLowerCase(Locale.ROOT), row.getBoolean("can_watch")));
        var roleAccess = jdbc.query("SELECT role, can_watch FROM role_video_permissions", (row, index) ->
                new RoleAccess(row.getString("role").toLowerCase(Locale.ROOT), row.getBoolean("can_watch")));
        return new Dashboard(accounts, roleAccess);
    }

    static boolean validRole(String role) {
        return role != null && ROLES.contains(role);
    }

    static boolean validAccess(String access) {
        return access != null && ACCESS_OPTIONS.contains(access);
    }

    boolean updateAccount(String username, String role, String access) {
        return jdbc.update("UPDATE accounts SET role = ?, video_access = ? WHERE username = ?",
                role.toUpperCase(Locale.ROOT), access.toUpperCase(Locale.ROOT), username) != 0;
    }

    void updateRole(String role, boolean canWatch) {
        jdbc.update("UPDATE role_video_permissions SET can_watch = ? WHERE role = ?", canWatch, role.toUpperCase(Locale.ROOT));
    }

    boolean canWatch(Authentication authentication) {
        return authentication != null && jdbc.query(ACCOUNT_ACCESS + "WHERE a.username = ?",
                (row, index) -> row.getBoolean("can_watch"), authentication.getName()).contains(true);
    }

    record Dashboard(List<AccountAccess> accounts, List<RoleAccess> roleAccess) {}
    record AccountAccess(String username, String role, String access, boolean canWatch) {}
    record RoleAccess(String role, boolean canWatch) {}
}
