package ma.enset.taskapi;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ma.enset.taskapi.model.AppUser;
import ma.enset.taskapi.repository.AppUserRepository;
import ma.enset.taskapi.repository.TaskRepository;
import ma.enset.taskapi.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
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

    @Autowired
    private JwtService jwtService;

    private String accessToken;

    @BeforeEach
    void clearDatabase() {
        taskRepository.deleteAll();
        userRepository.deleteAll();
        AppUser user = userRepository.save(new AppUser("Task Test", "task-test@example.com", "unused-password"));
        accessToken = jwtService.generate(user);
    }

    @Test
    void createsTask() throws Exception {
        mockMvc.perform(post("/api/tasks")
                        .header("Authorization", "Bearer " + accessToken)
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

        mockMvc.perform(get("/api/tasks").header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].deadline", is("2026-07-15")));
    }

    @Test
    void updatesAndReturnsTaskDeadline() throws Exception {
        mockMvc.perform(post("/api/tasks")
                        .header("Authorization", "Bearer " + accessToken)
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
                        .header("Authorization", "Bearer " + accessToken)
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

        mockMvc.perform(get("/api/tasks/" + taskId).header("Authorization", "Bearer " + accessToken))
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
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("task-test@example.com")));
    }

    @Test
    void rejectsBlankTitle() throws Exception {
        mockMvc.perform(post("/api/tasks")
                        .header("Authorization", "Bearer " + accessToken)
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
        mockMvc.perform(get("/api/tasks/999999").header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isNotFound());
    }
}
