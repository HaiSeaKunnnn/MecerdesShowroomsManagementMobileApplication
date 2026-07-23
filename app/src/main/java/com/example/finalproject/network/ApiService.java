package com.example.finalproject.network;

import com.example.finalproject.model.CarsResponse;
import com.example.finalproject.model.CustomersResponse;
import com.example.finalproject.model.DashboardStatsResponse;
import com.example.finalproject.model.EmployeesResponse;
import com.example.finalproject.model.LoginResponse;
import com.example.finalproject.model.OrdersResponse;
import com.example.finalproject.model.ReviewsResponse;
import com.example.finalproject.model.ShowroomsResponse;
import com.example.finalproject.model.SingleOrderResponse;

import java.util.Map;

import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.GET;
import retrofit2.http.POST;
import retrofit2.http.Path;
import retrofit2.http.Query;

public interface ApiService {

    @POST("api/auth/login")
    Call<LoginResponse> login(@Body Map<String, String> body);

    @GET("api/dashboard/stats")
    Call<DashboardStatsResponse> getDashboardStats(
            @Query("year") Integer year,
            @Query("month") Integer month);

    /** null params are omitted from the URL automatically by Retrofit */
    @GET("api/cars")
    Call<CarsResponse> getCars(
            @Query("showroom_id") Integer showroomId,
            @Query("status")      String status,
            @Query("model")       String model);

    @GET("api/orders")
    Call<OrdersResponse> getOrders(
            @Query("showroom_id")  Integer showroomId,
            @Query("status")       String status);

    @GET("api/orders")
    Call<OrdersResponse> getOrdersByCustomer(@Query("customer_id") int customerId);

    @GET("api/customers")
    Call<CustomersResponse> getCustomers(@Query("search") String search);

    @GET("api/employees")
    Call<EmployeesResponse> getEmployees(
            @Query("showroom_id") Integer showroomId,
            @Query("department")  String department);

    @GET("api/showrooms")
    Call<ShowroomsResponse> getShowrooms();

    @GET("api/reviews")
    Call<ReviewsResponse> getReviews(
            @Query("rating")  Integer rating,
            @Query("sort")    String sort,
            @Query("page")    int page,
            @Query("limit")   int limit,
            @Query("search")  String search);

    @GET("api/orders/{id}")
    Call<SingleOrderResponse> getOrderById(@Path("id") int id);
}
