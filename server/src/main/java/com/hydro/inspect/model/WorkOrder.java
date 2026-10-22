package com.hydro.inspect.model;

/** Work order generated from a defect. status: PENDING / PROCESSING / DONE. */
public class WorkOrder {
    public Long id;
    public String code;
    public Long defectId;
    public String defectCode;
    public String category;
    public String level;
    public String assignee;
    public String deadline;
    public String status;
    public String createTime;
}
