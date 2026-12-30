package ma.enset.taskapi.controller;

import ma.enset.taskapi.dto.AuthDtos.UserProfile;
import ma.enset.taskapi.model.AppUser;
import ma.enset.taskapi.service.KeycloakUserService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final KeycloakUserService users;

    public AuthController(KeycloakUserService users) {
        this.users = users;
    }

    @GetMapping("/me")
    public UserProfile me(@AuthenticationPrincipal Jwt jwt) {
        AppUser user = users.resolve(jwt);
        return new UserProfile(user.getId(), user.getFullName(), user.getEmail(), user.getAuthorities().iterator().next().getAuthority());
    }
}
