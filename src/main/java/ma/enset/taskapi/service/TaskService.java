package ma.enset.taskapi.service;
import java.util.List; import ma.enset.taskapi.exception.TaskNotFoundException; import ma.enset.taskapi.model.AppUser; import ma.enset.taskapi.model.Task; import ma.enset.taskapi.repository.TaskRepository; import org.springframework.stereotype.Service;
@Service public class TaskService { private final TaskRepository repo; public TaskService(TaskRepository repo){this.repo=repo;}
 public List<Task> findAll(AppUser owner){return repo.findAllByOwner(owner);} public Task findById(Long id,AppUser owner){return repo.findByIdAndOwner(id,owner).orElseThrow(()->new TaskNotFoundException(id));}
 public Task create(Task task,AppUser owner){task.setId(null);task.setOwner(owner);return repo.save(task);} public Task update(Long id,Task update,AppUser owner){Task current=findById(id,owner);current.setTitle(update.getTitle());current.setDescription(update.getDescription());current.setCompleted(update.isCompleted());current.setDeadline(update.getDeadline());return repo.save(current);} public void delete(Long id,AppUser owner){repo.delete(findById(id,owner));}
}
