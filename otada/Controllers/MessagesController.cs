using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using otada.Data;
using otada.Models;

namespace otada.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MessagesController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public MessagesController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/messages - Get all messages (admin)
    [Authorize]
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Message>>> GetMessages()
    {
        return await _context.Messages
            .OrderByDescending(m => m.CreatedAt)
            .ToListAsync();
    }

    // GET: api/messages/unread - Get unread count (admin)
    [Authorize]
    [HttpGet("unread")]
    public async Task<ActionResult<object>> GetUnreadCount()
    {
        var count = await _context.Messages.CountAsync(m => !m.IsRead);
        return new { unreadCount = count };
    }

    // GET: api/messages/{id} - Get single message (admin)
    [Authorize]
    [HttpGet("{id}")]
    public async Task<ActionResult<Message>> GetMessage(int id)
    {
        var message = await _context.Messages.FindAsync(id);

        if (message == null)
        {
            return NotFound();
        }

        return message;
    }

    // POST: api/messages - Submit new message (public)
    [HttpPost]
    public async Task<ActionResult<Message>> CreateMessage(Message message)
    {
        message.CreatedAt = DateTime.UtcNow;
        message.IsRead = false;
        _context.Messages.Add(message);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetMessage), new { id = message.Id }, message);
    }

    // PUT: api/messages/{id}/read - Mark as read (admin)
    [Authorize]
    [HttpPut("{id}/read")]
    public async Task<IActionResult> MarkAsRead(int id)
    {
        var message = await _context.Messages.FindAsync(id);
        if (message == null)
        {
            return NotFound();
        }

        message.IsRead = true;
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // PUT: api/messages/{id}/unread - Mark as unread (admin)
    [Authorize]
    [HttpPut("{id}/unread")]
    public async Task<IActionResult> MarkAsUnread(int id)
    {
        var message = await _context.Messages.FindAsync(id);
        if (message == null)
        {
            return NotFound();
        }

        message.IsRead = false;
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/messages/{id} - Delete message (admin)
    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteMessage(int id)
    {
        var message = await _context.Messages.FindAsync(id);
        if (message == null)
        {
            return NotFound();
        }

        _context.Messages.Remove(message);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
