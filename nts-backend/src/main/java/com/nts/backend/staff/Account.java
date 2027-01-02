package com.nts.backend.staff;

import jakarta.persistence.*;
import lombok.Getter;

// Only the columns needed here; add more as you need them
@Entity
@Table(name = "accounts")
@Getter
public class Account {
    @Id
    @Column(name = "account_id", length = 40)
    private String accountId;

    @Column(name = "employee_id")
    private String employeeId;

    @Column(name = "full_name")
    private String fullName;
}
