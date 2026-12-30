package ma.enset.taskapi.repository;
import java.util.List; import java.util.Optional;
import ma.enset.taskapi.model.AppUser; import ma.enset.taskapi.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
public interface TaskRepository extends JpaRepository<Task, Long> { List<Task> findAllByOwner(AppUser owner); Optional<Task> findByIdAndOwner(Long id, AppUser owner); }
