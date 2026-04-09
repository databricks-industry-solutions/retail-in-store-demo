"""
Seed data script for the In-Store CRM application.
This script populates all tables with realistic Dutch pharmacy/drugstore data.
"""

from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from uuid import UUID

from sqlmodel import Session, func, select

from .models import (
    AdviceArticle,
    Brand,
    Complaint,
    Customer,
    CustomerActivity,
    Employee,
    EmployeeTrainingProgress,
    HealthTheme,
    LoyaltyStat,
    Notification,
    Product,
    ProductRecommendation,
    PromotionalFolder,
    Purchase,
    Return,
    TrainingModule,
    Wishlist,
)

# Fixed UUIDs for consistent references
EMPLOYEE_FLORIAN_ID = UUID("00000000-0000-0000-0000-000000000001")
CUSTOMER_MARIJE_ID = UUID("00000000-0000-0000-0000-000000000101")
CUSTOMER_JAN_ID = UUID("00000000-0000-0000-0000-000000000102")
CUSTOMER_LISA_ID = UUID("00000000-0000-0000-0000-000000000103")
CUSTOMER_BRAM_ID = UUID("00000000-0000-0000-0000-000000000104")
CUSTOMER_ANNA_ID = UUID("00000000-0000-0000-0000-000000000105")

BRAND_RELIEFPLUS_ID = UUID("00000000-0000-0000-0000-000000000201")
BRAND_GINGERROOT_ID = UUID("00000000-0000-0000-0000-000000000202")
BRAND_NUTRIBALANCE_ID = UUID("00000000-0000-0000-0000-000000000203")
BRAND_VITAWELL_ID = UUID("00000000-0000-0000-0000-000000000204")
BRAND_PHARMACARE_ID = UUID("00000000-0000-0000-0000-000000000205")
BRAND_THROATEASE_ID = UUID("00000000-0000-0000-0000-000000000206")
BRAND_HERBAVITA_ID = UUID("00000000-0000-0000-0000-000000000207")

PRODUCT_IBUPROFEN_ID = UUID("00000000-0000-0000-0000-000000000301")
PRODUCT_PARACETAMOL_ID = UUID("00000000-0000-0000-0000-000000000302")
PRODUCT_VITAMIN_D_ID = UUID("00000000-0000-0000-0000-000000000303")
PRODUCT_THROAT_LOZENGE_ID = UUID("00000000-0000-0000-0000-000000000304")
PRODUCT_MAGNESIUM_ID = UUID("00000000-0000-0000-0000-000000000305")
PRODUCT_ATROSAN_ID = UUID("00000000-0000-0000-0000-000000000306")
PRODUCT_MENSTRUAL_RELIEF_ID = UUID("00000000-0000-0000-0000-000000000307")
PRODUCT_MULTIVITAMIN_ID = UUID("00000000-0000-0000-0000-000000000308")
PRODUCT_VITAMIN_C_ID = UUID("00000000-0000-0000-0000-000000000309")
PRODUCT_OMEGA3_ID = UUID("00000000-0000-0000-0000-000000000310")
PRODUCT_ZINC_ID = UUID("00000000-0000-0000-0000-000000000311")
PRODUCT_MELATONIN_ID = UUID("00000000-0000-0000-0000-000000000312")
PRODUCT_PROBIOTICS_ID = UUID("00000000-0000-0000-0000-000000000313")
PRODUCT_IRON_ID = UUID("00000000-0000-0000-0000-000000000314")
PRODUCT_CALCIUM_ID = UUID("00000000-0000-0000-0000-000000000315")
PRODUCT_ELDERBERRY_ID = UUID("00000000-0000-0000-0000-000000000316")
PRODUCT_GINGER_ID = UUID("00000000-0000-0000-0000-000000000317")
PRODUCT_ECHINACEA_ID = UUID("00000000-0000-0000-0000-000000000318")
PRODUCT_VALERIAN_ID = UUID("00000000-0000-0000-0000-000000000319")
PRODUCT_KINDER_PARACETAMOL_ID = UUID("00000000-0000-0000-0000-000000000320")

THEME_HEADACHE_ID = UUID("00000000-0000-0000-0000-000000000401")
THEME_FATIGUE_ID = UUID("00000000-0000-0000-0000-000000000402")
THEME_MUSCLE_ID = UUID("00000000-0000-0000-0000-000000000403")
THEME_SKIN_ID = UUID("00000000-0000-0000-0000-000000000404")
THEME_SLEEP_ID = UUID("00000000-0000-0000-0000-000000000405")
THEME_CRAMP_ID = UUID("00000000-0000-0000-0000-000000000406")

MODULE_CONNECTED_STORES_ID = UUID("00000000-0000-0000-0000-000000000501")
MODULE_OMNI_CHANNEL_ID = UUID("00000000-0000-0000-0000-000000000502")
MODULE_MOBILE_POS_ID = UUID("00000000-0000-0000-0000-000000000503")

FOLDER_CURRENT_ID = UUID("00000000-0000-0000-0000-000000000601")


def seed_employees(session: Session) -> None:
    """Seed employee data."""
    employees = [
        Employee(
            id=EMPLOYEE_FLORIAN_ID,
            first_name="Florian",
            avatar_url="https://randomuser.me/api/portraits/men/32.jpg",
            rank_level=2,
            points=14125,
            badges_count=23,
        ),
    ]

    for emp in employees:
        existing = session.exec(select(Employee).where(Employee.id == emp.id)).first()
        if existing:
            existing.avatar_url = emp.avatar_url
            session.add(existing)
        else:
            session.add(emp)


