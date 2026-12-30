package ma.enset.taskapi.repository;
import java.util.Optional;
import ma.enset.taskapi.model.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
public interface AppUserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByEmail(String email);
    Optional<AppUser> findByKeycloakSubject(String keycloakSubject);
    boolean existsByEmail(String email);
}
