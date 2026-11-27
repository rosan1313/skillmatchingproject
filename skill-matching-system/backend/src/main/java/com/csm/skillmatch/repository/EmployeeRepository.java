package com.csm.skillmatch.repository;

import com.csm.skillmatch.entity.Employee;
import com.csm.skillmatch.enums.ResourceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    boolean existsByEmployeeCode(String employeeCode);
    Optional<Employee> findByEmployeeCode(String employeeCode);
    List<Employee> findByResourceStatus(ResourceStatus status);
    long countByResourceStatus(ResourceStatus status);
}