def seed_customers(session: Session) -> None:
    """Seed customer data."""
    customers = [
        Customer(
            id=CUSTOMER_MARIJE_ID,
            first_name="Marije",
            last_name="De Bruin",
            city="Amsterdam",
            postcode="1012 AB",
            avatar_url="https://randomuser.me/api/portraits/women/44.jpg",
            loyalty_tier="Premium",
            loyalty_points=500,
            notes="Prefers natural products. Has vitamin D deficiency.",
        ),
        Customer(
            id=CUSTOMER_JAN_ID,
            first_name="Jan",
            last_name="Jansen",
            city="Rotterdam",
            postcode="3011 AA",
            avatar_url="https://randomuser.me/api/portraits/men/46.jpg",
            loyalty_tier="Premium",
            loyalty_points=1250,
        ),
        Customer(
            id=CUSTOMER_LISA_ID,
            first_name="Lisa",
            last_name="van Dijk",
            city="Utrecht",
            postcode="3511 EP",
            avatar_url="https://randomuser.me/api/portraits/women/65.jpg",
            loyalty_tier="Standard",
            loyalty_points=150,
        ),
        Customer(
            id=CUSTOMER_BRAM_ID,
            first_name="Bram",
            last_name="de Groot",
            city="Den Haag",
            postcode="2511 BT",
            avatar_url="https://randomuser.me/api/portraits/men/67.jpg",
            loyalty_tier="Premium",
            loyalty_points=875,
        ),
        Customer(
            id=CUSTOMER_ANNA_ID,
            first_name="Anna",
            last_name="Bakker",
            city="Eindhoven",
            postcode="5611 AZ",
            avatar_url="https://randomuser.me/api/portraits/women/33.jpg",
            loyalty_tier="Standard",
            loyalty_points=50,
        ),
    ]

    for cust in customers:
        existing = session.exec(select(Customer).where(Customer.id == cust.id)).first()
        if existing:
            existing.avatar_url = cust.avatar_url
            session.add(existing)
        else:
            session.add(cust)


def _brand_logo_svg(name: str) -> str:
    """Generate an inline SVG data URL for a brand logo."""
    from urllib.parse import quote

    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {len(name) * 11 + 10} 30"><text x="5" y="22" font-family="system-ui,sans-serif" font-size="18" font-weight="600" fill="#333">{name}</text></svg>'
    return f"data:image/svg+xml,{quote(svg)}"


def seed_brands(session: Session) -> None:
    """Seed brand data."""
    brands = [
        Brand(
            id=BRAND_RELIEFPLUS_ID,
            name="ReliefPlus",
            logo_url=_brand_logo_svg("ReliefPlus"),
        ),
        Brand(
            id=BRAND_GINGERROOT_ID,
            name="GingerRoot Co.",
            logo_url=_brand_logo_svg("GingerRoot Co."),
        ),
        Brand(
            id=BRAND_NUTRIBALANCE_ID,
            name="NutriBalance",
            logo_url=_brand_logo_svg("NutriBalance"),
        ),
        Brand(
            id=BRAND_VITAWELL_ID,
            name="VitaWell",
            logo_url=_brand_logo_svg("VitaWell"),
        ),
        Brand(
            id=BRAND_PHARMACARE_ID,
            name="PharmaCare",
            logo_url=_brand_logo_svg("PharmaCare"),
        ),
        Brand(
            id=BRAND_THROATEASE_ID,
            name="ThroatEase",
            logo_url=_brand_logo_svg("ThroatEase"),
        ),
        Brand(
            id=BRAND_HERBAVITA_ID,
            name="HerbaVita",
            logo_url=_brand_logo_svg("HerbaVita"),
        ),
    ]

    for brand in brands:
        existing = session.exec(select(Brand).where(Brand.id == brand.id)).first()
        if existing:
            existing.name = brand.name
            existing.logo_url = brand.logo_url
            session.add(existing)
        else:
            session.add(brand)


def _unsplash(photo_id: str, w: int = 200, h: int = 200) -> str:
    """Generate an Unsplash image URL for a product photo."""
    return f"https://images.unsplash.com/{photo_id}?w={w}&h={h}&fit=crop&auto=format"


