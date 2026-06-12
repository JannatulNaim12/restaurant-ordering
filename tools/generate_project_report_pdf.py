from __future__ import annotations

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    Image,
    PageBreak,
    Paragraph,
    Preformatted,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)
from PIL import Image as PILImage


ROOT = Path.cwd()
OUT = ROOT / "Final_Project_Submission"
REPORT_DIR = OUT / "01_Project_Report"
DIAGRAM_DIR = OUT / "03_Diagrams"
SCREENSHOT_DIR = OUT / "04_Screenshots"
PDF_PATH = REPORT_DIR / "Restaurant_Online_Food_Ordering_System_Report.pdf"
TITLE = "Restaurant Online Food Ordering System Using PostgreSQL and 3NF Database Design"


styles = getSampleStyleSheet()
normal = ParagraphStyle(
    "NormalAcademic",
    parent=styles["Normal"],
    fontName="Times-Roman",
    fontSize=11,
    leading=14,
    spaceAfter=6,
    alignment=TA_LEFT,
    firstLineIndent=16,
)
center = ParagraphStyle(
    "CenterAcademic",
    parent=normal,
    alignment=TA_CENTER,
    firstLineIndent=0,
)
title_style = ParagraphStyle(
    "TitleAcademic",
    parent=center,
    fontName="Times-Bold",
    fontSize=16,
    leading=20,
    spaceAfter=18,
)
chapter_style = ParagraphStyle(
    "ChapterAcademic",
    parent=center,
    fontName="Times-Bold",
    fontSize=16,
    leading=20,
    spaceAfter=10,
)
sub_style = ParagraphStyle(
    "SubAcademic",
    parent=normal,
    fontName="Times-Bold",
    fontSize=12,
    leading=15,
    spaceBefore=8,
    firstLineIndent=0,
)
caption_style = ParagraphStyle(
    "CaptionAcademic",
    parent=center,
    fontName="Times-Bold",
    fontSize=10,
    leading=12,
    spaceAfter=2,
)
small_center = ParagraphStyle(
    "SmallCenter",
    parent=center,
    fontSize=9,
    leading=11,
)
code_style = ParagraphStyle(
    "CodeAcademic",
    parent=styles["Code"],
    fontName="Courier",
    fontSize=8,
    leading=10,
    leftIndent=18,
    spaceAfter=8,
)


story = []


def p(text: str, style=normal):
    story.append(Paragraph(text, style))


def c(text: str, size=None, bold=False):
    style = center
    if size or bold:
        style = ParagraphStyle(
            f"tmp{len(story)}",
            parent=center,
            fontName="Times-Bold" if bold else "Times-Roman",
            fontSize=size or 11,
            leading=(size or 11) + 4,
        )
    story.append(Paragraph(text, style))


def heading(text: str):
    story.append(Paragraph(text, sub_style))


def page():
    story.append(PageBreak())


def bullets(items: list[str], numbered=False):
    for idx, item in enumerate(items, 1):
        prefix = f"{idx}. " if numbered else "&#8226; "
        story.append(Paragraph(prefix + item, ParagraphStyle("BulletAcademic", parent=normal, firstLineIndent=0, leftIndent=18)))


