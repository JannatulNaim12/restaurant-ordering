const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");

const root = process.cwd();
const outDir = path.join(root, "Final_Project_Submission", "02_Presentation");
const diagramDir = path.join(root, "Final_Project_Submission", "03_Diagrams");
const screenshotDir = path.join(root, "Final_Project_Submission", "04_Screenshots");
fs.mkdirSync(outDir, { recursive: true });

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE";
pptx.author = "Codex";
pptx.subject = "Restaurant Online Food Ordering System";
pptx.title = "Restaurant Online Food Ordering System Using PostgreSQL and 3NF Database Design";
pptx.company = "USTC";
pptx.lang = "en-US";
pptx.theme = {
  headFontFace: "Times New Roman",
  bodyFontFace: "Times New Roman",
  lang: "en-US",
};

const W = 13.333;
const H = 7.5;
const blue = "1F4E79";
const dark = "1F2933";
const green = "157F62";
const orange = "B5411E";
const lightBlue = "D9EAF7";
const pale = "F8FAFC";
const gray = "6B7280";

function slideTitle(slide, title, num) {
  slide.background = { color: "FFFFFF" };
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.72, fill: { color: blue }, line: { color: blue } });
  slide.addText(title, { x: 0.35, y: 0.16, w: 10.6, h: 0.38, fontFace: "Times New Roman", fontSize: 24, bold: true, color: "FFFFFF", margin: 0 });
  slide.addText(String(num), { x: 12.35, y: 0.18, w: 0.55, h: 0.35, fontFace: "Times New Roman", fontSize: 16, bold: true, color: "FFFFFF", align: "right", margin: 0 });
  slide.addShape(pptx.ShapeType.line, { x: 0.35, y: 7.12, w: 12.5, h: 0, line: { color: "D0D7DE", width: 1 } });
}

function addBullets(slide, bullets, x = 0.75, y = 1.35, w = 5.9, fontSize = 21, color = dark) {
  const text = bullets.map((b) => ({ text: b, options: { bullet: { indent: 14 }, hanging: 4, breakLine: true } }));
  slide.addText(text, {
    x, y, w, h: 5.4,
    fontFace: "Times New Roman",
    fontSize,
    color,
    breakLine: false,
    fit: "shrink",
    valign: "top",
    paraSpaceAfterPt: 8,
  });
}

function addCaption(slide, text, x, y, w, source) {
  slide.addText(text, { x, y, w, h: 0.24, fontFace: "Times New Roman", fontSize: 11, bold: true, color: dark, align: "center", margin: 0 });
  if (source) {
    slide.addText(`Source/edit link: ${source}`, { x, y: y + 0.25, w, h: 0.22, fontFace: "Times New Roman", fontSize: 8.5, italic: true, color: gray, align: "center", margin: 0 });
  }
}

function addImage(slide, filename, x, y, w, h) {
  slide.addImage({ path: filename, x, y, w, h, sizing: { type: "contain", x, y, w, h } });
}

function note(slide, text) {
  slide.addNotes(text);
}

function titleSlide() {
  const slide = pptx.addSlide();
  slide.background = { color: "FFFFFF" };
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: H, fill: { color: "F7F9FC" }, line: { color: "F7F9FC" } });
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.38, fill: { color: blue }, line: { color: blue } });
  slide.addText("Restaurant Online Food Ordering System", { x: 0.65, y: 1.0, w: 7.3, h: 1.2, fontFace: "Times New Roman", fontSize: 37, bold: true, color: blue, fit: "shrink" });
  slide.addText("Using PostgreSQL and 3NF Database Design", { x: 0.68, y: 2.13, w: 7.2, h: 0.45, fontFace: "Times New Roman", fontSize: 21, color: dark, margin: 0 });
  slide.addShape(pptx.ShapeType.roundRect, { x: 0.68, y: 2.85, w: 3.6, h: 0.46, rectRadius: 0.05, fill: { color: blue }, line: { color: blue } });
  slide.addText("Final Project Presentation", { x: 0.88, y: 2.96, w: 3.15, h: 0.22, fontFace: "Times New Roman", fontSize: 15, bold: true, color: "FFFFFF", align: "center", margin: 0 });
  slide.addText("By: [Student Name]\nID: [Student ID]\nSupervised By: [Supervisor Name]\nDepartment of CSE, FSET, USTC\nJune, 2026", { x: 0.68, y: 4.15, w: 5.0, h: 1.5, fontFace: "Times New Roman", fontSize: 17, color: dark, breakLine: false, fit: "shrink" });
  addImage(slide, path.join(screenshotDir, "01_home_page.png"), 8.2, 1.2, 4.55, 3.0);
  addCaption(slide, "Project interface preview", 8.2, 4.33, 4.55);
  slide.addText("1", { x: 12.45, y: 6.95, w: 0.45, h: 0.25, fontFace: "Times New Roman", fontSize: 14, bold: true, color: blue, align: "right", margin: 0 });
  note(slide, "Assalamu Alaikum. My project is Restaurant Online Food Ordering System using PostgreSQL and 3NF database design. It is a local full stack academic project for customer ordering and admin management.");
}