def seed_products(session: Session) -> None:
    """Seed product data."""
    products = [
        Product(
            id=PRODUCT_IBUPROFEN_ID,
            name="Ibuprofen 400mg Liquid Caps",
            description="Fast-acting pain relief for headaches and muscle pain",
            price=Decimal("4.19"),
            image_url=_unsplash("photo-1584308666744-24d5c474f2ae"),
            category="Pain Relief",
            brand_id=BRAND_PHARMACARE_ID,
        ),
        Product(
            id=PRODUCT_PARACETAMOL_ID,
            name="Paracetamol 500mg",
            description="Gentle pain and fever relief",
            price=Decimal("2.99"),
            image_url=_unsplash("photo-1587854692152-cbe660dbde88"),
            category="Pain Relief",
            brand_id=BRAND_PHARMACARE_ID,
        ),
        Product(
            id=PRODUCT_KINDER_PARACETAMOL_ID,
            name="Children's Pain Relief Syrup",
            description="Gentle pain relief for children",
            price=Decimal("4.19"),
            image_url=_unsplash("photo-1576091160550-2173dba999ef"),
            category="Pain Relief",
            brand_id=BRAND_PHARMACARE_ID,
        ),
        Product(
            id=PRODUCT_VITAMIN_D_ID,
            name="Vitamin D3 50+ Formula",
            description="Essential vitamin D for bone health and immune system",
            price=Decimal("16.49"),
            image_url=_unsplash("photo-1577401239170-897942555fb3"),
            category="Vitamins",
            brand_id=BRAND_VITAWELL_ID,
        ),
        Product(
            id=PRODUCT_THROAT_LOZENGE_ID,
            name="Soothing Throat Lozenges",
            description="Soothing throat lozenges",
            price=Decimal("6.99"),
            image_url=_unsplash("photo-1471864190281-a93a3070b6de"),
            category="Throat Care",
            brand_id=BRAND_THROATEASE_ID,
        ),
        Product(
            id=PRODUCT_MAGNESIUM_ID,
            name="Magnesium 400mg Tablets",
            description="High-quality magnesium supplement for muscle function",
            price=Decimal("13.99"),
            image_url=_unsplash("photo-1559757175-5700dde675bc"),
            category="Minerals",
            brand_id=BRAND_NUTRIBALANCE_ID,
        ),
        Product(
            id=PRODUCT_ATROSAN_ID,
            name="Joint & Muscle Support",
            description="Natural joint and muscle support",
            price=Decimal("20.99"),
            image_url=_unsplash("photo-1505751172876-fa1923c5c528"),
            category="Joint Care",
            brand_id=BRAND_HERBAVITA_ID,
        ),
        Product(
            id=PRODUCT_MENSTRUAL_RELIEF_ID,
            name="Menstrual Pain Relief",
            description="Targeted relief for menstrual pain",
            price=Decimal("4.09"),
            image_url=_unsplash("photo-1563453392212-326f5e854473"),
            category="Pain Relief",
            brand_id=BRAND_RELIEFPLUS_ID,
        ),
        Product(
            id=PRODUCT_MULTIVITAMIN_ID,
            name="Complete Daily Multivitamin",
            description="Complete daily multivitamin",
            price=Decimal("12.99"),
            image_url=_unsplash("photo-1556228578-0d85b1a4d571"),
            category="Vitamins",
            brand_id=BRAND_VITAWELL_ID,
        ),
        Product(
            id=PRODUCT_VITAMIN_C_ID,
            name="Vitamin C 1000mg",
            description="High-dose vitamin C for immune support",
            price=Decimal("8.49"),
            image_url=_unsplash("photo-1585435557343-3b092031a831"),
            category="Vitamins",
            brand_id=BRAND_PHARMACARE_ID,
        ),
        Product(
            id=PRODUCT_OMEGA3_ID,
            name="Omega-3 Fish Oil",
            description="Premium fish oil for heart and brain health",
            price=Decimal("15.99"),
            image_url=_unsplash("photo-1573883431205-98b5f10aaedb"),
            category="Supplements",
            brand_id=BRAND_NUTRIBALANCE_ID,
        ),
        Product(
            id=PRODUCT_ZINC_ID,
            name="Zinc 25mg Tablets",
            description="Zinc supplement for immune system and skin",
            price=Decimal("6.49"),
            image_url=_unsplash("photo-1512069772995-ec65ed45afd6"),
            category="Minerals",
            brand_id=BRAND_PHARMACARE_ID,
        ),
        Product(
            id=PRODUCT_MELATONIN_ID,
            name="Melatonin Sleep Support",
            description="Natural sleep support",
            price=Decimal("9.99"),
            image_url=_unsplash("photo-1544991875-5dc1b05f607d"),
            category="Sleep",
            brand_id=BRAND_NUTRIBALANCE_ID,
        ),
        Product(
            id=PRODUCT_PROBIOTICS_ID,
            name="Probiotic Daily Capsules",
            description="Probiotic supplement for gut health",
            price=Decimal("11.49"),
            image_url=_unsplash("photo-1607619056574-7b8d3ee536b2"),
            category="Digestive Health",
            brand_id=BRAND_PHARMACARE_ID,
        ),
        Product(
            id=PRODUCT_IRON_ID,
            name="Iron Plus Vitamins",
            description="Iron supplement for energy and vitality",
            price=Decimal("7.99"),
            image_url=_unsplash("photo-1550831107-1553da8c8464"),
            category="Minerals",
            brand_id=BRAND_VITAWELL_ID,
        ),
        Product(
            id=PRODUCT_CALCIUM_ID,
            name="Calcium + Vitamin D3",
            description="Calcium with vitamin D for strong bones",
            price=Decimal("10.99"),
            image_url=_unsplash("photo-1608571423902-eed4a5ad8108"),
            category="Minerals",
            brand_id=BRAND_NUTRIBALANCE_ID,
        ),
        Product(
            id=PRODUCT_ELDERBERRY_ID,
            name="Echinacea Immune Drops",
            description="Natural immune support with echinacea",
            price=Decimal("14.99"),
            image_url=_unsplash("photo-1470116945706-e6bf5d5a53ca"),
            category="Immune Support",
            brand_id=BRAND_HERBAVITA_ID,
        ),
        Product(
            id=PRODUCT_GINGER_ID,
            name="Ginger Extract Capsules",
            description="Ginger supplement for digestion and nausea",
            price=Decimal("8.99"),
            image_url=_unsplash("photo-1580281657702-257584239a55"),
            category="Digestive Health",
            brand_id=BRAND_GINGERROOT_ID,
        ),
        Product(
            id=PRODUCT_ECHINACEA_ID,
            name="Herbal Immune Support",
            description="Herbal immune support",
            price=Decimal("7.49"),
            image_url=_unsplash("photo-1603398938378-e54eab446dde"),
            category="Immune Support",
            brand_id=BRAND_PHARMACARE_ID,
        ),
        Product(
            id=PRODUCT_VALERIAN_ID,
            name="Valerian Sleep Aid",
            description="Natural sleep aid with valerian",
            price=Decimal("12.99"),
            image_url=_unsplash("photo-1544991875-5dc1b05f607d"),
            category="Sleep",
            brand_id=BRAND_HERBAVITA_ID,
        ),
    ]

    for prod in products:
        existing = session.exec(select(Product).where(Product.id == prod.id)).first()
        if existing:
            # Always sync image_url so seed-data changes are picked up
            if existing.image_url != prod.image_url:
                existing.image_url = prod.image_url
                session.add(existing)
        else:
            session.add(prod)


