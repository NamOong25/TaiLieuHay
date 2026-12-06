package vn.tailieuhay;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;
import java.util.UUID;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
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

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        String testUrl = System.getenv("TAI_LIEU_HAY_TEST_DB_URL");
        boolean mariaDb = testUrl != null && !testUrl.isBlank();
        registry.add("spring.datasource.url", () -> mariaDb ? testUrl : "jdbc:h2:mem:account-tests;MODE=MariaDB;DB_CLOSE_DELAY=-1");
        registry.add("spring.datasource.username", () -> mariaDb ? System.getenv("TAI_LIEU_HAY_TEST_DB_USER") : "sa");
        registry.add("spring.datasource.password", () -> mariaDb ? System.getenv("TAI_LIEU_HAY_TEST_DB_PASSWORD") : "");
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
        mvc.perform(get("/api/admin/access").session(session)).andExpect(status().isForbidden());
        mvc.perform(login(session, username, PASSWORD)).andExpect(status().isOk()).andExpect(jsonPath("$.user.role").value("admin"));
        mvc.perform(get("/api/admin/access").session(session)).andExpect(status().isOk());
        jdbc.update("UPDATE accounts SET role = 'MEMBER' WHERE username = ?", username);
        mvc.perform(get("/api/admin/access").session(session)).andExpect(status().isForbidden());
        mvc.perform(get("/api/auth/session").session(session)).andExpect(jsonPath("$.user.role").value("member"));

        mvc.perform(post("/api/auth/logout").session(session)).andExpect(status().isForbidden());
        mvc.perform(withCsrf(post("/api/auth/logout").session(session), session)).andExpect(status().isOk());
        assertThat(session.isInvalid()).isTrue();
        mvc.perform(get("/api/admin/access")).andExpect(status().isUnauthorized());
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
