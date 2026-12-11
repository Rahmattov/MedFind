using iDoctor.Api.Dtos;
using iDoctor.Api.Extensions;
using iDoctor.Api.Services;
using iDoctor.Domain.Constants;
using iDoctor.Domain.Entities;
using iDoctor.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace iDoctor.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly UserManager<User> _userManager;
    private readonly ApplicationDbContext _db;
    private readonly IJwtTokenService _tokens;
    private readonly IWebHostEnvironment _environment;

    public AuthController(
    UserManager<User> userManager,
    ApplicationDbContext db,
    IJwtTokenService tokens,
    IWebHostEnvironment environment)
    {
        _userManager = userManager;
        _db = db;
        _tokens = tokens;
        _environment = environment;
    }

    [HttpPost("register/patient")]
    public async Task<ActionResult<AuthResponse>> RegisterPatient(
        RegisterPatientRequest request)
    {
        if (request.CityId.HasValue &&
            !await _db.Cities.AnyAsync(c => c.Id == request.CityId))
        {
            return BadRequest(new { error = "Invalid cityId." });
        }

        await using var tx = await _db.Database.BeginTransactionAsync();

        var (user, error) = await CreateUserAsync(request, Roles.Patient);
        if (error is not null) return error;

        _db.Patients.Add(new Patient
        {
            UserId = user!.Id,
            DateOfBirth = request.DateOfBirth,
            Gender = request.Gender,
            CityId = request.CityId
        });

        await _db.SaveChangesAsync();
        await tx.CommitAsync();

        return Ok(await BuildAuthResponseAsync(user));
    }

    [HttpPost("register/doctor")]
    public async Task<ActionResult<AuthResponse>> RegisterDoctor(
        RegisterDoctorRequest request)
    {
        var distinctIds = request.SpecialtyIds.Distinct().ToList();
        var specialties = await _db.Specialties
            .Where(s => distinctIds.Contains(s.Id))
            .ToListAsync();

        if (specialties.Count != distinctIds.Count)
            return BadRequest(new { error = "One or more specialtyIds are invalid." });

        await using var tx = await _db.Database.BeginTransactionAsync();

        var (user, error) = await CreateUserAsync(request, Roles.Doctor);
        if (error is not null) return error;

        _db.Doctors.Add(new Doctor
        {
            UserId = user!.Id,
            Bio = request.Bio,
            ExperienceYears = request.ExperienceYears,
            ConsultationPrice = request.ConsultationPrice,
            IsVerified = false,
            Specialties = specialties
        });

        await _db.SaveChangesAsync();
        await tx.CommitAsync();

        return Ok(await BuildAuthResponseAsync(user));
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user is null || !user.IsActive)
            return Unauthorized(new { error = "Invalid email or password." });

        if (await _userManager.IsLockedOutAsync(user))
            return Unauthorized(new { error = "Account temporarily locked. Try again later." });

        if (!await _userManager.CheckPasswordAsync(user, request.Password))
        {
            await _userManager.AccessFailedAsync(user);
            return Unauthorized(new { error = "Invalid email or password." });
        }

        await _userManager.ResetAccessFailedCountAsync(user);
        return Ok(await BuildAuthResponseAsync(user));
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserInfo>> Me()
    {
        var user = await _userManager.FindByIdAsync(User.GetUserId().ToString());
        if (user is null || !user.IsActive) return Unauthorized();

        var roles = await _userManager.GetRolesAsync(user);
        return Ok(BuildUserInfo(user, roles));
    }

    private async Task<(User? User, ActionResult? Error)> CreateUserAsync( 
    RegisterRequestBase request, string role)
        {
            var email = request.Email.Trim().ToLowerInvariant();

            // Check whether email is already registered.
            var existingUser = await _userManager.FindByEmailAsync(email);

            if (existingUser is not null)
            {
                return (null, Conflict(new
                {
                    error = "This email is already registered."
                }));
            }

            // Create user using email instead of phone number.
            var user = new User
                {
                    Id = Guid.NewGuid(),
                    UserName = email,
                    Email = email,
                    PhoneNumber = string.Empty,
                    FullName = request.FullName.Trim()
                };

            // ASP.NET Identity securely hashes the password.
            var create = await _userManager.CreateAsync(user, request.Password);

            if (!create.Succeeded)
            {
                return (null, BadRequest(new
                {
                    errors = create.Errors.Select(e => new
                    {
                        e.Code,
                        e.Description
                    })
                }));
            }

            var roleResult = await _userManager.AddToRoleAsync(user, role);

            if (!roleResult.Succeeded)
            {
                return (null, BadRequest(new
                {
                    errors = roleResult.Errors.Select(e => e.Description)
                }));
            }

            return (user, null);
        }

    private async Task<AuthResponse> BuildAuthResponseAsync(User user)
    {
        var roles = await _userManager.GetRolesAsync(user);
        var (token, expires) = _tokens.CreateToken(user, roles);

        return new AuthResponse
        {
            AccessToken = token,
            ExpiresAtUtc = expires,
            User = BuildUserInfo(user, roles)
        };
    }

    private static UserInfo BuildUserInfo(User user, IList<string> roles)
    {
        return new UserInfo
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email ?? "",
            Roles = roles,
            ManagedClinicId = user.ManagedClinicId,
            ManagedPharmacyId = user.ManagedPharmacyId
        };
    }




[HttpPost("register/phone")]
public async Task<ActionResult<AuthResponse>> RegisterByPhone(
    RegisterByPhoneRequest request)
{
    // Temporary registration without OTP is development-only.
    if (!_environment.IsDevelopment())
    {
        return StatusCode(403, new
        {
            error = "Phone registration requires OTP verification."
        });
    }

    var phone = request.PhoneNumber.Trim();
    var role = request.Role.Trim().ToLowerInvariant();

    // Validate account type.
    if (role != "patient" && role != "doctor")
    {
        return BadRequest(new { error = "Invalid account type." });
    }

    var identityRole = role == "patient"
        ? Roles.Patient
        : Roles.Doctor;

    // Check whether phone number is already registered.
    var phoneExists = await _userManager.Users
        .AnyAsync(u => u.PhoneNumber == phone);

    if (phoneExists)
    {
        return Conflict(new
        {
            error = "This phone number is already registered."
        });
    }

    await using var tx = await _db.Database.BeginTransactionAsync();

    // Create user without email and password.
    var user = new User
    {
        Id = Guid.NewGuid(),
        UserName = phone,
        PhoneNumber = phone,
        PhoneNumberConfirmed = false,
        Email = null,
        FullName = request.FullName.Trim()
    };

    var createResult = await _userManager.CreateAsync(user);

    if (!createResult.Succeeded)
    {
        return BadRequest(new
        {
            errors = createResult.Errors.Select(e => e.Description)
        });
    }

    // Assign Patient or Doctor role.
    var roleResult = await _userManager.AddToRoleAsync(user, identityRole);

    if (!roleResult.Succeeded)
    {
        return BadRequest(new
        {
            errors = roleResult.Errors.Select(e => e.Description)
        });
    }

    // Create corresponding profile.
    if (role == "patient")
    {
        _db.Patients.Add(new Patient
        {
            UserId = user.Id
        });
    }
    else
    {
        _db.Doctors.Add(new Doctor
        {
            UserId = user.Id,
            IsVerified = false
        });
    }

    await _db.SaveChangesAsync();
    await tx.CommitAsync();

    return Ok(await BuildAuthResponseAsync(user));
}


}