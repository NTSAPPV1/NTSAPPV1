package com.nts.backend.staff;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface DeptStaffRepository extends JpaRepository<DeptStaff, Long> {

    // staff_id follows the order of the staff sheet
    @Query("""
            select new com.nts.backend.staff.StaffDto(
                s.staffId, a.employeeId, a.fullName, d.domainName, s.dateOfJoining)
            from DeptStaff s join s.account a join s.domain d
            order by s.staffId
            """)
    List<StaffDto> findAllStaff();

    @Query("""
            select new com.nts.backend.staff.StaffDto(
                s.staffId, a.employeeId, a.fullName, d.domainName, s.dateOfJoining)
            from DeptStaff s join s.account a join s.domain d
            where d.domainName = :domain
            order by s.staffId
            """)
    List<StaffDto> findByDomain(@Param("domain") String domain);
}
