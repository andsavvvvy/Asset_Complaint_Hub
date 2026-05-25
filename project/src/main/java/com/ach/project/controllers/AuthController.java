package com.ach.project.controllers;

import com.ach.project.entities.models.Department;
import com.ach.project.entities.models.Employee;
import com.ach.project.service.DepartmentService;
import com.ach.project.service.EmployeeService;
import com.ach.project.service.security.AuthDTO;
import com.ach.project.service.security.JweService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final EmployeeService employeeService;
    private final DepartmentService departmentService;
    private final PasswordEncoder passwordEncoder;
    private final JweService jweService;

    public AuthController(EmployeeService employeeService,
                          DepartmentService departmentService,
                          PasswordEncoder passwordEncoder,
                          JweService jweService) {
        this.employeeService = employeeService;
        this.departmentService = departmentService;
        this.passwordEncoder = passwordEncoder;
        this.jweService = jweService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthDTO.LoginRequest request) {
        Employee emp;
        try {
            emp = employeeService.findByEmail(request.getLoginInput())
                    .orElseGet(() -> employeeService.findByName(request.getLoginInput())
                            .orElseThrow(() -> new UsernameNotFoundException("Employee not found")));
        } catch (UsernameNotFoundException e) {
            return ResponseEntity.status(HttpServletResponse.SC_UNAUTHORIZED)
                    .body(Map.of("error", "Invalid credentials"));
        }

        if (emp.getAccountStatus() == Employee.AccountStatus.PENDING) {
            return ResponseEntity.status(HttpServletResponse.SC_FORBIDDEN)
                    .body(Map.of("error", "Your account is pending approval."));
        }

        if (emp.getAccountStatus() == Employee.AccountStatus.REJECTED) {
            return ResponseEntity.status(HttpServletResponse.SC_FORBIDDEN)
                    .body(Map.of("error", "Your account has been rejected."));
        }

        if (!Boolean.TRUE.equals(emp.getIsActive())) {
            return ResponseEntity.status(HttpServletResponse.SC_FORBIDDEN)
                    .body(Map.of("error", "Your account is inactive."));
        }

        if (!passwordEncoder.matches(request.getPassword(), emp.getPasswordHash())) {
            return ResponseEntity.status(HttpServletResponse.SC_UNAUTHORIZED)
                    .body(Map.of("error", "Invalid credentials"));
        }

        String token = jweService.generateToken(emp.getEmail(), emp.getRole().name(), emp.getId());

        return ResponseEntity.ok(Map.of(
                "token", token,
                "message", "Login successful"
        ));
    }

    @PostMapping(value = "/register", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> register(@RequestPart("employee") String json,
                                       @RequestPart("idScan") MultipartFile idScan) {
        try {
            if (idScan == null || idScan.isEmpty())
                return ResponseEntity.badRequest().body(Map.of("error", "ID_SCAN_REQUIRED"));

            ObjectMapper mapper = new ObjectMapper();
            AuthDTO.RegisterRequest req = mapper.readValue(json, AuthDTO.RegisterRequest.class);

            Department dept = departmentService.getById(req.getDeptId())
                    .orElseThrow(() -> new RuntimeException("Department not found"));

            Employee emp = new Employee();
            emp.setName(req.getName());
            emp.setEmail(req.getEmail());
            emp.setPasswordHash(passwordEncoder.encode(req.getPassword()));
            emp.setPhone(req.getPhone());
            emp.setDepartment(dept);

            Employee saved = employeeService.register(emp, idScan.getBytes());
            return ResponseEntity.ok(saved);

        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "REGISTRATION_FAILED"));
        }
    }

    @PutMapping("/{id}/reset-password")
    public ResponseEntity<?> resetPassword(@PathVariable Long id,
                                            @RequestBody AuthDTO.ResetPasswordRequest body) {
        try {
            Employee emp = employeeService.getById(id)
                    .orElseThrow(() -> new RuntimeException("Employee not found"));

            if (emp.getAccountStatus() != Employee.AccountStatus.APPROVED)
                return ResponseEntity.status(403).body(Map.of("error", "Account not approved."));

            if (!emp.getIsActive())
                return ResponseEntity.status(403).body(Map.of("error", "Account is inactive."));

            String hash = passwordEncoder.encode(body.getNewPassword());
            return ResponseEntity.ok(employeeService.resetPassword(id, hash));
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        SecurityContextHolder.clearContext();
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated())
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Object principal = authentication.getPrincipal();
        if (!(principal instanceof UserDetails userDetails))
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Employee emp = employeeService.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("Employee not found"));

        AuthDTO.MeResponse dto = new AuthDTO.MeResponse(
                emp.getId(), emp.getName(), emp.getEmail(), emp.getPhone(),
                emp.getRole().name(),
                emp.getDepartment() != null ? emp.getDepartment().getId() : null,
                emp.getDepartment() != null ? emp.getDepartment().getName() : null
        );
        return ResponseEntity.ok(dto);
    }
}
