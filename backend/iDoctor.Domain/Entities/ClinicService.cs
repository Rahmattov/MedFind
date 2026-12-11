
namespace iDoctor.Domain.Entities;

public class ClinicService
{
    public int Id { get; set; }

    public int ClinicId { get; set; }
    public Clinic Clinic { get; set; } = null!;

    public string Name { get; set; } = null!;
    public string? Description { get; set; }

    public decimal Price { get; set; }

    public int DurationMinutes { get; set; } = 30;

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
