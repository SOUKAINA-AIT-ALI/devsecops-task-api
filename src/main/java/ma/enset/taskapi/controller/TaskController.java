package ma.enset.taskapi.controller;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import ma.enset.taskapi.model.AppUser;
import ma.enset.taskapi.model.Task;
import ma.enset.taskapi.service.KeycloakUserService;
import ma.enset.taskapi.service.TaskService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    private final TaskService service;
    private final KeycloakUserService users;

    public TaskController(TaskService service, KeycloakUserService users) {
        this.service = service;
        this.users = users;
    }

    @GetMapping
    public List<Task> findAll(@AuthenticationPrincipal Jwt jwt) {
        return service.findAll(users.resolve(jwt));
    }

    @GetMapping("/{id}")
    public Task findById(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        return service.findById(id, users.resolve(jwt));
    }

    @PostMapping
    public ResponseEntity<Task> create(@Valid @RequestBody Task task, @AuthenticationPrincipal Jwt jwt) {
        AppUser user = users.resolve(jwt);
        Task created = service.create(task, user);
        return ResponseEntity.created(URI.create("/api/tasks/" + created.getId())).body(created);
    }

    @PutMapping("/{id}")
    public Task update(@PathVariable Long id, @Valid @RequestBody Task task, @AuthenticationPrincipal Jwt jwt) {
        return service.update(id, task, users.resolve(jwt));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        service.delete(id, users.resolve(jwt));
        return ResponseEntity.noContent().build();
    }
}
