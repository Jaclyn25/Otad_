using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace otada.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UploadsController : ControllerBase
{
    private readonly IWebHostEnvironment _environment;

    public UploadsController(IWebHostEnvironment environment)
    {
        _environment = environment;
    }

    // POST: api/uploads/image - Upload image, return path (admin)
    [Authorize]
    [HttpPost("image")]
    public async Task<ActionResult<object>> UploadImage(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new { error = "No file uploaded" });
        }

        // Validate file type
        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        
        if (!allowedExtensions.Contains(extension))
        {
            return BadRequest(new { error = "Invalid file type. Allowed: jpg, jpeg, png, gif, webp" });
        }

        // Validate file size (max 5MB)
        if (file.Length > 5 * 1024 * 1024)
        {
            return BadRequest(new { error = "File size exceeds 5MB limit" });
        }

        // Create uploads directory if it doesn't exist
        var uploadsFolder = Path.Combine(_environment.WebRootPath, "images", "uploads");
        if (!Directory.Exists(uploadsFolder))
        {
            Directory.CreateDirectory(uploadsFolder);
        }

        // Generate filename with original name + timestamp
        var originalName = Path.GetFileNameWithoutExtension(file.FileName);
        // Sanitize the filename (remove invalid characters)
        var invalidChars = Path.GetInvalidFileNameChars();
        var sanitizedName = string.Join("_", originalName.Split(invalidChars, StringSplitOptions.RemoveEmptyEntries));
        // Add timestamp in format: filename_YYYYMMDD_HHmmss
        var timestamp = DateTime.Now.ToString("yyyyMMdd_HHmmss");
        var uniqueFileName = $"{sanitizedName}_{timestamp}{extension}";
        var filePath = Path.Combine(uploadsFolder, uniqueFileName);

        // Handle duplicate filenames by adding a counter
        var counter = 1;
        while (System.IO.File.Exists(filePath))
        {
            uniqueFileName = $"{sanitizedName}_{timestamp}_{counter}{extension}";
            filePath = Path.Combine(uploadsFolder, uniqueFileName);
            counter++;
        }

        // Save the file
        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        // Return the relative path
        var relativePath = $"images/uploads/{uniqueFileName}";
        
        return Ok(new { path = relativePath, fileName = uniqueFileName });
    }

    // DELETE: api/uploads/{filename} - Delete image file (admin)
    [Authorize]
    [HttpDelete("{filename}")]
    public IActionResult DeleteImage(string filename)
    {
        if (string.IsNullOrEmpty(filename))
        {
            return BadRequest(new { error = "Filename is required" });
        }

        // Prevent directory traversal attacks
        if (filename.Contains("..") || filename.Contains("/") || filename.Contains("\\"))
        {
            return BadRequest(new { error = "Invalid filename" });
        }

        var filePath = Path.Combine(_environment.WebRootPath, "images", "uploads", filename);

        if (!System.IO.File.Exists(filePath))
        {
            return NotFound(new { error = "File not found" });
        }

        System.IO.File.Delete(filePath);

        return Ok(new { message = "File deleted successfully" });
    }

    // GET: api/uploads - List all uploaded files (admin)
    [Authorize]
    [HttpGet]
    public ActionResult<IEnumerable<object>> GetUploadedFiles()
    {
        var uploadsFolder = Path.Combine(_environment.WebRootPath, "images", "uploads");
        
        if (!Directory.Exists(uploadsFolder))
        {
            return Ok(new List<object>());
        }

        var files = Directory.GetFiles(uploadsFolder)
            .Select(f => new FileInfo(f))
            .Select(fi => new 
            {
                fileName = fi.Name,
                path = $"images/uploads/{fi.Name}",
                size = fi.Length,
                uploadedAt = fi.CreationTime
            })
            .OrderByDescending(f => f.uploadedAt)
            .ToList();

        return Ok(files);
    }
}
