package kz.roomfit.auth;

import kz.roomfit.config.RoomfitProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

/** Sends the verification code by e-mail when mail is configured, otherwise logs it (dev). */
@Component
public class CodeSender {

    private static final Logger log = LoggerFactory.getLogger(CodeSender.class);

    private final RoomfitProperties props;
    private final ObjectProvider<JavaMailSender> mailSender;

    public CodeSender(RoomfitProperties props, ObjectProvider<JavaMailSender> mailSender) {
        this.props = props;
        this.mailSender = mailSender;
    }

    public void send(String email, String code) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (props.mailEnabled() && sender != null) {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(props.mailFrom());
            msg.setTo(email);
            msg.setSubject("RoomFit verification code: " + code);
            msg.setText("""
                    Your RoomFit code is %s. It is valid for 10 minutes.

                    If you did not request it, ignore this e-mail.
                    """.formatted(code));
            sender.send(msg);
        } else if (props.devMode()) {
            log.info("[DEV] Verification code for {}: {}", email, code);
        } else {
            log.warn("Mail is not configured: code for {} was not delivered", email);
        }
    }
}
