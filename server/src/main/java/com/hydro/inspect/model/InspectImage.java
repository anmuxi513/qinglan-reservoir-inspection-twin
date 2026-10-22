package com.hydro.inspect.model;

/** Image uploaded to or seeded for a task. */
public class InspectImage {
    public Long id;
    public Long taskId;
    public String name;
    public String url;
    public String status;   // UPLOADED / RECOGNIZED

    public InspectImage() {
    }

    public InspectImage(Long id, Long taskId, String name, String url, String status) {
        this.id = id;
        this.taskId = taskId;
        this.name = name;
        this.url = url;
        this.status = status;
    }
}
