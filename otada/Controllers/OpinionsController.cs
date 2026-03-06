using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using otada.Data;
using otada.Models;

namespace otada.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OpinionsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public OpinionsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/opinions - Get all active opinions (public)
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Opinion>>> GetOpinions()
    {
        return await _context.Opinions
            .Where(o => o.IsActive)
            .OrderBy(o => o.DisplayOrder)
            .ToListAsync();
    }

    // GET: api/opinions/all - Get all opinions including inactive (admin)
    [Authorize]
    [HttpGet("all")]
    public async Task<ActionResult<IEnumerable<Opinion>>> GetAllOpinions()
    {
        return await _context.Opinions
            .OrderBy(o => o.DisplayOrder)
            .ToListAsync();
    }

    // GET: api/opinions/{id} - Get single opinion
    [HttpGet("{id}")]
    public async Task<ActionResult<Opinion>> GetOpinion(int id)
    {
        var opinion = await _context.Opinions.FindAsync(id);

        if (opinion == null)
        {
            return NotFound();
        }

        return opinion;
    }

    // POST: api/opinions - Create opinion (admin)
    [Authorize]
    [HttpPost]
    public async Task<ActionResult<Opinion>> CreateOpinion(Opinion opinion)
    {
        opinion.CreatedAt = DateTime.UtcNow;
        _context.Opinions.Add(opinion);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetOpinion), new { id = opinion.Id }, opinion);
    }

    // PUT: api/opinions/{id} - Update opinion (admin)
    [Authorize]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateOpinion(int id, Opinion opinion)
    {
        if (id != opinion.Id)
        {
            return BadRequest();
        }

        var existingOpinion = await _context.Opinions.FindAsync(id);
        if (existingOpinion == null)
        {
            return NotFound();
        }

        existingOpinion.ReviewText = opinion.ReviewText;
        existingOpinion.ImageUrl = opinion.ImageUrl;
        existingOpinion.ClientName = opinion.ClientName;
        existingOpinion.ClientRole = opinion.ClientRole;
        existingOpinion.IsActive = opinion.IsActive;
        existingOpinion.DisplayOrder = opinion.DisplayOrder;
        existingOpinion.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/opinions/{id} - Delete opinion (admin)
    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteOpinion(int id)
    {
        var opinion = await _context.Opinions.FindAsync(id);
        if (opinion == null)
        {
            return NotFound();
        }

        _context.Opinions.Remove(opinion);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
