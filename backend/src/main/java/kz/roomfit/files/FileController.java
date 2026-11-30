package kz.roomfit.files;

import kz.roomfit.common.ApiException;
import kz.roomfit.config.RoomfitProperties;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;

/** Photo uploads for listings and profiles. Files are served from /files/** (see WebConfig). */
@RestController
public class FileController {

    private static final Map<String, String> ALLOWED = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp",
            "image/heic", ".heic");

    private final Path dir;

    public FileController(RoomfitProperties props) {
        this.dir = Path.of(props.uploadDir()).toAbsolutePath().normalize();
    }

    @PostMapping("/api/files")
    public Map<String, String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        String ext = ALLOWED.get(file.getContentType());
        if (ext == null || file.isEmpty()) {
            throw ApiException.badRequest("BAD_FILE", "Only JPEG, PNG, WebP or HEIC images");
        }
        Files.createDirectories(dir);
        String name = UUID.randomUUID() + ext;
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, dir.resolve(name));
        }
        return Map.of("url", "/files/" + name);
    }
}
