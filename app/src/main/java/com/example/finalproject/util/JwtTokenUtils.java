package com.example.finalproject.util;

import android.util.Base64;

import org.json.JSONObject;

import java.nio.charset.StandardCharsets;

public final class JwtTokenUtils {

    private JwtTokenUtils() {}

    public static boolean isExpired(String token) {
        if (token == null || token.trim().isEmpty()) return true;
        try {
            JSONObject payload = decodePayload(token);
            long exp = payload.optLong("exp", 0L);
            return exp == 0L || System.currentTimeMillis() / 1000L >= exp;
        } catch (Exception ignored) {
            return true;
        }
    }

    /** Returns "admin", "manager", "staff", or "" if unreadable. */
    public static String getRole(String token) {
        try {
            return decodePayload(token).optString("role", "");
        } catch (Exception ignored) {
            return "";
        }
    }

    /** Returns showroom_id from JWT, or -1 if not present (admin). */
    public static int getShowroomId(String token) {
        try {
            Object val = decodePayload(token).opt("showroom_id");
            if (val == null || val == JSONObject.NULL) return -1;
            return Integer.parseInt(val.toString());
        } catch (Exception ignored) {
            return -1;
        }
    }

    private static JSONObject decodePayload(String token) throws Exception {
        String[] parts = token.split("\\.");
        if (parts.length < 2) throw new IllegalArgumentException("Invalid JWT");
        byte[] bytes = Base64.decode(parts[1], Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
        return new JSONObject(new String(bytes, StandardCharsets.UTF_8));
    }
}
