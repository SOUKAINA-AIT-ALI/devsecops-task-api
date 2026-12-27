package ma.enset.taskapi;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/** Temporary insecure example used to verify the Semgrep security gate. */
final class SecurityGateDemo {
    private SecurityGateDemo() {
    }

    static byte[] insecureHash(String value) throws NoSuchAlgorithmException {
        return MessageDigest.getInstance("MD5")
                .digest(value.getBytes(StandardCharsets.UTF_8));
    }
}
