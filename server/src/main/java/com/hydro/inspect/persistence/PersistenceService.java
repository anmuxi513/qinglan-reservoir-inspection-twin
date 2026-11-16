package com.hydro.inspect.persistence;

import com.hydro.inspect.model.RecognitionJob;
import com.hydro.inspect.model.Alarm;
import com.hydro.inspect.model.Defect;
import com.hydro.inspect.model.DefectGeo;
import com.hydro.inspect.model.DefectSize;
import com.hydro.inspect.model.InspectImage;
import com.hydro.inspect.model.InspectTask;
import com.hydro.inspect.model.Landmark;
import com.hydro.inspect.model.Project;
import com.hydro.inspect.model.User;
import com.hydro.inspect.model.WorkOrder;
import com.hydro.inspect.store.DataStore;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.event.EventListener;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import javax.annotation.PreDestroy;
import java.security.MessageDigest;
import java.sql.Date;
import java.sql.Timestamp;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.sql.DataSource;

/**
 * Persistence layer for the in-memory {@link DataStore}.
 *
 * <p>Strategy (small dataset, transactional DELETE + batch INSERT of the whole store):</p>
 * <ul>
 *   <li>startup: empty database -> write current seed; non-empty -> load into DataStore;</li>
 *   <li>after each mutating HTTP request -> flush if the data signature changed;</li>
 *   <li>{@code @Scheduled} fallback every 3s for async writes (mock recognition job progress);</li>
 *   <li>{@code @PreDestroy} flush on shutdown.</li>
 * </ul>
 * <p>H2 (default profile) and MySQL (profile mysql) share the same SQL because the
 * schema scripts keep identical table/column names.</p>
 */
@Service
public class PersistenceService {

    private static final Logger log = LoggerFactory.getLogger(PersistenceService.class);

    private static final long PROJECT_ID = 1L;
    private static final String PROJECT_CODE = "QLSK";
    private static final String MODEL_VERSION = "v0.1.0-mock";

    private static final String[] TABLE_ORDER = new String[]{
            "defect_geo3d", "defect", "ai_job", "image", "inspection_task",
            "work_order", "alarm", "landmark", "sys_user", "project"
    };

    private final DataStore store;
    private final JdbcTemplate jdbc;
    private final TransactionTemplate transactionTemplate;

    @Value("${persistence.enabled:true}")
    private boolean enabled;

    private final Object lock = new Object();
    private volatile long lastSignature = Long.MIN_VALUE;
    private volatile boolean bootstrapped = false;

    private final SimpleDateFormat dateTimeFormat = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
    private final SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd");

    public PersistenceService(DataStore store, JdbcTemplate jdbc, DataSource dataSource) {
        this.store = store;
        this.jdbc = jdbc;
        this.transactionTemplate = new TransactionTemplate(new DataSourceTransactionManager(dataSource));
    }

    // ------------------------------------------------------------------ lifecycle

    @EventListener(ApplicationReadyEvent.class)
    public void bootstrap() {
        if (!enabled) {
            log.info("[persistence] disabled (persistence.enabled=false), memory only");
            return;
        }
        synchronized (lock) {
            try {
                Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM project", Integer.class);
                if (count == null || count == 0) {
                    persistAll();
                    log.info("[persistence] empty database -> seed written: project={}, users={}, landmarks={}, tasks={}, defects={}, alarms={}, workOrders={}",
                            store.project.name, store.users.size(), store.landmarks.size(), store.tasks.size(),
                            store.defects.size(), store.alarms.size(), store.workOrders.size());
                } else {
                    loadAll();
                    log.info("[persistence] loaded from database: project={}, users={}, landmarks={}, tasks={}, images={}, jobs={}, defects={}, alarms={}, workOrders={}",
                            store.project.name, store.users.size(), store.landmarks.size(), store.tasks.size(),
                            store.images.size(), store.jobs.size(), store.defects.size(),
                            store.alarms.size(), store.workOrders.size());
                }
                bootstrapped = true;
                lastSignature = computeSignature();
            } catch (Exception e) {
                log.error("[persistence] bootstrap failed", e);
                throw new IllegalStateException("Persistence bootstrap failed: " + e.getMessage(), e);
            }
        }
    }

