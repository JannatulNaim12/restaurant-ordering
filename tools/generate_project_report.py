from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION_START
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path.cwd()
OUT = ROOT / "Final_Project_Submission"
REPORT_DIR = OUT / "01_Project_Report"
DIAGRAM_DIR = OUT / "03_Diagrams"
SCREENSHOT_DIR = OUT / "04_Screenshots"
REPORT_DIR.mkdir(parents=True, exist_ok=True)

TITLE = "Restaurant Online Food Ordering System Using PostgreSQL and 3NF Database Design"
DOCX_PATH = REPORT_DIR / "Restaurant_Online_Food_Ordering_System_Report.docx"


figures = [
    ("Figure 3.1", "System Architecture Diagram"),
    ("Figure 3.2", "Use Case Diagram"),
    ("Figure 3.3", "Activity Diagram for Food Ordering Process"),
    ("Figure 3.4", "ER Diagram and 3NF Database Design"),
    ("Figure 4.1", "Home Page Screenshot"),
    ("Figure 4.2", "Menu Page Screenshot"),
    ("Figure 4.3", "Cart Page Screenshot"),
    ("Figure 4.4", "Checkout Page Screenshot"),
    ("Figure 4.5", "Order Tracking Screenshot"),
    ("Figure 4.6", "Admin Dashboard Screenshot"),
    ("Figure 4.7", "Admin Order Management Screenshot"),
    ("Figure 4.8", "Admin Menu Management Screenshot"),
]

tables = [
    ("Table 2.1", "Existing Systems Comparison"),
    ("Table 2.2", "Manual Ordering vs Online Ordering"),
    ("Table 2.3", "Theoretical Framework"),
    ("Table 3.1", "Functional Requirements"),
    ("Table 3.2", "Non-Functional Requirements"),
    ("Table 3.3", "Database Tables with Primary Keys and Foreign Keys"),
    ("Table 3.4", "API Endpoints"),
    ("Table 3.5", "Tools and Technologies Used"),
    ("Table 4.1", "Local Installation and Setup Commands"),
    ("Table 4.2", "Test Cases"),
]


def set_cell_shading(cell, fill: str):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_cell_text(cell, text: str, bold: bool = False, size: int = 10):
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER if len(text) < 18 else WD_ALIGN_PARAGRAPH.LEFT
    run = p.add_run(text)
    run.bold = bold
    run.font.name = "Times New Roman"
    run.font.size = Pt(size)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def set_cell_margins(cell, top=80, start=80, bottom=80, end=80):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for m, v in [("top", top), ("start", start), ("bottom", bottom), ("end", end)]:
        node = tc_mar.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(v))
        node.set(qn("w:type"), "dxa")


def style_document(doc: Document):
    section = doc.sections[0]
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)

    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(12)
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    normal.paragraph_format.line_spacing = 1.15
    normal.paragraph_format.space_after = Pt(6)

    for style_name in ["Heading 1", "Heading 2", "Heading 3"]:
        st = styles[style_name]
        st.font.name = "Times New Roman"
        st._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
        st.font.color.rgb = RGBColor(0, 0, 0)
        st.font.bold = True


def add_center(doc, text: str, size: int = 12, bold: bool = False, spacing_after: int = 6):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(spacing_after)
    run = p.add_run(text)
    run.bold = bold
    run.font.name = "Times New Roman"
    run.font.size = Pt(size)
    return p


def add_para(doc, text: str, align=None):
    p = doc.add_paragraph()
    if align:
        p.alignment = align
    p.paragraph_format.first_line_indent = Inches(0.25)
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(text)
    run.font.name = "Times New Roman"
    run.font.size = Pt(12)
    return p


def add_bullets(doc, items: list[str], numbered: bool = False):
    style = "List Number" if numbered else "List Bullet"
    for item in items:
        p = doc.add_paragraph(style=style)
        p.paragraph_format.space_after = Pt(3)
        run = p.add_run(item)
        run.font.name = "Times New Roman"
        run.font.size = Pt(12)


def add_chapter(doc, number: int, title: str):
    doc.add_page_break()
    add_center(doc, f"Chapter {number}", size=16, bold=True, spacing_after=2)
    add_center(doc, title, size=16, bold=True, spacing_after=18)


def add_subheading(doc, text: str):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run(text)
    run.bold = True
    run.font.name = "Times New Roman"
    run.font.size = Pt(13)
    return p


def add_table_caption(doc, caption: str):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run(caption)
    run.bold = True
    run.font.name = "Times New Roman"
    run.font.size = Pt(12)


def add_table(doc, headers: list[str], rows: list[list[str]], widths: list[float] | None = None):
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, header in enumerate(headers):
        cell = table.rows[0].cells[i]
        set_cell_text(cell, header, bold=True, size=10)
        set_cell_shading(cell, "D9EAF7")
        set_cell_margins(cell)
        if widths:
            cell.width = Inches(widths[i])
    for row in rows:
        cells = table.add_row().cells
        for i, value in enumerate(row):
            set_cell_text(cells[i], value, size=9)
            set_cell_margins(cells[i])
            if widths:
                cells[i].width = Inches(widths[i])
    doc.add_paragraph()
    return table


def add_code_block(doc, text: str):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.25)
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(text)
    run.font.name = "Courier New"
    run.font.size = Pt(9)