titleSlide();

const slides = [
  {
    title: "Presentation Outline",
    bullets: ["Introduction and background", "Problem statement and objectives", "Methodology and system design", "Implementation screenshots", "Testing, conclusion, and future work"],
    notes: "This presentation is organized into five short parts: background, problem and objectives, design, implementation, and final results.",
  },
  {
    title: "Introduction & Background",
    bullets: ["Restaurants need faster order handling", "Customers expect online menu access", "Manual ordering can cause mistakes", "A database-backed system stores orders safely", "PostgreSQL supports relational integrity"],
    notes: "The project addresses a common restaurant need. Instead of relying only on manual order slips, the system stores menu, order, payment, and status information in PostgreSQL.",
  },
  {
    title: "Problem Statement",
    bullets: ["Manual orders are difficult to track", "Static websites cannot store order records", "Menu updates may not reach customers quickly", "Admin staff need a simple order control panel", "The system must be beginner-friendly and local"],
    notes: "The main problem is to build a simple full stack ordering system that connects frontend pages, backend APIs, and a normalized PostgreSQL database.",
  },
  {
    title: "Objectives",
    bullets: ["Build a responsive restaurant ordering website", "Use Node.js REST API concepts", "Use PostgreSQL instead of MySQL", "Apply 1NF, 2NF, and 3NF design", "Support customer and admin workflows", "Prepare academic report and presentation"],
    notes: "The objectives focus on both implementation and academic explanation. A major objective is to explain the database clearly using 3NF normalization.",
  },
  {
    title: "Proposed Methodology",
    bullets: ["Requirement analysis", "Database schema design", "Frontend page development", "Backend API development", "Local setup and seed data", "Testing and documentation"],
    notes: "The project followed an incremental method. Each part was developed and checked separately before integrating the complete workflow.",
  },
];

slides.forEach((s, idx) => {
  const slide = pptx.addSlide();
  slideTitle(slide, s.title, idx + 2);
  addBullets(slide, s.bullets, 0.9, 1.25, 11.5, 22);
  note(slide, s.notes);
});

function diagramSlide(title, num, image, caption, source, notes) {
  const slide = pptx.addSlide();
  slideTitle(slide, title, num);
  addImage(slide, path.join(diagramDir, image), 1.0, 1.05, 11.3, 5.35);
  addCaption(slide, caption, 1.0, 6.42, 11.3, source);
  note(slide, notes);
}

diagramSlide("System Architecture Diagram", 7, "system_architecture.png", "Figure 1: System architecture of the restaurant ordering system", "Final_Project_Submission/03_Diagrams/system_architecture.drawio", "This diagram shows how the browser interface communicates with API routes and PostgreSQL. It also shows the local environment configuration.");
diagramSlide("Use Case Diagram", 8, "use_case_diagram.png", "Figure 2: Use case diagram for customer and admin actors", "Final_Project_Submission/03_Diagrams/use_case_diagram.drawio", "The customer can browse menu, manage cart, place order, and track status. The admin can manage menu, categories, and orders.");
diagramSlide("Activity Diagram", 9, "activity_diagram.png", "Figure 3: Activity diagram for food ordering process", "Final_Project_Submission/03_Diagrams/activity_diagram.drawio", "The activity diagram follows the order process from browsing the menu to saving the order in PostgreSQL.");
diagramSlide("ER Diagram / 3NF Database Design", 10, "er_diagram_3nf.png", "Figure 4: ER diagram with 3NF PostgreSQL table design", "Final_Project_Submission/03_Diagrams/er_diagram_3nf.drawio", "The ER diagram shows separate tables for users, customers, admins, menu, ingredients, orders, payments, and status history.");

