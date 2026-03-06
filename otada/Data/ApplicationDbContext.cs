using Microsoft.EntityFrameworkCore;
using otada.Models;

namespace otada.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    public DbSet<Service> Services { get; set; }
    public DbSet<Step> Steps { get; set; }
    public DbSet<Project> Projects { get; set; }
    public DbSet<Opinion> Opinions { get; set; }
    public DbSet<Message> Messages { get; set; }
    public DbSet<AdminUser> AdminUsers { get; set; }
    public DbSet<Partner> Partners { get; set; }
    public DbSet<Article> Articles { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Service configuration
        modelBuilder.Entity<Service>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Icon).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Title).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Description).HasMaxLength(500).IsRequired();
        });

        // Step configuration
        modelBuilder.Entity<Step>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Description).HasMaxLength(300).IsRequired();
        });

        // Project configuration
        modelBuilder.Entity<Project>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.ImagePath).HasMaxLength(255).IsRequired();
            entity.Property(e => e.SecondImagePath).HasMaxLength(255);
            entity.Property(e => e.Title).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Subtitle).HasMaxLength(200).IsRequired();
        });

        // Opinion configuration
        modelBuilder.Entity<Opinion>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.ReviewText).HasMaxLength(500).IsRequired();
            entity.Property(e => e.ImageUrl).HasMaxLength(255);
            entity.Property(e => e.ClientName).HasMaxLength(100).IsRequired();
            entity.Property(e => e.ClientRole).HasMaxLength(100).IsRequired();
        });

        // Message configuration
        modelBuilder.Entity<Message>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.FullName).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Email).HasMaxLength(150).IsRequired();
            entity.Property(e => e.Phone).HasMaxLength(20).IsRequired();
            entity.Property(e => e.MessageText).HasMaxLength(2000).IsRequired();
        });

        // AdminUser configuration
        modelBuilder.Entity<AdminUser>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Username).HasMaxLength(50).IsRequired();
            entity.Property(e => e.PasswordHash).IsRequired();
            entity.Property(e => e.Email).HasMaxLength(150).IsRequired();
            entity.HasIndex(e => e.Username).IsUnique();
        });

        // Partner configuration
        modelBuilder.Entity<Partner>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.ImagePath).HasMaxLength(255).IsRequired();
            entity.Property(e => e.Name).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Description).HasMaxLength(500).IsRequired();
            entity.Property(e => e.WebsiteUrl).HasMaxLength(255);
        });

        // Article configuration
        modelBuilder.Entity<Article>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.ImagePath).HasMaxLength(255).IsRequired();
            entity.Property(e => e.Title).HasMaxLength(200).IsRequired();
            entity.Property(e => e.Description).HasMaxLength(1000).IsRequired();
            entity.Property(e => e.Content).HasMaxLength(10000); // Allow longer content for full article
        });
    }
}
