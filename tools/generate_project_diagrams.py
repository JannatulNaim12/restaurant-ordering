from __future__ import annotations

import html
import math
import textwrap
from pathlib import Path
from typing import Iterable

from PIL import Image, ImageDraw, ImageFont


ROOT = Path.cwd()
OUT_DIR = ROOT / "Final_Project_Submission" / "03_Diagrams"
OUT_DIR.mkdir(parents=True, exist_ok=True)

W, H = 1600, 1000
BLUE = "#1f4e79"
LIGHT_BLUE = "#d9eaf7"
GREEN = "#157f62"
ORANGE = "#b5411e"
GRAY = "#f4f4f4"
TEXT = "#1f2933"
BORDER = "#4b5563"


def font(size: int, bold: bool = False):
    name = "arialbd.ttf" if bold else "arial.ttf"
    try:
        return ImageFont.truetype(name, size)
    except OSError:
        return ImageFont.load_default()


TITLE = font(42, True)
SUBTITLE = font(26, True)
BODY = font(22)
SMALL = font(18)
TINY = font(15)


def wrap_text(text: str, width: int) -> list[str]:
    return textwrap.wrap(text, width=width) or [""]


def draw_wrapped(
    draw: ImageDraw.ImageDraw,
    xy: tuple[int, int],
    text: str,
    max_chars: int,
    fill: str = TEXT,
    fnt=BODY,
    line_gap: int = 4,
    anchor: str | None = None,
) -> int:
    x, y = xy
    lines = wrap_text(text, max_chars)
    if anchor == "center":
        widths = [draw.textbbox((0, 0), line, font=fnt)[2] for line in lines]
        for i, line in enumerate(lines):
            draw.text((x - widths[i] / 2, y + i * (fnt.size + line_gap)), line, font=fnt, fill=fill)
    else:
        for i, line in enumerate(lines):
            draw.text((x, y + i * (fnt.size + line_gap)), line, font=fnt, fill=fill)
    return y + len(lines) * (fnt.size + line_gap)


def box(
    draw: ImageDraw.ImageDraw,
    xy: tuple[int, int, int, int],
    title: str,
    body: str = "",
    fill: str = "white",
    outline: str = BORDER,
    title_fill: str = BLUE,
):
    x1, y1, x2, y2 = xy
    draw.rounded_rectangle(xy, radius=18, fill=fill, outline=outline, width=3)
    draw.text((x1 + 20, y1 + 16), title, font=SUBTITLE, fill=title_fill)
    if body:
        draw_wrapped(draw, (x1 + 20, y1 + 56), body, max(18, (x2 - x1) // 14), fill=TEXT, fnt=SMALL)


def arrow(draw: ImageDraw.ImageDraw, start: tuple[int, int], end: tuple[int, int], fill: str = BORDER, width: int = 4):
    draw.line([start, end], fill=fill, width=width)
    angle = math.atan2(end[1] - start[1], end[0] - start[0])
    size = 16
    points = [
        end,
        (end[0] - size * math.cos(angle - math.pi / 6), end[1] - size * math.sin(angle - math.pi / 6)),
        (end[0] - size * math.cos(angle + math.pi / 6), end[1] - size * math.sin(angle + math.pi / 6)),
    ]
    draw.polygon(points, fill=fill)


def new_canvas(title: str):
    image = Image.new("RGB", (W, H), "white")
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, W, 92), fill=BLUE)
    draw.text((48, 24), title, font=TITLE, fill="white")
    return image, draw


def write_drawio(name: str, cells: Iterable[str]):
    content = "\n".join(cells)
    xml = f"""<mxfile host="app.diagrams.net" modified="2026-06-12T00:00:00.000Z" agent="Codex" version="26.0.0" type="device">
  <diagram id="{html.escape(name)}" name="{html.escape(name.replace('_', ' ').title())}">
    <mxGraphModel dx="1600" dy="1000" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1600" pageHeight="1000" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
        {content}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
"""
    (OUT_DIR / f"{name}.drawio").write_text(xml, encoding="utf-8")


def vcell(i: str, value: str, x: int, y: int, w: int, h: int, fill: str = "#ffffff", stroke: str = "#4b5563", rounded: bool = True):
    rounded_style = "rounded=1;arcSize=12;" if rounded else "rounded=0;"
    return (
        f'<mxCell id="{i}" value="{html.escape(value)}" style="{rounded_style}whiteSpace=wrap;html=1;'
        f'fillColor={fill};strokeColor={stroke};fontFamily=Arial;fontSize=16;" vertex="1" parent="1">'
        f'<mxGeometry x="{x}" y="{y}" width="{w}" height="{h}" as="geometry"/></mxCell>'
    )