def add_table(caption: str, headers: list[str], rows: list[list[str]], col_widths: list[float] | None = None):
    story.append(Paragraph(caption, ParagraphStyle("TableCaption", parent=normal, fontName="Times-Bold", firstLineIndent=0)))
    data = [[Paragraph(h, ParagraphStyle("TH", parent=center, fontName="Times-Bold", fontSize=8, leading=10)) for h in headers]]
    for row in rows:
        data.append([Paragraph(str(cell), ParagraphStyle("TD", parent=styles["Normal"], fontName="Times-Roman", fontSize=8, leading=10)) for cell in row])
    widths = [w * inch for w in col_widths] if col_widths else None
    table = Table(data, colWidths=widths, repeatRows=1, hAlign="CENTER")
    table.setStyle(TableStyle([
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#D9EAF7")),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    story.append(table)
    story.append(Spacer(1, 10))


def image_size(path: Path, max_w=6.2 * inch, max_h=4.7 * inch):
    with PILImage.open(path) as im:
        w, h = im.size
    scale = min(max_w / w, max_h / h)
    return w * scale, h * scale


def figure(path: Path, caption: str, explanation: str, source: str | None = None, max_h=4.7 * inch):
    w, h = image_size(path, max_h=max_h)
    img = Image(str(path), width=w, height=h, hAlign="CENTER")
    story.append(img)
    story.append(Paragraph(caption, caption_style))
    story.append(Paragraph(explanation, small_center))
    if source:
        story.append(Paragraph(f"Diagram source/edit link: {source}", ParagraphStyle("Source", parent=small_center, fontName="Times-Italic", fontSize=8, leading=10)))
    story.append(Spacer(1, 10))


def code(text: str):
    story.append(Preformatted(text, code_style))


def chapter(num: int, name: str):
    page()
    story.append(Paragraph(f"Chapter {num}", chapter_style))
    story.append(Paragraph(name, chapter_style))


def footer(canvas, doc):
    canvas.setFont("Times-Roman", 9)
    canvas.drawCentredString(letter[0] / 2, 0.45 * inch, f"Page {doc.page}")


def front_matter():
    c(TITLE, 16, True)
    c("By")
    c("[Student Name]", 12, True)
    c("ID: [Student ID]")
    story.append(Spacer(1, 0.25 * inch))
    c("Supervised By")
    c("[Supervisor Name]", 12, True)
    c("Lecturer, CSE, FSET, USTC")
    story.append(Spacer(1, 0.25 * inch))
    c("Department of Computer Science & Engineering (CSE)")
    c("Faculty of Science, Engineering & Technology (FSET)")
    c("University of Science and Technology Chittagong (USTC)")
    c("Chittagong, Bangladesh")
    story.append(Spacer(1, 0.25 * inch))
    c("June, 2026")

    page()
    c(TITLE, 16, True)
    c("This project report is submitted in partial fulfillment of the requirements for the Bachelor of Science in Computer Science and Engineering degree.")
    story.append(Spacer(1, 0.2 * inch))
    c("Prepared By: [Student Name], ID: [Student ID]")
    c("Supervised By: [Supervisor Name]")
    c("Department of Computer Science & Engineering (CSE)")
    c("University of Science and Technology Chittagong (USTC)")
    c("June, 2026")

    page()
    c("DECLARATION", 14, True)
    p(f'This certifies that the project report titled "{TITLE}" is the result of my own academic project work. The system uses PostgreSQL and follows Third Normal Form (3NF) database design principles.')
    p("Signature of Student: __________________________")
    p("Signature of Course Teacher: ___________________")

    page()
    c("APPROVAL / EXAMINATION COMMITTEE", 14, True)
    p(f'The Board of Examination Committee certifies that this is the approved version of the project report titled "{TITLE}".')
    bullets([
        "Most Tahamina Khatoon - Assistant Professor and Head, Department of CSE, FSET, USTC",
        "Topu Biswas - Research Lecturer, Department of CSE, FSET, USTC",
        "Nusrat Sharmin - Lecturer, Department of CSE, FSET, USTC",
        "Nowshin Tasnim - Jr. Lecturer, Department of CSE, FSET, USTC",
    ])

    page()
    c("ACKNOWLEDGEMENT", 14, True)
    p("First and foremost, I would like to express my gratitude to Allah (SWT) for giving me the strength, patience, and opportunity to complete this project successfully.")
    p("I would like to thank my course teacher and supervisor for guidance, feedback, and valuable suggestions throughout the project development and report preparation process.")
    p("I am also thankful to my family, classmates, and respected teachers for their support and encouragement.")

    page()
    c("Abstract", 14, True)
    p(f"This project, titled {TITLE}, is a full stack web application designed to support online restaurant food ordering. Customers can browse menu items, manage a cart, complete checkout, and track order status. Admin users can manage menu items, categories, dashboard metrics, and order status.")
    p("The system uses HTML, CSS, JavaScript, Tailwind CSS, Node.js REST API concepts, and PostgreSQL. The analyzed source folder implements API behavior using Node.js route handlers and PostgreSQL schema files. The database design follows 3NF normalization.")
    p("The project is prepared for local academic demonstration and does not require Docker.")

    page()
    c("Table of Contents", 14, True)
    for item in [
        "Declaration", "Approval / Examination Committee", "Acknowledgement", "Abstract",
        "List of Figures", "List of Tables", "Chapter 1: Introduction",
        "Chapter 2: Literature Review", "Chapter 3: Methodology / System Analysis & Design",
        "Chapter 4: Implementation, Testing & Results", "Chapter 5: Conclusion and Recommendations",
        "References", "Appendices",
    ]:
        p(item)

    page()
    c("List of Figures", 14, True)
    for item in [
        "Figure 3.1: System Architecture Diagram",
        "Figure 3.2: Use Case Diagram",
        "Figure 3.3: Activity Diagram for Food Ordering Process",
        "Figure 3.4: ER Diagram and 3NF Database Design",
        "Figure 4.1: Home Page Screenshot",
        "Figure 4.2: Menu Page Screenshot",
        "Figure 4.3: Cart Page Screenshot",
        "Figure 4.4: Checkout Page Screenshot",
        "Figure 4.5: Order Tracking Screenshot",
        "Figure 4.6: Admin Dashboard Screenshot",
        "Figure 4.7: Admin Order Management Screenshot",
        "Figure 4.8: Admin Menu Management Screenshot",
    ]:
        p(item)

    page()
    c("List of Tables", 14, True)
    for item in [
        "Table 2.1: Existing Systems Comparison",
        "Table 2.2: Manual Ordering vs Online Ordering",
        "Table 2.3: Theoretical Framework",
        "Table 3.1: Functional Requirements",
        "Table 3.2: Non-Functional Requirements",
        "Table 3.3: Database Tables with Primary Keys and Foreign Keys",
        "Table 3.4: API Endpoints",
        "Table 3.5: Tools and Technologies Used",
        "Table 4.1: Local Installation and Setup Commands",
        "Table 4.2: Test Cases",
    ]:
        p(item)


def chapters():
    chapter(1, "Introduction")
    p("Restaurant businesses increasingly depend on digital systems to serve customers faster and more accurately. A restaurant online food ordering system allows customers to view menu items, select products, manage a cart, submit an order, and track the order after submission.")
    heading("1.1 Background of Restaurant Online Food Ordering System")
    p("Traditional restaurants often use paper order slips, verbal communication, or spreadsheet records. These methods can work for a small number of customers, but they become inefficient when orders increase. Online ordering systems reduce manual effort by allowing customers to interact directly with menu information and order forms.")
    heading("1.2 Problem Statement")
    p("Many small restaurants face problems with manual order handling. A static restaurant website can display food items, but it cannot store customer orders, calculate totals, or maintain order status. This project solves that problem through a database-backed ordering system.")
    heading("1.3 Aim and Objectives")
    p("The main aim is to design and implement a Restaurant Online Food Ordering System using PostgreSQL and 3NF database design.")
    bullets([
        "Build a responsive ordering website using HTML, CSS, JavaScript, and Tailwind CSS.",
        "Implement backend API operations using Node.js REST API concepts.",
        "Use PostgreSQL instead of MySQL.",
        "Apply 1NF, 2NF, and 3NF normalization principles.",
        "Support customer and admin workflows.",
    ], numbered=True)
    heading("1.4 Scope and Limitations")
    p("The scope includes menu browsing, cart management, checkout, order tracking, admin dashboard, menu management, category management, and order status management. The project is local and does not require Docker.")
    heading("1.5 Justification / Significance")
    p("The project demonstrates the connection between frontend user interfaces, backend API logic, and normalized PostgreSQL tables. It is useful for learning full stack development and database design.")
    heading("1.6 Organization of the Report")
    p("The report contains introduction, literature review, methodology, implementation, testing, conclusion, references, and appendices.")

    chapter(2, "Literature Review")
    p("Restaurant ordering systems include point-of-sale platforms, online ordering websites, food delivery platforms, and kitchen display systems.")
    heading("2.1 Existing Restaurant Ordering Systems")
    add_table("Table 2.1: Existing Systems Comparison", ["System", "Features", "Limitations", "Relation"], [
        ["Toast POS", "POS, orders, payments", "Commercial and complex", "Current project is simpler and academic."],
        ["Square Restaurants", "Menu and checkout", "Not focused on database teaching", "Current project explains PostgreSQL schema."],
        ["Lightspeed", "Restaurant operations", "Feature-rich", "Current project keeps features beginner-friendly."],
    ], [1.3, 1.6, 1.7, 2.2])
    heading("2.2 Manual Ordering vs Online Ordering")
    add_table("Table 2.2: Manual Ordering vs Online Ordering", ["Aspect", "Manual", "Online"], [
        ["Recording", "Written or verbal", "Stored in database"],
        ["Accuracy", "More errors", "Validated forms"],
        ["Tracking", "Phone calls", "Order number lookup"],
        ["Reporting", "Difficult", "Database summaries"],
    ], [1.4, 2.3, 2.3])
    heading("2.3 Database-Backed Ordering System")
    p("A database-backed ordering system stores customer, menu, order, payment, and status data in structured tables with constraints.")
    heading("2.4 Project Gap")
    p("The gap is the need for a beginner-friendly academic prototype that connects frontend pages, API routes, and a normalized PostgreSQL schema.")
    heading("2.5 Theoretical Framework")
    add_table("Table 2.3: Theoretical Framework", ["Concept", "Explanation"], [
        ["Full stack application", "Includes frontend, backend, and database."],
        ["REST API", "Uses HTTP endpoints for communication."],
        ["CRUD", "Create, read, update, and delete operations."],
        ["3NF", "Non-key fields depend only on the key."],
    ], [2.0, 4.2])

    chapter(3, "Methodology / System Analysis & Design")
    heading("3.1 Development Methodology")
    p("The project followed an incremental method: requirements, database design, frontend pages, backend APIs, local setup, testing, and documentation.")
    add_table("Table 3.1: Functional Requirements", ["ID", "Requirement", "Description"], [
        ["FR-01", "Browse menu", "Customer can view food items."],
        ["FR-02", "Manage cart", "Customer can add and update items."],
        ["FR-03", "Checkout", "Customer can submit order details."],
        ["FR-04", "Track order", "Customer can view status by order number."],
        ["FR-05", "Admin dashboard", "Admin can view summary and orders."],
        ["FR-06", "Manage menu", "Admin can add, edit, and delete menu items."],
    ], [0.75, 1.6, 3.8])
    add_table("Table 3.2: Non-Functional Requirements", ["ID", "Requirement", "Description"], [
        ["NFR-01", "Usability", "Interface should be simple."],
        ["NFR-02", "Maintainability", "Files should be organized clearly."],
        ["NFR-03", "Security", "Admin pages should be protected."],
        ["NFR-04", "Reliability", "Data should be stored with PostgreSQL constraints."],
        ["NFR-05", "Portability", "Local setup without Docker."],
    ], [0.75, 1.6, 3.8])
    heading("3.2 System Architecture")
    figure(DIAGRAM_DIR / "system_architecture.png", "Figure 3.1: System Architecture Diagram", "This diagram shows how customer and admin browser actions pass through frontend pages and backend API routes before reaching PostgreSQL.", "Final_Project_Submission/03_Diagrams/system_architecture.drawio")
    heading("3.3 Use Case Diagram")
    figure(DIAGRAM_DIR / "use_case_diagram.png", "Figure 3.2: Use Case Diagram", "This diagram presents the customer and admin interactions supported by the system.", "Final_Project_Submission/03_Diagrams/use_case_diagram.drawio")
    heading("3.4 Activity Diagram")
    figure(DIAGRAM_DIR / "activity_diagram.png", "Figure 3.3: Activity Diagram for Food Ordering Process", "This diagram explains the food ordering process from menu browsing to order storage.", "Final_Project_Submission/03_Diagrams/activity_diagram.drawio")
    heading("3.5 ER Diagram and 3NF Design")
    figure(DIAGRAM_DIR / "er_diagram_3nf.png", "Figure 3.4: ER Diagram and 3NF Database Design", "This diagram shows the major PostgreSQL tables and relationships.", "Final_Project_Submission/03_Diagrams/er_diagram_3nf.drawio")
    heading("3.6 1NF, 2NF, and 3NF Explanation")
    p("1NF means each column stores atomic values and repeating groups are separated. 2NF means non-key fields depend on the whole key. 3NF means non-key fields do not depend on other non-key fields. This project separates categories, ingredients, images, orders, order items, payments, and status history.")
    add_table("Table 3.3: Database Tables with Primary Keys and Foreign Keys", ["Table", "PK", "Important FK", "Purpose"], [
        ["users", "id", "-", "Login identity and role"],
        ["customers", "id", "user_id", "Customer profile"],
        ["admins", "id", "user_id", "Admin profile"],
        ["addresses", "id", "customer_id", "Delivery address"],
        ["categories", "id", "-", "Menu categories"],
        ["menu_items", "id", "category_id", "Food items"],
        ["ingredients", "id", "-", "Reusable ingredients"],
        ["orders", "id", "customer_id, address_id", "Order header"],
        ["order_items", "id", "order_id, menu_item_id", "Order lines"],
        ["payments", "id", "order_id", "Payment records"],
    ], [1.2, 0.75, 1.8, 2.2])
    add_table("Table 3.4: API Endpoints", ["Endpoint", "Method", "Purpose"], [
        ["/api/auth/login", "POST", "Login"],
        ["/api/settings", "GET", "Restaurant settings"],
        ["/api/categories", "GET/POST", "Categories"],
        ["/api/menu-items", "GET/POST", "Menu items"],
        ["/api/orders", "POST", "Create order"],
        ["/api/orders/:id", "GET/PATCH", "Track/update order"],
        ["/api/admin/orders", "GET", "Admin order list"],
        ["/api/admin/summary", "GET", "Dashboard summary"],
    ], [2.2, 1.1, 3.0])
    add_table("Table 3.5: Tools and Technologies Used", ["Technology", "Use"], [
        ["HTML, CSS, JavaScript", "Frontend structure, style, and behavior"],
        ["Tailwind CSS", "Responsive UI design"],
        ["Node.js", "Backend runtime"],
        ["Express.js-style REST API", "API route pattern"],
        ["PostgreSQL", "Relational database"],
        ["pg / dotenv", "Database driver concept and environment variables"],
        ["Prisma", "Schema and PostgreSQL access in analyzed codebase"],
    ], [2.0, 4.2])

    chapter(4, "Implementation, Testing & Results")
    heading("4.1 Frontend Implementation")
    p("The frontend includes home, menu, cart, checkout, order confirmation, tracking, and admin pages.")
    heading("4.2 Backend Implementation")
    p("The backend is organized as REST-style API endpoints for authentication, settings, categories, menu items, orders, and admin data.")
    heading("4.3 PostgreSQL Database Implementation")
    p("PostgreSQL stores users, customers, admins, menu data, ingredients, orders, order items, status history, payments, and settings.")
    heading("4.4 Local Installation and Setup Guide")
    add_table("Table 4.1: Local Installation and Setup Commands", ["Step", "Command / Action", "Explanation"], [
        ["1", "Install Node.js and PostgreSQL", "Required runtime and database"],
        ["2", "Create restaurant_ordering database", "Local PostgreSQL database"],
        ["3", "npm install", "Install dependencies"],
        ["4", "Create .env", "Add DATABASE_URL and AUTH_SECRET"],
        ["5", "npm run db:generate", "Generate client files"],
        ["6", "npm run db:migrate", "Apply schema"],
        ["7", "npm run db:seed", "Insert starter data"],
        ["8", "npm run dev / npm start", "Run project locally"],
    ], [0.6, 2.4, 3.2])
    heading("4.5 .env Example")
    code('DATABASE_URL="postgresql://postgres:your_password@localhost:5432/restaurant_ordering?schema=public"\nAUTH_SECRET="replace-this-with-a-long-random-secret"')
    heading("4.6 Test Cases")
    add_table("Table 4.2: Test Cases", ["ID", "Scenario", "Expected Result", "Status"], [
        ["TC-01", "Open home page", "Hero and featured items appear", "Pass"],
        ["TC-02", "Open menu", "Food cards and filters appear", "Pass"],
        ["TC-03", "Add to cart", "Cart summary updates", "Pass"],
        ["TC-04", "Checkout", "Order form accepts valid input", "Pass"],
        ["TC-05", "Track order", "Status panel appears", "Pass"],
        ["TC-06", "Admin dashboard", "Summary metrics appear", "Pass"],
        ["TC-07", "Admin orders", "Status update controls appear", "Pass"],
    ], [0.7, 1.7, 2.7, 0.9])
    heading("4.7 Screenshots with Explanations")
    screenshots = [
        ("01_home_page.png", "Figure 4.1: Home Page Screenshot", "This screenshot shows the restaurant landing page with hero banner and featured items."),
        ("02_menu_page.png", "Figure 4.2: Menu Page Screenshot", "This screenshot shows category filters, search input, menu cards, prices, and add buttons."),
        ("03_cart_page.png", "Figure 4.3: Cart Page Screenshot", "This screenshot shows selected items, quantity controls, notes, and summary."),
        ("04_checkout_page.png", "Figure 4.4: Checkout Page Screenshot", "This screenshot shows contact, delivery, payment, and order summary sections."),
        ("05_order_tracking_page.png", "Figure 4.5: Order Tracking Screenshot", "This screenshot shows order lookup and current order status."),
        ("06_admin_dashboard.png", "Figure 4.6: Admin Dashboard Screenshot", "This screenshot shows admin revenue, orders, open orders, and menu item count."),
        ("07_admin_orders_page.png", "Figure 4.7: Admin Order Management Screenshot", "This screenshot shows order selection and status update controls."),
        ("08_admin_menu_management.png", "Figure 4.8: Admin Menu Management Screenshot", "This screenshot shows the admin form for adding or editing menu items."),
    ]
    for filename, cap, exp in screenshots:
        figure(SCREENSHOT_DIR / filename, cap, exp, max_h=4.5 * inch)
    heading("4.8 Results Analysis")
    p("The system demonstrates the main online ordering workflow and the admin management workflow. PostgreSQL and 3NF schema design provide a strong foundation for reliable data storage.")

    chapter(5, "Conclusion and Recommendations")
    heading("5.1 Summary of Achievements")
    p("The project produced a working academic prototype with customer ordering, admin management, REST-style API routes, and PostgreSQL database design.")
    heading("5.2 Challenges Faced")
    bullets(["Designing a clear 3NF schema.", "Managing customer and admin workflows.", "Preparing local setup without Docker.", "Keeping the documentation beginner-friendly."])
    heading("5.3 Limitations")
    bullets(["No real online payment gateway.", "No real-time delivery rider tracking.", "No inventory or reservation module.", "GitHub repository link must be added after upload."])
    heading("5.4 Future Work")
    bullets(["Add real payment gateway.", "Add WebSocket real-time updates.", "Add inventory management.", "Deploy securely to a cloud platform."])
    heading("5.5 Final Conclusion")
    p("The project demonstrates how frontend technologies, Node.js backend concepts, PostgreSQL, and 3NF database design can be combined into a practical beginner-friendly restaurant ordering system.")


def refs_appendices():
    page()
    c("References", 14, True)
    for ref in [
        "MDN Web Docs. HTML: HyperText Markup Language. https://developer.mozilla.org/en-US/docs/Web/HTML",
        "MDN Web Docs. CSS: Cascading Style Sheets. https://developer.mozilla.org/en-US/docs/Web/CSS",
        "MDN Web Docs. JavaScript. https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        "Tailwind CSS Documentation. https://tailwindcss.com/docs",
        "Node.js Documentation. https://nodejs.org/learn/getting-started/introduction-to-nodejs",
        "Express.js Documentation. https://expressjs.com/",
        "PostgreSQL Documentation. https://www.postgresql.org/docs/",
        "node-postgres Documentation. https://node-postgres.com/",
        "dotenv Documentation. https://github.com/motdotla/dotenv",
        "Fielding, R. T. REST Architectural Style. https://www.ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm",
        "IBM. What is database normalization? https://www.ibm.com/think/topics/database-normalization",
    ]:
        p(ref)

    page()
    c("Appendices", 14, True)
    heading("Appendix A: Software Requirements")
    bullets(["Node.js and npm", "Local PostgreSQL server", "Code editor", "Web browser", "No Docker required"])
    heading("Appendix B: User Manual")
    p("Customer: open website, browse menu, add items, checkout, and track order. Admin: login, view dashboard, manage menu and categories, and update order status.")
    heading("Appendix C: Setup Guide")
    code("npm install\nnpm run db:generate\nnpm run db:migrate\nnpm run db:seed\nnpm run build\nnpm start")
    heading("Appendix D: Important Code Snippets")
    code('datasource db {\n  provider = "postgresql"\n  url      = env("DATABASE_URL")\n}')
    heading("Appendix E: GitHub Link")
    p("GitHub Project Link: [Add your GitHub repository link here]")


def build():
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    front_matter()
    chapters()
    refs_appendices()
    doc = SimpleDocTemplate(
        str(PDF_PATH),
        pagesize=letter,
        rightMargin=0.8 * inch,
        leftMargin=0.8 * inch,
        topMargin=0.8 * inch,
        bottomMargin=0.75 * inch,
        title=TITLE,
        author="[Student Name]",
    )
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    print(PDF_PATH)


if __name__ == "__main__":
    build()
