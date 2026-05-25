package com.ach.project.entities.repositories;

import com.ach.project.entities.models.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    Optional<Employee> findByEmail(String email);

    Optional<Employee> findByName(String name);

    Optional<Employee> findByEmailOrName(String email, String name);

    boolean existsByEmail(String email);

    boolean existsByName(String name);

    List<Employee> findByDepartmentId(Long deptId);

    List<Employee> findByAccountStatus(Employee.AccountStatus status);

    List<Employee> findByRole(Employee.Role role);

    List<Employee> findByNameContainingIgnoreCase(String name);
}
