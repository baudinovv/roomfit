package kz.roomfit.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties("roomfit")
public record RoomfitProperties(
        boolean devMode,
        String jwtSecret,
        int tokenTtlDays,
        String uploadDir,
        boolean mailEnabled,
        String mailFrom,
        List<String> adminEmails
) {
    public RoomfitProperties {
        if (jwtSecret == null || jwtSecret.length() < 32) {
            throw new IllegalArgumentException("roomfit.jwt-secret must be at least 32 characters");
        }
        if (tokenTtlDays <= 0) tokenTtlDays = 30;
        if (uploadDir == null || uploadDir.isBlank()) uploadDir = "./uploads";
        adminEmails = adminEmails == null ? List.of()
                : adminEmails.stream().map(String::trim).map(String::toLowerCase).filter(s -> !s.isEmpty()).toList();
    }

    public boolean isAdmin(String email) {
        return adminEmails.contains(email.toLowerCase());
    }
}
