package com.nts.backend.staff;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/staff")
public class StaffController {

    private final DeptStaffRepository repository;

    public StaffController(DeptStaffRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<StaffDto> list(@RequestParam(required = false) String domain) {
        return domain == null ? repository.findAllStaff() : repository.findByDomain(domain);
    }
}
