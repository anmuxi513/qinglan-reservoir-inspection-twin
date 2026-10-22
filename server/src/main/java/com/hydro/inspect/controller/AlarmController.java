package com.hydro.inspect.controller;

import com.hydro.inspect.common.ApiResponse;
import com.hydro.inspect.model.Alarm;
import com.hydro.inspect.store.DataStore;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/v1/alarms")
public class AlarmController {

    private final DataStore store;

    public AlarmController(DataStore store) {
        this.store = store;
    }

    @GetMapping
    public ApiResponse list() {
        List<Alarm> list = new ArrayList<Alarm>(store.alarms.values());
        list.sort(new Comparator<Alarm>() {
            @Override
            public int compare(Alarm a, Alarm b) {
                return b.id.compareTo(a.id);
            }
        });
        return ApiResponse.ok(list);
    }

    @PostMapping("/{id}/ack")
    public ApiResponse ack(@PathVariable("id") Long id) {
        Alarm alarm = store.alarms.get(id);
        if (alarm == null) {
            return ApiResponse.fail(404, "告警不存在");
        }
        alarm.status = "ACKED";
        alarm.statusName = "已确认";
        return ApiResponse.ok(alarm);
    }
}
