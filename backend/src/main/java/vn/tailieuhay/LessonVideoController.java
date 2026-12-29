package vn.tailieuhay;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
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
    private static final Pattern YOUTUBE_ID = Pattern.compile("[A-Za-z0-9_-]{11}");
    private static final Map<String, String> VIDEO_FILE_ALIASES = Map.of(
            "ets-2022-test-7-part-5-phan-1", "chien-thuat-part-5-bai-28",
            "ets-2022-test-2-part-3-phan-1", "chien-thuat-part-3-bai-26",
            "ets-2022-test-2-part-4", "chien-thuat-part-4-bai-27");
    private static final Set<String> VIDEO_IDS = Set.of(
            "ets-2022-test-10-part-1-2",
            "ets-2022-test-10-part-3-phan-1",
            "ets-2022-test-10-part-3-phan-2",
            "ets-2022-test-10-part-4-phan-1",
            "ets-2022-test-10-part-5",
            "ets-2022-test-10-part-6",
            "ets-2022-test-10-part-7-phan-1",
            "ets-2022-test-10-part-7-phan-2",
            "ets-2022-test-10-part-7-phan-3",
            "ets-2022-test-9-part-1",
            "ets-2022-test-9-part-2",
            "ets-2022-test-9-part-3-phan-1",
            "ets-2022-test-9-part-3-phan-2",
            "ets-2022-test-9-part-4",
            "ets-2022-test-9-part-5",
            "ets-2022-test-9-part-6",
            "ets-2022-test-9-part-7-phan-1",
            "ets-2022-test-9-part-7-phan-2",
            "ets-2022-test-9-part-7-phan-3",
            "ets-2022-test-8-part-1-2",
            "ets-2022-test-8-part-3-phan-1",
            "ets-2022-test-8-part-3-phan-2",
            "ets-2022-test-8-part-4-phan-1",
            "ets-2022-test-8-part-4-phan-2",
            "ets-2022-test-8-part-5-phan-1",
            "ets-2022-test-8-part-5-phan-2",
            "ets-2022-test-8-part-6",
            "ets-2022-test-8-part-7-phan-1",
            "ets-2022-test-8-part-7-phan-2",
            "ets-2022-test-8-part-7-phan-3",
            "ets-2022-test-8-part-7-phan-4",
            "ets-2022-test-7-part-1-2",
            "ets-2022-test-7-part-3-phan-1",
            "ets-2022-test-7-part-3-phan-2",
            "ets-2022-test-7-part-4-phan-1",
            "ets-2022-test-7-part-4-phan-2",
            "ets-2022-test-7-part-5-phan-1",
            "ets-2022-test-7-part-5-phan-2",
            "ets-2022-test-7-part-6",
            "ets-2022-test-7-part-7-phan-1",
            "ets-2022-test-7-part-7-phan-2",
            "ets-2022-test-7-part-7-phan-3",
            "ets-2022-test-7-part-7-phan-4",
            "ets-2022-test-6-part-1",
            "ets-2022-test-6-part-2",
            "ets-2022-test-6-part-3-phan-1",
            "ets-2022-test-6-part-3-phan-2",
            "ets-2022-test-6-part-4",
            "ets-2022-test-6-part-5",
            "ets-2022-test-6-part-6",
            "ets-2022-test-6-part-7-phan-1",
            "ets-2022-test-6-part-7-phan-2",
            "ets-2022-test-6-part-7-phan-3",
            "ets-2022-test-5-part-1",
            "ets-2022-test-5-part-2",
            "ets-2022-test-5-part-3-phan-1",
            "ets-2022-test-5-part-3-phan-2",
            "ets-2022-test-5-part-4-phan-1",
            "ets-2022-test-5-part-4-phan-2",
            "ets-2022-test-5-part-5",
            "ets-2022-test-5-part-6",
            "ets-2022-test-5-part-7-phan-1",
            "ets-2022-test-5-part-7-phan-2",
            "ets-2022-test-5-part-7-phan-3",
            "ets-2022-test-5-part-7-phan-4",
            "ets-2022-test-5-part-7-phan-5",
            "ets-2022-test-4-part-1",
            "ets-2022-test-4-part-2",
            "ets-2022-test-4-part-3-phan-1",
            "ets-2022-test-4-part-3-phan-2",
            "ets-2022-test-4-part-4-phan-1",
            "ets-2022-test-4-part-4-phan-2",
            "ets-2022-test-4-part-5",
            "ets-2022-test-4-part-6",
            "ets-2022-test-4-part-7-phan-1",
            "ets-2022-test-4-part-7-phan-2",
            "ets-2022-test-4-part-7-phan-3",
            "ets-2022-test-4-part-7-phan-4",
            "ets-2022-test-3-part-1-2",
            "ets-2022-test-3-part-3-phan-1",
            "ets-2022-test-3-part-3-phan-2",
            "ets-2022-test-3-part-4-phan-1",
            "ets-2022-test-3-part-5",
            "ets-2022-test-3-part-6",
            "ets-2022-test-3-part-7-phan-1",
            "ets-2022-test-3-part-7-phan-2",
            "ets-2022-test-3-part-7-phan-3",
            "ets-2022-test-3-part-7-phan-4",
            "ets-2022-test-2-part-1-2",
            "ets-2022-test-2-part-3-phan-1",
            "ets-2022-test-2-part-3-phan-2",
            "ets-2022-test-2-part-4",
            "ets-2022-test-2-part-5",
            "ets-2022-test-2-part-6",
            "ets-2022-test-2-part-7-phan-1",
            "ets-2022-test-2-part-7-phan-2",
            "ets-2022-test-2-part-7-phan-3",
            "ets-2022-test-2-part-7-phan-4",
            "chien-thuat-part-1-bai-18",
            "chien-thuat-part-2-bai-19",
            "chien-thuat-part-2-bai-21",
            "chien-thuat-part-2-bai-21-1",
            "chien-thuat-part-2-bai-22",
            "chien-thuat-part-2-bai-23",
            "chien-thuat-part-2-bai-24",
            "chien-thuat-part-2-bai-25",
            "chien-thuat-part-3-bai-26",
            "chien-thuat-part-4-bai-27",
            "chien-thuat-part-5-bai-28",
            "chien-thuat-part-6-bai-29",
            "chien-thuat-part-7-bai-30",
            "chien-thuat-part-7-bai-31",
            "chien-thuat-part-7-bai-32",
            "chien-thuat-part-7-bai-33",
            "on-ngu-phap-bai-4",
            "on-ngu-phap-bai-5",
            "on-ngu-phap-bai-6",
            "on-ngu-phap-bai-7",
            "on-ngu-phap-bai-8",
            "on-ngu-phap-bai-8-1",
            "on-ngu-phap-bai-9",
            "on-ngu-phap-bai-10",
            "on-ngu-phap-bai-11",
            "on-ngu-phap-bai-12",
            "on-ngu-phap-bai-13",
            "on-ngu-phap-bai-14",
            "on-ngu-phap-bai-15",
            "on-ngu-phap-bai-16",
            "on-ngu-phap-bai-17",
            "ets-2022-test-1-part-1",
            "ets-2022-test-1-part-2",
            "ets-2022-test-1-part-3-phan-1",
            "ets-2022-test-1-part-3-phan-2",
            "ets-2022-test-1-part-4-phan-1",
            "ets-2022-test-1-part-4-phan-2",
            "ets-2022-test-1-part-5",
            "ets-2022-test-1-part-6",
            "ets-2022-test-1-part-7-phan-1",
            "ets-2022-test-1-part-7-phan-2",
            "ets-2022-test-1-part-7-phan-3",
            "ets-2022-test-1-part-7-phan-4",
            "ets-2022-test-1-part-7-phan-5");
    private final Path videoDirectory;
    private final Map<String, String> youtubeIds;

    LessonVideoController(@Value("${tailieuhay.video-directory:../.data/videos}") String videoDirectory,
                          @Value("${TAI_LIEU_HAY_YOUTUBE_LESSON_IDS:}") String youtubeConfig, ObjectMapper json) {
        this.videoDirectory = Path.of(videoDirectory).toAbsolutePath().normalize();
        this.youtubeIds = readYouTubeIds(youtubeConfig, json);
    }

    @GetMapping("/api/lessons/{lessonId}/playback")
    ResponseEntity<Playback> playback(@PathVariable String lessonId) {
        String youtubeId = youtubeIds.get(lessonId);
        if (youtubeId != null) return playbackResponse(new Playback("youtube", youtubeId));
        if (!localVideoAvailable(lessonId)) return ResponseEntity.notFound().cacheControl(CacheControl.noStore()).build();
        return playbackResponse(new Playback("local", null));
    }

    private static ResponseEntity<Playback> playbackResponse(Playback playback) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore().cachePrivate()).body(playback);
    }

    private static Map<String, String> readYouTubeIds(String config, ObjectMapper json) {
        if (config.isBlank()) return Map.of();
        try {
            Map<String, String> ids = json.readValue(config, new TypeReference<>() {});
            if (ids != null && ids.values().stream().allMatch(id -> id != null && YOUTUBE_ID.matcher(id).matches())) {
                return Map.copyOf(ids);
            }
        } catch (JsonProcessingException ignored) {
            // Keep the private configuration value out of startup logs.
        }
        throw new IllegalStateException("TAI_LIEU_HAY_YOUTUBE_LESSON_IDS must be a JSON object containing valid YouTube IDs.");
    }

    @GetMapping("/api/lessons/{lessonId}/video")
    ResponseEntity<Resource> video(@PathVariable String lessonId) {
        if (!localVideoAvailable(lessonId)) return ResponseEntity.notFound().build();
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).contentType(VIDEO_MP4)
                .body(new FileSystemResource(videoPath(lessonId)));
    }

    boolean canTrackProgress(String lessonId) {
        return youtubeIds.containsKey(lessonId) || localVideoAvailable(lessonId);
    }

    private boolean localVideoAvailable(String lessonId) {
        if (!VIDEO_IDS.contains(lessonId)) return false;
        Path video = videoPath(lessonId);
        return Files.isRegularFile(video) && Files.isReadable(video);
    }

    private Path videoPath(String lessonId) {
        return videoDirectory.resolve(VIDEO_FILE_ALIASES.getOrDefault(lessonId, lessonId) + ".mp4");
    }

    record Playback(String type, String videoId) {}
}
