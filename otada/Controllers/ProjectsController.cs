using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using otada.Data;
using otada.Models;

namespace otada.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProjectsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ProjectsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/projects - Get all active projects (public)
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Project>>> GetProjects()
    {
        return await _context.Projects
            .Where(p => p.IsActive)
            .OrderBy(p => p.DisplayOrder)
            .ToListAsync();
    }

    // GET: api/projects/all - Get all projects including inactive (admin)
    [Authorize]
    [HttpGet("all")]
    public async Task<ActionResult<IEnumerable<Project>>> GetAllProjects()
    {
        return await _context.Projects
            .OrderBy(p => p.DisplayOrder)
            .ToListAsync();
    }

    // GET: api/projects/{id} - Get single project
    [HttpGet("{id}")]
    public async Task<ActionResult<Project>> GetProject(int id)
    {
        var project = await _context.Projects.FindAsync(id);

        if (project == null)
        {
            return NotFound();
        }

        return project;
    }

    // POST: api/projects - Create project (admin)
    [Authorize]
    [HttpPost]
    public async Task<ActionResult<Project>> CreateProject(Project project)
    {
        project.CreatedAt = DateTime.UtcNow;
        _context.Projects.Add(project);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetProject), new { id = project.Id }, project);
    }

    // PUT: api/projects/{id} - Update project (admin)
    [Authorize]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateProject(int id, Project project)
    {
        if (id != project.Id)
        {
            return BadRequest();
        }

        var existingProject = await _context.Projects.FindAsync(id);
        if (existingProject == null)
        {
            return NotFound();
        }

        existingProject.ImagePath = project.ImagePath;
        existingProject.SecondImagePath = project.SecondImagePath;
        existingProject.Title = project.Title;
        existingProject.Subtitle = project.Subtitle;
        existingProject.IsActive = project.IsActive;
        existingProject.DisplayOrder = project.DisplayOrder;
        existingProject.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/projects/{id} - Delete project (admin)
    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteProject(int id)
    {
        var project = await _context.Projects.FindAsync(id);
        if (project == null)
        {
            return NotFound();
        }

        _context.Projects.Remove(project);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
