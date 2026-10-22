package com.hydro.inspect.model;

/** Mock AI recognition job. status: RUNNING / SUCCESS / FAILED. */
public class AiJob {
    public Long id;
    public Long taskId;
    public String status;
    public int progress;
    public int total;
    public int done;
    public int defectCount;
}