def ecell(i: str, source: str, target: str, label: str = ""):
    return (
        f'<mxCell id="{i}" value="{html.escape(label)}" style="endArrow=block;html=1;rounded=0;'
        f'strokeColor=#4b5563;fontFamily=Arial;fontSize=14;" edge="1" parent="1" source="{source}" target="{target}">'
        f'<mxGeometry relative="1" as="geometry"/></mxCell>'
    )


def system_architecture():
    image, draw = new_canvas("System Architecture Diagram")
    nodes = {
        "browser": (70, 240, 360, 420, "Customer/Admin Browser", "HTML, CSS, JavaScript, Tailwind CSS UI"),
        "frontend": (470, 220, 760, 450, "Frontend Pages", "Home, menu, cart, checkout, tracking, admin pages"),
        "api": (870, 220, 1160, 450, "Node.js API Layer", "Express-style REST routes for auth, menu, orders, settings"),
        "db": (1270, 220, 1530, 450, "PostgreSQL Database", "3NF tables with primary keys, foreign keys, and constraints"),
        "env": (870, 610, 1160, 760, ".env Configuration", "DATABASE_URL and AUTH_SECRET for local development"),
        "admin": (470, 610, 760, 760, "Admin Workspace", "Dashboard, menu CRUD, categories, order status updates"),
    }
    for key, (x1, y1, x2, y2, title, body) in nodes.items():
        fill = LIGHT_BLUE if key in {"frontend", "api"} else "#ffffff"
        if key == "db":
            fill = "#e7f5ef"
        box(draw, (x1, y1, x2, y2), title, body, fill=fill)
    arrow(draw, (360, 330), (470, 330), ORANGE)
    arrow(draw, (760, 330), (870, 330), ORANGE)
    arrow(draw, (1160, 330), (1270, 330), ORANGE)
    arrow(draw, (1015, 610), (1015, 450), GREEN)
    arrow(draw, (615, 610), (615, 450), GREEN)
    draw_wrapped(draw, (800, 820), "Request flow: User actions move from browser UI to API routes, then to PostgreSQL. The database schema is normalized to 3NF to reduce duplication and protect data integrity.", 72, fill=TEXT, fnt=BODY, anchor="center")
    image.save(OUT_DIR / "system_architecture.png")
    write_drawio(
        "system_architecture",
        [
            vcell("browser", "Customer/Admin Browser<br>HTML, CSS, JavaScript, Tailwind CSS", 70, 240, 290, 180),
            vcell("frontend", "Frontend Pages<br>Home, Menu, Cart, Checkout, Tracking, Admin", 470, 220, 290, 230, "#d9eaf7"),
            vcell("api", "Node.js API Layer<br>Express-style REST endpoints", 870, 220, 290, 230, "#d9eaf7"),
            vcell("db", "PostgreSQL Database<br>3NF relational schema", 1270, 220, 260, 230, "#e7f5ef"),
            vcell("admin", "Admin Workspace<br>Dashboard, Menu, Orders", 470, 610, 290, 150),
            vcell("env", ".env Configuration<br>DATABASE_URL, AUTH_SECRET", 870, 610, 290, 150),
            ecell("e1", "browser", "frontend"),
            ecell("e2", "frontend", "api"),
            ecell("e3", "api", "db"),
            ecell("e4", "env", "api"),
            ecell("e5", "admin", "frontend"),
        ],
    )


