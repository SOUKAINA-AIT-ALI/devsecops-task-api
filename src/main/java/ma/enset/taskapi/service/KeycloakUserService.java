package ma.enset.taskapi.service;

import java.util.Locale;
import ma.enset.taskapi.model.AppUser;
import ma.enset.taskapi.repository.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class KeycloakUserService {
    private final AppUserRepository users;

    public KeycloakUserService(AppUserRepository users) {
        this.users = users;
    }

    @Transactional
    public AppUser resolve(Jwt jwt) {
        String subject = requiredClaim(jwt.getSubject(), "subject");
        String email = requiredClaim(jwt.getClaimAsString("email"), "email").toLowerCase(Locale.ROOT);
        boolean emailVerified = Boolean.TRUE.equals(jwt.getClaim("email_verified"));

        String fullName = jwt.getClaimAsString("name");
        if (fullName == null || fullName.isBlank()) {
            fullName = jwt.getClaimAsString("preferred_username");
        }
        if (fullName == null || fullName.isBlank()) {
            fullName = email;
        }
        if (email.length() > 190 || fullName.length() > 120) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Keycloak profile claims exceed supported limits");
        }
        String resolvedFullName = fullName;

        AppUser user = users.findByKeycloakSubject(subject).orElse(null);
        if (user != null && !user.getEmail().equalsIgnoreCase(email) && !emailVerified) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "A verified Keycloak email is required to change the account email");
        }
        if (user == null) {
            user = users.findByEmail(email).orElse(null);
            if (user != null && !emailVerified) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "A verified Keycloak email is required to link an existing account");
            }
            if (user == null) {
                user = new AppUser(resolvedFullName, email, "KEYCLOAK_MANAGED");
            } else if (user.getKeycloakSubject() != null && !user.getKeycloakSubject().equals(subject)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already linked to another Keycloak account");
            }
        }
        AppUser currentUser = user;
        users.findByEmail(email).filter(existing -> !existing.getId().equals(currentUser.getId())).ifPresent(existing -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already linked to another account");
        });
        user.setKeycloakSubject(subject);
        user.setEmail(email);
        user.setFullName(resolvedFullName);
        return users.save(user);
    }

    private String requiredClaim(String value, String claimName) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Required Keycloak claim is missing: " + claimName);
        }
        return value.trim();
    }
}