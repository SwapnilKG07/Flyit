package com.flyit.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Refund;
import com.razorpay.Utils;
import jakarta.annotation.PostConstruct;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class RazorpayService {

    @Getter
    @Value("${razorpay.key-id:}")
    private String keyId;

    @Value("${razorpay.key-secret:}")
    private String keySecret;

    @Getter
    @Value("${razorpay.currency:INR}")
    private String currency;

    private RazorpayClient razorpayClient;

    @PostConstruct
    public void init() {
        if (isConfigured()) {
            try {
                this.razorpayClient = new RazorpayClient(keyId, keySecret);
                log.info("RazorpayClient initialized in {} mode.",
                        keyId.startsWith("rzp_test_") ? "TEST" : "LIVE");
            } catch (RazorpayException e) {
                log.error("Failed to initialize RazorpayClient: {}", e.getMessage());
            }
        } else {
            log.warn("Razorpay keys are not configured. Only SANDBOX payments will be available.");
        }
    }

    public boolean isConfigured() {
        return keyId != null && !keyId.isBlank() && keySecret != null && !keySecret.isBlank();
    }

    public String createOrder(double amountInInr, String receipt) throws Exception {
        if (!isConfigured() || razorpayClient == null) {
            throw new IllegalStateException("Razorpay is not configured on the server.");
        }
        long amountInPaise = Math.round(amountInInr * 100);
        if (amountInPaise < 100) {
            throw new IllegalArgumentException("Order amount must be at least ₹1 (100 paise).");
        }

        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", amountInPaise);
        orderRequest.put("currency", currency);
        orderRequest.put("receipt", receipt);
        orderRequest.put("payment_capture", 1);

        Order order = razorpayClient.orders.create(orderRequest);
        String orderId = order.get("id");
        log.info("Created Razorpay order {} for ₹{} ({} paise)", orderId, amountInInr, amountInPaise);
        return orderId;
    }

    public boolean verifySignature(String orderId, String paymentId, String signature) {
        if (!isConfigured() || orderId == null || paymentId == null || signature == null) {
            return false;
        }
        try {
            JSONObject options = new JSONObject();
            options.put("razorpay_order_id", orderId);
            options.put("razorpay_payment_id", paymentId);
            options.put("razorpay_signature", signature);
            return Utils.verifyPaymentSignature(options, keySecret);
        } catch (RazorpayException e) {
            log.error("Razorpay signature verification error for order {}: {}", orderId, e.getMessage());
            return false;
        }
    }

    public String refundPayment(String paymentId, Double amountInInr) {
        if (!isConfigured() || razorpayClient == null || paymentId == null || paymentId.isBlank()) {
            return null;
        }
        try {
            JSONObject refundRequest = new JSONObject();
            if (amountInInr != null && amountInInr > 0) {
                refundRequest.put("amount", Math.round(amountInInr * 100));
            }
            Refund refund = razorpayClient.payments.refund(paymentId, refundRequest);
            String refundId = refund.get("id");
            log.info("Issued Razorpay refund {} for payment {}", refundId, paymentId);
            return refundId;
        } catch (RazorpayException e) {
            log.error("Failed to refund Razorpay payment {}: {}", paymentId, e.getMessage());
            return null;
        }
    }
}