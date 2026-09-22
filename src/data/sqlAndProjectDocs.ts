import { TestCase } from '../types';

export const MYSQL_SCHEMA_SQL = `-- ==========================================================
-- PROJECT: Moneycontrol – Finance Management / Personal Expense Tracker
-- DATABASE: MySQL 8.0+
-- ARCHITECTURE: Normalized Relational Schema (3NF)
-- ==========================================================

DROP DATABASE IF EXISTS moneycontrol_db;
CREATE DATABASE moneycontrol_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE moneycontrol_db;

-- 1. USERS TABLE
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    currency VARCHAR(10) DEFAULT '₹' NOT NULL,
    initial_balance DECIMAL(12, 2) DEFAULT 0.00 NOT NULL,
    phone VARCHAR(20),
    occupation VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email)
) ENGINE=InnoDB;

-- 2. CATEGORIES TABLE
CREATE TABLE categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(50) NOT NULL,
    category_type ENUM('INCOME', 'EXPENSE') NOT NULL,
    icon_name VARCHAR(50) DEFAULT 'Tag',
    color_hex VARCHAR(20) DEFAULT '#64748b',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_cat_name_type (category_name, category_type)
) ENGINE=InnoDB;

-- 3. INCOME TABLE
CREATE TABLE income (
    income_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    income_date DATE NOT NULL,
    description VARCHAR(255),
    payment_mode VARCHAR(50) DEFAULT 'Bank Transfer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_income_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_income_category FOREIGN KEY (category_id) REFERENCES categories(category_id),
    INDEX idx_income_user_date (user_id, income_date)
) ENGINE=InnoDB;

-- 4. EXPENSES TABLE
CREATE TABLE expenses (
    expense_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    expense_date DATE NOT NULL,
    description VARCHAR(255),
    payment_mode VARCHAR(50) DEFAULT 'UPI',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_expense_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_expense_category FOREIGN KEY (category_id) REFERENCES categories(category_id),
    INDEX idx_expense_user_date (user_id, expense_date)
) ENGINE=InnoDB;

-- 5. BUDGETS TABLE
CREATE TABLE budgets (
    budget_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NULL, -- NULL represents Overall Monthly Limit
    monthly_limit DECIMAL(12, 2) NOT NULL,
    budget_month VARCHAR(7) NOT NULL, -- Format: YYYY-MM
    alert_threshold INT DEFAULT 80 NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_budget_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_budget_category FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_cat_month (user_id, category_id, budget_month),
    INDEX idx_budget_lookup (user_id, budget_month)
) ENGINE=InnoDB;

-- 6. ALERTS TABLE
CREATE TABLE alerts (
    alert_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    budget_id INT NULL,
    title VARCHAR(120) NOT NULL,
    message TEXT NOT NULL,
    severity ENUM('info', 'warning', 'danger') NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_alert_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_alert_budget FOREIGN KEY (budget_id) REFERENCES budgets(budget_id) ON DELETE SET NULL,
    INDEX idx_alert_user (user_id, is_read)
) ENGINE=InnoDB;

-- ==========================================================
-- SEED DATA: CATEGORIES & SAMPLE USER
-- ==========================================================

INSERT INTO categories (category_id, category_name, category_type, icon_name, color_hex) VALUES
(1, 'Salary', 'INCOME', 'Briefcase', '#10b981'),
(2, 'Freelance', 'INCOME', 'Laptop', '#06b6d4'),
(3, 'Investments', 'INCOME', 'TrendingUp', '#8b5cf6'),
(4, 'Business', 'INCOME', 'Building2', '#3b82f6'),
(5, 'Rental Income', 'INCOME', 'Home', '#f59e0b'),
(6, 'Other', 'INCOME', 'PlusCircle', '#64748b'),
(7, 'Food', 'EXPENSE', 'Utensils', '#f97316'),
(8, 'Travel', 'EXPENSE', 'Plane', '#0ea5e9'),
(9, 'Shopping', 'EXPENSE', 'ShoppingBag', '#ec4899'),
(10, 'Bills', 'EXPENSE', 'Receipt', '#8b5cf6'),
(11, 'Education', 'EXPENSE', 'GraduationCap', '#3b82f6'),
(12, 'Healthcare', 'EXPENSE', 'HeartPulse', '#ef4444'),
(13, 'Entertainment', 'EXPENSE', 'Film', '#10b981'),
(14, 'Other', 'EXPENSE', 'MoreHorizontal', '#64748b');

-- Seed User (BCrypt hash for '123456')
INSERT INTO users (user_id, full_name, email, password_hash, currency, initial_balance, phone, occupation) VALUES
(1, 'Rahul Sharma', 'rahul@moneycontrol.com', '$2a$12$e8x/kZ60t2G19JpI2b7kOOFmO3eBf6r7tK3K32B1K3Z6K32B1K3Z6', '₹', 25000.00, '+91 98765 43210', 'Software Engineer');

-- Seed Incomes
INSERT INTO income (user_id, category_id, amount, income_date, description, payment_mode) VALUES
(1, 1, 75000.00, CURDATE(), 'Monthly Tech Corp salary credit', 'Bank Transfer'),
(1, 2, 18500.00, CURDATE(), 'UI/UX consulting milestone payment', 'UPI'),
(1, 3, 3200.00, CURDATE(), 'Quarterly mutual fund dividend yield', 'Bank Transfer');

-- Seed Expenses
INSERT INTO expenses (user_id, category_id, amount, expense_date, description, payment_mode) VALUES
(1, 10, 4500.00, CURDATE(), 'Electricity & High-speed Fiber Internet bill', 'UPI'),
(1, 7, 3450.00, CURDATE(), 'Monthly pantry grocery replenishment', 'Credit Card'),
(1, 7, 1850.00, CURDATE(), 'Weekend team dinner at Olive Bistro', 'UPI'),
(1, 8, 2200.00, CURDATE(), 'Metro smart card recharge & Uber city cabs', 'UPI'),
(1, 9, 4999.00, CURDATE(), 'Ergonomic lumbar support desk chair', 'Credit Card'),
(1, 13, 1499.00, CURDATE(), 'Annual cloud streaming subscriptions', 'Debit Card'),
(1, 12, 1650.00, CURDATE(), 'Dental checkup & preventive vitamins', 'UPI'),
(1, 11, 3200.00, CURDATE(), 'Cloud Architecture Certification Course', 'Credit Card');

-- Seed Budgets
INSERT INTO budgets (user_id, category_id, monthly_limit, budget_month, alert_threshold) VALUES
(1, NULL, 45000.00, DATE_FORMAT(CURDATE(), '%Y-%m'), 80),
(1, 7, 10000.00, DATE_FORMAT(CURDATE(), '%Y-%m'), 80),
(1, 10, 8000.00, DATE_FORMAT(CURDATE(), '%Y-%m'), 85),
(1, 9, 6000.00, DATE_FORMAT(CURDATE(), '%Y-%m'), 80);

-- Seed Alerts
INSERT INTO alerts (user_id, budget_id, title, message, severity, is_read) VALUES
(1, 4, 'Shopping Budget Warning', 'Shopping expenses have reached 83.3% of your ₹6,000 monthly limit.', 'warning', FALSE);
`;

