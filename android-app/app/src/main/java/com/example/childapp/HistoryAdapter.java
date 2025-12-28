package com.example.childapp;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.example.childapp.data.AppUsageEntity;
import com.example.childapp.data.LocationEntity;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;

public class HistoryAdapter extends RecyclerView.Adapter<HistoryAdapter.ViewHolder> {

    private List<Object> items = new ArrayList<>();
    private final SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.getDefault());

    public void setItems(List<?> newItems) {
        this.items = new ArrayList<>(newItems);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_history, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Object item = items.get(position);
        if (item instanceof LocationEntity) {
            LocationEntity loc = (LocationEntity) item;
            holder.tvTitle.setText("Location");
            holder.tvSubtitle.setText(String.format("Lat: %.4f, Lon: %.4f\nChild ID: %s\n%s", 
                loc.latitude, loc.longitude, loc.childId, dateFormat.format(new Date(loc.timestamp))));
        } else if (item instanceof AppUsageEntity) {
            AppUsageEntity app = (AppUsageEntity) item;
            String status = app.isBlocked ? "[BLOCKED] " : "";
            holder.tvTitle.setText(status + app.packageName);
            holder.tvSubtitle.setText(String.format("Child ID: %s\n%s", app.childId, dateFormat.format(new Date(app.timestamp))));
        }
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvTitle;
        TextView tvSubtitle;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            tvTitle = itemView.findViewById(R.id.tv_title);
            tvSubtitle = itemView.findViewById(R.id.tv_subtitle);
        }
    }
}