def seed_health_themes(session: Session) -> None:
    """Seed health theme data with embedded advice content."""
    themes = [
        HealthTheme(
            id=THEME_HEADACHE_ID,
            name="Headache",
            icon="🤕",
            order_priority=1,
            summary="Headache is one of the most common complaints among customers. Tension headaches and migraines are the most frequently reported types.",
            tips=[
                "Recommend paracetamol (500 mg) as first-choice pain relief",
                "Suggest adequate hydration — many headaches are dehydration-related",
                "Advise rest in a quiet, dimly lit environment for migraine sufferers",
                "For recurring headaches, recommend keeping a headache diary",
            ],
            when_to_refer="Refer to a GP if headaches are sudden and severe, occur daily for more than two weeks, or are accompanied by fever, confusion, or vision changes.",
            recommended_products=["Menstrual Pain Relief", "Paracetamol 500mg"],
        ),
        HealthTheme(
            id=THEME_FATIGUE_ID,
            name="Fatigue",
            icon="😴",
            order_priority=2,
            summary="Many customers report persistent tiredness, especially during winter months. Fatigue can have dietary, lifestyle, or medical causes.",
            tips=[
                "Ask about sleep habits — most adults need 7–9 hours per night",
                "Recommend vitamin D and iron supplements if dietary intake may be low",
                "Suggest regular light exercise (e.g. a 20-minute walk) to boost energy",
                "Advise limiting caffeine after 14:00 to improve sleep quality",
            ],
            when_to_refer="Refer to a GP if fatigue persists for more than 4 weeks without clear cause, or is accompanied by unexplained weight loss or shortness of breath.",
            recommended_products=["Vitamin D3 50+ Formula", "Iron Plus Vitamins"],
        ),
        HealthTheme(
            id=THEME_MUSCLE_ID,
            name="Muscle strain",
            icon="💪",
            order_priority=3,
            summary="Muscle strains frequently arise from sports, heavy lifting, or prolonged sedentary work. Customers often seek quick relief.",
            tips=[
                "Advise the RICE method: Rest, Ice, Compression, Elevation",
                "Recommend ibuprofen gel for localised pain and inflammation",
                "Suggest gentle stretching once the acute pain subsides",
                "For recurring complaints, recommend magnesium supplements",
            ],
            when_to_refer="Refer to a GP if the pain is severe or worsening after 3 days, if there is significant swelling, or if the customer cannot bear weight on the affected limb.",
            recommended_products=["Ibuprofen 400mg Liquid Caps", "Magnesium 400mg Tablets"],
        ),
        HealthTheme(
            id=THEME_SKIN_ID,
            name="Skin rash",
            icon="🩹",
            order_priority=4,
            summary="Skin rashes are a common reason for seeking in-store advice. Causes range from contact irritation and dry skin to eczema and allergic reactions.",
            tips=[
                "Ask about recent changes in soap, detergent, or skincare products",
                "Recommend a fragrance-free moisturiser for dry or irritated skin",
                "Suggest hydrocortisone cream (1%) for mild eczema or allergic rash",
                "Advise against scratching — recommend cool compresses instead",
            ],
            when_to_refer="Refer to a GP if the rash spreads rapidly, is blistering, is accompanied by fever, or does not improve after one week of self-care.",
            recommended_products=["Hydrocortisone Cream 1%", "Moisturising Cream"],
        ),
        HealthTheme(
            id=THEME_SLEEP_ID,
            name="Poor sleep",
            icon="😪",
            order_priority=5,
            summary="Sleep difficulties are increasingly reported. Common causes include stress, screen use before bed, and irregular schedules.",
            tips=[
                "Suggest a consistent bedtime routine and fixed wake-up time",
                "Recommend melatonin (0.3–1 mg) for short-term use to reset the sleep cycle",
                "Advise avoiding screens for at least 30 minutes before bed",
                "Suggest calming herbal teas with valerian or chamomile",
            ],
            when_to_refer="Refer to a GP if insomnia persists for more than 3 weeks, if the customer experiences daytime impairment, or if sleep apnoea is suspected.",
            recommended_products=["Melatonin Sleep Support", "Valerian Sleep Aid"],
        ),
        HealthTheme(
            id=THEME_CRAMP_ID,
            name="Cramp",
            icon="⚡",
            order_priority=6,
            summary="Muscle cramps — especially calf cramps at night — are a frequent complaint among older customers and pregnant women.",
            tips=[
                "Recommend magnesium supplements as a first step",
                "Advise stretching the calves before bed",
                "Suggest adequate hydration throughout the day",
                "For acute cramps, advise gently stretching and massaging the muscle",
            ],
            when_to_refer="Refer to a GP if cramps are very frequent (several times per week), affect daily activities, or are accompanied by muscle weakness or numbness.",
            recommended_products=["Magnesium 400mg Tablets", "Ginger Extract Capsules"],
        ),
    ]

    for theme in themes:
        existing = session.exec(
            select(HealthTheme).where(HealthTheme.id == theme.id)
        ).first()
        if existing:
            existing.summary = theme.summary
            existing.tips = theme.tips
            existing.when_to_refer = theme.when_to_refer
            existing.recommended_products = theme.recommended_products
            session.add(existing)
        else:
            session.add(theme)