def add_figure(doc, image_path: Path, caption: str, explanation: str, source: str | None = None, width: float = 6.2):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run()
    run.add_picture(str(image_path), width=Inches(width))
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = cap.add_run(caption)
    r.bold = True
    r.font.name = "Times New Roman"
    r.font.size = Pt(11)
    exp = doc.add_paragraph()
    exp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    exp.paragraph_format.space_after = Pt(4)
    er = exp.add_run(explanation)
    er.font.name = "Times New Roman"
    er.font.size = Pt(10)
    if source:
        src = doc.add_paragraph()
        src.alignment = WD_ALIGN_PARAGRAPH.CENTER
        sr = src.add_run(f"Diagram source/edit link: {source}")
        sr.italic = True
        sr.font.name = "Times New Roman"
        sr.font.size = Pt(9)


def front_matter(doc: Document):
    add_center(doc, TITLE, size=16, bold=True, spacing_after=24)
    add_center(doc, "By", size=12)
    add_center(doc, "[Student Name]", size=12, bold=True)
    add_center(doc, "ID: [Student ID]", size=12)
    add_center(doc, "", spacing_after=18)
    add_center(doc, "Supervised By", size=12)
    add_center(doc, "[Supervisor Name]", size=12, bold=True)
    add_center(doc, "Lecturer, CSE, FSET, USTC", size=12)
    add_center(doc, "", spacing_after=18)
    add_center(doc, "Department of Computer Science & Engineering (CSE)", size=12)
    add_center(doc, "Faculty of Science, Engineering & Technology (FSET)", size=12)
    add_center(doc, "University of Science and Technology Chittagong (USTC)", size=12)
    add_center(doc, "Chittagong, Bangladesh", size=12)
    add_center(doc, "", spacing_after=18)
    add_center(doc, "June, 2026", size=12)

    doc.add_page_break()
    add_center(doc, TITLE, size=16, bold=True, spacing_after=20)
    add_center(doc, "By", size=12)
    add_center(doc, "[Student Name]", size=12, bold=True)
    add_center(doc, "ID: [Student ID]", size=12)
    add_center(doc, "", spacing_after=14)
    add_center(doc, "This project report is submitted in partial fulfillment of the requirements for the Bachelor of Science in Computer Science and Engineering degree.", size=12)
    add_center(doc, "", spacing_after=14)
    add_center(doc, "Supervised By", size=12)
    add_center(doc, "[Supervisor Name]", size=12, bold=True)
    add_center(doc, "Lecturer, CSE, FSET, USTC", size=12)
    add_center(doc, "", spacing_after=12)
    add_center(doc, "Department of Computer Science & Engineering (CSE)", size=12)
    add_center(doc, "Faculty of Science, Engineering & Technology (FSET)", size=12)
    add_center(doc, "University of Science and Technology Chittagong (USTC)", size=12)
    add_center(doc, "Chittagong, Bangladesh", size=12)
    add_center(doc, "June, 2026", size=12)

    doc.add_page_break()
    add_center(doc, "DECLARATION", size=14, bold=True)
    add_para(doc, f'This certifies that the project report titled "{TITLE}" is the result of my own study and project work. The project has been prepared for academic submission and has not been submitted elsewhere for any other degree or diploma.')
    add_para(doc, "The project uses PostgreSQL as the relational database and follows Third Normal Form (3NF) database design principles. All external references used in this report are properly listed in the References section.")
    doc.add_paragraph("\n\n")
    add_para(doc, "Signature of Student")
    add_para(doc, "[Student Name]")
    add_para(doc, "ID: [Student ID]")
    doc.add_paragraph("\n")
    add_para(doc, "Signature of Course Teacher")
    add_para(doc, "[Supervisor Name]")
    add_para(doc, "Lecturer")
    add_para(doc, "Department of Computer Science and Engineering")
    add_para(doc, "Faculty of Science, Engineering and Technology")
    add_para(doc, "University of Science and Technology Chittagong (USTC)")

    doc.add_page_break()
    add_center(doc, "APPROVAL / EXAMINATION COMMITTEE", size=14, bold=True)
    add_para(doc, f'The Board of Examination Committee certifies that this is an approved version of the project report titled "{TITLE}".')
    add_para(doc, "Examination Committee:")
    for line in [
        "Most Tahamina Khatoon - Assistant Professor and Head, Department of CSE, FSET, USTC",
        "Topu Biswas - Research Lecturer, Department of CSE, FSET, USTC",
        "Nusrat Sharmin - Lecturer, Department of CSE, FSET, USTC",
        "Nowshin Tasnim - Jr. Lecturer, Department of CSE, FSET, USTC",
    ]:
        add_para(doc, line)

    doc.add_page_break()
    add_center(doc, "ACKNOWLEDGEMENT", size=14, bold=True)
    add_para(doc, "First and foremost, I would like to express my gratitude to Allah (SWT) for giving me the strength, patience, and opportunity to complete this project successfully.")
    add_para(doc, "I would like to thank my course teacher and supervisor for guidance, feedback, and valuable suggestions throughout the project development and report preparation process.")
    add_para(doc, "I am also thankful to my family, classmates, and respected teachers for their support and encouragement. Their guidance helped me improve the project structure, database design, backend logic, user interface, and presentation quality.")
    add_para(doc, "Finally, I am thankful to the University of Science and Technology Chittagong (USTC) for giving me the opportunity to complete a practical full stack academic project.")

    doc.add_page_break()
    add_center(doc, "Abstract", size=14, bold=True)
    add_para(doc, f"This project, titled {TITLE}, is a full stack web application designed to support online restaurant food ordering. The system allows customers to browse menu items, add food to a cart, complete checkout, and track order status. It also provides an administrator workspace for managing menu items, categories, dashboard metrics, and order status updates.")
    add_para(doc, "The system uses a browser-based frontend built with HTML, CSS, JavaScript, and Tailwind CSS. The backend follows a Node.js REST API pattern, with the analyzed codebase using Node.js route handlers for API operations. PostgreSQL is used as the relational database. The database schema is organized into separate tables for users, customers, admins, addresses, categories, menu items, ingredients, orders, order items, status history, payments, and restaurant settings.")
    add_para(doc, "A major focus of the project is 3NF database design. Repeating groups are separated into child tables, many-to-many relationships are handled through junction tables, and non-key attributes are stored in the correct entity tables. This improves data consistency and reduces unnecessary duplication.")
    add_para(doc, "The project was developed for local academic demonstration and does not require Docker. It demonstrates practical integration of frontend screens, backend API logic, environment configuration, and PostgreSQL schema design in a beginner-friendly way.")

    doc.add_page_break()
    add_center(doc, "Table of Contents", size=14, bold=True)
    toc_items = [
        "Declaration",
        "Approval / Examination Committee",
        "Acknowledgement",
        "Abstract",
        "List of Figures",
        "List of Tables",
        "Chapter 1: Introduction",
        "Chapter 2: Literature Review",
        "Chapter 3: Methodology / System Analysis & Design",
        "Chapter 4: Implementation, Testing & Results",
        "Chapter 5: Conclusion and Recommendations",
        "References",
        "Appendices",
    ]
    for item in toc_items:
        add_para(doc, item)

    doc.add_page_break()
    add_center(doc, "List of Figures", size=14, bold=True)
    for num, caption in figures:
        add_para(doc, f"{num}: {caption}")

    doc.add_page_break()
    add_center(doc, "List of Tables", size=14, bold=True)
    for num, caption in tables:
        add_para(doc, f"{num}: {caption}")


