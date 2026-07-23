package com.example.finalproject.adapter;

import android.content.Context;
import android.graphics.Color;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.finalproject.R;
import com.example.finalproject.model.Car;

import java.text.NumberFormat;
import java.util.List;
import java.util.Locale;

public class CarAdapter extends RecyclerView.Adapter<CarAdapter.CarViewHolder> {

    private final List<Car> cars;
    private final Context context;

    public CarAdapter(Context context, List<Car> cars) {
        this.context = context;
        this.cars = cars;
    }

    @NonNull
    @Override
    public CarViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_car, parent, false);
        return new CarViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull CarViewHolder holder, int position) {
        Car car = cars.get(position);

        // Model name
        String modelText = (car.model != null ? car.model : "") +
                (car.year > 0 ? " " + car.year : "");
        holder.tvModel.setText(modelText);

        // Variant
        holder.tvVariant.setText(car.variant != null ? car.variant : "");

        // Color
        holder.tvColor.setText("Màu: " + (car.color != null ? car.color : "--"));

        // VIN
        holder.tvVin.setText("VIN: " + (car.vin != null ? car.vin : "--"));

        // Price
        if (car.price > 0) {
            NumberFormat fmt = NumberFormat.getNumberInstance(new Locale("vi", "VN"));
            holder.tvPrice.setText(fmt.format((long) car.price) + " ₫");
        } else {
            holder.tvPrice.setText("--");
        }

        // Showroom
        String showroom = "";
        if (car.showroomName != null) showroom = car.showroomName;
        if (car.city != null && !car.city.isEmpty()) showroom += " · " + car.city;
        holder.tvShowroom.setText(showroom);

        // Status badge
        String status = car.status != null ? car.status : "unknown";
        String statusLabel;
        int statusColor;
        switch (status) {
            case "available":
                statusLabel = "Có sẵn";
                statusColor = Color.parseColor("#4CAF50");
                break;
            case "reserved":
                statusLabel = "Đã đặt";
                statusColor = Color.parseColor("#FF9800");
                break;
            case "sold":
                statusLabel = "Đã bán";
                statusColor = Color.parseColor("#F44336");
                break;
            case "service":
                statusLabel = "Bảo dưỡng";
                statusColor = Color.parseColor("#2196F3");
                break;
            default:
                statusLabel = status;
                statusColor = Color.GRAY;
        }
        holder.tvStatus.setText(statusLabel);
        holder.tvStatus.setBackgroundColor(statusColor);
    }

    @Override
    public int getItemCount() {
        return cars.size();
    }

    static class CarViewHolder extends RecyclerView.ViewHolder {
        TextView tvModel, tvVariant, tvColor, tvVin, tvPrice, tvShowroom, tvStatus;

        CarViewHolder(@NonNull View itemView) {
            super(itemView);
            tvModel = itemView.findViewById(R.id.tv_car_model);
            tvVariant = itemView.findViewById(R.id.tv_car_variant);
            tvColor = itemView.findViewById(R.id.tv_car_color);
            tvVin = itemView.findViewById(R.id.tv_car_vin);
            tvPrice = itemView.findViewById(R.id.tv_car_price);
            tvShowroom = itemView.findViewById(R.id.tv_car_showroom);
            tvStatus = itemView.findViewById(R.id.tv_car_status);
        }
    }
}
