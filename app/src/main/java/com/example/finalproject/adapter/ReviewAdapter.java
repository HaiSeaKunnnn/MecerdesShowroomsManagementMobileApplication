package com.example.finalproject.adapter;

import android.graphics.Color;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.finalproject.R;
import com.example.finalproject.model.Review;

import java.util.List;

public class ReviewAdapter extends RecyclerView.Adapter<ReviewAdapter.ReviewViewHolder> {

    public interface OnItemClickListener {
        void onItemClick(Review review);
    }

    private final List<Review> reviews;
    private final OnItemClickListener listener;

    public ReviewAdapter(List<Review> reviews, OnItemClickListener listener) {
        this.reviews  = reviews;
        this.listener = listener;
    }

    @NonNull
    @Override
    public ReviewViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_review, parent, false);
        return new ReviewViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ReviewViewHolder holder, int position) {
        Review r = reviews.get(position);

        // Stars
        holder.tvStars.setText(buildStars(r.rating));

        // Customer name
        holder.tvCustomerName.setText(r.customerName != null ? r.customerName : "--");

        // Car
        String car = (r.carModel != null ? r.carModel : "")
                + (r.carVariant != null && !r.carVariant.isEmpty() ? " " + r.carVariant : "");
        holder.tvCar.setText(car.trim().isEmpty() ? "--" : car.trim());

        // Comment (truncate to 2 lines in XML)
        holder.tvComment.setText(r.comment != null && !r.comment.isEmpty() ? r.comment : "(Không có bình luận)");

        // Verified badge
        if (r.verified) {
            holder.tvVerified.setVisibility(View.VISIBLE);
        } else {
            holder.tvVerified.setVisibility(View.GONE);
        }

        // Date
        String date = r.createdAt != null ? r.createdAt : "--";
        if (date.length() > 10) date = date.substring(0, 10);
        holder.tvDate.setText(date);

        // Rating color
        int ratingColor;
        if (r.rating >= 4)      ratingColor = Color.parseColor("#4CAF50");
        else if (r.rating == 3) ratingColor = Color.parseColor("#FF9800");
        else                    ratingColor = Color.parseColor("#F44336");
        holder.tvStars.setTextColor(ratingColor);

        holder.itemView.setOnClickListener(v -> listener.onItemClick(r));
    }

    @Override
    public int getItemCount() {
        return reviews.size();
    }

    private String buildStars(int rating) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 5; i++) {
            sb.append(i < rating ? "★" : "☆");
        }
        return sb.toString();
    }

    static class ReviewViewHolder extends RecyclerView.ViewHolder {
        TextView tvStars, tvCustomerName, tvCar, tvComment, tvVerified, tvDate;

        ReviewViewHolder(@NonNull View itemView) {
            super(itemView);
            tvStars        = itemView.findViewById(R.id.tv_rating_stars);
            tvCustomerName = itemView.findViewById(R.id.tv_customer_name);
            tvCar          = itemView.findViewById(R.id.tv_car);
            tvComment      = itemView.findViewById(R.id.tv_comment);
            tvVerified     = itemView.findViewById(R.id.tv_verified);
            tvDate         = itemView.findViewById(R.id.tv_date);
        }
    }
}
