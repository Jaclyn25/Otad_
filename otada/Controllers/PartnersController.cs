using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using otada.Data;
using otada.Models;

namespace otada.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PartnersController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public PartnersController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/partners - Get all active partners (public)
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Partner>>> GetPartners()
    {
        return await _context.Partners
            .Where(p => p.IsActive)
            .OrderBy(p => p.DisplayOrder)
            .ToListAsync();
    }

    // GET: api/partners/all - Get all partners including inactive (admin)
    [Authorize]
    [HttpGet("all")]
    public async Task<ActionResult<IEnumerable<Partner>>> GetAllPartners()
    {
        return await _context.Partners
            .OrderBy(p => p.DisplayOrder)
            .ToListAsync();
    }

    // GET: api/partners/{id} - Get single partner
    [HttpGet("{id}")]
    public async Task<ActionResult<Partner>> GetPartner(int id)
    {
        var partner = await _context.Partners.FindAsync(id);

        if (partner == null)
        {
            return NotFound();
        }

        return partner;
    }

    // POST: api/partners - Create partner (admin)
    [Authorize]
    [HttpPost]
    public async Task<ActionResult<Partner>> CreatePartner(Partner partner)
    {
        partner.CreatedAt = DateTime.UtcNow;
        _context.Partners.Add(partner);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetPartner), new { id = partner.Id }, partner);
    }

    // PUT: api/partners/{id} - Update partner (admin)
    [Authorize]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdatePartner(int id, Partner partner)
    {
        if (id != partner.Id)
        {
            return BadRequest();
        }

        var existingPartner = await _context.Partners.FindAsync(id);
        if (existingPartner == null)
        {
            return NotFound();
        }

        existingPartner.ImagePath = partner.ImagePath;
        existingPartner.Name = partner.Name;
        existingPartner.Description = partner.Description;
        existingPartner.WebsiteUrl = partner.WebsiteUrl;
        existingPartner.IsActive = partner.IsActive;
        existingPartner.DisplayOrder = partner.DisplayOrder;
        existingPartner.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/partners/{id} - Delete partner (admin)
    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeletePartner(int id)
    {
        var partner = await _context.Partners.FindAsync(id);
        if (partner == null)
        {
            return NotFound();
        }

        _context.Partners.Remove(partner);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
