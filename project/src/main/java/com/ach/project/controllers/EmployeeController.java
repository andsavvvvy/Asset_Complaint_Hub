package com.ach.project.controllers;

import com.ach.project.entities.models.Employee;
import com.ach.project.service.EmployeeService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/employees")
public class EmployeeController {

    public static class UpdateEmployeeRequest {
        public String name;
        public String email;
        public String phone;
    }

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(employeeService.getAll());
    }

    @GetMapping("/pending")
    public ResponseEntity<?> getPending() {
        return ResponseEntity.ok(employeeService.getPendingEmployees());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        return employeeService.getById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(404).body("{\"error\":\"Employee not found\"}"));
    }

    @GetMapping("/by-identifier/{identifier}")
    public ResponseEntity<?> getByIdentifier(@PathVariable String identifier) {
        try {
            return ResponseEntity.ok(employeeService.getByEmailOrName(identifier));
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body("{\"error\":\"Employee not found\"}");
        }
    }

    @GetMapping("/department/{deptId}")
    public ResponseEntity<?> getByDepartment(@PathVariable Long deptId) {
        return ResponseEntity.ok(employeeService.getByDepartment(deptId));
    }

    @PutMapping(value = "/{id}", consumes = {MediaType.APPLICATION_JSON_VALUE, MediaType.MULTIPART_FORM_DATA_VALUE})
    public ResponseEntity<?> updateEmployee(@PathVariable Long id,
                                             @RequestPart(value = "data", required = false) UpdateEmployeeRequest data,
                                             @RequestPart(value = "idScan", required = false) MultipartFile idScan) {
        try {
            Employee updated = employeeService.updateEmployee(
                    id,
                    data != null ? data.name : null,
                    data != null ? data.email : null,
                    data != null ? data.phone : null,
                    idScan
            );
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            String msg = e.getMessage();
            if ("NAME_EXISTS".equals(msg) || "EMAIL_EXISTS".equals(msg))
                return ResponseEntity.status(409).body("{\"error\":\"" + msg + "\"}");
            return ResponseEntity.badRequest().body("{\"error\":\"" + msg + "\"}");
        }
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approve(@PathVariable Long id) {
        return ResponseEntity.ok(employeeService.approveEmployee(id));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<?> reject(@PathVariable Long id) {
        return ResponseEntity.ok(employeeService.rejectEmployee(id));
    }

    @PutMapping("/{id}/role")
    public ResponseEntity<?> changeRole(@PathVariable Long id, @RequestParam Employee.Role role) {
        Employee emp = employeeService.getById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        emp.setRole(role);
        return ResponseEntity.ok(employeeService.save(emp));
    }

    @PutMapping("/{id}/department")
    public ResponseEntity<?> changeDepartment(@PathVariable Long id, @RequestParam Long deptId) {
        Employee emp = employeeService.getById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        com.ach.project.entities.models.Department dept = new com.ach.project.entities.models.Department();
        dept.setId(deptId);
        emp.setDepartment(dept);
        return ResponseEntity.ok(employeeService.save(emp));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        employeeService.deleteEmployee(id);
        return ResponseEntity.ok("{\"message\":\"Employee deleted\"}");
    }

    @GetMapping(value = "/{id}/id-scan", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> downloadIdScan(@PathVariable Long id) {
        try {
            byte[] data = employeeService.getIdScan(id);
            return ResponseEntity.ok()
                    .header("Content-Disposition", "attachment; filename=\"id-scan.pdf\"")
                    .contentLength(data.length)
                    .body(data);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