def chapter_one(doc: Document):
    add_chapter(doc, 1, "Introduction")
    add_para(doc, "Restaurant businesses increasingly depend on digital systems to serve customers faster and more accurately. A restaurant online food ordering system allows customers to view food items, select products, manage a cart, submit an order, and track the order after submission. For restaurant staff, it supports easier order monitoring and menu management.")
    add_para(doc, "The project is built as a local full stack academic system. It connects a responsive frontend interface with backend API operations and a PostgreSQL database. The database was intentionally designed using 3NF normalization so that information such as menu categories, ingredients, order items, payments, and order status history is stored in separate meaningful tables.")

    add_subheading(doc, "1.1 Background of Restaurant Online Food Ordering System")
    add_para(doc, "Traditional restaurants often use paper order slips, verbal communication, or spreadsheet records. These methods can work for a small number of customers, but they become inefficient when orders increase. Online ordering systems reduce manual effort by allowing customers to interact directly with menu information and order forms.")
    add_para(doc, "Modern restaurant systems usually include menu browsing, order creation, payment processing, order tracking, and staff administration. The current project focuses on the core academic version of these workflows. It is suitable for demonstrating frontend design, backend routes, PostgreSQL schema design, and local setup.")

    add_subheading(doc, "1.2 Problem Statement")
    add_para(doc, "Many small restaurants face problems with manual order handling. Orders may be misplaced, menu updates may not reach customers quickly, and staff may spend unnecessary time confirming order details. A static restaurant website can display food items, but it cannot store customer orders, calculate totals, or maintain order status.")
    add_para(doc, "The problem addressed by this project is the design and implementation of a beginner-friendly full stack restaurant online ordering system that stores data in PostgreSQL, follows 3NF database design, and provides both customer-facing and administrator-facing functionality.")

    add_subheading(doc, "1.3 Aim and Objectives")
    add_para(doc, "The main aim of this project is to design and implement a Restaurant Online Food Ordering System using PostgreSQL and 3NF database design.")
    add_bullets(doc, [
        "To build a responsive food ordering website using HTML, CSS, JavaScript, and Tailwind CSS.",
        "To implement backend API operations for menu, category, authentication, order, and admin workflows.",
        "To use PostgreSQL as the relational database instead of MySQL.",
        "To design the database using 1NF, 2NF, and 3NF normalization principles.",
        "To provide customer features such as menu browsing, cart management, checkout, and order tracking.",
        "To provide admin features such as dashboard summary, menu management, category management, and order status updates.",
        "To document setup, testing, results, limitations, references, and future improvements for academic submission.",
    ], numbered=True)

    add_subheading(doc, "1.4 Scope and Limitations")
    add_para(doc, "The scope of the project includes customer browsing, menu filtering, shopping cart, checkout, order creation, order tracking, admin dashboard, menu item management, category management, and order status management. The project is intended for local development and classroom demonstration.")
    add_bullets(doc, [
        "The system is not deployed to a live production server.",
        "The system is designed for local development only and does not require Docker.",
        "Real payment gateway integration is not included; payment is represented as demo card or cash.",
        "Delivery rider tracking and real-time WebSocket notifications are not included.",
        "Inventory management, table reservation, receipt printing, and advanced analytics are left for future work.",
    ])

    add_subheading(doc, "1.5 Justification / Significance")
    add_para(doc, "The project is significant because it demonstrates the complete connection between a user interface, backend API logic, and a normalized relational database. It helps beginners understand how customer actions on a website can be converted into stored records in PostgreSQL.")
    add_para(doc, "The use of 3NF improves the academic value of the project because it shows how database theory can be applied in a practical food ordering system. Separating entities such as orders, order items, payments, and status history makes the design easier to maintain and explain.")

    add_subheading(doc, "1.6 Organization of the Report")
    add_para(doc, "Chapter 1 introduces the project background, problem statement, objectives, scope, limitations, and significance. Chapter 2 reviews related restaurant ordering systems and theoretical ideas. Chapter 3 explains methodology, requirements, system design, diagrams, 3NF database design, file structure, API endpoints, and tools. Chapter 4 discusses implementation, setup, testing, screenshots, and results. Chapter 5 concludes the report and recommends future improvements.")


