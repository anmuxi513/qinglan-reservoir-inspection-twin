package com.hydro.inspect.model;

public class DefectSize {
    public double lengthMm;
    public double widthMm;
    public double areaM2;

    public DefectSize() {
    }

    public DefectSize(double lengthMm, double widthMm, double areaM2) {
        this.lengthMm = lengthMm;
        this.widthMm = widthMm;
        this.areaM2 = areaM2;
    }
}
