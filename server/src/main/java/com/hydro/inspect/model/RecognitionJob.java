package com.hydro.inspect.model;

/** Mock recognition job job. status: RUNNING / SUCCESS / FAILED. */
public class RecognitionJob {
    public Long id;
    public Long taskId;
    public String status;
    public int progress;
    public int total;
    public int done;
    public int defectCount;
}
