package com.example.finalproject.ui.reviews;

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
import androidx.navigation.Navigation;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.finalproject.R;
import com.example.finalproject.adapter.ReviewAdapter;
import com.example.finalproject.model.Review;
import com.example.finalproject.model.ReviewsResponse;
import com.example.finalproject.network.RetrofitClient;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ReviewsFragment extends Fragment {

    private RecyclerView recyclerView;
    private ProgressBar progressBar;
    private TextView tvError, tvEmpty;
    private Spinner spinnerRating, spinnerSort;

    private int lastRatingPos = 0;
    private int lastSortPos   = 0;

        private String[] RATING_LABELS;
    private static final Integer[] RATING_VALUES =
            {null, 1, 2, 3, 4, 5};

        private String[] SORT_LABELS;
    private static final String[] SORT_VALUES  = {"newest", "oldest", "rating_hi", "rating_lo"};

    @Override
    public View onCreateView(@NonNull LayoutInflater inflater,
                             ViewGroup container, Bundle savedInstanceState) {
        View root = inflater.inflate(R.layout.fragment_reviews, container, false);

        recyclerView  = root.findViewById(R.id.recycler_reviews);
        progressBar   = root.findViewById(R.id.progress_bar);
        tvError       = root.findViewById(R.id.tv_error);
        tvEmpty       = root.findViewById(R.id.tv_empty);
        spinnerRating = root.findViewById(R.id.spinner_rating);
        spinnerSort   = root.findViewById(R.id.spinner_sort);

        recyclerView.setLayoutManager(new LinearLayoutManager(getContext()));

        RATING_LABELS = getResources().getStringArray(R.array.rating_labels);
        SORT_LABELS = getResources().getStringArray(R.array.sort_labels);

        // Rating spinner
        ArrayAdapter<String> ratingAdapter = new ArrayAdapter<>(requireContext(),
                R.layout.item_spinner, RATING_LABELS);
        ratingAdapter.setDropDownViewResource(R.layout.item_spinner_dropdown);
        spinnerRating.setAdapter(ratingAdapter);
        spinnerRating.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int pos, long id) {
                if (pos == lastRatingPos) return;
                lastRatingPos = pos;
                loadReviews();
            }
            @Override public void onNothingSelected(AdapterView<?> parent) {}
        });

        // Sort spinner
        ArrayAdapter<String> sortAdapter = new ArrayAdapter<>(requireContext(),
                R.layout.item_spinner, SORT_LABELS);
        sortAdapter.setDropDownViewResource(R.layout.item_spinner_dropdown);
        spinnerSort.setAdapter(sortAdapter);
        spinnerSort.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int pos, long id) {
                if (pos == lastSortPos) return;
                lastSortPos = pos;
                loadReviews();
            }
            @Override public void onNothingSelected(AdapterView<?> parent) {}
        });

        loadReviews();
        return root;
    }

    private void loadReviews() {
        showLoading();

        Integer rating = RATING_VALUES[lastRatingPos];
        String sort    = SORT_VALUES[lastSortPos];

        RetrofitClient.getApiService().getReviews(rating, sort, 1, 50, null)
                .enqueue(new Callback<ReviewsResponse>() {
                    @Override
                    public void onResponse(@NonNull Call<ReviewsResponse> call,
                                           @NonNull Response<ReviewsResponse> response) {
                        if (!isAdded()) return;
                        hideLoading();

                        if (response.isSuccessful() && response.body() != null
                                && response.body().success) {
                            List<Review> list = response.body().data;
                            if (list == null || list.isEmpty()) {
                                showEmpty();
                            } else {
                                showList(list);
                            }
                        } else {
                            showError(getString(R.string.error_load_failed));
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<ReviewsResponse> call, @NonNull Throwable t) {
                        if (!isAdded()) return;
                        hideLoading();
                        showError(getString(R.string.error_connection_prefix) + t.getMessage());
                    }
                });
    }

    private void showList(List<Review> list) {
        tvError.setVisibility(View.GONE);
        tvEmpty.setVisibility(View.GONE);
        recyclerView.setVisibility(View.VISIBLE);

        ReviewAdapter adapter = new ReviewAdapter(list, review -> {
            Bundle args = new Bundle();
            args.putSerializable("review", review);
            Navigation.findNavController(requireView())
                    .navigate(R.id.action_reviews_to_review_detail, args);
        });
        recyclerView.setAdapter(adapter);
    }

    private void showLoading() {
        progressBar.setVisibility(View.VISIBLE);
        tvError.setVisibility(View.GONE);
        tvEmpty.setVisibility(View.GONE);
        recyclerView.setVisibility(View.GONE);
    }

    private void hideLoading() {
        progressBar.setVisibility(View.GONE);
    }

    private void showEmpty() {
        tvEmpty.setVisibility(View.VISIBLE);
        recyclerView.setVisibility(View.GONE);
    }

    private void showError(String msg) {
        tvError.setText(msg);
        tvError.setVisibility(View.VISIBLE);
        recyclerView.setVisibility(View.GONE);
    }
}