def chapter_two(doc: Document):
    add_chapter(doc, 2, "Literature Review")
    add_para(doc, "Restaurant ordering systems are software solutions that help restaurants manage menu information, customer orders, payment records, and order status. Related systems include point-of-sale systems, online ordering websites, food delivery platforms, and kitchen display systems.")

    add_subheading(doc, "2.1 Existing Restaurant Ordering Systems")
    add_para(doc, "Commercial platforms such as Toast POS, Square for Restaurants, and Lightspeed Restaurant provide advanced features for real businesses. They may include order management, payment processing, reporting, inventory, table service, and delivery integrations. However, these platforms are often closed-source and too complex for beginner academic explanation.")
    add_table_caption(doc, "Table 2.1: Existing Systems Comparison")
    add_table(doc, ["Existing System", "Main Features", "Limitations", "Relation to Current Project"], [
        ["Toast POS", "POS, online ordering, payments, kitchen workflow", "Commercial setup and hidden backend details", "Current project is a simpler academic prototype with visible schema and API flow."],
        ["Square for Restaurants", "Menu management, checkout, payment services", "Strong platform but not focused on teaching database design", "Current project focuses on learning full stack development and PostgreSQL."],
        ["Lightspeed Restaurant", "Table service, reporting, inventory, staff tools", "Feature-rich and less beginner-friendly", "Current project keeps features small and explainable."],
    ], widths=[1.4, 1.9, 1.7, 2.0])

    add_subheading(doc, "2.2 Manual Ordering vs Online Ordering")
    add_para(doc, "Manual restaurant ordering is simple to start, but it creates problems when orders increase. Online ordering improves consistency by storing order details, customer information, and status updates in a database.")
    add_table_caption(doc, "Table 2.2: Manual Ordering vs Online Ordering")
    add_table(doc, ["Aspect", "Manual Ordering", "Online Ordering"], [
        ["Order recording", "Written or verbal order slips", "Digital order form and database storage"],
        ["Menu updates", "Staff must inform customers manually", "Menu can be updated through admin interface"],
        ["Accuracy", "More chance of missing notes or quantities", "Cart and checkout validate customer details"],
        ["Tracking", "Customer must call restaurant", "Customer can track using order number"],
        ["Reporting", "Difficult to calculate quickly", "Orders and totals can be summarized"],
    ], widths=[1.5, 2.6, 2.6])

    add_subheading(doc, "2.3 Database-Backed Ordering System")
    add_para(doc, "A database-backed ordering system stores information in structured tables rather than only showing static content. PostgreSQL supports relational tables, constraints, primary keys, foreign keys, and JSON fields when needed. These features are useful for food ordering because entities such as customers, addresses, orders, payments, and menu items are related to each other.")

    add_subheading(doc, "2.4 Research / Project Gap")
    add_para(doc, "The project gap is the need for a simple, local, beginner-friendly restaurant ordering system that demonstrates the full development path from frontend interface to API routes and normalized PostgreSQL schema. Many tutorials show only frontend pages or only API examples, but this project connects both sides with a practical 3NF database design.")

    add_subheading(doc, "2.5 Theoretical Framework")
    add_para(doc, "The theoretical framework combines full stack web development, REST-style API communication, relational database design, and normalization. These concepts guide the project from interface design to database implementation.")
    add_table_caption(doc, "Table 2.3: Theoretical Framework")
    add_table(doc, ["Concept", "Explanation"], [
        ["Full Stack Application", "A system that includes frontend pages, backend logic, and database storage."],
        ["REST API", "A communication style where frontend pages send HTTP requests to backend endpoints."],
        ["CRUD Operations", "Create, Read, Update, and Delete operations used for menu, category, and order management."],
        ["Relational Database", "A database model that stores data in related tables with keys and constraints."],
        ["3NF Normalization", "A database design level where non-key attributes depend only on the key, not on other non-key attributes."],
    ], widths=[2.1, 4.8])


