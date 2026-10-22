package com.hydro.inspect.service;

import com.hydro.inspect.model.Alarm;
import com.hydro.inspect.model.Defect;
import com.hydro.inspect.model.InspectTask;
import com.hydro.inspect.store.DataStore;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final DataStore store;

    public DashboardService(DataStore store) {
        this.store = store;
    }

    private static String day(String value) {
        if (value == null || value.length() < 10) {
            return value;
        }
        return value.substring(0, 10);
    }

    private static boolean inRange(String value, String startDate, String endDate) {
        String day = day(value);
        if (day == null || day.isEmpty()) {
            return false;
        }
        if (startDate != null && !startDate.isEmpty() && day.compareTo(startDate) < 0) {
            return false;
        }
        return endDate == null || endDate.isEmpty() || day.compareTo(endDate) <= 0;
    }

    public Map<String, Object> overview(String startDate, String endDate) {
        Map<String, Object> data = new LinkedHashMap<String, Object>();

        Map<String, Object> project = new LinkedHashMap<String, Object>();
        project.put("id", store.project.id);
        project.put("name", store.project.name);
        project.put("type", store.project.type);
        project.put("totalCapacity", 1.28);
        project.put("damHeight", store.project.damHeight);
        project.put("damLength", store.project.damLength);
        project.put("normalLevel", store.project.normalLevel);
        project.put("currentLevel", store.project.currentLevel);
        data.put("project", project);

        Map<String, Object> water = new LinkedHashMap<String, Object>();
        water.put("level", store.project.currentLevel);
        water.put("capacity", 1.19);
        water.put("rainfall", 12.6);
        water.put("inflow", 8.4);
        water.put("outflow", 6.2);
        data.put("water", water);

        data.put("onlineRate", 98.6);

        List<Defect> defectList = new ArrayList<Defect>();
        for (Defect d : store.defects.values()) {
            if (inRange(d.foundTime, startDate, endDate)) defectList.add(d);
        }
        int defectTotal = defectList.size();
        int pendingReview = 0;
        int closed = 0;
        for (Defect d : defectList) {
            if ("PENDING_REVIEW".equals(d.status)) pendingReview++;
            if ("CLOSED".equals(d.status)) closed++;
        }
        int taskTotal = 0;
        for (InspectTask task : store.tasks.values()) {
            if (inRange(task.planDate != null ? task.planDate : task.createTime, startDate, endDate)) taskTotal++;
        }
        int activeAlarms = 0;
        int alarmTotal = 0;
        for (Alarm a : store.alarms.values()) {
            if (!inRange(a.time, startDate, endDate)) continue;
            alarmTotal++;
            if ("ACTIVE".equals(a.status)) activeAlarms++;
        }
        Map<String, Object> stats = new LinkedHashMap<String, Object>();
        stats.put("defectTotal", defectTotal);
        stats.put("pendingReview", pendingReview);
        stats.put("taskTotal", taskTotal);
        stats.put("alarmTotal", alarmTotal);
        stats.put("alarmUnread", activeAlarms);
        stats.put("startDate", startDate);
        stats.put("endDate", endDate);
        stats.put("closedRate", defectTotal == 0 ? 0.0 : Math.round(closed * 1000.0 / defectTotal) / 10.0);
        data.put("stats", stats);

        String[] categories = new String[]{"CR", "SP", "CS", "SL", "MS", "JT", "BI", "DF"};
        List<Map<String, Object>> categoryList = new ArrayList<Map<String, Object>>();
        for (String category : categories) {
            int count = 0;
            for (Defect d : defectList) {
                if (d.category.equals(category)) count++;
            }
            Map<String, Object> item = new LinkedHashMap<String, Object>();
            item.put("name", DataStore.categoryName(category));
            item.put("value", count);
            categoryList.add(item);
        }
        data.put("defectCategories", categoryList);

        List<Map<String, Object>> trend = new ArrayList<Map<String, Object>>();
        String[][] days = new String[][]{
                {"10-15", "2", "3"}, {"10-16", "3", "3"}, {"10-17", "1", "2"},
                {"10-18", "4", "4"}, {"10-19", "2", "4"}, {"10-20", "3", "3"}, {"10-21", "1", "2"}
        };
        for (String[] day : days) {
            Map<String, Object> item = new LinkedHashMap<String, Object>();
            item.put("date", day[0]);
            item.put("done", Integer.valueOf(day[1]));
            item.put("total", Integer.valueOf(day[2]));
            trend.add(item);
        }
        data.put("taskTrend", trend);

        List<Alarm> alarmList = new ArrayList<Alarm>();
        for (Alarm a : store.alarms.values()) {
            if (inRange(a.time, startDate, endDate)) alarmList.add(a);
        }
        alarmList.sort(new Comparator<Alarm>() {
            @Override
            public int compare(Alarm a, Alarm b) {
                return b.id.compareTo(a.id);
            }
        });
        List<Map<String, Object>> alarms = new ArrayList<Map<String, Object>>();
        for (Alarm a : alarmList) {
            Map<String, Object> item = new LinkedHashMap<String, Object>();
            item.put("id", a.id);
            item.put("level", a.level);
            item.put("levelName", a.levelName);
            item.put("title", a.title);
            item.put("time", a.time);
            item.put("status", a.status);
            item.put("statusName", a.statusName);
            alarms.add(item);
        }
        data.put("alarms", alarms);
        return data;
    }
}
