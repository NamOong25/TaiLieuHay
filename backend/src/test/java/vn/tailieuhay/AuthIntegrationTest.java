package vn.tailieuhay;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.head;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest
@AutoConfigureMockMvc
class AuthIntegrationTest {
    private static final String PASSWORD = "Mật khẩu thử TaiLieuHay";

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper json;
    @TempDir static Path videoDirectory;

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        String testUrl = System.getenv("TAI_LIEU_HAY_TEST_DB_URL");
        boolean mariaDb = testUrl != null && !testUrl.isBlank();
        registry.add("spring.datasource.url", () -> mariaDb ? testUrl : "jdbc:h2:mem:account-tests;MODE=MariaDB;DB_CLOSE_DELAY=-1");
        registry.add("spring.datasource.username", () -> mariaDb ? System.getenv("TAI_LIEU_HAY_TEST_DB_USER") : "sa");
        registry.add("spring.datasource.password", () -> mariaDb ? System.getenv("TAI_LIEU_HAY_TEST_DB_PASSWORD") : "");
        registry.add("tailieuhay.video-directory", () -> videoDirectory.toString());
    }

    @Test
    void registersAndAuthenticatesThroughTheSession() throws Exception {
        String username = "test_" + UUID.randomUUID().toString().substring(0, 8);
        try {
            testAccount(username);
        } finally {
            jdbc.update("DELETE FROM accounts WHERE username = ?", username);
        }
    }

    private void testAccount(String username) throws Exception {
        MockHttpSession session = new MockHttpSession();
        mvc.perform(get("/api/auth/session").session(session)).andExpect(status().isOk()).andExpect(jsonPath("$.user").doesNotExist());
        mvc.perform(get("/api/admin/access")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/register").contentType("application/json").content("{}")).andExpect(status().isForbidden());
        mvc.perform(register(session, username, "khác")).andExpect(status().isBadRequest());
        mvc.perform(register(session, username.toUpperCase(java.util.Locale.ROOT), PASSWORD)).andExpect(status().isCreated());
        mvc.perform(register(session, username, PASSWORD)).andExpect(status().isConflict());
        assertThat(jdbc.queryForObject("SELECT password_hash FROM accounts WHERE username = ?", String.class, username))
                .hasSize(96).isNotEqualTo(PASSWORD);
        assertThat(jdbc.queryForObject("SELECT role FROM accounts WHERE username = ?", String.class, username)).isEqualTo("MEMBER");

        mvc.perform(login(session, username, "không đúng")).andExpect(status().isUnauthorized());
        String originalSessionId = session.getId();
        mvc.perform(login(session, username, PASSWORD)).andExpect(status().isOk()).andExpect(jsonPath("$.user.role").value("member"));
        assertThat(session.getId()).isNotEqualTo(originalSessionId);
        mvc.perform(get("/api/auth/session").session(session)).andExpect(jsonPath("$.user.username").value(username));
        mvc.perform(get("/api/admin/access").session(session)).andExpect(status().isForbidden());

        jdbc.update("UPDATE accounts SET role = 'ADMIN' WHERE username = ?", username);
        mvc.perform(get("/api/auth/session").session(session)).andExpect(jsonPath("$.user.role").value("admin"));
        mvc.perform(get("/api/admin/access").session(session)).andExpect(status().isOk());
        jdbc.update("UPDATE accounts SET role = 'MEMBER' WHERE username = ?", username);
        mvc.perform(get("/api/admin/access").session(session)).andExpect(status().isForbidden());
        mvc.perform(get("/api/auth/session").session(session)).andExpect(jsonPath("$.user.role").value("member"));

        mvc.perform(post("/api/auth/logout").session(session)).andExpect(status().isForbidden());
        mvc.perform(withCsrf(post("/api/auth/logout").session(session), session)).andExpect(status().isOk());
        assertThat(session.isInvalid()).isTrue();
        mvc.perform(get("/api/admin/access")).andExpect(status().isUnauthorized());
    }

    @Test
    void persistsVideoPermissionsAndUsesTheCurrentAccount() throws Exception {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        String adminName = "admin_" + suffix;
        String memberName = "member_" + suffix;
        MockHttpSession admin = new MockHttpSession();
        MockHttpSession member = new MockHttpSession();
        String accountPath = "/api/admin/accounts/" + memberName;
        String rolePath = "/api/admin/roles/student/video-access";
        boolean originalStudentAccess = jdbc.queryForObject(
                "SELECT can_watch FROM role_video_permissions WHERE role = 'STUDENT'", Boolean.class);
        try {
            mvc.perform(register(admin, adminName, PASSWORD)).andExpect(status().isCreated());
            mvc.perform(register(member, memberName, PASSWORD)).andExpect(status().isCreated());
            jdbc.update("UPDATE accounts SET role = 'ADMIN' WHERE username = ?", adminName);
            mvc.perform(login(admin, adminName, PASSWORD)).andExpect(status().isOk());
            mvc.perform(login(member, memberName, PASSWORD)).andExpect(status().isOk());

            mvc.perform(get("/api/lessons/access")).andExpect(status().isUnauthorized());
            mvc.perform(get("/api/lessons/access").param("username", adminName).session(member)).andExpect(status().isForbidden());
            mvc.perform(get("/api/admin/accounts").session(member)).andExpect(status().isForbidden());
            mvc.perform(update(member, accountPath, Map.of("role", "admin", "access", "allow"))).andExpect(status().isForbidden());
            mvc.perform(put(accountPath).session(admin).contentType("application/json").content("{}")).andExpect(status().isForbidden());
            mvc.perform(update(admin, accountPath, Map.of("role", "owner", "access", "allow"))).andExpect(status().isBadRequest());
            mvc.perform(update(admin, "/api/admin/accounts/missing_" + suffix, Map.of("role", "member", "access", "allow")))
                    .andExpect(status().isNotFound());

            mvc.perform(update(admin, rolePath, Map.of("canWatch", false))).andExpect(status().isOk());
            mvc.perform(update(admin, accountPath, Map.of("role", "student", "access", "allow"))).andExpect(status().isOk());
            mvc.perform(get("/api/auth/session").session(member)).andExpect(jsonPath("$.user.role").value("student"));
            mvc.perform(get("/api/lessons/access").session(member)).andExpect(status().isOk()).andExpect(jsonPath("$.canWatch").value(true));

            mvc.perform(update(admin, accountPath, Map.of("role", "student", "access", "deny"))).andExpect(status().isOk());
            mvc.perform(update(admin, rolePath, Map.of("canWatch", true))).andExpect(status().isOk());
            mvc.perform(get("/api/lessons/access").session(member)).andExpect(status().isForbidden());
            var dashboard = mvc.perform(get("/api/admin/accounts").session(admin)).andExpect(status().isOk())
                    .andReturn().getResponse().getContentAsString();
            var accounts = json.readValue(dashboard, VideoPermissions.Dashboard.class).accounts();
            assertThat(accounts).contains(new VideoPermissions.AccountAccess(memberName, "student", "deny", false));
            assertThat(dashboard).doesNotContain("password");

            mvc.perform(update(admin, accountPath, Map.of("role", "student", "access", "inherit"))).andExpect(status().isOk());
            mvc.perform(get("/api/lessons/access").session(member)).andExpect(status().isOk());
            mvc.perform(update(admin, rolePath, Map.of("canWatch", false))).andExpect(status().isOk());
            mvc.perform(get("/api/lessons/access").session(member)).andExpect(status().isForbidden());
            checkMediaAccess(admin, member, accountPath);
        } finally {
            jdbc.update("UPDATE role_video_permissions SET can_watch = ? WHERE role = 'STUDENT'", originalStudentAccess);
            jdbc.update("DELETE FROM accounts WHERE username IN (?, ?)", adminName, memberName);
        }
    }

    private void checkMediaAccess(MockHttpSession admin, MockHttpSession member, String accountPath) throws Exception {
        String videoPath = "/api/lessons/ets-2022-test-1-part-1/video";
        byte[] fixture = {1, 2, 3, 4, 5};
        Files.write(videoDirectory.resolve("ets-2022-test-1-part-1.mp4"), fixture);
        mvc.perform(head(videoPath)).andExpect(status().isUnauthorized());
        mvc.perform(get(videoPath).header("Range", "bytes=1-3")).andExpect(status().isUnauthorized());
        mvc.perform(head(videoPath).session(member)).andExpect(status().isForbidden());
        mvc.perform(get(videoPath).header("Range", "bytes=1-3").session(member)).andExpect(status().isForbidden());
        mvc.perform(update(admin, accountPath, Map.of("role", "student", "access", "allow"))).andExpect(status().isOk());
        mvc.perform(head(videoPath).session(member)).andExpect(status().isOk())
                .andExpect(content().contentType("video/mp4"));
        mvc.perform(get(videoPath).session(member)).andExpect(status().isOk())
                .andExpect(content().bytes(fixture));
        mvc.perform(get(videoPath).session(member).header("Range", "bytes=1-3"))
                .andExpect(status().isPartialContent()).andExpect(header().string("Content-Range", "bytes 1-3/5"))
                .andExpect(content().bytes(new byte[] {2, 3, 4}));
        var test1Parts = List.of("2", "3-phan-1", "3-phan-2", "4-phan-1", "4-phan-2", "5", "6",
                "7-phan-1", "7-phan-2", "7-phan-3", "7-phan-4", "7-phan-5");
        for (String part : test1Parts) {
            String lessonId = "ets-2022-test-1-part-" + part;
            Files.write(videoDirectory.resolve(lessonId + ".mp4"), fixture);
            mvc.perform(get("/api/lessons/" + lessonId + "/video").session(member).header("Range", "bytes=0-1"))
                    .andExpect(status().isPartialContent()).andExpect(content().bytes(new byte[] {1, 2}));
        }
        mvc.perform(get("/api/lessons/unknown/video").session(member)).andExpect(status().isNotFound());
        mvc.perform(update(admin, accountPath, Map.of("role", "student", "access", "deny"))).andExpect(status().isOk());
        mvc.perform(get(videoPath).session(member).header("Range", "bytes=1-3")).andExpect(status().isForbidden());
    }

    private MockHttpServletRequestBuilder update(MockHttpSession session, String path, Map<String, ?> body) throws Exception {
        return withCsrf(put(path).session(session).contentType("application/json")
                .content(json.writeValueAsString(body)), session);
    }

    private MockHttpServletRequestBuilder register(MockHttpSession session, String username, String confirmation) throws Exception {
        return withCsrf(post("/api/auth/register").session(session).contentType("application/json")
                .content(json.writeValueAsString(Map.of("username", username, "password", PASSWORD,
                        "confirmation", confirmation, "role", "ADMIN"))), session);
    }

    private MockHttpServletRequestBuilder login(MockHttpSession session, String username, String password) throws Exception {
        return withCsrf(post("/api/auth/login").session(session).contentType("application/x-www-form-urlencoded")
                .param("username", username).param("password", password), session);
    }

    private MockHttpServletRequestBuilder withCsrf(MockHttpServletRequestBuilder request, MockHttpSession session) throws Exception {
        String response = mvc.perform(get("/api/auth/csrf").session(session)).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        var token = json.readTree(response);
        return request.header(token.path("headerName").asText(), token.path("token").asText());
    }
}
