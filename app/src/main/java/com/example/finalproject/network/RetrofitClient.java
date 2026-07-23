package com.example.finalproject.network;

import com.example.finalproject.BuildConfig;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.logging.HttpLoggingInterceptor;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

/**
 * Singleton Retrofit client kết nối tới Node.js backend (backend gọi MySQL).
 *
 * BASE_URL được quản lý qua BuildConfig:
 *   - debug build : http://10.0.2.2:5000/   (đầy đủ cho emulator)
 *   - release build: http://192.168.100.221:5000/ (real device cùng Wi-Fi)
 *
 * Nếu test trên real device mà dùng debug build, mở app/build.gradle.kts
 * và đổi BASE_URL trong khối debug thành IP LAN của máy tính bạn.
 */
public class RetrofitClient {

    private static final String BASE_URL = BuildConfig.BASE_URL;

    private static Retrofit retrofit = null;
    private static String currentToken = null;

    /** Call this once after login to attach the Bearer token to every request. */
    public static void init(String token) {
        currentToken = token;
        retrofit = null; // force rebuild with new token
    }

    private static Retrofit build() {
        HttpLoggingInterceptor logging = new HttpLoggingInterceptor();
        logging.setLevel(BuildConfig.DEBUG
            ? HttpLoggingInterceptor.Level.BODY
            : HttpLoggingInterceptor.Level.BASIC);

        OkHttpClient client = new OkHttpClient.Builder()
                .addInterceptor(chain -> {
                    Request.Builder reqBuilder = chain.request().newBuilder()
                            .header("Content-Type", "application/json");
                    if (currentToken != null && !currentToken.isEmpty()) {
                        reqBuilder.header("Authorization", "Bearer " + currentToken);
                    }
                    return chain.proceed(reqBuilder.build());
                })
                .addInterceptor(logging)
                .build();

        return new Retrofit.Builder()
                .baseUrl(BASE_URL)
                .client(client)
                .addConverterFactory(GsonConverterFactory.create())
                .build();
    }

    public static ApiService getApiService() {
        if (retrofit == null) {
            retrofit = build();
        }
        return retrofit.create(ApiService.class);
    }
}