{
  const slide = pptx.addSlide();
  slideTitle(slide, "Tools and Technologies", 11);
  const rows = [
    ["Frontend", "HTML, CSS, JavaScript, Tailwind CSS"],
    ["Backend", "Node.js, Express.js-style REST API"],
    ["Database", "PostgreSQL"],
    ["Driver / Access", "pg concept, Prisma schema in analyzed code"],
    ["Environment", ".env configuration"],
    ["Local setup", "npm install, npm start, no Docker required"],
  ];
  slide.addTable(rows, {
    x: 1.1, y: 1.35, w: 11.1, h: 4.7,
    border: { type: "solid", color: "9CA3AF", pt: 1 },
    fontFace: "Times New Roman",
    fontSize: 18,
    color: dark,
    fill: "FFFFFF",
    margin: 0.08,
    autoFit: false,
    colW: [2.8, 8.3],
  });
  slide.addShape(pptx.ShapeType.rect, { x: 1.1, y: 1.35, w: 11.1, h: 0.55, fill: { color: lightBlue }, line: { color: "9CA3AF" } });
  slide.addText("The project uses PostgreSQL and follows 3NF normalization.", { x: 1.1, y: 6.28, w: 11.1, h: 0.4, fontFace: "Times New Roman", fontSize: 20, bold: true, color: green, align: "center", margin: 0 });
  note(slide, "This slide summarizes the technologies. PostgreSQL is the required database, and the project is documented as local development without Docker.");
}

{
  const slide = pptx.addSlide();
  slideTitle(slide, "Frontend Implementation Screenshots", 12);
  const shots = [
    ["01_home_page.png", "Home page"],
    ["02_menu_page.png", "Menu page"],
    ["03_cart_page.png", "Cart page"],
  ];
  shots.forEach((item, i) => {
    const x = 0.65 + i * 4.18;
    addImage(slide, path.join(screenshotDir, item[0]), x, 1.18, 3.75, 3.85);
    addCaption(slide, item[1], x, 5.15, 3.75);
  });
  slide.addText("Customer flow: browse food, add to cart, and review the order before checkout.", { x: 0.9, y: 6.15, w: 11.5, h: 0.4, fontFace: "Times New Roman", fontSize: 19, bold: true, color: dark, align: "center", margin: 0 });
  note(slide, "These screenshots show the customer side of the project: landing page, menu browsing, and cart review.");
}

{
  const slide = pptx.addSlide();
  slideTitle(slide, "Backend / API Implementation", 13);
  addBullets(slide, [
    "REST-style endpoints for auth, settings, categories, menu items, and orders",
    "Admin endpoints for dashboard summary and order list",
    "Input validation before database operation",
    "Order route stores header, items, payment, and status history",
    "Admin route updates order status"
  ], 0.7, 1.25, 5.85, 20);
  const endpoints = [
    ["/api/menu-items", "GET/POST"],
    ["/api/orders", "POST"],
    ["/api/orders/:id", "GET/PATCH"],
    ["/api/admin/orders", "GET"],
    ["/api/admin/summary", "GET"],
  ];
  slide.addTable(endpoints, {
    x: 7.0, y: 1.35, w: 5.45, h: 3.3,
    border: { type: "solid", color: "9CA3AF", pt: 1 },
    fontFace: "Times New Roman",
    fontSize: 16,
    color: dark,
    colW: [3.5, 1.9],
    margin: 0.08,
  });
  slide.addText("API endpoints connect the browser UI with PostgreSQL records.", { x: 7.0, y: 5.05, w: 5.45, h: 0.8, fontFace: "Times New Roman", fontSize: 20, bold: true, color: green, align: "center", fit: "shrink", margin: 0 });
  note(slide, "The backend uses REST-style endpoints. The most important route is order creation because it saves order details into several related tables.");
}

{
  const slide = pptx.addSlide();
  slideTitle(slide, "PostgreSQL Database Implementation", 14);
  addBullets(slide, [
    "PostgreSQL relational database",
    "Tables use primary keys and foreign keys",
    "Orders are separated from order items",
    "Payments are separated from orders",
    "Status history is stored as an audit trail",
    "Database design follows 3NF"
  ], 0.8, 1.25, 5.3, 21);
  const tableNames = ["users", "customers", "categories", "menu_items", "orders", "order_items", "payments", "order_status_history"];
  tableNames.forEach((name, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    slide.addShape(pptx.ShapeType.roundRect, { x: 6.65 + col * 3.05, y: 1.25 + row * 1.05, w: 2.55, h: 0.58, rectRadius: 0.04, fill: { color: i < 4 ? lightBlue : "E7F5EF" }, line: { color: "9CA3AF" } });
    slide.addText(name, { x: 6.75 + col * 3.05, y: 1.42 + row * 1.05, w: 2.35, h: 0.2, fontFace: "Times New Roman", fontSize: 14, bold: true, color: dark, align: "center", margin: 0 });
  });
  slide.addText("3NF reduces duplicated data and improves consistency.", { x: 6.65, y: 5.75, w: 5.6, h: 0.45, fontFace: "Times New Roman", fontSize: 20, bold: true, color: orange, align: "center", margin: 0 });
  note(slide, "This slide explains the database implementation. The database is PostgreSQL, and the schema separates important data into normalized tables.");
}