    @Scheduled(fixedDelayString = "${persistence.flush-interval-ms:3000}")
    public void scheduledFlush() {
        if (!enabled || !bootstrapped) {
            return;
        }
        try {
            flushIfChanged();
        } catch (Exception e) {
            log.error("[persistence] scheduled flush failed: {}", e.toString());
        }
    }

    @PreDestroy
    public void shutdown() {
        if (!enabled || !bootstrapped) {
            return;
        }
        try {
            synchronized (lock) {
                persistAll();
                lastSignature = computeSignature();
                log.info("[persistence] flushed on shutdown");
            }
        } catch (Exception e) {
            log.error("[persistence] shutdown flush failed: {}", e.toString());
        }
    }

    /** Flush to DB when the in-memory data changed since the last flush. */
    public void flushIfChanged() {
        if (!enabled || !bootstrapped) {
            return;
        }
        synchronized (lock) {
            long current = computeSignature();
            if (current == lastSignature) {
                return;
            }
            persistAll();
            lastSignature = computeSignature();
            log.debug("[persistence] flushed, signature {} -> {}", lastSignature, current);
        }
    }

    // ---------------------------------------------------------------- signature

    /**
     * Cheap change detector over ids/status/progress/counters. recognition async writes change
     * job progress / task counters / defect set, so they are covered here.
     */
    private long computeSignature() {
        long h = 1125899906842597L;
        h = h * 31 + Double.doubleToLongBits(store.project.currentLevel);
        h = h * 31 + store.users.size();
        for (User u : store.users.values()) {
            h = h * 31 + u.id;
            h = h * 31 + u.status;
            h = h * 31 + hash(u.lastLogin);
        }
        h = h * 31 + store.landmarks.size();
        for (InspectTask t : store.tasks.values()) {
            h = h * 31 + t.id;
            h = h * 31 + hash(t.status);
            h = h * 31 + t.progress;
            h = h * 31 + t.imageCount;
            h = h * 31 + t.defectCount;
        }
        for (InspectImage img : store.images.values()) {
            h = h * 31 + img.id;
            h = h * 31 + hash(img.status);
        }
        for (RecognitionJob j : store.jobs.values()) {
            h = h * 31 + j.id;
            h = h * 31 + hash(j.status);
            h = h * 31 + j.progress;
            h = h * 31 + j.done;
            h = h * 31 + j.defectCount;
        }
        for (Defect d : store.defects.values()) {
            h = h * 31 + d.id;
            h = h * 31 + hash(d.status);
            h = h * 31 + hash(d.category);
            h = h * 31 + hash(d.level);
        }
        for (Alarm a : store.alarms.values()) {
            h = h * 31 + a.id;
            h = h * 31 + hash(a.status);
        }
        for (WorkOrder w : store.workOrders.values()) {
            h = h * 31 + w.id;
            h = h * 31 + hash(w.status);
        }
        return h;
    }

    private static long hash(String value) {
        return value == null ? 0 : value.hashCode();
    }

    // ------------------------------------------------------------------ persist

    /** 全量刷新放在单事务内，避免中途失败留下半新半旧的数据。 */
    private void persistAll() {
        transactionTemplate.execute(status -> {
            doPersistAll();
            return null;
        });
    }

    private void doPersistAll() {
        for (String table : TABLE_ORDER) {
            jdbc.update("DELETE FROM " + table);
        }
        persistProject();
        persistUsers();
        persistLandmarks();
        persistTasks();
        persistImages();
        persistJobs();
        persistDefects();
        persistAlarms();
        persistWorkOrders();
    }

