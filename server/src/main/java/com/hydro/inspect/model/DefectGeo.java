package com.hydro.inspect.model;

/** 3D landing point and decal parameters used by Cesium/Three. */
public class DefectGeo {
    public double lon;
    public double lat;
    public double elev;
    public double[] enu = new double[]{0, 0, 0};
    public double[] normal = new double[]{0, 0, 1};
    public Decal decal = new Decal();

    public static class Decal {
        public double width;
        public double height;
        public double rotation;
    }
}
