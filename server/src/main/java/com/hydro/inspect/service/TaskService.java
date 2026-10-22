package com.hydro.inspect.service;

import com.hydro.inspect.model.InspectImage;
import com.hydro.inspect.model.InspectTask;
import com.hydro.inspect.store.DataStore;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class TaskService {

    private final DataStore store;

    public TaskService(DataStore store) {
        this.store = store;
    }

    public List<InspectTask> list() {
        List<InspectTask> list = new ArrayList<InspectTask>(store.tasks.values());
        list.sort(new Comparator<InspectTask>() {
            @Override
            public int compare(InspectTask a, InspectTask b) {
                return b.id.compareTo(a.id);
            }
        });
        return list;
    }

    public InspectTask create(Map<String, Object> body) {
        InspectTask task = new InspectTask();
        task.id = store.taskSeq.incrementAndGet();
        task.code = "TK-2026-" + String.format("%03d", task.id % 1000);
        task.name = body.get("name") == null ? "未命名巡检任务" : body.get("name").toString();
        task.type = body.get("type") == null ? "日常巡检" : body.get("type").toString();
        task.assignee = body.get("assignee") == null ? "张巡检" : body.get("assignee").toString();
        task.planDate = body.get("planDate") == null ? new SimpleDateFormat("yyyy-MM-dd").format(new Date())
                : body.get("planDate").toString();
        task.createTime = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new Date());
        task.status = "PENDING";
        task.progress = 0;
        task.imageCount = 0;
        task.defectCount = 0;
        store.tasks.put(task.id, task);
        return task;
    }

    public Map<String, Object> detail(Long id) {
        InspectTask task = store.tasks.get(id);
        if (task == null) {
            return null;
        }
        List<Map<String, Object>> images = new ArrayList<Map<String, Object>>();
        for (InspectImage img : store.imagesOfTask(id)) {
            Map<String, Object> item = new LinkedHashMap<String, Object>();
            item.put("id", img.id);
            item.put("name", img.name);
            item.put("url", img.url);
            item.put("status", img.status);
            images.add(item);
        }
        Map<String, Object> data = new LinkedHashMap<String, Object>();
        data.put("task", task);
        data.put("images", images);
        data.put("defects", new ArrayList<Object>(store.defectsOfTask(id)));
        return data;
    }

    public List<Map<String, Object>> upload(Long taskId, MultipartFile[] files) {
        if (store.tasks.get(taskId) == null) {
            return null;
        }
        List<Map<String, Object>> result = new ArrayList<Map<String, Object>>();
        if (files == null) {
            return result;
        }
        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) {
                continue;
            }
            String original = file.getOriginalFilename() == null ? "image.jpg" : file.getOriginalFilename();
            String ext = "";
            int dot = original.lastIndexOf('.');
            if (dot >= 0) {
                ext = original.substring(dot).toLowerCase();
            }
            String fileName = UUID.randomUUID().toString().replace("-", "") + ext;
            try {
                Path target = store.getUploadPath().resolve(fileName);
                Files.copy(file.getInputStream(), target);
            } catch (IOException e) {
                throw new IllegalStateException("Upload failed: " + original, e);
            }
            InspectImage image = store.addImage(taskId, original, "/uploads/" + fileName);
            Map<String, Object> item = new LinkedHashMap<String, Object>();
            item.put("id", image.id);
            item.put("name", image.name);
            item.put("url", image.url);
            result.add(item);
        }
        return result;
    }

    public InspectTask recognizeTask(Long taskId) {
        return store.tasks.get(taskId);
    }
}