    private void persistProject() {
        jdbc.update("INSERT INTO project (id, code, name, type, total_capacity, dam_height, dam_length, "
                        + "normal_level, current_level, lon, lat, origin_lon, origin_lat, origin_elev, status, create_time, update_time) "
                        + "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                PROJECT_ID, PROJECT_CODE, store.project.name, store.project.type, store.project.totalCapacity,
                store.project.damHeight, store.project.damLength, store.project.normalLevel, store.project.currentLevel,
                DataStore.BASE_LON, DataStore.BASE_LAT, DataStore.BASE_LON, DataStore.BASE_LAT, DataStore.BASE_ELEV,
                1, now(), now());
    }

    private void persistUsers() {
        for (User u : store.users.values()) {
            jdbc.update("INSERT INTO sys_user (id, username, password, name, role_code, role_name, dept, status, last_login) "
                            + "VALUES (?,?,?,?,?,?,?,?,?)",
                    u.id, u.username, u.password, u.name, u.role, u.roleName, u.dept, u.status, ts(u.lastLogin));
        }
    }

    private void persistLandmarks() {
        int sort = 0;
        for (Landmark lm : store.landmarks.values()) {
            jdbc.update("INSERT INTO landmark (id, project_id, code, name, category, lon, lat, elev, status, model_type, sort_no) "
                            + "VALUES (?,?,?,?,?,?,?,?,?,?,?)",
                    lm.id, PROJECT_ID, lm.code, lm.name, lm.category, lm.lon, lm.lat, lm.elev, lm.status,
                    lm.modelType, sort++);
        }
    }

    private void persistTasks() {
        for (InspectTask t : store.tasks.values()) {
            jdbc.update("INSERT INTO inspection_task (id, project_id, code, name, type, status, progress, image_count, "
                            + "defect_count, assignee, plan_date, create_time) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
                    t.id, PROJECT_ID, t.code, t.name, t.type, t.status, t.progress, t.imageCount, t.defectCount,
                    t.assignee, date(t.planDate), ts(t.createTime));
        }
    }

    private void persistImages() {
        for (InspectImage img : store.images.values()) {
            jdbc.update("INSERT INTO image (id, project_id, task_id, name, url, status, sha256) VALUES (?,?,?,?,?,?,?)",
                    img.id, PROJECT_ID, img.taskId, img.name, img.url, img.status, sha256(img.url));
        }
    }

    private void persistJobs() {
        for (RecognitionJob j : store.jobs.values()) {
            jdbc.update("INSERT INTO ai_job (id, project_id, task_id, status, progress, total, done, defect_count, model_version) "
                            + "VALUES (?,?,?,?,?,?,?,?,?)",
                    j.id, PROJECT_ID, j.taskId, j.status, j.progress, j.total, j.done, j.defectCount, MODEL_VERSION);
        }
    }

    private void persistDefects() {
        for (Defect d : store.defects.values()) {
            DefectSize size = d.size == null ? new DefectSize(0, 0, 0) : d.size;
            jdbc.update("INSERT INTO defect (id, code, project_id, landmark_id, landmark_code, category, category_name, "
                            + "level, level_value, status, confidence, part, station, length_mm, width_mm, area_m2, found_time, "
                            + "image_id, image_url, ai_advice, ai_model_version) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                    d.id, d.code, PROJECT_ID, d.landmarkPk, d.landmarkId, d.category, d.categoryName,
                    d.level, d.levelValue, d.status, d.confidence, d.part, d.station,
                    size.lengthMm, size.widthMm, size.areaM2, ts(d.foundTime), d.imageId, d.imageUrl,
                    d.aiAdvice, MODEL_VERSION);
            if (d.geo != null) {
                DefectGeo g = d.geo;
                jdbc.update("INSERT INTO defect_geo3d (defect_id, project_id, landmark_code, part, lon, lat, elev, "
                                + "enu_x, enu_y, enu_z, normal_x, normal_y, normal_z, decal_width, decal_height, decal_rotation) "
                                + "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                        d.id, PROJECT_ID, d.landmarkId, d.part, g.lon, g.lat, g.elev,
                        g.enu != null && g.enu.length >= 3 ? g.enu[0] : 0,
                        g.enu != null && g.enu.length >= 3 ? g.enu[1] : 0,
                        g.enu != null && g.enu.length >= 3 ? g.enu[2] : 0,
                        g.normal != null && g.normal.length >= 3 ? g.normal[0] : 0,
                        g.normal != null && g.normal.length >= 3 ? g.normal[1] : 0,
                        g.normal != null && g.normal.length >= 3 ? g.normal[2] : 1,
                        g.decal == null ? null : g.decal.width,
                        g.decal == null ? null : g.decal.height,
                        g.decal == null ? null : g.decal.rotation);
            }
        }
    }