def seed_advice_articles(session: Session) -> None:
    """Seed advice article data."""
    articles = [
        # Headache articles
        AdviceArticle(
            theme_id=THEME_HEADACHE_ID,
            title="Headache with kids",
            content="Managing headaches when caring for children can be challenging. Paracetamol (500 mg) is the first-choice pain reliever and is safe for most adults. Make sure to drink enough water throughout the day — dehydration is one of the most overlooked causes of headaches. Try to take short breaks in a quiet room when possible, even just 10 minutes can help.",
        ),
        AdviceArticle(
            theme_id=THEME_HEADACHE_ID,
            title="Medicine dependant headache",
            content="Overuse of pain medication (more than 2–3 days per week) can paradoxically cause 'rebound' headaches. The headache returns as the medication wears off, creating a cycle. Gradually reducing medication use under guidance from a GP or pharmacist is the recommended approach. Consider keeping a headache diary to identify patterns and triggers.",
        ),
        AdviceArticle(
            theme_id=THEME_HEADACHE_ID,
            title="Headache behind the ear: where does it come from",
            content="Headaches behind the ear are often caused by tension in the neck and shoulder muscles, particularly from prolonged screen use or poor posture. Occipital neuralgia — irritation of the nerves at the base of the skull — is another possible cause. Gentle neck stretches, heat packs, and over-the-counter pain relief can help. If the pain is persistent or one-sided, referral to a GP is advisable.",
        ),
        # Fatigue articles
        AdviceArticle(
            theme_id=THEME_FATIGUE_ID,
            title="Fighting fatigue naturally",
            content="Persistent tiredness often has multiple contributing factors. Start by checking sleep quality — most adults need 7 to 9 hours. A short daily walk (20–30 minutes) can significantly boost energy levels. Vitamin D deficiency is very common in the Netherlands, especially in autumn and winter, and can cause fatigue. Iron levels are another common culprit, particularly for women. Both are available as supplements.",
        ),
        AdviceArticle(
            theme_id=THEME_FATIGUE_ID,
            title="Caffeine and energy: finding the balance",
            content="While caffeine provides a temporary energy boost, excessive consumption (more than 4 cups of coffee per day) or drinking caffeine after 14:00 can disrupt sleep quality and worsen fatigue over time. Suggest switching to herbal tea in the afternoon. Green tea provides a gentler caffeine release than coffee and contains L-theanine, which promotes calm alertness.",
        ),
        AdviceArticle(
            theme_id=THEME_FATIGUE_ID,
            title="When tiredness is more than just tiredness",
            content="If a customer reports fatigue lasting more than 4 weeks without an obvious cause, it may be worth suggesting a GP visit. Conditions such as anaemia, thyroid dysfunction, and diabetes can all present as persistent tiredness. Unexplained weight changes, shortness of breath, or mood changes alongside fatigue are additional reasons to refer.",
        ),
        # Muscle strain articles
        AdviceArticle(
            theme_id=THEME_MUSCLE_ID,
            title="Recovery from muscle strain",
            content="For acute muscle strains, the RICE method (Rest, Ice, Compression, Elevation) is the gold standard for the first 48 hours. Apply ice wrapped in a cloth for 15–20 minutes at a time. Ibuprofen gel applied directly to the affected area can reduce inflammation with fewer systemic side effects than oral painkillers. After the acute phase, gentle stretching helps prevent stiffness.",
        ),
        AdviceArticle(
            theme_id=THEME_MUSCLE_ID,
            title="Preventing sports injuries",
            content="Many muscle strains can be prevented with a proper warm-up before exercise and cool-down stretches afterwards. Recommend magnesium supplements for customers who exercise regularly — magnesium supports muscle function and recovery. Adequate protein intake (1.2–1.6 g per kg body weight for active people) also aids muscle repair.",
        ),
        AdviceArticle(
            theme_id=THEME_MUSCLE_ID,
            title="Desk work and muscle tension",
            content="Prolonged sitting causes tension in the neck, shoulders, and lower back. Advise customers to take a movement break every 30–45 minutes. Simple desk stretches — rolling the shoulders, tilting the head side to side, and standing hamstring stretches — can significantly reduce tension. A heat patch or warming gel can provide relief for existing discomfort.",
        ),
        # Skin rash articles
        AdviceArticle(
            theme_id=THEME_SKIN_ID,
            title="Common causes of skin irritation",
            content="Contact dermatitis is one of the most frequent causes of skin rashes. Ask the customer if they have recently changed their soap, laundry detergent, or skincare products. Fragrance and preservatives are the most common irritants. Recommend switching to fragrance-free alternatives. A basic moisturiser like cetomacrogol cream can help restore the skin barrier.",
        ),
        AdviceArticle(
            theme_id=THEME_SKIN_ID,
            title="Managing mild eczema at home",
            content="Mild eczema can often be managed with consistent moisturising (at least twice daily) and avoiding known triggers. Hydrocortisone cream (1%) is available over the counter and can reduce inflammation during flare-ups — apply thinly for a maximum of 7 days. Advise against scratching; cool compresses or anti-itch lotions can help manage the urge.",
        ),
        AdviceArticle(
            theme_id=THEME_SKIN_ID,
            title="Seasonal skin problems",
            content="In winter, cold air and central heating lead to dry, itchy skin. Recommend a richer moisturiser and shorter, lukewarm showers (hot water strips natural oils from the skin). In summer, heat rash and sunburn are more common. Aloe vera gel soothes sunburn, while calamine lotion helps with heat rash. Always recommend SPF 30+ sunscreen for prevention.",
        ),
        # Poor sleep articles
        AdviceArticle(
            theme_id=THEME_SLEEP_ID,
            title="Tips for better sleep",
            content="Good sleep starts with a consistent routine. Go to bed and wake up at the same time every day — even on weekends. The bedroom should be cool (16–18°C), dark, and quiet. Avoid screens for at least 30 minutes before bed, as blue light suppresses melatonin production. A short evening walk or reading a book can signal to the body that it is time to wind down.",
        ),
        AdviceArticle(
            theme_id=THEME_SLEEP_ID,
            title="Melatonin: when and how to use it",
            content="Melatonin supplements (0.3–1 mg) can help reset the sleep-wake cycle, especially useful for jet lag or shift workers. Take it 30–60 minutes before the desired bedtime. Melatonin is most effective for falling asleep, not for staying asleep. It is intended for short-term use (up to 4 weeks). If sleep problems persist beyond that, a GP consultation is recommended.",
        ),
        AdviceArticle(
            theme_id=THEME_SLEEP_ID,
            title="Natural sleep aids from the store",
            content="Valerian root and passionflower are traditional herbal remedies that may promote relaxation before bed. Valerian Sleep Aid combines both in a convenient tincture. Chamomile tea is another gentle option. These herbal aids work best as part of a broader sleep hygiene routine — they are unlikely to overcome poor habits on their own but can be a helpful supplement.",
        ),
        # Cramp articles
        AdviceArticle(
            theme_id=THEME_CRAMP_ID,
            title="Night-time leg cramps: causes and relief",
            content="Night-time calf cramps are especially common in older adults and during pregnancy. The most common cause is magnesium deficiency. Recommend magnesium citrate supplements (200–400 mg daily) as a first step. Stretching the calves before bed — standing on a step and letting the heels drop — can reduce the frequency. During a cramp, gently stretch and massage the muscle.",
        ),
        AdviceArticle(
            theme_id=THEME_CRAMP_ID,
            title="Hydration and cramps",
            content="Dehydration and electrolyte imbalance are leading causes of muscle cramps, especially in warm weather or after exercise. Advise drinking 1.5–2 litres of water per day, more during physical activity. Electrolyte-rich drinks or adding a pinch of salt to water can help maintain balance. Bananas and nuts are good natural sources of potassium and magnesium.",
        ),
        AdviceArticle(
            theme_id=THEME_CRAMP_ID,
            title="Cramps during pregnancy",
            content="Leg cramps are very common during the second and third trimester, often due to the extra weight and changes in circulation. Magnesium supplements are generally safe during pregnancy and can help. Recommend gentle calf stretches before bed and sleeping with the legs slightly elevated. If cramps are accompanied by swelling or redness, advise the customer to contact their midwife or GP promptly.",
        ),
    ]

    for article in articles:
        existing = session.exec(
            select(AdviceArticle).where(AdviceArticle.title == article.title)
        ).first()
        if existing:
            existing.content = article.content
            session.add(existing)
        else:
            session.add(article)


