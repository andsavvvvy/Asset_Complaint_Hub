package com.ach.project.service;

import com.ach.project.entities.models.Department;
import com.ach.project.entities.repositories.DepartmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    public Department addDepartment(Department dept) {
        if (departmentRepository.existsByName(dept.getName()))
            throw new RuntimeException("Department already exists");
        return departmentRepository.save(dept);
    }

    public Department updateDepartment(Long id, Department data) {
        Department existing = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found"));
        if (data.getName() != null) existing.setName(data.getName());
        if (data.getResponsible() != null) existing.setResponsible(data.getResponsible());
        return departmentRepository.save(existing);
    }

    public void deleteDepartment(Long id) {
        if (!departmentRepository.existsById(id))
            throw new RuntimeException("Department not found");
        departmentRepository.deleteById(id);
    }

    public Optional<Department> getById(Long id) {
        return departmentRepository.findById(id);
    }

    public List<Department> getAll() {
        return departmentRepository.findAll();
    }

    public List<String> getAllNames() {
        return departmentRepository.findAllByOrderByNameAsc().stream()
                .map(Department::getName).toList();
    }

    public List<Department> searchByName(String name) {
        return departmentRepository.findByNameContainingIgnoreCase(name);
    }
}