def use_case():
    image, draw = new_canvas("Use Case Diagram")
    draw.ellipse((80, 260, 180, 360), outline=BLUE, width=4)
    draw.line((130, 360, 130, 520), fill=BLUE, width=4)
    draw.line((60, 420, 200, 420), fill=BLUE, width=4)
    draw.line((130, 520, 60, 650), fill=BLUE, width=4)
    draw.line((130, 520, 200, 650), fill=BLUE, width=4)
    draw.text((86, 680), "Customer", font=SUBTITLE, fill=BLUE)
    draw.ellipse((1360, 260, 1460, 360), outline=BLUE, width=4)
    draw.line((1410, 360, 1410, 520), fill=BLUE, width=4)
    draw.line((1340, 420, 1480, 420), fill=BLUE, width=4)
    draw.line((1410, 520, 1340, 650), fill=BLUE, width=4)
    draw.line((1410, 520, 1480, 650), fill=BLUE, width=4)
    draw.text((1364, 680), "Admin", font=SUBTITLE, fill=BLUE)
    draw.rounded_rectangle((270, 170, 1330, 820), radius=26, outline=BORDER, width=3)
    draw.text((570, 190), "Restaurant Online Food Ordering System", font=SUBTITLE, fill=TEXT)
    customer_cases = [
        ("Browse Menu", 390, 280),
        ("Search / Filter Food", 610, 280),
        ("Manage Cart", 390, 450),
        ("Place Order", 610, 450),
        ("Track Order", 500, 620),
    ]
    admin_cases = [
        ("Admin Login", 900, 260),
        ("Manage Categories", 1030, 390),
        ("Manage Menu Items", 880, 510),
        ("View Orders", 1070, 600),
        ("Update Order Status", 850, 690),
    ]
    for text, x, y in customer_cases + admin_cases:
        draw.ellipse((x, y, x + 210, y + 82), fill="#ffffff", outline=GREEN if x < 800 else ORANGE, width=3)
        draw_wrapped(draw, (x + 105, y + 26), text, 18, fill=TEXT, fnt=SMALL, anchor="center")
    for _, x, y in customer_cases:
        arrow(draw, (205, 440), (x, y + 42), BLUE, 2)
    for _, x, y in admin_cases:
        arrow(draw, (1338, 440), (x + 210, y + 42), BLUE, 2)
    image.save(OUT_DIR / "use_case_diagram.png")
    write_drawio(
        "use_case_diagram",
        [
            vcell("customer", "Customer", 70, 300, 140, 80, "#ffffff"),
            vcell("admin", "Admin", 1390, 300, 140, 80, "#ffffff"),
            *[vcell(f"uc{i}", label, x, y, 210, 82, "#ffffff", GREEN if x < 800 else ORANGE) for i, (label, x, y) in enumerate(customer_cases + admin_cases, 1)],
            *[ecell(f"cue{i}", "customer", f"uc{i}") for i in range(1, 6)],
            *[ecell(f"aue{i}", "admin", f"uc{i}") for i in range(6, 11)],
        ],
    )