def seed_training_modules(session: Session) -> None:
    """Seed training module data."""
    modules = [
        TrainingModule(
            id=MODULE_CONNECTED_STORES_ID,
            name="Connected Stores Module",
            description="Learn about connecting with other stores for inventory and customer sharing.",
            points_reward=800,
        ),
        TrainingModule(
            id=MODULE_OMNI_CHANNEL_ID,
            name="Omni Channel Personalisation",
            description="Discover how to provide unique customer experiences across all channels.",
            points_reward=600,
        ),
        TrainingModule(
            id=MODULE_MOBILE_POS_ID,
            name="Mobile Point of Sale",
            description="Discover how to do mobile transactions for faster customer service.",
            points_reward=600,
        ),
    ]

    for module in modules:
        existing = session.exec(
            select(TrainingModule).where(TrainingModule.id == module.id)
        ).first()
        if not existing:
            session.add(module)


def seed_employee_training_progress(session: Session) -> None:
    """Seed employee training progress data."""
    progress_items = [
        EmployeeTrainingProgress(
            employee_id=EMPLOYEE_FLORIAN_ID,
            module_id=MODULE_CONNECTED_STORES_ID,
            progress_percent=50,
        ),
        EmployeeTrainingProgress(
            employee_id=EMPLOYEE_FLORIAN_ID,
            module_id=MODULE_OMNI_CHANNEL_ID,
            progress_percent=0,
        ),
        EmployeeTrainingProgress(
            employee_id=EMPLOYEE_FLORIAN_ID,
            module_id=MODULE_MOBILE_POS_ID,
            progress_percent=0,
        ),
    ]

    for progress in progress_items:
        existing = session.exec(
            select(EmployeeTrainingProgress).where(
                EmployeeTrainingProgress.employee_id == progress.employee_id,
                EmployeeTrainingProgress.module_id == progress.module_id,
            )
        ).first()
        if not existing:
            session.add(progress)