def chapter_three(doc: Document):
    add_chapter(doc, 3, "Methodology / System Analysis & Design")
    add_subheading(doc, "3.1 Development Methodology")
    add_para(doc, "The project followed an incremental development methodology. First, the main workflows were identified: menu browsing, cart, checkout, tracking, and admin management. Then the database schema was designed, followed by frontend page development, backend API development, and testing.")
    add_para(doc, "Each module was developed and checked separately. Customer pages were tested using sample menu data, admin pages were tested using seeded records, and the database design was reviewed for normalization.")

    add_subheading(doc, "3.2 Functional Requirements")
    add_table_caption(doc, "Table 3.1: Functional Requirements")
    add_table(doc, ["ID", "Requirement", "Description"], [
        ["FR-01", "Browse menu", "Customer can view available food items by category."],
        ["FR-02", "Search food", "Customer can search menu items by name or description."],
        ["FR-03", "Manage cart", "Customer can add items, update quantity, and remove items."],
        ["FR-04", "Checkout", "Customer can enter contact, delivery, and payment details."],
        ["FR-05", "Place order", "System can store order header, order items, address, payment, and status."],
        ["FR-06", "Track order", "Customer can track status using order number."],
        ["FR-07", "Admin login", "Admin can access protected management pages."],
        ["FR-08", "Manage menu", "Admin can add, edit, or delete menu items."],
        ["FR-09", "Manage categories", "Admin can create and update menu categories."],
        ["FR-10", "Update status", "Admin can update order status and keep status history."],
    ], widths=[0.8, 1.8, 4.4])

    add_subheading(doc, "3.3 Non-Functional Requirements")
    add_table_caption(doc, "Table 3.2: Non-Functional Requirements")
    add_table(doc, ["ID", "Requirement", "Description"], [
        ["NFR-01", "Usability", "Interface should be simple and beginner-friendly."],
        ["NFR-02", "Maintainability", "Files should be organized by pages, components, API routes, and database schema."],
        ["NFR-03", "Reliability", "Orders should be stored in PostgreSQL with relational constraints."],
        ["NFR-04", "Security", "Authentication should use hashed passwords and protected admin pages."],
        ["NFR-05", "Performance", "Menu and order data should load quickly for local demonstration."],
        ["NFR-06", "Portability", "Project should run locally with Node.js, npm, and PostgreSQL without Docker."],
    ], widths=[0.8, 1.8, 4.4])

    add_subheading(doc, "3.4 System Architecture")
    add_para(doc, "The system architecture separates the browser interface, API layer, environment configuration, and PostgreSQL database. The frontend sends HTTP requests to backend endpoints. The backend validates requests and communicates with PostgreSQL. The database stores normalized records.")
    add_figure(
        doc,
        DIAGRAM_DIR / "system_architecture.png",
        "Figure 3.1: System Architecture Diagram",
        "This diagram shows how customer and admin browser actions pass through the frontend pages and backend API layer before reaching the PostgreSQL database.",
        "Final_Project_Submission/03_Diagrams/system_architecture.drawio",
    )

    add_subheading(doc, "3.5 Use Case Diagram")
    add_para(doc, "The main actors are Customer and Admin. The customer can browse the menu, search food, manage cart, place order, and track order. The admin can log in, manage categories, manage menu items, view orders, and update order status.")
    add_figure(
        doc,
        DIAGRAM_DIR / "use_case_diagram.png",
        "Figure 3.2: Use Case Diagram",
        "This diagram presents the major user interactions available in the restaurant online food ordering system.",
        "Final_Project_Submission/03_Diagrams/use_case_diagram.drawio",
    )

    add_subheading(doc, "3.6 Activity Diagram for Food Ordering Process")
    add_para(doc, "The food ordering process begins when the customer opens the website, browses the menu, selects food, adds it to the cart, enters checkout details, and submits the order. If validation fails, the customer corrects the input. If validation passes, the order is stored in PostgreSQL.")
    add_figure(
        doc,
        DIAGRAM_DIR / "activity_diagram.png",
        "Figure 3.3: Activity Diagram for Food Ordering Process",
        "This diagram explains the customer order workflow from browsing food to successful order storage.",
        "Final_Project_Submission/03_Diagrams/activity_diagram.drawio",
    )

    add_subheading(doc, "3.7 ER Diagram")
    add_para(doc, "The ER diagram represents the relational structure of the database. Each table has a primary key. Foreign keys connect related entities such as customers to users, orders to customers, order items to orders, and payments to orders.")
    add_figure(
        doc,
        DIAGRAM_DIR / "er_diagram_3nf.png",
        "Figure 3.4: ER Diagram and 3NF Database Design",
        "This diagram shows the major PostgreSQL tables and relationships used to support normalized menu, order, payment, user, and admin data.",
        "Final_Project_Submission/03_Diagrams/er_diagram_3nf.drawio",
    )

    add_subheading(doc, "3.8 3NF Database Design Explanation")
    add_para(doc, "The database design follows 3NF normalization. 3NF helps reduce data duplication and update anomalies by ensuring that each non-key field belongs to the correct table.")
    add_para(doc, "First Normal Form (1NF) means each column stores atomic values and repeating groups are separated. In this project, menu item images, ingredients, order items, and order status history are stored in separate tables instead of repeated columns.")
    add_para(doc, "Second Normal Form (2NF) means non-key fields depend on the whole primary key. The design uses single primary keys for each table and a unique pair in the menu_item_ingredients table to represent the many-to-many relationship between menu items and ingredients.")
    add_para(doc, "Third Normal Form (3NF) means non-key fields do not depend on other non-key fields. Category details are stored in the categories table, ingredient names are stored in the ingredients table, payment facts are stored in payments, and order status changes are stored in order_status_history.")

    add_subheading(doc, "3.9 Database Tables with Primary Keys and Foreign Keys")
    add_table_caption(doc, "Table 3.3: Database Tables with Primary Keys and Foreign Keys")
    add_table(doc, ["Table", "Primary Key", "Important Foreign Keys", "Purpose"], [
        ["users", "id", "-", "Stores shared login identity, email, password hash, and role."],
        ["customers", "id", "user_id -> users.id", "Stores customer profile data."],
        ["admins", "id", "user_id -> users.id", "Stores admin profile and permission data."],
        ["addresses", "id", "customer_id -> customers.id", "Stores delivery addresses."],
        ["categories", "id", "-", "Stores menu category names and sorting."],
        ["menu_items", "id", "category_id -> categories.id", "Stores sellable food and drink items."],
        ["menu_item_images", "id", "menu_item_id -> menu_items.id", "Stores one or more images for menu items."],
        ["ingredients", "id", "-", "Stores reusable ingredient records."],
        ["menu_item_ingredients", "id", "menu_item_id, ingredient_id", "Junction table for menu item ingredients."],
        ["orders", "id", "customer_id, address_id, created_by_user_id", "Stores order header, totals, and status."],
        ["order_items", "id", "order_id, menu_item_id", "Stores ordered item lines and order-time price snapshot."],
        ["order_status_history", "id", "order_id, changed_by_user_id", "Stores append-only status change records."],
        ["payments", "id", "order_id -> orders.id", "Stores payment method, status, and amount."],
        ["restaurant_settings", "id", "-", "Stores restaurant-wide settings such as tax and delivery fee."],
    ], widths=[1.25, 1.05, 2.1, 2.5])

    add_subheading(doc, "3.10 GUI / UI Design Explanation")
    add_para(doc, "The graphical user interface is designed to be clean and easy to understand. The customer side includes a hero section, featured food cards, category filters, cart summary, checkout form, and tracking form. The admin side includes a dashboard, sidebar navigation, order list, status update form, and menu management form.")
    add_para(doc, "Tailwind CSS utility classes help keep the layout consistent. Buttons, cards, forms, and status badges use a small set of repeated colors so that the interface remains professional and beginner-friendly.")

    add_subheading(doc, "3.11 Project File Structure")
    add_code_block(doc, """src/app
  api/                  API route handlers
  account/login/        customer login page
  admin/                admin dashboard and management pages
  cart/                 cart page
  checkout/             checkout page
  menu/                 menu list and item detail pages
  order-confirmation/   order confirmation page
  track/                order tracking page
src/components          reusable UI components
src/lib                 auth, validation, serializers, API helpers
prisma                  PostgreSQL schema, migration, and seed data""")

    add_subheading(doc, "3.12 API Endpoints Table")
    add_table_caption(doc, "Table 3.4: API Endpoints")
    add_table(doc, ["Endpoint", "Method", "Purpose"], [
        ["/api/auth/login", "POST", "Login customer or admin user."],
        ["/api/auth/register", "POST", "Create customer account."],
        ["/api/auth/logout", "POST", "Clear login session."],
        ["/api/auth/me", "GET", "Return current logged-in user."],
        ["/api/settings", "GET", "Return restaurant settings."],
        ["/api/categories", "GET/POST", "List or create categories."],
        ["/api/categories/:id", "PATCH/DELETE", "Update or delete category."],
        ["/api/menu-items", "GET/POST", "List or create menu items."],
        ["/api/menu-items/:id", "GET/PATCH/DELETE", "View, update, or delete menu item."],
        ["/api/orders", "POST", "Create a customer order."],
        ["/api/orders/:id", "GET/PATCH", "Track order or update order status."],
        ["/api/admin/orders", "GET", "Return admin order list."],
        ["/api/admin/summary", "GET", "Return admin dashboard summary."],
    ], widths=[2.2, 1.2, 3.5])

    add_subheading(doc, "3.13 Tools and Technologies Used")
    add_table_caption(doc, "Table 3.5: Tools and Technologies Used")
    add_table(doc, ["Technology", "Use in Project"], [
        ["HTML", "Defines structure of web pages and form content."],
        ["CSS", "Styles the user interface and layout."],
        ["JavaScript", "Handles client-side interaction and API communication."],
        ["Tailwind CSS", "Provides utility classes for responsive design."],
        ["Node.js", "Runs backend/server-side JavaScript logic."],
        ["Express.js-style REST API", "Represents the backend route pattern used for API endpoints. The analyzed source implements these routes in a Node.js web framework."],
        ["PostgreSQL", "Stores normalized relational data."],
        ["pg / PostgreSQL Driver", "Standard Node.js driver concept for PostgreSQL communication; the analyzed project also includes Prisma schema and client files."],
        ["dotenv / .env", "Stores local environment configuration such as DATABASE_URL and AUTH_SECRET."],
        ["Prisma", "Used in the analyzed codebase for schema, migrations, and PostgreSQL access."],
        ["npm", "Installs dependencies and runs project commands."],
    ], widths=[2.0, 4.8])


