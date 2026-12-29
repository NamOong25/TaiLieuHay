package vn.tailieuhay;

import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Pattern;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
class Accounts implements UserDetailsService {
    private static final Pattern USERNAME = Pattern.compile("[a-z0-9_.-]{3,40}");
    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwords;

    Accounts(JdbcTemplate jdbc, PasswordEncoder passwords) {
        this.jdbc = jdbc;
        this.passwords = passwords;
    }

    static String normalize(String username) {
        return username == null ? "" : username.trim().toLowerCase(Locale.ROOT);
    }

    static boolean validName(String username) {
        return USERNAME.matcher(username).matches();
    }

    static boolean validPassword(String password) {
        return password != null && password.length() >= 12 && password.length() <= 128;
    }

    boolean register(String username, String password) {
        final String hash = passwords.encode(password);
        try {
            jdbc.update("INSERT INTO accounts (username, password_hash, video_access) VALUES (?, ?, 'DENY')", username, hash);
            return true;
        } catch (DuplicateKeyException ignored) {
            return false;
        }
    }

    private Optional<Account> find(String username) {
        List<Account> matches = jdbc.query("SELECT username, password_hash, role FROM accounts WHERE username = ?",
                (row, index) -> new Account(row.getString("username"), row.getString("password_hash"), row.getString("role")),
                username);
        return matches.stream().findFirst();
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        Account account = find(normalize(username)).orElseThrow(() -> new UsernameNotFoundException("Account not found"));
        return User.withUsername(account.username()).password(account.passwordHash()).roles(account.role()).build();
    }

    Profile profile(Authentication authentication) {
        if (authentication == null || authentication instanceof AnonymousAuthenticationToken) return null;
        return find(authentication.getName())
                .map(account -> new Profile(account.username(), account.role().toLowerCase(Locale.ROOT)))
                .orElse(null);
    }

    Profile freshLoginProfile(Authentication authentication) {
        String role = authentication.getAuthorities().stream().map(authority -> authority.getAuthority())
                .filter(value -> value.startsWith("ROLE_")).findFirst().orElse("ROLE_MEMBER");
        return new Profile(authentication.getName(), role.substring(5).toLowerCase(Locale.ROOT));
    }

    private record Account(String username, String passwordHash, String role) {}
    record Profile(String username, String role) {}
}
