package com.hydro.inspect.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

/**
 * Platform user. role is the role code (SUPER_ADMIN, PROJECT_ADMIN ...),
 * roleName is the Chinese display name.
 */
public class User {
    public Long id;
    public String username;
    @JsonIgnore
    public String password;
    public String name;
    public String role;
    public String roleName;
    public String dept;
    public int status = 1;          // 1 enabled, 0 disabled
    public String lastLogin;

    public User() {
    }

    public User(Long id, String username, String password, String name, String role, String roleName, String dept) {
        this.id = id;
        this.username = username;
        this.password = password;
        this.name = name;
        this.role = role;
        this.roleName = roleName;
        this.dept = dept;
    }

    /** Copy without password, safe for API output. */
    public User publicView() {
        User u = new User();
        u.id = id;
        u.username = username;
        u.name = name;
        u.role = role;
        u.roleName = roleName;
        u.dept = dept;
        u.status = status;
        u.lastLogin = lastLogin;
        return u;
    }
}
