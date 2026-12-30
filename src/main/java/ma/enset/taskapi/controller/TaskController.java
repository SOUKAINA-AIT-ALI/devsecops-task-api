package ma.enset.taskapi.controller;
import java.net.URI; import java.util.List; import jakarta.validation.Valid; import ma.enset.taskapi.model.AppUser; import ma.enset.taskapi.model.Task; import ma.enset.taskapi.service.TaskService; import org.springframework.http.ResponseEntity; import org.springframework.security.core.annotation.AuthenticationPrincipal; import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/tasks") public class TaskController { private final TaskService service; public TaskController(TaskService service){this.service=service;}
 @GetMapping public List<Task> findAll(@AuthenticationPrincipal AppUser user){return service.findAll(user);} @GetMapping("/{id}") public Task findById(@PathVariable Long id,@AuthenticationPrincipal AppUser user){return service.findById(id,user);}
 @PostMapping public ResponseEntity<Task> create(@Valid @RequestBody Task task,@AuthenticationPrincipal AppUser user){Task created=service.create(task,user);return ResponseEntity.created(URI.create("/api/tasks/"+created.getId())).body(created);}
 @PutMapping("/{id}") public Task update(@PathVariable Long id,@Valid @RequestBody Task task,@AuthenticationPrincipal AppUser user){return service.update(id,task,user);}
 @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id,@AuthenticationPrincipal AppUser user){service.delete(id,user);return ResponseEntity.noContent().build();}
}
