package com.tabletap.menu;

import com.tabletap.common.exception.ApiException;
import com.tabletap.menu.dto.UploadSignatureResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;

/**
 * Lets the browser upload straight to Cloudinary without ever seeing the API secret.
 * The folder is part of the signed string, so an owner can only upload into their own folder.
 */
@Service
public class UploadSignatureService {

    private final String cloudName;
    private final String apiKey;
    private final String apiSecret;

    public UploadSignatureService(@Value("${app.cloudinary.cloud-name:}") String cloudName,
                                  @Value("${app.cloudinary.api-key:}") String apiKey,
                                  @Value("${app.cloudinary.api-secret:}") String apiSecret) {
        this.cloudName = cloudName;
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;
    }

    public UploadSignatureResponse sign(Long restaurantId) {
        if (cloudName.isBlank() || apiKey.isBlank() || apiSecret.isBlank()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Image upload is not configured on this server. You can paste an image URL instead.");
        }
        long timestamp = Instant.now().getEpochSecond();
        String folder = "tabletap/restaurant-" + restaurantId;

        // Cloudinary rule: sorted "name=value" pairs joined with &, then the secret appended, then SHA-1
        String stringToSign = "folder=" + folder + "&timestamp=" + timestamp + apiSecret;
        return new UploadSignatureResponse(cloudName, apiKey, timestamp, folder, sha1Hex(stringToSign));
    }

    private static String sha1Hex(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-1");
            return HexFormat.of().formatHex(digest.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}