using System.ComponentModel.DataAnnotations;

namespace iDoctor.Api.Dtos;

public class UpdateProfilePhotoRequest
{
    [Required(AllowEmptyStrings = true)]
    public string PhotoUrl { get; set; } = null!;

    public bool TryGetPhotoUrl(int maxLength, out string? photoUrl)
    {
        var value = PhotoUrl.Trim();
        photoUrl = value.Length == 0 ? null : value;

        return photoUrl is null ||
            (photoUrl.Length <= maxLength &&
             Uri.TryCreate(photoUrl, UriKind.Absolute, out var uri) &&
             (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps) &&
             !string.IsNullOrEmpty(uri.Host));
    }
}