def seed_purchases(session: Session) -> None:
    """Seed purchase history data."""
    now = datetime.now(timezone.utc)
    purchases = [
        # Marije's purchases
        Purchase(
            customer_id=CUSTOMER_MARIJE_ID,
            product_id=PRODUCT_KINDER_PARACETAMOL_ID,
            employee_id=EMPLOYEE_FLORIAN_ID,
            quantity=1,
            price_paid=Decimal("4.19"),
            is_favorite=False,
            purchased_at=now - timedelta(hours=2),
        ),
        Purchase(
            customer_id=CUSTOMER_MARIJE_ID,
            product_id=PRODUCT_THROAT_LOZENGE_ID,
            employee_id=EMPLOYEE_FLORIAN_ID,
            quantity=1,
            price_paid=Decimal("6.99"),
            is_favorite=True,
            purchased_at=now - timedelta(days=12),
        ),
        Purchase(
            customer_id=CUSTOMER_MARIJE_ID,
            product_id=PRODUCT_VITAMIN_D_ID,
            employee_id=EMPLOYEE_FLORIAN_ID,
            quantity=1,
            price_paid=Decimal("16.49"),
            is_favorite=False,
            purchased_at=now - timedelta(days=54),
        ),
        # Jan's purchases
        Purchase(
            customer_id=CUSTOMER_JAN_ID,
            product_id=PRODUCT_IBUPROFEN_ID,
            employee_id=EMPLOYEE_FLORIAN_ID,
            quantity=2,
            price_paid=Decimal("8.38"),
            is_favorite=False,
            purchased_at=now - timedelta(days=3),
        ),
        Purchase(
            customer_id=CUSTOMER_JAN_ID,
            product_id=PRODUCT_OMEGA3_ID,
            employee_id=EMPLOYEE_FLORIAN_ID,
            quantity=1,
            price_paid=Decimal("15.99"),
            is_favorite=True,
            purchased_at=now - timedelta(days=15),
        ),
        # Lisa's purchases
        Purchase(
            customer_id=CUSTOMER_LISA_ID,
            product_id=PRODUCT_MULTIVITAMIN_ID,
            employee_id=EMPLOYEE_FLORIAN_ID,
            quantity=1,
            price_paid=Decimal("12.99"),
            is_favorite=False,
            purchased_at=now - timedelta(days=7),
        ),
        # Bram's purchases
        Purchase(
            customer_id=CUSTOMER_BRAM_ID,
            product_id=PRODUCT_MAGNESIUM_ID,
            employee_id=EMPLOYEE_FLORIAN_ID,
            quantity=1,
            price_paid=Decimal("13.99"),
            is_favorite=True,
            purchased_at=now - timedelta(days=5),
        ),
        Purchase(
            customer_id=CUSTOMER_BRAM_ID,
            product_id=PRODUCT_ATROSAN_ID,
            employee_id=EMPLOYEE_FLORIAN_ID,
            quantity=1,
            price_paid=Decimal("20.99"),
            is_favorite=False,
            purchased_at=now - timedelta(days=20),
        ),
    ]

    for purchase in purchases:
        existing = session.exec(
            select(Purchase).where(
                Purchase.customer_id == purchase.customer_id,
                Purchase.product_id == purchase.product_id,
                Purchase.purchased_at == purchase.purchased_at,
            )
        ).first()
        if not existing:
            session.add(purchase)


def seed_wishlists(session: Session) -> None:
    """Seed wishlist data."""
    wishlists = [
        Wishlist(customer_id=CUSTOMER_MARIJE_ID, product_id=PRODUCT_MAGNESIUM_ID),
        Wishlist(customer_id=CUSTOMER_MARIJE_ID, product_id=PRODUCT_ATROSAN_ID),
        Wishlist(customer_id=CUSTOMER_JAN_ID, product_id=PRODUCT_MELATONIN_ID),
        Wishlist(customer_id=CUSTOMER_LISA_ID, product_id=PRODUCT_VITAMIN_C_ID),
        Wishlist(customer_id=CUSTOMER_BRAM_ID, product_id=PRODUCT_PROBIOTICS_ID),
    ]

    for wishlist in wishlists:
        existing = session.exec(
            select(Wishlist).where(
                Wishlist.customer_id == wishlist.customer_id,
                Wishlist.product_id == wishlist.product_id,
            )
        ).first()
        if not existing:
            session.add(wishlist)


def seed_customer_activities(session: Session) -> None:
    """Seed customer activity data."""
    now = datetime.now(timezone.utc)
    activities = [
        # Marije's activities
        CustomerActivity(
            customer_id=CUSTOMER_MARIJE_ID,
            activity_type="visit",
            created_at=now - timedelta(hours=2),
        ),
        CustomerActivity(
            customer_id=CUSTOMER_MARIJE_ID,
            activity_type="purchase",
            created_at=now - timedelta(hours=2),
        ),
        CustomerActivity(
            customer_id=CUSTOMER_MARIJE_ID,
            activity_type="email",
            created_at=now - timedelta(days=5),
        ),
        CustomerActivity(
            customer_id=CUSTOMER_MARIJE_ID,
            activity_type="app_open",
            created_at=now - timedelta(days=8),
        ),
        CustomerActivity(
            customer_id=CUSTOMER_MARIJE_ID,
            activity_type="visit",
            created_at=now - timedelta(days=12),
        ),
        CustomerActivity(
            customer_id=CUSTOMER_MARIJE_ID,
            activity_type="purchase",
            created_at=now - timedelta(days=12),
        ),
        # Jan's activities
        CustomerActivity(
            customer_id=CUSTOMER_JAN_ID,
            activity_type="visit",
            created_at=now - timedelta(days=3),
        ),
        CustomerActivity(
            customer_id=CUSTOMER_JAN_ID,
            activity_type="call",
            created_at=now - timedelta(days=10),
        ),
    ]

    for activity in activities:
        existing = session.exec(
            select(CustomerActivity).where(
                CustomerActivity.customer_id == activity.customer_id,
                CustomerActivity.activity_type == activity.activity_type,
                CustomerActivity.created_at == activity.created_at,
            )
        ).first()
        if not existing:
            session.add(activity)


def seed_product_recommendations(session: Session) -> None:
    """Seed product recommendation data."""
    recommendations = [
        ProductRecommendation(
            customer_id=CUSTOMER_MARIJE_ID,
            product_id=PRODUCT_VITAMIN_D_ID,
            reason="Refill Vitamin D",
            priority=1,
        ),
        ProductRecommendation(
            customer_id=CUSTOMER_MARIJE_ID,
            product_id=PRODUCT_OMEGA3_ID,
            reason="Newsletter Opt-in for 10% off",
            priority=2,
        ),
        ProductRecommendation(
            customer_id=CUSTOMER_JAN_ID,
            product_id=PRODUCT_MELATONIN_ID,
            reason="Based on browsing history",
            priority=1,
        ),
        ProductRecommendation(
            customer_id=CUSTOMER_BRAM_ID,
            product_id=PRODUCT_CALCIUM_ID,
            reason="Complements your magnesium",
            priority=1,
        ),
    ]

    for rec in recommendations:
        existing = session.exec(
            select(ProductRecommendation).where(
                ProductRecommendation.customer_id == rec.customer_id,
                ProductRecommendation.product_id == rec.product_id,
            )
        ).first()
        if not existing:
            session.add(rec)


