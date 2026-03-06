using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using otada.Data;
using otada.Models;
using otada.Models.DTOs;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace otada.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthController(ApplicationDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    // POST: api/auth/login - Authenticate admin user
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponseDto>> Login(LoginDto loginDto)
    {
        if (string.IsNullOrEmpty(loginDto.Username) || string.IsNullOrEmpty(loginDto.Password))
        {
            return BadRequest(new { error = "اسم المستخدم وكلمة المرور مطلوبان" });
        }

        var admin = await _context.AdminUsers
            .FirstOrDefaultAsync(a => a.Username == loginDto.Username && a.IsActive);

        if (admin == null)
        {
            return Unauthorized(new { error = "اسم المستخدم أو كلمة المرور غير صحيحة" });
        }

        // Verify password (plain text comparison)
        if (loginDto.Password != admin.PasswordHash)
        {
            return Unauthorized(new { error = "اسم المستخدم أو كلمة المرور غير صحيحة" });
        }

        // Update last login
        admin.LastLogin = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        // Generate JWT token
        var token = GenerateJwtToken(admin);
        var expireHours = int.Parse(_configuration["Jwt:ExpireHours"] ?? "24");

        return Ok(new LoginResponseDto
        {
            Token = token,
            Username = admin.Username,
            ExpiresAt = DateTime.UtcNow.AddHours(expireHours)
        });
    }

    // POST: api/auth/change-password - Change admin password
    [Authorize]
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword(ChangePasswordDto changePasswordDto)
    {
        var username = User.FindFirst(ClaimTypes.Name)?.Value;
        if (string.IsNullOrEmpty(username))
        {
            return Unauthorized();
        }

        var admin = await _context.AdminUsers.FirstOrDefaultAsync(a => a.Username == username);
        if (admin == null)
        {
            return NotFound();
        }

        // Verify current password (plain text comparison)
        if (changePasswordDto.CurrentPassword != admin.PasswordHash)
        {
            return BadRequest(new { error = "كلمة المرور الحالية غير صحيحة" });
        }

        // Verify new password matches confirmation
        if (changePasswordDto.NewPassword != changePasswordDto.ConfirmPassword)
        {
            return BadRequest(new { error = "كلمة المرور الجديدة غير متطابقة" });
        }

        // Update password (plain text - no encryption)
        admin.PasswordHash = changePasswordDto.NewPassword;
        await _context.SaveChangesAsync();

        return Ok(new { message = "تم تغيير كلمة المرور بنجاح" });
    }

    // GET: api/auth/me - Get current admin user info
    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<object>> GetCurrentUser()
    {
        var username = User.FindFirst(ClaimTypes.Name)?.Value;
        if (string.IsNullOrEmpty(username))
        {
            return Unauthorized();
        }

        var admin = await _context.AdminUsers.FirstOrDefaultAsync(a => a.Username == username);
        if (admin == null)
        {
            return NotFound();
        }

        return Ok(new
        {
            admin.Id,
            admin.Username,
            admin.Email,
            admin.LastLogin,
            admin.CreatedAt
        });
    }

    // POST: api/auth/validate - Validate JWT token
    [Authorize]
    [HttpPost("validate")]
    public IActionResult ValidateToken()
    {
        return Ok(new { valid = true, message = "Token is valid" });
    }

    private string GenerateJwtToken(AdminUser admin)
    {
        var jwtKey = _configuration["Jwt:Key"] ?? "DefaultSecretKey123456789012345678901234";
        var jwtIssuer = _configuration["Jwt:Issuer"] ?? "OtadaApp";
        var jwtAudience = _configuration["Jwt:Audience"] ?? "OtadaAdminDashboard";
        var expireHours = int.Parse(_configuration["Jwt:ExpireHours"] ?? "24");

        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.Name, admin.Username),
            new Claim(ClaimTypes.Email, admin.Email),
            new Claim(ClaimTypes.NameIdentifier, admin.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            issuer: jwtIssuer,
            audience: jwtAudience,
            claims: claims,
            expires: DateTime.UtcNow.AddHours(expireHours),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
