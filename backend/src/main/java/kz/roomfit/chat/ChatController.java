package kz.roomfit.chat;

import kz.roomfit.user.CurrentUser;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Simple REST chat; the app polls for new messages with {@code afterId}. */
@RestController
@RequestMapping("/api/conversations")
public class ChatController {

    private final ChatService chat;
    private final CurrentUser currentUser;

    public ChatController(ChatService chat, CurrentUser currentUser) {
        this.chat = chat;
        this.currentUser = currentUser;
    }

    public record SendRequest(String text) {}

    @GetMapping
    public List<ChatService.ConversationSummary> list(@AuthenticationPrincipal Jwt jwt) {
        return chat.list(currentUser.load(jwt));
    }

    @GetMapping("/{id}")
    public ChatService.ConversationDetail detail(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return chat.detail(currentUser.load(jwt), id);
    }

    @GetMapping("/{id}/messages")
    public List<ChatService.MessageView> messages(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
                                                  @RequestParam(defaultValue = "0") long afterId) {
        return chat.messages(currentUser.load(jwt), id, afterId);
    }

    @PostMapping("/{id}/messages")
    public ChatService.MessageView send(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
                                        @RequestBody SendRequest req) {
        return chat.send(currentUser.load(jwt), id, req.text());
    }
}
