package vn.tailieuhay;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
class LessonVideoController {
    private static final MediaType VIDEO_MP4 = MediaType.parseMediaType("video/mp4");
    private static final Map<String, String> VIDEO_FILES = Map.of(
            "ets-2022-test-1-part-1", "ets-2022-test-1-part-1.mp4");
    private final Path videoDirectory;

    LessonVideoController(@Value("${tailieuhay.video-directory:../.data/videos}") String videoDirectory) {
        this.videoDirectory = Path.of(videoDirectory).toAbsolutePath().normalize();
    }

    @GetMapping("/api/lessons/{lessonId}/video")
    ResponseEntity<Resource> video(@PathVariable String lessonId) {
        String filename = VIDEO_FILES.get(lessonId);
        if (filename == null) return ResponseEntity.notFound().build();

        Path video = videoDirectory.resolve(filename);
        if (!Files.isRegularFile(video) || !Files.isReadable(video)) return ResponseEntity.notFound().build();

        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).contentType(VIDEO_MP4)
                .body(new FileSystemResource(video));
    }
}
