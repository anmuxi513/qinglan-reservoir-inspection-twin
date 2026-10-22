package com.hydro.inspect.service;

import com.hydro.inspect.model.Defect;
import com.hydro.inspect.store.DataStore;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class DefectService {

    private final DataStore store;

    public DefectService(DataStore store) {
        this.store = store;
    }

    public Map<String, Object> page(String status, String category, String level, int page, int size) {
        List<Defect> all = new ArrayList<Defect>();
        for (Defect d : store.defects.values()) {
            if (status != null && status.length() > 0 && !status.equals(d.status)) continue;
            if (category != null && category.length() > 0 && !category.equals(d.category)) continue;
            if (level != null && level.length() > 0 && !level.equals(d.level)) continue;
            all.add(d);
        }
        all.sort(new Comparator<Defect>() {
            @Override
            public int compare(Defect a, Defect b) {
                return b.id.compareTo(a.id);
            }
        });
        int total = all.size();
        int from = Math.max(0, (page - 1) * size);
        int to = Math.min(total, from + size);
        List<Defect> list = from >= total ? new ArrayList<Defect>() : new ArrayList<Defect>(all.subList(from, to));
        Map<String, Object> data = new LinkedHashMap<String, Object>();
        data.put("total", total);
        data.put("list", list);
        data.put("page", page);
        data.put("size", size);
        return data;
    }

    public Defect get(Long id) {
        return store.defects.get(id);
    }

    public Defect review(Long id, Map<String, Object> body) {
        Defect d = store.defects.get(id);
        if (d == null) {
            return null;
        }
        String action = body.get("action") == null ? "" : body.get("action").toString().toUpperCase();
        if (body.get("category") != null && body.get("category").toString().length() > 0) {
            d.category = body.get("category").toString();
            d.categoryName = DataStore.categoryName(d.category);
        }
        if (body.get("level") != null && body.get("level").toString().length() > 0) {
            d.level = body.get("level").toString();
            d.levelValue = levelValue(d.level);
        }
        if ("CONFIRM".equals(action)) {
            d.status = "TODO";
            d.aiAdvice = (d.aiAdvice == null ? "" : d.aiAdvice) + "；已复核确认（" + d.category + "/" + d.level + "）";
        } else if ("REJECT".equals(action)) {
            d.status = "CLOSED";
            d.aiAdvice = (d.aiAdvice == null ? "" : d.aiAdvice) + "；复核驳回（误报/重复），已关闭";
        }
        return d;
    }

    public static int levelValue(String level) {
        if ("I".equals(level) || "Ⅰ".equals(level)) return 1;
        if ("II".equals(level) || "Ⅱ".equals(level)) return 2;
        if ("III".equals(level) || "Ⅲ".equals(level)) return 3;
        return 4;
    }

    public List<Map<String, Object>> geoList() {
        List<Defect> all = new ArrayList<Defect>(store.defects.values());
        all.sort(new Comparator<Defect>() {
            @Override
            public int compare(Defect a, Defect b) {
                return a.id.compareTo(b.id);
            }
        });
        List<Map<String, Object>> list = new ArrayList<Map<String, Object>>();
        for (Defect d : all) {
            Map<String, Object> item = new LinkedHashMap<String, Object>();
            item.put("id", d.id);
            item.put("code", d.code);
            item.put("category", d.category);
            item.put("level", d.level);
            item.put("status", d.status);
            item.put("confidence", d.confidence);
            item.put("lon", d.geo == null ? 0 : d.geo.lon);
            item.put("lat", d.geo == null ? 0 : d.geo.lat);
            item.put("elev", d.geo == null ? 0 : d.geo.elev);
            item.put("enu", d.geo == null ? new double[]{0, 0, 0} : d.geo.enu);
            item.put("normal", d.geo == null ? new double[]{0, 0, 1} : d.geo.normal);
            item.put("size", d.size);
            item.put("part", d.part);
            item.put("station", d.station);
            item.put("foundTime", d.foundTime);
            item.put("imageUrl", d.imageUrl);
            list.add(item);
        }
        return list;
    }
}
