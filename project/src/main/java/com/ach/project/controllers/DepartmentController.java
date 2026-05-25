package com.ach.project.controllers;

import com.ach.project.entities.models.Department;
import com.ach.project.entities.models.Employee;
import com.ach.project.service.DepartmentService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/departments")
public class DepartmentController {

    public static class DepartmentRequest {
        public String name;
        public Long responsibleEmplId;
    }

    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    @GetMapping
    public ResponseEntity<List<Department>> getAll() {
        return ResponseEntity.ok(departmentService.getAll());
    }

    @GetMapping("/names")
    public ResponseEntity<List<String>> getNames() {
        return ResponseEntity.ok(departmentService.getAllNames());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        return departmentService.getById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(404).body("{\"error\":\"Department not found\"}"));
    }

    @GetMapping("/search")
    public ResponseEntity<List<Department>> search(@RequestParam String name) {
        return ResponseEntity.ok(departmentService.searchByName(name));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> create(@RequestBody DepartmentRequest dto) {
        try {
            Department dept = new Department();
            dept.setName(dto.name);
            if (dto.responsibleEmplId != null) {
                Employee resp = new Employee();
                resp.setId(dto.responsibleEmplId);
                dept.setResponsible(resp);
            }
            return ResponseEntity.ok(departmentService.addDepartment(dept));
        } catch (RuntimeException e) {
            if (e.getMessage().equals("Department already exists"))
                return ResponseEntity.status(409).body("{\"error\":\"Department already exists\"}");
            return ResponseEntity.badRequest().body("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody DepartmentRequest dto) {
        try {
            Department data = new Department();
            data.setName(dto.name);
            if (dto.responsibleEmplId != null) {
                Employee resp = new Employee();
                resp.setId(dto.responsibleEmplId);
                data.setResponsible(resp);
            }
            return ResponseEntity.ok(departmentService.updateDepartment(id, data));
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            departmentService.deleteDepartment(id);
            return ResponseEntity.ok("{\"message\":\"Department deleted\"}");
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body("{\"error\":\"Department not found\"}");
        }
    }
}
