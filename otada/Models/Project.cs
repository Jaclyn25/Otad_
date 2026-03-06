namespace otada.Models;

public class Project
{
    public int Id { get; set; }
    public string ImagePath { get; set; } = string.Empty;
    public string? SecondImagePath { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}
