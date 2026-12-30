package ma.enset.taskapi.model;

import jakarta.persistence.*;
import java.util.Collection;
import java.util.List;
import java.util.Locale;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

@Entity
@Table(name = "app_users", uniqueConstraints = @UniqueConstraint(columnNames = "email"))
public class AppUser implements UserDetails {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 120) private String fullName;
    @Column(nullable = false, unique = true, length = 190) private String email;
    @Column(nullable = false) private String password;
    @Column(nullable = false, length = 20) private String role = "USER";
    @Column(unique = true, length = 255) private String keycloakSubject;
    protected AppUser() {}
    public AppUser(String fullName, String email, String password) { this.fullName=fullName; this.email=email.toLowerCase(Locale.ROOT); this.password=password; }
    public Long getId(){return id;} public String getFullName(){return fullName;} public String getEmail(){return email;}
    public String getKeycloakSubject(){return keycloakSubject;}
    public void setFullName(String fullName){this.fullName=fullName;}
    public void setEmail(String email){this.email=email.toLowerCase(Locale.ROOT);}
    public void setKeycloakSubject(String keycloakSubject){this.keycloakSubject=keycloakSubject;}
    @Override public String getUsername(){return email;} @Override public String getPassword(){return password;}
    @Override public Collection<? extends GrantedAuthority> getAuthorities(){return List.of(new SimpleGrantedAuthority("ROLE_"+role));}
    @Override public boolean isAccountNonExpired(){return true;} @Override public boolean isAccountNonLocked(){return true;}
    @Override public boolean isCredentialsNonExpired(){return true;} @Override public boolean isEnabled(){return true;}
}