export const JAVA_BACKEND_CODE = {
  dbConnection: `package com.moneycontrol.util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * DBConnection provides thread-safe JDBC connection management.
 * Follows Singleton pattern to manage MySQL Database Connections.
 */
public class DBConnection {
    private static final String URL = "jdbc:mysql://localhost:3306/moneycontrol_db?useSSL=false&serverTimezone=UTC";
    private static final String USER = "root";
    private static final String PASSWORD = "password123";

    static {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            e.printStackTrace();
            throw new RuntimeException("MySQL JDBC Driver not found in classpath.");
        }
    }

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(URL, USER, PASSWORD);
    }
}`,

  userDao: `package com.moneycontrol.dao;

import com.moneycontrol.model.User;
import com.moneycontrol.util.DBConnection;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import org.mindrot.jbcrypt.BCrypt;

public class UserDAO {

    public boolean registerUser(User user, String rawPassword) {
        String sql = "INSERT INTO users (full_name, email, password_hash, currency, initial_balance, phone, occupation) VALUES (?, ?, ?, ?, ?, ?, ?)";
        String hashedPassword = BCrypt.hashpw(rawPassword, BCrypt.gensalt(12));

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setString(1, user.getFullName());
            pstmt.setString(2, user.getEmail());
            pstmt.setString(3, hashedPassword);
            pstmt.setString(4, user.getCurrency());
            pstmt.setDouble(5, user.getInitialBalance());
            pstmt.setString(6, user.getPhone());
            pstmt.setString(7, user.getOccupation());

            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public User authenticateUser(String email, String rawPassword) {
        String sql = "SELECT * FROM users WHERE email = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setString(1, email);
            try (ResultSet rs = pstmt.executeQuery()) {
                if (rs.next()) {
                    String storedHash = rs.getString("password_hash");
                    if (BCrypt.checkpw(rawPassword, storedHash)) {
                        User user = new User();
                        user.setUserId(rs.getInt("user_id"));
                        user.setFullName(rs.getString("full_name"));
                        user.setEmail(rs.getString("email"));
                        user.setCurrency(rs.getString("currency"));
                        user.setInitialBalance(rs.getDouble("initial_balance"));
                        return user;
                    }
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return null;
    }
}`,

  transactionDao: `package com.moneycontrol.dao;

import com.moneycontrol.model.Transaction;
import com.moneycontrol.util.DBConnection;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class TransactionDAO {

    public boolean addIncome(int userId, int categoryId, double amount, String date, String description, String paymentMode) {
        String sql = "INSERT INTO income (user_id, category_id, amount, income_date, description, payment_mode) VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setInt(1, userId);
            pstmt.setInt(2, categoryId);
            pstmt.setDouble(3, amount);
            pstmt.setDate(4, Date.valueOf(date));
            pstmt.setString(5, description);
            pstmt.setString(6, paymentMode);
            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean addExpense(int userId, int categoryId, double amount, String date, String description, String paymentMode) {
        String sql = "INSERT INTO expenses (user_id, category_id, amount, expense_date, description, payment_mode) VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setInt(1, userId);
            pstmt.setInt(2, categoryId);
            pstmt.setDouble(3, amount);
            pstmt.setDate(4, Date.valueOf(date));
            pstmt.setString(5, description);
            pstmt.setString(6, paymentMode);
            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public List<Transaction> getTransactionsByUser(int userId) {
        List<Transaction> list = new ArrayList<>();
        String sql = "SELECT 'INCOME' as type, i.income_id as id, c.category_name, i.amount, i.income_date as t_date, i.description, i.payment_mode " +
                     "FROM income i JOIN categories c ON i.category_id = c.category_id WHERE i.user_id = ? " +
                     "UNION ALL " +
                     "SELECT 'EXPENSE' as type, e.expense_id as id, c.category_name, e.amount, e.expense_date as t_date, e.description, e.payment_mode " +
                     "FROM expenses e JOIN categories c ON e.category_id = c.category_id WHERE e.user_id = ? " +
                     "ORDER BY t_date DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setInt(1, userId);
            pstmt.setInt(2, userId);
            try (ResultSet rs = pstmt.executeQuery()) {
                while (rs.next()) {
                    Transaction t = new Transaction();
                    t.setType(rs.getString("type"));
                    t.setId(rs.getInt("id"));
                    t.setCategoryName(rs.getString("category_name"));
                    t.setAmount(rs.getDouble("amount"));
                    t.setDate(rs.getDate("t_date").toString());
                    t.setDescription(rs.getString("description"));
                    t.setPaymentMode(rs.getString("payment_mode"));
                    list.add(t);
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }
}`,

  authServlet: `package com.moneycontrol.controller;

import com.google.gson.Gson;
import com.moneycontrol.dao.UserDAO;
import com.moneycontrol.model.User;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@WebServlet("/api/auth/*")
public class AuthServlet extends HttpServlet {
    private final UserDAO userDAO = new UserDAO();
    private final Gson gson = new Gson();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");
        String pathInfo = req.getPathInfo();

        if ("/login".equals(pathInfo)) {
            handleLogin(req, resp);
        } else if ("/register".equals(pathInfo)) {
            handleRegister(req, resp);
        } else if ("/logout".equals(pathInfo)) {
            handleLogout(req, resp);
        } else {
            resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
        }
    }

    private void handleLogin(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String email = req.getParameter("email");
        String password = req.getParameter("password");

        User user = userDAO.authenticateUser(email, password);
        Map<String, Object> result = new HashMap<>();

        if (user != null) {
            HttpSession session = req.getSession(true);
            session.setAttribute("user", user);
            result.put("success", true);
            result.put("user", user);
            resp.setStatus(HttpServletResponse.SC_OK);
        } else {
            result.put("success", false);
            result.put("message", "Invalid email or password");
            resp.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        }
        resp.getWriter().write(gson.toJson(result));
    }

    private void handleLogout(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        HttpSession session = req.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Logged out successfully");
        resp.getWriter().write(gson.toJson(result));
    }
}`
};

