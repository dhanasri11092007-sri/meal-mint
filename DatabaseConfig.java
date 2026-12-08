package com.mealmint.config;

import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * Loads MySQL connection settings from db.properties (or environment variables)
 * and provides JDBC connections to the rest of the application.
 */
public class DatabaseConfig {

    private static final String PROPERTIES_FILE = "db.properties";
    private static final Properties PROPERTIES = new Properties();

    static {
        try (InputStream input = new FileInputStream(PROPERTIES_FILE)) {
            PROPERTIES.load(input);
        } catch (IOException ignored) {
            // Fall back to environment variables or defaults if db.properties is missing.
        }
    }

    private DatabaseConfig() {
        // Utility class
    }

    public static String getUrl() {
        return getSetting(
                "MEALMINT_DB_URL",
                "db.url",
                "jdbc:mysql://localhost:3306/mealmint_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
        );
    }

    public static String getUsername() {
        return getSetting("MEALMINT_DB_USER", "db.username", "root");
    }

    public static String getPassword() {
        return getSetting("MEALMINT_DB_PASSWORD", "db.password", "");
    }

    public static int getServerPort() {
        String rawPort = getSetting("MEALMINT_PORT", "server.port", "8080");
        try {
            return Integer.parseInt(rawPort.trim());
        } catch (NumberFormatException e) {
            return 8080;
        }
    }

    /**
     * Opens a new JDBC connection to the configured MySQL database.
     */
    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(getUrl(), getUsername(), getPassword());
    }

    private static String getSetting(String envKey, String propKey, String defaultValue) {
        String envValue = System.getenv(envKey);
        if (envValue != null && !envValue.isBlank()) {
            return envValue.trim();
        }
        String propValue = PROPERTIES.getProperty(propKey);
        if (propValue != null && !propValue.isBlank()) {
            return propValue.trim();
        }
        return defaultValue;
    }
}