    private void persistAlarms() {
        for (Alarm a : store.alarms.values()) {
            jdbc.update("INSERT INTO alarm (id, project_id, level, level_name, title, content, alarm_time, status, status_name, sensor) "
                            + "VALUES (?,?,?,?,?,?,?,?,?,?)",
                    a.id, PROJECT_ID, a.level, a.levelName, a.title, a.content, ts(a.time), a.status, a.statusName, a.sensor);
        }
    }

    private void persistWorkOrders() {
        for (WorkOrder w : store.workOrders.values()) {
            jdbc.update("INSERT INTO work_order (id, project_id, code, defect_id, defect_code, category, level, assignee, deadline, status) "
                            + "VALUES (?,?,?,?,?,?,?,?,?,?)",
                    w.id, PROJECT_ID, w.code, w.defectId, w.defectCode, w.category, w.level, w.assignee,
                    date(w.deadline), w.status);
        }
    }

    // --------------------------------------------------------------------- load

    private void loadAll() {
        store.users.clear();
        store.landmarks.clear();
        store.tasks.clear();
        store.images.clear();
        store.jobs.clear();
        store.defects.clear();
        store.alarms.clear();
        store.workOrders.clear();
        clearTokens();

        long maxUser = 1000, maxLandmark = 100, maxTask = 200, maxImage = 3000, maxJob = 500,
                maxDefect = 9000, maxAlarm = 700, maxWorkOrder = 800;

        // project
        List<Map<String, Object>> projects = jdbc.queryForList("SELECT * FROM project ORDER BY id");
        if (!projects.isEmpty()) {
            Map<String, Object> r = projects.get(0);
            Project p = new Project();
            p.id = asLong(r.get("id"), PROJECT_ID);
            p.name = asString(r.get("name"), "青岚水库");
            p.type = asString(r.get("type"), "均质土坝");
            p.totalCapacity = asDouble(r.get("total_capacity"), 1.28);
            p.damHeight = asDouble(r.get("dam_height"), 46.8);
            p.damLength = asDouble(r.get("dam_length"), 520);
            p.normalLevel = asDouble(r.get("normal_level"), 132.60);
            p.currentLevel = asDouble(r.get("current_level"), 132.42);
            store.project = p;
        }

        // users
        for (Map<String, Object> r : jdbc.queryForList("SELECT * FROM sys_user ORDER BY id")) {
            User u = new User();
            u.id = asLong(r.get("id"), 0L);
            u.username = asString(r.get("username"), "");
            u.password = asString(r.get("password"), "");
            u.name = asString(r.get("name"), "");
            u.role = asString(r.get("role_code"), "");
            u.roleName = asString(r.get("role_name"), "");
            u.dept = asString(r.get("dept"), "");
            u.status = (int) asLong(r.get("status"), 1);
            u.lastLogin = formatDateTime(r.get("last_login"));
            store.users.put(u.id, u);
            maxUser = Math.max(maxUser, u.id);
        }

        // landmarks
        for (Map<String, Object> r : jdbc.queryForList("SELECT * FROM landmark ORDER BY sort_no, id")) {
            Landmark lm = new Landmark();
            lm.id = asLong(r.get("id"), 0L);
            lm.code = asString(r.get("code"), "");
            lm.name = asString(r.get("name"), "");
            lm.category = asString(r.get("category"), "");
            lm.lon = asDouble(r.get("lon"), 0);
            lm.lat = asDouble(r.get("lat"), 0);
            lm.elev = asDouble(r.get("elev"), 0);
            lm.status = asString(r.get("status"), "NORMAL");
            lm.modelType = asString(r.get("model_type"), "OBLIQUE");
            store.landmarks.put(lm.id, lm);
            maxLandmark = Math.max(maxLandmark, lm.id);
        }

        // tasks
        for (Map<String, Object> r : jdbc.queryForList("SELECT * FROM inspection_task ORDER BY id")) {
            InspectTask t = new InspectTask();
            t.id = asLong(r.get("id"), 0L);
            t.code = asString(r.get("code"), "");
            t.name = asString(r.get("name"), "");
            t.type = asString(r.get("type"), "日常巡检");
            t.status = asString(r.get("status"), "PENDING");
            t.progress = (int) asLong(r.get("progress"), 0);
            t.imageCount = (int) asLong(r.get("image_count"), 0);
            t.defectCount = (int) asLong(r.get("defect_count"), 0);
            t.assignee = asString(r.get("assignee"), "");
            t.planDate = formatDate(r.get("plan_date"));
            t.createTime = formatDateTime(r.get("create_time"));
            store.tasks.put(t.id, t);
            maxTask = Math.max(maxTask, t.id);
        }

        // images
        for (Map<String, Object> r : jdbc.queryForList("SELECT * FROM image ORDER BY id")) {
            InspectImage img = new InspectImage();
            img.id = asLong(r.get("id"), 0L);
            img.taskId = asLongNullable(r.get("task_id"));
            img.name = asString(r.get("name"), "");
            img.url = asString(r.get("url"), "");
            img.status = asString(r.get("status"), "UPLOADED");
            store.images.put(img.id, img);
            maxImage = Math.max(maxImage, img.id);
        }

        // recognition jobs
        for (Map<String, Object> r : jdbc.queryForList("SELECT * FROM ai_job ORDER BY id")) {
            RecognitionJob j = new RecognitionJob();
            j.id = asLong(r.get("id"), 0L);
            j.taskId = asLongNullable(r.get("task_id"));
            j.status = asString(r.get("status"), "SUCCESS");
            j.progress = (int) asLong(r.get("progress"), 0);
            j.total = (int) asLong(r.get("total"), 0);
            j.done = (int) asLong(r.get("done"), 0);
            j.defectCount = (int) asLong(r.get("defect_count"), 0);
            store.jobs.put(j.id, j);
            maxJob = Math.max(maxJob, j.id);
        }

        // geo3d first, then defects reference it
        Map<Long, DefectGeo> geoByDefect = new HashMap<Long, DefectGeo>();
        for (Map<String, Object> r : jdbc.queryForList("SELECT * FROM defect_geo3d ORDER BY defect_id")) {
            DefectGeo g = new DefectGeo();
            g.lon = asDouble(r.get("lon"), 0);
            g.lat = asDouble(r.get("lat"), 0);
            g.elev = asDouble(r.get("elev"), 0);
            g.enu = new double[]{asDouble(r.get("enu_x"), 0), asDouble(r.get("enu_y"), 0), asDouble(r.get("enu_z"), 0)};
            g.normal = new double[]{asDouble(r.get("normal_x"), 0), asDouble(r.get("normal_y"), 0), asDouble(r.get("normal_z"), 1)};
            g.decal = new DefectGeo.Decal();
            g.decal.width = asDouble(r.get("decal_width"), 0);
            g.decal.height = asDouble(r.get("decal_height"), 0);
            g.decal.rotation = asDouble(r.get("decal_rotation"), 0);
            geoByDefect.put(asLong(r.get("defect_id"), 0L), g);
        }

        // defects
        for (Map<String, Object> r : jdbc.queryForList("SELECT * FROM defect ORDER BY id")) {
            Defect d = new Defect();
            d.id = asLong(r.get("id"), 0L);
            d.code = asString(r.get("code"), "");
            d.landmarkPk = asLongNullable(r.get("landmark_id"));
            d.landmarkId = asString(r.get("landmark_code"), "");
            d.category = asString(r.get("category"), "CR");
            d.categoryName = asString(r.get("category_name"), DataStore.categoryName(d.category));
            d.level = asString(r.get("level"), "Ⅱ");
            d.levelValue = (int) asLong(r.get("level_value"), 2);
            d.status = asString(r.get("status"), "PENDING_REVIEW");
            Double confidence = asDoubleNullable(r.get("confidence"));
            d.confidence = confidence == null ? 0.8 : confidence;
            d.part = asString(r.get("part"), "");
            d.station = asString(r.get("station"), "");
            d.size = new DefectSize(asDouble(r.get("length_mm"), 0), asDouble(r.get("width_mm"), 0),
                    asDouble(r.get("area_m2"), 0));
            d.foundTime = formatDateTime(r.get("found_time"));
            d.imageId = asLongNullable(r.get("image_id"));
            d.imageUrl = asString(r.get("image_url"), "");
            d.aiAdvice = asString(r.get("ai_advice"), "");
            d.geo = geoByDefect.get(d.id);
            store.defects.put(d.id, d);
            maxDefect = Math.max(maxDefect, d.id);
        }

        // alarms
        for (Map<String, Object> r : jdbc.queryForList("SELECT * FROM alarm ORDER BY id")) {
            Alarm a = new Alarm();
            a.id = asLong(r.get("id"), 0L);
            a.level = asString(r.get("level"), "BLUE");
            a.levelName = asString(r.get("level_name"), "蓝色");
            a.title = asString(r.get("title"), "");
            a.content = asString(r.get("content"), "");
            a.time = formatDateTime(r.get("alarm_time"));
            a.status = asString(r.get("status"), "ACTIVE");
            a.statusName = asString(r.get("status_name"), "未确认");
            a.sensor = asString(r.get("sensor"), "");
            store.alarms.put(a.id, a);
            maxAlarm = Math.max(maxAlarm, a.id);
        }

        // work orders
        for (Map<String, Object> r : jdbc.queryForList("SELECT * FROM work_order ORDER BY id")) {
            WorkOrder w = new WorkOrder();
            w.id = asLong(r.get("id"), 0L);
            w.code = asString(r.get("code"), "");
            w.defectId = asLongNullable(r.get("defect_id"));
            w.defectCode = asString(r.get("defect_code"), "");
            w.category = asString(r.get("category"), "");
            w.level = asString(r.get("level"), "");
            w.assignee = asString(r.get("assignee"), "");
            w.deadline = formatDate(r.get("deadline"));
            w.status = asString(r.get("status"), "PENDING");
            w.createTime = formatDateTime(r.get("create_time"));
            store.workOrders.put(w.id, w);
            maxWorkOrder = Math.max(maxWorkOrder, w.id);
        }

        // 一致性修复：按关系重算任务影像/病害计数；把"任务 RUNNING 但无运行中 job"的残留状态纠正为 REVIEWING
        boolean repaired = false;
        for (InspectTask t : store.tasks.values()) {
            int images = 0;
            int defects = 0;
            for (InspectImage img : store.images.values()) {
                if (t.id.equals(img.taskId)) {
                    images++;
                }
            }
            for (Defect d : store.defects.values()) {
                InspectImage img = d.imageId == null ? null : store.images.get(d.imageId);
                if (img != null && t.id.equals(img.taskId)) {
                    defects++;
                }
            }
            if (t.imageCount != images || t.defectCount != defects) {
                t.imageCount = images;
                t.defectCount = defects;
                repaired = true;
            }
            if ("RUNNING".equals(t.status)) {
                boolean runningJob = false;
                boolean successJob = false;
                for (RecognitionJob j : store.jobs.values()) {
                    if (t.id.equals(j.taskId)) {
                        if ("RUNNING".equals(j.status)) {
                            runningJob = true;
                        }
                        if ("SUCCESS".equals(j.status)) {
                            successJob = true;
                        }
                    }
                }
                if (!runningJob && successJob) {
                    t.status = "REVIEWING";
                    repaired = true;
                }
            }
        }
        if (repaired) {
            persistAll();
            log.info("[persistence] repaired task counters/states after load and flushed");
        }

        store.userSeq.set(maxUser + 1);
        store.landmarkSeq.set(maxLandmark + 1);
        store.taskSeq.set(maxTask + 1);
        store.imageSeq.set(maxImage + 1);
        store.jobSeq.set(maxJob + 1);
        store.defectSeq.set(maxDefect + 1);
        store.alarmSeq.set(maxAlarm + 1);
        store.workOrderSeq.set(maxWorkOrder + 1);
    }

