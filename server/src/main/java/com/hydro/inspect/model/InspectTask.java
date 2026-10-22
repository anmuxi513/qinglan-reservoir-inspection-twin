package com.hydro.inspect.model;

/** Inspection task. status: PENDING / RUNNING / REVIEWING / DONE. */
public class InspectTask {
    public Long id;
    public String code;
    public String name;
    public String type;
    public String status;
    public int progress;
    public int imageCount;
    public int defectCount;
    public String assignee;
    public String planDate;
    public String createTime;
}
