package com.example.finalproject.ui.home;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.Spinner;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.finalproject.R;
import com.example.finalproject.adapter.CarAdapter;
import com.example.finalproject.model.CarsResponse;
import com.example.finalproject.model.Showroom;
import com.example.finalproject.model.ShowroomsResponse;
import com.example.finalproject.network.RetrofitClient;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class HomeFragment extends Fragment {

    private RecyclerView recyclerView;
    private ProgressBar progressBar;
    private TextView tvError, tvEmpty;
    private Spinner spinnerShowroom, spinnerStatus;
    private EditText etSearch;

    private List<Showroom> showroomList = new ArrayList<>();
    private boolean showroomsLoaded = false;
    private Integer selectedShowroomId = null;
    private String selectedStatus = null;
    private String searchModel = null;
    private String userRole = "";

    private int lastShowroomPos = 0;
    private int lastStatusPos = 0;

    private String[] STATUS_LABELS;
    private static final String[] STATUS_VALUES =
            {null, "available", "reserved", "sold", "service"};

    @Override
    public View onCreateView(@NonNull LayoutInflater inflater,
                             ViewGroup container, Bundle savedInstanceState) {
        View root = inflater.inflate(R.layout.fragment_home, container, false);

        recyclerView    = root.findViewById(R.id.recycler_cars);
        progressBar     = root.findViewById(R.id.progress_bar);
        tvError         = root.findViewById(R.id.tv_error);
        tvEmpty         = root.findViewById(R.id.tv_empty);
        spinnerShowroom = root.findViewById(R.id.spinner_showroom);
        spinnerStatus   = root.findViewById(R.id.spinner_status);
        etSearch        = root.findViewById(R.id.et_search);

        recyclerView.setLayoutManager(new LinearLayoutManager(getContext()));

        // For manager/staff we keep the filter bar visible but disable showroom selection
        SharedPreferences prefs = requireContext().getSharedPreferences("Mercedes", android.content.Context.MODE_PRIVATE);
        String role = prefs.getString("user_role", "");
        userRole = role;
        if ("manager".equals(userRole) || "staff".equals(userRole)) {
            // disable the showroom spinner (they should only see their own showroom)
            // keep UI visible so the dropdown icon and layout remain consistent
            // and user understands the scope.
            // We'll disable interaction but still show the selected value.
            // Note: spinner will be populated later in loadShowrooms(); disable after adapter set.
        }

        // Status spinner (static)
        STATUS_LABELS = getResources().getStringArray(R.array.status_labels);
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
                loadCars();
            }
            @Override public void onNothingSelected(AdapterView<?> parent) {}
        });

        // Showroom spinner (populated from API)
        spinnerShowroom.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int pos, long id) {
                if (pos == lastShowroomPos) return;
                lastShowroomPos = pos;
                selectedShowroomId = (pos == 0) ? null : showroomList.get(pos - 1).id;
                loadCars();
            }
            @Override public void onNothingSelected(AdapterView<?> parent) {}
        });

        // Search box
        etSearch.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {}
            @Override
            public void afterTextChanged(Editable s) {
                String q = s.toString().trim();
                searchModel = q.isEmpty() ? null : q;
                loadCars();
            }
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
            loadCars();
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
                    for (Showroom s : showroomList) {
                        names.add(s.name);
                    }
                    lastShowroomPos = 0;
                    ArrayAdapter<String> adapter = new ArrayAdapter<>(requireContext(),
                            R.layout.item_spinner, names);
                    adapter.setDropDownViewResource(R.layout.item_spinner_dropdown);
                    spinnerShowroom.setAdapter(adapter);
                    if ("manager".equals(userRole) || "staff".equals(userRole)) {
                        spinnerShowroom.setEnabled(false);
                        spinnerShowroom.setClickable(false);
                    }
                    showroomsLoaded = true;
                }
                loadCars();
            }

            @Override
            public void onFailure(@NonNull Call<ShowroomsResponse> call, @NonNull Throwable t) {
                loadCars();
            }
        });
    }

    private void loadCars() {
        progressBar.setVisibility(View.VISIBLE);
        tvError.setVisibility(View.GONE);
        tvEmpty.setVisibility(View.GONE);
        recyclerView.setVisibility(View.GONE);

        RetrofitClient.getApiService().getCars(selectedShowroomId, selectedStatus, searchModel)
                .enqueue(new Callback<CarsResponse>() {
                    @Override
                    public void onResponse(@NonNull Call<CarsResponse> call,
                                           @NonNull Response<CarsResponse> response) {
                        if (!isAdded()) return;
                        progressBar.setVisibility(View.GONE);
                        if (response.isSuccessful() && response.body() != null
                                && response.body().success && response.body().data != null) {
                            if (response.body().data.isEmpty()) {
                                tvEmpty.setVisibility(View.VISIBLE);
                            } else {
                                recyclerView.setVisibility(View.VISIBLE);
                                recyclerView.setAdapter(
                                        new CarAdapter(getContext(), response.body().data));
                            }
                        } else {
                            tvError.setVisibility(View.VISIBLE);
                            tvError.setText(getString(R.string.error_load_failed));
                        }
                    }
                    @Override
                    public void onFailure(@NonNull Call<CarsResponse> call, @NonNull Throwable t) {
                        if (!isAdded()) return;
                        progressBar.setVisibility(View.GONE);
                        tvError.setVisibility(View.VISIBLE);
                        tvError.setText(getString(R.string.error_connection_prefix) + t.getMessage());
                    }
                });
    }
}
