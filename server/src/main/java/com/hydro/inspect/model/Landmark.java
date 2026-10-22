package com.hydro.inspect.model;

/** One of the 12 landmarks of the project. */
public class Landmark {
    public Long id;
    public String code;
    public String name;
    public String category;
    public double lon;
    public double lat;
    public double elev;
    public String status;      // NORMAL / WATCH / ALARM / OFFLINE
    public String modelType;   // BIM / OBLIQUE / POINT_CLOUD / WHITE_MODEL / SYMBOL
}