    private void clearTokens() {
        store.tokens.clear();
    }

    // ------------------------------------------------------------------ helpers

    private Timestamp now() {
        return new Timestamp(System.currentTimeMillis());
    }

    private Timestamp ts(String value) {
        if (value == null || value.trim().length() == 0) {
            return null;
        }
        try {
            return new Timestamp(dateTimeFormat.parse(value.trim()).getTime());
        } catch (Exception e) {
            try {
                return new Timestamp(dateFormat.parse(value.trim()).getTime());
            } catch (Exception ignored) {
                return null;
            }
        }
    }

    private Date date(String value) {
        if (value == null || value.trim().length() == 0) {
            return null;
        }
        try {
            return new Date(dateFormat.parse(value.trim()).getTime());
        } catch (Exception ignored) {
            return null;
        }
    }

    private String formatDateTime(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof Timestamp) {
            return dateTimeFormat.format((Timestamp) value);
        }
        if (value instanceof java.util.Date) {
            return dateTimeFormat.format((java.util.Date) value);
        }
        return value.toString();
    }

    private String formatDate(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof Date) {
            return dateFormat.format((Date) value);
        }
        if (value instanceof java.util.Date) {
            return dateFormat.format((java.util.Date) value);
        }
        return value.toString();
    }

    private static String asString(Object value, String fallback) {
        if (value == null) {
            return fallback;
        }
        String s = value.toString();
        return s.length() == 0 ? fallback : s;
    }

    private static long asLong(Object value, long fallback) {
        if (value instanceof Number) {
            return ((Number) value).longValue();
        }
        if (value != null) {
            try {
                return Long.parseLong(value.toString());
            } catch (NumberFormatException ignored) {
                return fallback;
            }
        }
        return fallback;
    }

    private static Long asLongNullable(Object value) {
        return value == null ? null : Long.valueOf(asLong(value, 0L));
    }

    private static double asDouble(Object value, double fallback) {
        if (value instanceof Number) {
            return ((Number) value).doubleValue();
        }
        if (value != null) {
            try {
                return Double.parseDouble(value.toString());
            } catch (NumberFormatException ignored) {
                return fallback;
            }
        }
        return fallback;
    }

    private static Double asDoubleNullable(Object value) {
        return value == null ? null : Double.valueOf(asDouble(value, 0));
    }

    private static String sha256(String text) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest((text == null ? "" : text).getBytes("UTF-8"));
            StringBuilder sb = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            return "0000000000000000000000000000000000000000000000000000000000000000";
        }
    }

    /** For diagnostics (health endpoint / logs). */
    public Map<String, Object> status() {
        Map<String, Object> status = new LinkedHashMap<String, Object>();
        status.put("enabled", enabled);
        status.put("bootstrapped", bootstrapped);
        status.put("lastSignature", lastSignature);
        status.put("tables", new ArrayList<String>(java.util.Arrays.asList(TABLE_ORDER)));
        return status;
    }
}
