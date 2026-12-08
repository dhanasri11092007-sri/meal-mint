# MealMint — Food Counter Ordering & Billing System

MealMint is a beginner-friendly food ordering and billing web application designed for a small food counter. It combines a **Java (JDBC + built-in HttpServer)** backend, a **MySQL** database using `PreparedStatement` queries, and a responsive **HTML/CSS/JavaScript** frontend with light/dark mode and print-ready receipts.

---

## Features

- **Modern Responsive UI**: Works cleanly on desktop counters and mobile screens.
- **MealMint Brand & Splash Screen**: Features a prominent MealMint header and a brief startup loading screen.
- **Light & Dark Mode Toggle**: Remembers your selected theme in browser storage while keeping cards, text, and buttons crisp and readable.
- **7-Day Daily Menus (A–Z Sorted)**: Switch between Monday–Sunday menus; items are displayed alphabetically (`A–Z`) with category badges, original price, discount percentage/savings, and final price.
- **Availability Checks**: Out-of-stock items are clearly marked **Unavailable** and blocked from being ordered on both the frontend and backend.
- **Unique Token Numbers**: Auto-suggests the next unique token (e.g., `MM-101`) or lets staff type a custom token while preventing duplicate tokens in MySQL.
- **Live Order & Bill Calculation**: Validates item quantities (`1, 2, ...`), computes each item's subtotal, discount amount, and discounted total, and shows the running bill before confirmation.
- **Printable Receipts & History**: Saves confirmed orders in MySQL transactions, generates a receipt with token number, date/time, itemized discounts, and final total, and includes a **Print Receipt** button plus a **Recent Receipts** viewer.

---

## Project Structure

```text
mealmint/
├── index.html                             # Main entry page (works via server or direct file open)
├── db.properties                          # MySQL connection settings & server port
├── pom.xml                                # Maven configuration (Java 17 + MySQL Connector/J)
├── sql/
│   └── setup.sql                          # Creates mealmint_db, tables, and 7-day sample menus
├── src/main/java/com/mealmint/
│   ├── Main.java                          # Built-in HTTP server & JSON API endpoints
│   ├── config/DatabaseConfig.java         # Loads db.properties / env vars and opens JDBC connections
│   ├── dao/
│   │   ├── MenuDao.java                   # PreparedStatement queries for daily A–Z menus
│   │   ├── OrderDao.java                  # Transactional order & receipt persistence
│   │   └── ValidationException.java       # Friendly validation error handling
│   ├── model/
│   │   ├── MenuItem.java                  # Menu item & price/discount calculation
│   │   ├── OrderItemRequest.java          # Incoming item + quantity request
│   │   ├── OrderItemDetail.java           # Saved receipt line item
│   │   └── OrderReceipt.java              # Complete customer receipt model
│   └── util/JsonUtil.java                 # Lightweight dependency-free JSON parser & writer
└── web/
    ├── index.html                         # Alternate entry copy inside web/
    ├── css/styles.css                     # Light/dark theme, responsive grid, @media print CSS
    └── js/app.js                          # Menu rendering, cart validation, API & preview mode
```

---

## Prerequisites

1. **Java JDK 17 or newer** (`java -version` and `javac -version`)
2. **MySQL Server 8.x** (plus MySQL Workbench or the `mysql` CLI)
3. **Maven** *(optional — you can run either with Maven or directly with `javac` + `mysql-connector-j.jar`)*

---

## Step 1: Create the MySQL Database

1. Open **MySQL Workbench** (or your terminal `mysql` client) and connect to your local MySQL server.
2. Run the setup script at [`sql/setup.sql`](sql/setup.sql):

   **Using MySQL CLI:**
   ```bash
   mysql -u root -p < sql/setup.sql
   ```

   **Using MySQL Workbench:**
   - Click **File -> Open SQL Script...**
   - Select `sql/setup.sql`
   - Click the lightning bolt (**Execute**) icon.

This creates the `mealmint_db` database with 4 tables (`menu_items`, `daily_menu`, `orders`, `order_items`) and pre-loads 25 food items across Monday–Sunday (including discounted and unavailable sample items).

---

## Step 2: Configure Database Credentials

Open [`db.properties`](db.properties) in the project root and set your MySQL username and password:

```properties
db.url=jdbc:mysql://localhost:3306/mealmint_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
db.username=root
db.password=your_mysql_password
server.port=8080
```

*(Optional)* You can also override these using environment variables: `MEALMINT_DB_URL`, `MEALMINT_DB_USER`, `MEALMINT_DB_PASSWORD`, and `MEALMINT_PORT`.

---

## Step 3: Run the Project

### Option A: Using Maven (Recommended)

From the `mealmint` directory:

```bash
mvn compile exec:java
```

### Option B: Without Maven (`javac` + MySQL Connector/J JAR)

1. Download **MySQL Connector/J** (e.g., `mysql-connector-j-8.4.0.jar`) and place it in a `lib/` folder inside `mealmint/`.
2. Compile and run from the `mealmint` root directory:

   **Windows (PowerShell):**
   ```powershell
   New-Item -ItemType Directory -Force -Path out | Out-Null
   $files = Get-ChildItem -Recurse -Filter *.java src\main\java | ForEach-Object { $_.FullName }
   javac -d out -cp "lib\*" $files
   java -cp "out;lib\*" com.mealmint.Main
   ```

   **macOS / Linux:**
   ```bash
   mkdir -p out
   javac -d out -cp "lib/*" $(find src/main/java -name "*.java")
   java -cp "out:lib/*" com.mealmint.Main
   ```

3. Open your browser and visit:
   **http://localhost:8080**

> **Quick UI Preview:** You can also double-click `index.html` in the project folder to open the interface directly in your browser. If the Java/MySQL server is running on port `8080`, it connects live to MySQL; otherwise it runs in a clearly marked **Preview Mode** using sample menu data without saving to MySQL.

---

## Step 4: Try Sample Orders

1. **Splash Screen & Theme**: Watch the brief MealMint loading screen, then click **Dark Mode / Light Mode** in the top-right header and refresh the page to see your theme choice remembered.
2. **Switch Daily Menus**: Click **Mon** through **Sun** to inspect different menus each day, all sorted **A–Z**. Notice items marked **Unavailable** (such as *Gulab Jamun*, *Mango Smoothie*, or *Strawberry Sundae*) have disabled buttons.
3. **Build an Order**:
   - Keep the suggested unique token (e.g., `MM-101`) or type your own (e.g., `T-15`).
   - Click **+ Add to Order** on two or three items, then adjust quantities (`1`, `2`, `3`, etc.) using `+`/`-` or by typing a number.
   - Try typing `0` or `-1` in a quantity box to verify invalid-quantity warnings.
   - Check the **Customer Order & Bill** panel for per-item subtotals, discounts, and the live **Final Total**.
4. **Confirm & Print Receipt**:
   - Click **Confirm Order & Generate Receipt**.
   - Review the receipt's token number, timestamp, itemized discounts, and final total.
   - Click **Print Receipt** to open your browser's print-friendly receipt layout.
   - Click **Recent Receipts** in the header to view and reprint any previously saved order from MySQL.

---

## Troubleshooting

- **`Access denied for user 'root'@'localhost'`**: Double-check `db.password` in `db.properties`.
- **`Unknown database 'mealmint_db'`**: Make sure you executed `sql/setup.sql` first.
- **`No suitable driver found for jdbc:mysql://...`**: If running without Maven, ensure `mysql-connector-j-*.jar` is inside `lib/` and included in the `-cp` classpath.
- **Port 8080 already in use**: Change `server.port=8081` in `db.properties` and restart.
