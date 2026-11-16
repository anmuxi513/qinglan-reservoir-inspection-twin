package com.hydro.inspect.store;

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
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * MVP in-memory data store and seed data.
 * All collections are ConcurrentHashMap; ids come from AtomicLong.
 * For production replace this class with MySQL/MyBatis repositories (see README).
 */
@Component
public class DataStore {

    // ---- geo base of Qinglan reservoir (dam axis origin) ----
    public static final double BASE_LON = 118.64127;
    public static final double BASE_LAT = 30.21386;
    public static final double BASE_ELEV = 133.20;
    public static final double METERS_PER_DEG_LAT = 110574.0;
    public static final double METERS_PER_DEG_LON = 111320.0 * Math.cos(Math.toRadians(BASE_LAT));

    /** token -> userId */
    public final Map<String, Long> tokens = new ConcurrentHashMap<String, Long>();
    public final Map<Long, User> users = new ConcurrentHashMap<Long, User>();
    public final Map<Long, Landmark> landmarks = new ConcurrentHashMap<Long, Landmark>();
    public final Map<Long, InspectTask> tasks = new ConcurrentHashMap<Long, InspectTask>();
    public final Map<Long, InspectImage> images = new ConcurrentHashMap<Long, InspectImage>();
    public final Map<Long, RecognitionJob> jobs = new ConcurrentHashMap<Long, RecognitionJob>();
    public final Map<Long, Defect> defects = new ConcurrentHashMap<Long, Defect>();
    public final Map<Long, Alarm> alarms = new ConcurrentHashMap<Long, Alarm>();
    public final Map<Long, WorkOrder> workOrders = new ConcurrentHashMap<Long, WorkOrder>();

    public Project project = new Project();

    public final AtomicLong userSeq = new AtomicLong(1000);
    public final AtomicLong landmarkSeq = new AtomicLong(100);
    public final AtomicLong taskSeq = new AtomicLong(200);
    public final AtomicLong imageSeq = new AtomicLong(3000);
    public final AtomicLong jobSeq = new AtomicLong(500);
    public final AtomicLong defectSeq = new AtomicLong(9000);
    public final AtomicLong alarmSeq = new AtomicLong(700);
    public final AtomicLong workOrderSeq = new AtomicLong(800);

    private Long wkImage0236;
    private Long wkImage0035;
    private Long wkImage0069;
    private Long wkImage0074;
    private Long wkImage0187;
    private Long wkImage0216;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    private Path uploadPath;