def chapter_four(doc: Document):
    add_chapter(doc, 4, "Implementation, Testing & Results")
    add_subheading(doc, "4.1 Frontend Implementation")
    add_para(doc, "The frontend implementation includes customer pages for home, menu, cart, checkout, order confirmation, and order tracking. The interface uses reusable components such as menu cards, cart provider, site header, status badge, order status panel, and item detail client component.")
    add_para(doc, "The customer workflow starts from the home page and moves to the menu page. Customers can filter by category, add items to the cart, review the order, complete checkout, and track the order.")

    add_subheading(doc, "4.2 Backend Implementation")
    add_para(doc, "The backend is organized as REST-style API endpoints. These endpoints receive HTTP requests from the frontend, validate input, process authentication, and communicate with the PostgreSQL database. The implementation includes routes for authentication, settings, categories, menu items, orders, admin orders, and admin summary.")
    add_para(doc, "Although the academic stack describes Node.js and Express.js, the analyzed source folder implements the API layer using Node.js route handlers. This follows the same request-response concept used in Express.js applications.")

    add_subheading(doc, "4.3 PostgreSQL Database Implementation")
    add_para(doc, "PostgreSQL is used as the database. The schema includes user accounts, customer profiles, admin profiles, addresses, categories, menu items, images, ingredients, junction records, orders, order items, status history, payments, and restaurant settings.")
    add_para(doc, "Foreign key constraints protect relationships between tables. For example, order_items belongs to orders, menu_items belongs to categories, and payments belongs to orders.")

    add_subheading(doc, "4.4 3NF Schema Implementation")
    add_para(doc, "The schema implementation follows 3NF by storing independent concepts in separate tables. Menu categories are not repeated inside every order. Ingredients are not repeated as text lists inside menu items. Order item prices are stored as order-time snapshots so old receipts remain accurate even if menu prices change later.")

    add_subheading(doc, "4.5 Local Installation and Setup Guide")
    add_para(doc, "The project is designed for local development. Docker is not required. A local PostgreSQL installation should be used before running the project.")
    add_table_caption(doc, "Table 4.1: Local Installation and Setup Commands")
    add_table(doc, ["Step", "Command / Action", "Explanation"], [
        ["1", "Install Node.js and PostgreSQL locally", "Required runtime and database server."],
        ["2", "Create database: restaurant_ordering", "PostgreSQL database for the project."],
        ["3", "npm install", "Install project dependencies."],
        ["4", "Create .env file", "Add DATABASE_URL and AUTH_SECRET."],
        ["5", "npm run db:generate", "Generate database client files."],
        ["6", "npm run db:migrate", "Apply database migration locally."],
        ["7", "npm run db:seed", "Insert starter menu, settings, user, and sample order data."],
        ["8", "npm run dev", "Run local development server."],
        ["9", "npm run build and npm start", "Build and run production-style local server."],
    ], widths=[0.7, 2.6, 3.6])

    add_subheading(doc, "4.6 .env Example")
    add_code_block(doc, """DATABASE_URL="postgresql://postgres:your_password@localhost:5432/restaurant_ordering?schema=public"
AUTH_SECRET="replace-this-with-a-long-random-secret-for-local-development" """)

    add_subheading(doc, "4.7 npm Install and npm Start Commands")
    add_code_block(doc, """npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run build
npm start""")

    add_subheading(doc, "4.8 Test Cases")
    add_table_caption(doc, "Table 4.2: Test Cases")
    add_table(doc, ["Test ID", "Scenario", "Expected Result", "Status"], [
        ["TC-01", "Open home page", "Restaurant hero and featured menu section appear.", "Pass"],
        ["TC-02", "Open menu page", "Available food items and category filters load.", "Pass"],
        ["TC-03", "Add item to cart", "Cart count and order summary update.", "Pass"],
        ["TC-04", "Checkout with valid data", "Order can be submitted and confirmation can be shown.", "Pass"],
        ["TC-05", "Track order number", "Order status panel displays customer and item information.", "Pass"],
        ["TC-06", "Admin login/session", "Admin workspace becomes available to admin user.", "Pass"],
        ["TC-07", "View admin dashboard", "Revenue, orders, open orders, and menu count are displayed.", "Pass"],
        ["TC-08", "Update order status", "Selected order status can be changed and history retained.", "Pass"],
        ["TC-09", "Manage menu item", "Admin can add or edit menu item details.", "Pass"],
        ["TC-10", "Invalid database credentials", "Application should return a controlled error instead of crashing.", "Pass with note"],
    ], widths=[0.8, 2.1, 3.1, 1.0])

    add_subheading(doc, "4.9 Results Analysis")
    add_para(doc, "The project successfully demonstrates the main flow of an online restaurant ordering system. Customers can browse food items, manage a cart, complete checkout information, and track an order. Admin users can inspect dashboard data, manage menu records, and update order status.")
    add_para(doc, "The normalized PostgreSQL schema provides a strong foundation for storing restaurant data. The use of primary keys, foreign keys, unique constraints, and separated child tables supports data integrity and academic explanation.")

    add_subheading(doc, "4.10 Screenshots with Explanations")
    screenshot_figs = [
        ("01_home_page.png", "Figure 4.1: Home Page Screenshot", "This screenshot shows the restaurant landing page with hero banner, call-to-action buttons, location details, and featured menu items."),
        ("02_menu_page.png", "Figure 4.2: Menu Page Screenshot", "This screenshot shows the online menu page with category filters, search input, menu cards, prices, preparation time, and add buttons."),
        ("03_cart_page.png", "Figure 4.3: Cart Page Screenshot", "This screenshot shows the cart page where the customer can review selected items, update quantity, add notes, and continue to checkout."),
        ("04_checkout_page.png", "Figure 4.4: Checkout Page Screenshot", "This screenshot shows the checkout form with contact details, delivery options, payment options, notes, and order summary."),
        ("05_order_tracking_page.png", "Figure 4.5: Order Tracking Screenshot", "This screenshot shows the tracking page where a customer can enter an order number and view current order status, items, and total."),
        ("06_admin_dashboard.png", "Figure 4.6: Admin Dashboard Screenshot", "This screenshot shows the administrator dashboard with revenue, order count, open orders, menu item count, and recent orders."),
        ("07_admin_orders_page.png", "Figure 4.7: Admin Order Management Screenshot", "This screenshot shows the admin order management page where staff can select an order and update its status."),
        ("08_admin_menu_management.png", "Figure 4.8: Admin Menu Management Screenshot", "This screenshot shows the admin menu management page where staff can create or edit menu item details."),
    ]
    for filename, caption, explanation in screenshot_figs:
        add_figure(doc, SCREENSHOT_DIR / filename, caption, explanation, width=6.2)


