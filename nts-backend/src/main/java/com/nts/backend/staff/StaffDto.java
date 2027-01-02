package com.nts.backend.staff;

import java.time.LocalDate;

public record StaffDto(Long staffId, String employeeId, String fullName,
                       String domainName, LocalDate dateOfJoining) {
}
