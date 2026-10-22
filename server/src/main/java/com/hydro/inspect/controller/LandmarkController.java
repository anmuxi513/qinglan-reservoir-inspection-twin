package com.hydro.inspect.controller;

import com.hydro.inspect.common.ApiResponse;
import com.hydro.inspect.model.Landmark;
import com.hydro.inspect.store.DataStore;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/v1/landmarks")
public class LandmarkController {

    private final DataStore store;

    public LandmarkController(DataStore store) {
        this.store = store;
    }

    @GetMapping
    public ApiResponse list() {
        List<Landmark> list = new ArrayList<Landmark>(store.landmarks.values());
        list.sort(new Comparator<Landmark>() {
            @Override
            public int compare(Landmark a, Landmark b) {
                return a.id.compareTo(b.id);
            }
        });
        return ApiResponse.ok(list);
    }
}
