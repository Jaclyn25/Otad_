using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using otada.Data;
using otada.Models;

namespace otada.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ArticlesController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ArticlesController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/articles - Get all active articles (public)
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Article>>> GetArticles()
    {
        return await _context.Articles
            .Where(a => a.IsActive)
            .OrderByDescending(a => a.IsFeatured)
            .ThenBy(a => a.DisplayOrder)
            .ToListAsync();
    }

    // GET: api/articles/all - Get all articles including inactive (admin)
    [Authorize]
    [HttpGet("all")]
    public async Task<ActionResult<IEnumerable<Article>>> GetAllArticles()
    {
        return await _context.Articles
            .OrderByDescending(a => a.IsFeatured)
            .ThenBy(a => a.DisplayOrder)
            .ToListAsync();
    }

    // GET: api/articles/{id} - Get single article
    [HttpGet("{id}")]
    public async Task<ActionResult<Article>> GetArticle(int id)
    {
        var article = await _context.Articles.FindAsync(id);

        if (article == null)
        {
            return NotFound();
        }

        return article;
    }

    // POST: api/articles - Create article (admin)
    [Authorize]
    [HttpPost]
    public async Task<ActionResult<Article>> CreateArticle(Article article)
    {
        article.CreatedAt = DateTime.UtcNow;
        _context.Articles.Add(article);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetArticle), new { id = article.Id }, article);
    }

    // PUT: api/articles/{id} - Update article (admin)
    [Authorize]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateArticle(int id, Article article)
    {
        if (id != article.Id)
        {
            return BadRequest();
        }

        var existingArticle = await _context.Articles.FindAsync(id);
        if (existingArticle == null)
        {
            return NotFound();
        }

        existingArticle.ImagePath = article.ImagePath;
        existingArticle.Title = article.Title;
        existingArticle.Description = article.Description;
        existingArticle.IsFeatured = article.IsFeatured;
        existingArticle.IsActive = article.IsActive;
        existingArticle.DisplayOrder = article.DisplayOrder;
        existingArticle.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/articles/{id} - Delete article (admin)
    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteArticle(int id)
    {
        var article = await _context.Articles.FindAsync(id);
        if (article == null)
        {
            return NotFound();
        }

        _context.Articles.Remove(article);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
