package ma.enset.taskapi;

import static org.hamcrest.Matchers.is;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ma.enset.taskapi.model.AppUser;
import ma.enset.taskapi.repository.AppUserRepository;
import ma.enset.taskapi.repository.TaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.JwtRequestPostProcessor;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class TaskControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private AppUserRepository userRepository;

    @BeforeEach
    void clearDatabase() {
        taskRepository.deleteAll();
        userRepository.deleteAll();
    }

    private JwtRequestPostProcessor keycloakJwt(String subject, String email) {
        return jwt().jwt(token -> token
                .subject(subject)
                .issuer("http://localhost:8081/realms/taskflow")
                .claim("email", email)
                .claim("email_verified", true)
                .claim("name", "Task Test"));
    }

    @Test
    void createsTask() throws Exception {
        mockMvc.perform(post("/api/tasks")
                        .with(keycloakJwt("task-user", "task-test@example.com"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Prepare project",
                                  "description": "Check the REST API",
                                  "completed": false,
                                  "deadline": "2026-07-15"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title", is("Prepare project")))
                .andExpect(jsonPath("$.completed", is(false)))
                .andExpect(jsonPath("$.deadline", is("2026-07-15")));

        mockMvc.perform(get("/api/tasks").with(keycloakJwt("task-user", "task-test@example.com")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].deadline", is("2026-07-15")));
    }

    @Test
    void updatesAndReturnsTaskDeadline() throws Exception {
        mockMvc.perform(post("/api/tasks")
                        .with(keycloakJwt("task-user", "task-test@example.com"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Prepare project",
                                  "description": "Check the REST API",
                                  "completed": false,
                                  "deadline": "2026-07-15"
                                }
                                """))
                .andExpect(status().isCreated());

        Long taskId = taskRepository.findAll().get(0).getId();
        mockMvc.perform(put("/api/tasks/" + taskId)
                        .with(keycloakJwt("task-user", "task-test@example.com"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Prepare project",
                                  "description": "Check the REST API",
                                  "completed": false,
                                  "deadline": "2026-08-20"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deadline", is("2026-08-20")));

        mockMvc.perform(get("/api/tasks/" + taskId).with(keycloakJwt("task-user", "task-test@example.com")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deadline", is("2026-08-20")));
    }

    @Test
    void rejectsUnauthenticatedCurrentUserRequest() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsInvalidTokenForCurrentUserRequest() throws Exception {
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer invalid-token"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void returnsAuthenticatedCurrentUser() throws Exception {
        mockMvc.perform(get("/api/auth/me").with(keycloakJwt("task-user", "task-test@example.com")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("task-test@example.com")));
    }

    @Test
    void linksVerifiedKeycloakIdentityToExistingAccount() throws Exception {
        AppUser existingUser = userRepository.save(new AppUser("Legacy User", "task-test@example.com", "legacy-password"));

        mockMvc.perform(get("/api/auth/me").with(keycloakJwt("task-user", "task-test@example.com")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(existingUser.getId().intValue())));

        assertEquals("task-user", userRepository.findByEmail("task-test@example.com").orElseThrow().getKeycloakSubject());
    }

    @Test
    void rejectsUnverifiedKeycloakEmail() throws Exception {
        userRepository.save(new AppUser("Legacy User", "unverified@example.com", "legacy-password"));
        mockMvc.perform(get("/api/auth/me").with(jwt().jwt(token -> token
                        .subject("unverified-user")
                        .claim("email", "unverified@example.com")
                        .claim("email_verified", false))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void keepsTasksIsolatedBetweenKeycloakUsers() throws Exception {
        mockMvc.perform(post("/api/tasks")
                        .with(keycloakJwt("task-user-a", "a@example.com"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Private task",
                                  "description": "Only for user A",
                                  "completed": false
                                }
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/tasks").with(keycloakJwt("task-user-b", "b@example.com")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", org.hamcrest.Matchers.hasSize(0)));
    }

    @Test
    void rejectsBlankTitle() throws Exception {
        mockMvc.perform(post("/api/tasks")
                        .with(keycloakJwt("task-user", "task-test@example.com"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "   ",
                                  "description": "Title must not be blank",
                                  "completed": false
                                }
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void returnsNotFoundForMissingTask() throws Exception {
        mockMvc.perform(get("/api/tasks/999999").with(keycloakJwt("task-user", "task-test@example.com")))
                .andExpect(status().isNotFound());
    }
}
