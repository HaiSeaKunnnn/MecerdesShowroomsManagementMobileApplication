package com.example.finalproject.model;

import com.google.gson.annotations.SerializedName;
import java.io.Serializable;
import java.util.List;

public class Review implements Serializable {
    @SerializedName("_id")           public String id;
    @SerializedName("customer_id")   public int customerId;
    @SerializedName("customer_name") public String customerName;
    @SerializedName("car_id")        public int carId;
    @SerializedName("car_model")     public String carModel;
    @SerializedName("car_variant")   public String carVariant;
    @SerializedName("order_id")      public int orderId;
    @SerializedName("rating")        public int rating;
    @SerializedName("comment")       public String comment;
    @SerializedName("tags")          public List<String> tags;
    @SerializedName("helpful_count") public int helpfulCount;
    @SerializedName("verified")      public boolean verified;
    @SerializedName("created_at")    public String createdAt;
    @SerializedName("updated_at")    public String updatedAt;
}