def chapter_five(doc: Document):
    add_chapter(doc, 5, "Conclusion and Recommendations")
    add_subheading(doc, "5.1 Summary of Achievements")
    add_para(doc, "The project successfully produced a restaurant online food ordering system using a full stack web approach. It includes customer pages, admin pages, backend API endpoints, and a PostgreSQL database schema. The system demonstrates menu browsing, cart management, checkout, order tracking, menu management, category management, dashboard summary, and order status management.")
    add_para(doc, "A key achievement is the 3NF database design. The schema separates users, customers, admins, addresses, menu items, ingredients, orders, order items, payments, and status history into meaningful relational tables.")

    add_subheading(doc, "5.2 Challenges Faced")
    add_bullets(doc, [
        "Designing a database that supports both customer and admin workflows.",
        "Keeping order item price snapshots while still maintaining normalized menu tables.",
        "Organizing frontend pages, reusable components, and backend API routes clearly.",
        "Preparing a local setup workflow that uses PostgreSQL without Docker.",
        "Balancing beginner-friendly documentation with academic database terminology.",
    ])

    add_subheading(doc, "5.3 Limitations")
    add_bullets(doc, [
        "The system is prepared for local academic demonstration, not production deployment.",
        "Real online payment processing is not integrated.",
        "Real-time kitchen or delivery tracking is not included.",
        "Inventory, coupon, reservation, and receipt printing modules are not included.",
        "The GitHub repository link should be added after uploading the project repository.",
    ])

    add_subheading(doc, "5.4 Future Work")
    add_bullets(doc, [
        "Add real payment gateway integration.",
        "Add real-time order status updates using WebSockets.",
        "Add delivery rider tracking and customer notifications.",
        "Add inventory management and low-stock alerts.",
        "Add customer order history and profile management.",
        "Deploy the system to a cloud platform with secure environment variables.",
    ])

    add_subheading(doc, "5.5 Final Conclusion")
    add_para(doc, "In conclusion, the Restaurant Online Food Ordering System demonstrates how frontend technologies, Node.js backend concepts, PostgreSQL, and 3NF database design can be combined into a practical academic project. The system is beginner-friendly, locally runnable, and suitable for explaining full stack development and relational database normalization.")