    @PostConstruct
    public void init() {
        this.uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(uploadPath);
        } catch (IOException e) {
            throw new IllegalStateException("Cannot create upload dir: " + uploadPath, e);
        }
        seedUsers();
        seedProject();
        seedLandmarks();
        seedTasks();
        seedImages();
        seedDefects();
        seedAlarms();
        seedWorkOrders();
    }

    // ---------------------------------------------------------------- helpers

    public Path getUploadPath() {
        return uploadPath;
    }

    public void putUser(User user) {
        users.put(user.id, user);
    }

    public User findUserByUsername(String username) {
        for (User u : users.values()) {
            if (u.username.equalsIgnoreCase(username)) {
                return u;
            }
        }
        return null;
    }

    public User userByToken(String token) {
        if (token == null) {
            return null;
        }
        Long userId = tokens.get(token);
        return userId == null ? null : users.get(userId);
    }

    public static Map<String, Object> map(Object... kv) {
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        for (int i = 0; i + 1 < kv.length; i += 2) {
            m.put(String.valueOf(kv[i]), kv[i + 1]);
        }
        return m;
    }

    public List<InspectImage> imagesOfTask(Long taskId) {
        List<InspectImage> list = new ArrayList<InspectImage>();
        for (InspectImage img : images.values()) {
            if (taskId.equals(img.taskId)) {
                list.add(img);
            }
        }
        list.sort(new Comparator<InspectImage>() {
            @Override
            public int compare(InspectImage a, InspectImage b) {
                return a.id.compareTo(b.id);
            }
        });
        return list;
    }

    public List<Defect> defectsOfTask(Long taskId) {
        List<Defect> list = new ArrayList<Defect>();
        List<Long> imageIds = new ArrayList<Long>();
        for (InspectImage img : imagesOfTask(taskId)) {
            imageIds.add(img.id);
        }
        for (Defect d : defects.values()) {
            if (d.imageId != null && imageIds.contains(d.imageId)) {
                list.add(d);
            }
        }
        return list;
    }

    public String writeText(String fileName, String content) {
        try {
            Files.write(uploadPath.resolve(fileName), content.getBytes(StandardCharsets.UTF_8));
            return fileName;
        } catch (IOException e) {
            throw new IllegalStateException("Write file failed: " + fileName, e);
        }
    }

    /** Build a DefectGeo from local ENU coordinates (metres, origin at dam crest axis point). */
    public DefectGeo geo(double east, double north, double up, double nx, double ny, double nz,
                         double decalWidth, double decalHeight, double decalRotation) {
        DefectGeo g = new DefectGeo();
        g.enu = new double[]{round(east), round(north), round(up)};
        g.normal = new double[]{round(nx), round(ny), round(nz)};
        g.lon = round6(BASE_LON + east / METERS_PER_DEG_LON);
        g.lat = round6(BASE_LAT + north / METERS_PER_DEG_LAT);
        g.elev = round(BASE_ELEV + up);
        g.decal = new DefectGeo.Decal();
        g.decal.width = decalWidth;
        g.decal.height = decalHeight;
        g.decal.rotation = decalRotation;
        return g;
    }

    private static double round(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    private static double round6(double v) {
        return Math.round(v * 1000000.0) / 1000000.0;
    }

    // ---------------------------------------------------------------- seeds

    private void seedUsers() {
        putUser(new User(userSeq.incrementAndGet(), "admin", "admin123", "王超管", "SUPER_ADMIN", "超级管理员", "综合办公室"));
        putUser(new User(userSeq.incrementAndGet(), "manager", "demo123", "陈工", "PROJECT_ADMIN", "工程管理员", "工程技术科"));
        putUser(new User(userSeq.incrementAndGet(), "inspector", "demo123", "张巡检", "INSPECTOR", "巡检员", "无人机巡检班"));
        putUser(new User(userSeq.incrementAndGet(), "duty", "demo123", "李值班", "DUTY_DISPATCHER", "值班调度员", "防汛调度科"));
        putUser(new User(userSeq.incrementAndGet(), "leader", "demo123", "赵主任", "UNIT_LEADER", "单位领导", "单位领导"));
        putUser(new User(userSeq.incrementAndGet(), "expert", "demo123", "孙专家", "READONLY_EXPERT", "只读专家", "外部专家"));
        for (User u : users.values()) {
            u.lastLogin = "2026-10-20 08:30:00";
        }
    }

    private void seedProject() {
        project.id = 1L;
        project.name = "青岚水库";
        project.type = "均质土坝";
        project.totalCapacity = 1.28;
        project.damHeight = 46.8;
        project.damLength = 520;
        project.normalLevel = 132.60;
        project.currentLevel = 132.42;
    }

    private Landmark addLandmark(String code, String name, String category, double east, double north,
                                 double up, String status, String modelType) {
        Landmark lm = new Landmark();
        lm.id = landmarkSeq.incrementAndGet();
        lm.code = code;
        lm.name = name;
        lm.category = category;
        lm.lon = round6(BASE_LON + east / METERS_PER_DEG_LON);
        lm.lat = round6(BASE_LAT + north / METERS_PER_DEG_LAT);
        lm.elev = round(BASE_ELEV + up);
        lm.status = status;
        lm.modelType = modelType;
        landmarks.put(lm.id, lm);
        return lm;
    }

    private void seedLandmarks() {
        addLandmark("LM-QH-DB-01", "主坝", "大坝", 0, 0, 0, "NORMAL", "OBLIQUE");
        addLandmark("LM-QH-DB-02", "副坝", "大坝", 320, 40, -2, "NORMAL", "OBLIQUE");
        addLandmark("LM-QH-YH-01", "溢洪道", "溢洪道", -180, 30, -8, "WATCH", "BIM");
        addLandmark("LM-QH-YH-02", "溢洪道闸门", "闸门", -180, 34, -6, "WATCH", "BIM");
        addLandmark("LM-QH-SS-01", "输水洞进口", "输水", 240, -26, -12, "NORMAL", "BIM");
        addLandmark("LM-QH-SS-02", "输水洞出口", "输水", 250, 18, -20, "NORMAL", "BIM");
        addLandmark("LM-QH-DZ-01", "坝后电站", "电站", 350, 120, -30, "NORMAL", "BIM");
        addLandmark("LM-QH-GL-01", "管理房", "房建", 420, 160, -28, "NORMAL", "OBLIQUE");
        addLandmark("LM-QH-SW-01", "水文站", "水文", 430, 150, -29, "NORMAL", "BIM");
        addLandmark("LM-QH-SW-02", "量水堰", "水文", 60, 95, -34, "NORMAL", "BIM");
        addLandmark("LM-QH-DL-01", "坝顶道路", "道路", -60, 4, 0, "NORMAL", "OBLIQUE");
        addLandmark("LM-QH-JC-01", "监测设施", "监测", -20, -6, 1, "NORMAL", "SYMBOL");
    }

    private String svg(String title, String subtitle, String color) {
        return "<svg xmlns='http://www.w3.org/2000/svg' width='960' height='640'>"
                + "<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'>"
                + "<stop offset='0' stop-color='#8d9aa6'/><stop offset='1' stop-color='#4d5964'/>"
                + "</linearGradient></defs>"
                + "<rect width='960' height='640' fill='url(#g)'/>"
                + "<path d='M80 470 C 250 380, 420 520, 640 420 S 860 380, 900 430' stroke='#20242a' stroke-width='7' fill='none'/>"
                + "<path d='M120 520 C 300 470, 500 560, 760 480' stroke='#2d3339' stroke-width='4' fill='none' opacity='0.7'/>"
                + "<circle cx='620' cy='430' r='46' fill='none' stroke='" + color + "' stroke-width='5'/>"
                + "<text x='48' y='70' font-family='sans-serif' font-size='40' fill='#ffffff'>" + title + "</text>"
                + "<text x='48' y='118' font-family='sans-serif' font-size='24' fill='#ffd97a'>" + subtitle + "</text>"
                + "<text x='48' y='606' font-family='sans-serif' font-size='20' fill='#dfe6ee'>青岚水库 · 示例影像（MVP 种子数据）</text>"
                + "</svg>";
    }

    private void seedImages() {
        String f1 = "sample_crack.svg";
        String f2 = "sample_seep.svg";
        String f3 = "sample_spall.svg";
        String f4 = "sample_slope.svg";
        String f5 = "sample_rust.svg";
        writeText(f1, svg("CR 裂缝示例影像", "QLSK / LM-QH-DB-01 / 2026-10-18", "#ffd166"));
        writeText(f2, svg("SP 渗漏示例影像", "QLSK / LM-QH-DB-01 / 2026-10-18", "#63e6ff"));
        writeText(f3, svg("CS 剥落示例影像", "QLSK / LM-QH-YH-01 / 2026-10-18", "#ff9f68"));
        writeText(f4, svg("SL 护坡塌陷示例影像", "QLSK / LM-QH-DB-01 / 2026-10-19", "#ff7b7b"));
        writeText(f5, svg("MS 锈蚀示例影像", "QLSK / LM-QH-YH-02 / 2026-10-19", "#c9a227"));

        Long task1 = taskIdByCode("TK-2026-001");
        Long task2 = taskIdByCode("TK-2026-002");
        addImage(task1, "QLSK_20261018_A01_0001.jpg", "/uploads/" + f1);
        addImage(task1, "QLSK_20261018_A01_0002.jpg", "/uploads/" + f2);
        addImage(task1, "QLSK_20261018_A01_0003.jpg", "/uploads/" + f3);
        addImage(task2, "QLSK_20261020_A02_0001.jpg", "/uploads/" + f4);
        addImage(task2, "QLSK_20261020_A02_0002.jpg", "/uploads/" + f5);

        Long task4 = taskIdByCode("TK-2026-004");
        wkImage0236 = addImage(task4, "weikeng_5508_0236.JPG", "/uploads/weikeng_5508_0236.JPG").id;
        wkImage0035 = addImage(task4, "weikeng_5007_0035.JPG", "/uploads/weikeng_5007_0035.JPG").id;
        wkImage0069 = addImage(task4, "weikeng_5049_0069.JPG", "/uploads/weikeng_5049_0069.JPG").id;
        wkImage0074 = addImage(task4, "weikeng_5055_0074.JPG", "/uploads/weikeng_5055_0074.JPG").id;
        wkImage0187 = addImage(task4, "weikeng_5408_0187.JPG", "/uploads/weikeng_5408_0187.JPG").id;
        wkImage0216 = addImage(task4, "weikeng_5443_0216.JPG", "/uploads/weikeng_5443_0216.JPG").id;
    }

    public InspectImage addImage(Long taskId, String name, String url) {
        InspectImage img = new InspectImage(imageSeq.incrementAndGet(), taskId, name, url, "UPLOADED");
        images.put(img.id, img);
        InspectTask task = tasks.get(taskId);
        if (task != null) {
            task.imageCount = imagesOfTask(taskId).size();
        }
        return img;
    }

    public Long taskIdByCode(String code) {
        for (InspectTask t : tasks.values()) {
            if (t.code.equals(code)) {
                return t.id;
            }
        }
        return null;
    }

    private InspectTask addTask(String code, String name, String type, String status, int progress,
                                String assignee, String planDate, String createTime) {
        InspectTask task = new InspectTask();
        task.id = taskSeq.incrementAndGet();
        task.code = code;
        task.name = name;
        task.type = type;
        task.status = status;
        task.progress = progress;
        task.assignee = assignee;
        task.planDate = planDate;
        task.createTime = createTime;
        tasks.put(task.id, task);
        return task;
    }

    private void seedTasks() {
        addTask("TK-2026-001", "2026年汛后坝体巡检", "汛后检查", "DONE", 100, "张巡检", "2026-10-18", "2026-10-17 09:00:00");
        addTask("TK-2026-002", "10月日常巡检（坝顶与下游坡）", "日常巡检", "REVIEWING", 80, "张巡检", "2026-10-20", "2026-10-19 08:30:00");
        addTask("TK-2026-003", "溢洪道专项检查", "专项检查", "PENDING", 0, "张巡检", "2026-10-25", "2026-10-21 09:10:00");
        addTask("TK-2026-004", "尾坑水库现场巡检（2026-11-08）", "专项检查", "REVIEWING", 100, "张巡检", "2026-11-08", "2026-11-08 09:40:00");
        tasks.get(taskIdByCode("TK-2026-001")).defectCount = 3;
        tasks.get(taskIdByCode("TK-2026-002")).defectCount = 2;
        tasks.get(taskIdByCode("TK-2026-004")).defectCount = 6;
    }

    private Defect addDefect(Long imageId, String category, String level, int levelValue, String status,
                             double confidence, String part, String station, double lengthMm, double widthMm,
                             double areaM2, String foundTime, String landmarkCode, String aiAdvice,
                             double east, double north, double up, double nx, double ny, double nz,
                             double decalW, double decalH, double decalRot) {
        Defect d = new Defect();
        d.id = defectSeq.incrementAndGet();
        d.category = category;
        d.categoryName = categoryName(category);
        d.code = "QLSK-" + category + "-2026-" + String.format("%04d", d.id % 10000);
        d.level = level;
        d.levelValue = levelValue;
        d.status = status;
        d.confidence = confidence;
        d.part = part;
        d.station = station;
        d.size = new DefectSize(lengthMm, widthMm, areaM2);
        d.foundTime = foundTime;
        d.imageId = imageId;
        InspectImage img = imageId == null ? null : images.get(imageId);
        d.imageUrl = img == null ? "/uploads/sample_crack.svg" : img.url;
        d.landmarkId = landmarkCode;
        d.landmarkPk = null;
        for (Landmark lm : landmarks.values()) {
            if (lm.code.equals(landmarkCode)) {
                d.landmarkPk = lm.id;
                break;
            }
        }
        d.aiAdvice = aiAdvice;
        d.geo = geo(east, north, up, nx, ny, nz, decalW, decalH, decalRot);
        defects.put(d.id, d);
        return d;
    }

    /** Add a defect using its real WGS84 coordinate (field photo). */
    private Defect addDefectAt(Long imageId, String category, String level, int levelValue, String status,
                               double confidence, String part, String station, double lengthMm, double widthMm,
                               double areaM2, String foundTime, String aiAdvice,
                               double lon, double lat, double elev, double decalW, double decalH, double decalRot) {
        Defect d = new Defect();
        d.id = defectSeq.incrementAndGet();
        d.category = category;
        d.categoryName = categoryName(category);
        d.code = "WKSK-" + category + "-2026-" + String.format("%04d", d.id % 10000);
        d.level = level;
        d.levelValue = levelValue;
        d.status = status;
        d.confidence = confidence;
        d.part = part;
        d.station = station;
        d.size = new DefectSize(lengthMm, widthMm, areaM2);
        d.foundTime = foundTime;
        d.imageId = imageId;
        InspectImage img = imageId == null ? null : images.get(imageId);
        d.imageUrl = img == null ? "/uploads/weikeng_5508_0236.JPG" : img.url;
        d.landmarkId = "LM-WK-SITE-01";
        d.landmarkPk = null;
        d.aiAdvice = aiAdvice;
        DefectGeo g = new DefectGeo();
        g.lon = round6(lon);
        g.lat = round6(lat);
        g.elev = round(elev);
        g.enu = new double[0];
        g.normal = new double[]{0, 0, 1};
        g.decal = new DefectGeo.Decal();
        g.decal.width = decalW;
        g.decal.height = decalH;
        g.decal.rotation = decalRot;
        d.geo = g;
        defects.put(d.id, d);
        return d;
    }
    public static String categoryName(String category) {
        if ("CR".equals(category)) return "裂缝";
        if ("SP".equals(category)) return "渗漏/渗水";
        if ("CS".equals(category)) return "剥落/露筋";
        if ("SL".equals(category)) return "护坡塌陷/冲沟";
        if ("MS".equals(category)) return "金属结构锈蚀";
        if ("JT".equals(category)) return "止水失效";
        if ("BI".equals(category)) return "生物侵害";
        if ("DF".equals(category)) return "形变位移";
        return category;
    }

    private void seedDefects() {
        addDefect(3001L, "CR", "Ⅱ", 2, "PENDING_REVIEW", 0.94, "坝顶", "K0+120", 2350, 3.2, 0.75,
                "2026-10-18 09:12:00", "LM-QH-DL-01", "裂缝宽度 3.2mm，建议清缝后柔性封堵并加密观测",
                120, 2, 0.5, 0, 0, 1, 3.2, 0.35, 12);
        addDefect(3002L, "SP", "Ⅰ", 1, "PENDING_REVIEW", 0.89, "下游坝坡", "K0+300", 4200, 0, 12.5,
                "2026-10-18 09:20:00", "LM-QH-DB-01", "疑似集中渗水，建议立即现场核查并加密渗压观测",
                210, 18, -22, 0, 0.87, 0.5, 4.5, 3.0, 0);
        addDefect(3003L, "CS", "Ⅲ", 3, "TODO", 0.82, "溢洪道边墙", "K0+000", 800, 0, 1.2,
                "2026-10-18 10:05:00", "LM-QH-YH-01", "保护层剥落，建议凿除松散层后修补",
                -150, 30, -8, -1, 0, 0, 1.2, 0.8, 25);
        addDefect(3004L, "SL", "Ⅱ", 2, "PROCESSING", 0.91, "上游坝坡", "K0+180", 1800, 0, 6.8,
                "2026-10-19 08:45:00", "LM-QH-DB-01", "护坡局部塌陷，建议清除松动块石并回填压实",
                110, -26, -18, 0, -0.87, 0.5, 6.0, 4.0, 0);
        addDefect(3005L, "MS", "Ⅳ", 4, "CLOSED", 0.86, "溢洪道闸门", "K0+000", 120, 0, 0.35,
                "2026-10-19 09:30:00", "LM-QH-YH-02", "漆膜锈斑，已除锈补漆并复检通过",
                -180, 34, -5, 0, 0, 1, 0.8, 0.5, 0);
        addDefect(null, "JT", "Ⅲ", 3, "TODO", 0.78, "输水洞进口", "K0+000", 600, 0, 0.9,
                "2026-10-19 10:10:00", "LM-QH-SS-01", "止水带老化外露，建议大修期更换止水",
                240, -24, -12, -1, 0, 0, 1.4, 0.9, 0);
        addDefect(null, "BI", "Ⅳ", 4, "CLOSED", 0.84, "坝脚", "K0+420", 900, 0, 4.2,
                "2026-10-20 14:20:00", "LM-QH-DB-01", "坡脚杂草灌木，已清理并安排巡护",
                200, 26, -38, 0, 0.6, 0.8, 5.0, 3.0, 0);
        addDefect(null, "DF", "Ⅱ", 2, "PENDING_REVIEW", 0.80, "坝顶", "K0+060", 0, 0, 0,
                "2026-10-20 16:00:00", "LM-QH-JC-01", "监测数据异常（SELF 范围仅演示）：建议加密观测并复核",
                60, -2, 1.2, 0, 0, 1, 1.2, 1.2, 0);

        // 2026-11-08 尾坑水库现场巡检照片（DJI M3E EXIF 经纬度；elev 为地面高程）
        addDefectAt(wkImage0236, "SL", "Ⅱ", 2, "PENDING_REVIEW", 0.86, "库岸护坡", "WK0+020", 0, 0, 0,
                "2026-11-08 09:55:08", "现场照片显示库岸护坡与水面交界处存在冲刷、局部破损迹象，建议现场核实范围后清理回填。",
                115.339913146, 28.058352970, 43.23, 1.8, 1.0, 0);
        addDefectAt(wkImage0035, "SL", "Ⅱ", 2, "PENDING_REVIEW", 0.84, "坝后坡脚", "WK0+160", 0, 0, 0,
                "2026-11-08 09:50:07", "现场照片显示坝后坡脚砌体/排水沟附近存在局部破损，建议核查砌体砂浆和排水通畅情况。",
                115.342054429, 28.057114475, 42.37, 1.5, 1.2, 0);
        addDefectAt(wkImage0069, "BI", "Ⅰ", 1, "PENDING_REVIEW", 0.78, "库岸", "WK0+240", 0, 0, 0,
                "2026-11-08 09:50:49", "现场照片显示近岸水面存在藻类/漂浮物聚集，建议取样确认水质并清理。",
                115.341301512, 28.056271259, 42.63, 2.0, 1.5, 0);
        addDefectAt(wkImage0074, "BI", "Ⅰ", 1, "PENDING_REVIEW", 0.76, "巡查道路", "WK0+300", 0, 0, 0,
                "2026-11-08 09:50:55", "现场照片显示巡查道路两侧植被侵入，建议安排清理并恢复巡查通道。",
                115.341000929, 28.055749239, 42.64, 1.2, 1.0, 0);
        addDefectAt(wkImage0187, "SL", "Ⅱ", 2, "PENDING_REVIEW", 0.83, "库岸", "WK0+380", 0, 0, 0,
                "2026-11-08 09:54:08", "现场照片显示库岸土体存在冲刷痕迹，建议核查岸坡稳定并采取护岸措施。",
                115.341547402, 28.059683994, 43.06, 2.2, 1.4, 0);
        addDefectAt(wkImage0216, "SL", "Ⅱ", 2, "PENDING_REVIEW", 0.85, "坝后护坡", "WK0+440", 0, 0, 0,
                "2026-11-08 09:54:43", "现场照片显示护坡面板与栏杆附近存在局部破损，建议核查结构缝和面板完整性。",
                115.340600792, 28.059069043, 43.00, 1.6, 1.1, 0);
    }

    private Alarm addAlarm(String level, String levelName, String title, String content, String time,
                           String status, String sensor) {
        Alarm a = new Alarm();
        a.id = alarmSeq.incrementAndGet();
        a.level = level;
        a.levelName = levelName;
        a.title = title;
        a.content = content;
        a.time = time;
        a.status = status;
        a.statusName = "ACTIVE".equals(status) ? "未确认" : "已确认";
        a.sensor = sensor;
        alarms.put(a.id, a);
        return a;
    }

    private void seedAlarms() {
        addAlarm("ORANGE", "橙色", "下游坝坡渗水点渗流量上升", "量水堰渗流量 2.4 L/s，较上周 +18%，建议现场核查。",
                "2026-10-21 09:42:00", "ACTIVE", "QH-DB-SF-001 量水堰渗流量");
        addAlarm("YELLOW", "黄色", "坝顶位移测点数据波动", "GNSS 测点 QH-DB-DP-002 连续 3 期偏差接近阈值。",
                "2026-10-21 08:15:00", "ACTIVE", "QH-DB-DP-002 坝顶位移");
        addAlarm("BLUE", "蓝色", "1# 渗压计数据短时中断", "渗压计 QH-DB-OP-001 数据中断 6 分钟后恢复，已标记存疑。",
                "2026-10-20 16:20:00", "ACKED", "QH-DB-OP-001 渗压");
    }

    private WorkOrder addWorkOrder(Long defectId, String assignee, String deadline, String status, String createTime) {
        WorkOrder wo = new WorkOrder();
        wo.id = workOrderSeq.incrementAndGet();
        wo.code = "WO-QLSK-2026-" + String.format("%04d", wo.id % 10000);
        wo.defectId = defectId;
        Defect d = defects.get(defectId);
        if (d != null) {
            wo.defectCode = d.code;
            wo.category = d.category;
            wo.level = d.level;
        }
        wo.assignee = assignee;
        wo.deadline = deadline;
        wo.status = status;
        wo.createTime = createTime;
        workOrders.put(wo.id, wo);
        return wo;
    }

    private void seedWorkOrders() {
        addWorkOrder(3002L, "张巡检", "2026-10-22", "PROCESSING", "2026-10-18 10:00:00");
        addWorkOrder(3004L, "李工", "2026-10-30", "PENDING", "2026-10-19 09:00:00");
    }
}
