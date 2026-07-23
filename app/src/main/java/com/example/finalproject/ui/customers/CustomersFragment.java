package com.example.finalproject.ui.customers;

import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.ProgressBar;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.finalproject.R;
import com.example.finalproject.adapter.CustomerAdapter;
import com.example.finalproject.model.CustomersResponse;
import com.example.finalproject.network.RetrofitClient;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class CustomersFragment extends Fragment {

    private RecyclerView recyclerView;
    private ProgressBar progressBar;
    private TextView tvError, tvEmpty;
    private EditText etSearch;
    private String searchQuery = null;

    @Override
    public View onCreateView(@NonNull LayoutInflater inflater,
                             ViewGroup container, Bundle savedInstanceState) {
        View root = inflater.inflate(R.layout.fragment_customers, container, false);

        recyclerView = root.findViewById(R.id.recycler_customers);
        progressBar  = root.findViewById(R.id.progress_bar);
        tvError      = root.findViewById(R.id.tv_error);
        tvEmpty      = root.findViewById(R.id.tv_empty);
        etSearch     = root.findViewById(R.id.et_search);

        recyclerView.setLayoutManager(new LinearLayoutManager(getContext()));

        etSearch.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {}
            @Override
            public void afterTextChanged(Editable s) {
                String q = s.toString().trim();
                searchQuery = q.isEmpty() ? null : q;
                loadCustomers();
            }
        });

        return root;
    }

    @Override
    public void onResume() {
        super.onResume();
        loadCustomers();
    }

    private void loadCustomers() {
        progressBar.setVisibility(View.VISIBLE);
        tvError.setVisibility(View.GONE);
        tvEmpty.setVisibility(View.GONE);
        recyclerView.setVisibility(View.GONE);

        RetrofitClient.getApiService().getCustomers(searchQuery)
                .enqueue(new Callback<CustomersResponse>() {
                    @Override
                    public void onResponse(@NonNull Call<CustomersResponse> call,
                                           @NonNull Response<CustomersResponse> response) {
                        progressBar.setVisibility(View.GONE);
                        if (response.isSuccessful() && response.body() != null
                                && response.body().success && response.body().data != null) {
                            if (response.body().data.isEmpty()) {
                                tvEmpty.setVisibility(View.VISIBLE);
                            } else {
                                recyclerView.setVisibility(View.VISIBLE);
                                recyclerView.setAdapter(new CustomerAdapter(response.body().data));
                            }
                        } else {
                            tvError.setVisibility(View.VISIBLE);
                            tvError.setText("Không thể tải danh sách khách hàng");
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<CustomersResponse> call, @NonNull Throwable t) {
                        progressBar.setVisibility(View.GONE);
                        tvError.setVisibility(View.VISIBLE);
                        tvError.setText("Lỗi kết nối: " + t.getMessage());
                    }
                });
    }
}
