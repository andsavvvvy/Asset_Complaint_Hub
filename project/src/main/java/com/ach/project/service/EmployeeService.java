package com.ach.project.service;

import com.ach.project.entities.models.Employee;
import com.ach.project.entities.repositories.EmployeeRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

@Service
public class EmployeeService implements UserDetailsService {

    private final EmployeeRepository employeeRepository;

    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String loginInput) throws UsernameNotFoundException {
        Employee emp = employeeRepository.findByEmail(loginInput)
                .orElseGet(() -> employeeRepository.findByName(loginInput)
                        .orElseThrow(() -> new UsernameNotFoundException("Employee not found")));

        return org.springframework.security.core.userdetails.User.builder()
                .username(emp.getEmail())
                .password(emp.getPasswordHash())
                .authorities("ROLE_" + emp.getRole().name())
                .disabled(!Boolean.TRUE.equals(emp.getIsActive()))
                .build();
    }

    public Employee save(Employee emp) {
        return employeeRepository.save(emp);
    }

    public List<Employee> getAll() {
        return employeeRepository.findAll();
    }

    public Optional<Employee> getById(Long id) {
        return employeeRepository.findById(id);
    }

    public Optional<Employee> findByEmail(String email) {
        return employeeRepository.findByEmail(email);
    }

    public Optional<Employee> findByName(String name) {
        return employeeRepository.findByName(name);
    }

    public Employee register(Employee emp, byte[] idScan) {
        if (emp.getName() == null || emp.getName().isBlank())
            throw new IllegalStateException("NAME_REQUIRED");

        if (emp.getEmail() == null || emp.getEmail().isBlank())
            throw new IllegalStateException("EMAIL_REQUIRED");

        if (employeeRepository.existsByName(emp.getName()))
            throw new IllegalStateException("NAME_EXISTS");

        if (employeeRepository.existsByEmail(emp.getEmail()))
            throw new IllegalStateException("EMAIL_EXISTS");

        if (idScan == null || idScan.length == 0)
            throw new IllegalStateException("ID_SCAN_REQUIRED");

        emp.setIdScan(idScan);
        emp.setAccountStatus(Employee.AccountStatus.PENDING);
        emp.setIsActive(false);

        return employeeRepository.save(emp);
    }

    public List<Employee> getPendingEmployees() {
        return employeeRepository.findByAccountStatus(Employee.AccountStatus.PENDING);
    }

    public Employee approveEmployee(Long id) {
        Employee emp = getById(id).orElseThrow(() -> new RuntimeException("Employee not found"));
        emp.setAccountStatus(Employee.AccountStatus.APPROVED);
        emp.setIsActive(true);
        return employeeRepository.save(emp);
    }

    public Employee rejectEmployee(Long id) {
        Employee emp = getById(id).orElseThrow(() -> new RuntimeException("Employee not found"));
        emp.setAccountStatus(Employee.AccountStatus.REJECTED);
        emp.setIsActive(false);
        return employeeRepository.save(emp);
    }

    public Employee updateEmployee(Long id, String name, String email, String phone, MultipartFile idScan) {
        Employee emp = getById(id).orElseThrow(() -> new RuntimeException("Employee not found"));

        if (name != null && !name.isBlank()) {
            if (!name.equals(emp.getName()) && employeeRepository.existsByName(name))
                throw new RuntimeException("NAME_EXISTS");
            emp.setName(name);
        }

        if (email != null && !email.isBlank()) {
            if (!email.equals(emp.getEmail()) && employeeRepository.existsByEmail(email))
                throw new RuntimeException("EMAIL_EXISTS");
            emp.setEmail(email);
        }

        if (phone != null) emp.setPhone(phone);

        if (idScan != null && idScan.getSize() > 0) {
            try {
                emp.setIdScan(idScan.getBytes());
            } catch (Exception e) {
                throw new RuntimeException("INVALID_ID_SCAN");
            }
            emp.setAccountStatus(Employee.AccountStatus.PENDING);
            emp.setIsActive(false);
        }

        return employeeRepository.save(emp);
    }

    public Employee resetPassword(Long id, String newHash) {
        Employee emp = getById(id).orElseThrow(() -> new RuntimeException("Employee not found"));
        emp.setPasswordHash(newHash);
        emp.setAccountStatus(Employee.AccountStatus.PENDING);
        emp.setIsActive(false);
        return employeeRepository.save(emp);
    }

    public byte[] getIdScan(Long id) {
        Employee emp = getById(id).orElseThrow(() -> new RuntimeException("Employee not found"));
        if (emp.getIdScan() == null) throw new RuntimeException("ID document not found");
        return emp.getIdScan();
    }

    public void deleteEmployee(Long id) {
        if (!employeeRepository.existsById(id)) throw new RuntimeException("Employee not found");
        employeeRepository.deleteById(id);
    }

    public List<Employee> getByDepartment(Long deptId) {
        return employeeRepository.findByDepartmentId(deptId);
    }

    public List<Employee> searchByName(String name) {
        return employeeRepository.findByNameContainingIgnoreCase(name);
    }

    public Employee getByEmailOrName(String identifier) {
        return employeeRepository.findByEmailOrName(identifier, identifier)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
    }
}
