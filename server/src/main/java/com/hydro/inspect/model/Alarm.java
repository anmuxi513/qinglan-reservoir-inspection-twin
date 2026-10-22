package com.hydro.inspect.model;

/** Monitoring alarm. level: BLUE/YELLOW/ORANGE/RED; status: ACTIVE/ACKED. */
public class Alarm {
    public Long id;
    public String level;
    public String levelName;
    public String title;
    public String content;
    public String time;
    public String status;
    public String statusName;
    public String sensor;
}
