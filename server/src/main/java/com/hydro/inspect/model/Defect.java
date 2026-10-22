package com.hydro.inspect.model;

/** Confirmed or pending defect. status: PENDING_REVIEW / TODO / PROCESSING / CLOSED. */
public class Defect {
    public Long id;
    public String code;
    public String category;       // CR/SP/CS/SL/MS/JT/BI/DF
    public String categoryName;
    public String level;          // I/II/III/IV as Roman numerals
    public int levelValue;        // 1..4 helper for charts
    public String status;
    public double confidence;
    public String part;
    public String station;
    public DefectSize size;
    public String foundTime;
    public Long imageId;
    public String imageUrl;
    public String landmarkId;     // landmark code, e.g. LM-QH-DB-01
    public Long landmarkPk;       // numeric landmark id
    public String aiAdvice;
    public DefectGeo geo;
}
