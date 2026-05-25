package com.ach.project.service.security;

public class AuthDTO {

    public static class LoginRequest {
        private String loginInput;
        private String password;
        public String getLoginInput() { return loginInput; }
        public void setLoginInput(String loginInput) { this.loginInput = loginInput; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class MeResponse {
        private Long id;
        private String name;
        private String email;
        private String phone;
        private String role;
        private Long deptId;
        private String deptName;

        public MeResponse(Long id, String name, String email, String phone, String role, Long deptId, String deptName) {
            this.id = id;
            this.name = name;
            this.email = email;
            this.phone = phone;
            this.role = role;
            this.deptId = deptId;
            this.deptName = deptName;
        }

        public Long getId() { return id; }
        public String getName() { return name; }
        public String getEmail() { return email; }
        public String getPhone() { return phone; }
        public String getRole() { return role; }
        public Long getDeptId() { return deptId; }
        public String getDeptName() { return deptName; }
    }

    public static class RegisterRequest {
        private String name;
        private String email;
        private String password;
        private String phone;
        private Long deptId;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public Long getDeptId() { return deptId; }
        public void setDeptId(Long deptId) { this.deptId = deptId; }
    }

    public static class ResetPasswordRequest {
        private String newPassword;
        public String getNewPassword() { return newPassword; }
        public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
    }
}