def seed_loyalty_stats(session: Session) -> None:
    """Seed loyalty statistics data."""
    today = date.today()
    stats = [
        LoyaltyStat(
            employee_id=EMPLOYEE_FLORIAN_ID,
            date=today - timedelta(days=4),
            new_members_count=2,
            customers_served=38,
        ),
        LoyaltyStat(
            employee_id=EMPLOYEE_FLORIAN_ID,
            date=today - timedelta(days=3),
            new_members_count=3,
            customers_served=42,
        ),
        LoyaltyStat(
            employee_id=EMPLOYEE_FLORIAN_ID,
            date=today - timedelta(days=2),
            new_members_count=1,
            customers_served=35,
        ),
        LoyaltyStat(
            employee_id=EMPLOYEE_FLORIAN_ID,
            date=today - timedelta(days=1),
            new_members_count=4,
            customers_served=48,
        ),
        LoyaltyStat(
            employee_id=EMPLOYEE_FLORIAN_ID,
            date=today,
            new_members_count=7,
            customers_served=45,
        ),
    ]

    for stat in stats:
        existing = session.exec(
            select(LoyaltyStat).where(
                LoyaltyStat.employee_id == stat.employee_id,
                LoyaltyStat.date == stat.date,
            )
        ).first()
        if not existing:
            session.add(stat)


def seed_promotional_folders(session: Session) -> None:
    """Seed promotional folder data."""
    today = date.today()
    folders = [
        PromotionalFolder(
            id=FOLDER_CURRENT_ID,
            name="Current Folder",
            image_url="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&h=200&fit=crop&auto=format",
            start_date=today - timedelta(days=7),
            end_date=today + timedelta(days=7),
            is_active=True,
        ),
    ]

    for folder in folders:
        existing = session.exec(
            select(PromotionalFolder).where(PromotionalFolder.id == folder.id)
        ).first()
        if not existing:
            session.add(folder)


def seed_returns(session: Session) -> None:
    """Seed return data (for sentiment calculation)."""
    # Only add a return for Anna (to lower her sentiment score)
    now = datetime.now(timezone.utc)

    # First check if Anna has any purchases to return
    anna_purchase = session.exec(
        select(Purchase).where(Purchase.customer_id == CUSTOMER_ANNA_ID)
    ).first()

    if anna_purchase:
        existing = session.exec(
            select(Return).where(Return.purchase_id == anna_purchase.id)
        ).first()
        if not existing:
            session.add(
                Return(
                    customer_id=CUSTOMER_ANNA_ID,
                    purchase_id=anna_purchase.id,
                    reason="Product did not meet expectations",
                    returned_at=now - timedelta(days=10),
                )
            )


def seed_complaints(session: Session) -> None:
    """Seed complaint data (for sentiment calculation)."""
    now = datetime.now(timezone.utc)
    complaints = [
        Complaint(
            customer_id=CUSTOMER_ANNA_ID,
            subject="Long wait time",
            description="Had to wait 20 minutes in queue",
            resolved=False,
            created_at=now - timedelta(days=5),
        ),
    ]

    for complaint in complaints:
        existing = session.exec(
            select(Complaint).where(
                Complaint.customer_id == complaint.customer_id,
                Complaint.subject == complaint.subject,
            )
        ).first()
        if not existing:
            session.add(complaint)


def seed_notifications(session: Session) -> None:
    """Seed demo notification messages for the employee dashboard."""
    notifications = [
        Notification(icon="warning", message="Soothing Throat Lozenges stock running low in Aisle 2 — reorder recommended before end of day"),
        Notification(icon="info", message="New Complete Daily Multivitamin promotion starts tomorrow — update shelf labels"),
        Notification(icon="warning", message="Paracetamol sales limit reminder: max 2 packs per customer (company policy)"),
        Notification(icon="info", message="Flu season peak: Echinacea Immune Drops and vitamin C products are trending 45% higher this week"),
        Notification(icon="info", message="Staff training \"Advising on supplements\" due by Friday — 1 module remaining"),
        Notification(icon="info", message="Cold storage unit 3 temperature alert cleared — products safe, no action needed"),
        Notification(icon="info", message="Your customer satisfaction score this week: 4.8/5 — keep it up!"),
        Notification(icon="warning", message="Magnesium 400mg Tablets shelf tag shows old price — update to \u20ac9.49"),
        Notification(icon="info", message="New delivery expected at 14:00 — 2 pallets of winter care products"),
        Notification(icon="info", message="Loyalty program: 12 new sign-ups today, target is 15 — almost there!"),
        Notification(icon="warning", message="Menstrual Pain Relief display near register is running empty — please restock"),
        Notification(icon="info", message="Joint & Muscle Support added to the \"Joint Health\" advisor theme — check updated advice cards"),
    ]

    existing_count = session.exec(
        select(func.count(Notification.id))
    ).one()
    if existing_count == 0:
        for notification in notifications:
            session.add(notification)


def seed_all(session: Session) -> None:
    """Seed all data in the correct order."""
    # Core entities first
    seed_employees(session)
    seed_brands(session)
    session.commit()

    seed_products(session)
    seed_customers(session)
    session.commit()

    # Reference data
    seed_health_themes(session)
    seed_advice_articles(session)
    seed_training_modules(session)
    seed_notifications(session)
    session.commit()

    # Transaction data
    seed_employee_training_progress(session)
    seed_purchases(session)
    seed_wishlists(session)
    seed_customer_activities(session)
    seed_product_recommendations(session)
    seed_loyalty_stats(session)
    seed_promotional_folders(session)
    session.commit()

    # Sentiment-related data
    seed_returns(session)
    seed_complaints(session)
    session.commit()
