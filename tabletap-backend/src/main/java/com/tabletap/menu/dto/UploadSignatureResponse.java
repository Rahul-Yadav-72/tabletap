package com.tabletap.menu.dto;

public record UploadSignatureResponse(String cloudName, String apiKey, long timestamp,
                                      String folder, String signature) {
}