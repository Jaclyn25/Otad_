namespace otada.Models;

public class Opinion
{
    public int Id { get; set; }
    public string ReviewText { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public string ClientName { get; set; } = string.Empty;
    public string ClientRole { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}