def activity_diagram():
    image, draw = new_canvas("Activity Diagram for Food Ordering Process")
    steps = [
        ("Start", 700, 140, 900, 205, GREEN),
        ("Open Website and Browse Menu", 590, 250, 1010, 325, BLUE),
        ("Select Food Item", 590, 370, 1010, 445, BLUE),
        ("Add Item to Cart", 590, 490, 1010, 565, BLUE),
        ("Review Cart and Checkout", 590, 610, 1010, 685, BLUE),
        ("Enter Customer, Delivery, and Payment Details", 500, 730, 1100, 805, BLUE),
        ("Order Saved in PostgreSQL", 590, 850, 1010, 925, GREEN),
    ]
    for idx, (label, x1, y1, x2, y2, color) in enumerate(steps):
        if idx == 0:
            draw.ellipse((x1, y1, x2, y2), fill=color, outline=color, width=3)
            draw_wrapped(draw, ((x1 + x2) // 2, y1 + 22), label, 20, fill="white", fnt=SUBTITLE, anchor="center")
        else:
            box(draw, (x1, y1, x2, y2), label, fill="#ffffff", title_fill=color)
        if idx < len(steps) - 1:
            arrow(draw, ((x1 + x2) // 2, y2), ((steps[idx + 1][1] + steps[idx + 1][3]) // 2, steps[idx + 1][2]), ORANGE)
    diamond = [(1180, 570), (1290, 650), (1180, 730), (1070, 650)]
    draw.polygon(diamond, outline=BLUE, fill="#fff7ed")
    draw_wrapped(draw, (1180, 625), "Valid input?", 16, fill=TEXT, fnt=SMALL, anchor="center")
    arrow(draw, (1010, 650), (1070, 650), BLUE, 3)
    arrow(draw, (1180, 730), (920, 730), BLUE, 3)
    draw.text((1212, 535), "No", font=SMALL, fill=TEXT)
    draw.text((1090, 735), "Yes", font=SMALL, fill=TEXT)
    arrow(draw, (1290, 650), (1290, 370), BLUE, 3)
    arrow(draw, (1290, 370), (1010, 370), BLUE, 3)
    draw_wrapped(draw, (1270, 500), "Show validation message", 22, fill=TEXT, fnt=SMALL, anchor="center")
    image.save(OUT_DIR / "activity_diagram.png")
    write_drawio(
        "activity_diagram",
        [
            vcell("s1", "Start", 700, 140, 200, 65, "#e7f5ef", GREEN),
            vcell("s2", "Open Website and Browse Menu", 590, 250, 420, 75, "#ffffff"),
            vcell("s3", "Select Food Item", 590, 370, 420, 75, "#ffffff"),
            vcell("s4", "Add Item to Cart", 590, 490, 420, 75, "#ffffff"),
            vcell("s5", "Review Cart and Checkout", 590, 610, 420, 75, "#ffffff"),
            vcell("d1", "Valid input?", 1070, 570, 220, 160, "#fff7ed", BLUE),
            vcell("s6", "Enter Customer, Delivery, and Payment Details", 500, 730, 600, 75, "#ffffff"),
            vcell("s7", "Order Saved in PostgreSQL", 590, 850, 420, 75, "#e7f5ef", GREEN),
            ecell("e1", "s1", "s2"),
            ecell("e2", "s2", "s3"),
            ecell("e3", "s3", "s4"),
            ecell("e4", "s4", "s5"),
            ecell("e5", "s5", "d1"),
            ecell("e6", "d1", "s6", "Yes"),
            ecell("e7", "s6", "s7"),
            ecell("e8", "d1", "s3", "No"),
        ],
    )


def er_diagram():
    image, draw = new_canvas("ER Diagram and 3NF Database Design")
    tables = [
        ("users", "PK id\nemail UNIQUE\npassword_hash\nrole", 70, 145),
        ("customers", "PK id\nFK user_id\nfirst_name\nphone", 365, 145),
        ("admins", "PK id\nFK user_id\ndisplay_name", 365, 340),
        ("addresses", "PK id\nFK customer_id\ncity, state\npostal_code", 665, 145),
        ("categories", "PK id\nname UNIQUE\nslug UNIQUE", 70, 560),
        ("menu_items", "PK id\nFK category_id\nname, price\nis_available", 365, 560),
        ("menu_item_images", "PK id\nFK menu_item_id\nimage_url", 665, 560),
        ("ingredients", "PK id\nname UNIQUE\nallergen", 970, 560),
        ("menu_item_ingredients", "PK id\nFK menu_item_id\nFK ingredient_id\nUNIQUE pair", 665, 760),
        ("orders", "PK id\norder_number UNIQUE\nFK customer_id\nFK address_id\ntotal, status", 970, 145),
        ("order_items", "PK id\nFK order_id\nFK menu_item_id\nquantity\nline_total", 1270, 145),
        ("order_status_history", "PK id\nFK order_id\nstatus\ncreated_at", 1270, 360),
        ("payments", "PK id\nFK order_id UNIQUE\nmethod, status\namount", 970, 360),
        ("restaurant_settings", "PK id\nrestaurant info\ntax_rate\ndelivery_fee", 70, 760),
    ]
    positions = {}
    for name, body, x, y in tables:
        positions[name] = (x, y, x + 245, y + 150)
        draw.rounded_rectangle((x, y, x + 245, y + 150), radius=12, fill="#ffffff", outline=BORDER, width=2)
        draw.rectangle((x, y, x + 245, y + 38), fill=BLUE)
        draw.text((x + 12, y + 8), name, font=SMALL, fill="white")
        draw_wrapped(draw, (x + 12, y + 48), body, 24, fill=TEXT, fnt=TINY, line_gap=2)
    def mid_right(name):
        x1, y1, x2, y2 = positions[name]
        return x2, (y1 + y2) // 2
    def mid_left(name):
        x1, y1, x2, y2 = positions[name]
        return x1, (y1 + y2) // 2
    relationships = [
        ("users", "customers"),
        ("users", "admins"),
        ("customers", "addresses"),
        ("customers", "orders"),
        ("addresses", "orders"),
        ("orders", "order_items"),
        ("orders", "order_status_history"),
        ("orders", "payments"),
        ("categories", "menu_items"),
        ("menu_items", "menu_item_images"),
        ("menu_items", "menu_item_ingredients"),
        ("ingredients", "menu_item_ingredients"),
        ("menu_items", "order_items"),
    ]
    for src, dst in relationships:
        arrow(draw, mid_right(src), mid_left(dst), ORANGE if src in {"orders", "menu_items"} else GREEN, 3)
    draw_wrapped(draw, (800, 940), "3NF focus: repeated groups are separated, many-to-many ingredients use a junction table, payments/status history are separated from orders, and non-key facts depend on their table key.", 100, fill=TEXT, fnt=SMALL, anchor="center")
    image.save(OUT_DIR / "er_diagram_3nf.png")
    drawio_cells = [vcell(name, f"{name}<br>{body.replace(chr(10), '<br>')}", x, y, 245, 150, "#ffffff", BORDER, False) for name, body, x, y in tables]
    drawio_cells += [ecell(f"rel{i}", src, dst) for i, (src, dst) in enumerate(relationships, 1)]
    write_drawio("er_diagram_3nf", drawio_cells)


if __name__ == "__main__":
    system_architecture()
    use_case()
    activity_diagram()
    er_diagram()
    print(f"Diagrams saved to {OUT_DIR}")
