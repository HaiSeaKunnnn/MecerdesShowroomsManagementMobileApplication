package com.example.finalproject.ui.notifications;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.ProgressBar;
import android.widget.Spinner;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.finalproject.R;
import com.example.finalproject.adapter.OrderAdapter;
import com.example.finalproject.model.OrdersResponse;
import com.example.finalproject.model.Showroom;
import com.example.finalproject.model.ShowroomsResponse;
import com.example.finalproject.network.RetrofitClient;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class NotificationsFragment extends Fragment {

    private RecyclerView recyclerView;
    private ProgressBar progressBar;
    private TextView tvError, tvEmpty;
    private Spinner spinnerShowroom, spinnerStatus;

    private List<Showroom> showroomList = new ArrayList<>();
    private boolean showroomsLoaded = false;
    private Integer selectedShowroomId = null;
    private String selectedStatus = null;

    private int lastShowroomPos = 0;
    private int lastStatusPos = 0;

        private String[] STATUS_LABELS;
    private static final String[] STATUS_VALUES =
            {null, "pending", "confirmed", "processing", "delivered", "cancelled"};

    @Override
    public View onCreateView(@NonNull LayoutInflater inflater,
                             ViewGroup container, Bundle savedInstanceState) {
        View root = inflater.inflate(R.layout.fragment_notifications, container, false);

        recyclerView    = root.findViewById(R.id.recycler_orders);
        progressBar     = root.findViewById(R.id.progress_bar);
        tvError         = root.findViewById(R.id.tv_error);
        tvEmpty         = root.findViewById(R.id.tv_empty);
        spinnerShowroom = root.findViewById(R.id.spinner_showroom);
        spinnerStatus   = root.findViewById(R.id.spinner_status);

        recyclerView.setLayoutManager(new LinearLayoutManager(getContext()));

        STATUS_LABELS = getResources().getStringArray(R.array.order_status_labels);

        // Hide filter bar for manager/staff
        SharedPreferences prefs = requireContext().getSharedPreferences("Mercedes", android.content.Context.MODE_PRIVATE);
        String role = prefs.getString("user_role", "");
        if ("manager".equals(role) || "staff".equals(role)) {
            root.findViewById(R.id.filter_bar).setVisibility(View.GONE);
        }

        // Status spinner
        ArrayAdapter<String> statusAdapter = new ArrayAdapter<>(requireContext(),
                R.layout.item_spinner, STATUS_LABELS);
        statusAdapter.setDropDownViewResource(R.layout.item_spinner_dropdown);
        spinnerStatus.setAdapter(statusAdapter);
        spinnerStatus.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int pos, long id) {
                if (pos == lastStatusPos) return;
                lastStatusPos = pos;
                selectedStatus = STATUS_VALUES[pos];
                loadOrders();
            }
            @Override public void onNothingSelected(AdapterView<?> parent) {}
        });

        // Showroom spinner
        spinnerShowroom.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int pos, long id) {
                if (pos == lastShowroomPos) return;
                lastShowroomPos = pos;
                selectedShowroomId = (pos == 0) ? null : showroomList.get(pos - 1).id;
                loadOrders();
            }
            @Override public void onNothingSelected(AdapterView<?> parent) {}
        });

        return root;
    }

    // onResume được gọi mỗi lần quay về tab → dữ liệu luôn cập nhật
    @Override
    public void onResume() {
        super.onResume();
        if (!showroomsLoaded) {
            loadShowrooms();
        } else {
            loadOrders();
        }
    }

    private void loadShowrooms() {
        RetrofitClient.getApiService().getShowrooms().enqueue(new Callback<ShowroomsResponse>() {
            @Override
            public void onResponse(@NonNull Call<ShowroomsResponse> call,
                                   @NonNull Response<ShowroomsResponse> response) {
                if (isAdded() && response.isSuccessful()
                        && response.body() != null && response.body().success) {
                    showroomList = response.body().data;
                    List<String> names = new ArrayList<>();
                    names.add(getString(R.string.filter_all_showrooms));
                    for (Showroom s : showroomList) names.add(s.name);
                    lastShowroomPos = 0;
                    ArrayAdapter<String> adapter = new ArrayAdapter<>(requireContext(),
                            R.layout.item_spinner, names);
                    adapter.setDropDownViewResource(R.layout.item_spinner_dropdown);
                    spinnerShowroom.setAdapter(adapter);
                    showroomsLoaded = true;
                }
                loadOrders();
            }
            @Override
            public void onFailure(@NonNull Call<ShowroomsResponse> call, @NonNull Throwable t) {
                loadOrders();
            }
        });
    }

    private void loadOrders() {
        progressBar.setVisibility(View.VISIBLE);
        tvError.setVisibility(View.GONE);
        tvEmpty.setVisibility(View.GONE);
        recyclerView.setVisibility(View.GONE);

        RetrofitClient.getApiService().getOrders(selectedShowroomId, selectedStatus)
                .enqueue(new Callback<OrdersResponse>() {
                    @Override
                    public void onResponse(@NonNull Call<OrdersResponse> call,
                                           @NonNull Response<OrdersResponse> response) {
                        if (!isAdded()) return;
                        progressBar.setVisibility(View.GONE);
                        if (response.isSuccessful() && response.body() != null
                                && response.body().success && response.body().data != null) {
                            if (response.body().data.isEmpty()) {
                                tvEmpty.setVisibility(View.VISIBLE);
                            } else {
                                recyclerView.setVisibility(View.VISIBLE);
                                recyclerView.setAdapter(new OrderAdapter(response.body().data));
                            }
                        } else {
                            tvError.setVisibility(View.VISIBLE);
                            tvError.setText(getString(R.string.error_load_failed));
                        }
                    }
                    @Override
                    public void onFailure(@NonNull Call<OrdersResponse> call, @NonNull Throwable t) {
                        if (!isAdded()) return;
                        progressBar.setVisibility(View.GONE);
                        tvError.setVisibility(View.VISIBLE);
                        tvError.setText(getString(R.string.error_connection_prefix) + t.getMessage());
                    }
                });
    }
}
