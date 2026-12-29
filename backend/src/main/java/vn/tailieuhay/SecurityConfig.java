package vn.tailieuhay;

import java.io.IOException;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.Semaphore;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.web.filter.OncePerRequestFilter;

@Configuration
class SecurityConfig {
    @Bean
    PasswordEncoder passwordEncoder() {
        return new Pbkdf2PasswordEncoder("", 16, 600_000, Pbkdf2PasswordEncoder.SecretKeyFactoryAlgorithm.PBKDF2WithHmacSHA256);
    }

    @Bean
    SecurityFilterChain security(HttpSecurity http, Accounts accounts, VideoPermissions permissions, ObjectMapper json) throws Exception {
        return http
                .requestCache(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.GET, "/api/auth/csrf", "/api/auth/session").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/auth/register", "/api/auth/login").permitAll()
                        .requestMatchers("/api/admin/**").access((authentication, context) -> {
                            var profile = accounts.profile(authentication.get());
                            return new AuthorizationDecision(profile != null && profile.role().equals("admin"));
                        })
                        .requestMatchers(HttpMethod.GET, "/api/me/watch-history").authenticated()
                        .requestMatchers("/api/lessons/access", "/api/lessons/*/video", "/api/lessons/*/progress",
                                "/api/lessons/*/playback").access((authentication, context) -> {
                            var user = authentication.get();
                            return new AuthorizationDecision(user != null && user.isAuthenticated()
                                    && !(user instanceof AnonymousAuthenticationToken) && permissions.canWatch(user));
                        })
                        .anyRequest().denyAll())
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint((request, response, exception) ->
                                writeJson(response, json, 401, Map.of("message", "Bạn cần đăng nhập để tiếp tục.")))
                        .accessDeniedHandler((request, response, exception) ->
                                writeJson(response, json, 403, Map.of("message", "Bạn không có quyền thực hiện yêu cầu này hoặc phiên bảo mật đã hết hạn."))))
                .formLogin(form -> form.loginProcessingUrl("/api/auth/login")
                        .successHandler((request, response, user) -> writeJson(response, json, 200, new AuthController.Session(accounts.freshLoginProfile(user))))
                        .failureHandler((request, response, error) -> writeJson(response, json, 401, Map.of("message", "Tên đăng nhập hoặc mật khẩu chưa đúng."))))
                .logout(logout -> logout.logoutUrl("/api/auth/logout").deleteCookies("TLH_SESSION")
                        .logoutSuccessHandler((request, response, user) -> writeJson(response, json, 200, new AuthController.Session(null))))
                .addFilterAfter(new CredentialRequests(json), CsrfFilter.class)
                .build();
    }

    private static void writeJson(HttpServletResponse response, ObjectMapper json, int status, Object body) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        json.writeValue(response.getWriter(), body);
    }

    private static final class CredentialRequests extends OncePerRequestFilter {
        private static final long WINDOW = Duration.ofMinutes(10).toMillis();
        private final Map<String, Window> attempts = new HashMap<>();
        private final Semaphore work = new Semaphore(4);
        private final ObjectMapper json;
        private long lastCleanup;

        private CredentialRequests(ObjectMapper json) {
            this.json = json;
        }

        @Override
        protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
                throws ServletException, IOException {
            String path = request.getRequestURI().substring(request.getContextPath().length());
            boolean login = path.equals("/api/auth/login");
            if (!request.getMethod().equals("POST") || (!login && !path.equals("/api/auth/register"))) {
                chain.doFilter(request, response);
                return;
            }
            if (!allow(path + ":" + request.getRemoteAddr(), login ? 20 : 12)) {
                response.setHeader("Retry-After", "600");
                writeJson(response, json, 429, Map.of("message", "Bạn đã thử quá nhiều lần. Vui lòng thử lại sau."));
                return;
            }
            if (!work.tryAcquire()) {
                response.setHeader("Retry-After", "2");
                writeJson(response, json, 503, Map.of("message", "Máy chủ đang bận. Vui lòng thử lại."));
                return;
            }
            try {
                chain.doFilter(request, response);
            } finally {
                work.release();
            }
        }

        private synchronized boolean allow(String key, int maximum) {
            long now = System.currentTimeMillis();
            if (now - lastCleanup >= WINDOW) {
                attempts.values().removeIf(window -> window.expires <= now);
                lastCleanup = now;
            }
            Window window = attempts.get(key);
            if (window == null || window.expires <= now) {
                if (window == null && attempts.size() >= 4096) return false;
                window = new Window(now + WINDOW);
                attempts.put(key, window);
            }
            return ++window.count <= maximum;
        }

        private static final class Window {
            private final long expires;
            private int count;

            private Window(long expires) {
                this.expires = expires;
            }
        }
    }
}
