package com.ach.project.service.security;

import com.nimbusds.jose.*;
import com.nimbusds.jose.crypto.*;
import com.nimbusds.jwt.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.Date;

@Service
public class JweService {

    private final SecretKey encryptionKey;
    private final long expirationMs;

    public JweService(
            @Value("${jwe.secret-key:}") String configuredKey,
            @Value("${jwe.expiration-ms:86400000}") long expirationMs) {
        this.expirationMs = expirationMs;

        if (configuredKey != null && !configuredKey.isBlank()) {
            byte[] decoded = Base64.getDecoder().decode(configuredKey);
            this.encryptionKey = new SecretKeySpec(decoded, "AES");
        } else {
            try {
                KeyGenerator keyGen = KeyGenerator.getInstance("AES");
                keyGen.init(256);
                this.encryptionKey = keyGen.generateKey();
                String encoded = Base64.getEncoder().encodeToString(this.encryptionKey.getEncoded());
                System.out.println("[JWE] Generated encryption key (add to application.properties): jwe.secret-key=" + encoded);
            } catch (NoSuchAlgorithmException e) {
                throw new RuntimeException("Failed to generate AES key", e);
            }
        }
    }

    public String generateToken(String email, String role, Long employeeId) {
        try {
            Date now = new Date();
            Date expiry = new Date(now.getTime() + expirationMs);

            JWTClaimsSet claims = new JWTClaimsSet.Builder()
                    .subject(email)
                    .claim("role", role)
                    .claim("employeeId", employeeId)
                    .issuer("asset-complaint-hub")
                    .issueTime(now)
                    .expirationTime(expiry)
                    .build();

            JWEHeader header = new JWEHeader.Builder(JWEAlgorithm.A256KW, EncryptionMethod.A256GCM)
                    .contentType("JWT")
                    .build();

            EncryptedJWT jwt = new EncryptedJWT(header, claims);
            jwt.encrypt(new AESEncrypter(encryptionKey));

            return jwt.serialize();
        } catch (JOSEException e) {
            throw new RuntimeException("Failed to generate JWE token", e);
        }
    }

    public JWTClaimsSet validateToken(String token) {
        try {
            EncryptedJWT jwt = EncryptedJWT.parse(token);
            jwt.decrypt(new AESDecrypter(encryptionKey));

            JWTClaimsSet claims = jwt.getJWTClaimsSet();

            if (claims.getExpirationTime() != null && claims.getExpirationTime().before(new Date())) {
                return null;
            }

            return claims;
        } catch (Exception e) {
            return null;
        }
    }

    public String getEmailFromToken(String token) {
        JWTClaimsSet claims = validateToken(token);
        return claims != null ? claims.getSubject() : null;
    }

    public String getRoleFromToken(String token) {
        JWTClaimsSet claims = validateToken(token);
        if (claims == null) return null;
        try {
            return claims.getStringClaim("role");
        } catch (Exception e) {
            return null;
        }
    }

    public Long getEmployeeIdFromToken(String token) {
        JWTClaimsSet claims = validateToken(token);
        if (claims == null) return null;
        try {
            return claims.getLongClaim("employeeId");
        } catch (Exception e) {
            return null;
        }
    }
}
