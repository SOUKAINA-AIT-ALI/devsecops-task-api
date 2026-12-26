package ma.enset.taskapi.service;

import java.util.List;

import ma.enset.taskapi.exception.TaskNotFoundException;
import ma.enset.taskapi.model.Task;
import ma.enset.taskapi.repository.TaskRepository;
import org.springframework.stereotype.Service;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<Task> findAll() {
        return taskRepository.findAll();
    }

    public Task findById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException(id));
    }

    public Task create(Task task) {
        task.setId(null);
        return taskRepository.save(task);
    }

    public Task update(Long id, Task update) {
        Task existing = findById(id);
        existing.setTitle(update.getTitle());
        existing.setDescription(update.getDescription());
        existing.setCompleted(update.isCompleted());
        return taskRepository.save(existing);
    }

    public void delete(Long id) {
        Task existing = findById(id);
        taskRepository.delete(existing);
    }
}
