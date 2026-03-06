using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using otada.Data;
using otada.Models;

namespace otada.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StepsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public StepsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/steps - Get all active steps (public)
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Step>>> GetSteps()
    {
        return await _context.Steps
            .Where(s => s.IsActive)
            .OrderBy(s => s.StepOrder)
            .ToListAsync();
    }

    // GET: api/steps/all - Get all steps including inactive (admin)
    [Authorize]
    [HttpGet("all")]
    public async Task<ActionResult<IEnumerable<Step>>> GetAllSteps()
    {
        return await _context.Steps
            .OrderBy(s => s.StepOrder)
            .ToListAsync();
    }

    // GET: api/steps/{id} - Get single step
    [HttpGet("{id}")]
    public async Task<ActionResult<Step>> GetStep(int id)
    {
        var step = await _context.Steps.FindAsync(id);

        if (step == null)
        {
            return NotFound();
        }

        return step;
    }

    // POST: api/steps - Create step (admin)
    [Authorize]
    [HttpPost]
    public async Task<ActionResult<Step>> CreateStep(Step step)
    {
        step.CreatedAt = DateTime.UtcNow;
        _context.Steps.Add(step);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetStep), new { id = step.Id }, step);
    }

    // PUT: api/steps/{id} - Update step (admin)
    [Authorize]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateStep(int id, Step step)
    {
        if (id != step.Id)
        {
            return BadRequest();
        }

        var existingStep = await _context.Steps.FindAsync(id);
        if (existingStep == null)
        {
            return NotFound();
        }

        existingStep.StepOrder = step.StepOrder;
        existingStep.Title = step.Title;
        existingStep.Description = step.Description;
        existingStep.IsActive = step.IsActive;
        existingStep.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/steps/{id} - Delete step (admin)
    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteStep(int id)
    {
        var step = await _context.Steps.FindAsync(id);
        if (step == null)
        {
            return NotFound();
        }

        _context.Steps.Remove(step);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
