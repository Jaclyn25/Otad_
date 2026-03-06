using otada.Models;

namespace otada.Data;

public static class DbSeeder
{
    public static void Seed(ApplicationDbContext context)
    {
        // Seed Services if empty
        if (!context.Services.Any())
        {
            context.Services.AddRange(
                new Service
                {
                    Icon = "fas fa-hard-hat",
                    Title = "بناء عظم وتشطيب",
                    Description = "نقدم حلول بناء متكاملة تبدأ من الحفر وصب القواعد، مروراً ببناء الهيكل الخرساني (العظم)، وصولاً إلى أعمال التشطيبات النهائية وتسليم المفتاح، مع ضمان جودة المواد المستخدمة.",
                    DisplayOrder = 1,
                    IsActive = true
                },
                new Service
                {
                    Icon = "fas fa-drafting-compass",
                    Title = "تصميم وإشراف هندسي",
                    Description = "نوفر طاقماً هندسياً محترفاً للإشراف على سير العمل والتأكد من مطابقته للمخططات الهندسية وكود البناء السعودي، لضمان سلامة المنشأة وعدم وجود أي أخطاء إنشائية.",
                    DisplayOrder = 2,
                    IsActive = true
                },
                new Service
                {
                    Icon = "fas fa-paint-roller",
                    Title = "دهانات وديكورات داخلية",
                    Description = "نحول مساحاتكم الداخلية إلى تحف فنية من خلال أحدث صيحات الديكور والدهانات العصرية، وتركيب ورق الجدران، والجبس بورد، وتكسيات الخشب والبديل الرخام.",
                    DisplayOrder = 3,
                    IsActive = true
                },
                new Service
                {
                    Icon = "fas fa-tools",
                    Title = "ترميم وصيانة المباني",
                    Description = "خدمات متخصصة في ترميم المباني القديمة وإعادة تأهيلها، معالجة التشققات، عزل الأسطح، وتجديد الواجهات الخارجية لتعود وكأنها جديدة.",
                    DisplayOrder = 4,
                    IsActive = true
                },
                new Service
                {
                    Icon = "fas fa-bolt",
                    Title = "تأسيس كهرباء وسباكة",
                    Description = "تأسيس شبكات الكهرباء والسباكة والغاز بأعلى معايير الأمان، استخدام أجود أنواع الأنابيب والأسلاك لضمان عمر افتراضي طويل وخالي من المشاكل.",
                    DisplayOrder = 5,
                    IsActive = true
                },
                new Service
                {
                    Icon = "fas fa-tree",
                    Title = "تنسيق الحدائق (اللاندسكيب)",
                    Description = "تصميم وتنفيذ الحدائق المنزلية والعامة، تركيب العشب الصناعي والطبيعي، النوافير، والمظلات والجلسات الخارجية لإضفاء طابع جمالي للمكان.",
                    DisplayOrder = 6,
                    IsActive = true
                }
            );
        }

        // Seed Steps if empty
        if (!context.Steps.Any())
        {
            context.Steps.AddRange(
                new Step
                {
                    StepOrder = 1,
                    Title = "المعاينة والتواصل",
                    Description = "فهم متطلبات المشروع ومعاينة الموقع بدقة.",
                    IsActive = true
                },
                new Step
                {
                    StepOrder = 2,
                    Title = "التخطيط والتسعير",
                    Description = "إعداد المخططات وتقديم عرض سعر واضح.",
                    IsActive = true
                },
                new Step
                {
                    StepOrder = 3,
                    Title = "التنفيذ والإشراف",
                    Description = "تنفيذ الأعمال مع متابعة هندسية مستمرة.",
                    IsActive = true
                },
                new Step
                {
                    StepOrder = 4,
                    Title = "التسليم والضمان",
                    Description = "تسليم المشروع مع ضمان الجودة.",
                    IsActive = true
                }
            );
        }

        // Seed Projects if empty
        if (!context.Projects.Any())
        {
            context.Projects.AddRange(
                new Project
                {
                    ImagePath = "images/villa.JPG",
                    SecondImagePath = "images/villa2.JPG",
                    Title = "فيلا مودرن - الرياض",
                    Subtitle = "تصميم وتنفيذ متكامل",
                    DisplayOrder = 1,
                    IsActive = true
                },
                new Project
                {
                    ImagePath = "images/سباكة.png",
                    SecondImagePath = "images/سباكة1.png",
                    Title = "تأسيس كهرباء وسباكة",
                    Subtitle = "أعمال واجهات وتشطيب",
                    DisplayOrder = 2,
                    IsActive = true
                },
                new Project
                {
                    ImagePath = "images/ترميم.png",
                    SecondImagePath = "images/ترميم1.png",
                    Title = "ترميم منازل",
                    Subtitle = "إعادة تأهيل وترميم",
                    DisplayOrder = 3,
                    IsActive = true
                },
                new Project
                {
                    ImagePath = "images/عزل.JPG",
                    SecondImagePath = "images/عزل1.JPG",
                    Title = "عزل أحواض الزراعة",
                    Subtitle = "لاندسكيب وجلسات خارجية",
                    DisplayOrder = 4,
                    IsActive = true
                },
                new Project
                {
                    ImagePath = "images/داخل2.png",
                    SecondImagePath = "images/داخل.png",
                    Title = "تصميم داخلي فاخر",
                    Subtitle = "أعمال جبس ودهانات",
                    DisplayOrder = 5,
                    IsActive = true
                }
            );
        }

        // Seed Opinions if empty
        if (!context.Opinions.Any())
        {
            context.Opinions.AddRange(
                new Opinion
                {
                    ReviewText = "الحقيقة تقال، تجربة ممتازة جداً مع هذه الشركة. دقة في المواعيد واحترافية عالية في التعامل. المهندس المشرف كان متواجد بشكل يومي ويتابع أدق التفاصيل.",
                    ImageUrl = "https://placehold.co/100x100/333/FFF?text=F",
                    ClientName = "فهد الحربي",
                    ClientRole = "مالك فيلا",
                    DisplayOrder = 1,
                    IsActive = true
                },
                new Opinion
                {
                    ReviewText = "أسعارهم منافسة جداً مقارنة بجودة العمل المقدم. قاموا بترميم منزلي بالكامل وأصبح كالجديد تماماً. أنصح بالتعامل معهم وبشدة.",
                    ImageUrl = "https://placehold.co/100x100/333/FFF?text=S",
                    ClientName = "سلطان الدوسري",
                    ClientRole = "مستثمر عقاري",
                    DisplayOrder = 2,
                    IsActive = true
                },
                new Opinion
                {
                    ReviewText = "فريق العمل محترم جداً ونظيف في الشغل. خلصوا أعمال الكهرباء والسباكة بدون أي مشاكل، والتشطيب النهائي كان فوق التوقعات.",
                    ImageUrl = "https://placehold.co/100x100/333/FFF?text=K",
                    ClientName = "خالد العنزي",
                    ClientRole = "مالك مشروع",
                    DisplayOrder = 3,
                    IsActive = true
                }
            );
        }

        // Seed default admin user if empty
        if (!context.AdminUsers.Any())
        {
            context.AdminUsers.Add(new AdminUser
            {
                Username = "admin",
                PasswordHash = "admin123", // Plain text password (no encryption)
                Email = "admin@otada.com",
                IsActive = true
            });
        }

        context.SaveChanges();
    }
}
