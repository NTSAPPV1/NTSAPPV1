package com.nts.backend.staff;

import jakarta.persistence.*;
import lombok.Getter;

@Entity
@Table(name = "domains")
@Getter
public class Domain {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "domain_id")
    private Long domainId;

    @Column(name = "domain_name")
    private String domainName;
}
