package com.hydro.inspect.model;

/** Reservoir project (Qinglan reservoir for the MVP). */
public class Project {
    public Long id;
    public String name;
    public String type;
    public double totalCapacity;   // 10k m3
    public double damHeight;       // m
    public double damLength;       // m
    public double normalLevel;     // m (1985 datum)
    public double currentLevel;    // m
}
