
using iDoctor.Api.Extensions;
using iDoctor.Domain.Constants;
using iDoctor.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace iDoctor.Api.Controllers;

[ApiController]
[Route("api/clinic-manager")]
[Authorize(Roles = Roles.ClinicManager)]
public class ClinicManagerController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public ClinicManagerController(ApplicationDbContext db)
    {
        _db = db;
    }

    // GET: api/clinic-manager/me/clinic
    [HttpGet("me/clinic")]
    public async Task<IActionResult> GetMyClinic()
    {
        var userId = User.GetUserId();

        var manager = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (manager == null || !manager.IsActive)
            return Unauthorized();

        if (manager.ManagedClinicId == null)
            return NotFound(new { message = "No clinic assigned to this manager." });

        var clinic = await _db.Clinics
            .Include(c => c.City)
            .FirstOrDefaultAsync(c => c.Id == manager.ManagedClinicId);

        if (clinic == null)
            return NotFound(new { message = "Clinic not found." });

        return Ok(new
        {
            clinic.Id,
            clinic.Name,
            clinic.CityId,
            CityName = clinic.City != null ? clinic.City.Name : null,
            clinic.Address,
            clinic.Phone,
            clinic.Description,
            clinic.PhotoUrl,
            clinic.IsActive,
            clinic.ApprovalStatus
        });
    }

    // PUT: api/clinic-manager/me/clinic
    [HttpPut("me/clinic")]
    public async Task<IActionResult> UpdateMyClinic(
        [FromBody] UpdateManagedClinicRequest request)
    {
        var userId = User.GetUserId();

        var manager = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (manager == null || !manager.IsActive)
            return Unauthorized();

        if (manager.ManagedClinicId == null)
            return NotFound(new { message = "No clinic assigned to this manager." });

        var clinic = await _db.Clinics
            .FirstOrDefaultAsync(c => c.Id == manager.ManagedClinicId);

        if (clinic == null)
            return NotFound(new { message = "Clinic not found." });

        clinic.Name = request.Name.Trim();
        clinic.Address = request.Address?.Trim();
        clinic.Phone = request.Phone?.Trim();
        clinic.Description = request.Description?.Trim();

        await _db.SaveChangesAsync();

        return Ok(new
        {
            message = "Clinic information updated successfully.",
            clinic.Id,
            clinic.Name,
            clinic.Address,
            clinic.Phone,
            clinic.Description
        });
    }


    // GET: api/clinic-manager/me/doctors
    [HttpGet("me/doctors")]
    public async Task<IActionResult> GetMyDoctors()
    {
        var userId = User.GetUserId();

        var manager = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (manager == null || !manager.IsActive)
            return Unauthorized();

        if (manager.ManagedClinicId == null)
            return NotFound(new { message = "No clinic assigned." });

        var clinicId = manager.ManagedClinicId.Value;

        var doctors = await _db.Doctors
            .Include(d => d.User)
            .Include(d => d.Specialties)
            .Where(d => d.Clinics.Any(c => c.Id == clinicId))
            .Select(d => new
            {
                d.UserId,
                d.User.FullName,
                d.User.Email,
                d.PhotoUrl,
                d.Bio,
                d.ExperienceYears,
                d.ConsultationPrice,
                d.AverageRating,
                d.IsVerified,
                Specialties = d.Specialties.Select(s => s.Name)
            })
            .ToListAsync();

        return Ok(doctors);
    }

    // GET: api/clinic-manager/me/doctors/available
    [HttpGet("me/doctors/available")]
    public async Task<IActionResult> GetAvailableDoctors(
        [FromQuery] string? q)
    {
        var userId = User.GetUserId();

        var manager = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (manager == null || !manager.IsActive)
            return Unauthorized();

        if (manager.ManagedClinicId == null)
            return NotFound(new { message = "No clinic assigned." });

        var clinicId = manager.ManagedClinicId.Value;

        var query = _db.Doctors
            .Include(d => d.User)
            .Include(d => d.Specialties)
            .Where(d =>
                d.User.IsActive &&
                d.IsVerified &&
                !d.Clinics.Any(c => c.Id == clinicId));

        if (!string.IsNullOrWhiteSpace(q))
        {
            query = query.Where(d =>
                d.User.FullName.Contains(q));
        }

        var doctors = await query
            .Select(d => new
            {
                d.UserId,
                d.User.FullName,
                d.User.Email,
                d.PhotoUrl,
                d.ExperienceYears,
                d.ConsultationPrice,
                Specialties = d.Specialties.Select(s => s.Name)
            })
            .ToListAsync();

        return Ok(doctors);
    }

    // POST: api/clinic-manager/me/doctors/{doctorId}
    [HttpPost("me/doctors/{doctorId:guid}")]
    public async Task<IActionResult> AddDoctor(Guid doctorId)
    {
        var userId = User.GetUserId();

        var manager = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (manager == null || !manager.IsActive)
            return Unauthorized();

        if (manager.ManagedClinicId == null)
            return NotFound(new { message = "No clinic assigned." });

        var clinic = await _db.Clinics
            .FirstOrDefaultAsync(c => c.Id == manager.ManagedClinicId);

        if (clinic == null)
            return NotFound(new { message = "Clinic not found." });

        var doctor = await _db.Doctors
            .Include(d => d.User)
            .Include(d => d.Clinics)
            .FirstOrDefaultAsync(d => d.UserId == doctorId);

        if (doctor == null)
            return NotFound(new { message = "Doctor not found." });

        if (!doctor.User.IsActive || !doctor.IsVerified)
            return BadRequest(new
            {
                message = "Only active and verified doctors can be added."
            });

        if (doctor.Clinics.Any(c => c.Id == clinic.Id))
            return BadRequest(new
            {
                message = "Doctor already belongs to this clinic."
            });

        doctor.Clinics.Add(clinic);

        await _db.SaveChangesAsync();

        return Ok(new
        {
            message = "Doctor added to clinic successfully."
        });
    }

    // DELETE: api/clinic-manager/me/doctors/{doctorId}
    [HttpDelete("me/doctors/{doctorId:guid}")]
    public async Task<IActionResult> RemoveDoctor(Guid doctorId)
    {
        var userId = User.GetUserId();

        var manager = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (manager == null || !manager.IsActive)
            return Unauthorized();

        if (manager.ManagedClinicId == null)
            return NotFound(new { message = "No clinic assigned." });

        var clinic = await _db.Clinics
            .FirstOrDefaultAsync(c => c.Id == manager.ManagedClinicId);

        if (clinic == null)
            return NotFound(new { message = "Clinic not found." });

        var doctor = await _db.Doctors
            .Include(d => d.Clinics)
            .FirstOrDefaultAsync(d => d.UserId == doctorId);

        if (doctor == null)
            return NotFound(new { message = "Doctor not found." });

        var clinicRelation = doctor.Clinics
            .FirstOrDefault(c => c.Id == clinic.Id);

        if (clinicRelation == null)
            return NotFound(new
            {
                message = "Doctor does not belong to your clinic."
            });

        doctor.Clinics.Remove(clinicRelation);

        await _db.SaveChangesAsync();

        return Ok(new
        {
            message = "Doctor removed from clinic successfully."
        });
    }


    // GET: api/clinic-manager/me/services
    [HttpGet("me/services")]
    public async Task<IActionResult> GetMyServices()
    {
        var userId = User.GetUserId();

        var manager = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (manager == null || !manager.IsActive)
            return Unauthorized();

        if (manager.ManagedClinicId == null)
            return NotFound(new { message = "No clinic assigned." });

        var clinicId = manager.ManagedClinicId.Value;

        var services = await _db.ClinicServices
            .Where(s => s.ClinicId == clinicId)
            .OrderBy(s => s.Name)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.Description,
                s.Price,
                s.DurationMinutes,
                s.IsActive,
                s.CreatedAt
            })
            .ToListAsync();

        return Ok(services);
    }

    // POST: api/clinic-manager/me/services
    [HttpPost("me/services")]
    public async Task<IActionResult> CreateService(
        [FromBody] CreateClinicServiceRequest request)
    {
        var userId = User.GetUserId();

        var manager = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (manager == null || !manager.IsActive)
            return Unauthorized();

        if (manager.ManagedClinicId == null)
            return NotFound(new { message = "No clinic assigned." });

        var service = new iDoctor.Domain.Entities.ClinicService
        {
            ClinicId = manager.ManagedClinicId.Value,
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
            Price = request.Price,
            DurationMinutes = request.DurationMinutes,
            IsActive = request.IsActive
        };

        _db.ClinicServices.Add(service);
        await _db.SaveChangesAsync();

        return Created(
            $"/api/clinic-manager/me/services/{service.Id}",
            new
            {
                message = "Service created successfully.",
                service.Id,
                service.Name,
                service.Description,
                service.Price,
                service.DurationMinutes,
                service.IsActive
            });
    }

    // PUT: api/clinic-manager/me/services/{id}
    [HttpPut("me/services/{id:int}")]
    public async Task<IActionResult> UpdateService(
        int id,
        [FromBody] UpdateClinicServiceRequest request)
    {
        var userId = User.GetUserId();

        var manager = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (manager == null || !manager.IsActive)
            return Unauthorized();

        if (manager.ManagedClinicId == null)
            return NotFound(new { message = "No clinic assigned." });

        var service = await _db.ClinicServices
            .FirstOrDefaultAsync(s =>
                s.Id == id &&
                s.ClinicId == manager.ManagedClinicId.Value);

        if (service == null)
            return NotFound(new { message = "Service not found." });

        service.Name = request.Name.Trim();
        service.Description = request.Description?.Trim();
        service.Price = request.Price;
        service.DurationMinutes = request.DurationMinutes;
        service.IsActive = request.IsActive;

        await _db.SaveChangesAsync();

        return Ok(new
        {
            message = "Service updated successfully.",
            service.Id,
            service.Name,
            service.Description,
            service.Price,
            service.DurationMinutes,
            service.IsActive
        });
    }

    // DELETE: api/clinic-manager/me/services/{id}
    [HttpDelete("me/services/{id:int}")]
    public async Task<IActionResult> DeleteService(int id)
    {
        var userId = User.GetUserId();

        var manager = await _db.Users
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (manager == null || !manager.IsActive)
            return Unauthorized();

        if (manager.ManagedClinicId == null)
            return NotFound(new { message = "No clinic assigned." });

        var service = await _db.ClinicServices
            .FirstOrDefaultAsync(s =>
                s.Id == id &&
                s.ClinicId == manager.ManagedClinicId.Value);

        if (service == null)
            return NotFound(new { message = "Service not found." });

        _db.ClinicServices.Remove(service);
        await _db.SaveChangesAsync();

        return Ok(new
        {
            message = "Service deleted successfully."
        });
    }


}

public class UpdateManagedClinicRequest
{
    [Required]
    [StringLength(200, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Address { get; set; }

    [StringLength(20)]
    public string? Phone { get; set; }

    [StringLength(2000)]
    public string? Description { get; set; }
}



public class CreateClinicServiceRequest
{
    [Required]
    [StringLength(200, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [StringLength(2000)]
    public string? Description { get; set; }

    [Range(typeof(decimal), "0", "1000000000")]
    public decimal Price { get; set; }

    [Range(5, 1440)]
    public int DurationMinutes { get; set; } = 30;

    public bool IsActive { get; set; } = true;
}

public class UpdateClinicServiceRequest
{
    [Required]
    [StringLength(200, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [StringLength(2000)]
    public string? Description { get; set; }

    [Range(typeof(decimal), "0", "1000000000")]
    public decimal Price { get; set; }

    [Range(5, 1440)]
    public int DurationMinutes { get; set; } = 30;

    public bool IsActive { get; set; } = true;
}
