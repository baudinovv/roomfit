package kz.roomfit.auth;

import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

/**
 * Universities whose e-mail domains count as proof of being a student.
 * Subdomains are accepted too (e.g. {@code stud.kaznu.kz}).
 * Students without a university e-mail need the alternative verification (student ID review),
 * which is a manual process outside this MVP.
 */
@Component
public class UniversityDirectory {

    private static final Map<String, String> DOMAINS = new LinkedHashMap<>();

    static {
        DOMAINS.put("kbtu.kz", "KBTU");
        DOMAINS.put("sdu.edu.kz", "SDU");
        DOMAINS.put("kaznu.kz", "KazNU");
        DOMAINS.put("satbayev.university", "Satbayev University");
        DOMAINS.put("almau.edu.kz", "AlmaU");
        DOMAINS.put("iitu.edu.kz", "IITU");
        DOMAINS.put("narxoz.kz", "Narxoz");
        DOMAINS.put("kimep.kz", "KIMEP");
        DOMAINS.put("aues.kz", "AUES");
        DOMAINS.put("kaznmu.kz", "KazNMU");
        DOMAINS.put("kaznpu.kz", "KazNPU");
        DOMAINS.put("turan-edu.kz", "Turan University");
    }

    public Optional<String> universityFor(String email) {
        int at = email.lastIndexOf('@');
        if (at < 0) return Optional.empty();
        String domain = email.substring(at + 1).toLowerCase();
        for (var e : DOMAINS.entrySet()) {
            if (domain.equals(e.getKey()) || domain.endsWith("." + e.getKey())) {
                return Optional.of(e.getValue());
            }
        }
        return Optional.empty();
    }

    public Map<String, String> all() {
        return Map.copyOf(DOMAINS);
    }
}
