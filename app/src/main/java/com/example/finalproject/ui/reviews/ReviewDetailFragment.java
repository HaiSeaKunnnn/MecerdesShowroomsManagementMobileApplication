package com.example.finalproject.ui.reviews;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageButton;
import com.google.android.material.button.MaterialButton;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.fragment.app.Fragment;
import androidx.navigation.Navigation;

import android.util.Log;

import com.example.finalproject.R;
import com.example.finalproject.model.Order;
import com.example.finalproject.model.Review;
import com.example.finalproject.model.SingleOrderResponse;
import com.example.finalproject.network.RetrofitClient;
import com.example.finalproject.ui.customers.CustomerDetailBottomSheet;

import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ReviewDetailFragment extends Fragment {

    private static final String TAG = "ReviewDetailFragment";
    private ProgressBar progressBar;
    private ScrollView scrollContent;

    // Review card
    private TextView tvStars, tvRatingNumber, tvVerified, tvComment, tvTags, tvDate;

    // Customer card
    private TextView tvCustName, tvCustPhone, tvCustEmail;
    private MaterialButton btnViewCustomer;

    // Order/Car card
    private TextView tvCarModel, tvShowroom, tvOrderCode, tvOrderDate, tvEmployee;

    @Override
    public View onCreateView(@NonNull LayoutInflater inflater,
                             ViewGroup container, Bundle savedInstanceState) {
        View root = inflater.inflate(R.layout.fragment_review_detail, container, false);

        progressBar   = root.findViewById(R.id.progress_bar);
        scrollContent = root.findViewById(R.id.scroll_content);

        tvStars        = root.findViewById(R.id.tv_stars);
        tvRatingNumber = root.findViewById(R.id.tv_rating_number);
        tvVerified     = root.findViewById(R.id.tv_verified);
        tvComment      = root.findViewById(R.id.tv_comment);
        tvTags         = root.findViewById(R.id.tv_tags);
        tvDate         = root.findViewById(R.id.tv_date);

        tvCustName  = root.findViewById(R.id.tv_cust_name);
        tvCustPhone = root.findViewById(R.id.tv_cust_phone);
        tvCustEmail = root.findViewById(R.id.tv_cust_email);
        btnViewCustomer = root.findViewById(R.id.btn_view_customer);

        tvCarModel  = root.findViewById(R.id.tv_car_model);
        tvShowroom  = root.findViewById(R.id.tv_showroom);
        tvOrderCode = root.findViewById(R.id.tv_order_code);
        tvOrderDate = root.findViewById(R.id.tv_order_date);
        tvEmployee  = root.findViewById(R.id.tv_employee);

        ImageButton btnBack = root.findViewById(R.id.btn_back);
        Log.d(TAG, "btnBack found: " + (btnBack != null));
        
        if (btnBack != null) {
            btnBack.setEnabled(true);
            btnBack.setClickable(true);
            btnBack.setFocusable(true);
            btnBack.setOnClickListener(v -> {
                Log.d(TAG, "Back button clicked!");
                try {
                    Navigation.findNavController(v).navigateUp();
                    Log.d(TAG, "Navigate up success!");
                } catch (Exception e) {
                    Log.e(TAG, "Navigate error: " + e.getMessage());
                }
            });
            Log.d(TAG, "Click listener set successfully");
        } else {
            Log.e(TAG, "ERROR: btnBack is null!");
        }

        // Get review from arguments
        Review review = null;
        if (getArguments() != null) {
            review = (Review) getArguments().getSerializable("review");
        }

        if (review != null) {
            bindReview(review);
            loadOrderDetails(review.orderId);
        }

        if (btnViewCustomer != null) {
            btnViewCustomer.setOnClickListener(v -> {
                try {
                    // open bottom sheet with current customer info (id unknown yet)
                    String name = tvCustName.getText() != null ? tvCustName.getText().toString() : "";
                    String phone = tvCustPhone.getText() != null ? tvCustPhone.getText().toString() : "";
                    // strip emoji/label if present
                    phone = phone.replace("📞", "").trim();
                    CustomerDetailBottomSheet sheet = CustomerDetailBottomSheet.newInstance(0, name, phone);
                    if (getActivity() != null && getActivity().getSupportFragmentManager() != null) {
                        sheet.show(getActivity().getSupportFragmentManager(), "customer_detail");
                    }
                } catch (Exception ex) {
                    android.util.Log.e(TAG, "Error showing customer detail: " + ex.getMessage());
                }
            });
        }

        return root;
    }

    private void bindReview(Review r) {
        // Stars
        tvStars.setText(buildStars(r.rating));
        tvRatingNumber.setText(r.rating + "/5");

        int ratingColor;
        if (r.rating >= 4)      ratingColor = 0xFF4CAF50;
        else if (r.rating == 3) ratingColor = 0xFFFF9800;
        else                    ratingColor = 0xFFF44336;
        tvStars.setTextColor(ratingColor);
        tvRatingNumber.setTextColor(ratingColor);

        // Verified
        tvVerified.setVisibility(r.verified ? View.VISIBLE : View.GONE);

        // Comment
        tvComment.setText(r.comment != null && !r.comment.isEmpty()
            ? r.comment : getString(R.string.no_comment));

        // Tags
        List<String> tags = r.tags;
        if (tags != null && !tags.isEmpty()) {
            tvTags.setText("🏷 " + String.join("  ·  ", tags));
            tvTags.setVisibility(View.VISIBLE);
        }

        // Date
        String date = r.createdAt != null ? r.createdAt : "--";
        if (date.length() > 10) date = date.substring(0, 10);
        tvDate.setText(getString(R.string.label_review_date_prefix) + date);

        // Customer info (from denormalised review fields)
        tvCustName.setText(r.customerName != null ? r.customerName : "--");
        tvCustPhone.setText("--");  // will be filled from order
        tvCustEmail.setText("--");  // will be filled from order

        // Car info (from denormalised review fields)
        String car = (r.carModel != null ? r.carModel : "")
                + (r.carVariant != null && !r.carVariant.isEmpty() ? " " + r.carVariant : "");
        tvCarModel.setText(car.trim().isEmpty() ? "--" : car.trim());

        // Placeholder for order info
        tvShowroom.setText(getString(R.string.loading));
        tvOrderCode.setText("--");
        tvOrderDate.setText("--");
        tvEmployee.setText("--");

        scrollContent.setVisibility(View.VISIBLE);
    }

    private void loadOrderDetails(int orderId) {
        if (orderId <= 0) return;
        progressBar.setVisibility(View.VISIBLE);

        RetrofitClient.getApiService().getOrderById(orderId)
                .enqueue(new Callback<SingleOrderResponse>() {
                    @Override
                    public void onResponse(@NonNull Call<SingleOrderResponse> call,
                                           @NonNull Response<SingleOrderResponse> response) {
                        if (!isAdded()) return;
                        progressBar.setVisibility(View.GONE);

                        if (response.isSuccessful() && response.body() != null
                                && response.body().success) {
                            Order order = response.body().data;
                            bindOrder(order);
                        } else {
                            tvShowroom.setText(getString(R.string.error_load_order));
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<SingleOrderResponse> call,
                                         @NonNull Throwable t) {
                        if (!isAdded()) return;
                        progressBar.setVisibility(View.GONE);
                        tvShowroom.setText(getString(R.string.error_connection_short));
                    }
                });
    }

    private void bindOrder(Order order) {
        tvShowroom.setText(order.showroomName != null ? order.showroomName : "--");
        tvOrderCode.setText(order.orderCode != null ? order.orderCode : "--");

        String date = order.orderDate != null ? order.orderDate : "--";
        if (date.length() > 10) date = date.substring(0, 10);
        tvOrderDate.setText(date);

        tvEmployee.setText(order.employeeName != null ? order.employeeName : "--");

        // Customer details from order (more complete than review's denormalised data)
        if (order.customerPhone != null) tvCustPhone.setText(order.customerPhone);
        if (order.customerEmail != null) tvCustEmail.setText(order.customerEmail);
        if (order.customerName  != null) tvCustName.setText(order.customerName);

        // Upgrade car info if order has it
        if (order.carModel != null) {
            String car = order.carModel
                    + (order.carVariant != null && !order.carVariant.isEmpty()
                    ? " " + order.carVariant : "")
                    + (order.carColor != null && !order.carColor.isEmpty()
                    ? " (" + order.carColor + ")" : "");
            tvCarModel.setText(car.trim());
        }
    }

    private String buildStars(int rating) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 5; i++) {
            sb.append(i < rating ? "★" : "☆");
        }
        return sb.toString();
    }
}