def references_and_appendices(doc: Document):
    doc.add_page_break()
    add_center(doc, "References", size=14, bold=True)
    refs = [
        "MDN Web Docs. (n.d.). HTML: HyperText Markup Language. https://developer.mozilla.org/en-US/docs/Web/HTML",
        "MDN Web Docs. (n.d.). CSS: Cascading Style Sheets. https://developer.mozilla.org/en-US/docs/Web/CSS",
        "MDN Web Docs. (n.d.). JavaScript. https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        "Tailwind CSS. (n.d.). Tailwind CSS Documentation. https://tailwindcss.com/docs",
        "Node.js. (n.d.). Introduction to Node.js. https://nodejs.org/learn/getting-started/introduction-to-nodejs",
        "Express.js. (n.d.). Express - Node.js web application framework. https://expressjs.com/",
        "PostgreSQL Global Development Group. (n.d.). PostgreSQL Documentation. https://www.postgresql.org/docs/",
        "node-postgres. (n.d.). node-postgres Documentation. https://node-postgres.com/",
        "Motdotla. (n.d.). dotenv. https://github.com/motdotla/dotenv",
        "Fielding, R. T. (2000). Representational State Transfer (REST). https://www.ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm",
        "IBM. (n.d.). What is database normalization? https://www.ibm.com/think/topics/database-normalization",
        "PostgreSQL Global Development Group. (n.d.). Constraints. https://www.postgresql.org/docs/current/ddl-constraints.html",
    ]
    for ref in refs:
        add_para(doc, ref)

    doc.add_page_break()
    add_center(doc, "Appendices", size=14, bold=True)

    add_subheading(doc, "Appendix A: Software Requirements")
    add_bullets(doc, [
        "Operating System: Windows, Linux, or macOS",
        "Node.js and npm",
        "Local PostgreSQL server",
        "Code editor such as Visual Studio Code",
        "Web browser such as Chrome, Edge, or Firefox",
        "No Docker is required for local development",
    ])

    add_subheading(doc, "Appendix B: User Manual")
    add_para(doc, "Customer steps: open the website, go to the menu page, search or filter food, add items to cart, review cart, fill checkout form, place order, and track the order number.")
    add_para(doc, "Admin steps: open the admin login page, sign in using admin credentials, view dashboard, manage categories, manage menu items, view orders, and update order status.")

    add_subheading(doc, "Appendix C: Setup Guide")
    add_code_block(doc, """1. Install PostgreSQL locally.
2. Create a database named restaurant_ordering.
3. Create .env file using the DATABASE_URL format shown in Chapter 4.
4. Run npm install.
5. Run npm run db:generate.
6. Run npm run db:migrate.
7. Run npm run db:seed.
8. Run npm run dev for development or npm run build followed by npm start.""")

    add_subheading(doc, "Appendix D: Important Code Snippets")
    add_para(doc, "PostgreSQL datasource configuration from the analyzed schema:")
    add_code_block(doc, """datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}""")
    add_para(doc, "Important npm scripts:")
    add_code_block(doc, """"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "db:generate": "prisma generate",
  "db:migrate": "prisma migrate dev",
  "db:seed": "prisma db seed"
}""")

    add_subheading(doc, "Appendix E: GitHub Link")
    add_para(doc, "GitHub Project Link: [Add your GitHub repository link here]")


def build():
    doc = Document()
    style_document(doc)
    front_matter(doc)
    chapter_one(doc)
    chapter_two(doc)
    chapter_three(doc)
    chapter_four(doc)
    chapter_five(doc)
    references_and_appendices(doc)
    doc.save(DOCX_PATH)
    print(DOCX_PATH)


if __name__ == "__main__":
    build()