{
  const slide = pptx.addSlide();
  slideTitle(slide, "Testing and Results", 15);
  const tests = [
    ["Home/menu load", "Pass"],
    ["Cart update", "Pass"],
    ["Checkout form", "Pass"],
    ["Order tracking", "Pass"],
    ["Admin dashboard", "Pass"],
    ["Order status update", "Pass"],
  ];
  slide.addTable(tests, {
    x: 0.85, y: 1.25, w: 5.4, h: 4.25,
    border: { type: "solid", color: "9CA3AF", pt: 1 },
    fontFace: "Times New Roman",
    fontSize: 18,
    color: dark,
    colW: [3.7, 1.7],
    margin: 0.08,
  });
  addImage(slide, path.join(screenshotDir, "05_order_tracking_page.png"), 6.75, 1.15, 5.45, 3.7);
  addCaption(slide, "Order tracking result screenshot", 6.75, 5.0, 5.45);
  slide.addText("Result: the main customer and admin workflows were completed successfully.", { x: 0.9, y: 6.15, w: 11.6, h: 0.4, fontFace: "Times New Roman", fontSize: 19, bold: true, color: green, align: "center", margin: 0 });
  note(slide, "Testing covered the main workflow: home, menu, cart, checkout, tracking, admin dashboard, and order status management.");
}

{
  const slide = pptx.addSlide();
  slideTitle(slide, "Challenges", 16);
  addBullets(slide, [
    "Designing a clear 3NF schema",
    "Keeping order item price snapshots",
    "Managing both customer and admin flows",
    "Writing simple validation for checkout data",
    "Preparing local setup without Docker",
    "Keeping documentation beginner-friendly"
  ], 0.9, 1.25, 11.4, 22);
  note(slide, "The main challenge was balancing a practical food ordering system with a database design that is academically correct and easy to explain.");
}

{
  const slide = pptx.addSlide();
  slideTitle(slide, "Conclusion", 17);
  addBullets(slide, [
    "The project achieved a working restaurant ordering prototype",
    "Customer can browse, cart, checkout, and track orders",
    "Admin can manage menu and order status",
    "PostgreSQL stores normalized relational data",
    "3NF design improves consistency and maintainability"
  ], 0.9, 1.25, 11.4, 22);
  note(slide, "In conclusion, the project successfully connects frontend design, backend API logic, and PostgreSQL database design.");
}

{
  const slide = pptx.addSlide();
  slideTitle(slide, "Future Work", 18);
  addBullets(slide, [
    "Add real payment gateway integration",
    "Add real-time status updates with WebSockets",
    "Add delivery rider tracking",
    "Add inventory and stock alerts",
    "Add customer order history",
    "Deploy securely to a cloud server"
  ], 0.9, 1.25, 11.4, 22);
  note(slide, "Future work can improve the system from an academic prototype to a more complete real-world restaurant platform.");
}

{
  const slide = pptx.addSlide();
  slideTitle(slide, "References", 19);
  addBullets(slide, [
    "MDN Web Docs: HTML, CSS, JavaScript",
    "Tailwind CSS Documentation",
    "Node.js Documentation",
    "Express.js Documentation",
    "PostgreSQL Documentation",
    "node-postgres and dotenv Documentation",
    "Database normalization references"
  ], 0.85, 1.15, 11.6, 18);
  note(slide, "The report contains the full reference list. This slide lists the main sources used for technologies and database theory.");
}

{
  const slide = pptx.addSlide();
  slide.background = { color: "FFFFFF" };
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: H, fill: { color: pale }, line: { color: pale } });
  slide.addText("Thank You!!!", { x: 2.2, y: 2.55, w: 9.0, h: 0.8, fontFace: "Times New Roman", fontSize: 52, bold: true, color: blue, align: "center", margin: 0 });
  slide.addText("Questions?", { x: 4.4, y: 3.55, w: 4.6, h: 0.5, fontFace: "Times New Roman", fontSize: 26, color: dark, align: "center", margin: 0 });
  slide.addText("20", { x: 12.45, y: 6.95, w: 0.45, h: 0.25, fontFace: "Times New Roman", fontSize: 14, bold: true, color: blue, align: "right", margin: 0 });
  note(slide, "Thank you. I am ready to answer questions about the project, database schema, implementation, and testing.");
}

pptx.writeFile({ fileName: path.join(outDir, "Restaurant_Online_Food_Ordering_System_Presentation.pptx") });