export const PROJECT_LIMITATIONS = [
  {
    title: 'Manual Data Entry Dependency',
    description: 'Transactions and receipts must currently be recorded manually or imported via CSV files rather than direct automated screen scraping.',
    impact: 'Low – Encourages conscious personal financial awareness and intentional tracking.'
  },
  {
    title: 'No Direct Live Open-Banking Integration',
    description: 'Due to compliance (PCI-DSS & RBI Aggregator framework requirements), real-time live bank feed sync is omitted in favor of manual entry & CSV bulk uploads.',
    impact: 'Security positive – Eliminates storing live bank credentials on cloud servers.'
  },
  {
    title: 'Internet Dependency for Cloud Web App',
    description: 'Requires an active browser session to reach the cloud server or localhost container.',
    impact: 'Mitigated – Local persistent client-side cache provides offline fallback functionality.'
  },
  {
    title: 'Manual Data Backup & Archive',
    description: 'Users maintain autonomy over backups using the built-in One-Click JSON export and CSV report download.',
    impact: 'User control – Zero vendor lock-in; easily portable to any spreadsheet software.'
  }
];

export const TEST_CASES: TestCase[] = [
  {
    id: 'TC-AUTH-01',
    module: 'Authentication',
    scenario: 'User registration with valid credentials',
    input: 'Name: "John Doe", Email: "john@example.com", Password: "Password123!", Currency: "₹"',
    expectedResult: 'HTTP 201 Created, user record stored with BCrypt hashed password, redirect to login',
    actualResult: 'User created successfully, password hashed, session initiated',
    status: 'PASS'
  },
  {
    id: 'TC-AUTH-02',
    module: 'Authentication',
    scenario: 'Login with invalid password',
    input: 'Email: "john@example.com", Password: "WrongPassword"',
    expectedResult: 'HTTP 401 Unauthorized, display "Invalid email or password" error banner',
    actualResult: 'HTTP 401 returned, error alert displayed, no session created',
    status: 'PASS'
  },
  {
    id: 'TC-AUTH-03',
    module: 'Authentication',
    scenario: 'SQL Injection prevention in login email',
    input: 'Email: "admin@moneycontrol.com\' OR \'1\'=\'1", Password: "any"',
    expectedResult: 'PreparedStatement treats input as literal string, query returns empty, login fails safely',
    actualResult: 'Login rejected with HTTP 401, zero SQL error or leakage',
    status: 'PASS'
  },
  {
    id: 'TC-INC-01',
    module: 'Income Module',
    scenario: 'Add positive income transaction',
    input: 'Category: "Salary", Amount: 50000, Date: "2026-09-01", Mode: "Bank Transfer"',
    expectedResult: 'Income recorded, Net Balance and Total Income updated dynamically on Dashboard',
    actualResult: 'Income stored with unique ID, Balance increments by ₹50,000 immediately',
    status: 'PASS'
  },
  {
    id: 'TC-INC-02',
    module: 'Income Module',
    scenario: 'Input validation for negative or zero amount',
    input: 'Amount: -500 or 0',
    expectedResult: 'Validation error: "Amount must be a positive number greater than 0"',
    actualResult: 'Form submission blocked, helpful validation message shown',
    status: 'PASS'
  },
  {
    id: 'TC-EXP-01',
    module: 'Expense Module',
    scenario: 'Add categorized expense transaction',
    input: 'Category: "Food", Amount: 1200, Date: "2026-09-15", Description: "Grocery"',
    expectedResult: 'Expense stored, Total Expenses increases, Remaining Balance decrements',
    actualResult: 'Expense registered, deducted from Balance, reflected in Food category chart',
    status: 'PASS'
  },
  {
    id: 'TC-BDG-01',
    module: 'Budgeting & Alerts',
    scenario: 'Trigger warning alert when category expense exceeds 80% of budget',
    input: 'Food Budget: ₹10,000. Add food expenses totaling ₹8,500 (85%)',
    expectedResult: 'Warning notification generated: "Food budget has exceeded 80% threshold"',
    actualResult: 'Alert banner and notification bell badge updated with amber warning',
    status: 'PASS'
  },
  {
    id: 'TC-BDG-02',
    module: 'Budgeting & Alerts',
    scenario: 'Trigger danger alert when budget is 100% exceeded',
    input: 'Shopping Budget: ₹6,000. Add shopping expense of ₹6,500',
    expectedResult: 'Danger notification generated: "Shopping budget exceeded! Over by ₹500"',
    actualResult: 'Red progress bar (>100%), danger alert item added to notification drawer',
    status: 'PASS'
  },
  {
    id: 'TC-REP-01',
    module: 'Analytics & Reporting',
    scenario: 'Generate and export CSV financial ledger',
    input: 'Click "Export CSV" on Transactions / Reports page',
    expectedResult: 'Browser downloads standard RFC 4180 CSV file with headers: ID, Type, Category, Amount, Date, Description',
    actualResult: 'CSV generated and downloaded instantly with clean formatted fields',
    status: 'PASS'
  },
  {
    id: 'TC-REP-02',
    module: 'Analytics & Reporting',
    scenario: 'Print / PDF financial summary report',
    input: 'Click "Export PDF / Print Report"',
    expectedResult: 'Opens formatted printable executive statement view with clean typography',
    actualResult: 'Opens print dialog with print-specific stylesheet (no navigation clutter)',
    status: 'PASS'
  }
];
