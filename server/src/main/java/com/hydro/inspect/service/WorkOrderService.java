package com.hydro.inspect.service;

import com.hydro.inspect.model.Defect;
import com.hydro.inspect.model.WorkOrder;
import com.hydro.inspect.store.DataStore;
import org.springframework.stereotype.Service;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Date;
import java.util.List;
import java.util.Map;

@Service
public class WorkOrderService {

    private final DataStore store;

    public WorkOrderService(DataStore store) {
        this.store = store;
    }

    public List<WorkOrder> list() {
        List<WorkOrder> list = new ArrayList<WorkOrder>(store.workOrders.values());
        list.sort(new Comparator<WorkOrder>() {
            @Override
            public int compare(WorkOrder a, WorkOrder b) {
                return b.id.compareTo(a.id);
            }
        });
        return list;
    }

    public WorkOrder create(Map<String, Object> body) {
        if (body.get("defectId") == null) {
            return null;
        }
        Long defectId;
        try {
            defectId = Long.valueOf(body.get("defectId").toString());
        } catch (NumberFormatException e) {
            return null;
        }
        Defect defect = store.defects.get(defectId);
        if (defect == null) {
            return null;
        }
        WorkOrder wo = new WorkOrder();
        wo.id = store.workOrderSeq.incrementAndGet();
        wo.code = "WO-QLSK-2026-" + String.format("%04d", wo.id % 10000);
        wo.defectId = defect.id;
        wo.defectCode = defect.code;
        wo.category = defect.category;
        wo.level = defect.level;
        wo.assignee = body.get("assignee") == null ? "张巡检" : body.get("assignee").toString();
        wo.deadline = body.get("deadline") == null ? "2026-10-30" : body.get("deadline").toString();
        wo.status = "PENDING";
        wo.createTime = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new Date());
        store.workOrders.put(wo.id, wo);
        defect.status = "PROCESSING";
        return wo;
    }
}
