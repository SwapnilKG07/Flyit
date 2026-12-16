package com.flyit.strategy;

import com.flyit.enums.NotificationType;
import com.flyit.payload.event.BookingConfirmedEvent;
import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailNotificationStrategy implements NotificationStrategy {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    @Override
    public void sendNotification(BookingConfirmedEvent event) {
        String pnr = event.getBookingReference();
        double amount = event.getTotalPrice() != null ? event.getTotalPrice() : 0.0;
        String recipientEmail = "user" + event.getUserId() + "@flyit.com";

        // 1. Build structured HTML & text E-Ticket
        String htmlContent = buildEmailTemplate(pnr, amount, event.getUserId());

        // 2. Try sending live email if JavaMailSender is configured with credentials
        boolean sentLive = false;
        if (mailSender != null && mailUsername != null && !mailUsername.isBlank()) {
            try {
                MimeMessage message = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
                helper.setFrom(mailUsername);
                helper.setTo(recipientEmail);
                helper.setSubject("✈️ Your Flyit E-Ticket & Confirmation [PNR: " + pnr + "]");
                helper.setText(htmlContent, true);
                mailSender.send(message);
                sentLive = true;
                log.info("[EMAIL DISPATCH - SMTP] Successfully sent E-Ticket email to {} for PNR {}", recipientEmail, pnr);
            } catch (Exception ex) {
                log.warn("[EMAIL DISPATCH - SMTP FAIL] Could not dispatch SMTP email to {}: {}. Falling back to structured log receipt.", recipientEmail, ex.getMessage());
            }
        }

        // 3. Structured fallback / simulation log output
        if (!sentLive) {
            log.info("\n" +
                    "================================================================================\n" +
                    "✈️ FLYIT E-TICKET CONFIRMATION DISPATCH\n" +
                    "================================================================================\n" +
                    "Recipient User ID : {}\n" +
                    "Booking PNR       : {}\n" +
                    "Total Fare Paid   : ₹{}\n" +
                    "Status            : CONFIRMED\n" +
                    "Digital Receipt   : {}/manage-booking?pnr={}\n" +
                    "================================================================================",
                    event.getUserId(), pnr, String.format("%.2f", amount), frontendUrl, pnr);
        }
    }

    private String buildEmailTemplate(String pnr, double amount, Long userId) {
        return "<!DOCTYPE html>" +
                "<html><head><style>" +
                "body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #faf8ff; color: #1a1b20; margin: 0; padding: 24px; }" +
                ".container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e3e1e9; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }" +
                ".header { background: #001142; color: #ffffff; padding: 28px 24px; text-align: center; }" +
                ".header h1 { margin: 0; font-size: 24px; font-weight: 700; }" +
                ".content { padding: 32px 24px; }" +
                ".pnr-badge { background: #f0f4ff; border: 1px dashed #0060ab; border-radius: 8px; padding: 16px; text-align: center; margin: 20px 0; }" +
                ".pnr-title { font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #757682; font-weight: 700; margin-bottom: 4px; }" +
                ".pnr-code { font-family: monospace; font-size: 28px; font-weight: 700; color: #0060ab; letter-spacing: 2px; }" +
                ".details-table { width: 100%; border-collapse: collapse; margin-top: 16px; }" +
                ".details-table td { padding: 10px 0; border-bottom: 1px solid #efedf4; font-size: 14px; }" +
                ".footer { background: #f4f3fa; padding: 20px 24px; text-align: center; font-size: 12px; color: #757682; }" +
                "</style></head><body>" +
                "<div class='container'>" +
                "<div class='header'><h1>✈️ Flyit Booking Confirmed</h1></div>" +
                "<div class='content'>" +
                "<p>Dear Passenger,</p>" +
                "<p>Your flight reservation has been successfully booked and confirmed. Here are your booking details:</p>" +
                "<div class='pnr-badge'><div class='pnr-title'>Booking Reference (PNR)</div><div class='pnr-code'>" + pnr + "</div></div>" +
                "<table class='details-table'>" +
                "<tr><td><strong>Passenger Account ID</strong></td><td align='right'>" + userId + "</td></tr>" +
                "<tr><td><strong>Total Amount Paid</strong></td><td align='right'>₹" + String.format("%.2f", amount) + "</td></tr>" +
                "<tr><td><strong>Booking Status</strong></td><td align='right' style='color: #2e7d32; font-weight: bold;'>CONFIRMED</td></tr>" +
                "</table>" +
                "<p style='margin-top: 24px;'>You can view or print your digital boarding pass anytime at <a href='" + frontendUrl + "/manage-booking?pnr=" + pnr + "'>Flyit Manage Booking</a>.</p>" +
                "</div>" +
                "<div class='footer'>Thank you for flying with Flyit • Safe Travels!</div>" +
                "</div></body></html>";
    }

    @Override
    public NotificationType getStrategyType() {
        return NotificationType.EMAIL;
    }
}
