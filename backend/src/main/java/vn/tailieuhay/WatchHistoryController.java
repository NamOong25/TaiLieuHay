package vn.tailieuhay;

import java.util.List;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
class WatchHistoryController {
    private static final Pattern ID = Pattern.compile("[a-z0-9-]{1,90}");
    private static final String OWN_PROGRESS = """
            SELECT p.lesson_id, p.course_id, p.position_seconds, p.completed, p.observed_at
            FROM watch_progress p JOIN accounts a ON a.id = p.account_id
            WHERE a.username = ?
            """;
    private static final RowMapper<Progress> PROGRESS = (row, index) -> new Progress(
            row.getString("lesson_id"), row.getString("course_id"), row.getInt("position_seconds"),
            row.getBoolean("completed"), row.getLong("observed_at"));
    private final JdbcTemplate jdbc;
    private final LessonVideoController videos;

    WatchHistoryController(JdbcTemplate jdbc, LessonVideoController videos) {
        this.jdbc = jdbc;
        this.videos = videos;
    }

    @GetMapping("/api/me/watch-history")
    History history(Authentication account, @RequestParam(required = false) String lesson) {
        String username = account.getName();
        List<Progress> recent = jdbc.query(OWN_PROGRESS + "ORDER BY p.observed_at DESC, p.lesson_id LIMIT 20", PROGRESS, username);
        Progress current = lesson == null ? null : recent.stream().filter(entry -> entry.lessonId().equals(lesson)).findFirst()
                .orElseGet(() -> find(username, lesson));
        return new History(recent, current, System.currentTimeMillis());
    }

    @PutMapping("/api/lessons/{lesson}/progress")
    Progress save(Authentication account, @PathVariable String lesson, @RequestBody Update update) {
        if (!videos.canTrackProgress(lesson)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        long now = System.currentTimeMillis();
        if (update.courseId() == null || !ID.matcher(update.courseId()).matches() || update.positionSeconds() == null
                || update.positionSeconds() < 0 || update.positionSeconds() > 86_400 || update.completed() == null
                || update.observedAt() == null || update.observedAt() < now - 86_400_000L || update.observedAt() > now + 60_000L) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        String username = account.getName();
        long observedAt = Math.min(update.observedAt(), now);
        jdbc.update("""
                INSERT INTO watch_progress (account_id, lesson_id, course_id, position_seconds, completed, observed_at)
                SELECT id, ?, ?, ?, ?, ? FROM accounts WHERE username = ?
                ON DUPLICATE KEY UPDATE
                  course_id = CASE WHEN VALUES(observed_at) >= observed_at THEN VALUES(course_id) ELSE course_id END,
                  position_seconds = CASE WHEN VALUES(observed_at) >= observed_at THEN VALUES(position_seconds) ELSE position_seconds END,
                  completed = CASE WHEN VALUES(observed_at) >= observed_at THEN VALUES(completed) ELSE completed END,
                  observed_at = GREATEST(observed_at, VALUES(observed_at))
                """, lesson, update.courseId(), update.positionSeconds(), update.completed(), observedAt, username);
        return find(username, lesson);
    }

    private Progress find(String username, String lesson) {
        return jdbc.query(OWN_PROGRESS + "AND p.lesson_id = ?", PROGRESS, username, lesson).stream().findFirst().orElse(null);
    }

    record Progress(String lessonId, String courseId, int positionSeconds, boolean completed, long observedAt) {}
    private record History(List<Progress> recent, Progress current, long serverTime) {}
    private record Update(String courseId, Integer positionSeconds, Boolean completed, Long observedAt) {}
}
