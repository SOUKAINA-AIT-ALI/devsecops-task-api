package ma.enset.taskapi.service;

import ma.enset.taskapi.dto.AuthDtos.*;
import ma.enset.taskapi.model.AppUser;
import ma.enset.taskapi.repository.AppUserRepository;
import ma.enset.taskapi.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service; import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.core.AuthenticationException;
@Service public class AuthService {
 private final AppUserRepository users; private final PasswordEncoder encoder; private final AuthenticationManager manager; private final JwtService jwt; private final long expiry;
 public AuthService(AppUserRepository users,PasswordEncoder encoder,AuthenticationManager manager,JwtService jwt,@Value("${app.jwt.expiration-ms:3600000}")long expiry){this.users=users;this.encoder=encoder;this.manager=manager;this.jwt=jwt;this.expiry=expiry;}
 public AuthResponse register(RegisterRequest r){String email=r.email().trim().toLowerCase();if(users.existsByEmail(email))throw new ResponseStatusException(HttpStatus.CONFLICT,"An account with this email already exists");AppUser user=users.save(new AppUser(r.fullName().trim(),email,encoder.encode(r.password())));return response(user);}
 public AuthResponse login(LoginRequest r){try{manager.authenticate(new UsernamePasswordAuthenticationToken(r.email().trim().toLowerCase(),r.password()));}catch(AuthenticationException ex){throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password");}return users.findByEmail(r.email().trim().toLowerCase()).map(this::response).orElseThrow();}
 private AuthResponse response(AppUser u){return new AuthResponse(jwt.generate(u),"Bearer",expiry,new UserProfile(u.getId(),u.getFullName(),u.getEmail(),u.getAuthorities().iterator().next().getAuthority()));}
}
